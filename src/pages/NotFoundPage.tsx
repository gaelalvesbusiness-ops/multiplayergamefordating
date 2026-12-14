import { MessageScreen } from '@/components/MessageScreen'
import { ButtonLink } from '@/components/ui/Button'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'

export function NotFoundPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('home.notFound.pageTitle'))

  return (
    <MessageScreen
      title={t('home.notFound.title')}
      description={t('home.notFound.description')}
      actions={<ButtonLink to={paths.home}>{t('home.notFound.backHome')}</ButtonLink>}
    />
  )
}
