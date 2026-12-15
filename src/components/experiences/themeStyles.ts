import { Flower2, Gem, Leaf, Moon, Sparkles, Sunrise, Trophy, type LucideIcon } from 'lucide-react'

export interface ThemeStyle {
  icon: LucideIcon
  /** The banner behind the theme's name: a gradient in the ruby palette, with white text. */
  banner: string
}

/**
 * How each theme looks, by the `style` the database gives it. Only colours and an icon: no
 * pictures, so nothing explicit can appear. Every colour is dark enough for white text. A style
 * this app doesn't know looks like the default.
 */
const STYLES: Record<string, ThemeStyle> = {
  rose: { icon: Flower2, banner: 'bg-linear-to-br from-crimson via-wine to-velvet-700' },
  lounge: { icon: Gem, banner: 'bg-linear-to-br from-velvet-700 via-velvet-800 to-velvet-950' },
  sunrise: { icon: Sunrise, banner: 'bg-linear-to-br from-scarlet via-crimson to-wine' },
  candle: { icon: Moon, banner: 'bg-linear-to-br from-wine via-velvet-700 to-velvet-900' },
  arcade: { icon: Trophy, banner: 'bg-linear-to-br from-crimson via-diamond to-velvet-700' },
  garden: { icon: Leaf, banner: 'bg-linear-to-br from-diamond via-wine to-velvet-800' },
}

const DEFAULT_STYLE: ThemeStyle = { icon: Sparkles, banner: 'passion-gradient' }

export function themeStyle(style: string | undefined): ThemeStyle {
  return (style && STYLES[style]) || DEFAULT_STYLE
}
