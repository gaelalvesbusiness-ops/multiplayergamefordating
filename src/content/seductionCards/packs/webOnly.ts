import type { StandardCard } from '../types.ts'

/**
 * Reserved for future cards reviewed for the website only (classification `web_only`). There are
 * none: nothing has been written or reviewed for it, and none is planned without a separate
 * approval. Native builds replace this file with packs/leftOut.ts (src/lib/nativeBuild.ts), so
 * whatever is added here is never in the Android and iOS apps, and the database deals these
 * cards only to two players whose apps both say they can show them.
 *
 * To add a card: its texts here, its row in a new migration with classification 'web_only', off
 * until reviewed.
 */
const cards: StandardCard[] = []

export default cards
