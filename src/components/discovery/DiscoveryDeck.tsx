import { Flag, Heart, RefreshCw, Shuffle, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CompanionOffer } from '@/components/companion/CompanionOffer'
import { ReportForm } from '@/components/safety/ReportForm'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import {
  getCandidates,
  getRandomCandidate,
  likePlayer,
  PAGE_SIZE,
  skipPlayer,
  type Candidate,
} from '@/services/discovery'
import { SwipeCard, type Decision } from './SwipeCard'

/** Fetch more when this few are left, so the next card is always ready. */
const TOP_UP_AT = 3

interface Entry {
  candidate: Candidate
  isRandom: boolean
  /** Goes up when a card comes back after a decision didn't save, so it's drawn afresh. */
  round: number
}

/**
 * The cards to like or skip, one at a time. Each decision is saved by the database, which also
 * decides who may be shown. `filtered` says whether filters are narrowing the search.
 */
export function DiscoveryDeck({ filtered }: { filtered: boolean }) {
  const { t } = useTranslation()
  const { refresh } = useDiscovery()
  const [queue, setQueue] = useState<Entry[]>([])
  const [loadFailure, setLoadFailure] = useState<string | null>(null)
  // The last request found fewer than it asked for, so there's nobody else for now.
  const [exhausted, setExhausted] = useState(false)
  // Counts answers, so a request that adds nobody new doesn't stop the next one.
  const [answers, setAnswers] = useState(0)
  const [leaving, setLeaving] = useState<{ entry: Entry; decision: Decision } | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [reporting, setReporting] = useState(false)
  // The report form was closed without sending, so focus goes back to the Report button.
  const [reportCancelled, setReportCancelled] = useState(false)
  const [findingRandom, setFindingRandom] = useState(false)
  const queueNow = useRef(queue)
  useEffect(() => {
    queueNow.current = queue
  })

  const top = queue[0]
  const next = queue[1]

  // The first cards, then more whenever the queue runs low. One request at a time: the cards
  // already here are left out, so nobody is shown twice.
  const loading = queue.length < TOP_UP_AT && !exhausted && !loadFailure
  useEffect(() => {
    if (!loading) return
    let cancelled = false
    void getCandidates(queueNow.current.map(({ candidate }) => candidate.id)).then(
      ({ data, failure }) => {
        if (cancelled) return
        if (failure) return setLoadFailure(failure.message)
        setExhausted(data.length < PAGE_SIZE)
        setQueue((current) => {
          const known = new Set(current.map(({ candidate }) => candidate.id))
          return [
            ...current,
            ...data
              .filter((candidate) => !known.has(candidate.id))
              .map((candidate) => ({ candidate, isRandom: false, round: 0 })),
          ]
        })
        setAnswers((count) => count + 1)
      },
    )
    return () => {
      cancelled = true
    }
  }, [loading, answers])

  /** Saves the decision on the card on top, and sends the card away. */
  const decide = useCallback(
    (decision: Decision) => {
      if (!top || leaving || reporting) return
      const entry = top
      const { candidate } = entry
      setProblem(null)
      setNotice(null)
      setLeaving({ entry, decision })

      void (async () => {
        let failure
        if (decision === 'like') {
          const result = await likePlayer(candidate.id)
          failure = result.failure
          // The match reaches both players through live updates. This shows it here at once.
          if (result.data?.matched) void refresh()
        } else {
          failure = await skipPlayer(candidate.id)
        }

        // Saved, or they've left discovery since the card was fetched: either way, it's gone.
        if (!failure || failure.code === 'player_unavailable') {
          setAnnouncement(
            t(decision === 'like' ? 'discover.deck.liked' : 'discover.deck.skipped', {
              username: candidate.username,
            }),
          )
          return
        }
        // It didn't save, so the card comes back on top to try again.
        setProblem(failure.message)
        setLeaving((current) => (current?.entry === entry ? null : current))
        setQueue((current) => [
          { ...entry, round: entry.round + 1 },
          ...current.filter((other) => other !== entry),
        ])
      })()
    },
    [top, leaving, reporting, refresh, t],
  )

  function cardLeft(entry: Entry) {
    setLeaving((current) => (current?.entry === entry ? null : current))
    setQueue((current) => current.filter((other) => other !== entry))
  }

  // Arrow keys like and skip, unless the player is typing or a dialog is open.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, select, textarea, [contenteditable="true"], dialog')) return
      if (document.querySelector('dialog[open]')) return
      event.preventDefault()
      decide(event.key === 'ArrowRight' ? 'like' : 'skip')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [decide])

  async function showRandom() {
    setProblem(null)
    setNotice(null)
    setFindingRandom(true)
    const { data, failure } = await getRandomCandidate()
    setFindingRandom(false)
    if (failure) return setProblem(failure.message)
    if (!data) return setProblem(t('discover.deck.randomNone'))
    setQueue((current) => [
      { candidate: data, isRandom: true, round: 0 },
      ...current.filter((entry) => entry.candidate.id !== data.id),
    ])
    setAnnouncement(t('discover.deck.randomShown', { username: data.username }))
  }

  function lookAgain() {
    setProblem(null)
    setExhausted(false)
    setLoadFailure(null)
  }

  /** After a report, the player isn't shown again: they're skipped, or blocked. */
  function reported(entry: Entry, blocked: boolean) {
    const { username, id } = entry.candidate
    setReporting(false)
    setReportCancelled(false)
    setQueue((current) => current.filter((other) => other !== entry))
    setNotice(t(blocked ? 'safety.report.sentAndBlocked' : 'safety.report.sent', { username }))
    if (!blocked) void skipPlayer(id)
  }

  const isEmpty = !top && !loading

  return (
    <section aria-label={t('discover.deck.label')} className="grid justify-items-center gap-5">
      {/* Read out after each decision, so screen readers know what happened. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {notice && (
        <div className="w-full max-w-md">
          <SuccessNotice>{notice}</SuccessNotice>
        </div>
      )}

      <div
        className={cn(
          'relative w-full',
          // A player's card follows the screen's height, so it fits above the buttons. On a short
          // screen, such as a 320 × 568 phone, it may be smaller, or the buttons would start out
          // under the menu. With nobody left there's only text, which needs the room.
          isEmpty
            ? 'max-w-lg'
            : 'max-w-[clamp(14rem,calc((100dvh-24rem)*0.8),24rem)] short:max-w-[clamp(11rem,calc((100dvh-20rem)*0.8),24rem)]',
        )}
      >
        {top ? (
          <>
            {/* The next card waits underneath, so there's no gap when one goes. */}
            {next && (
              <div
                key={`${next.candidate.id}-${next.round}`}
                aria-hidden
                inert
                className="absolute inset-0 translate-y-3 scale-95 opacity-80 transition duration-300"
              >
                <SwipeCard
                  candidate={next.candidate}
                  isRandom={next.isRandom}
                  leaving={null}
                  onSwipe={() => {}}
                  onLeft={() => {}}
                />
              </div>
            )}
            <div
              key={`${top.candidate.id}-${top.round}`}
              className="relative motion-safe:animate-pop"
            >
              <SwipeCard
                candidate={top.candidate}
                isRandom={top.isRandom}
                leaving={leaving?.entry === top ? leaving.decision : null}
                onSwipe={decide}
                onLeft={() => cardLeft(top)}
              />
            </div>
          </>
        ) : isEmpty ? (
          <EmptyDeck failure={loadFailure} filtered={filtered} onLookAgain={lookAgain} />
        ) : (
          <div className="grid aspect-4/5 w-full place-items-center rounded-card bg-white/5 ring-1 ring-white/10">
            <p role="status" className="font-semibold text-velvet-200">
              {t('common.loading')}
            </p>
          </div>
        )}
      </div>

      {problem && (
        <Card className="w-full max-w-md">
          <Alert>{problem}</Alert>
        </Card>
      )}

      {top && !reporting && (
        // While a card flies off, these only say they're unavailable: really disabling them would
        // take focus away, and the match pop-up would have nowhere to give it back to. A press in
        // that moment does nothing (see decide).
        <div className="flex items-center gap-5">
          <Button
            variant="secondary"
            aria-label={t('discover.deck.skipName', { username: top.candidate.username })}
            aria-keyshortcuts="ArrowLeft"
            aria-disabled={leaving ? true : undefined}
            onClick={() => decide('skip')}
            // The sizes pad the sides for words. These hold only an icon.
            className="size-16 shrink-0 rounded-full px-0!"
          >
            <X aria-hidden className="size-8 shrink-0" />
          </Button>
          <Button
            aria-label={t('discover.deck.likeName', { username: top.candidate.username })}
            aria-keyshortcuts="ArrowRight"
            aria-disabled={leaving ? true : undefined}
            onClick={() => decide('like')}
            className="size-20 shrink-0 rounded-full px-0!"
          >
            <Heart aria-hidden className="size-9 shrink-0" strokeWidth={1.75} />
          </Button>
        </div>
      )}

      {top && reporting && (
        <ReportForm
          player={{ id: top.candidate.id, username: top.candidate.username }}
          context="discovery"
          onCancel={() => {
            setReporting(false)
            setReportCancelled(true)
          }}
          onDone={({ blocked }) => reported(top, blocked)}
          className="w-full max-w-md"
        />
      )}

      <div className="flex flex-wrap justify-center gap-2">
        <Button
          variant="quiet"
          size="sm"
          loading={findingRandom}
          disabled={reporting}
          onClick={() => void showRandom()}
          className="text-velvet-100"
        >
          <Shuffle aria-hidden className="size-4" />
          {t('discover.deck.random')}
        </Button>
        {top && !reporting && (
          <Button
            variant="quiet"
            size="sm"
            disabled={!!leaving}
            autoFocus={reportCancelled}
            onClick={() => setReporting(true)}
            className="text-velvet-100"
          >
            <Flag aria-hidden className="size-4" />
            {t('matches.report')}
          </Button>
        )}
      </div>

      {top && !reporting && (
        <p className="text-center text-sm text-velvet-200">{t('discover.deck.keys')}</p>
      )}
    </section>
  )
}

function EmptyDeck({
  failure,
  filtered,
  onLookAgain,
}: {
  failure: string | null
  filtered: boolean
  onLookAgain: () => void
}) {
  const { t } = useTranslation()

  return (
    <Card className={cn('grid gap-4 text-center', !failure && 'motion-safe:animate-rise')}>
      {failure ? (
        <Alert>{t('discover.deck.loadFailed', { reason: failure })}</Alert>
      ) : (
        <div>
          <h2 className="font-display text-2xl font-semibold">{t('discover.deck.empty.title')}</h2>
          <p className="mt-2 text-ink-muted">{t('discover.deck.empty.text')}</p>
          {filtered && <p className="mt-1 text-ink-muted">{t('discover.deck.filtered')}</p>}
        </div>
      )}
      <Button onClick={onLookAgain}>
        <RefreshCw aria-hidden className="size-5" />
        {failure ? t('common.tryAgain') : t('discover.deck.refresh')}
      </Button>
      {/* Nobody to meet: the AI companion is offered, apart from the players, if it's on. */}
      {!failure && <CompanionOffer />}
    </Card>
  )
}
