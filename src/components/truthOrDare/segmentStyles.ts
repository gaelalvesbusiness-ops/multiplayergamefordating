import {
  Camera,
  Flame,
  Gem,
  HeartHandshake,
  MessageCircleQuestion,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Segment } from '@/content/truthOrDare'

interface SegmentLook {
  /** The segment's colour on the wheel. */
  fill: string
  /** Its label's colour: readable on the fill. */
  text: string
  icon: LucideIcon
}

/**
 * Each segment keeps its colour wherever it is on the wheel, so players learn them: warm tones
 * from the app's palette, light ones between dark ones.
 */
export const SEGMENT_LOOK: Record<Segment, SegmentLook> = {
  // Crimson, ivory text.
  truth: { fill: '#a3172f', text: '#fffaf5', icon: MessageCircleQuestion },
  // Champagne, ink text.
  dare: { fill: '#d6b77c', text: '#2a0b12', icon: Flame },
  // Wine, ivory text.
  surprise: { fill: '#6f1024', text: '#fffaf5', icon: Sparkles },
  // Blush, ink text.
  special: { fill: '#e7b9bc', text: '#2a0b12', icon: Gem },
  // Copper, ivory text.
  partner_choice: { fill: '#8f3f22', text: '#fffaf5', icon: Users },
  // Rose gold, ink text.
  view_once_photo: { fill: '#dda283', text: '#2a0b12', icon: Camera },
  // Garnet, ivory text.
  couples_challenge: { fill: '#7a1f4b', text: '#fffaf5', icon: HeartHandshake },
}
