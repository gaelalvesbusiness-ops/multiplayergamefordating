import type { PostgrestError } from '@supabase/supabase-js'
import type { Language } from '@/i18n/languages'
import { translate } from '@/i18n/translate'
import {
  isExperienceCategory,
  isMessageId,
  type ExperienceCategory,
  type PredefinedMessageId,
} from '@/lib/messageCatalog'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'
import type { InteractionStatus, TalkMessage } from './interactions'

/*
 * The 18+ area: themed experiences between two matched players who can both enter it. The
 * database decides everything here, whatever this app shows: whether the area is switched on,
 * whether the player's age check counts for it, whether they've agreed to its guidelines, and
 * whether both players have agreed to each experience. See docs/milestone-2/step-6.
 */

/**
 * The area's guidelines, and the notice a player agrees to for each experience, that this version
 * of the app shows. The database refuses an agreement to any other version, so when they change
 * there, the player is asked to read the new ones in a newer app. Drafts until they're reviewed.
 */
export const GUIDELINES_VERSION = '2026-12-15-draft'
export const CONSENT_VERSION = '2026-12-15-draft'

/**
 * Where the player stands with the area:
 *
 * - `profile_incomplete`: no username or avatar yet.
 * - `unavailable`: the area, or discovery, is switched off.
 * - `restricted`: the account is suspended or banned.
 * - `verification_needed`: no age check that counts for the area. Only a trusted provider can
 *   record one; nothing a player says or types can.
 * - `agreement_needed`: hasn't agreed to the current guidelines.
 * - `ready`: can enter.
 */
export type AreaStatus =
  | 'profile_incomplete'
  | 'unavailable'
  | 'restricted'
  | 'verification_needed'
  | 'agreement_needed'
  | 'ready'

const AREA_STATUSES: AreaStatus[] = [
  'profile_incomplete',
  'unavailable',
  'restricted',
  'verification_needed',
  'agreement_needed',
  'ready',
]

/** The player's agreement to the guidelines: given, never given, outdated, or withdrawn. */
export type AgreementState = 'given' | 'needed' | 'renew' | 'withdrawn'

const AGREEMENT_STATES: AgreementState[] = ['given', 'needed', 'renew', 'withdrawn']

export interface AreaInfo {
  status: AreaStatus
  /** When the player's age check stops counting for the area. Null if it doesn't count now. */
  verifiedUntil: string | null
  /** Whether it never stops counting by itself, only if it's undone. */
  verifiedForever: boolean
  /** The versions the database has now. */
  guidelinesVersion: string
  consentVersion: string
  agreement: AgreementState
  /** The player's own choices, seen only by them. */
  openToInvitations: boolean
  themes: string[]
}

/** What an experience offers, besides the messages from its categories. */
export type ExperienceActivity = 'conversation' | 'gestures' | 'cards' | 'tic_tac_toe'

const ACTIVITIES: ExperienceActivity[] = ['conversation', 'gestures', 'cards', 'tic_tac_toe']

/** A theme's name and description, in one language. */
export interface ThemeLabel {
  name: string
  description: string
}

export interface ExperienceTheme {
  id: string
  /** Switched off themes are only shown for experiences that had them. */
  isActive: boolean
  /** How it looks. Unknown ones look like the default. */
  style: string
  labels: Partial<Record<Language, ThemeLabel>>
  activities: ExperienceActivity[]
  /** The message categories it offers, in order. Ones this app doesn't know are left out. */
  categories: ExperienceCategory[]
}

/** An experience: a request, and what it became. Only ever the player's own. */
export interface Experience {
  id: string
  matchId: string
  themeId: string
  status: InteractionStatus
  isMine: boolean
  createdAt: string
  expiresAt: string
  acceptedAt: string | null
  closedAt: string | null
  closedByMe: boolean
  /**
   * Whether the other player closed it. False when the database did, as when either player stopped
   * being able to be in the area. Null from a database without Step 7, which doesn't say.
   */
  closedByPartner: boolean | null
  unreadCount: number
  lastMessageAt: string | null
}

const STATUSES: InteractionStatus[] = [
  'pending',
  'accepted',
  'declined',
  'cancelled',
  'expired',
  'ended',
]

export async function getAreaInfo(): Promise<Result<AreaInfo>> {
  const { data, error, status } = await getSupabase().rpc('get_area_status').maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  if (!data) return unknown()
  const verifiedForever = String(data.verified_until) === 'infinity'
  return {
    data: {
      status: AREA_STATUSES.find((known) => known === data.status) ?? 'unavailable',
      verifiedUntil: verifiedForever ? null : (data.verified_until ?? null),
      verifiedForever,
      guidelinesVersion: data.guidelines_version,
      consentVersion: data.consent_version,
      agreement: AGREEMENT_STATES.find((known) => known === data.agreement) ?? 'needed',
      openToInvitations: data.open_to_invitations,
      themes: data.themes,
    },
    failure: null,
  }
}

/** Agrees to the guidelines this app shows, in the language they were shown in. */
export async function giveAreaAgreement(language: Language): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('give_area_agreement', {
    guidelines_version: GUIDELINES_VERSION,
    language,
  })
  return error && describe(error, status)
}

/**
 * Leaves the area: the agreement is withdrawn, every experience the player is in ends, requests
 * are withdrawn or declined, and their preferences are forgotten. Always allowed.
 */
export async function leaveArea(): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('withdraw_area_agreement')
  return error && describe(error, status)
}

export async function getThemes(): Promise<Result<ExperienceTheme[]>> {
  const { data, error, status } = await getSupabase().rpc('get_experience_themes')
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.map((row) => ({
      id: row.theme_id,
      isActive: row.is_active,
      style: row.style,
      labels: toLabels(row.labels),
      activities: row.activities.flatMap((activity) =>
        ACTIVITIES.filter((known) => known === activity),
      ),
      categories: row.message_categories.filter(isExperienceCategory),
    })),
    failure: null,
  }
}

/** Whether the player can be invited, and to which themes. Only they see this. */
export async function setPreferences(
  openToInvitations: boolean,
  themes: string[],
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('set_experience_preferences', {
    open_to_invitations: openToInvitations,
    themes,
  })
  return error && describe(error, status)
}

/** The themes the player can invite a match to. Empty whatever the reason. */
export async function getOptions(matchId: string): Promise<Result<string[]>> {
  const { data, error, status } = await getSupabase().rpc('get_experience_options', {
    match_id: matchId,
  })
  if (error) return { data: null, failure: describe(error, status) }
  return { data: data.map((row) => row.theme_id), failure: null }
}

export interface ExperienceOutcome {
  id: string
  status: InteractionStatus
  themeId: string
  isMine: boolean
}

/**
 * Invites a match to an experience, agreeing to it under the consent notice this app shows. If
 * they'd invited the player to the same theme, it starts. With another one open, returns that.
 */
export async function requestExperience(
  matchId: string,
  themeId: string,
  language: Language,
): Promise<Result<ExperienceOutcome>> {
  const { data, error, status } = await getSupabase()
    .rpc('request_experience', {
      match_id: matchId,
      theme: themeId,
      consent_version: CONSENT_VERSION,
      language,
    })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  if (!data) return unknown()
  return {
    data: {
      id: data.interaction_id,
      status: toStatus(data.status),
      themeId: data.theme_id,
      isMine: data.is_mine,
    },
    failure: null,
  }
}

/** Accepts an invitation, agreeing to it under the consent notice this app shows. */
export async function acceptExperience(
  id: string,
  language: Language,
): Promise<Result<InteractionStatus>> {
  const { data, error, status } = await getSupabase()
    .rpc('accept_experience', {
      interaction_id: id,
      consent_version: CONSENT_VERSION,
      language,
    })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  return data ? { data: toStatus(data.status), failure: null } : unknown()
}

/**
 * Withdraws the player's consent: a request of theirs is withdrawn, one to them declined, and an
 * experience that has started ends for both, straight away. Always allowed. No reason is given.
 */
export async function withdrawConsent(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('withdraw_experience_consent', {
    interaction_id: id,
  })
  return error && describe(error, status)
}

export async function getExperiences(): Promise<Result<Experience[]>> {
  const { data, error, status } = await getSupabase().rpc('get_my_experiences')
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.flatMap((row) => {
      const state = STATUSES.find((known) => known === row.status)
      if (!state) return []
      return [
        {
          id: row.interaction_id,
          matchId: row.match_id,
          themeId: row.theme_id,
          status: state,
          isMine: row.is_mine,
          createdAt: row.created_at,
          expiresAt: row.expires_at,
          acceptedAt: row.accepted_at ?? null,
          closedAt: row.closed_at ?? null,
          closedByMe: row.closed_by_me,
          // A database without Step 7 leaves it out.
          closedByPartner: row.closed_by_partner ?? null,
          unreadCount: row.unread_count,
          lastMessageAt: row.last_message_at ?? null,
        },
      ]
    }),
    failure: null,
  }
}

/** Sends a message from the theme's categories. See sendMessage in interactions.ts. */
export async function sendExperienceMessage(
  id: string,
  messageId: PredefinedMessageId,
  clientId: string,
): Promise<Result<{ id: string; createdAt: string }>> {
  const { data, error, status } = await getSupabase()
    .rpc('send_experience_message', {
      interaction_id: id,
      message_id: messageId,
      client_id: clientId,
    })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  return data ? { data: { id: data.id, createdAt: data.created_at }, failure: null } : unknown()
}

/** The most messages in a page. The database allows 50. */
export const EXPERIENCE_PAGE_SIZE = 30

/** An experience's messages, oldest first: the newest page, or before or after one. */
export async function getExperienceMessages(
  id: string,
  { before, after }: { before?: string; after?: string } = {},
): Promise<Result<TalkMessage[]>> {
  const { data, error, status } = await getSupabase().rpc('get_experience_messages', {
    interaction_id: id,
    page_size: EXPERIENCE_PAGE_SIZE,
    ...(before ? { before_id: before } : {}),
    ...(after ? { after_id: after } : {}),
  })
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.map((row) => ({
      id: row.id,
      interactionId: id,
      isMine: row.is_mine,
      messageId: isMessageId(row.message_id) ? row.message_id : null,
      createdAt: row.created_at,
    })),
    failure: null,
  }
}

export async function markExperienceRead(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('mark_experience_read', {
    interaction_id: id,
  })
  return error && describe(error, status)
}

/** Whether an experience is waiting for an answer or going on. */
export function isOpenExperience(experience: Pick<Experience, 'status'>): boolean {
  return experience.status === 'pending' || experience.status === 'accepted'
}

/**
 * A theme's name and description in the player's language, or another if it has none. The shop's
 * items have their labels in the same form (shop.ts).
 */
export function themeLabel(
  theme: Pick<ExperienceTheme, 'id' | 'labels'>,
  language: Language,
): ThemeLabel {
  return (
    theme.labels[language] ??
    theme.labels.en ??
    theme.labels['pt-BR'] ??
    theme.labels.es ?? { name: theme.id, description: '' }
  )
}

export function toLabels(labels: unknown): Partial<Record<Language, ThemeLabel>> {
  const found: Partial<Record<Language, ThemeLabel>> = {}
  if (!labels || typeof labels !== 'object') return found
  for (const language of ['pt-BR', 'en', 'es'] as const) {
    const label: unknown = (labels as Record<string, unknown>)[language]
    if (!label || typeof label !== 'object') continue
    const { name, description } = label as Record<string, unknown>
    if (typeof name === 'string' && typeof description === 'string') {
      found[language] = { name, description }
    }
  }
  return found
}

function toStatus(status: string): InteractionStatus {
  return STATUSES.find((known) => known === status) ?? 'pending'
}

function unknown(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}

/** Until the database has the area, it isn't available. */
function describe(error: PostgrestError, status: number): Failure {
  if (isMissingFromDatabase(error)) {
    return { code: 'area_unavailable', message: translate('failures.codes.area_unavailable') }
  }
  return toFailure(error, status)
}
