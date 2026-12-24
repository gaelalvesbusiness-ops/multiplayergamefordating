import { useCouple } from '@/hooks/useCouple'
import { showsDiscovery, useDiscovery } from '@/hooks/useDiscovery'
import { useInteractions } from '@/hooks/useInteractions'
import { useQuiz } from '@/hooks/useQuiz'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { mainNavItems } from '@/routes/navigation'

/**
 * The main navigation's items, how many matches are new, what's waiting in them, and what's
 * waiting under Play: in Entre Nós, in Verdade ou Desafio and in Modo Casal.
 */
export function useMainNavigation() {
  const discovery = useDiscovery()
  const { attention } = useInteractions()
  const quiz = useQuiz()
  const truthOrDare = useTruthOrDare()
  const couple = useCouple()
  return {
    items: mainNavItems(showsDiscovery(discovery)),
    newMatches: discovery.newMatchCount,
    matchUpdates: attention,
    playUpdates: quiz.attention + truthOrDare.attention + couple.attention,
  }
}
