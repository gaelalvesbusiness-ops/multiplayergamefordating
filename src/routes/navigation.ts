import { CircleUserRound, Compass, HeartHandshake, House, Sparkles, Users } from 'lucide-react'
import type { NavItem } from '@/types/navigation'
import { paths } from './paths'

/** Screens shown in the main navigation, in order. */
export const navItems: NavItem[] = [
  {
    to: paths.home,
    label: 'nav.home.label',
    description: 'nav.home.description',
    icon: House,
    accent: 'text-heart',
  },
  {
    to: paths.play,
    label: 'nav.play.label',
    description: 'nav.play.description',
    icon: Sparkles,
    accent: 'text-wine',
  },
  {
    to: paths.friends,
    label: 'nav.friends.label',
    description: 'nav.friends.description',
    icon: Users,
    accent: 'text-diamond',
  },
  {
    to: paths.profile,
    label: 'nav.profile.label',
    description: 'nav.profile.description',
    icon: CircleUserRound,
    accent: 'text-crimson',
  },
]

/** Screens for meeting new players. They're only in the navigation once the player can use them. */
export const discoveryNavItems: NavItem[] = [
  {
    to: paths.discover,
    label: 'nav.discover.label',
    description: 'nav.discover.description',
    icon: Compass,
    accent: 'text-flame',
  },
  {
    to: paths.matches,
    label: 'nav.matches.label',
    description: 'nav.matches.description',
    icon: HeartHandshake,
    accent: 'text-heart',
  },
]

/**
 * The main navigation. With discovery, Home makes way for it: the logo still leads there, and
 * the bar stays short enough for phones.
 */
export function mainNavItems(withDiscovery: boolean): NavItem[] {
  if (!withDiscovery) return navItems
  return [...discoveryNavItems, ...navItems.filter((item) => item.to !== paths.home)]
}
