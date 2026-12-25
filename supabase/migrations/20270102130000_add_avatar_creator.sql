-- Migration 53: the avatar creator. A player can build their own avatar from parts, in place of
-- one of the twelve portraits.
--
-- Milestone 2 left the client's advanced avatar creator unbuilt. This is its non-intimate part:
-- head and shoulders, always clothed, with skin tones, faces, eyes, brows, mouths, hair, facial
-- hair, outfits, accessories and backgrounds. Intimate or anatomical customisation stays out of
-- scope, and nothing here allows it. The art in the app is a placeholder, to be replaced when the
-- client's illustrations exist (docs/milestone-2/remaining-features/avatar-creator.md).
--
--   * the switch `avatar_creator`, off. Off, nobody's custom avatar is shown: everyone sees the
--     portraits, as now, and nothing saved is lost;
--   * private.avatar_parts: the parts, by slot. Some belong to an avatar pack of the shop
--     (add_shop.sql): only a player who owns the pack can use them. The app draws each part; the
--     same list is in src/lib/avatarParts.ts, and tests/avatarCreator.test.ts checks they agree;
--   * private.avatar_looks: each player's look, one part for every slot;
--   * who sees a custom avatar: the player, and only those who can already see them in the app,
--     their active matches, friends, linked partner in Modo Casal, and players discovery would
--     show them to. Never across a block, and never a suspended player's. Everyone else keeps
--     seeing the portrait the player chose;
--   * a part whose pack the player no longer owns (Premium ended, or a refund) shows as that
--     slot's usual part. The look keeps it, and it comes back if the pack does.
--
-- To undo this: drop the public functions get_avatar_creator, get_my_avatar_look,
-- save_avatar_look and get_avatar_looks; drop private.may_see_avatar_look,
-- private.effective_avatar_look, private.avatar_part_unlocked, private.avatar_looks and
-- private.avatar_parts; put back public.get_feature_availability as in add_shop.sql; delete the
-- 'avatar_creator' switch and put back feature_switches_name_known as in add_shop.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards', 'game_responses', 'card_game_photos', 'personalized_quiz_questions',
      'moderation_console', 'shop', 'avatar_creator'
    )
  );

-- Off. Turning it on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values ('avatar_creator', false);


-- The parts ------------------------------------------------------------------------------------

create table private.avatar_parts (
  slot text not null,
  id text not null,
  -- The first part of a slot (the lowest) is its usual one, used where a look has none.
  sort_order integer not null,
  -- The shop's avatar pack the part comes with, or null for a part everyone has.
  item_id text references public.shop_items (id),
  primary key (slot, id),
  constraint avatar_parts_slot_known check (
    slot in (
      'background', 'skin', 'face', 'eyes', 'eye_color', 'brows', 'mouth', 'hair', 'hair_color',
      'facial_hair', 'outfit', 'outfit_color', 'accessory'
    )
  ),
  constraint avatar_parts_id_format check (id ~ '^[a-z0-9]+(_[a-z0-9]+)*$' and char_length(id) <= 30)
);

alter table private.avatar_parts enable row level security;
revoke all on private.avatar_parts from public, anon, authenticated, service_role;

insert into private.avatar_parts (slot, id, sort_order, item_id)
values
  ('background', 'ruby', 10, null), ('background', 'wine', 20, null),
  ('background', 'night', 30, null), ('background', 'gold', 40, null),
  ('background', 'rose', 50, null), ('background', 'plum', 60, null),

  ('skin', 's4', 10, null), ('skin', 's1', 20, null), ('skin', 's2', 30, null),
  ('skin', 's3', 40, null), ('skin', 's5', 50, null), ('skin', 's6', 60, null),
  ('skin', 's7', 70, null), ('skin', 's8', 80, null),

  ('face', 'oval', 10, null), ('face', 'round', 20, null), ('face', 'square', 30, null),
  ('face', 'heart', 40, null),

  ('eyes', 'almond', 10, null), ('eyes', 'round', 20, null), ('eyes', 'hooded', 30, null),
  ('eyes', 'monolid', 40, null),

  ('eye_color', 'brown', 10, null), ('eye_color', 'dark', 20, null),
  ('eye_color', 'hazel', 30, null), ('eye_color', 'green', 40, null),
  ('eye_color', 'blue', 50, null), ('eye_color', 'grey', 60, null),

  ('brows', 'soft', 10, null), ('brows', 'straight', 20, null), ('brows', 'arched', 30, null),
  ('brows', 'bold', 40, null),

  ('mouth', 'smile', 10, null), ('mouth', 'soft', 20, null), ('mouth', 'grin', 30, null),
  ('mouth', 'calm', 40, null),

  ('hair', 'short', 10, null), ('hair', 'crop', 20, null), ('hair', 'curly', 30, null),
  ('hair', 'bun', 40, null), ('hair', 'long', 50, null), ('hair', 'bob', 60, null),
  ('hair', 'waves', 70, null), ('hair', 'braids', 80, null), ('hair', 'afro', 90, null),
  ('hair', 'shaved', 100, null),

  ('hair_color', 'dark_brown', 10, null), ('hair_color', 'black', 20, null),
  ('hair_color', 'brown', 30, null), ('hair_color', 'auburn', 40, null),
  ('hair_color', 'blonde', 50, null), ('hair_color', 'red', 60, null),
  ('hair_color', 'burgundy', 70, null), ('hair_color', 'silver', 80, null),

  ('facial_hair', 'none', 10, null), ('facial_hair', 'stubble', 20, null),
  ('facial_hair', 'beard', 30, null), ('facial_hair', 'moustache', 40, null),

  ('outfit', 'tee', 10, null), ('outfit', 'shirt', 20, null), ('outfit', 'sweater', 30, null),
  ('outfit', 'blazer', 40, null), ('outfit', 'jacket', 50, null), ('outfit', 'dress', 60, null),
  ('outfit', 'gown', 110, 'avatar_pack_noite'), ('outfit', 'tuxedo', 120, 'avatar_pack_noite'),
  ('outfit', 'velvet', 130, 'avatar_pack_noite'),

  ('outfit_color', 'ruby', 10, null), ('outfit_color', 'black', 20, null),
  ('outfit_color', 'ivory', 30, null), ('outfit_color', 'navy', 40, null),
  ('outfit_color', 'emerald', 50, null), ('outfit_color', 'champagne', 60, null),
  ('outfit_color', 'plum', 70, null), ('outfit_color', 'grey', 80, null),

  ('accessory', 'none', 10, null), ('accessory', 'studs', 20, null),
  ('accessory', 'pearls', 110, 'avatar_pack_joias'), ('accessory', 'chain', 120, 'avatar_pack_joias'),
  ('accessory', 'hoops', 130, 'avatar_pack_joias'),
  ('accessory', 'round_glasses', 140, 'avatar_pack_joias'),
  ('accessory', 'cateye_glasses', 150, 'avatar_pack_joias');


-- The looks ------------------------------------------------------------------------------------

create table private.avatar_looks (
  player_id uuid primary key references public.profiles (id) on delete cascade,
  -- {"background": "ruby", "skin": "s4", ...}: one part for every slot, checked when saved.
  look jsonb not null,
  updated_at timestamptz not null default now()
);

alter table private.avatar_looks enable row level security;
revoke all on private.avatar_looks from public, anon, authenticated, service_role;

-- Whether `player` may use a part that comes with `item`: always for a part with none; for a
-- pack, while the shop is on and they own it (bought, or in their Premium).
create function private.avatar_part_unlocked(player uuid, item text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select avatar_part_unlocked.item is null
    or (private.feature_is_on('shop') and private.owns_item(avatar_part_unlocked.player, avatar_part_unlocked.item));
$$;

-- The look as others see it: each part the player may still use, otherwise the slot's usual
-- part. Null for a player without a look.
create function private.effective_avatar_look(player uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_object_agg(
      slots.slot,
      coalesce(
        (select p.id from private.avatar_parts p
         where p.slot = slots.slot and p.id = l.look ->> slots.slot
           and private.avatar_part_unlocked(effective_avatar_look.player, p.item_id)),
        (select p.id from private.avatar_parts p
         where p.slot = slots.slot and p.item_id is null
         order by p.sort_order, p.id limit 1)
      )
    )
  from private.avatar_looks l
  cross join (select distinct p.slot from private.avatar_parts p) slots
  where l.player_id = effective_avatar_look.player
  group by l.player_id;
$$;

-- Whether `viewer` may see `target`'s custom avatar: their own always; anyone else's only where
-- the app already shows them to each other, never across a block, and never while either is
-- suspended.
create function private.may_see_avatar_look(viewer uuid, target uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select may_see_avatar_look.viewer = may_see_avatar_look.target
    or (
      not private.is_restricted(may_see_avatar_look.viewer)
      and not private.is_restricted(may_see_avatar_look.target)
      and not private.blocked_between(may_see_avatar_look.viewer, may_see_avatar_look.target)
      and (
        exists (
          select 1 from public.matches m
          where m.player_one_id = least(may_see_avatar_look.viewer, may_see_avatar_look.target)
            and m.player_two_id = greatest(may_see_avatar_look.viewer, may_see_avatar_look.target)
            and m.status = 'active'
        )
        or exists (
          select 1 from public.friendships f
          where f.player_one_id = least(may_see_avatar_look.viewer, may_see_avatar_look.target)
            and f.player_two_id = greatest(may_see_avatar_look.viewer, may_see_avatar_look.target)
        )
        or exists (
          select 1 from public.couples c
          where c.status = 'linked'
            and ((c.inviter_id = may_see_avatar_look.viewer and c.partner_id = may_see_avatar_look.target)
              or (c.inviter_id = may_see_avatar_look.target and c.partner_id = may_see_avatar_look.viewer))
        )
        or (
          private.can_use_discovery(may_see_avatar_look.viewer)
          and private.is_discoverable_by(may_see_avatar_look.viewer, may_see_avatar_look.target)
        )
      )
    );
$$;

revoke all on function private.avatar_part_unlocked(uuid, text), private.effective_avatar_look(uuid),
  private.may_see_avatar_look(uuid, uuid) from public;


-- For players ----------------------------------------------------------------------------------

-- Every part, with whether this player may use it now. Refused while the creator is off.
create function public.get_avatar_creator()
returns table (slot text, part_id text, sort_order integer, item_id text, unlocked boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('avatar_creator') then
    raise exception 'avatar_creator_unavailable';
  end if;
  return query
    select p.slot, p.id, p.sort_order, p.item_id, private.avatar_part_unlocked(me, p.item_id)
    from private.avatar_parts p
    order by p.slot, p.sort_order, p.id;
end;
$$;

-- The player's own look as they saved it, or null for none. Null while the creator is off.
create function public.get_my_avatar_look()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('avatar_creator') then
    return null;
  end if;
  return (select l.look from private.avatar_looks l where l.player_id = me);
end;
$$;

-- Saves the player's look: one known part for every slot, each one they may use. Null goes back
-- to the portrait they chose, and forgets the look.
create function public.save_avatar_look(look jsonb default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  slot_name text;
  part record;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('avatar_creator') then
    raise exception 'avatar_creator_unavailable';
  end if;

  if save_avatar_look.look is null then
    delete from private.avatar_looks l where l.player_id = me;
    return;
  end if;

  if jsonb_typeof(save_avatar_look.look) <> 'object'
    or (select array_agg(k order by k) from jsonb_object_keys(save_avatar_look.look) k)
      is distinct from (select array_agg(distinct p.slot order by p.slot) from private.avatar_parts p)
  then
    raise exception 'invalid_avatar_look';
  end if;

  for slot_name in select k from jsonb_object_keys(save_avatar_look.look) k loop
    if jsonb_typeof(save_avatar_look.look -> slot_name) <> 'string' then
      raise exception 'invalid_avatar_look';
    end if;
    select p.item_id into part
    from private.avatar_parts p
    where p.slot = slot_name and p.id = save_avatar_look.look ->> slot_name;
    if not found then
      raise exception 'invalid_avatar_look';
    end if;
    if not private.avatar_part_unlocked(me, part.item_id) then
      raise exception 'item_not_owned';
    end if;
  end loop;

  insert into private.avatar_looks (player_id, look)
  values (me, save_avatar_look.look)
  on conflict (player_id) do update set look = excluded.look, updated_at = now();
end;
$$;

-- The custom avatars of `players` that this player may see, as they show now. Players without
-- one, or whom the player may not see, aren't in the answer: the app shows their portrait.
-- Empty while the creator is off.
create function public.get_avatar_looks(players uuid[])
returns table (player_id uuid, look jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if coalesce(cardinality(get_avatar_looks.players), 0) > 100 then
    raise exception 'too_many_players';
  end if;
  if not private.feature_is_on('avatar_creator') then
    return;
  end if;
  return query
    select l.player_id, private.effective_avatar_look(l.player_id)
    from private.avatar_looks l
    where l.player_id = any (get_avatar_looks.players)
      and private.may_see_avatar_look(me, l.player_id);
end;
$$;

revoke all on function public.get_avatar_creator(), public.get_my_avatar_look(),
  public.save_avatar_look(jsonb), public.get_avatar_looks(uuid[]) from public, anon;
grant execute on function public.get_avatar_creator(), public.get_my_avatar_look(),
  public.save_avatar_look(jsonb), public.get_avatar_looks(uuid[]) to authenticated;


-- What's available -----------------------------------------------------------------------------

create or replace function public.get_feature_availability()
returns table (feature text, available boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  return query
    select 'tic_tac_toe'::text, private.feature_is_on('tic_tac_toe') and private.can_meet_players(me)
    union all
    select 'ai_companion'::text, private.ai_companion_ready() and private.can_use_ai_companion(me)
    union all
    select 'adult_area'::text, private.feature_is_on('adult_area') and private.can_meet_players(me)
    union all
    select 'quiz'::text, private.feature_is_on('quiz') and not private.is_restricted(me)
    union all
    select 'truth_or_dare'::text, private.feature_is_on('truth_or_dare') and not private.is_restricted(me)
    union all
    select 'couples_mode'::text, private.feature_is_on('couples_mode') and not private.is_restricted(me)
    union all
    select 'couple_activities'::text,
      private.feature_is_on('couples_mode') and private.feature_is_on('couple_activities')
        and not private.is_restricted(me)
    union all
    select 'view_once_photos'::text,
      private.feature_is_on('truth_or_dare') and private.feature_is_on_for('view_once_photos', me)
        and not private.is_restricted(me)
    union all
    select 'private_camera'::text,
      private.feature_is_on('truth_or_dare') and private.feature_is_on_for('view_once_photos', me)
        and private.feature_is_on_for('private_camera', me) and not private.is_restricted(me)
    union all
    select 'seduction_cards'::text,
      private.feature_is_on('seduction_cards') and not private.is_restricted(me)
    union all
    select 'seduction_card_photos'::text,
      private.card_game_photos_on_for(me) and not private.is_restricted(me)
    union all
    select 'seduction_card_camera'::text,
      private.card_game_photos_on_for(me) and private.feature_is_on_for('private_camera', me)
        and not private.is_restricted(me)
    union all
    select 'game_responses'::text,
      private.feature_is_on('game_responses')
        and (private.feature_is_on('truth_or_dare') or private.feature_is_on('seduction_cards'))
        and not private.is_restricted(me)
    union all
    select 'personalized_quiz_questions'::text,
      private.feature_is_on('quiz') and private.feature_is_on_for('personalized_quiz_questions', me)
        and not private.is_restricted(me)
    union all
    select 'shop'::text, private.feature_is_on('shop') and not private.is_restricted(me)
    union all
    -- A suspended player keeps the look they saved; nobody else sees it meanwhile.
    select 'avatar_creator'::text, private.feature_is_on('avatar_creator') and not private.is_restricted(me);
end;
$$;
