-- Makes new tables and functions private until a migration grants access to them.
--
-- Until now, a new table let everyone, even logged out, empty it or attach
-- triggers to it, and everyone could run a new function. Every migration so far
-- has taken those rights away, but one that forgot would have left a gap. This
-- doesn't affect anything that already exists.
--
-- To undo this:
--   alter default privileges for role postgres in schema public
--     grant truncate, references, trigger, maintain on tables to anon, authenticated;
--   alter default privileges for role postgres grant execute on functions to public;

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;

-- Postgres gives everyone this right across all schemas, so it has to be taken
-- away the same way. Doing it for "public" alone has no effect.
alter default privileges for role postgres
  revoke execute on functions from public;

alter default privileges for role postgres in schema public
  revoke execute on functions from anon, authenticated;
