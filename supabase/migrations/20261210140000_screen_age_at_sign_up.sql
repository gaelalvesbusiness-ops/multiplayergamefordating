-- Age screening at sign-up.
--
-- Players must declare a date of birth that makes them 18 or older. This is
-- self-declared screening, not identity verification. The registration form
-- checks first; this repeats the check on the server, where it can't be skipped.
--
-- The date of birth is checked and then discarded. No account can exist without
-- passing, so the account itself is the record that its owner declared they
-- were 18 or older.

create function private.screen_age()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  declared text := new.raw_user_meta_data ->> 'date_of_birth';
  born date;
begin
  if declared ~ '^\d{4}-\d{2}-\d{2}$' then
    begin
      born := declared::date;
    exception when datetime_field_overflow or invalid_datetime_format then
      born := null;
    end;
  end if;

  -- The extra day allows for players whose time zone is ahead of the database's.
  if born is null
    or born < date '1900-01-01'
    or born > (current_date + 1) - interval '18 years'
    or (new.raw_user_meta_data ->> 'age_confirmed') is distinct from 'true'
  then
    raise exception 'Sign-up requires a declared age of 18 or over.';
  end if;

  new.raw_user_meta_data := new.raw_user_meta_data - 'date_of_birth' - 'age_confirmed';
  return new;
end;
$$;

create trigger screen_age_at_sign_up
  before insert on auth.users
  for each row execute function private.screen_age();

-- Supabase Auth can copy sign-up details into auth.identities, so discard the
-- date of birth there too.
create function private.discard_declared_age()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.identity_data := new.identity_data - 'date_of_birth' - 'age_confirmed';
  return new;
end;
$$;

create trigger discard_declared_age
  before insert on auth.identities
  for each row execute function private.discard_declared_age();

revoke execute on function private.screen_age() from public;
revoke execute on function private.discard_declared_age() from public;
