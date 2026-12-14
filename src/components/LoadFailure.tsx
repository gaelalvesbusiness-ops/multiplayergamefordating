import { Alert } from './ui/Alert'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { useTranslation } from '@/hooks/useTranslation'

interface LoadFailureProps {
  message: string
  onRetry: () => void
}

/** Takes the place of content that couldn't be loaded. */
export function LoadFailure({ message, onRetry }: LoadFailureProps) {
  const { t } = useTranslation()

  return (
    <Card className="grid max-w-md gap-5">
      <Alert>{message}</Alert>
      <Button onClick={onRetry}>{t('common.tryAgain')}</Button>
    </Card>
  )
}
