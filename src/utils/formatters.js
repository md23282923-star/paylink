export function toBanglaDigits(value) {
  return String(value);
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  const formatted = num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `৳ ${formatted}`;
}

export function formatInteger(amount) {
  const num = Math.round(Number(amount || 0));
  const formatted = num.toLocaleString('en-IN');
  return `৳ ${formatted}`;
}

export function formatNumber(num) {
  return String(num);
}

export function formatPercent(val) {
  return Number(val).toFixed(2) + '%';
}

export function maskPhone(phone = '') {
  const cleaned = String(phone).trim();
  if (cleaned.length < 7) return cleaned;
  return `${cleaned.slice(0, 4)}****${cleaned.slice(-3)}`;
}

export function formatBanglaDate(date = new Date(), lang = 'bn') {
  if (lang === 'en') {
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  const months = [
    'জানুয়ারি',
    'ফেব্রুয়ারি',
    'মার্চ',
    'এপ্রিল',
    'মে',
    'জুন',
    'জুলাই',
    'আগস্ট',
    'সেপ্টেম্বর',
    'অক্টোবর',
    'নভেম্বর',
    'ডিসেম্বর',
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatTimeCountdown(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = String(Math.floor(s / 3600)).padStart(2, '0');
  const mins = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}
