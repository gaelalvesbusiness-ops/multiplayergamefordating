/**
 * The predefined messages and gestures players can send each other. The same list is in the
 * database (supabase/migrations/20261215120000_add_message_catalog.sql), which refuses anything
 * else; tests/messageCatalog.test.ts checks the two match.
 *
 * Only ids are sent and stored, such as "greetings.hello". Each player reads them in their own
 * language: the texts are under `messages` in src/i18n/locales. Ids never change and are never
 * reused: a message that is no longer offered is switched off in the database, and stays here so
 * the histories that have it still read.
 */

/** Conversation messages, by category, in the order they're offered. */
export const CONVERSATION_MESSAGES = {
  greetings: ['hello', 'hi_there', 'good_morning', 'good_afternoon', 'good_evening'],
  introductions: [
    'nice_to_meet_you',
    'new_here',
    'love_games',
    'love_music',
    'love_travel',
    'love_movies',
    'love_sports',
  ],
  general: [
    'how_are_you',
    'how_is_your_day',
    'what_games',
    'what_music',
    'favorite_food',
    'weekend_plans',
    'for_fun',
    'dream_trip',
  ],
  games: ['want_to_play', 'play_cards', 'ready_when_you_are', 'one_more_round'],
  reactions: ['that_was_fun', 'haha', 'wow', 'thats_great', 'interesting', 'me_too', 'good_game'],
  responses: [
    'doing_well',
    'thank_you',
    'yes',
    'no_thanks',
    'maybe_later',
    'sounds_good',
    'you_too',
    'not_sure',
  ],
  endings: ['see_you_soon', 'talk_later', 'nice_day', 'good_night', 'bye', 'have_to_go'],
} as const

/**
 * The flirting gestures of the social interaction, in the order they're offered
 * (supabase/migrations/20261222120000_replace_gestures_with_flirting.sql).
 */
export const GESTURES = [
  'glances',
  'wink',
  'kiss',
  'teasing_smile',
  'compliment',
  'interest',
  'hint',
  'dare',
  'curiosity',
  'surprise',
] as const

/**
 * The order the flirting screen offers the flirts in: the client's list of 24 December 2026, with
 * the one flirt it didn't name last. The database's order (GESTURES) stays as it is.
 */
export const FLIRT_PANEL_ORDER = [
  'wink',
  'kiss',
  'glances',
  'teasing_smile',
  'compliment',
  'interest',
  'hint',
  'surprise',
  'dare',
  'curiosity',
] as const satisfies readonly Flirt[]

/**
 * The friendly gestures flirting replaced. They can't be sent any more, but histories may have
 * them; in the database they come first.
 */
export const RETIRED_GESTURES = [
  'wave',
  'fist_bump',
  'thumbs_up',
  'smile',
  'laugh',
  'celebrate',
  'good_luck',
  'cheer',
] as const

export type MessageCategory = keyof typeof CONVERSATION_MESSAGES
/** A flirting gesture that can be sent. */
export type Flirt = (typeof GESTURES)[number]
/** Any gesture a history can have: the offered ones and the retired ones. */
export type Gesture = Flirt | (typeof RETIRED_GESTURES)[number]

type ConversationMessageId = {
  [Category in MessageCategory]: `${Category}.${(typeof CONVERSATION_MESSAGES)[Category][number]}`
}[MessageCategory]

export type GestureId = `gestures.${Gesture}`

/**
 * Messages only for themed experiences in the 18+ area, by category, in the order they're
 * offered (supabase/migrations/20261217120000_add_themed_experiences.sql). Each theme offers some
 * of these categories, and some of the conversation's; 'boundaries' is in every theme. Nothing
 * here is explicit.
 */
export const THEMED_MESSAGES = {
  atmosphere: [
    'cozy_here',
    'love_this_music',
    'cheers',
    'lovely_evening',
    'great_spot',
    'feel_relaxed',
  ],
  questions: [
    'best_memory',
    'ideal_weekend',
    'hidden_talent',
    'favorite_place',
    'dream_job',
    'makes_you_laugh',
    'recommend_series',
  ],
  couples: [
    'perfect_date',
    'first_impression',
    'hobby_together',
    'travel_together',
    'little_things',
    'show_you_care',
  ],
  compliments: [
    'fun_to_talk',
    'great_taste',
    'good_energy',
    'nice_style',
    'made_me_smile',
    'great_company',
  ],
  challenges: [
    'you_are_on',
    'best_of_three',
    'good_move',
    'rematch',
    'well_played',
    'my_turn_to_win',
  ],
  boundaries: [
    'slow_down',
    'not_comfortable',
    'change_topic',
    'need_a_break',
    'all_good',
    'thanks_for_respect',
  ],
} as const

export type ThemedCategory = keyof typeof THEMED_MESSAGES

type ThemedMessageId = {
  [Category in ThemedCategory]: `${Category}.${(typeof THEMED_MESSAGES)[Category][number]}`
}[ThemedCategory]

/** Any message or gesture's id, themed ones included. */
export type PredefinedMessageId = ConversationMessageId | GestureId | ThemedMessageId

export const THEMED_CATEGORIES = Object.keys(THEMED_MESSAGES) as ThemedCategory[]

/** Every themed id, in the database's order: by category, then as offered. */
export const THEMED_MESSAGE_IDS: ThemedMessageId[] = THEMED_CATEGORIES.flatMap((category) =>
  THEMED_MESSAGES[category].map((name) => `${category}.${name}` as ThemedMessageId),
)

/** Any category a themed experience can offer: the conversation's, the themed ones, flirting. */
export type ExperienceCategory = MessageCategory | ThemedCategory | 'gestures'

/** Whether this app knows the category, which a newer database might add to a theme. */
export function isExperienceCategory(category: string): category is ExperienceCategory {
  return (
    category === 'gestures' ||
    (MESSAGE_CATEGORIES as string[]).includes(category) ||
    (THEMED_CATEGORIES as string[]).includes(category)
  )
}

/** A category's messages, for any category a themed experience can offer. */
export function experienceMessagesIn(category: ExperienceCategory): PredefinedMessageId[] {
  if (category === 'gestures') return GESTURES.map((gesture) => `gestures.${gesture}` as const)
  if (category in THEMED_MESSAGES) {
    const themed = category as ThemedCategory
    return THEMED_MESSAGES[themed].map((name) => `${themed}.${name}` as ThemedMessageId)
  }
  return messagesIn(category as MessageCategory)
}

/** The interactions that have messages. */
export type TalkKind = 'conversation' | 'social'

export const MESSAGE_CATEGORIES = Object.keys(CONVERSATION_MESSAGES) as MessageCategory[]

/**
 * Every id, in the database's order: conversation messages by category, then gestures, the
 * retired ones first.
 */
export const MESSAGE_IDS: PredefinedMessageId[] = [
  ...MESSAGE_CATEGORIES.flatMap((category) =>
    CONVERSATION_MESSAGES[category].map((name) => `${category}.${name}` as ConversationMessageId),
  ),
  ...RETIRED_GESTURES.map((gesture) => `gestures.${gesture}` as const),
  ...GESTURES.map((gesture) => `gestures.${gesture}` as const),
]

/** The ids that can no longer be sent. */
export const RETIRED_MESSAGE_IDS: PredefinedMessageId[] = RETIRED_GESTURES.map(
  (gesture) => `gestures.${gesture}` as const,
)

const RETIRED = new Set<string>(RETIRED_MESSAGE_IDS)

/** Every id this app knows: conversation messages, gestures and themed messages. */
export const ALL_MESSAGE_IDS: PredefinedMessageId[] = [...MESSAGE_IDS, ...THEMED_MESSAGE_IDS]

const KNOWN = new Set<string>(ALL_MESSAGE_IDS)

/** Whether this app knows the id. A newer app may send one this version doesn't have yet. */
export function isMessageId(id: unknown): id is PredefinedMessageId {
  return typeof id === 'string' && KNOWN.has(id)
}

/** The ids that can be sent in an interaction of this kind. */
export function idsFor(kind: TalkKind): PredefinedMessageId[] {
  return MESSAGE_IDS.filter(
    (id) => !RETIRED.has(id) && id.startsWith('gestures.') === (kind === 'social'),
  )
}

/** A category's messages. */
export function messagesIn(category: MessageCategory): ConversationMessageId[] {
  return CONVERSATION_MESSAGES[category].map(
    (name) => `${category}.${name}` as ConversationMessageId,
  )
}

export function isGestureId(id: PredefinedMessageId): id is GestureId {
  return id.startsWith('gestures.')
}

export function gestureOf(id: GestureId): Gesture {
  return id.slice('gestures.'.length) as Gesture
}

/**
 * Good answers to a message, offered first when it's the last thing the other player sent. Any
 * message can follow any other: these only save looking.
 */
const REPLIES: Partial<Record<PredefinedMessageId, ConversationMessageId[]>> = {
  'greetings.hello': [
    'greetings.hi_there',
    'general.how_are_you',
    'introductions.nice_to_meet_you',
  ],
  'greetings.hi_there': [
    'greetings.hello',
    'general.how_are_you',
    'introductions.nice_to_meet_you',
  ],
  'greetings.good_morning': ['greetings.good_morning', 'general.how_is_your_day'],
  'greetings.good_afternoon': ['greetings.good_afternoon', 'general.how_is_your_day'],
  'greetings.good_evening': ['greetings.good_evening', 'general.how_is_your_day'],
  'introductions.nice_to_meet_you': ['responses.you_too', 'general.how_are_you'],
  'introductions.new_here': ['reactions.thats_great', 'introductions.nice_to_meet_you'],
  'introductions.love_games': ['reactions.me_too', 'general.what_games', 'games.want_to_play'],
  'introductions.love_music': ['reactions.me_too', 'general.what_music'],
  'introductions.love_travel': ['reactions.me_too', 'general.dream_trip'],
  'introductions.love_movies': ['reactions.me_too', 'reactions.interesting'],
  'introductions.love_sports': ['reactions.me_too', 'reactions.interesting'],
  'general.how_are_you': ['responses.doing_well', 'general.how_is_your_day'],
  'general.how_is_your_day': ['responses.doing_well', 'reactions.thats_great'],
  'general.what_games': ['introductions.love_games', 'games.play_cards'],
  'general.what_music': ['introductions.love_music', 'responses.not_sure'],
  'general.favorite_food': ['reactions.interesting', 'responses.not_sure'],
  'general.weekend_plans': ['responses.not_sure', 'games.want_to_play'],
  'general.for_fun': [
    'introductions.love_games',
    'introductions.love_music',
    'introductions.love_sports',
  ],
  'general.dream_trip': ['introductions.love_travel', 'responses.not_sure'],
  'games.want_to_play': ['responses.yes', 'responses.maybe_later', 'responses.no_thanks'],
  'games.play_cards': ['responses.yes', 'responses.maybe_later', 'responses.no_thanks'],
  'games.ready_when_you_are': ['responses.sounds_good', 'responses.maybe_later'],
  'games.one_more_round': ['responses.yes', 'responses.maybe_later'],
  'reactions.that_was_fun': ['reactions.me_too', 'games.one_more_round', 'responses.thank_you'],
  'reactions.haha': ['reactions.haha'],
  'reactions.wow': ['reactions.thats_great'],
  'reactions.thats_great': ['responses.thank_you'],
  'reactions.good_game': ['reactions.that_was_fun', 'games.one_more_round'],
  'responses.doing_well': ['reactions.thats_great', 'general.what_games'],
  'responses.thank_you': ['responses.you_too'],
  'responses.maybe_later': ['responses.sounds_good', 'endings.talk_later'],
  'endings.see_you_soon': ['endings.see_you_soon', 'endings.bye'],
  'endings.talk_later': ['endings.see_you_soon', 'endings.bye'],
  'endings.nice_day': ['responses.you_too', 'responses.thank_you'],
  'endings.good_night': ['endings.good_night', 'endings.see_you_soon'],
  'endings.bye': ['endings.bye', 'endings.see_you_soon'],
  'endings.have_to_go': ['endings.talk_later', 'endings.bye'],
}

/** Offered when there's nothing more particular to say. */
const OPENERS: ConversationMessageId[] = [
  'greetings.hello',
  'general.how_are_you',
  'games.want_to_play',
]
const FOLLOW_UPS: ConversationMessageId[] = [
  'reactions.thats_great',
  'responses.thank_you',
  'general.how_is_your_day',
  'games.want_to_play',
]

/**
 * Up to three quick replies to the other player's last message, or openers if there's none.
 * Messages this player has already sent since then aren't offered again.
 */
export function quickReplies(
  lastFromThem: PredefinedMessageId | null,
  sentSince: readonly PredefinedMessageId[] = [],
): ConversationMessageId[] {
  const candidates = lastFromThem
    ? [...(REPLIES[lastFromThem] ?? []), ...FOLLOW_UPS]
    : [...OPENERS, ...FOLLOW_UPS]
  return [...new Set(candidates)].filter((id) => !sentSince.includes(id)).slice(0, 3)
}
