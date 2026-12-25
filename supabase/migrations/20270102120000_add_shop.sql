-- Migration 52: the shop. Purchases in the apps, a Premium subscription, and what they unlock.
--
-- Milestone 2 left the client's "premium marketplace, purchases or subscriptions" unbuilt
-- (docs/milestone-2/final-validation/app-store-compliance.md, the monetization backlog). This
-- adds what the shop needs in the database, all of it off until the project's owner decides
-- otherwise:
--
--   * the switch `shop`, off. Off, players see no shop and nothing changes for them;
--   * private.shop_settings: whether the test store may be used (off). The test store gives
--     made-up purchases, without money, and only to the synthetic test accounts (e-mails ending
--     in @example.com, checked by the Edge Function). It exists to try the shop before the
--     client's store accounts do;
--   * public.shop_items: the catalogue. Each item's names in three languages, whether it's on
--     sale, and its product id in Google Play and in the App Store, empty until the client
--     creates the products in their own store accounts. The items here are examples for the
--     client to rename, price, keep or remove: two Premium plans, three card designs, two
--     avatar packs (used by the avatar creator, add_avatar_creator.sql) and one theme pack,
--     not on sale;
--   * private.purchases: what each player bought, as the stores confirmed it. Written only by
--     the Edge Function `shop`, with the secret key, after it checked the purchase with the
--     store itself. The app can never write here, and a purchase confirmed for one account is
--     refused for any other;
--   * what a player owns: an item bought and not refunded, or any item marked
--     included_in_premium while their Premium lasts;
--   * card designs: the back of the cards the player sees in the card games, one they own;
--   * theme packs: a theme of the 18+ area can need an item (experience_themes.unlocked_by).
--     One of the two players owning it is enough. No theme needs one: nothing changes in the
--     area until the owner sets one, after the client decides which themes are paid.
--
-- Safety and limits stay the same for everyone, paying or not: nothing here touches blocking,
-- reporting, consent, age checks, or any limit.
--
-- Purchases are personal data. They go with the account when it's deleted (the stores keep
-- their own records). Deleting the account doesn't cancel a subscription in the store: the app
-- says so.
--
-- To undo this: drop the public functions get_shop, get_my_purchases, get_my_cosmetics,
-- set_card_design, shop_settings_for_service, shop_record_purchase and shop_update_purchase;
-- drop private.owns_item, private.premium_until, private.theme_unlocked and put back
-- private.themes_between and public.get_feature_availability as they were before; drop the
-- column experience_themes.unlocked_by; drop private.player_cosmetics, private.purchases,
-- public.shop_items and private.shop_settings; delete the 'shop' switch and put back
-- feature_switches_name_known as in add_moderation_console.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards', 'game_responses', 'card_game_photos', 'personalized_quiz_questions',
      'moderation_console', 'shop'
    )
  );

-- Off. Turning it on is a decision for the project's owner, once the client's products exist.
insert into private.feature_switches (name, enabled) values ('shop', false);


-- The settings ---------------------------------------------------------------------------------

create table private.shop_settings (
  -- One row.
  id boolean primary key default true,
  -- Whether the Edge Function may accept made-up purchases from the synthetic test accounts.
  -- It also needs its own secret SHOP_TEST_STORE=on: both must agree.
  test_store boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint shop_settings_one_row check (id)
);

alter table private.shop_settings enable row level security;
revoke all on private.shop_settings from public, anon, authenticated, service_role;

insert into private.shop_settings (id, test_store) values (true, false);


-- The catalogue --------------------------------------------------------------------------------

create table public.shop_items (
  -- Lower case words joined by underscores, such as 'premium_monthly'. Never changes: purchases
  -- point to it.
  id text primary key,
  -- 'subscription': Premium, which includes every item marked included_in_premium while it
  --   lasts. 'card_design': the back of the cards. 'avatar_pack': pieces for the avatar creator.
  --   'theme_pack': a theme of the 18+ area (experience_themes.unlocked_by).
  kind text not null,
  sort_order integer not null,
  -- Offered in the shop. An item taken off sale stays with whoever bought it.
  on_sale boolean not null default false,
  sale_starts_at timestamptz,
  sale_ends_at timestamptz,
  -- Premium subscribers have it while their subscription lasts.
  included_in_premium boolean not null default false,
  -- The product's id in each store, created by the client in Play Console and App Store
  -- Connect. Empty: not sold in that store.
  google_product_id text unique,
  apple_product_id text unique,
  -- A Google Play subscription is sold through one of its base plans: the one the app offers.
  google_base_plan_id text,
  -- For a subscription bought in the test store: how long it lasts.
  test_period interval,
  -- {"pt-BR": {"name": ..., "description": ...}, "en": {...}, "es": {...}}
  labels jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shop_items_id_format check (id ~ '^[a-z]+(_[a-z0-9]+)*$' and char_length(id) <= 40),
  constraint shop_items_kind_known check (
    kind in ('subscription', 'card_design', 'avatar_pack', 'theme_pack')
  ),
  constraint shop_items_premium_not_itself check (
    not (kind = 'subscription' and included_in_premium)
  ),
  constraint shop_items_test_period_for_subscriptions check (
    (kind = 'subscription') = (test_period is not null)
    and (test_period is null or test_period between interval '1 minute' and interval '400 days')
  ),
  constraint shop_items_sale_dates check (
    sale_starts_at is null or sale_ends_at is null or sale_ends_at > sale_starts_at
  ),
  constraint shop_items_product_ids_format check (
    (google_product_id is null or google_product_id ~ '^[a-z0-9][a-z0-9._]{0,98}[a-z0-9]$')
    and (apple_product_id is null or apple_product_id ~ '^[A-Za-z0-9][A-Za-z0-9._]{0,98}[A-Za-z0-9]$')
  ),
  constraint shop_items_base_plan_for_subscriptions check (
    google_base_plan_id is null
    or (kind = 'subscription' and google_base_plan_id ~ '^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$')
  ),
  constraint shop_items_labels_valid check (private.theme_labels_valid(labels))
);

-- Players read it through get_shop(), the Edge Function with the secret key.
alter table public.shop_items enable row level security;
revoke all on public.shop_items from public, anon, authenticated, service_role;
grant select on public.shop_items to service_role;

insert into public.shop_items (id, kind, sort_order, on_sale, included_in_premium, test_period, labels)
values
  ('premium_monthly', 'subscription', 10, true, false, interval '30 days',
    '{"pt-BR": {"name": "Premium mensal", "description": "Todos os designs de cartas e pacotes de avatar enquanto a assinatura durar. Renova todo mês; cancele quando quiser na loja."},
      "en": {"name": "Premium monthly", "description": "Every card design and avatar pack while it lasts. Renews every month; cancel any time in the store."},
      "es": {"name": "Premium mensual", "description": "Todos los diseños de cartas y paquetes de avatar mientras dure. Se renueva cada mes; cancela cuando quieras en la tienda."}}'),
  ('premium_yearly', 'subscription', 20, true, false, interval '365 days',
    '{"pt-BR": {"name": "Premium anual", "description": "O mesmo que o mensal, por um ano. Renova todo ano; cancele quando quiser na loja."},
      "en": {"name": "Premium yearly", "description": "The same as monthly, for a year. Renews every year; cancel any time in the store."},
      "es": {"name": "Premium anual", "description": "Lo mismo que el mensual, por un año. Se renueva cada año; cancela cuando quieras en la tienda."}}'),
  ('card_back_noir', 'card_design', 110, true, true, null,
    '{"pt-BR": {"name": "Cartas Noir", "description": "Verso das cartas em preto, com filete dourado."},
      "en": {"name": "Noir cards", "description": "Black card backs with a fine gold line."},
      "es": {"name": "Cartas Noir", "description": "Reverso de las cartas en negro, con filete dorado."}}'),
  ('card_back_rubi', 'card_design', 120, true, true, null,
    '{"pt-BR": {"name": "Cartas Rubi", "description": "Verso das cartas em veludo rubi, com losangos dourados."},
      "en": {"name": "Ruby cards", "description": "Ruby velvet card backs with gold diamonds."},
      "es": {"name": "Cartas Rubí", "description": "Reverso de las cartas en terciopelo rubí, con rombos dorados."}}'),
  ('card_back_champagne', 'card_design', 130, true, true, null,
    '{"pt-BR": {"name": "Cartas Champanhe", "description": "Verso das cartas em champanhe, com moldura vinho."},
      "en": {"name": "Champagne cards", "description": "Champagne card backs with a wine border."},
      "es": {"name": "Cartas Champán", "description": "Reverso de las cartas en champán, con marco vino."}}'),
  ('avatar_pack_noite', 'avatar_pack', 210, true, true, null,
    '{"pt-BR": {"name": "Pacote Noite", "description": "Roupas de noite para o avatar personalizado."},
      "en": {"name": "Evening pack", "description": "Evening wear for the custom avatar."},
      "es": {"name": "Paquete Noche", "description": "Ropa de noche para el avatar personalizado."}}'),
  ('avatar_pack_joias', 'avatar_pack', 220, true, true, null,
    '{"pt-BR": {"name": "Pacote Joias", "description": "Joias e óculos para o avatar personalizado."},
      "en": {"name": "Jewellery pack", "description": "Jewellery and glasses for the custom avatar."},
      "es": {"name": "Paquete Joyas", "description": "Joyas y lentes para el avatar personalizado."}}'),
  ('theme_pack_um', 'theme_pack', 310, false, false, null,
    '{"pt-BR": {"name": "Pacote de temas", "description": "Exemplo: um tema extra da área 18+. Fora de venda até o cliente decidir quais temas são pagos."},
      "en": {"name": "Theme pack", "description": "Example: an extra theme of the 18+ area. Not on sale until the client decides which themes are paid."},
      "es": {"name": "Paquete de temas", "description": "Ejemplo: un tema extra del área 18+. Fuera de venta hasta que el cliente decida qué temas son de pago."}}');


-- Purchases ------------------------------------------------------------------------------------

create table private.purchases (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  item_id text not null references public.shop_items (id),
  store text not null,
  -- The store's own id for the purchase: Google's order id, Apple's original transaction id, or
  -- the test store's. With the store, it identifies the purchase: renewals update the same row.
  store_purchase_id text not null,
  -- SHA-256 of Google's purchase token, to find the purchase again from a store notification.
  -- The token itself is never kept.
  token_hash text,
  environment text not null,
  -- 'active': bought, and for a subscription not past expires_at. 'pending': paid later
  -- (Google's pending purchases): owns nothing yet. 'expired', 'refunded', 'revoked': owns
  -- nothing.
  status text not null,
  purchased_at timestamptz not null,
  -- Subscriptions only: until when it's paid for.
  expires_at timestamptz,
  auto_renews boolean,
  verified_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint purchases_store_known check (store in ('google', 'apple', 'test')),
  constraint purchases_environment_known check (environment in ('production', 'sandbox', 'test')),
  constraint purchases_test_store_only_test check ((store = 'test') = (environment = 'test')),
  constraint purchases_status_known check (
    status in ('active', 'pending', 'expired', 'refunded', 'revoked')
  ),
  constraint purchases_store_id_format check (char_length(store_purchase_id) between 1 and 200),
  constraint purchases_token_hash_format check (token_hash is null or token_hash ~ '^[0-9a-f]{64}$'),
  constraint purchases_one_per_store_id unique (store, store_purchase_id)
);

create index purchases_player_idx on private.purchases (player_id, item_id);
create index purchases_token_idx on private.purchases (token_hash) where token_hash is not null;

alter table private.purchases enable row level security;
revoke all on private.purchases from public, anon, authenticated, service_role;


-- What a player owns ---------------------------------------------------------------------------

-- Until when a player's Premium lasts, or null if they have none in force.
create function private.premium_until(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(p.expires_at)
  from private.purchases p
  join public.shop_items i on i.id = p.item_id
  where p.player_id = premium_until.player
    and i.kind = 'subscription'
    and p.status = 'active'
    and p.expires_at > now();
$$;

-- Whether a player owns an item: bought and in force, or included in their Premium.
create function private.owns_item(player uuid, item text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
      select 1
      from private.purchases p
      where p.player_id = owns_item.player
        and p.item_id = owns_item.item
        and p.status = 'active'
        and (p.expires_at is null or p.expires_at > now())
    )
    or exists (
      select 1
      from public.shop_items i
      where i.id = owns_item.item
        and i.included_in_premium
        and private.premium_until(owns_item.player) is not null
    );
$$;

revoke all on function private.premium_until(uuid), private.owns_item(uuid, text) from public;


-- The shop, for players ------------------------------------------------------------------------

-- The items on sale, and every item the player owns even if it's no longer on sale, with
-- whether and until when they own it. Refused while the shop is switched off.
create function public.get_shop()
returns table (
  item_id text,
  kind text,
  sort_order integer,
  labels jsonb,
  google_product_id text,
  google_base_plan_id text,
  apple_product_id text,
  included_in_premium boolean,
  on_sale boolean,
  owned boolean,
  owned_until timestamptz,
  from_premium boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  premium timestamptz;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('shop') then
    raise exception 'shop_unavailable';
  end if;
  premium := private.premium_until(me);

  return query
    with bought as (
      select p.item_id, bool_or(p.expires_at is null) as for_good, max(p.expires_at) as until
      from private.purchases p
      where p.player_id = me
        and p.status = 'active'
        and (p.expires_at is null or p.expires_at > now())
      group by p.item_id
    )
    select
      i.id,
      i.kind,
      i.sort_order,
      i.labels,
      i.google_product_id,
      i.google_base_plan_id,
      i.apple_product_id,
      i.included_in_premium,
      (i.on_sale
        and (i.sale_starts_at is null or i.sale_starts_at <= now())
        and (i.sale_ends_at is null or i.sale_ends_at > now())),
      b.item_id is not null or (i.included_in_premium and premium is not null),
      case
        when b.for_good then null
        when b.item_id is not null then greatest(b.until, case when i.included_in_premium then premium end)
        when i.included_in_premium then premium
      end,
      b.item_id is null and i.included_in_premium and premium is not null
    from public.shop_items i
    left join bought b on b.item_id = i.id
    where b.item_id is not null
      or (i.on_sale
        and (i.sale_starts_at is null or i.sale_starts_at <= now())
        and (i.sale_ends_at is null or i.sale_ends_at > now()))
    order by i.sort_order, i.id;
end;
$$;

-- The player's own purchases, newest first, for "Your purchases". Never another player's.
create function public.get_my_purchases()
returns table (
  item_id text,
  store text,
  status text,
  purchased_at timestamptz,
  expires_at timestamptz,
  auto_renews boolean
)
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
    select p.item_id, p.store, p.status, p.purchased_at, p.expires_at, p.auto_renews
    from private.purchases p
    where p.player_id = me
    order by p.purchased_at desc, p.id;
end;
$$;


-- Card designs ---------------------------------------------------------------------------------

create table private.player_cosmetics (
  player_id uuid primary key references public.profiles (id) on delete cascade,
  -- An item of kind 'card_design', or null for the usual back.
  card_design text references public.shop_items (id),
  updated_at timestamptz not null default now()
);

alter table private.player_cosmetics enable row level security;
revoke all on private.player_cosmetics from public, anon, authenticated, service_role;

-- The player's card design, if the shop is on and they still own it; otherwise null, the usual
-- back. A design whose Premium ended goes back to the usual one by itself.
create function public.get_my_cosmetics()
returns table (card_design text)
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
    select case
        when private.feature_is_on('shop') and c.card_design is not null
          and private.owns_item(me, c.card_design)
        then c.card_design
      end
    from (select 1) one
    left join private.player_cosmetics c on c.player_id = me;
end;
$$;

-- Chooses the back of the player's cards: an item of kind 'card_design' they own, or null for
-- the usual back.
create function public.set_card_design(design text default null)
returns void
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
  if not private.feature_is_on('shop') then
    raise exception 'shop_unavailable';
  end if;
  if set_card_design.design is not null then
    if not exists (
      select 1 from public.shop_items i
      where i.id = set_card_design.design and i.kind = 'card_design'
    ) then
      raise exception 'unknown_item';
    end if;
    if not private.owns_item(me, set_card_design.design) then
      raise exception 'item_not_owned';
    end if;
  end if;
  insert into private.player_cosmetics (player_id, card_design)
  values (me, set_card_design.design)
  on conflict (player_id) do update
    set card_design = excluded.card_design, updated_at = now();
end;
$$;


-- Theme packs ----------------------------------------------------------------------------------

-- An item that unlocks the theme, or null: free, as every theme is today.
alter table public.experience_themes
  add column unlocked_by text references public.shop_items (id);

-- Whether two players may use a theme: it needs no item, or one of them owns it (one purchase
-- is enough for both: the client may decide otherwise). A theme that needs an item is closed
-- while the shop is off.
create function private.theme_unlocked(theme text, one uuid, other uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (
      select t.unlocked_by is null
        or (private.feature_is_on('shop')
          and (private.owns_item(theme_unlocked.one, t.unlocked_by)
            or private.owns_item(theme_unlocked.other, t.unlocked_by)))
      from public.experience_themes t
      where t.id = theme_unlocked.theme
    ),
    false
  );
$$;

revoke all on function private.theme_unlocked(text, uuid, uuid) from public;

-- As in add_themed_experiences.sql, plus: only themes the two may use.
create or replace function private.themes_between(me uuid, partner uuid)
returns table (theme_id text)
language plpgsql
stable
set search_path = ''
as $$
begin
  if not private.can_enter_area(themes_between.partner) then
    return;
  end if;
  return query
    select t.id
    from public.experience_themes t
    join private.experience_preferences mine
      on mine.player_id = themes_between.me and mine.open_to_invitations
    join private.experience_preferences theirs
      on theirs.player_id = themes_between.partner and theirs.open_to_invitations
    where t.is_active and t.id = any (mine.themes) and t.id = any (theirs.themes)
      and private.theme_unlocked(t.id, themes_between.me, themes_between.partner)
    order by t.sort_order, t.id;
end;
$$;


-- For the Edge Function only (the secret key) ---------------------------------------------------

-- Whether the test store may be used, as the owner set it.
create function public.shop_settings_for_service()
returns table (shop_on boolean, test_store boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select private.feature_is_on('shop'), s.test_store from private.shop_settings s;
$$;

-- Records a purchase the Edge Function checked with the store, or updates it (a renewal, a
-- refund). Returns 'recorded', 'updated', or 'other_account' when the store's purchase is
-- already another account's: it's then left as it is.
create function public.shop_record_purchase(
  player uuid,
  item text,
  store_name text,
  purchase_id text,
  token_sha256 text,
  environment_name text,
  status_now text,
  bought_at timestamptz,
  paid_until timestamptz,
  renews boolean
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing private.purchases;
begin
  if not exists (select 1 from public.profiles p where p.id = shop_record_purchase.player) then
    raise exception 'unknown_player';
  end if;
  if not exists (select 1 from public.shop_items i where i.id = shop_record_purchase.item) then
    raise exception 'unknown_item';
  end if;

  select * into existing
  from private.purchases p
  where p.store = shop_record_purchase.store_name
    and p.store_purchase_id = shop_record_purchase.purchase_id
  for update;

  if found then
    if existing.player_id <> shop_record_purchase.player then
      return 'other_account';
    end if;
    update private.purchases p
    set status = shop_record_purchase.status_now,
        expires_at = shop_record_purchase.paid_until,
        auto_renews = shop_record_purchase.renews,
        token_hash = coalesce(shop_record_purchase.token_sha256, p.token_hash),
        verified_at = now(),
        updated_at = now()
    where p.id = existing.id;
    return 'updated';
  end if;

  insert into private.purchases (
    player_id, item_id, store, store_purchase_id, token_hash, environment, status,
    purchased_at, expires_at, auto_renews
  ) values (
    shop_record_purchase.player,
    shop_record_purchase.item,
    shop_record_purchase.store_name,
    shop_record_purchase.purchase_id,
    shop_record_purchase.token_sha256,
    shop_record_purchase.environment_name,
    shop_record_purchase.status_now,
    shop_record_purchase.bought_at,
    shop_record_purchase.paid_until,
    shop_record_purchase.renews
  );
  return 'recorded';
end;
$$;

-- Updates a purchase from a store's notification (a renewal, an expiry, a refund), found by the
-- store's purchase id or, for Google, by the token's hash. Returns whether one was found.
create function public.shop_update_purchase(
  store_name text,
  purchase_id text,
  token_sha256 text,
  status_now text,
  paid_until timestamptz,
  renews boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update private.purchases p
  set status = shop_update_purchase.status_now,
      expires_at = coalesce(shop_update_purchase.paid_until, p.expires_at),
      auto_renews = coalesce(shop_update_purchase.renews, p.auto_renews),
      verified_at = now(),
      updated_at = now()
  where p.store = shop_update_purchase.store_name
    and (
      (shop_update_purchase.purchase_id is not null
        and p.store_purchase_id = shop_update_purchase.purchase_id)
      or (shop_update_purchase.token_sha256 is not null
        and p.token_hash = shop_update_purchase.token_sha256)
    );
  return found;
end;
$$;

revoke all on function public.shop_settings_for_service() from public, anon, authenticated;
revoke all on function public.shop_record_purchase(uuid, text, text, text, text, text, text, timestamptz, timestamptz, boolean)
  from public, anon, authenticated;
revoke all on function public.shop_update_purchase(text, text, text, text, timestamptz, boolean)
  from public, anon, authenticated;
grant execute on function public.shop_settings_for_service() to service_role;
grant execute on function public.shop_record_purchase(uuid, text, text, text, text, text, text, timestamptz, timestamptz, boolean)
  to service_role;
grant execute on function public.shop_update_purchase(text, text, text, text, timestamptz, boolean)
  to service_role;

revoke all on function public.get_shop(), public.get_my_purchases(), public.get_my_cosmetics(),
  public.set_card_design(text)
  from public, anon;
grant execute on function public.get_shop(), public.get_my_purchases(), public.get_my_cosmetics(),
  public.set_card_design(text)
  to authenticated;


-- Which features a player can use ---------------------------------------------------------------

-- As in add_designated_testers.sql, plus 'shop'.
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
    -- A suspended player isn't offered anything to buy. What they own stays theirs: their
    -- purchases, designs and Premium still answer (get_my_purchases, get_my_cosmetics).
    select 'shop'::text, private.feature_is_on('shop') and not private.is_restricted(me);
end;
$$;
