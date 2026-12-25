import {
  ArrowLeft,
  Ban,
  CircleCheck,
  CircleDot,
  RefreshCw,
  Search,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/cn'
import {
  addReportNote,
  CONTEXT_NAMES,
  EVIDENCE_NAMES,
  getHistory,
  getReport,
  liftRestriction,
  listReports,
  nameOf,
  PAGE_SIZE,
  REASON_NAMES,
  REPORT_CONTEXTS,
  REPORT_REASONS,
  REPORT_STATUSES,
  restrictPlayer,
  setReportStatus,
  STATUS_NAMES,
  type HistoryEntry,
  type ListedReport,
  type ReportDetails,
  type ReportFilters,
  type ReportStatus,
} from './moderation'

/**
 * The moderators' console, in the development server only (router.tsx). It lists players'
 * reports, opens one with its evidence and history, and moves it on, with notes. The database
 * refuses everyone who isn't a moderator, and everyone while the switch is off.
 */
export function ModerationPage() {
  useDocumentTitle('Moderação')
  const [filters, setFilters] = useState<ReportFilters>({
    status: 'open',
    reason: null,
    context: null,
  })
  const [selected, setSelected] = useState<string | null>(null)
  const { state, more, reload } = useReports(filters)

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="grid gap-2">
        <p className="flex items-center gap-2 pt-4 text-sm font-semibold text-champagne">
          <ShieldAlert aria-hidden className="size-4" />
          Somente no servidor de desenvolvimento
        </p>
        <PageHeader
          title="Console de moderação"
          description="Denúncias de jogadores. Nada aqui apaga uma denúncia ou suas provas: elas seguem as regras de retenção de sempre. Fechar uma denúncia libera o que ela guardava para a limpeza programada, então registre a decisão antes de fechar."
        />
      </div>

      <Card className="grid gap-4 p-4 sm:grid-cols-4 sm:items-end">
        <Choice
          label="Estado"
          value={filters.status}
          options={REPORT_STATUSES.map((value) => [value, nameOf(STATUS_NAMES, value)])}
          onChange={(status) => setFilters({ ...filters, status })}
        />
        <Choice
          label="Motivo"
          value={filters.reason}
          options={REPORT_REASONS.map((value) => [value, nameOf(REASON_NAMES, value)])}
          onChange={(reason) => setFilters({ ...filters, reason })}
        />
        <Choice
          label="Onde"
          value={filters.context}
          options={REPORT_CONTEXTS.map((value) => [value, nameOf(CONTEXT_NAMES, value)])}
          onChange={(context) => setFilters({ ...filters, context })}
        />
        <Button variant="secondary" onClick={() => void reload()}>
          <RefreshCw aria-hidden className="size-4" />
          Atualizar
        </Button>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-label="Denúncias" className="grid content-start gap-3">
          {state.status === 'loading' && <p className="text-velvet-200">Carregando…</p>}
          {state.status === 'failed' && <Alert>{state.problem}</Alert>}
          {state.status === 'ready' && (
            <>
              <p className="text-sm font-semibold text-velvet-200">
                {state.reports.length === 0
                  ? 'Nenhuma denúncia com esses filtros.'
                  : `${state.reports.length} denúncia(s) mostrada(s)`}
              </p>
              <ul className="grid gap-2">
                {state.reports.map((report) => (
                  <li key={report.id}>
                    <ReportRow
                      report={report}
                      selected={report.id === selected}
                      onSelect={() => setSelected(report.id)}
                    />
                  </li>
                ))}
              </ul>
              {state.hasMore && (
                <Button variant="quiet" onClick={() => void more()}>
                  Carregar mais
                </Button>
              )}
            </>
          )}
        </section>

        <section aria-label="Denúncia escolhida">
          {selected ? (
            <ReportPanel key={selected} id={selected} onChanged={() => void reload()} />
          ) : (
            <Card className="p-6 text-ink-muted">Escolha uma denúncia na lista.</Card>
          )}
        </section>
      </div>
    </div>
  )
}

type ListState =
  | { status: 'loading' }
  | { status: 'failed'; problem: string }
  | { status: 'ready'; reports: ListedReport[]; hasMore: boolean }

function useReports(filters: ReportFilters) {
  const key = JSON.stringify(filters)
  const [loaded, setLoaded] = useState<{ key: string; state: ListState }>({
    key: '',
    state: { status: 'loading' },
  })
  const latest = useRef(0)

  const load = useCallback(
    async (after: ListedReport | null) => {
      const request = ++latest.current
      const { data, problem } = await listReports(filters, after)
      if (request !== latest.current) return
      setLoaded((current) => {
        if (problem !== null) return { key, state: { status: 'failed', problem } }
        const earlier =
          after && current.key === key && current.state.status === 'ready'
            ? current.state.reports
            : []
        return {
          key,
          state: {
            status: 'ready',
            reports: [...earlier, ...data],
            hasMore: data.length === PAGE_SIZE,
          },
        }
      })
    },
    [filters, key],
  )

  useEffect(() => {
    void load(null)
  }, [load])

  const state: ListState = loaded.key === key ? loaded.state : { status: 'loading' }
  const more = () =>
    state.status === 'ready' && state.reports.length > 0
      ? load(state.reports.at(-1) ?? null)
      : Promise.resolve()
  return { state, more, reload: () => load(null) }
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string | null
  options: [string, string][]
  onChange: (value: string | null) => void
}) {
  return (
    <label className="grid min-w-0 gap-1 text-sm font-semibold text-ink">
      {label}
      <select
        className="min-h-11 w-full min-w-0 rounded-xl bg-ivory-tint px-3 font-normal ring-1 ring-ivory-edge"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || null)}
      >
        <option value="">Todos</option>
        {options.map(([option, name]) => (
          <option key={option} value={option}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

const when = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'

const STATUS_LOOKS: Record<
  string,
  { tone: 'waiting' | 'good' | 'bad' | 'neutral'; icon: LucideIcon }
> = {
  open: { tone: 'waiting', icon: CircleDot },
  reviewing: { tone: 'neutral', icon: Search },
  actioned: { tone: 'bad', icon: Ban },
  dismissed: { tone: 'good', icon: CircleCheck },
}

function StatusBadge({ status }: { status: string }) {
  const look = STATUS_LOOKS[status] ?? { tone: 'neutral', icon: CircleDot }
  return (
    <Badge tone={look.tone} icon={look.icon}>
      {nameOf(STATUS_NAMES, status)}
    </Badge>
  )
}

function ReportRow({
  report,
  selected,
  onSelect,
}: {
  report: ListedReport
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'grid w-full gap-1 rounded-2xl bg-ivory p-4 text-left ring-1 transition',
        selected ? 'ring-2 ring-crimson' : 'ring-ivory-edge hover:ring-crimson/40',
      )}
    >
      <span className="flex flex-wrap items-center gap-2">
        <StatusBadge status={report.status} />
        <span className="font-semibold text-ink">{nameOf(REASON_NAMES, report.reason)}</span>
        {report.playerRestricted && (
          <Badge tone="bad" icon={Ban}>
            Jogador suspenso
          </Badge>
        )}
      </span>
      <span className="text-sm text-ink-muted">
        {report.reporterUsername ?? 'conta apagada'} → {report.reportedUsername ?? 'conta apagada'}{' '}
        · {nameOf(CONTEXT_NAMES, report.context)}
        {report.evidence ? ` · prova: ${nameOf(EVIDENCE_NAMES, report.evidence)}` : ''}
      </span>
      <span className="text-xs text-ink-muted">
        {when(report.createdAt)} · {report.openReportsAboutPlayer} aberta(s) sobre este jogador
      </span>
    </button>
  )
}

type PanelState =
  | { status: 'loading' }
  | { status: 'failed'; problem: string }
  | { status: 'ready'; report: ReportDetails; history: HistoryEntry[] }

function ReportPanel({ id, onChanged }: { id: string; onChanged: () => void }) {
  const [state, setState] = useState<PanelState>({ status: 'loading' })
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const latest = useRef(0)

  const load = useCallback(async () => {
    const request = ++latest.current
    // The history after the report: opening it is recorded, and the history should show that.
    const report = await getReport(id)
    const history = report.problem === null ? await getHistory(id) : null
    if (request !== latest.current) return
    setState((): PanelState => {
      if (report.problem !== null) return { status: 'failed', problem: report.problem }
      if (history?.problem !== null && history?.problem !== undefined) {
        return { status: 'failed', problem: history.problem }
      }
      return { status: 'ready', report: report.data, history: history?.data ?? [] }
    })
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  async function act(run: () => Promise<string | null>) {
    setBusy(true)
    setProblem(null)
    const failed = await run()
    setBusy(false)
    if (failed) {
      setProblem(failed)
      return false
    }
    await load()
    onChanged()
    return true
  }

  if (state.status === 'loading') return <Card className="p-6 text-ink-muted">Carregando…</Card>
  if (state.status === 'failed') return <Alert>{state.problem}</Alert>
  const { report, history } = state

  return (
    <Card className="grid gap-6 p-6">
      <div className="grid gap-2">
        <p className="flex flex-wrap items-center gap-2">
          <StatusBadge status={report.status} />
          <span className="font-display text-2xl text-ink">
            {nameOf(REASON_NAMES, report.reason)}
          </span>
        </p>
        <Facts
          rows={[
            ['Quem denunciou', report.reporterUsername ?? 'conta apagada'],
            ['Denunciado', report.reportedUsername ?? 'conta apagada'],
            ['Onde', nameOf(CONTEXT_NAMES, report.context)],
            ['Enviada em', when(report.createdAt)],
            ['Fechada em', when(report.reviewedAt)],
            ['Denúncias sobre o jogador', String(report.reportsAboutPlayer ?? '—')],
            ['Referência', report.id],
          ]}
        />
      </div>

      <Block title="O que a pessoa escreveu">
        <p className="whitespace-pre-wrap text-ink">{report.details ?? 'Nada escrito.'}</p>
      </Block>

      <Evidence report={report} />

      {report.moderatorNote && (
        <Block title="Nota da decisão">
          <p className="whitespace-pre-wrap text-ink">{report.moderatorNote}</p>
        </Block>
      )}

      {problem && <Alert>{problem}</Alert>}

      <StatusActions
        status={report.status}
        busy={busy}
        onSet={(status, note) => act(() => setReportStatus(report.id, status, note))}
        onNote={(note) => act(() => addReportNote(report.id, note))}
      />

      <Restrictions
        report={report}
        busy={busy}
        onRestrict={(action, reason, days) =>
          act(() => restrictPlayer(report.id, action, reason, days))
        }
        onLift={(actionId, note) => act(() => liftRestriction(actionId, note))}
      />

      <Block title="Histórico">
        {history.length === 0 ? (
          <p className="text-ink-muted">Nada ainda.</p>
        ) : (
          <ol className="grid gap-2 text-sm">
            {history.map((entry, index) => (
              <li key={index} className="rounded-xl bg-ivory-tint p-3">
                <span className="font-semibold text-ink">{describe(entry)}</span>
                <span className="block text-ink-muted">
                  {entry.moderatorUsername ?? 'conta apagada'} · {when(entry.createdAt)}
                </span>
                {entry.note && <span className="block whitespace-pre-wrap">{entry.note}</span>}
              </li>
            ))}
          </ol>
        )}
      </Block>
    </Card>
  )
}

function describe(entry: HistoryEntry): string {
  switch (entry.what) {
    case 'viewed':
      return 'Abriu a denúncia'
    case 'status':
      return `${nameOf(STATUS_NAMES, entry.fromStatus)} → ${nameOf(STATUS_NAMES, entry.toStatus)}`
    case 'note':
      return 'Nota'
    case 'restricted':
      return 'Restrição aplicada'
    case 'lifted':
      return 'Restrição retirada'
    default:
      return entry.what
  }
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-2">
      <h2 className="font-semibold text-ink">{title}</h2>
      {children}
    </section>
  )
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
      {rows.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-ink-muted">{name}</dt>
          <dd className="break-all text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const text = (value: unknown) =>
  (typeof value === 'string' && value !== '') || typeof value === 'number' ? String(value) : '—'

function Evidence({ report }: { report: ReportDetails }) {
  const { photo, response, question } = report
  if (!photo && !response && !question && report.interactionMessages === null) return null
  return (
    <Block title="Provas guardadas">
      {photo && (
        <Facts
          rows={[
            ['Foto', text(photo.photo_id)],
            ['Jogo', text(photo.game)],
            ['Estado', text(photo.status)],
            [
              'Tamanho',
              `${text(photo.width)} × ${text(photo.height)}, ${text(photo.byte_size)} bytes`,
            ],
            ['Enviada em', when(photo.sent_at as string | null)],
            ['Aberta em', when(photo.opened_at as string | null)],
            [
              'Imagem',
              photo.picture_kept === true
                ? 'Guardada enquanto a denúncia estiver aberta ou em análise. Não é mostrada aqui.'
                : 'Já apagada pela limpeza programada.',
            ],
          ]}
        />
      )}
      {response && (
        <Facts
          rows={[
            ['Resposta', text(response.body)],
            ['Escolha', text(response.choice)],
            ['Jogo', text(response.game)],
            ['Rodada', text(response.turn_number)],
            ['Enviada em', when(response.sent_at as string | null)],
            ['Retirada em', when(response.withdrawn_at as string | null)],
          ]}
        />
      )}
      {question && (
        <Facts
          rows={[
            ['Pergunta', text(question.body)],
            [
              'Opções',
              Array.isArray(question.options)
                ? question.options
                    .filter((option): option is string => typeof option === 'string')
                    .join(' · ')
                : '—',
            ],
            ['Escrita em', when(question.written_at as string | null)],
          ]}
        />
      )}
      {report.interactionMessages !== null && (
        <p className="text-sm text-ink">
          Conversa ligada à denúncia: {report.interactionMessages} mensagem(ns) da lista
          predefinida.
        </p>
      )}
    </Block>
  )
}

function NoteField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="grid gap-1 text-sm font-semibold text-ink">
      {label}
      <textarea
        className="min-h-20 rounded-xl bg-ivory-tint p-3 font-normal ring-1 ring-ivory-edge"
        maxLength={2000}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

function StatusActions({
  status,
  busy,
  onSet,
  onNote,
}: {
  status: string
  busy: boolean
  onSet: (status: ReportStatus, note: string) => Promise<boolean>
  onNote: (note: string) => Promise<boolean>
}) {
  const [note, setNote] = useState('')
  const closed = status === 'actioned' || status === 'dismissed'
  const run = async (action: Promise<boolean>) => {
    if (await action) setNote('')
  }
  return (
    <Block title="Decisão">
      <NoteField
        label="Nota (obrigatória para fechar como procedente ou improcedente)"
        value={note}
        onChange={setNote}
      />
      <div className="flex flex-wrap gap-2">
        {status === 'open' && (
          <Button
            size="sm"
            variant="secondary"
            loading={busy}
            onClick={() => void run(onSet('reviewing', note))}
          >
            Começar análise
          </Button>
        )}
        {status === 'reviewing' && (
          <Button
            size="sm"
            variant="quiet"
            loading={busy}
            onClick={() => void run(onSet('open', note))}
          >
            Devolver para abertas
          </Button>
        )}
        {!closed && (
          <>
            <Button size="sm" loading={busy} onClick={() => void run(onSet('actioned', note))}>
              Fechar: procedente
            </Button>
            <Button
              size="sm"
              variant="secondary"
              loading={busy}
              onClick={() => void run(onSet('dismissed', note))}
            >
              Fechar: improcedente
            </Button>
          </>
        )}
        {closed && (
          <Button
            size="sm"
            variant="secondary"
            loading={busy}
            onClick={() => void run(onSet('reviewing', note))}
          >
            <ArrowLeft aria-hidden className="size-4" />
            Reabrir para análise
          </Button>
        )}
        <Button size="sm" variant="quiet" loading={busy} onClick={() => void run(onNote(note))}>
          Só registrar a nota
        </Button>
      </div>
    </Block>
  )
}

function Restrictions({
  report,
  busy,
  onRestrict,
  onLift,
}: {
  report: ReportDetails
  busy: boolean
  onRestrict: (action: 'suspend' | 'ban', reason: string, days: number | null) => Promise<boolean>
  onLift: (actionId: string, note: string) => Promise<boolean>
}) {
  const [action, setAction] = useState<'suspend' | 'ban'>('suspend')
  const [days, setDays] = useState('7')
  const [reason, setReason] = useState('')
  const [liftNote, setLiftNote] = useState('')
  const [confirming, setConfirming] = useState(false)

  return (
    <Block title="Suspensões e banimentos do jogador">
      {report.restrictions.length === 0 ? (
        <p className="text-sm text-ink-muted">Nenhum.</p>
      ) : (
        <ul className="grid gap-2 text-sm">
          {report.restrictions.map((each) => (
            <li key={each.actionId} className="grid gap-1 rounded-xl bg-ivory-tint p-3">
              <span className="font-semibold text-ink">
                {each.action === 'ban' ? 'Banimento' : 'Suspensão'} ·{' '}
                {each.inForce ? 'em vigor' : each.liftedAt ? 'retirada' : 'terminada'}
              </span>
              <span className="text-ink-muted">
                {when(each.startsAt)} até {each.endsAt ? when(each.endsAt) : 'ser retirada'}
              </span>
              <span>{each.reason}</span>
              {each.inForce && (
                <span className="grid gap-2 pt-2">
                  <NoteField label="Por que retirar" value={liftNote} onChange={setLiftNote} />
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={busy}
                    onClick={() =>
                      void onLift(each.actionId, liftNote).then((ok) => ok && setLiftNote(''))
                    }
                  >
                    Retirar
                  </Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {report.reportedUsername !== null && (
        <div className="grid gap-3 rounded-xl p-3 ring-1 ring-ivory-edge">
          <div className="flex flex-wrap gap-3">
            <label className="grid gap-1 text-sm font-semibold text-ink">
              Ação
              <select
                className="min-h-11 rounded-xl bg-ivory-tint px-3 font-normal ring-1 ring-ivory-edge"
                value={action}
                onChange={(event) => setAction(event.target.value === 'ban' ? 'ban' : 'suspend')}
              >
                <option value="suspend">Suspender por alguns dias</option>
                <option value="ban">Banir até ser retirado</option>
              </select>
            </label>
            {action === 'suspend' && (
              <label className="grid gap-1 text-sm font-semibold text-ink">
                Dias (1 a 365)
                <input
                  type="number"
                  min={1}
                  max={365}
                  className="min-h-11 w-28 rounded-xl bg-ivory-tint px-3 font-normal ring-1 ring-ivory-edge"
                  value={days}
                  onChange={(event) => setDays(event.target.value)}
                />
              </label>
            )}
          </div>
          <NoteField label="Motivo (fica registrado)" value={reason} onChange={setReason} />
          {confirming ? (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                loading={busy}
                onClick={() =>
                  void onRestrict(action, reason, action === 'ban' ? null : Number(days)).then(
                    (ok) => {
                      setConfirming(false)
                      if (ok) setReason('')
                    },
                  )
                }
              >
                Confirmar: {action === 'ban' ? 'banir' : `suspender por ${days} dia(s)`}{' '}
                {report.reportedUsername}
              </Button>
              <Button size="sm" variant="quiet" onClick={() => setConfirming(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setConfirming(true)}>
              {action === 'ban' ? 'Banir…' : 'Suspender…'}
            </Button>
          )}
          <p className="text-xs text-ink-muted">
            Começa na hora e fecha as salas abertas do jogador, como qualquer suspensão.
          </p>
        </div>
      )}
    </Block>
  )
}
