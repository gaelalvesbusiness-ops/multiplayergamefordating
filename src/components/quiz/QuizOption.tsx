import { useQuiz } from '@/hooks/useQuiz'
import { useTranslation } from '@/hooks/useTranslation'
import { newQuizFromRoomPath, newQuizPath, quizPath } from '@/routes/paths'
import { isQuizOver } from '@/services/quiz'
import { ButtonLink } from '../ui/Button'
import { Card } from '../ui/Card'
import { CategoryMedallion } from './CategoryMedallion'

type QuizOptionProps =
  /** A match or a friend, by their player id. */
  | { partnerId: string; username: string; roomId?: never }
  /** The other player in a room, whose id the room doesn't give. */
  | { roomId: string; partnerId?: never; username?: never }

/**
 * Entre Nós on a match's page or in a room: starts a quiz with the other player, or opens the one
 * they already have. Only once the quiz is switched on and the player can use it.
 */
export function QuizOption(props: QuizOptionProps) {
  const { t } = useTranslation()
  const { state } = useQuiz()
  if (state.status !== 'ready') return null

  const open = state.quizzes.find(
    (quiz) =>
      !isQuizOver(quiz.status) &&
      (props.partnerId ? quiz.partner.id === props.partnerId : quiz.roomId === props.roomId),
  )
  const to = open
    ? quizPath(open.id)
    : props.partnerId
      ? newQuizPath(props.partnerId)
      : newQuizFromRoomPath(props.roomId ?? '')

  return (
    <section aria-labelledby="quiz-option-heading">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <CategoryMedallion category={null} />
        <div className="min-w-0 flex-1">
          <h2 id="quiz-option-heading" className="font-display text-xl font-semibold">
            {t('quiz.name')}
          </h2>
          <p className="mt-0.5 text-ink-muted">{t('quiz.play.text')}</p>
        </div>
        <ButtonLink
          to={to}
          size="sm"
          className="shrink-0"
          aria-label={
            !open && props.username
              ? t('quiz.option.startName', { username: props.username })
              : undefined
          }
        >
          {open ? t('quiz.option.open') : t('quiz.option.start')}
        </ButtonLink>
      </Card>
    </section>
  )
}
