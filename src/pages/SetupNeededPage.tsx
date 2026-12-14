import { Backdrop } from '@/components/Backdrop'
import { MessageScreen } from '@/components/MessageScreen'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'

/** Replaces the whole app when Supabase isn't configured. Visitors don't see the technical reason. */
export function SetupNeededPage({ problem }: { problem: string }) {
  const { t } = useTranslation()
  useDocumentTitle(t('auth.setupNeeded.documentTitle'))

  return (
    <main className="isolate min-h-dvh">
      <Backdrop />
      {import.meta.env.DEV ? (
        <MessageScreen title={t('auth.setupNeeded.devTitle')} description={problem} />
      ) : (
        <MessageScreen
          title={t('auth.setupNeeded.title')}
          description={t('auth.setupNeeded.description')}
        />
      )}
    </main>
  )
}
