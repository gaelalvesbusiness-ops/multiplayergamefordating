// The 18+ area: who may enter, themed experiences between matches, each with both players'
// consent, and how safety, the switch and clean-up close them. The database decides everything,
// whatever the app asks.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(() => db.openDiscovery())

const VERSION = '2026-12-15-draft'
const UNAVAILABLE = /area_unavailable/
const DENIED = /permission denied|row-level security/
const SUGGESTIVE =
  /sex|nud|nude|kiss|beij|beso|bes[aá]r|sensual|er[oó]tic|hot\b|quente|caliente|gostos|bed\b|cama\b|naked|pelad|desnud|hookup|ficada/i

interface AreaStatus {
  status: string
  verified_until: string | null
  guidelines_version: string
  consent_version: string
  agreement: string
  open_to_invitations: boolean
  themes: string[]
}

interface Asked {
  interaction_id: string
  status: string
  theme_id: string
  is_mine: boolean
}

interface Experience {
  interaction_id: string
  match_id: string
  theme_id: string
  status: string
  is_mine: boolean
  closed_by_me: boolean
  closed_by_partner: boolean
  unread_count: number
}

const areaStatus = async (player: string) =>
  (await db.as<AreaStatus>(player, 'select * from get_area_status()'))[0]

/** Records a passed high-assurance check, as the trusted verification service would. */
const verifyHigh = (player: string, options: { checkedAt?: string; validUntil?: string } = {}) =>
  db.recordAgeCheck(player, 'passed', { assurance: 'high', ...options })

const agree = (player: string, version = VERSION, language = 'en') =>
  db.as(player, 'select give_area_agreement($1, $2)', [version, language])

/** A verified adult in discovery, with a high-assurance check, who agreed to the guidelines. */
async function areaMember(): Promise<string> {
  const player = await db.addMember()
  await verifyHigh(player)
  await agree(player)
  return player
}

const prefer = (player: string, themes: unknown[], open = true) =>
  db.as(player, 'select set_experience_preferences($1, $2::text[])', [open, themes])

const options = async (player: string, match: string) =>
  (
    await db.as<{ theme_id: string }>(player, 'select * from get_experience_options($1)', [match])
  ).map(({ theme_id }) => theme_id)

const ask = async (player: string, match: string, theme = 'elegant_lounge', version = VERSION) =>
  (
    await db.as<Asked>(player, 'select * from request_experience($1, $2, $3, $4)', [
      match,
      theme,
      version,
      'en',
    ])
  )[0]

const accept = async (player: string, id: string, version = VERSION) =>
  (
    await db.as<{ status: string }>(player, 'select * from accept_experience($1, $2, $3)', [
      id,
      version,
      'pt-BR',
    ])
  )[0]?.status

const withdraw = (player: string, id: string) =>
  db.as(player, 'select withdraw_experience_consent($1)', [id])

const send = (player: string, id: string, message: string, client: string = randomUUID()) =>
  db.as<{ id: string }>(player, 'select * from send_experience_message($1, $2, $3)', [
    id,
    message,
    client,
  ])

const mine = (player: string) => db.as<Experience>(player, 'select * from get_my_experiences()')

const consents = (id: string) =>
  db.owner<{ player_id: string; theme_id: string; notice_version: string; withdrawn: boolean }>(
    `select player_id, theme_id, notice_version, withdrawn_at is not null as withdrawn
     from private.experience_consents where interaction_id = $1 order by given_at`,
    [id],
  )

const experience = async (id: string) =>
  (
    await db.owner<{ status: string; closed_reason: string | null; closed_by: string | null }>(
      'select status, closed_reason, closed_by from interactions where id = $1',
      [id],
    )
  )[0]

/** Two matched area members who both chose `themes`. */
async function pair(themes: string[] = ['elegant_lounge', 'friendly_challenges']) {
  const one = await areaMember()
  const two = await areaMember()
  const match = await db.makeMatch(one, two)
  await prefer(one, themes)
  await prefer(two, themes)
  return { one, two, match }
}

/** As pair(), with an experience `one` asked for and `two` accepted. */
async function started(theme = 'elegant_lounge') {
  const setup = await pair()
  const { interaction_id: id } = await ask(setup.one, setup.match, theme)
  assert.equal(await accept(setup.two, id), 'accepted')
  return { ...setup, id }
}

test('the area starts switched off, asks for a recent high-assurance check, and has six non-explicit themes', async () => {
  const [switchRow] = await db.owner<{ enabled: boolean }>(
    `select enabled from private.feature_switches where name = 'adult_area'`,
  )
  assert.equal(switchRow?.enabled, false)
  const [settings] = await db.owner(
    `select required_assurance, check_valid_hours, guidelines_version, consent_version,
       request_minutes, decline_cooldown_hours, requests_per_match_per_day
     from private.experience_settings`,
  )
  assert.deepEqual(settings, {
    required_assurance: 'high',
    check_valid_hours: 24,
    guidelines_version: VERSION,
    consent_version: VERSION,
    request_minutes: 60,
    decline_cooldown_hours: 24,
    requests_per_match_per_day: 3,
  })

  const themes = await db.owner<{
    id: string
    content_rating: string
    is_active: boolean
    labels: Record<string, { name: string; description: string }>
    activities: string[]
    message_categories: string[]
  }>(
    'select id, content_rating, is_active, labels, activities, message_categories from experience_themes order by sort_order',
  )
  assert.deepEqual(
    themes.map(({ id }) => id),
    [
      'romantic_atmosphere',
      'elegant_lounge',
      'getting_to_know',
      'couples_conversation',
      'friendly_challenges',
      'relaxed_social',
    ],
  )
  for (const theme of themes) {
    assert.equal(theme.content_rating, 'general', theme.id)
    assert.equal(theme.is_active, true, theme.id)
    assert.ok(theme.message_categories.includes('boundaries'), theme.id)
    assert.ok(theme.activities.includes('conversation'), theme.id)
    assert.deepEqual(Object.keys(theme.labels).sort(), ['en', 'es', 'pt-BR'])
    for (const [language, { name, description }] of Object.entries(theme.labels)) {
      assert.doesNotMatch(`${name} ${description}`, SUGGESTIVE, `${theme.id} ${language}`)
    }
  }

  // Even someone with every check: nothing, not even a theme's name, while it's off.
  const player = await db.addMember()
  await verifyHigh(player)
  assert.equal((await areaStatus(player)).status, 'unavailable')
  await assert.rejects(agree(player), UNAVAILABLE)
  await assert.rejects(db.as(player, 'select * from get_experience_themes()'), UNAVAILABLE)
  assert.deepEqual(
    await db.as(player, `select * from get_feature_availability() where feature = 'adult_area'`),
    [{ feature: 'adult_area', available: false }],
  )

  await db.setSwitch('adult_area')
  assert.deepEqual(
    await db.as(player, `select * from get_feature_availability() where feature = 'adult_area'`),
    [{ feature: 'adult_area', available: true }],
  )
})

test('only a recent high-assurance check from the trusted service lets a player in, never a typed date of birth', async () => {
  // A date of birth was typed at sign-up: that's self-declaration, and counts for nothing.
  const player = await db.addPlayer()
  let status = await areaStatus(player)
  assert.equal(status.status, 'verification_needed')
  assert.equal(status.verified_until, null)
  await assert.rejects(
    db.as(
      player,
      `insert into age_verifications (user_id, provider, provider_reference, method, outcome, assurance)
       values ($1, 'me', 'x', 'document_liveness', 'passed', 'high')`,
      [player],
    ),
    DENIED,
  )

  // A basic check is enough for discovery, not for the area.
  await db.recordAgeCheck(player)
  assert.equal((await areaStatus(player)).status, 'verification_needed')
  // A high one from yesterday is too old.
  await verifyHigh(player, { checkedAt: new Date(Date.now() - 25 * 3600_000).toISOString() })
  assert.equal((await areaStatus(player)).status, 'verification_needed')
  // One that has run out doesn't count.
  await verifyHigh(player, {
    checkedAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
    validUntil: new Date(Date.now() - 3600_000).toISOString(),
  })
  assert.equal((await areaStatus(player)).status, 'verification_needed')
  await assert.rejects(agree(player), UNAVAILABLE)

  await verifyHigh(player)
  status = await areaStatus(player)
  assert.equal(status.status, 'agreement_needed')
  const left = Date.parse(status.verified_until ?? '') - Date.now()
  assert.ok(left > 23 * 3600_000 && left <= 24 * 3600_000, String(status.verified_until))
  // Still no themes until the guidelines are agreed to.
  await assert.rejects(db.as(player, 'select * from get_experience_themes()'), UNAVAILABLE)

  // A revocation undoes every earlier pass.
  await db.recordAgeCheck(player, 'revoked')
  assert.equal((await areaStatus(player)).status, 'verification_needed')

  // The project's owner can relax the rules, and they're applied at once.
  const other = await db.addMember()
  await verifyHigh(other, { checkedAt: new Date(Date.now() - 25 * 3600_000).toISOString() })
  try {
    await db.owner('update private.experience_settings set check_valid_hours = null')
    assert.equal((await areaStatus(other)).status, 'agreement_needed')
    // Never stops counting: 'infinity', which this test database gives as Infinity.
    assert.ok([Infinity, 'infinity'].includes((await areaStatus(other)).verified_until as never))
    await db.owner(
      `update private.experience_settings set check_valid_hours = 24, required_assurance = 'basic'`,
    )
    const basic = await db.addMember()
    assert.equal((await areaStatus(basic)).status, 'agreement_needed')
  } finally {
    await db.owner(
      `update private.experience_settings set check_valid_hours = 24, required_assurance = 'high'`,
    )
  }
  assert.equal((await areaStatus(other)).status, 'verification_needed')
})

test('players agree to the current guidelines to enter, and can leave whenever they like', async () => {
  const player = await db.addMember()
  await verifyHigh(player)
  await assert.rejects(agree(player, 'an-old-version'), /guidelines_outdated/)
  await assert.rejects(agree(player, VERSION, 'fr'), /invalid_request/)
  assert.equal((await areaStatus(player)).agreement, 'needed')

  await agree(player, VERSION, 'pt-BR')
  await agree(player)
  const status = await areaStatus(player)
  assert.equal(status.status, 'ready')
  assert.equal(status.agreement, 'given')
  assert.equal(status.open_to_invitations, false)
  assert.deepEqual(status.themes, [])
  const rows = await db.owner(
    'select guidelines_version, language from private.area_agreements where player_id = $1',
    [player],
  )
  assert.deepEqual(rows, [{ guidelines_version: VERSION, language: 'pt-BR' }])
  assert.equal((await db.as(player, 'select * from get_experience_themes()')).length, 6)

  // New guidelines: everyone agrees again before going back in.
  try {
    await db.owner(`update private.experience_settings set guidelines_version = '2027-01-01'`)
    assert.equal((await areaStatus(player)).status, 'agreement_needed')
    assert.equal((await areaStatus(player)).agreement, 'renew')
    await assert.rejects(db.as(player, 'select * from get_experience_themes()'), UNAVAILABLE)
    await agree(player, '2027-01-01')
    assert.equal((await areaStatus(player)).status, 'ready')
  } finally {
    await db.owner(`update private.experience_settings set guidelines_version = $1`, [VERSION])
  }

  await db.as(player, 'select withdraw_area_agreement()')
  assert.equal((await areaStatus(player)).agreement, 'withdrawn')
  assert.equal((await areaStatus(player)).status, 'agreement_needed')
  // Leaving again is fine.
  await db.as(player, 'select withdraw_area_agreement()')
})

test('the themes and a match’s options load as the API runs them, read-write, and count as requests', async () => {
  await db.setSwitch('adult_area')
  const { one, match } = await pair()
  const counted = async () =>
    (
      await db.owner<{ n: number }>(
        `select coalesce(sum(today), 0)::int as n from private.request_counts where player_id = $1`,
        [one],
      )
    )[0]?.n ?? 0
  // The API runs a stable function in a read-only transaction: these count requests, so they can't
  // be stable (found on the test project, where the area's pages couldn't load).
  const volatility = await db.owner<{ name: string; volatile: boolean }>(
    `select proname as name, provolatile = 'v' as volatile from pg_proc
     where oid in ('public.get_experience_themes()'::regprocedure, 'public.get_experience_options(uuid)'::regprocedure)
     order by 1`,
  )
  assert.deepEqual(volatility, [
    { name: 'get_experience_options', volatile: true },
    { name: 'get_experience_themes', volatile: true },
  ])
  const before = await counted()
  assert.equal((await db.as(one, 'select * from get_experience_themes()')).length, 6)
  assert.deepEqual(await options(one, match), ['elegant_lounge', 'friendly_challenges'])
  assert.equal(await counted(), before + 2)
  // Read-only, as the API would run them if they were stable: refused, because they count.
  await assert.rejects(
    db.as(one, 'select * from get_experience_themes()', [], { readOnly: true }),
    /read-only transaction/,
  )
})

test('preferences are private: a match sees only the themes both chose, and nothing of anyone who hasn’t opted in', async () => {
  const one = await areaMember()
  const two = await areaMember()
  const match = await db.makeMatch(one, two)
  await db.owner('truncate realtime.messages')

  await prefer(one, ['elegant_lounge', 'getting_to_know'])
  assert.deepEqual(await options(one, match), [])
  await prefer(two, ['elegant_lounge', 'romantic_atmosphere'], false)
  assert.deepEqual(await options(one, match), [])
  await prefer(two, ['romantic_atmosphere', 'elegant_lounge', 'elegant_lounge'])
  assert.deepEqual((await areaStatus(two)).themes, ['elegant_lounge', 'romantic_atmosphere'])
  // Only what they have in common, never the rest of either list.
  assert.deepEqual(await options(one, match), ['elegant_lounge'])
  assert.deepEqual(await options(two, match), ['elegant_lounge'])

  for (const themes of [['nope'], [null], Array(21).fill('elegant_lounge')]) {
    await assert.rejects(prefer(one, themes), /invalid_request/, JSON.stringify(themes))
  }
  try {
    await db.owner(`update experience_themes set is_active = false where id = 'elegant_lounge'`)
    assert.deepEqual(await options(one, match), [])
    await assert.rejects(prefer(one, ['elegant_lounge']), /invalid_request/)
  } finally {
    await db.owner(`update experience_themes set is_active = true where id = 'elegant_lounge'`)
  }

  // A partner whose check is too old looks like anyone else who can't be invited.
  await db.owner(
    `update age_verifications set checked_at = now() - interval '25 hours'
     where user_id = $1 and assurance = 'high'`,
    [two],
  )
  assert.deepEqual(await options(one, match), [])
  await verifyHigh(two)
  assert.deepEqual(await options(one, match), ['elegant_lounge'])

  // Someone they aren't matched with has nothing to ask about.
  const stranger = await areaMember()
  await assert.rejects(options(stranger, match), /match_not_found/)
  // Choosing themes isn't for players outside the area.
  const outside = await db.addMember()
  await assert.rejects(prefer(outside, ['elegant_lounge']), UNAVAILABLE)

  // Nobody is ever told about anyone's preferences.
  assert.deepEqual(await db.owner('select * from realtime.messages'), [])
})

test('an experience starts only once both have agreed to it, and accepting any other way is refused', async () => {
  const { one, two, match } = await pair()
  await assert.rejects(ask(one, match, 'elegant_lounge', 'an-old-notice'), /consent_outdated/)
  await assert.rejects(ask(one, match, 'getting_to_know'), /experience_unavailable/)
  await assert.rejects(ask(one, match, 'not_a_theme'), /experience_unavailable/)
  await assert.rejects(
    db.as(one, 'select * from request_interaction($1, $2)', [match, 'experience']),
    /invalid_request/,
  )

  const asked = await ask(one, match)
  assert.equal(asked.status, 'pending')
  assert.equal(asked.theme_id, 'elegant_lounge')
  assert.equal(asked.is_mine, true)
  const id = asked.interaction_id
  assert.deepEqual(await consents(id), [
    { player_id: one, theme_id: 'elegant_lounge', notice_version: VERSION, withdrawn: false },
  ])

  // Neither a match nor the generic accept is consent.
  await assert.rejects(db.as(two, 'select * from accept_interaction($1)', [id]), /consent_required/)
  assert.equal((await experience(id))?.status, 'pending')
  await assert.rejects(accept(one, id), /own_request/)
  await assert.rejects(accept(two, id, 'an-old-notice'), /consent_outdated/)
  const stranger = await areaMember()
  await assert.rejects(accept(stranger, id), /interaction_not_found/)
  await assert.rejects(withdraw(stranger, id), /interaction_not_found/)

  assert.equal(await accept(two, id), 'accepted')
  assert.equal(await accept(two, id), 'accepted')
  assert.deepEqual(
    (await consents(id)).map(({ player_id, withdrawn }) => [player_id, withdrawn]),
    [
      [one, false],
      [two, false],
    ],
  )
  // Asking again, for any theme, gives the one already going: one at a time.
  const again = await ask(one, match, 'friendly_challenges')
  assert.deepEqual(again, {
    interaction_id: id,
    status: 'accepted',
    theme_id: 'elegant_lounge',
    is_mine: true,
  })
  const listed = await mine(two)
  assert.equal(listed.length, 1)
  assert.equal(listed[0]?.theme_id, 'elegant_lounge')
  assert.equal(listed[0]?.is_mine, false)
  assert.equal(listed[0]?.status, 'accepted')
})

test('asking for the same theme at once is a yes from each; another theme waits for an answer', async () => {
  const { one, two, match } = await pair()
  const first = await ask(one, match, 'elegant_lounge')
  const other = await ask(two, match, 'friendly_challenges')
  assert.deepEqual(other, {
    interaction_id: first.interaction_id,
    status: 'pending',
    theme_id: 'elegant_lounge',
    is_mine: false,
  })
  const same = await ask(two, match, 'elegant_lounge')
  assert.equal(same.status, 'accepted')
  assert.equal((await consents(first.interaction_id)).length, 2)
})

test('messages come only from the theme’s categories, never typed text, and stop the moment either leaves', async () => {
  const { one, two, match, id } = await started('elegant_lounge')
  await send(one, id, 'atmosphere.cheers')
  await send(two, id, 'gestures.wink')
  const client = randomUUID()
  const [first] = await send(one, id, 'compliments.great_company', client)
  const [repeat] = await send(one, id, 'compliments.great_company', client)
  assert.equal(repeat?.id, first?.id)

  // Nor a friendly gesture that flirting replaced, though the theme offers gestures.
  for (const message of [
    'challenges.rematch',
    'Hello there',
    'atmosphere.unknown',
    '',
    'gestures.wave',
  ]) {
    await assert.rejects(send(one, id, message), /invalid_message/, message)
  }
  // The conversation's own function doesn't carry experiences, and conversations don't carry
  // themed messages.
  await assert.rejects(
    db.as(one, 'select * from send_interaction_message($1, $2, gen_random_uuid())', [
      id,
      'greetings.hello',
    ]),
    /invalid_message/,
  )
  const [{ interaction_id: talk }] = await db.as<{ interaction_id: string }>(
    one,
    'select * from request_interaction($1, $2)',
    [match, 'conversation'],
  )
  await db.as(two, 'select * from accept_interaction($1)', [talk])
  await assert.rejects(
    db.as(one, 'select * from send_interaction_message($1, $2, gen_random_uuid())', [
      talk,
      'boundaries.slow_down',
    ]),
    /invalid_message/,
  )

  const read = (player: string, extra = '', values: unknown[] = []) =>
    db.as<{ id: string; is_mine: boolean; message_id: string }>(
      player,
      `select * from get_experience_messages($1${extra})`,
      [id, ...values],
    )
  const all = await read(two)
  assert.deepEqual(
    all.map(({ message_id, is_mine }) => [message_id, is_mine]),
    [
      ['atmosphere.cheers', false],
      ['gestures.wink', true],
      ['compliments.great_company', false],
    ],
  )
  assert.deepEqual(
    (await read(two, ', $2', [all[2]?.id])).map(({ message_id }) => message_id),
    ['atmosphere.cheers', 'gestures.wink'],
  )
  assert.deepEqual(
    (await read(two, ', null, $2', [all[0]?.id])).map(({ message_id }) => message_id),
    ['gestures.wink', 'compliments.great_company'],
  )
  await assert.rejects(read(two, ', null, null, 0'), /invalid_request/)
  await assert.rejects(read(two, ', $2, $2', [all[0]?.id]), /invalid_request/)
  const stranger = await areaMember()
  await assert.rejects(read(stranger), /interaction_not_found/)

  assert.equal((await mine(two))[0]?.unread_count, 2)
  await db.as(two, 'select mark_experience_read($1)', [id])
  assert.equal((await mine(two))[0]?.unread_count, 0)
  assert.equal((await mine(one))[0]?.unread_count, 1)

  // Leaving ends it for both, at once, and is recorded against the one who left.
  await withdraw(two, id)
  assert.deepEqual(await experience(id), { status: 'ended', closed_reason: null, closed_by: two })
  assert.deepEqual(
    (await consents(id)).map(({ player_id, withdrawn }) => [player_id, withdrawn]),
    [
      [one, false],
      [two, true],
    ],
  )
  await assert.rejects(send(one, id, 'boundaries.all_good'), /interaction_ended/)
  await withdraw(two, id)
  await withdraw(one, id)
  // What was said can still be read.
  assert.equal((await read(one)).length, 3)
  assert.equal((await mine(one))[0]?.closed_by_me, false)
})

test('declining, cancelling or ending by any route withdraws consent; a decline makes the asker wait; asking is limited', async () => {
  // Declined, through withdrawal: the one who asked waits a day before asking again.
  const a = await pair()
  const declined = await ask(a.one, a.match)
  await withdraw(a.two, declined.interaction_id)
  assert.deepEqual(await experience(declined.interaction_id), {
    status: 'declined',
    closed_reason: null,
    closed_by: a.two,
  })
  await assert.rejects(ask(a.one, a.match), /experience_cooldown/)
  // The other player can still ask.
  assert.equal((await ask(a.two, a.match)).status, 'pending')

  // Cancelled with the generic function: the asker's consent is withdrawn just the same.
  const b = await pair()
  const cancelled = await ask(b.one, b.match)
  await db.as(b.one, 'select cancel_interaction($1)', [cancelled.interaction_id])
  assert.equal((await experience(cancelled.interaction_id))?.status, 'cancelled')
  assert.deepEqual(
    (await consents(cancelled.interaction_id)).map(({ withdrawn }) => withdrawn),
    [true],
  )

  // Ended with the generic function.
  const c = await started()
  await db.as(c.one, 'select end_interaction($1)', [c.id])
  assert.equal((await experience(c.id))?.status, 'ended')
  assert.deepEqual(
    (await consents(c.id)).map(({ player_id, withdrawn }) => [player_id, withdrawn]),
    [
      [c.one, true],
      [c.two, false],
    ],
  )

  // Three requests a day in one match.
  const d = await pair()
  for (let count = 0; count < 3; count++) {
    const asked = await ask(d.one, d.match)
    await withdraw(d.one, asked.interaction_id)
  }
  await assert.rejects(ask(d.one, d.match), /too_many_requests/)

  // A request waits an hour.
  const e = await pair()
  const waiting = await ask(e.one, e.match)
  const [{ minutes }] = await db.owner<{ minutes: number }>(
    `select round(extract(epoch from expires_at - created_at) / 60)::int as minutes
     from interactions where id = $1`,
    [waiting.interaction_id],
  )
  assert.equal(minutes, 60)
  await db.owner(
    `update interactions set created_at = now() - interval '2 hours',
       expires_at = now() - interval '1 hour' where id = $1`,
    [waiting.interaction_id],
  )
  assert.equal((await mine(e.two))[0]?.status, 'expired')
  await assert.rejects(accept(e.two, waiting.interaction_id), /interaction_expired/)
})

test('a block, removing the match, a suspension or deleting an account ends an experience for both', async () => {
  const blocked = await started()
  await db.as(blocked.one, 'select block_player($1)', [blocked.two])
  assert.deepEqual(await experience(blocked.id), {
    status: 'ended',
    closed_reason: 'blocked',
    closed_by: null,
  })
  // The database closed it: nobody withdrew.
  assert.deepEqual(
    (await consents(blocked.id)).map(({ withdrawn }) => withdrawn),
    [false, false],
  )
  assert.deepEqual(await mine(blocked.two), [])

  const removed = await started()
  await db.as(removed.two, 'select remove_match($1)', [removed.match])
  assert.equal((await experience(removed.id))?.closed_reason, 'removed')

  const suspended = await started()
  await db.owner(
    `insert into moderation_actions (user_id, action, reason, created_by)
     values ($1, 'suspend', 'A test.', 'tests')`,
    [suspended.two],
  )
  assert.deepEqual(await experience(suspended.id), {
    status: 'ended',
    closed_reason: 'restricted',
    closed_by: null,
  })
  assert.equal((await areaStatus(suspended.two)).status, 'restricted')
  await assert.rejects(ask(suspended.two, suspended.match), UNAVAILABLE)

  const deleted = await started()
  await db.owner('truncate realtime.messages')
  await db.as(deleted.one, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] },
  })
  assert.equal(await experience(deleted.id), undefined)
  assert.deepEqual(await consents(deleted.id), [])
  const told = await db.owner<{ topic: string; payload: object }>(
    `select topic, payload from realtime.messages where event = 'interactions'`,
  )
  assert.ok(told.some(({ topic }) => topic === `player:${deleted.two}`))
  for (const { payload } of told) assert.deepEqual(payload, {})
})

test('switching the area off closes every experience at once, and leaving still works', async () => {
  const going = await started()
  const waiting = await pair()
  const { interaction_id: request } = await ask(waiting.one, waiting.match)

  await db.setSwitch('adult_area', false)
  try {
    assert.deepEqual(await experience(going.id), {
      status: 'ended',
      closed_reason: 'unavailable',
      closed_by: null,
    })
    assert.deepEqual(await experience(request), {
      status: 'cancelled',
      closed_reason: 'unavailable',
      closed_by: null,
    })
    await assert.rejects(ask(going.one, going.match), UNAVAILABLE)
    await assert.rejects(send(going.one, going.id, 'boundaries.all_good'), /interaction_ended/)
    await assert.rejects(db.as(going.one, 'select * from get_experience_themes()'), UNAVAILABLE)
    await withdraw(going.one, going.id)
    assert.equal((await areaStatus(going.one)).status, 'unavailable')
  } finally {
    await db.setSwitch('adult_area')
  }
  // Back on, the players are where they were, and ask again if they want to.
  assert.equal((await ask(going.one, going.match)).status, 'pending')
})

test('leaving the area ends its experiences and forgets the player’s preferences', async () => {
  const { one, two, match, id } = await started()
  await db.as(one, 'select withdraw_area_agreement()')
  assert.deepEqual(await experience(id), { status: 'ended', closed_reason: null, closed_by: one })
  assert.deepEqual(
    (await consents(id)).map(({ player_id, withdrawn }) => [player_id, withdrawn]),
    [
      [one, true],
      [two, false],
    ],
  )
  assert.deepEqual(
    await db.owner('select * from private.experience_preferences where player_id = $1', [one]),
    [],
  )
  assert.deepEqual(await options(two, match), [])
  await assert.rejects(ask(one, match), UNAVAILABLE)
})

test('losing the age check part-way ends the experience for both at once, and stops messages', async () => {
  const { one, two, id } = await started()
  await send(one, id, 'atmosphere.cozy_here')
  // The trusted service correcting the check to an older one, which the area no longer accepts.
  await db.owner(
    `update age_verifications set checked_at = now() - interval '25 hours'
     where user_id = $1 and assurance = 'high'`,
    [two],
  )
  // Closed at once, as the database: nobody closed it, and no reason is shown.
  assert.deepEqual(await experience(id), {
    status: 'ended',
    closed_reason: 'unavailable',
    closed_by: null,
  })
  await assert.rejects(send(one, id, 'atmosphere.cheers'), /interaction_ended/)
  await assert.rejects(send(two, id, 'atmosphere.cheers'), /interaction_ended/)
  for (const player of [one, two]) {
    const [seen] = await mine(player)
    assert.equal(seen?.status, 'ended')
    assert.equal(seen?.closed_by_me, false)
    assert.equal(seen?.closed_by_partner, false)
  }
  // Leaving afterwards changes nothing.
  await withdraw(two, id)
  assert.deepEqual(await experience(id), {
    status: 'ended',
    closed_reason: 'unavailable',
    closed_by: null,
  })
})

test('a match’s report that a player seems under 18 pauses them from the area until a newer check', async () => {
  const { one, two, match, id } = await started()
  await db.as(one, `select report_player($1, 'underage', null, 'experience')`, [two])
  assert.deepEqual(await experience(id), {
    status: 'ended',
    closed_reason: 'unavailable',
    closed_by: null,
  })
  const [report] = await db.owner<{ interaction_id: string; context: string }>(
    'select interaction_id, context from player_reports where reporter_id = $1',
    [one],
  )
  assert.deepEqual(report, { interaction_id: id, context: 'experience' })
  assert.equal((await areaStatus(two)).status, 'verification_needed')
  assert.equal((await areaStatus(one)).status, 'ready')
  await assert.rejects(ask(two, match), UNAVAILABLE)
  // Nothing tells them who, or that it was a report.
  assert.deepEqual(await db.as(two, 'select * from get_my_reports()'), [])
  await assert.rejects(db.as(two, 'select * from player_reports'), DENIED)

  await verifyHigh(two)
  assert.equal((await areaStatus(two)).status, 'ready')

  // A moderator closing the report lifts the pause too.
  const other = await started()
  await db.as(other.two, `select report_player($1, 'underage')`, [other.one])
  assert.equal((await areaStatus(other.one)).status, 'verification_needed')
  await db.owner(
    `update player_reports set status = 'dismissed', reviewed_at = now() where reported_id = $1`,
    [other.one],
  )
  assert.equal((await areaStatus(other.one)).status, 'ready')

  // Someone who never matched them can report them, but can't pause them.
  const target = await areaMember()
  const stranger = await areaMember()
  await db.as(stranger, `select report_player($1, 'underage')`, [target])
  assert.equal((await areaStatus(target)).status, 'ready')
})

test('the area’s report reasons are accepted, and nothing else is', async () => {
  const { one, two } = await started()
  const third = await areaMember()
  await db.as(one, `select report_player($1, 'consent_violation', 'Kept going.', 'experience')`, [
    two,
  ])
  await db.as(third, `select report_player($1, 'unwanted_interaction', null, 'experience')`, [two])
  await assert.rejects(
    db.as(two, `select report_player($1, 'explicit', null, 'experience')`, [one]),
    /invalid_report/,
  )
  await assert.rejects(
    db.as(two, `select report_player($1, 'harassment', null, 'lounge')`, [one]),
    /invalid_report/,
  )
  const reports = await db.owner<{ reason: string }>(
    'select reason from player_reports where reported_id = $1 order by reason',
    [two],
  )
  assert.deepEqual(
    reports.map(({ reason }) => reason),
    ['consent_violation', 'unwanted_interaction'],
  )
})

test('live updates are empty, on each player’s own channel; preferences and agreements send none', async () => {
  const one = await areaMember()
  const two = await areaMember()
  const match = await db.makeMatch(one, two)
  await db.owner('truncate realtime.messages')
  await prefer(one, ['elegant_lounge'])
  await prefer(two, ['elegant_lounge'])
  await agree(one)
  assert.deepEqual(await db.owner('select * from realtime.messages'), [])

  const { interaction_id: id } = await ask(one, match)
  await accept(two, id)
  await send(one, id, 'atmosphere.cheers')
  await withdraw(two, id)
  const told = await db.owner<{ topic: string; event: string; payload: object; private: boolean }>(
    'select topic, event, payload, private from realtime.messages',
  )
  assert.ok(told.length >= 8)
  for (const message of told) {
    assert.ok([`player:${one}`, `player:${two}`].includes(message.topic), message.topic)
    assert.equal(message.event, 'interactions')
    assert.deepEqual(message.payload, {})
    assert.equal(message.private, true)
  }
})

test('experiences that took place are deleted 90 days after they end, with their consents and messages, unless a report is open', async () => {
  const old = await started()
  await send(old.one, old.id, 'atmosphere.cheers')
  await withdraw(old.one, old.id)
  const reported = await started()
  await withdraw(reported.one, reported.id)
  await db.as(reported.two, `select report_player($1, 'consent_violation', null, 'experience')`, [
    reported.one,
  ])
  const recent = await started()
  await withdraw(recent.one, recent.id)
  await db.owner(
    `update interactions set closed_at = now() - interval '91 days' where id in ($1, $2)`,
    [old.id, reported.id],
  )
  await db.owner(`update interactions set closed_at = now() - interval '89 days' where id = $1`, [
    recent.id,
  ])

  await db.owner('select private.delete_old_records()')
  assert.equal(await experience(old.id), undefined)
  assert.deepEqual(await consents(old.id), [])
  assert.deepEqual(
    await db.owner('select id from interaction_messages where interaction_id = $1', [old.id]),
    [],
  )
  assert.equal((await experience(reported.id))?.status, 'ended')
  assert.equal((await consents(reported.id)).length, 2)
  assert.equal((await experience(recent.id))?.status, 'ended')
  // Agreements stay until the account goes.
  assert.equal(
    (await db.owner('select 1 from private.area_agreements where player_id = $1', [old.one]))
      .length,
    1,
  )
})

test('invitations that never started go after 30 days, as every request does', async () => {
  const declined = await pair()
  const { interaction_id: no } = await ask(declined.one, declined.match)
  await withdraw(declined.two, no)
  const lapsed = await pair()
  const { interaction_id: late } = await ask(lapsed.one, lapsed.match)
  const recent = await pair()
  const { interaction_id: fresh } = await ask(recent.one, recent.match)
  await withdraw(recent.one, fresh)
  assert.equal((await experience(no))?.status, 'declined')
  assert.equal((await experience(fresh))?.status, 'cancelled')
  await db.owner(`update interactions set closed_at = now() - interval '31 days' where id = $1`, [
    no,
  ])
  await db.owner(
    `update interactions set created_at = now() - interval '32 days',
       expires_at = now() - interval '31 days' where id = $1`,
    [late],
  )
  await db.owner(`update interactions set closed_at = now() - interval '29 days' where id = $1`, [
    fresh,
  ])

  await db.owner('select private.delete_old_records()')
  assert.equal(await experience(no), undefined)
  assert.deepEqual(await consents(no), [])
  // It expired, then went, in the same clean-up.
  assert.equal(await experience(late), undefined)
  assert.deepEqual(await consents(late), [])
  assert.equal((await experience(fresh))?.status, 'cancelled')
})

test('players and the secret key can’t reach the area’s records directly', async () => {
  const { one, id } = await started()
  for (const sql of [
    'select * from experience_themes',
    `update experience_themes set content_rating = 'general'`,
    `insert into experience_themes (id) values ('mine')`,
    `update interactions set theme_id = 'elegant_lounge'`,
    'select * from private.experience_consents',
    `update private.experience_consents set withdrawn_at = null`,
  ]) {
    await assert.rejects(db.as(one, sql), DENIED, sql)
  }
  // Moderators can read the themes with the secret key, and nothing private.
  assert.equal((await db.asService('select id from experience_themes')).length, 6)
  for (const table of ['experience_consents', 'area_agreements', 'experience_preferences']) {
    await assert.rejects(db.asService(`select * from private.${table}`), DENIED, table)
  }
  // The project's owner can't add a theme that offers explicit content, or no way to say stop.
  const theme = (rating: string, categories: string) =>
    db.owner(
      `insert into experience_themes (id, sort_order, content_rating, style, labels, activities, message_categories)
       select 'test_theme', 9, $1, 'rose', labels, '{conversation}', $2::text[]
       from experience_themes where id = 'elegant_lounge'`,
      [rating, categories],
    )
  await assert.rejects(theme('explicit', '{greetings,boundaries}'), /rating_known/)
  await assert.rejects(theme('general', '{greetings}'), /lists_valid/)
  await assert.rejects(
    theme('general', '{greetings,nothing,boundaries}'),
    /unknown message category/,
  )
  await assert.rejects(
    db.owner(`update experience_themes set labels = labels - 'es' where id = 'elegant_lounge'`),
    /labels_valid/,
  )
  assert.equal((await experience(id))?.status, 'accepted')
})

test('older app builds see an experience as a kind they skip, and one more feature', async () => {
  const { one, id } = await started()
  const interactions = await db.as<{ interaction_id: string; kind: string }>(
    one,
    'select interaction_id, kind from get_my_interactions()',
  )
  assert.deepEqual(interactions, [{ interaction_id: id, kind: 'experience' }])
  assert.deepEqual(
    (await db.as<{ feature: string }>(one, 'select feature from get_feature_availability()')).map(
      ({ feature }) => feature,
    ),
    // And Entre Nós's, from add_quiz.sql, Verdade ou Desafio's, from add_truth_or_dare.sql, Modo
    // Casal's two, from add_couples_mode.sql, view-once photos', from add_view_once_photos.sql,
    // the private camera's, from harden_view_once_photos.sql, Cartas da Sedução's, from
    // add_seduction_cards.sql, its photos' and camera's, from add_photos_to_card_game.sql, and
    // answers in the game, from add_game_responses.sql, and questions players write for the quiz,
    // from add_personalized_quiz_questions.sql, the shop’s, from add_shop.sql, the avatar
    // creator’s, from add_avatar_creator.sql, and push notifications’, from
    // add_push_notifications.sql, which older builds skip too.
    [
      'tic_tac_toe',
      'ai_companion',
      'adult_area',
      'quiz',
      'truth_or_dare',
      'couples_mode',
      'couple_activities',
      'view_once_photos',
      'private_camera',
      'seduction_cards',
      'seduction_card_photos',
      'seduction_card_camera',
      'game_responses',
      'personalized_quiz_questions',
      'shop',
      'avatar_creator',
      'push_notifications',
    ],
  )
})

test('on record, both consents come before the start, messages after it, and the end after them', async () => {
  const { one, two, id } = await started()
  await send(one, id, 'atmosphere.cozy_here')
  await send(two, id, 'boundaries.all_good')
  await withdraw(two, id)

  const [times] = await db.owner<{ ordered: boolean; withdrawal_after_end: boolean }>(
    `select
       (select max(c.given_at) from private.experience_consents c where c.interaction_id = i.id)
         <= i.accepted_at
       and (select min(m.created_at) from interaction_messages m where m.interaction_id = i.id)
         >= i.accepted_at
       and (select max(m.created_at) from interaction_messages m where m.interaction_id = i.id)
         <= i.closed_at as ordered,
       (select c.withdrawn_at from private.experience_consents c
         where c.interaction_id = i.id and c.player_id = $2) >= i.closed_at as withdrawal_after_end
     from interactions i where i.id = $1`,
    [id, two],
  )
  assert.deepEqual(times, { ordered: true, withdrawal_after_end: true })
})

// Experiences close as soon as either player can't be in the area
// (close_experiences_when_access_lapses.sql).

/**
 * Makes the player's high-assurance checks `hours` old, as time passing would: nothing is recorded,
 * so no trigger sees it, only the clock.
 */
async function ageCheck(player: string, hours: number) {
  await db.owner('alter table age_verifications disable trigger close_experiences_on_age_check')
  try {
    await db.owner(
      `update age_verifications set checked_at = now() - make_interval(hours => $2::int)
       where user_id = $1 and assurance = 'high'`,
      [player, hours],
    )
  } finally {
    await db.owner('alter table age_verifications enable trigger close_experiences_on_age_check')
  }
}

const lapsedClosed = { status: 'ended', closed_reason: 'unavailable', closed_by: null }

test('a check that runs out as time passes is refused at once, then closed by the next read', async () => {
  const { one, two, id } = await started()
  await send(one, id, 'atmosphere.cozy_here')
  await ageCheck(two, 25)
  // Nothing has closed it yet, and still neither can send anything more.
  assert.equal((await experience(id))?.status, 'accepted')
  await assert.rejects(send(one, id, 'atmosphere.cheers'), UNAVAILABLE)
  await assert.rejects(send(two, id, 'atmosphere.cheers'), UNAVAILABLE)
  // Opening the app again, refreshing or reconnecting reads it: closed for both, as the database.
  const [seen] = await mine(one)
  assert.equal(seen?.status, 'ended')
  assert.equal(seen?.closed_by_me, false)
  assert.equal(seen?.closed_by_partner, false)
  assert.deepEqual(await experience(id), lapsedClosed)
  // A new check doesn't bring it back.
  await verifyHigh(two)
  await assert.rejects(send(one, id, 'atmosphere.cheers'), /interaction_ended/)
  await assert.rejects(accept(two, id), /interaction_ended/)
})

test('reading an experience’s messages closes it too, whichever player lapsed', async () => {
  const { one, two, id } = await started()
  await send(two, id, 'atmosphere.cozy_here')
  await ageCheck(one, 30)
  const messages = await db.as(two, 'select * from get_experience_messages($1)', [id])
  assert.equal(messages.length, 1)
  assert.deepEqual(await experience(id), lapsedClosed)
})

test('the job closes every experience that has lapsed, however late it runs, and runs every minute', async () => {
  const first = await started()
  const second = await started()
  const going = await started()
  await ageCheck(first.two, 25)
  await ageCheck(second.one, 72)
  // A request waiting for someone whose check ran out.
  const asked = await pair()
  const { interaction_id: waiting } = await ask(asked.one, asked.match)
  await ageCheck(asked.two, 30)

  const [{ closed }] = await db.owner<{ closed: number }>(
    'select private.close_lapsed_experiences() as closed',
  )
  assert.ok(closed >= 3, String(closed))
  assert.deepEqual(await experience(first.id), lapsedClosed)
  assert.deepEqual(await experience(second.id), lapsedClosed)
  assert.equal((await experience(going.id))?.status, 'accepted')
  assert.deepEqual(await experience(waiting), { ...lapsedClosed, status: 'cancelled' })
  // The player asked sees that it ended, not that the other withdrew it.
  const [theirs] = (await mine(asked.two)).filter(
    ({ interaction_id }) => interaction_id === waiting,
  )
  assert.equal(theirs?.status, 'cancelled')
  assert.equal(theirs?.closed_by_partner, false)
  // A run that comes later finds nothing more.
  const [{ closed: again }] = await db.owner<{ closed: number }>(
    'select private.close_lapsed_experiences() as closed',
  )
  assert.equal(again, 0)
  assert.deepEqual(
    await db.owner('select schedule, command from cron.job where jobname = $1', [
      'close-lapsed-experiences',
    ]),
    [{ schedule: '* * * * *', command: 'select private.close_lapsed_experiences()' }],
  )
})

test('a revoked check, or new guidelines, close at once; a request the other withdrew still says so', async () => {
  const revoked = await started()
  await db.recordAgeCheck(revoked.one, 'revoked', { assurance: 'high' })
  assert.deepEqual(await experience(revoked.id), lapsedClosed)

  const asked = await pair()
  const { interaction_id: withdrawn } = await ask(asked.one, asked.match)
  await withdraw(asked.one, withdrawn)
  const [theirs] = (await mine(asked.two)).filter(
    ({ interaction_id }) => interaction_id === withdrawn,
  )
  assert.equal(theirs?.status, 'cancelled')
  assert.equal(theirs?.closed_by_partner, true)

  // New guidelines: nobody has agreed to them yet, so nothing stays open.
  const before = await started()
  await db.owner(`update private.experience_settings set guidelines_version = '2026-12-18-new'`)
  try {
    assert.deepEqual(await experience(before.id), lapsedClosed)
  } finally {
    await db.owner('update private.experience_settings set guidelines_version = $1', [VERSION])
  }
})
