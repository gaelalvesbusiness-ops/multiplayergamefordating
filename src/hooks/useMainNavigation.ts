import { showsDiscovery, useDiscovery } from '@/hooks/useDiscovery'
import { mainNavItems } from '@/routes/navigation'

/** The main navigation's items, and how many matches are new. */
export function useMainNavigation() {
  const discovery = useDiscovery()
  return {
    items: mainNavItems(showsDiscovery(discovery)),
    newMatches: discovery.newMatchCount,
  }
}
