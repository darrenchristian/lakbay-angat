-- Run via deploy/deploy-ubuntu.sh using psql with -v db_pass="$POSTGRES_PASSWORD"
-- Ensures all Supabase internal roles share the generated production DB password safely.

\set ON_ERROR_STOP on

alter role postgres with password :'db_pass';
alter role authenticator with password :'db_pass';
alter role supabase_auth_admin with password :'db_pass';
alter role supabase_storage_admin with password :'db_pass';
alter role supabase_admin with password :'db_pass';

-- Create schema_migrations tracking table if not yet present
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
  version text primary key,
  inserted_at timestamptz not null default now()
);
