import { getSql } from "./db";

let schemaReadyPromise: Promise<void> | null = null;

export function ensureDatabaseSchema() {
  schemaReadyPromise ??= createDatabaseSchema();
  return schemaReadyPromise;
}

async function createDatabaseSchema() {
  const sql = getSql();

  await sql`
    create table if not exists auth_users (
      id text primary key,
      name text not null,
      email text not null unique,
      plan text not null default 'free',
      password_hash text not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;

  await sql`
    alter table auth_users add column if not exists plan text not null default 'free'
  `;

  await sql`
    create table if not exists auth_sessions (
      id text primary key,
      user_id text not null references auth_users(id) on delete cascade,
      token_hash text not null unique,
      expires_at timestamptz not null,
      created_at timestamptz not null default now()
    )
  `;

  await sql`
    create index if not exists auth_sessions_user_id_idx on auth_sessions(user_id)
  `;

  await sql`
    create table if not exists resume_versions (
      id text primary key,
      user_id text not null references auth_users(id) on delete cascade,
      name text not null,
      draft jsonb not null,
      metadata jsonb not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;

  await sql`
    create index if not exists resume_versions_user_id_updated_at_idx on resume_versions(user_id, updated_at desc)
  `;

  await sql`
    create table if not exists application_kits (
      id text primary key,
      user_id text not null references auth_users(id) on delete cascade,
      resume_version_id text references resume_versions(id) on delete set null,
      title text not null,
      content text not null,
      snapshot jsonb not null,
      created_at timestamptz not null default now()
    )
  `;

  await sql`
    create index if not exists application_kits_user_id_created_at_idx on application_kits(user_id, created_at desc)
  `;
}
