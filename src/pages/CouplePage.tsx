import { CloudOff } from 'lucide-react'
import { useState } from 'react'
import { CoupleUnavailable } from '@/components/couples/CoupleBits'
import { CoupleDashboard } from '@/components/couples/CoupleDashboard'
import { CoupleJoin } from '@/components/couples/CoupleJoin'
import { CoupleOnboarding } from '@/components/couples/CoupleOnboarding'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { partnerOf, useCouple } from '@/hooks/useCouple'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useOnline } from '@/hooks/useOnline'
import { useTranslation } from '@/hooks/useTranslation'
import { isCoupleOpen } from '@/services/couples'

/**
 * Modo Casal: inviting a partner and answering invitations, then both confirming, then the
 * couple's private dashboard.
 */
export function CouplePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('couples.name'))
  const hub = useCouple()
  const online = useOnline()
  // Counted so that a repeat of the same message is announced again.
  const [notice, setNotice] = useState<{ count: number; text: string } | null>(null)

  function showNotice(text: string) {
    setNotice((current) => ({ count: (current?.count ?? 0) + 1, text }))
  }

  const linked = partnerOf(hub.state)
  const partner = linked?.partner ?? null

  let content
  if (hub.state.status === 'loading') content = <LoadingScreen />
  else if (hub.state.status === 'off') content = <CoupleUnavailable />
  else if (hub.state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('couples.loadFailed', { reason: hub.state.message })}
        onRetry={() => void hub.refresh()}
      />
    )
  } else if (linked && partner && isCoupleOpen(linked)) {
    content = <CoupleDashboard couple={linked} partner={partner} onNotice={showNotice} />
  } else if (linked && partner) {
    content = <CoupleJoin couple={linked} partner={partner} onNotice={showNotice} />
  } else {
    content = <CoupleOnboarding couples={hub.state.couples} onNotice={showNotice} />
  }

  // With a partner, the partner's name heads the page instead.
  const header = !partner && (
    <PageHeader title={t('couples.name')} description={t('couples.description')} />
  )

  return (
    <div className="mx-auto grid max-w-4xl gap-6">
      {header}
      {!online && hub.state.status === 'ready' && (
        <p className="flex items-start gap-2 rounded-card bg-velvet-950/60 px-4 py-3 text-velvet-100 ring-1 ring-champagne/25">
          <CloudOff aria-hidden className="mt-0.5 size-5 shrink-0 text-champagne" />
          <span>{t('couples.offline')}</span>
        </p>
      )}
      {notice && <SuccessNotice key={notice.count}>{notice.text}</SuccessNotice>}
      <div className={partner ? 'pt-4 md:pt-8' : undefined}>{content}</div>
    </div>
  )
}
