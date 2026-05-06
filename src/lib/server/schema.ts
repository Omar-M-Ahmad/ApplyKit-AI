import { getSql } from "./db";

let schemaReadyPromise: Promise<void> | null = null;

/**
 * Ensures the database schema exists only when explicit auto-migration is enabled.
 *
 * Runtime rendering must not run migrations. Pages should query existing tables,
 * while migrations should be executed with `pnpm db:migrate` before development
 * or deployment. Set APPLYKIT_AUTO_MIGRATE=true only for disposable local demos.
 */
export function ensureDatabaseSchema() {
  if (process.env.APPLYKIT_AUTO_MIGRATE !== "true") {
    return Promise.resolve();
  }

  schemaReadyPromise ??= runDatabaseMigrations();
  return schemaReadyPromise;
}

export async function runDatabaseMigrations() {
  const sql = getSql();

  await sql`
    create table if not exists schema_migrations (
      id text primary key,
      applied_at timestamptz not null default now()
    )
  `;

  const appliedRows = (await sql`select id from schema_migrations`) as Array<{ id: string }>;
  const applied = new Set(appliedRows.map((row) => row.id));

  for (const migration of migrations) {
    if (applied.has(migration.id)) continue;
    await migration.up(sql);
    await sql`insert into schema_migrations (id) values (${migration.id})`;
  }
}

type SqlClient = ReturnType<typeof getSql>;

const migrations: Array<{ id: string; up: (sql: SqlClient) => Promise<void> }> = [
  {
    id: "0001_core_auth_and_resumes",
    async up(sql) {
      await sql`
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
        )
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

      await sql`create index if not exists auth_sessions_user_id_idx on auth_sessions(user_id)`;
      await sql`create index if not exists auth_sessions_expires_at_idx on auth_sessions(expires_at)`;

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

      await sql`create index if not exists resume_versions_user_id_updated_at_idx on resume_versions(user_id, updated_at desc)`;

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

      await sql`create index if not exists application_kits_user_id_created_at_idx on application_kits(user_id, created_at desc)`;
    }
  },
  {
    id: "0002_plans_roles_billing_and_usage",
    async up(sql) {
      await sql`alter table auth_users add column if not exists role text not null default 'user'`;
      await sql`alter table auth_users add column if not exists plan text not null default 'free'`;
      await sql`alter table auth_users add column if not exists stripe_customer_id text`;
      await sql`alter table auth_users add column if not exists stripe_subscription_id text`;

      await sql`
        create table if not exists plan_usage_events (
          id text primary key,
          user_id text not null references auth_users(id) on delete cascade,
          event_type text not null,
          created_at timestamptz not null default now()
        )
      `;

      await sql`create index if not exists plan_usage_events_user_month_idx on plan_usage_events(user_id, event_type, created_at desc)`;
    }
  },
  {
    id: "0003_user_preferences_and_revenuecat",
    async up(sql) {
      await sql`alter table auth_users add column if not exists preferred_locale text not null default 'en'`;
      await sql`alter table auth_users add column if not exists preferred_theme text not null default 'system'`;
      await sql`alter table auth_users add column if not exists revenuecat_app_user_id text`;
      await sql`alter table auth_users add column if not exists revenuecat_entitlement_id text`;
      await sql`alter table auth_users add column if not exists revenuecat_product_id text`;
      await sql`create index if not exists auth_users_revenuecat_app_user_id_idx on auth_users(revenuecat_app_user_id)`;
    }
  }
];
