import type { PostgrestError } from '@supabase/supabase-js'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase } from '@/services/failures'

/**
 * The moderators' console (supabase/migrations/20270101130000_add_moderation_console.sql), in the
 * development server only: router.tsx adds its page when import.meta.env.DEV, so no build has
 * it. The database decides who may use it: the switch `moderation_console` must be on and the
 * player in private.moderators, which only the project's owner fills in. See
 * docs/milestone-3/moderation-console.md.
 *
 * Its words are in Portuguese only, like the other development pages, for the client's
 * moderators. Nothing here is logged: a report's details stay on the screen.
 */

export const REPORT_STATUSES = ['open', 'reviewing', 'actioned', 'dismissed'] as const
export type ReportStatus = (typeof REPORT_STATUSES)[number]

export const REPORT_REASONS = [
  'underage',
  'harassment',
  'inappropriate',
  'fake_profile',
  'spam',
  'other_safety',
  'unwanted_interaction',
  'consent_violation',
] as const

export const REPORT_CONTEXTS = [
  'discovery',
  'match',
  'profile',
  'conversation',
  'experience',
  'photo',
  'response',
  'quiz_question',
] as const

export const STATUS_NAMES: Record<string, string> = {
  open: 'Aberta',
  reviewing: 'Em análise',
  actioned: 'Procedente',
  dismissed: 'Improcedente',
}

export const REASON_NAMES: Record<string, string> = {
  underage: 'Parece menor de 18',
  harassment: 'Assédio',
  inappropriate: 'Conteúdo impróprio',
  fake_profile: 'Perfil falso',
  spam: 'Spam',
  other_safety: 'Outra questão de segurança',
  unwanted_interaction: 'Interação indesejada',
  consent_violation: 'Desrespeito ao consentimento',
}

export const CONTEXT_NAMES: Record<string, string> = {
  discovery: 'Descobrir',
  match: 'Match',
  profile: 'Perfil',
  conversation: 'Conversa',
  experience: 'Experiência 18+',
  photo: 'Foto de visualização única',
  response: 'Resposta no jogo',
  quiz_question: 'Pergunta escrita (Minha curiosidade)',
}

/** The name of a status, reason, place or kind of evidence, or the code itself if it has none. */
export const nameOf = (names: Record<string, string>, value: string | null | undefined) =>
  value ? (names[value] ?? value) : '—'

export const EVIDENCE_NAMES: Record<string, string> = {
  photo: 'Foto',
  response: 'Resposta',
  question: 'Pergunta',
  interaction: 'Conversa',
}

const NOT_FOUND = 'Denúncia não encontrada (talvez já apagada pela limpeza programada).'

const MESSAGES: Record<string, string> = {
  not_logged_in: 'Entre na sua conta para usar o console.',
  moderation_unavailable:
    'O console está desligado neste projeto (interruptor moderation_console). Só o dono do projeto pode ligá-lo.',
  not_moderator:
    'Esta conta não está na lista de moderadores. Só o dono do projeto pode incluí-la.',
  account_restricted: 'Esta conta está suspensa ou banida e não pode moderar.',
  too_many_requests: 'Muitos pedidos em pouco tempo. Espere um minuto.',
  invalid_request: 'Pedido inválido. Confira os campos.',
  report_not_found: NOT_FOUND,
  report_unchanged: 'A denúncia já está nesse estado.',
  note_needed: 'Escreva uma nota.',
  newer_report_open:
    'Não dá para reabrir: a mesma pessoa tem uma denúncia mais nova, aberta, sobre o mesmo jogador.',
  player_not_found: 'O jogador denunciado apagou a conta.',
  own_profile: 'Você não pode agir sobre a sua própria conta.',
  player_is_moderator: 'O jogador é moderador. O dono do projeto precisa retirá-lo da lista antes.',
  restriction_not_found: 'Suspensão ou banimento não encontrado.',
  restriction_not_in_force: 'Esta suspensão ou banimento já não está em vigor.',
}

export type Outcome<T> = { data: T; problem: null } | { data: null; problem: string }

function problemOf(error: PostgrestError): string {
  if (isMissingFromDatabase(error)) {
    return 'Este servidor ainda não tem o console (migração 51, add_moderation_console).'
  }
  return MESSAGES[error.message] ?? 'Não funcionou. Tente de novo.'
}

export interface ListedReport {
  id: string
  reason: string
  context: string
  status: string
  createdAt: string
  reviewedAt: string | null
  reporterUsername: string | null
  reportedId: string | null
  reportedUsername: string | null
  hasDetails: boolean
  evidence: string | null
  openReportsAboutPlayer: number
  playerRestricted: boolean
}

export interface ReportFilters {
  status: string | null
  reason: string | null
  context: string | null
}

export const PAGE_SIZE = 25

export async function listReports(
  filters: ReportFilters,
  after: ListedReport | null,
): Promise<Outcome<ListedReport[]>> {
  const { data, error } = await getSupabase().rpc('moderation_list_reports', {
    status_filter: filters.status ?? undefined,
    reason_filter: filters.reason ?? undefined,
    context_filter: filters.context ?? undefined,
    before_created_at: after?.createdAt,
    before_id: after?.id,
    page_size: PAGE_SIZE,
  })
  if (error) return { data: null, problem: problemOf(error) }
  return {
    data: data.map((row) => ({
      id: row.report_id,
      reason: row.reason,
      context: row.context,
      status: row.status,
      createdAt: row.created_at,
      reviewedAt: row.reviewed_at,
      reporterUsername: row.reporter_username,
      reportedId: row.reported_id,
      reportedUsername: row.reported_username,
      hasDetails: row.has_details,
      evidence: row.evidence,
      openReportsAboutPlayer: row.open_reports_about_player,
      playerRestricted: row.player_restricted,
    })),
    problem: null,
  }
}

export interface Restriction {
  actionId: string
  action: string
  reason: string
  startsAt: string
  endsAt: string | null
  liftedAt: string | null
  inForce: boolean
}

export interface ReportDetails {
  id: string
  reason: string
  context: string
  status: string
  details: string | null
  createdAt: string
  reviewedAt: string | null
  moderatorNote: string | null
  reporterUsername: string | null
  reportedUsername: string | null
  interactionMessages: number | null
  photo: Record<string, unknown> | null
  response: Record<string, unknown> | null
  question: Record<string, unknown> | null
  reportsAboutPlayer: number | null
  restrictions: Restriction[]
}

const asObject = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null

function toRestrictions(value: unknown): Restriction[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((each) => {
    const row = asObject(each)
    if (!row || typeof row.action_id !== 'string') return []
    return [
      {
        actionId: row.action_id,
        action: String(row.action),
        reason: String(row.reason),
        startsAt: String(row.starts_at),
        endsAt: typeof row.ends_at === 'string' ? row.ends_at : null,
        liftedAt: typeof row.lifted_at === 'string' ? row.lifted_at : null,
        inForce: row.in_force === true,
      },
    ]
  })
}

/** Opening a report is recorded in its history. */
export async function getReport(id: string): Promise<Outcome<ReportDetails>> {
  const { data, error } = await getSupabase().rpc('moderation_get_report', { report_id: id })
  if (error) return { data: null, problem: problemOf(error) }
  const row = data[0]
  if (!row) return { data: null, problem: NOT_FOUND }
  return {
    data: {
      id,
      reason: row.reason,
      context: row.context,
      status: row.status,
      details: row.details,
      createdAt: row.created_at,
      reviewedAt: row.reviewed_at,
      moderatorNote: row.moderator_note,
      reporterUsername: row.reporter_username,
      reportedUsername: row.reported_username,
      interactionMessages: row.interaction_messages,
      photo: asObject(row.photo),
      response: asObject(row.response),
      question: asObject(row.question),
      reportsAboutPlayer: row.reports_about_player,
      restrictions: toRestrictions(row.restrictions),
    },
    problem: null,
  }
}

export interface HistoryEntry {
  createdAt: string
  moderatorUsername: string | null
  what: string
  fromStatus: string | null
  toStatus: string | null
  note: string | null
}

export async function getHistory(id: string): Promise<Outcome<HistoryEntry[]>> {
  const { data, error } = await getSupabase().rpc('moderation_get_report_history', {
    report_id: id,
  })
  if (error) return { data: null, problem: problemOf(error) }
  return {
    data: data.map((row) => ({
      createdAt: row.created_at,
      moderatorUsername: row.moderator_username,
      what: row.what,
      fromStatus: row.from_status,
      toStatus: row.to_status,
      note: row.note,
    })),
    problem: null,
  }
}

async function done(
  request: PromiseLike<{ error: PostgrestError | null }>,
): Promise<string | null> {
  const { error } = await request
  return error ? problemOf(error) : null
}

/** Returns a problem to show, or null when it worked. */
export const setReportStatus = (id: string, status: ReportStatus, note: string) =>
  done(
    getSupabase().rpc('moderation_set_report_status', {
      report_id: id,
      status,
      note: note.trim() || undefined,
    }),
  )

export const addReportNote = (id: string, note: string) =>
  done(getSupabase().rpc('moderation_add_report_note', { report_id: id, note }))

export const restrictPlayer = (
  id: string,
  action: 'suspend' | 'ban',
  reason: string,
  days: number | null,
) =>
  done(
    getSupabase().rpc('moderation_restrict_player', {
      report_id: id,
      action,
      reason,
      days: days ?? undefined,
    }),
  )

export const liftRestriction = (actionId: string, note: string) =>
  done(getSupabase().rpc('moderation_lift_restriction', { action_id: actionId, note }))
