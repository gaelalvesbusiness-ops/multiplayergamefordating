import { showsDiscovery, useDiscovery } from '@/hooks/useDiscovery'
import { useInteractions } from '@/hooks/useInteractions'
import { mainNavItems } from '@/routes/navigation'

/** The main navigation's items, how many matches are new, and what's waiting in them. */
export function useMainNavigation() {
  const discovery = useDiscovery()
  const { attention } = useInteractions()
  return {
    items: mainNavItems(showsDiscovery(discovery)),
    newMatches: discovery.newMatchCount,
    matchUpdates: attention,
  }
}
