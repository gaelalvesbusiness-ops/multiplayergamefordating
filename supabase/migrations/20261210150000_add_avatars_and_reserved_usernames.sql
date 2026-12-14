-- Avatars, and usernames that nobody can take.

-- Avatars are stored by name, and stay empty until the player picks one. The
-- pictures, and the same list of names, are in src/lib/avatars.ts.
alter table public.profiles
  add column avatar_id text
  constraint profiles_avatar_id_known check (
    avatar_id in (
      'amber', 'basil', 'cleo', 'dune', 'ember', 'frost',
      'grove', 'haze', 'indie', 'jet', 'koa', 'luna'
    )
  );

-- Players can see and change their own avatar. The existing row policies already
-- limit both to their own profile.
grant select (avatar_id), update (avatar_id) on public.profiles to authenticated;

-- Names that could pass for the people who run the game. Only the letters count,
-- so "Admin_1" is reserved too. Players with no username yet aren't affected. The
-- same list is in src/lib/validation.ts.
alter table public.profiles
  add constraint profiles_username_not_reserved check (
    regexp_replace(lower(username), '[^a-z]', '', 'g') not in (
      'admin', 'administrator', 'mod', 'moderator', 'multifulgame',
      'official', 'staff', 'support', 'system'
    )
  );
