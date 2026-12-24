import type { StandardCard } from '../types.ts'

/**
 * What a native build gets instead of packs/webOnly.ts (src/lib/nativeBuild.ts): no cards and no
 * text. The app then tells the database it can't show web-only cards, so it never deals one to
 * this device.
 */
const cards: StandardCard[] = []

export default cards
