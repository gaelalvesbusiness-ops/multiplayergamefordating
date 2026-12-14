-- Settings each player chooses for themselves: the app's language, their country,
-- and whether they're open to meeting people.
--
-- The language is private, so it goes on profiles with the username and avatar.
-- Country and availability are things other players may see once discovery
-- exists, so they go in public_profiles, kept apart from profiles as planned in
-- docs/milestone-2/step-1/database-architecture.md. For now nobody can read
-- either table but the player it belongs to.
--
-- Existing players keep everything they have. Their language starts empty, which
-- means "follow the device", and their public profile starts with the defaults
-- below.
--
-- To undo this:
--   drop function public.update_public_profile(jsonb);
--   drop trigger add_public_profile on public.profiles;
--   drop function private.add_public_profile();
--   drop table public.public_profiles;
--   alter table public.profiles drop column preferred_language;


-- Language -------------------------------------------------------------------

-- Empty until the player picks one, and empty again if they go back to the
-- device's language. The same list is in src/i18n/languages.ts.
alter table public.profiles
  add column preferred_language text
  constraint profiles_preferred_language_known check (preferred_language in ('pt-BR', 'en', 'es'));

-- The existing row policies already limit both to the player's own profile, and
-- every change counts towards their edit limit (limit_profile_edits.sql).
grant select (preferred_language), update (preferred_language)
  on public.profiles to authenticated;


-- Public profile -------------------------------------------------------------

create table public.public_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  -- ISO 3166-1 alpha-2, or empty. Players pick it; it's never worked out from
  -- where they are. The same list is in src/lib/countries.ts.
  country_code text,
  -- Off until the player turns it on, so nothing is shown by accident.
  show_country boolean not null default false,
  --   available  happy to hear from people
  --   busy       doesn't want to hear from anyone right now
  --   hidden     doesn't want to be found
  -- This isn't whether they're online. The app already knows that from their
  -- live connection, and it isn't stored.
  availability_status text not null default 'available',
  updated_at timestamptz not null default now(),
  constraint public_profiles_country_code_known check (
    country_code in (
      'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AQ', 'AR', 'AS', 'AT', 'AU', 'AW',
      'AX', 'AZ', 'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN',
      'BO', 'BQ', 'BR', 'BS', 'BT', 'BV', 'BW', 'BY', 'BZ', 'CA', 'CC', 'CD', 'CF', 'CG',
      'CH', 'CI', 'CK', 'CL', 'CM', 'CN', 'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ',
      'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ', 'EC', 'EE', 'EG', 'EH', 'ER', 'ES', 'ET', 'FI',
      'FJ', 'FK', 'FM', 'FO', 'FR', 'GA', 'GB', 'GD', 'GE', 'GF', 'GG', 'GH', 'GI', 'GL',
      'GM', 'GN', 'GP', 'GQ', 'GR', 'GS', 'GT', 'GU', 'GW', 'GY', 'HK', 'HM', 'HN', 'HR',
      'HT', 'HU', 'ID', 'IE', 'IL', 'IM', 'IN', 'IO', 'IQ', 'IR', 'IS', 'IT', 'JE', 'JM',
      'JO', 'JP', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ', 'LA',
      'LB', 'LC', 'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA', 'MC', 'MD', 'ME',
      'MF', 'MG', 'MH', 'MK', 'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU',
      'MV', 'MW', 'MX', 'MY', 'MZ', 'NA', 'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP',
      'NR', 'NU', 'NZ', 'OM', 'PA', 'PE', 'PF', 'PG', 'PH', 'PK', 'PL', 'PM', 'PN', 'PR',
      'PS', 'PT', 'PW', 'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW', 'SA', 'SB', 'SC', 'SD',
      'SE', 'SG', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS', 'ST', 'SV',
      'SX', 'SY', 'SZ', 'TC', 'TD', 'TF', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO',
      'TR', 'TT', 'TV', 'TW', 'TZ', 'UA', 'UG', 'UM', 'US', 'UY', 'UZ', 'VA', 'VC', 'VE',
      'VG', 'VI', 'VN', 'VU', 'WF', 'WS', 'YE', 'YT', 'ZA', 'ZM', 'ZW'
    )
  ),
  constraint public_profiles_availability_status_known check (
    availability_status in ('available', 'busy', 'hidden')
  )
);

-- Every profile has one, made with it. The function lives outside the public
-- schema so it can't be called through the API.
create function private.add_public_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.public_profiles (id) values (new.id);
  return new;
end;
$$;

revoke execute on function private.add_public_profile() from public;

create trigger add_public_profile
  after insert on public.profiles
  for each row execute function private.add_public_profile();

-- And the players who are already here.
insert into public.public_profiles (id)
select p.id from public.profiles p
on conflict (id) do nothing;


-- Access ---------------------------------------------------------------------

-- Players can read their own row, and only these columns. Others will see it
-- only through functions that discovery adds later, which choose what to show.
-- There are no insert, update or delete rights: changes go through
-- update_public_profile() below.
alter table public.public_profiles enable row level security;

revoke all on public.public_profiles from public, anon, authenticated;
grant select (id, country_code, show_country, availability_status, updated_at)
  on public.public_profiles to authenticated;

create policy "Players can view their own public profile"
  on public.public_profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- Changes the player's own public profile. `changes` holds only the settings to
-- change, for example {"availability_status": "busy"} or {"country_code": null}.
-- Each change counts towards the player's edit limit.
create function public.update_public_profile(changes jsonb)
returns table (country_code text, show_country boolean, availability_status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  if jsonb_typeof(changes) is distinct from 'object' then
    raise exception 'invalid_settings';
  end if;
  if exists (
      select 1 from jsonb_object_keys(changes) as setting
      where setting not in ('country_code', 'show_country', 'availability_status')
    )
    or jsonb_typeof(changes -> 'country_code') not in ('string', 'null')
    or jsonb_typeof(changes -> 'show_country') <> 'boolean'
    or jsonb_typeof(changes -> 'availability_status') <> 'string'
  then
    raise exception 'invalid_settings';
  end if;

  perform private.count_game_action(me);

  begin
    return query
    update public.public_profiles p
    set country_code = case
          when changes ? 'country_code' then changes ->> 'country_code' else p.country_code
        end,
        show_country = case
          when changes ? 'show_country' then (changes ->> 'show_country')::boolean
          else p.show_country
        end,
        availability_status = case
          when changes ? 'availability_status' then changes ->> 'availability_status'
          else p.availability_status
        end,
        updated_at = now()
    where p.id = me
    returning p.country_code, p.show_country, p.availability_status;
  exception when check_violation then
    raise exception 'invalid_settings';
  end;

  if not found then
    raise exception 'profile_not_found';
  end if;
end;
$$;

revoke execute on function public.update_public_profile(jsonb) from public, anon, authenticated;
grant execute on function public.update_public_profile(jsonb) to authenticated;
