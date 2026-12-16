-- Studio console (/admin) storage and API functions for Supabase Postgres.
--
-- The browser console talks to Cloudflare Pages Functions under /api/admin/*,
-- which call these functions through PostgREST with the service-role key.
-- Passwords are bcrypt-hashed by pgcrypto inside Postgres, so no password work
-- runs in the Worker.
--
-- Apply once in the Supabase SQL editor (or `supabase db push`). Every
-- statement is idempotent, so it is safe to run again later.
--
-- Row level security is on with no policies, and the functions are revoked
-- from the public API roles: only the server-side service key can use them.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admins (
  id serial primary key,
  email text not null,
  name text not null,
  password_hash text not null,
  created_at timestamptz not null default now(),
  last_login_at timestamptz,
  constraint admins_email_unique unique (email)
);

create table if not exists public.admin_sessions (
  -- SHA-256 of the random cookie token; the raw token is never stored.
  id text primary key,
  admin_id integer not null references public.admins(id) on delete cascade,
  user_agent text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.payments (
  -- The order number printed on the customer's receipt, e.g. SSC-2026-0A1B2C3D4E.
  id text primary key,
  product text not null,
  mode text not null,
  amount_paise integer not null,
  mobile text not null,
  utr text not null default '',
  status text not null default 'pending',
  note text not null default '',
  source text not null default 'checkout',
  sample boolean not null default false,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by integer references public.admins(id) on delete set null
);

create table if not exists public.inquiries (
  id serial primary key,
  kind text not null,
  topic text not null,
  name text not null,
  email text not null,
  extra text not null default '',
  details text not null,
  stage text not null default 'new',
  note text not null default '',
  source text not null default 'web',
  sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_activity (
  id serial primary key,
  admin_id integer references public.admins(id) on delete set null,
  action text not null,
  target text not null default '',
  detail text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists admin_sessions_admin_idx on public.admin_sessions (admin_id);
create index if not exists payments_status_idx on public.payments (status, created_at);
create index if not exists inquiries_kind_stage_idx on public.inquiries (kind, stage);
create index if not exists admin_activity_created_idx on public.admin_activity (created_at);

alter table public.admins enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.payments enable row level security;
alter table public.inquiries enable row level security;
alter table public.admin_activity enable row level security;

-- ---------------------------------------------------------------------------
-- Auth
-- ---------------------------------------------------------------------------

-- First-run setup. Only inserts while no administrator exists.
create or replace function public.console_setup(
  p_name text,
  p_email text,
  p_password text,
  p_session_hash text,
  p_expires_at timestamptz,
  p_user_agent text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := left(trim(coalesce(p_name, '')), 60);
  v_id integer;
begin
  -- Serialise concurrent first-run setups.
  perform pg_advisory_xact_lock(727274);

  insert into public.admins (name, email, password_hash)
  select v_name, v_email, crypt(p_password, gen_salt('bf', 10))
   where not exists (select 1 from public.admins)
  returning id into v_id;

  if v_id is null then
    return jsonb_build_object('ok', false, 'code', 'exists');
  end if;

  insert into public.admin_sessions (id, admin_id, user_agent, expires_at)
  values (p_session_hash, v_id, left(coalesce(p_user_agent, ''), 180), p_expires_at);

  insert into public.admin_activity (admin_id, action, target, detail)
  values (v_id, 'console.setup', left(v_email, 160), left(v_name, 300));

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

-- Email + password sign-in. Unknown emails still run a bcrypt comparison so
-- failed attempts take the same time either way.
create or replace function public.console_login(
  p_email text,
  p_password text,
  p_session_hash text,
  p_expires_at timestamptz,
  p_user_agent text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  -- bcrypt hash of a random passphrase, only compared when the email is unknown.
  v_decoy constant text := '$2a$10$pn.mG.ZJ2w/1Rj60xmkxg.rfHYxAiGES8buBLsCCwrYH1O3fzQWXq';
  v_email text := lower(trim(coalesce(p_email, '')));
  v_admin public.admins%rowtype;
  v_ok boolean := false;
begin
  select * into v_admin from public.admins where email = v_email;

  if found then
    v_ok := crypt(coalesce(p_password, ''), v_admin.password_hash) = v_admin.password_hash;
  else
    perform crypt(coalesce(p_password, ''), v_decoy);
  end if;

  if not v_ok then
    return jsonb_build_object('ok', false, 'code', 'invalid');
  end if;

  delete from public.admin_sessions where expires_at < now();

  insert into public.admin_sessions (id, admin_id, user_agent, expires_at)
  values (p_session_hash, v_admin.id, left(coalesce(p_user_agent, ''), 180), p_expires_at);

  update public.admins set last_login_at = now() where id = v_admin.id;

  insert into public.admin_activity (admin_id, action, target)
  values (v_admin.id, 'console.signin', left(v_admin.email, 160));

  return jsonb_build_object('ok', true, 'id', v_admin.id, 'name', v_admin.name, 'email', v_admin.email);
end;
$$;

-- Lightweight session check used by every guarded route.
create or replace function public.console_session(p_session_hash text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_admin record;
begin
  if p_session_hash is null or length(p_session_hash) <> 64 then
    return jsonb_build_object('ok', false);
  end if;

  select a.id, a.name, a.email, s.id as session_id
    into v_admin
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now()
   limit 1;

  if not found then
    return jsonb_build_object('ok', false);
  end if;

  return jsonb_build_object(
    'ok', true,
    'id', v_admin.id,
    'name', v_admin.name,
    'email', v_admin.email,
    'session_id', v_admin.session_id
  );
end;
$$;

create or replace function public.console_logout(p_session_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_email text;
begin
  delete from public.admin_sessions s
   using public.admins a
   where s.id = p_session_hash and a.id = s.admin_id
  returning a.id, a.email into v_admin_id, v_email;

  if v_admin_id is not null then
    insert into public.admin_activity (admin_id, action, target)
    values (v_admin_id, 'console.signout', left(v_email, 160));
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

-- ---------------------------------------------------------------------------
-- State
-- ---------------------------------------------------------------------------

-- Everything the console needs in one read. Without a valid session it only
-- reports whether first-run setup is still open.
create or replace function public.console_snapshot(p_session_hash text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_setup boolean;
  v_admin record;
  v_counts jsonb;
  v_tally jsonb;
  v_kpi jsonb;
  v_weeks jsonb;
  v_stages jsonb;
  v_queue jsonb;
  v_activity jsonb;
  v_payments jsonb;
  v_inquiries jsonb;
  v_team jsonb;
begin
  select not exists (select 1 from public.admins) into v_setup;

  select a.id, a.name, a.email, s.id as session_id
    into v_admin
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now()
   limit 1;

  if not found then
    return jsonb_build_object('setup', v_setup, 'admin', null);
  end if;

  select jsonb_build_object(
    'pending', (select count(*) from public.payments where status = 'pending'),
    'briefs', (select count(*) from public.inquiries where kind = 'brief' and stage = 'new'),
    'applications', (select count(*) from public.inquiries where kind = 'application' and stage = 'new')
  ) into v_counts;

  select jsonb_build_object(
    'pending', count(*) filter (where status = 'pending'),
    'verified', count(*) filter (where status = 'verified'),
    'rejected', count(*) filter (where status = 'rejected'),
    'all', count(*)
  ) into v_tally
  from public.payments;

  with b as (
    select date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' as m0,
           (date_trunc('month', now() at time zone 'Asia/Kolkata') - interval '1 month') at time zone 'Asia/Kolkata' as m1
  )
  select jsonb_build_object(
    'pending_count', (select count(*) from public.payments where status = 'pending'),
    'pending_paise', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'pending'),
    'month_paise', (select coalesce(sum(amount_paise), 0) from public.payments, b where status = 'verified' and reviewed_at >= b.m0),
    'month_count', (select count(*) from public.payments, b where status = 'verified' and reviewed_at >= b.m0),
    'prev_paise', (select coalesce(sum(amount_paise), 0) from public.payments, b where status = 'verified' and reviewed_at >= b.m1 and reviewed_at < b.m0),
    'briefs_week', (select count(*) from public.inquiries where kind = 'brief' and created_at > now() - interval '7 days'),
    'apps_week', (select count(*) from public.inquiries where kind = 'application' and created_at > now() - interval '7 days'),
    'won', (select count(*) from public.inquiries where kind = 'brief' and stage = 'won'),
    'lost', (select count(*) from public.inquiries where kind = 'brief' and stage = 'lost'),
    'records', (select count(*) from public.payments) + (select count(*) from public.inquiries),
    'sample_records', (select count(*) from public.payments where sample) + (select count(*) from public.inquiries where sample)
  ) into v_kpi;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('week', to_char(w, 'YYYY-MM-DD'), 'paise', coalesce(s.paise, 0), 'n', coalesce(s.n, 0))
      order by w
    ),
    '[]'::jsonb
  ) into v_weeks
  from generate_series(
    date_trunc('week', now() at time zone 'Asia/Kolkata') - interval '7 weeks',
    date_trunc('week', now() at time zone 'Asia/Kolkata'),
    interval '1 week'
  ) as w
  left join lateral (
    select coalesce(sum(p.amount_paise), 0) as paise, count(p.id) as n
      from public.payments p
     where p.status = 'verified'
       and date_trunc('week', p.reviewed_at at time zone 'Asia/Kolkata') = w
  ) s on true;

  select coalesce(jsonb_object_agg(stage, n), '{}'::jsonb) into v_stages
  from (
    select stage, count(*)::int as n
      from public.inquiries
     where kind = 'brief'
     group by stage
  ) t;

  select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) into v_queue
  from (
    select id, product, mode, amount_paise, mobile, utr, status, note, source, sample, created_at, reviewed_at
      from public.payments
     where status = 'pending'
     order by created_at asc, id asc
     limit 5
  ) q;

  select coalesce(jsonb_agg(to_jsonb(a)), '[]'::jsonb) into v_activity
  from (
    select ac.id, ac.action, ac.target, ac.detail, ac.created_at, ad.name as admin
      from public.admin_activity ac
      left join public.admins ad on ad.id = ac.admin_id
     order by ac.created_at desc, ac.id desc
     limit 10
  ) a;

  select coalesce(jsonb_agg(to_jsonb(p)), '[]'::jsonb) into v_payments
  from (
    select id, product, mode, amount_paise, mobile, utr, status, note, source, sample, created_at, reviewed_at
      from public.payments
     order by created_at desc, id desc
     limit 500
  ) p;

  select coalesce(jsonb_agg(to_jsonb(x) order by x.updated_at desc, x.id desc), '[]'::jsonb) into v_inquiries
  from (
    (select id, kind, topic, name, email, extra, details, stage, note, source, sample, created_at, updated_at
       from public.inquiries
      where kind = 'brief'
      order by updated_at desc, id desc
      limit 500)
    union all
    (select id, kind, topic, name, email, extra, details, stage, note, source, sample, created_at, updated_at
       from public.inquiries
      where kind = 'application'
      order by updated_at desc, id desc
      limit 500)
  ) x;

  select jsonb_build_object(
    'members', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', a.id,
          'name', a.name,
          'email', a.email,
          'created_at', a.created_at,
          'last_login_at', a.last_login_at
        )
        order by a.created_at asc, a.id asc
      )
      from public.admins a
    ), '[]'::jsonb),
    'sessions', (select count(*) from public.admin_sessions where admin_id = v_admin.id and expires_at > now()),
    'sample', (select count(*) from public.payments where sample) + (select count(*) from public.inquiries where sample)
  ) into v_team;

  return jsonb_build_object(
    'setup', v_setup,
    'admin', jsonb_build_object(
      'id', v_admin.id,
      'name', v_admin.name,
      'email', v_admin.email,
      'session_id', v_admin.session_id
    ),
    'counts', v_counts,
    'tally', v_tally,
    'overview', v_kpi || jsonb_build_object(
      'weeks', v_weeks,
      'stages', v_stages,
      'queue', v_queue,
      'activity', v_activity
    ),
    'payments', v_payments,
    'inquiries', v_inquiries,
    'team', v_team
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Records
-- ---------------------------------------------------------------------------

create or replace function public.console_payment_patch(
  p_session_hash text,
  p_ids jsonb,
  p_status text default null,
  p_set_note boolean default false,
  p_note text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin record;
  v_ids text[];
  v_count integer;
  v_list text;
  v_verb text;
begin
  select a.id into v_admin
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if not found then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  if p_status is not null and p_status not in ('pending', 'verified', 'rejected') then
    return jsonb_build_object('ok', false, 'code', 'invalid_status');
  end if;

  if p_status is null and not coalesce(p_set_note, false) then
    return jsonb_build_object('ok', false, 'code', 'nothing');
  end if;

  v_ids := array(
    select v
      from (
        select distinct value as v
          from jsonb_array_elements_text(case when jsonb_typeof(p_ids) = 'array' then p_ids else '[]'::jsonb end)
         where length(value) between 1 and 24
         limit 100
      ) t
  );

  with updated as (
    update public.payments
       set status = coalesce(p_status, status),
           reviewed_at = case
             when p_status is null then reviewed_at
             when p_status = 'pending' then null
             else now()
           end,
           reviewed_by = case
             when p_status is null then reviewed_by
             when p_status = 'pending' then null
             else v_admin.id
           end,
           note = case when coalesce(p_set_note, false) then coalesce(p_note, '') else note end
     where id = any(v_ids)
    returning id
  )
  select count(*)::int, left(string_agg(id, ', ' order by id), 160)
    into v_count, v_list
    from updated;

  if v_count = 0 then
    return jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  v_verb := case p_status when 'pending' then 'reopened' when 'verified' then 'verified' else 'rejected' end;

  if p_status is not null then
    insert into public.admin_activity (admin_id, action, target, detail)
    values (
      v_admin.id,
      'payment.' || p_status,
      v_list,
      v_count || ' payment' || case when v_count = 1 then '' else 's' end || ' ' || v_verb
    );
  end if;

  if coalesce(p_set_note, false) then
    insert into public.admin_activity (admin_id, action, target, detail)
    values (v_admin.id, 'payment.note', v_list, 'Internal note updated');
  end if;

  return jsonb_build_object('ok', true, 'count', v_count);
end;
$$;

create or replace function public.console_payment_delete(
  p_session_hash text,
  p_id text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  delete from public.payments where id = p_id;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  insert into public.admin_activity (admin_id, action, target)
  values (v_admin_id, 'payment.deleted', left(p_id, 160));

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.console_inquiry_patch(
  p_session_hash text,
  p_id integer,
  p_set_stage boolean default false,
  p_stage text default null,
  p_set_note boolean default false,
  p_note text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_row public.inquiries%rowtype;
  v_allowed text[];
  v_old_label text;
  v_new_label text;
  v_ref text;
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  select * into v_row from public.inquiries where id = p_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  if not coalesce(p_set_stage, false) and not coalesce(p_set_note, false) then
    return jsonb_build_object('ok', false, 'code', 'nothing');
  end if;

  if coalesce(p_set_stage, false) then
    v_allowed := case v_row.kind
      when 'brief' then array['new', 'contacted', 'proposal', 'won', 'lost']
      when 'application' then array['new', 'reviewing', 'interview', 'offer', 'declined']
      else array[]::text[]
    end;
    if p_stage is null or not (p_stage = any(v_allowed)) then
      return jsonb_build_object('ok', false, 'code', 'invalid_stage');
    end if;
  end if;

  v_old_label := case v_row.kind
    when 'brief' then case v_row.stage
      when 'new' then 'New' when 'contacted' then 'Contacted' when 'proposal' then 'Proposal sent'
      when 'won' then 'Won' when 'lost' then 'Lost' else v_row.stage end
    else case v_row.stage
      when 'new' then 'New' when 'reviewing' then 'Reviewing' when 'interview' then 'Interview'
      when 'offer' then 'Offer' when 'declined' then 'Declined' else v_row.stage end
  end;

  v_new_label := case v_row.kind
    when 'brief' then case p_stage
      when 'new' then 'New' when 'contacted' then 'Contacted' when 'proposal' then 'Proposal sent'
      when 'won' then 'Won' when 'lost' then 'Lost' else p_stage end
    else case p_stage
      when 'new' then 'New' when 'reviewing' then 'Reviewing' when 'interview' then 'Interview'
      when 'offer' then 'Offer' when 'declined' then 'Declined' else p_stage end
  end;

  update public.inquiries
     set stage = case when coalesce(p_set_stage, false) then p_stage else stage end,
         note = case when coalesce(p_set_note, false) then coalesce(p_note, '') else note end,
         updated_at = now()
   where id = p_id;

  v_ref := 'INQ-' || lpad(p_id::text, 5, '0');

  if coalesce(p_set_stage, false) and p_stage is distinct from v_row.stage then
    insert into public.admin_activity (admin_id, action, target, detail)
    values (
      v_admin_id,
      v_row.kind || '.moved',
      v_ref,
      left(v_row.name || ': ' || v_old_label || ' → ' || v_new_label, 300)
    );
  end if;

  if coalesce(p_set_note, false) then
    insert into public.admin_activity (admin_id, action, target, detail)
    values (v_admin_id, v_row.kind || '.note', v_ref, left('Note on ' || v_row.name, 300));
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.console_inquiry_delete(
  p_session_hash text,
  p_id integer
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_kind text;
  v_name text;
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  delete from public.inquiries where id = p_id returning kind, name into v_kind, v_name;
  if v_kind is null then
    return jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  insert into public.admin_activity (admin_id, action, target, detail)
  values (v_admin_id, v_kind || '.deleted', 'INQ-' || lpad(p_id::text, 5, '0'), left(v_name, 300));

  return jsonb_build_object('ok', true);
end;
$$;

-- ---------------------------------------------------------------------------
-- Team
-- ---------------------------------------------------------------------------

create or replace function public.console_team_create(
  p_session_hash text,
  p_name text,
  p_email text,
  p_password text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_name text := left(trim(coalesce(p_name, '')), 60);
  v_email text := lower(trim(coalesce(p_email, '')));
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  begin
    insert into public.admins (name, email, password_hash)
    values (v_name, v_email, crypt(p_password, gen_salt('bf', 10)));
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'exists');
  end;

  insert into public.admin_activity (admin_id, action, target, detail)
  values (v_admin_id, 'team.added', left(v_email, 160), left(v_name, 300));

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.console_team_password(
  p_session_hash text,
  p_current text,
  p_next text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin record;
begin
  select a.id, a.email, a.password_hash into v_admin
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if not found then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  if crypt(coalesce(p_current, ''), v_admin.password_hash) is distinct from v_admin.password_hash then
    return jsonb_build_object('ok', false, 'code', 'bad_password');
  end if;

  update public.admins
     set password_hash = crypt(p_next, gen_salt('bf', 10))
   where id = v_admin.id;

  -- Keep this session signed in; end every other session for safety.
  delete from public.admin_sessions where admin_id = v_admin.id and id <> p_session_hash;

  insert into public.admin_activity (admin_id, action, target)
  values (v_admin.id, 'team.password', left(v_admin.email, 160));

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.console_team_revoke(p_session_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin record;
  v_count integer;
begin
  select a.id, a.email into v_admin
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if not found then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  with gone as (
    delete from public.admin_sessions
     where admin_id = v_admin.id and id <> p_session_hash
    returning id
  )
  select count(*)::int into v_count from gone;

  insert into public.admin_activity (admin_id, action, target, detail)
  values (
    v_admin.id,
    'team.revoked',
    left(v_admin.email, 160),
    v_count || ' other session' || case when v_count = 1 then '' else 's' end || ' ended'
  );

  return jsonb_build_object('ok', true, 'count', v_count);
end;
$$;

create or replace function public.console_team_remove(
  p_session_hash text,
  p_id integer
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_total integer;
  v_email text;
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  if p_id is null or p_id = v_admin_id then
    return jsonb_build_object('ok', false, 'code', 'self');
  end if;

  perform pg_advisory_xact_lock(727274);

  select count(*) into v_total from public.admins;
  if v_total <= 1 then
    return jsonb_build_object('ok', false, 'code', 'last');
  end if;

  delete from public.admins where id = p_id returning email into v_email;
  if v_email is null then
    return jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  insert into public.admin_activity (admin_id, action, target)
  values (v_admin_id, 'team.removed', left(v_email, 160));

  return jsonb_build_object('ok', true);
end;
$$;

-- ---------------------------------------------------------------------------
-- Sample data
-- ---------------------------------------------------------------------------

-- Sample records are flagged `sample` so they can be removed without touching
-- real data.
create or replace function public.console_sample_load(p_session_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_payments integer;
  v_inquiries integer;
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  delete from public.payments where sample;
  delete from public.inquiries where sample;

  insert into public.payments (
    id, product, mode, amount_paise, mobile, utr, status, note, source, sample,
    created_at, reviewed_at, reviewed_by
  )
  select
    'SSC-' || to_char(now(), 'YYYY') || '-' || upper(encode(gen_random_bytes(5), 'hex')),
    s.product,
    s.mode,
    (s.rupees * 100)::integer,
    s.mobile,
    s.utr,
    s.status,
    s.note,
    'sample',
    true,
    now() - (s.days * interval '1 day'),
    case
      when s.status = 'pending' then null
      else now() - (greatest(0.05, s.days - 0.6) * interval '1 day')
    end,
    case when s.status = 'pending' then null else v_admin_id end
  from (
    values
      ('Web Development / Standard', 'Full Plan Payment', 24999, 'verified', 47, '9822014471', '418203339921', 'Matched to the HDFC statement.'),
      ('App Development / Basic', 'Full Plan Payment', 9999, 'verified', 40, '9890321187', '512094473382', ''),
      ('Custom project', 'Custom Advance Deposit', 10000, 'verified', 33, '9767402215', '', 'Advance for the dealer portal.'),
      ('Web Development / Basic', 'Full Plan Payment', 9999, 'verified', 26, '9403318842', '603318820417', ''),
      ('Custom project', 'Custom Advance Deposit', 5000, 'verified', 19, '9960114378', '731102938845', ''),
      ('App Development / Standard', 'Full Plan Payment', 24999, 'verified', 12, '9158823390', '845520193376', ''),
      ('Web Development / Standard', 'Full Plan Payment', 24999, 'verified', 5, '7020418863', '902281174456', 'Final payment before launch.'),
      ('Custom project', 'Custom Advance Deposit', 2500, 'verified', 2, '8806221974', '', ''),
      ('App Development / Premium', 'Full Plan Payment', 35000, 'pending', 2.4, '9637720518', '118839204471', ''),
      ('Custom project', 'Custom Advance Deposit', 2500, 'pending', 1.1, '9325516407', '', ''),
      ('Web Development / Basic', 'Full Plan Payment', 9999, 'pending', 0.2, '8459023361', '227784019953', ''),
      ('Custom project', 'Custom Advance Deposit', 1000, 'rejected', 9, '7387110294', '334019827765', 'UTR did not match any credit. Asked the customer for a screenshot.')
  ) as s(product, mode, rupees, status, days, mobile, utr, note);

  get diagnostics v_payments = row_count;

  insert into public.inquiries (
    kind, name, email, topic, extra, details, stage, source, sample, created_at, updated_at
  )
  select
    s.kind, s.name, s.email, s.topic, s.extra, s.details, s.stage, 'sample', true,
    now() - (s.days * interval '1 day'),
    now() - (greatest(0.05, s.days - 0.4) * interval '1 day')
  from (
    values
      ('brief', 'Aarav Deshmukh', 'aarav@deshmukhtextiles.example', 'E-commerce', '₹30,000 – ₹75,000', 'An online catalogue for our saree collection with UPI checkout and WhatsApp order updates.', 'new', 0.3),
      ('brief', 'Meera Kulkarni', 'meera@kulkarnidental.example', 'Web development', '₹15,000 – ₹30,000', 'A clinic website with appointment requests, timings and Google Maps directions.', 'new', 1.6),
      ('brief', 'Rohan Jadhav', 'rohan@walujprecision.example', 'Custom software', 'Over ₹75,000', 'Job-card tracking for our machining floor that supervisors can update from shop tablets.', 'contacted', 3),
      ('brief', 'Sana Shaikh', 'sana@chaiandco.example', 'Mobile app development', '₹30,000 – ₹75,000', 'A loyalty app for three café outlets with points, offers and push notifications.', 'proposal', 6),
      ('brief', 'Vikram Pawar', 'vikram@pawarlogistics.example', 'Business automation', '₹15,000 – ₹30,000', 'Send delivery confirmations automatically when a driver closes a trip.', 'proposal', 9),
      ('brief', 'Isha Joshi', 'isha@joshiarchitects.example', 'Web development', '₹15,000 – ₹30,000', 'A portfolio site with project galleries and an enquiry form for new clients.', 'won', 15),
      ('brief', 'Kabir Mehta', 'kabir@mehtaagro.example', 'AI development', 'Over ₹75,000', 'An assistant that answers dealer questions from our product manuals and price lists.', 'won', 22),
      ('brief', 'Neha Gaikwad', 'neha@gaikwadevents.example', 'Web development', 'Under ₹15,000', 'A single page listing our wedding event packages.', 'lost', 18),
      ('application', 'Pranav Shinde', 'pranav.shinde@mail.example', 'Software Developer Intern', 'https://portfolio.example/pranav', 'Built a Flutter attendance app for my college. Available 25 hours a week.', 'new', 0.8),
      ('application', 'Ananya Rao', 'ananya.rao@mail.example', 'UI/UX Designer', 'https://ananya.example', 'Figma case studies for two local brands. Looking for a remote internship.', 'reviewing', 4),
      ('application', 'Yash Bhosale', 'yash.bhosale@mail.example', 'Freelance Web/App Developer', 'https://yash.example', 'React and Firebase projects delivered for three small businesses.', 'interview', 7),
      ('application', 'Riya Kale', 'riya.kale@mail.example', 'Content Creator', '', 'I run a tech reels page with 12k followers and edit in CapCut and Premiere.', 'offer', 11),
      ('application', 'Omkar Wagh', 'omkar.wagh@mail.example', 'Software Developer Intern', '', 'Learning JavaScript and have built two static websites.', 'declined', 16)
  ) as s(kind, name, email, topic, extra, details, stage, days);

  get diagnostics v_inquiries = row_count;

  insert into public.admin_activity (admin_id, action, target, detail)
  values (
    v_admin_id,
    'sample.loaded',
    'Sample data',
    v_payments || ' payments and ' || v_inquiries || ' briefs or applications'
  );

  return jsonb_build_object('ok', true, 'count', v_payments + v_inquiries);
end;
$$;

create or replace function public.console_sample_clear(p_session_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_payments integer;
  v_inquiries integer;
  v_removed integer;
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  delete from public.payments where sample;
  get diagnostics v_payments = row_count;

  delete from public.inquiries where sample;
  get diagnostics v_inquiries = row_count;

  v_removed := v_payments + v_inquiries;

  if v_removed > 0 then
    insert into public.admin_activity (admin_id, action, target, detail)
    values (
      v_admin_id,
      'sample.cleared',
      'Sample data',
      v_payments || ' payments and ' || v_inquiries || ' briefs or applications removed'
    );
  end if;

  return jsonb_build_object('ok', true, 'removed', v_removed);
end;
$$;

-- ---------------------------------------------------------------------------
-- Export
-- ---------------------------------------------------------------------------

create or replace function public.console_export_rows(
  p_session_hash text,
  p_status text
) returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_admin_id integer;
  v_status text := case when p_status in ('pending', 'verified', 'rejected') then p_status else 'all' end;
  v_rows jsonb;
begin
  select a.id into v_admin_id
    from public.admin_sessions s
    join public.admins a on a.id = s.admin_id
   where s.id = p_session_hash and s.expires_at > now();

  if v_admin_id is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  select coalesce(jsonb_agg(to_jsonb(p) order by p.created_at desc, p.id desc), '[]'::jsonb) into v_rows
  from (
    select id, status, amount_paise, product, mode, mobile, utr, created_at, reviewed_at, note, sample
      from public.payments
     where v_status = 'all' or status = v_status
     order by created_at desc, id desc
     limit 10000
  ) p;

  return jsonb_build_object('ok', true, 'rows', v_rows);
end;
$$;

-- ---------------------------------------------------------------------------
-- Privileges
-- ---------------------------------------------------------------------------

-- Only the server-side service key may call these functions or read the tables.
do $$
declare
  r record;
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on table public.admins, public.admin_sessions, public.payments, public.inquiries, public.admin_activity from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on table public.admins, public.admin_sessions, public.payments, public.inquiries, public.admin_activity from authenticated';
  end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant all on table public.admins, public.admin_sessions, public.payments, public.inquiries, public.admin_activity to service_role';
    execute 'grant usage, select on all sequences in schema public to service_role';
  end if;

  for r in
    select format('%I.%I(%s)', n.nspname, p.proname, pg_get_function_identity_arguments(p.oid)) as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname like 'console\_%'
  loop
    execute format('revoke all on function %s from public', r.sig);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon', r.sig);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke all on function %s from authenticated', r.sig);
    end if;
    if exists (select 1 from pg_roles where rolname = 'service_role') then
      execute format('grant execute on function %s to service_role', r.sig);
    end if;
  end loop;
end $$;
