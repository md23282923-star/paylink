import { supabase } from '../lib/supabase';

const LOCK_STORAGE_KEY = 'paylink_locked_order_v1';

export const DEFAULT_ROTATION_CONFIG = {
  enabled: true,
  refresh_seconds: 60,
  lock_minutes: 3,
  empty_every_minutes: 10,
  empty_duration_seconds: 12,
  bkash_number: '01712-987654',
  nagad_number: '01812-345678',
  rate_100_499: 3.0,
  rate_500_1999: 3.25,
  rate_2000_4999: 3.5,
  rate_5000_10000: 3.8,
  manual_commission_rate: null,
  nagad_min_amount: 100,
  nagad_max_amount: 20000,
  bkash_min_amount: 300,
  bkash_max_amount: 20000,
  bkash_enabled: true,
  nagad_enabled: true,
};

export const TASK_AMOUNT_RANGES = [
  { key: 'ALL', label: 'সকল', enLabel: 'All', min: 100, max: 20000, minCount: 0, maxCount: 0 },
  { key: '100-199', label: '100 - 199', enLabel: '100 - 199', min: 100, max: 199, minCount: 2, maxCount: 6 },
  { key: '200-500', label: '200 - 500', enLabel: '200 - 500', min: 200, max: 500, minCount: 2, maxCount: 6 },
  { key: '500-1K', label: '500 - 1K', enLabel: '500 - 1K', min: 500, max: 1000, minCount: 2, maxCount: 5 },
  { key: '1K-2K', label: '1K - 2K', enLabel: '1K - 2K', min: 1000, max: 2000, minCount: 1, maxCount: 5 },
  { key: '2K-5K', label: '2K - 5K', enLabel: '2K - 5K', min: 2000, max: 5000, minCount: 1, maxCount: 4 },
  { key: '5K-10K', label: '5K - 10K', enLabel: '5K - 10K', min: 5000, max: 10000, minCount: 1, maxCount: 4 },
  { key: '10K-20K', label: '10K - 20K', enLabel: '10K - 20K', min: 10000, max: 20000, minCount: 1, maxCount: 3 },
];

// Deterministic PRNG (Mulberry32) so all users share the same time-slot rotation
function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickCommissionRate(amount, config) {
  if (config.manual_commission_rate != null && Number(config.manual_commission_rate) > 0) {
    return Number(config.manual_commission_rate);
  }
  if (amount < 500) return Number(config.rate_100_499 ?? 3.0);
  if (amount < 2000) return Number(config.rate_500_1999 ?? 3.25);
  if (amount < 5000) return Number(config.rate_2000_4999 ?? 3.5);
  return Number(config.rate_5000_10000 ?? 3.8);
}

// Generate realistic amount in multiples of 5 (e.g. 100, 105, 145, 235, 355, 660, 1045, 3330)
function pickRealisticAmount(min, max, rng) {
  const minStep = Math.ceil(min / 5);
  const maxStep = Math.floor(max / 5);
  const step = minStep + Math.floor(rng() * Math.max(1, maxStep - minStep + 1));
  return Math.min(max, Math.max(min, step * 5));
}

export function normalizeRotationConfig(raw) {
  const merged = { ...DEFAULT_ROTATION_CONFIG, ...(raw || {}) };
  merged.refresh_seconds = Math.max(15, Number(merged.refresh_seconds) || 60);
  merged.lock_minutes = Math.max(1, Number(merged.lock_minutes) || 3);
  merged.empty_every_minutes = Math.max(0, Number(merged.empty_every_minutes) || 10);
  merged.empty_duration_seconds = Math.max(0, Number(merged.empty_duration_seconds) || 12);
  merged.bkash_enabled = merged.bkash_enabled !== false;
  merged.nagad_enabled = merged.nagad_enabled !== false;
  const manRate = Number(merged.manual_commission_rate);
  merged.manual_commission_rate = Number.isFinite(manRate) && manRate > 0 ? manRate : null;
  merged.nagad_min_amount = Math.min(20000, Math.max(100, Number(merged.nagad_min_amount) || 100));
  merged.nagad_max_amount = Math.min(20000, Math.max(merged.nagad_min_amount, Number(merged.nagad_max_amount) || 20000));
  merged.bkash_min_amount = Math.min(20000, Math.max(300, Number(merged.bkash_min_amount) || 300));
  merged.bkash_max_amount = Math.min(20000, Math.max(merged.bkash_min_amount, Number(merged.bkash_max_amount) || 20000));
  return merged;
}

export async function fetchRotationConfig() {
  try {
    const { data, error } = await supabase
      .from('app_settings')
      .select('settings')
      .eq('id', 1)
      .maybeSingle();
    if (error || !data?.settings?.task_rotation_config) {
      return DEFAULT_ROTATION_CONFIG;
    }
    return normalizeRotationConfig(data.settings.task_rotation_config);
  } catch {
    return DEFAULT_ROTATION_CONFIG;
  }
}

/**
 * Generates the current dynamic order batch for a given timestamp.
 * - Zero extra DB requests on rotation.
 * - Brief empty window once every `empty_every_minutes` for `empty_duration_seconds`.
 */
export function generateDynamicBatch(
  nowMs = Date.now(),
  rawConfig = DEFAULT_ROTATION_CONFIG
) {
  const config = normalizeRotationConfig(rawConfig);
  const refreshMs = config.refresh_seconds * 1000;
  const slot = Math.floor(nowMs / refreshMs);
  const elapsedInSlotSec = Math.floor((nowMs % refreshMs) / 1000);
  const secondsUntilRefresh = Math.max(1, config.refresh_seconds - elapsedInSlotSec);

  // Brief sold-out window once every `empty_every_minutes` for `empty_duration_seconds`
  const emptyEvery = config.empty_every_minutes;
  const emptyDur = config.empty_duration_seconds;
  if (config.enabled && emptyEvery > 0 && emptyDur > 0) {
    const currentMinuteIndex = Math.floor(nowMs / 60000);
    const secondInMinute = Math.floor((nowMs % 60000) / 1000);
    if (currentMinuteIndex % emptyEvery === 0 && secondInMinute < emptyDur) {
      return {
        slot,
        tasks: [],
        isSoldOut: true,
        soldOutSecondsLeft: Math.max(1, emptyDur - secondInMinute),
        secondsUntilRefresh,
      };
    }
  }

  if (!config.bkash_enabled && !config.nagad_enabled) {
    return {
      slot,
      tasks: [],
      isSoldOut: true,
      soldOutSecondsLeft: secondsUntilRefresh,
      secondsUntilRefresh,
    };
  }

  const effectiveSeed = slot * 2654435761 + 1013904223;
  const rng = createRng(effectiveSeed);
  const tasks = [];
  const seenAmounts = new Set();

  const nagadMin = config.nagad_min_amount;
  const nagadMax = config.nagad_max_amount;
  const bkashMin = config.bkash_min_amount;
  const bkashMax = config.bkash_max_amount;
  const overallMin = Math.min(
    config.nagad_enabled ? nagadMin : Infinity,
    config.bkash_enabled ? bkashMin : Infinity
  );
  const overallMax = Math.max(
    config.nagad_enabled ? nagadMax : 0,
    config.bkash_enabled ? bkashMax : 0
  );

  for (const range of TASK_AMOUNT_RANGES) {
    if (range.key === 'ALL') continue;
    const rMin = Math.max(range.min, overallMin);
    const rMax = Math.min(range.max, overallMax);
    if (rMin > rMax) continue;

    const count =
      range.minCount + Math.floor(rng() * (range.maxCount - range.minCount + 1));

    for (let i = 0; i < count; i++) {
      let amount = pickRealisticAmount(rMin, rMax, rng);
      let tries = 0;
      while (seenAmounts.has(amount) && tries < 6) {
        amount = pickRealisticAmount(rMin, rMax, rng);
        tries++;
      }
      seenAmounts.add(amount);

      const roll = rng();
      const canBkash = config.bkash_enabled && amount >= bkashMin && amount <= bkashMax;
      const canNagad = config.nagad_enabled && amount >= nagadMin && amount <= nagadMax;
      let method = null;
      if (canBkash && canNagad) {
        method = roll > 0.5 ? 'BKASH' : 'NAGAD';
      } else if (canBkash) {
        method = 'BKASH';
      } else if (canNagad) {
        method = 'NAGAD';
      }
      if (!method) continue;
      const bonusRate = pickCommissionRate(amount, config);
      const bonusAmount = Number(((amount * bonusRate) / 100).toFixed(2));
      const agentNumber =
        method === 'BKASH' ? config.bkash_number : config.nagad_number;

      tasks.push({
        id: `dyn-${slot}-${range.key}-${i}-${amount}`,
        slot,
        rangeKey: range.key,
        amount,
        method,
        bonusRate,
        bonusAmount,
        agentNumber,
      });
    }
  }

  // Sort lightly shuffled by range order for clean browsing
  tasks.sort((a, b) => a.amount - b.amount);

  return {
    slot,
    tasks,
    isSoldOut: false,
    soldOutSecondsLeft: 0,
    secondsUntilRefresh,
  };
}

/**
 * FUTURE API HOOK:
 * Replace the body of `resolveSendMoneyNumber(pkg, config)` when your live
 * SP-number API is ready — BuyScreen and BuyCheckoutPage need zero UI changes.
 */
export async function resolveSendMoneyNumber(pkg, config = DEFAULT_ROTATION_CONFIG) {
  return pkg.method === 'BKASH' ? config.bkash_number : config.nagad_number;
}

export function getStoredLockedOrder() {
  try {
    const raw = localStorage.getItem(LOCK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.expiresAt || Date.now() >= parsed.expiresAt) {
      localStorage.removeItem(LOCK_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function updateStoredLockedOrder(patch) {
  try {
    const current = getStoredLockedOrder();
    if (!current) return null;
    const next = { ...current, ...(patch || {}) };
    localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

export function clearLockedOrder() {
  try {
    localStorage.removeItem(LOCK_STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
}

export async function createBdpayDeposit({ memberId, pkg }) {
  const paymentMethod = pkg.method === 'BKASH' ? 'bKash' : 'Nagad';
  const idempotencyKey = `pl-${String(memberId).slice(0, 8)}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const { data, error } = await supabase
    .from('deposits')
    .insert({
      member_id: String(memberId),
      amount: Number(pkg.amount),
      payment_method: paymentMethod,
      transfer_type: 'send_money',
      idempotency_key: idempotencyKey,
      bonus: Number(pkg.bonusAmount || 0),
      bonus_rate: Number(pkg.bonusRate || 0),
      status: 'Pending',
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message || 'Deposit request failed');
  }

  return data;
}

export async function submitBdpayTrxId({ depositId, trxId }) {
  const cleanTrx = String(trxId || '').trim().toUpperCase();
  const { data, error } = await supabase
    .from('deposits')
    .update({ trx_id: cleanTrx })
    .eq('id', depositId)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to submit TrxID');
  }
  return data;
}

export async function cancelBdpayDeposit(depositId) {
  if (!depositId) return false;
  try {
    const { data, error } = await supabase.rpc('cancel_deposit', {
      p_deposit_id: depositId,
    });
    if (error) return false;
    return Boolean(data);
  } catch {
    return false;
  }
}

export async function lockOrderSnapshot(
  pkg,
  rawConfig = DEFAULT_ROTATION_CONFIG,
  depositMeta = null
) {
  const config = normalizeRotationConfig(rawConfig);
  const fallbackNumber = await resolveSendMoneyNumber(pkg, config);
  const now = Date.now();
  const lockedOrder = {
    ...pkg,
    agentNumber: depositMeta ? depositMeta.payment_number || null : pkg.agentNumber || fallbackNumber,
    depositId: depositMeta?.id || null,
    idempotencyKey: depositMeta?.idempotency_key || null,
    dkwinOrderId: depositMeta?.dkwin_order_id || null,
    paymentNumber: depositMeta?.payment_number || null,
    paymentInstructions: depositMeta?.payment_instructions || null,
    depositStatus: depositMeta?.status || 'Pending',
    trxSubmitted: Boolean(depositMeta?.trx_id),
    trxId: depositMeta?.trx_id || '',
    lockedAt: now,
    expiresAt: now + config.lock_minutes * 60 * 1000,
    lockMinutes: config.lock_minutes,
  };

  try {
    localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(lockedOrder));
  } catch {
    // Ignore storage error
  }

  return lockedOrder;
}

export function formatMmSs(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
