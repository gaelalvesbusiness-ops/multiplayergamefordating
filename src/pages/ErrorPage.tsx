import { MessageScreen } from '@/components/MessageScreen'
import { Button } from '@/components/ui/Button'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'

/** Shown by the router when a screen throws. React Router logs the error to the console. */
export function ErrorPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('home.error.title'))

  return (
    <MessageScreen
      title={t('home.error.title')}
      description={t('home.error.description')}
      actions={<Button onClick={() => window.location.reload()}>{t('home.error.reload')}</Button>}
    />
  )
}
