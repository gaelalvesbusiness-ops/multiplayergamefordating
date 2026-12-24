import { Flag } from 'lucide-react'
import { useState } from 'react'
import { ReportForm } from '@/components/safety/ReportForm'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { useCouple } from '@/hooks/useCouple'
import { useFriends } from '@/hooks/useFriends'
import { useTranslation } from '@/hooks/useTranslation'
import {
  leaveCouplesMode,
  removeCouplePartner,
  type Couple,
  type CouplePartner,
} from '@/services/couples'
import { blockPlayer } from '@/services/safety'
import { CoupleSection } from './CoupleBits'

/**
 * Leaving, undoing the link, blocking and reporting: always there, for either partner, with no
 * reason asked. Leaving closes the dashboard for both until this player confirms again; undoing
 * the link ends it for both and deletes what they did in Modo Casal; blocking ends it too.
 */
export function CoupleSafety({
  couple,
  partner,
  onNotice,
}: {
  couple: Couple
  partner: CouplePartner
  onNotice: (text: string) => void
}) {
  const { t } = useTranslation()
  const hub = useCouple()
  const friends = useFriends()
  const [problem, setProblem] = useState<string | null>(null)
  const [reporting, setReporting] = useState(false)
  // Counts the times the report form was closed without sending, so Report takes focus back.
  const [reportsCancelled, setReportsCancelled] = useState(0)
  const { username } = partner

  /** Returns whether it worked. */
  async function run(request: () => Promise<string | null>, done: string): Promise<boolean> {
    setProblem(null)
    const failure = await request()
    if (failure) {
      setProblem(failure)
      return false
    }
    onNotice(done)
    await hub.refresh()
    return true
  }

  return (
    <CoupleSection
      id="couple-safety"
      title={t('couples.dashboard.manageHeading')}
      description={t('couples.dashboard.manageText')}
    >
      <Card className="grid justify-items-start gap-4" hidden={reporting}>
        {problem && <Alert>{problem}</Alert>}
        {couple.myJoined && (
          <ConfirmButton
            label={t('couples.dashboard.leave.label')}
            question={t('couples.dashboard.leave.question')}
            confirmLabel={t('couples.dashboard.leave.confirm')}
            keepLabel={t('couples.dashboard.leave.keep')}
            onConfirm={async () => {
              await run(
                async () => (await leaveCouplesMode(couple.id)).failure?.message ?? null,
                t('couples.dashboard.leave.done'),
              )
            }}
          />
        )}
        <ConfirmButton
          label={t('couples.dashboard.remove.label', { username })}
          question={t('couples.dashboard.remove.question')}
          confirmLabel={t('couples.dashboard.remove.confirm')}
          keepLabel={t('couples.dashboard.remove.keep')}
          onConfirm={async () => {
            await run(
              async () => (await removeCouplePartner(couple.id)).failure?.message ?? null,
              t('couples.dashboard.remove.done'),
            )
          }}
        />
        <ConfirmButton
          label={t('couples.dashboard.block.label', { username })}
          question={t('couples.dashboard.block.question', { username })}
          confirmLabel={t('couples.dashboard.block.confirm')}
          keepLabel={t('couples.dashboard.block.keep')}
          onConfirm={async () => {
            const blocked = await run(
              async () => (await blockPlayer(partner.id))?.message ?? null,
              t('couples.dashboard.block.done', { username }),
            )
            if (!blocked) return
            friends.forget(partner.id)
            void friends.refresh()
          }}
        />
        <Button
          key={reportsCancelled}
          variant="quiet"
          size="sm"
          autoFocus={reportsCancelled > 0}
          onClick={() => setReporting(true)}
          className="sm:-ml-4 sm:justify-self-start"
        >
          <Flag aria-hidden className="size-4" />
          {t('couples.dashboard.report', { username })}
        </Button>
      </Card>
      {reporting && (
        <ReportForm
          player={{ id: partner.id, username }}
          context="profile"
          onCancel={() => {
            setReporting(false)
            setReportsCancelled((count) => count + 1)
          }}
          onDone={({ blocked }) => {
            setReporting(false)
            onNotice(
              blocked ? t('safety.report.sentAndBlocked', { username }) : t('safety.report.sent'),
            )
            if (blocked) {
              friends.forget(partner.id)
              void friends.refresh()
            }
            void hub.refresh()
          }}
        />
      )}
    </CoupleSection>
  )
}
