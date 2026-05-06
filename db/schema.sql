-- ApplyKit AI database schema
-- This file mirrors the runtime migrations in src/lib/server/schema.ts.
-- You can run it manually in production before disabling automatic schema setup.

create table if not exists schema_migrations (
  id text primary key,
  applied_at timestamptz not null default now()
);

create table if not exists auth_users (
  id text primary key,
  name text not null,
  email text not null unique,
  role text not null default 'user',
  plan text not null default 'free',
  stripe_customer_id text,
  stripe_subscription_id text,
  revenuecat_app_user_id text,
  revenuecat_entitlement_id text,
  revenuecat_product_id text,
  preferred_locale text not null default 'en',
  preferred_theme text not null default 'system',
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table auth_users add column if not exists role text not null default 'user';
alter table auth_users add column if not exists plan text not null default 'free';
alter table auth_users add column if not exists stripe_customer_id text;
alter table auth_users add column if not exists stripe_subscription_id text;
alter table auth_users add column if not exists revenuecat_app_user_id text;
alter table auth_users add column if not exists revenuecat_entitlement_id text;
alter table auth_users add column if not exists revenuecat_product_id text;
alter table auth_users add column if not exists preferred_locale text not null default 'en';
alter table auth_users add column if not exists preferred_theme text not null default 'system';
create index if not exists auth_users_revenuecat_app_user_id_idx on auth_users(revenuecat_app_user_id);

create table if not exists auth_sessions (
  id text primary key,
  user_id text not null references auth_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists auth_sessions_user_id_idx on auth_sessions(user_id);
create index if not exists auth_sessions_expires_at_idx on auth_sessions(expires_at);

create table if not exists resume_versions (
  id text primary key,
  user_id text not null references auth_users(id) on delete cascade,
  name text not null,
  draft jsonb not null,
  metadata jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resume_versions_user_id_updated_at_idx on resume_versions(user_id, updated_at desc);

create table if not exists application_kits (
  id text primary key,
  user_id text not null references auth_users(id) on delete cascade,
  resume_version_id text references resume_versions(id) on delete set null,
  title text not null,
  content text not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists application_kits_user_id_created_at_idx on application_kits(user_id, created_at desc);

create table if not exists plan_usage_events (
  id text primary key,
  user_id text not null references auth_users(id) on delete cascade,
  event_type text not null,
  created_at timestamptz not null default now()
);

create index if not exists plan_usage_events_user_month_idx on plan_usage_events(user_id, event_type, created_at desc);
