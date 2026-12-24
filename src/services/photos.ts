// Not the content's index: that would bring every prompt into the app's first download.
import { isSegment, type Segment } from '@/content/truthOrDare/segments'
import { translate } from '@/i18n/translate'
import type { Language } from '@/i18n/languages'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * Foto de visualização única: on Verdade ou Desafio's wheel, the player whose turn it is sends a
 * photo the other can see once. The database decides everything: who may send and open, and
 * that a photo opens once (supabase/migrations/20261227120000_add_view_once_photos.sql). Only
 * the app's screens for it are here; the Android and iOS apps are built without them
 * (src/lib/nativeBuild.ts).
 */

/**
 * waiting: sent, not yet opened. opened: opened, once. declined: the other player didn't want to
 * open it. expired: nobody opened it in time. removed: taken back, or no longer allowed.
 */
export type PhotoStatus = 'waiting' | 'opened' | 'declined' | 'expired' | 'removed'

const STATUSES: PhotoStatus[] = ['waiting', 'opened', 'declined', 'expired', 'removed']
const toStatus = (value: string): PhotoStatus =>
  STATUSES.includes(value as PhotoStatus) ? (value as PhotoStatus) : 'removed'

/** The version of the notice the screens show (src/i18n/locales/pt-BR/photos.ts). */
export const PHOTO_NOTICE_VERSION = '2026-12-22-draft'

/** Whether photos could be offered in a game, and who has agreed. */
export interface PhotoConsent {
  /** The switch is on and the game is being set up or played. Otherwise nothing is offered. */
  available: boolean
  /** Whether this player is a verified adult: photos need both to be. */
  ageChecked: boolean
  meAgreed: boolean
  partnerAgreed: boolean
  /** The version of the notice the database expects. */
  noticeVersion: string
}

/** A photo in a game. Never the picture: openPhoto() gives it, once. */
export interface GamePhoto {
  id: string
  turnNumber: number
  sentByMe: boolean
  promptId: string | null
  /** Cartas da Sedução: the card it was for. */
  cardId?: string | null
  status: PhotoStatus
  width: number
  height: number
  createdAt: string
  /** Until when it can be opened. */
  expiresAt: string
  openedAt: string | null
  closedAt: string | null
  /** For the player it was sent to: whether they reported it. */
  reportedByMe: boolean
}

export interface OpenedPhoto {
  status: PhotoStatus
  /** A data: URL, the first time only. Null when it was already opened, or is gone. */
  image: string | null
  width: number
  height: number
}

/** Null when the database doesn't have photos yet (before add_view_once_photos.sql). */
export async function getPhotoConsent(gameId: string): Promise<Result<PhotoConsent | null>> {
  const { data, error, status } = await getSupabase()
    .rpc('get_truth_or_dare_photo_consent', { game_id: gameId })
    .maybeSingle()
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return { data: null, failure: null }
  return {
    data: {
      available: data.available,
      ageChecked: data.age_checked,
      meAgreed: data.my_agreed,
      partnerAgreed: data.partner_agreed,
      noticeVersion: data.notice_version,
    },
    failure: null,
  }
}

/**
 * Agrees, for this game, to send and receive view-once photos, having read the notice in
 * `language`; or withdraws it, which always works and removes the game's waiting photos. Returns
 * the wheel.
 */
export async function setPhotoConsent(
  gameId: string,
  agree: boolean,
  language: Language,
): Promise<Result<Segment[]>> {
  const { data, error, status } = await getSupabase().rpc('set_truth_or_dare_photos', {
    game_id: gameId,
    agree,
    ...(agree ? { notice_version: PHOTO_NOTICE_VERSION, language } : {}),
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: (data ?? []).filter(isSegment), failure: null }
}

/** The game's photos, by turn. Null when the database doesn't have photos yet. */
export async function getGamePhotos(gameId: string): Promise<Result<GamePhoto[] | null>> {
  const { data, error, status } = await getSupabase().rpc('get_truth_or_dare_photos', {
    game_id: gameId,
  })
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.photo_id,
      turnNumber: row.turn_number,
      sentByMe: row.sent_by_me,
      promptId: row.prompt_id ?? null,
      status: toStatus(row.status),
      width: row.width,
      height: row.height,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      openedAt: row.opened_at ?? null,
      closedAt: row.closed_at ?? null,
      reportedByMe: row.reported_by_me,
    })),
    failure: null,
  }
}

/** Sends the photo for a photo turn of this player's, which ends the turn. Returns its id. */
export async function sendPhoto(
  gameId: string,
  turnNumber: number,
  base64: string,
): Promise<Result<string>> {
  const { data, error, status } = await getSupabase().rpc('send_truth_or_dare_photo', {
    game_id: gameId,
    turn_number: turnNumber,
    image: base64,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

/** Opens a photo sent to this player: the picture comes once, and never again. */
export async function openPhoto(photoId: string): Promise<Result<OpenedPhoto>> {
  const { data, error, status } = await getSupabase()
    .rpc('open_truth_or_dare_photo', { photo_id: photoId })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: {
      status: toStatus(data.status),
      image: data.image ? `data:image/jpeg;base64,${data.image}` : null,
      width: data.width,
      height: data.height,
    },
    failure: null,
  }
}

/** Declines a photo sent to this player, or takes back one they sent, while it's waiting. */
export async function closePhoto(photoId: string): Promise<Result<PhotoStatus>> {
  const { data, error, status } = await getSupabase().rpc('close_truth_or_dare_photo', {
    photo_id: photoId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data), failure: null }
}

/** Reports the player who sent a photo to this player. The sender isn't told. */
export async function reportPhoto(
  photoId: string,
  report: { reason: string; details: string },
): Promise<Failure | null> {
  const details = report.details.trim()
  const { error, status } = await getSupabase().rpc('report_truth_or_dare_photo', {
    photo_id: photoId,
    reason: report.reason,
    ...(details ? { details } : {}),
  })
  return error && toFailure(error, status)
}

function unknown(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}

// --- Cartas da Sedução ---------------------------------------------------------------------------
// The card game's photos work the same way, in their own functions
// (supabase/migrations/20261229130000_add_photos_to_card_game.sql): a photo some cards offer,
// sent by the player who does the card. It earns no points and never ends the turn. The game's
// photos and both agreements come with the game itself (getCardGame), so nothing here reads them.

/**
 * Agrees, for this card game, to send and receive view-once photos, having read the notice in
 * `language`; or withdraws it, which always works and removes the game's waiting photos. Returns
 * whether the two can share photos now.
 */
export async function setCardGamePhotos(
  sessionId: string,
  agree: boolean,
  language: Language,
): Promise<Result<boolean>> {
  const { data, error, status } = await getSupabase().rpc('set_card_game_photos', {
    session_id: sessionId,
    agree,
    ...(agree ? { notice_version: PHOTO_NOTICE_VERSION, language } : {}),
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: data === true, failure: null }
}

/** Sends the photo for the card on screen. The same turn again returns the same photo. */
export async function sendCardGamePhoto(
  sessionId: string,
  turnNumber: number,
  base64: string,
): Promise<Result<string>> {
  const { data, error, status } = await getSupabase().rpc('send_card_game_photo', {
    session_id: sessionId,
    turn_number: turnNumber,
    image: base64,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

export async function openCardGamePhoto(photoId: string): Promise<Result<OpenedPhoto>> {
  const { data, error, status } = await getSupabase()
    .rpc('open_card_game_photo', { photo_id: photoId })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: {
      status: toStatus(data.status),
      image: data.image ? `data:image/jpeg;base64,${data.image}` : null,
      width: data.width,
      height: data.height,
    },
    failure: null,
  }
}

export async function closeCardGamePhoto(photoId: string): Promise<Result<PhotoStatus>> {
  const { data, error, status } = await getSupabase().rpc('close_card_game_photo', {
    photo_id: photoId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data), failure: null }
}

export async function reportCardGamePhoto(
  photoId: string,
  report: { reason: string; details: string },
): Promise<Failure | null> {
  const details = report.details.trim()
  const { error, status } = await getSupabase().rpc('report_card_game_photo', {
    photo_id: photoId,
    reason: report.reason,
    ...(details ? { details } : {}),
  })
  return error && toFailure(error, status)
}

/** The functions a list of photos uses: Verdade ou Desafio's, or the card game's. */
export interface PhotoActions {
  open: (photoId: string) => Promise<Result<OpenedPhoto>>
  close: (photoId: string) => Promise<Result<PhotoStatus>>
  report: (photoId: string, report: { reason: string; details: string }) => Promise<Failure | null>
}

export const TRUTH_OR_DARE_PHOTO_ACTIONS: PhotoActions = {
  open: openPhoto,
  close: closePhoto,
  report: reportPhoto,
}

export const CARD_GAME_PHOTO_ACTIONS: PhotoActions = {
  open: openCardGamePhoto,
  close: closeCardGamePhoto,
  report: reportCardGamePhoto,
}
