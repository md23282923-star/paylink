-- ============================================================
-- PayLink Admin Panel Migration (Safe & Idempotent)
-- Run this in Supabase Dashboard -> SQL Editor (project: paylink.site)
-- ============================================================

-- 1. Optional ban flag on profiles
alter table public.profiles
  add column if not exists is_banned boolean not null default false,
  add column if not exists ban_reason text;

-- 2. Admin users table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'moderator')),
  label text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admins can view admin_users" on public.admin_users;
create policy "Admins can view admin_users"
  on public.admin_users for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Helper: check if current caller is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 3. Admin audit logs
create table if not exists public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_logs enable row level security;

drop policy if exists "Admins can read admin_logs" on public.admin_logs;
create policy "Admins can read admin_logs"
  on public.admin_logs for select
  to authenticated
  using (public.is_admin());

-- Internal log helper
create or replace function public._log_admin_action(
  p_action text,
  p_target_type text default null,
  p_target_id text default null,
  p_details jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_logs (admin_id, action, target_type, target_id, details)
  values (auth.uid(), p_action, p_target_type, p_target_id, coalesce(p_details, '{}'::jsonb));
end;
$$;

revoke execute on function public._log_admin_action(text, text, text, jsonb) from public, anon, authenticated;

-- 4. Live Buy Packages table
create table if not exists public.packages (
  id text primary key,
  amount numeric not null check (amount > 0),
  method text not null check (method in ('BKASH', 'NAGAD')),
  bonus_rate numeric not null default 3.0 check (bonus_rate >= 0),
  bonus_amount numeric not null default 0 check (bonus_amount >= 0),
  send_money_number text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.packages enable row level security;

drop policy if exists "Anyone can read active packages" on public.packages;
create policy "Anyone can read active packages"
  on public.packages for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

-- Seed default packages (matching src/data/mockData.js)
insert into public.packages (id, amount, method, bonus_rate, bonus_amount, send_money_number, sort_order) values
  ('pkg-100-1', 150, 'BKASH', 3.0, 4.5, '01712-987654', 10),
  ('pkg-100-2', 180, 'NAGAD', 3.0, 5.4, '01812-345678', 20),
  ('pkg-1', 200, 'NAGAD', 3.1, 13.45, '01812-345678', 30),
  ('pkg-200-2', 350, 'BKASH', 3.15, 11.03, '01715-223344', 40),
  ('pkg-4', 500, 'BKASH', 3.25, 16.25, '01719-445566', 50),
  ('pkg-500-2', 750, 'NAGAD', 3.3, 24.75, '01819-778899', 60),
  ('pkg-5', 1000, 'NAGAD', 3.4, 34.0, '01819-778899', 70),
  ('pkg-1k-2', 1500, 'BKASH', 3.45, 51.75, '01712-987654', 80),
  ('pkg-2', 2580, 'BKASH', 3.1, 14.38, '01712-987654', 90),
  ('pkg-3', 3500, 'NAGAD', 3.5, 122.5, '01812-345678', 100),
  ('pkg-6', 5000, 'BKASH', 3.6, 180.0, '01711-009988', 110),
  ('pkg-5k-2', 7500, 'NAGAD', 3.7, 277.5, '01819-778899', 120),
  ('pkg-10k-1', 12000, 'BKASH', 3.85, 462.0, '01711-009988', 130),
  ('pkg-10k-2', 18000, 'NAGAD', 4.0, 720.0, '01812-345678', 140)
on conflict (id) do nothing;

-- 5. Single-row app_settings table
create table if not exists public.app_settings (
  id int primary key check (id = 1),
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

drop policy if exists "Anyone can read app_settings" on public.app_settings;
create policy "Anyone can read app_settings"
  on public.app_settings for select
  to anon, authenticated
  using (true);

insert into public.app_settings (id, settings) values (
  1,
  jsonb_build_object(
    'telegram_support_handle', '@PayLinkSupport',
    'telegram_support_url', 'https://t.me/PayLinkSupport',
    'telegram_channel_url', 'https://t.me/PayLinkOfficial',
    'banner_url', './home-banner.jpg',
    'notice_enabled', true,
    'notice_text_bn', 'সর্বনিম্ন উত্তোলন ৳ 200 • 24 ঘন্টা অটো সার্ভিস চালু আছে',
    'notice_text_en', 'Min withdraw ৳ 200 • 24/7 automated service active',
    'maintenance_mode', false,
    'maintenance_message_bn', 'সাইট রক্ষণাবেক্ষণের কাজ চলছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
    'min_withdraw', 200,
    'withdraw_unlock_hours', 24,
    'auto_withdraw_enabled', true,
    'apk_download_url', 'https://github.com/md23282923-star/paylink/releases/download/latest/PayLink.apk',
    'latest_version', '1.0.0',
    'ref_level1_daily_commission', 10,
    'ref_level1_30d_bonus', 330,
    'ref_level2_30d_bonus', 110,
    'tutorial_steps', jsonb_build_array(
      jsonb_build_object('step', 1, 'title', 'প্ল্যাটফর্ম ব্যালেন্স কিনুন', 'desc', 'নিচের "কিনুন" ট্যাবে গিয়ে আপনার পছন্দের bKash বা Nagad প্যাকেজ নির্বাচন করুন এবং প্রদত্ত নাম্বারে সেন্ড মানি করে TrxID জমা দিন।'),
      jsonb_build_object('step', 2, 'title', 'প্রতি লোডে নিশ্চিত কমিশন পান', 'desc', 'প্রতিটি সফল ক্রয় অর্ডারে 3.00% থেকে 4.00% পর্যন্ত কমিশন আপনার মূল ব্যালেন্স এবং আজকের আয়ে যুক্ত হবে।'),
      jsonb_build_object('step', 3, 'title', 'গিফট ও রেফারেল বোনাস সংগ্রহ করুন', 'desc', 'মাঝখানের সবুজ "গিফট" বাটনে ক্লিক করে আপনার রেফারেল লিংক শেয়ার করুন এবং টিম কমিশন আয় করুন।'),
      jsonb_build_object('step', 4, 'title', '24 ঘন্টা পর পর নিরাপদ উত্তোলন', 'desc', '"উত্তোলন" ট্যাবে আপনার bKash বা Nagad নাম্বার সেট করুন এবং 24 ঘন্টা অটো বা ম্যানুয়াল উত্তোলন করুন।')
    )
  )
)
on conflict (id) do nothing;

-- ============================================================
-- 6. Admin RPC Functions (all SECURITY DEFINER + is_admin check)
-- ============================================================

create or replace function public.admin_check_me()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.admin_users%rowtype;
begin
  if auth.uid() is null then
    return jsonb_build_object('is_admin', false);
  end if;

  select * into v_row from public.admin_users where user_id = auth.uid();
  if not found then
    return jsonb_build_object('is_admin', false);
  end if;

  return jsonb_build_object(
    'is_admin', true,
    'role', v_row.role,
    'label', coalesce(v_row.label, 'Admin')
  );
end;
$$;

revoke execute on function public.admin_check_me() from public, anon;
grant execute on function public.admin_check_me() to authenticated;

-- Overview KPIs
create or replace function public.admin_get_overview()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total_users int;
  v_today_users int;
  v_banned_users int;
  v_total_referrals int;
  v_total_ref_commission numeric;
  v_total_ref_bonus numeric;
  v_active_wallets int;
  v_deleted_wallets int;
  v_active_packages int;
  v_pending_refs int;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  select count(*) into v_total_users from public.profiles;
  select count(*) into v_today_users from public.profiles where created_at::date = current_date;
  select count(*) into v_banned_users from public.profiles where coalesce(is_banned, false) = true;
  select count(*) into v_total_referrals from public.referrals;
  select coalesce(sum(amount), 0) into v_total_ref_commission from public.referral_earnings where earning_type = 'commission';
  select coalesce(sum(amount), 0) into v_total_ref_bonus from public.referral_earnings where earning_type <> 'commission';
  select count(*) into v_active_wallets from public.withdrawal_accounts where is_active = true;
  select count(*) into v_deleted_wallets from public.withdrawal_accounts where is_active = false;
  select count(*) into v_active_packages from public.packages where is_active = true;
  select count(*) into v_pending_refs from public.pending_referrals;

  return jsonb_build_object(
    'total_users', v_total_users,
    'today_users', v_today_users,
    'banned_users', v_banned_users,
    'total_referrals', v_total_referrals,
    'total_ref_commission', v_total_ref_commission,
    'total_ref_bonus', v_total_ref_bonus,
    'active_wallets', v_active_wallets,
    'deleted_wallets', v_deleted_wallets,
    'active_packages', v_active_packages,
    'pending_refs', v_pending_refs
  );
end;
$$;

revoke execute on function public.admin_get_overview() from public, anon;
grant execute on function public.admin_get_overview() to authenticated;

-- List users
create or replace function public.admin_list_users(
  p_search text default '',
  p_limit int default 100
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_q text := trim(coalesce(p_search, ''));
  v_rows jsonb;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  select coalesce(jsonb_agg(row_to_json(u)), '[]'::jsonb)
  into v_rows
  from (
    select
      p.id,
      p.display_id,
      p.phone,
      p.balance,
      p.today_income,
      p.total_bonus,
      p.referred_by,
      coalesce(p.is_banned, false) as is_banned,
      p.ban_reason,
      p.created_at,
      (select count(*) from public.withdrawal_accounts w where w.user_id = p.id and w.is_active = true) as wallet_count,
      (select count(*) from public.referrals r where r.referrer_id = p.id) as referral_count
    from public.profiles p
    where v_q = ''
       or coalesce(p.phone, '') ilike '%' || v_q || '%'
       or coalesce(p.display_id::text, '') ilike '%' || v_q || '%'
    order by p.created_at desc
    limit greatest(1, least(coalesce(p_limit, 100), 300))
  ) u;

  return v_rows;
end;
$$;

revoke execute on function public.admin_list_users(text, int) from public, anon;
grant execute on function public.admin_list_users(text, int) to authenticated;

-- Ban / Unban user
create or replace function public.admin_toggle_ban(
  p_user_id uuid,
  p_banned boolean,
  p_reason text default ''
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  perform set_config('app.admin_override', 'true', true);

  update public.profiles
  set is_banned = coalesce(p_banned, false),
      ban_reason = case when coalesce(p_banned, false) then nullif(trim(p_reason), '') else null end
  where id = p_user_id;

  perform public._log_admin_action(
    case when p_banned then 'USER_BANNED' else 'USER_UNBANNED' end,
    'profile',
    p_user_id::text,
    jsonb_build_object('reason', coalesce(p_reason, ''))
  );

  return true;
end;
$$;

revoke execute on function public.admin_toggle_ban(uuid, boolean, text) from public, anon;
grant execute on function public.admin_toggle_ban(uuid, boolean, text) to authenticated;

-- Adjust user balance manually with reason
create or replace function public.admin_adjust_balance(
  p_user_id uuid,
  p_delta numeric,
  p_reason text default 'Manual admin adjustment'
)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new_balance numeric;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  if p_delta is null or p_delta = 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  perform set_config('app.admin_override', 'true', true);

  update public.profiles
  set balance = greatest(0, coalesce(balance, 0) + p_delta)
  where id = p_user_id
  returning balance into v_new_balance;

  if not found then
    raise exception 'USER_NOT_FOUND';
  end if;

  perform public._log_admin_action(
    'BALANCE_ADJUSTED',
    'profile',
    p_user_id::text,
    jsonb_build_object('delta', p_delta, 'new_balance', v_new_balance, 'reason', coalesce(p_reason, ''))
  );

  return v_new_balance;
end;
$$;

revoke execute on function public.admin_adjust_balance(uuid, numeric, text) from public, anon;
grant execute on function public.admin_adjust_balance(uuid, numeric, text) to authenticated;

-- List withdrawal accounts (active + soft-deleted)
create or replace function public.admin_list_withdrawal_accounts(
  p_search text default '',
  p_status text default 'all'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_q text := trim(coalesce(p_search, ''));
  v_status text := lower(trim(coalesce(p_status, 'all')));
  v_rows jsonb;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  select coalesce(jsonb_agg(row_to_json(w)), '[]'::jsonb)
  into v_rows
  from (
    select
      wa.id,
      wa.user_id,
      p.display_id as user_display_id,
      p.phone as user_phone,
      wa.method,
      wa.account_number,
      wa.is_active,
      wa.created_at,
      wa.updated_at
    from public.withdrawal_accounts wa
    left join public.profiles p on p.id = wa.user_id
    where (
      v_status = 'all'
      or (v_status = 'active' and wa.is_active = true)
      or (v_status = 'deleted' and wa.is_active = false)
    )
    and (
      v_q = ''
      or wa.account_number ilike '%' || v_q || '%'
      or coalesce(p.display_id::text, '') ilike '%' || v_q || '%'
      or coalesce(p.phone, '') ilike '%' || v_q || '%'
    )
    order by wa.updated_at desc
    limit 300
  ) w;

  return v_rows;
end;
$$;

revoke execute on function public.admin_list_withdrawal_accounts(text, text) from public, anon;
grant execute on function public.admin_list_withdrawal_accounts(text, text) to authenticated;

-- Restore soft-deleted withdrawal account
create or replace function public.admin_restore_withdrawal_account(p_account_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.withdrawal_accounts%rowtype;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  update public.withdrawal_accounts
  set is_active = true, updated_at = now()
  where id = p_account_id
  returning * into v_row;

  if not found then
    raise exception 'NOT_FOUND';
  end if;

  perform public._log_admin_action(
    'WALLET_RESTORED',
    'withdrawal_account',
    p_account_id::text,
    jsonb_build_object('method', v_row.method, 'account_number', v_row.account_number)
  );

  return true;
end;
$$;

revoke execute on function public.admin_restore_withdrawal_account(uuid) from public, anon;
grant execute on function public.admin_restore_withdrawal_account(uuid) to authenticated;

-- Permanently unlock (hard delete) a withdrawal account so another user can claim it
create or replace function public.admin_unlock_withdrawal_account(
  p_account_id uuid,
  p_reason text default ''
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.withdrawal_accounts%rowtype;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  delete from public.withdrawal_accounts
  where id = p_account_id
  returning * into v_row;

  if not found then
    raise exception 'NOT_FOUND';
  end if;

  perform public._log_admin_action(
    'WALLET_UNLOCKED',
    'withdrawal_account',
    p_account_id::text,
    jsonb_build_object('method', v_row.method, 'account_number', v_row.account_number, 'reason', coalesce(p_reason, ''))
  );

  return true;
end;
$$;

revoke execute on function public.admin_unlock_withdrawal_account(uuid, text) from public, anon;
grant execute on function public.admin_unlock_withdrawal_account(uuid, text) to authenticated;

-- Upsert package
create or replace function public.admin_upsert_package(
  p_id text,
  p_amount numeric,
  p_method text,
  p_bonus_rate numeric,
  p_bonus_amount numeric,
  p_send_money_number text,
  p_is_active boolean default true,
  p_sort_order int default 100
)
returns public.packages
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text := coalesce(nullif(trim(p_id), ''), 'pkg-' || extract(epoch from now())::bigint::text);
  v_row public.packages%rowtype;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  insert into public.packages (id, amount, method, bonus_rate, bonus_amount, send_money_number, is_active, sort_order, updated_at)
  values (v_id, p_amount, upper(trim(p_method)), p_bonus_rate, p_bonus_amount, trim(p_send_money_number), coalesce(p_is_active, true), coalesce(p_sort_order, 100), now())
  on conflict (id) do update set
    amount = excluded.amount,
    method = excluded.method,
    bonus_rate = excluded.bonus_rate,
    bonus_amount = excluded.bonus_amount,
    send_money_number = excluded.send_money_number,
    is_active = excluded.is_active,
    sort_order = excluded.sort_order,
    updated_at = now()
  returning * into v_row;

  perform public._log_admin_action(
    'PACKAGE_SAVED',
    'package',
    v_id,
    jsonb_build_object('amount', v_row.amount, 'method', v_row.method, 'active', v_row.is_active)
  );

  return v_row;
end;
$$;

revoke execute on function public.admin_upsert_package(text, numeric, text, numeric, numeric, text, boolean, int) from public, anon;
grant execute on function public.admin_upsert_package(text, numeric, text, numeric, numeric, text, boolean, int) to authenticated;

-- Delete package
create or replace function public.admin_delete_package(p_id text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  delete from public.packages where id = p_id;
  perform public._log_admin_action('PACKAGE_DELETED', 'package', p_id, '{}'::jsonb);
  return true;
end;
$$;

revoke execute on function public.admin_delete_package(text) from public, anon;
grant execute on function public.admin_delete_package(text) to authenticated;

-- Bulk update Send Money number for BKASH or NAGAD
create or replace function public.admin_bulk_update_send_money_number(
  p_method text,
  p_number text
)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
  v_method text := upper(trim(p_method));
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  if v_method not in ('BKASH', 'NAGAD') then
    raise exception 'INVALID_METHOD';
  end if;

  update public.packages
  set send_money_number = trim(p_number), updated_at = now()
  where method = v_method;

  get diagnostics v_count = row_count;

  perform public._log_admin_action(
    'BULK_NUMBER_UPDATED',
    'package',
    v_method,
    jsonb_build_object('send_money_number', trim(p_number), 'updated_rows', v_count)
  );

  return v_count;
end;
$$;

revoke execute on function public.admin_bulk_update_send_money_number(text, text) from public, anon;
grant execute on function public.admin_bulk_update_send_money_number(text, text) to authenticated;

-- List referrals & pending referrals
create or replace function public.admin_list_referrals(p_limit int default 150)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_refs jsonb;
  v_pending jsonb;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  select coalesce(jsonb_agg(row_to_json(r)), '[]'::jsonb)
  into v_refs
  from (
    select
      ref.id,
      ref.level,
      ref.referred_display_id,
      ref.commission_earned,
      ref.bonus_earned,
      ref.active_days,
      ref.last_task_date,
      ref.created_at,
      p.display_id as referrer_display_id,
      p.phone as referrer_phone
    from public.referrals ref
    left join public.profiles p on p.id = ref.referrer_id
    order by ref.created_at desc
    limit greatest(1, least(coalesce(p_limit, 150), 300))
  ) r;

  select coalesce(jsonb_agg(row_to_json(pr)), '[]'::jsonb)
  into v_pending
  from (
    select *
    from public.pending_referrals
    order by created_at desc
    limit 50
  ) pr;

  return jsonb_build_object(
    'referrals', v_refs,
    'pending_referrals', v_pending
  );
end;
$$;

revoke execute on function public.admin_list_referrals(int) from public, anon;
grant execute on function public.admin_list_referrals(int) to authenticated;

-- Update app_settings (merges JSON patch)
create or replace function public.admin_update_settings(p_patch jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new jsonb;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  update public.app_settings
  set settings = coalesce(settings, '{}'::jsonb) || coalesce(p_patch, '{}'::jsonb),
      updated_at = now()
  where id = 1
  returning settings into v_new;

  perform public._log_admin_action('SETTINGS_UPDATED', 'app_settings', '1', coalesce(p_patch, '{}'::jsonb));

  return v_new;
end;
$$;

revoke execute on function public.admin_update_settings(jsonb) from public, anon;
grant execute on function public.admin_update_settings(jsonb) to authenticated;

-- List admin audit logs
create or replace function public.admin_list_logs(p_limit int default 100)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rows jsonb;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;

  select coalesce(jsonb_agg(row_to_json(l)), '[]'::jsonb)
  into v_rows
  from (
    select id, admin_id, action, target_type, target_id, details, created_at
    from public.admin_logs
    order by created_at desc
    limit greatest(1, least(coalesce(p_limit, 100), 300))
  ) l;

  return v_rows;
end;
$$;

revoke execute on function public.admin_list_logs(int) from public, anon;
grant execute on function public.admin_list_logs(int) to authenticated;

-- ============================================================
-- 7. How to make YOUR account an Admin:
-- After running this SQL, run this once with your own login phone:
--
--   insert into public.admin_users (user_id, role, label)
--   select id, 'super_admin', 'Owner'
--   from auth.users
--   where email = '017XXXXXXXX@paylink.site'
--   on conflict (user_id) do nothing;
-- ============================================================
