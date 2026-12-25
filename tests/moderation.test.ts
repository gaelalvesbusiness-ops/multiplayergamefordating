// The moderators' console in the database (add_moderation_console.sql), with synthetic reports:
// only moderators the project's owner added, while the switch is on, can read or change reports;
// every opening and change is recorded; nothing is deleted, and how long reports and their
// evidence are kept doesn't change.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'
import { sampleJpeg } from './jpegSamples.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
})

interface Listed {
  report_id: string
  reason: string
  context: string
  status: string
  created_at: Date
  reviewed_at: Date | null
  reporter_id: string | null
  reporter_username: string | null
  reported_id: string | null
  reported_username: string | null
  has_details: boolean
  evidence: string | null
  open_reports_about_player: number
  player_restricted: boolean
}

interface Details {
  reason: string
  context: string
  status: string
  details: string | null
  reviewed_at: Date | null
  moderator_note: string | null
  reporter_username: string | null
  reported_id: string | null
  reported_username: string | null
  photo: Record<string, unknown> | null
  response: Record<string, unknown> | null
  question: Record<string, unknown> | null
  reports_about_player: number | null
  restrictions: { action_id: string; action: string; in_force: boolean; lifted_at: string | null }[]
}

interface History {
  moderator_username: string | null
  what: string
  from_status: string | null
  to_status: string | null
  note: string | null
}

const list = (player: string | null, filters: unknown[] = [null, null, null, null, null, 25]) =>
  db.as<Listed>(player, 'select * from moderation_list_reports($1, $2, $3, $4, $5, $6)', filters)
const details = async (player: string, report: string) =>
  (await db.as<Details>(player, 'select * from moderation_get_report($1)', [report]))[0]
const history = (player: string, report: string) =>
  db.as<History>(player, 'select * from moderation_get_report_history($1)', [report])
const setStatus = (player: string, report: string, status: string, note: string | null = null) =>
  db.as(player, 'select moderation_set_report_status($1, $2, $3)', [report, status, note])
const addNote = (player: string, report: string, note: string | null) =>
  db.as(player, 'select moderation_add_report_note($1, $2)', [report, note])
const restrict = async (
  player: string,
  report: string,
  action: string,
  reason: string | null,
  days: number | null,
) =>
  (
    await db.as<{ id: string }>(player, 'select moderation_restrict_player($1, $2, $3, $4) as id', [
      report,
      action,
      reason,
      days,
    ])
  )[0].id
const lift = (player: string, action: string, note: string | null) =>
  db.as(player, 'select moderation_lift_restriction($1, $2)', [action, note])

const reportPlayer = (
  player: string,
  target: string,
  reason: string,
  details: string | null,
  context = 'profile',
) => db.as(player, 'select report_player($1, $2, $3, $4)', [target, reason, details, context])
const reportId = async (reporter: string, reported: string) =>
  (
    await db.owner<{ id: string }>(
      `select id from player_reports where reporter_id = $1 and reported_id = $2
       order by created_at desc limit 1`,
      [reporter, reported],
    )
  )[0].id
const restricted = async (player: string) =>
  (await db.owner<{ yes: boolean }>('select private.is_restricted($1) as yes', [player]))[0].yes
const reportCount = async () =>
  Number((await db.owner<{ n: string }>('select count(*) as n from player_reports'))[0].n)

/** Adds a moderator, as the project's owner would in the SQL editor. */
async function addModerator(username?: string) {
  const id = await db.addPlayer(username)
  await db.owner(
    `insert into private.moderators (user_id, added_by, why) values ($1, 'owner', 'test moderator')`,
    [id],
  )
  return id
}

/** A synthetic report from a new player about a new player. */
async function newReport(reason = 'spam', text: string | null = 'Synthetic test report.') {
  const reporter = await db.addPlayer()
  const reported = await db.addPlayer()
  await reportPlayer(reporter, reported, reason, text)
  return { reporter, reported, report: await reportId(reporter, reported) }
}

async function withConsole<T>(run: () => Promise<T>): Promise<T> {
  await db.setSwitch('moderation_console')
  try {
    return await run()
  } finally {
    await db.setSwitch('moderation_console', false)
  }
}

test('on a new database: the switch is off, nobody is a moderator, and the tables are private', async () => {
  assert.deepEqual(
    await db.owner(
      `select enabled from private.feature_switches where name = 'moderation_console'`,
    ),
    [{ enabled: false }],
  )
  assert.deepEqual(await db.owner('select * from private.moderators'), [])
  const player = await db.addPlayer()
  for (const table of ['private.moderators', 'private.moderation_audit']) {
    await assert.rejects(db.as(player, `select * from ${table}`), /permission denied/)
    await assert.rejects(db.as(null, `select * from ${table}`), /permission denied/)
  }
  await assert.rejects(
    db.as(
      player,
      `insert into private.moderators (user_id, added_by, why) values ($1, 'me', 'me')`,
      [player],
    ),
    /permission denied/,
  )
})

test('everyone but a moderator is refused, and a moderator too while the switch is off', async () => {
  const { report } = await newReport()
  const moderator = await addModerator()
  const player = await db.addPlayer()
  const calls: [string, unknown[]][] = [
    ['select * from moderation_list_reports()', []],
    ['select * from moderation_get_report($1)', [report]],
    ['select * from moderation_get_report_history($1)', [report]],
    [`select moderation_set_report_status($1, 'reviewing')`, [report]],
    [`select moderation_add_report_note($1, 'a note')`, [report]],
    [`select moderation_restrict_player($1, 'suspend', 'a reason', 3)`, [report]],
    [`select moderation_lift_restriction(gen_random_uuid(), 'a note')`, []],
  ]
  // Switch off: even a moderator.
  for (const [sql, values] of calls) {
    await assert.rejects(db.as(moderator, sql, values), /moderation_unavailable/, sql)
    await assert.rejects(db.as(null, sql, values), /permission denied/, sql)
  }
  await withConsole(async () => {
    for (const [sql, values] of calls) {
      await assert.rejects(db.as(player, sql, values), /not_moderator/, sql)
      await assert.rejects(db.as(null, sql, values), /permission denied/, sql)
    }
    // A moderator removed by the owner is refused at once.
    await db.owner('update private.moderators set removed_at = now() where user_id = $1', [
      moderator,
    ])
    await assert.rejects(list(moderator), /not_moderator/)
    await db.owner('update private.moderators set removed_at = null where user_id = $1', [
      moderator,
    ])
    // A suspended moderator too.
    await db.owner(
      `insert into moderation_actions (user_id, action, reason, created_by, ends_at)
       values ($1, 'suspend', 'test', 'owner', now() + interval '1 day')`,
      [moderator],
    )
    await assert.rejects(list(moderator), /account_restricted/)
  })
  // Nothing about the report changed.
  assert.deepEqual(
    await db.owner('select status, reviewed_at, moderator_note from player_reports where id = $1', [
      report,
    ]),
    [{ status: 'open', reviewed_at: null, moderator_note: null }],
  )
})

test('the queue: newest first, filtered, page by page', async () => {
  const moderator = await addModerator()
  const made = [
    await newReport('spam', null),
    await newReport('harassment'),
    await newReport('fake_profile'),
    await newReport('harassment'),
  ]
  // A second report about the same player as the last one.
  const another = await db.addPlayer()
  await reportPlayer(another, made[3].reported, 'inappropriate', 'Also synthetic.')

  await withConsole(async () => {
    const all = await list(moderator, [null, null, null, null, null, 100])
    const mine = all.filter((row) => made.some((each) => each.report === row.report_id))
    assert.deepEqual(
      mine.map((row) => row.report_id),
      made.map((each) => each.report).reverse(),
    )
    const first = mine.find((row) => row.report_id === made[0].report)!
    assert.equal(first.reason, 'spam')
    assert.equal(first.context, 'profile')
    assert.equal(first.status, 'open')
    assert.equal(first.has_details, false)
    assert.equal(first.evidence, null)
    assert.equal(first.reporter_id, made[0].reporter)
    assert.match(first.reporter_username!, /^Player_/)
    assert.equal(first.open_reports_about_player, 1)
    assert.equal(first.player_restricted, false)
    assert.equal(mine.find((row) => row.report_id === made[3].report)!.open_reports_about_player, 2)

    // Filters.
    const harassment = await list(moderator, [null, 'harassment', null, null, null, 100])
    assert.ok(harassment.length >= 2)
    assert.ok(harassment.every((row) => row.reason === 'harassment'))
    assert.ok(
      (await list(moderator, ['dismissed', null, null, null, null, 100])).every(
        (row) => row.status === 'dismissed',
      ),
    )
    assert.deepEqual(await list(moderator, [null, null, 'photo', null, null, 100]), [])

    // Page by page, two at a time: every report once, in order.
    const seen: string[] = []
    let cursor: [Date | null, string | null] = [null, null]
    for (;;) {
      const page = await list(moderator, [null, null, null, cursor[0], cursor[1], 2])
      assert.ok(page.length <= 2)
      if (page.length === 0) break
      seen.push(...page.map((row) => row.report_id))
      const last = page[page.length - 1]
      cursor = [last.created_at, last.report_id]
    }
    assert.deepEqual(
      seen,
      all.map((row) => row.report_id),
    )

    // Wrong filters.
    for (const filters of [
      ['closed', null, null, null, null, 25],
      [null, 'rude', null, null, null, 25],
      [null, null, 'chat', null, null, 25],
      [null, null, null, new Date(), null, 25],
      [null, null, null, null, null, 0],
      [null, null, null, null, null, 101],
    ]) {
      await assert.rejects(list(moderator, filters), /invalid_request/, JSON.stringify(filters))
    }
  })
})

test('a report’s details, its history, and moving it on with a note', async () => {
  const moderator = await addModerator('Mod_Ana')
  const { reporter, reported, report } = await newReport('harassment', 'Synthetic: rude names.')
  await withConsole(async () => {
    const seen = await details(moderator, report)
    assert.equal(seen.reason, 'harassment')
    assert.equal(seen.details, 'Synthetic: rude names.')
    assert.equal(seen.status, 'open')
    assert.equal(seen.reported_id, reported)
    assert.equal(seen.reports_about_player, 1)
    assert.deepEqual(seen.restrictions, [])
    assert.equal(seen.photo, null)
    assert.equal(seen.response, null)
    assert.equal(seen.question, null)
    await assert.rejects(
      details(moderator, '00000000-0000-4000-8000-000000000000'),
      /report_not_found/,
    )

    await setStatus(moderator, report, 'reviewing')
    await addNote(moderator, report, '  Asked a second moderator.  ')
    // Closing needs a note.
    await assert.rejects(setStatus(moderator, report, 'dismissed'), /note_needed/)
    await assert.rejects(setStatus(moderator, report, 'dismissed', '   '), /note_needed/)
    await assert.rejects(setStatus(moderator, report, 'reviewing'), /report_unchanged/)
    await assert.rejects(setStatus(moderator, report, 'closed', 'x'), /invalid_request/)
    await assert.rejects(
      setStatus(moderator, report, 'dismissed', 'x'.repeat(2001)),
      /invalid_request/,
    )
    await assert.rejects(addNote(moderator, report, ''), /note_needed/)
    await setStatus(moderator, report, 'dismissed', 'No breach of the rules found.')

    const closed = await details(moderator, report)
    assert.equal(closed.status, 'dismissed')
    assert.ok(closed.reviewed_at instanceof Date)
    assert.equal(closed.moderator_note, 'No breach of the rules found.')

    // Looking again: back to reviewing, not straight to open.
    await assert.rejects(setStatus(moderator, report, 'open'), /invalid_request/)
    await setStatus(moderator, report, 'reviewing')
    const reopened = await details(moderator, report)
    assert.equal(reopened.reviewed_at, null)
    assert.equal(reopened.moderator_note, 'No breach of the rules found.')
    await setStatus(moderator, report, 'open')

    assert.deepEqual(
      (await history(moderator, report)).map(
        ({ moderator_username, what, from_status, to_status, note }) => [
          moderator_username,
          what,
          from_status,
          to_status,
          note,
        ],
      ),
      [
        ['Mod_Ana', 'viewed', null, null, null],
        ['Mod_Ana', 'status', 'open', 'reviewing', null],
        ['Mod_Ana', 'note', null, null, 'Asked a second moderator.'],
        ['Mod_Ana', 'status', 'reviewing', 'dismissed', 'No breach of the rules found.'],
        ['Mod_Ana', 'viewed', null, null, null],
        ['Mod_Ana', 'status', 'dismissed', 'reviewing', null],
        ['Mod_Ana', 'viewed', null, null, null],
        ['Mod_Ana', 'status', 'reviewing', 'open', null],
      ],
    )

    // Reopening while the same reporter has a newer open report about the same player.
    await setStatus(moderator, report, 'reviewing')
    await setStatus(moderator, report, 'actioned', 'Warned.')
    await reportPlayer(reporter, reported, 'spam', null)
    await assert.rejects(setStatus(moderator, report, 'reviewing'), /newer_report_open/)
  })
  // The reporter still sees only the status of their own reports, as before.
  const own = await db.as<{ status: string }>(
    reporter,
    'select status from get_my_reports() order by created_at',
  )
  assert.deepEqual(
    own.map((row) => row.status),
    ['actioned', 'open'],
  )
})

test('suspending or banning the reported player, and lifting it', async () => {
  const moderator = await addModerator()
  const other = await addModerator()
  const { reported, report } = await newReport('harassment')
  await withConsole(async () => {
    for (const [action, reason, days] of [
      ['warn', 'x', 3],
      ['suspend', '', 3],
      ['suspend', 'x', null],
      ['suspend', 'x', 0],
      ['suspend', 'x', 366],
      ['ban', 'x', 3],
      ['suspend', 'x'.repeat(501), 3],
    ] as const) {
      await assert.rejects(restrict(moderator, report, action, reason, days), /invalid_request/)
    }
    const suspension = await restrict(
      moderator,
      report,
      'suspend',
      'Repeated harassment (synthetic).',
      7,
    )
    assert.equal(await restricted(reported), true)
    const row = (
      await db.owner<{
        user_id: string
        action: string
        report_id: string
        created_by: string
        days: number
      }>(
        `select user_id, action, report_id, created_by,
           round(extract(epoch from ends_at - starts_at) / 86400)::integer as days
         from moderation_actions where id = $1`,
        [suspension],
      )
    )[0]
    assert.deepEqual(row, {
      user_id: reported,
      action: 'suspend',
      report_id: report,
      created_by: `moderator:${moderator}`,
      days: 7,
    })
    const seen = await details(moderator, report)
    assert.equal(seen.restrictions.length, 1)
    assert.equal(seen.restrictions[0].in_force, true)
    assert.equal(
      (await list(moderator)).find((each) => each.report_id === report)!.player_restricted,
      true,
    )

    await assert.rejects(lift(moderator, suspension, null), /note_needed/)
    await assert.rejects(
      lift(moderator, '00000000-0000-4000-8000-000000000000', 'x'),
      /restriction_not_found/,
    )
    await lift(moderator, suspension, 'Appeal accepted (synthetic).')
    assert.equal(await restricted(reported), false)
    await assert.rejects(lift(moderator, suspension, 'again'), /restriction_not_in_force/)

    const ban = await restrict(moderator, report, 'ban', 'Synthetic ban.', null)
    assert.equal(await restricted(reported), true)
    assert.deepEqual(
      await db.owner('select ends_at from moderation_actions where id = $1', [ban]),
      [{ ends_at: null }],
    )
    assert.deepEqual(
      (await history(moderator, report))
        .filter((each) => each.what !== 'viewed')
        .map((each) => [each.what, each.note]),
      [
        ['restricted', 'suspend: Repeated harassment (synthetic).'],
        ['lifted', 'Appeal accepted (synthetic).'],
        ['restricted', 'ban: Synthetic ban.'],
      ],
    )

    // Never oneself, nor another moderator.
    const aboutModerator = await db.addPlayer()
    await reportPlayer(aboutModerator, other, 'spam', null)
    await assert.rejects(
      restrict(moderator, await reportId(aboutModerator, other), 'suspend', 'x', 1),
      /player_is_moderator/,
    )
    await reportPlayer(aboutModerator, moderator, 'spam', null)
    await assert.rejects(
      restrict(moderator, await reportId(aboutModerator, moderator), 'suspend', 'x', 1),
      /own_profile/,
    )
  })
})

test('a reported photo: kept for the report, described, never sent to the console', async () => {
  for (const name of ['truth_or_dare', 'view_once_photos']) await db.setSwitch(name)
  try {
    const one = await db.addMember()
    const two = await db.addMember()
    await db.closeRoom(one, await db.openRoom(one, two))
    const game = (
      await db.as<{ game_id: string }>(one, 'select * from invite_to_truth_or_dare($1, $2)', [
        two,
        null,
      ])
    )[0].game_id
    await db.as(two, 'select accept_truth_or_dare($1)', [game])
    for (const player of [one, two]) {
      await db.as(player, 'select * from set_truth_or_dare_level($1, 1)', [game])
      await db.as(
        player,
        `select set_truth_or_dare_photos($1, true, '2026-12-22-draft', 'pt-BR')`,
        [game],
      )
    }
    const others = ['truth', 'dare', 'surprise', 'special', 'partner_choice']
    await db.owner('update truth_or_dare_segments set is_active = false where id = any($1)', [
      others,
    ])
    try {
      await db.as(one, 'select * from spin_truth_or_dare($1, 1)', [game])
    } finally {
      await db.owner('update truth_or_dare_segments set is_active = true where id = any($1)', [
        others,
      ])
    }
    const picture = sampleJpeg().toString('base64')
    const [{ photo }] = await db.as<{ photo: string }>(
      one,
      'select send_truth_or_dare_photo($1, 1, $2) as photo',
      [game, picture],
    )
    await db.as(two, `select report_truth_or_dare_photo($1, 'inappropriate', null)`, [photo])
    const report = (
      await db.owner<{ report_id: string }>(
        'select report_id from view_once_photos where id = $1',
        [photo],
      )
    )[0].report_id

    const moderator = await addModerator()
    await withConsole(async () => {
      assert.equal(
        (await list(moderator)).find((each) => each.report_id === report)!.evidence,
        'photo',
      )
      const seen = await details(moderator, report)
      assert.equal(seen.context, 'photo')
      assert.equal(seen.photo!.photo_id, photo)
      assert.equal(seen.photo!.game, 'truth_or_dare')
      assert.equal(seen.photo!.picture_kept, true)
      assert.equal(typeof seen.photo!.byte_size, 'number')
      // No picture in what the console gets, in any form.
      const everything = JSON.stringify(seen)
      assert.ok(!everything.includes(picture.slice(0, 40)))
      assert.ok(!('image' in seen.photo!))
    })
    // Still kept while the report is open.
    assert.equal(
      (await db.owner('select 1 from private.view_once_photo_images where photo_id = $1', [photo]))
        .length,
      1,
    )
  } finally {
    for (const name of ['truth_or_dare', 'view_once_photos']) await db.setSwitch(name, false)
  }
})

test('nothing is deleted, and reports are kept as long as before, with their history', async () => {
  const moderator = await addModerator()
  const old = await newReport('spam')
  const recent = await newReport('spam')
  await withConsole(async () => {
    for (const { report } of [old, recent]) {
      await details(moderator, report)
      await setStatus(moderator, report, 'reviewing')
      await setStatus(moderator, report, 'dismissed', 'Synthetic: closed.')
    }
  })
  const before = await reportCount()
  // No function of the console can remove a report or its history; players can't write to it.
  const player = await db.addPlayer()
  await assert.rejects(db.as(player, 'delete from private.moderation_audit'), /permission denied/)
  await assert.rejects(db.as(player, 'delete from player_reports'), /permission denied/)
  assert.equal(await reportCount(), before)

  // The nightly clean-up, as before: a report closed more than two years ago goes, with its
  // history; one closed today stays.
  await db.owner(
    `update player_reports set reviewed_at = now() - interval '2 years 1 day' where id = $1`,
    [old.report],
  )
  await db.owner('select private.delete_old_records()')
  const left = await db.owner<{ id: string }>('select id from player_reports where id = any($1)', [
    [old.report, recent.report],
  ])
  assert.deepEqual(
    left.map((row) => row.id),
    [recent.report],
  )
  assert.deepEqual(
    await db.owner('select 1 from private.moderation_audit where report_id = $1', [old.report]),
    [],
  )
  assert.equal(
    (await db.owner('select 1 from private.moderation_audit where report_id = $1', [recent.report]))
      .length,
    3,
  )
})

test('deleting a moderator’s account keeps the history, without them', async () => {
  const moderator = await addModerator()
  const { report } = await newReport()
  await withConsole(() => addNote(moderator, report, 'Synthetic note.'))
  // Deleting an account needs a recent login, as in the app.
  const recently = {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - 10 }] },
  }
  await db.as(moderator, 'select delete_account()', [], recently)
  assert.deepEqual(
    await db.owner('select * from private.moderators where user_id = $1', [moderator]),
    [],
  )
  assert.deepEqual(
    await db.owner(
      'select moderator_id, what, note from private.moderation_audit where report_id = $1',
      [report],
    ),
    [{ moderator_id: null, what: 'note', note: 'Synthetic note.' }],
  )
})
