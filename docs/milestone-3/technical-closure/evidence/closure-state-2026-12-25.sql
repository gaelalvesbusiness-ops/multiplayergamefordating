-- Read-only: the TEST project's state for the technical closure of 25 Dec 2026. Switches, the AI
-- companion's settings (no key is kept in the database), the migration history's length and last
-- entry, and the photo pictures kept. Names and counts only: no e-mail address, id or message.
--   node guard.mjs ro -f sql/closure-state-2026-12-25.sql
select now() at time zone 'UTC' as checked_at_utc, current_setting('transaction_read_only') as read_only;
select string_agg(name, ', ' order by name) filter (where enabled) as switches_on,
       string_agg(name, ', ' order by name) filter (where not enabled) as switches_off
from private.feature_switches;
select s.provider, s.allow_mock_replies from private.ai_settings s;
select (select count(*) from private.ai_requests) as ai_provider_requests,
       (select max(created_at) at time zone 'UTC' from private.ai_requests) as ai_last_request_utc;
select count(*) as migrations_recorded, max(version) as last_version
from supabase_migrations.schema_migrations;
