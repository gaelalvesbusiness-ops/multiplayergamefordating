/**
 * The shape every large avatar takes: a 4:5 card with rounded corners, like a dating profile.
 * It sits inside `portraitFrame`, so its corners are 3px tighter. Small avatars, such as the ones
 * beside the cards in a game, stay round.
 */
export const portraitShape = 'aspect-4/5 w-full rounded-[calc(var(--radius-card)-3px)] object-cover'

/**
 * The frame around a large avatar: a bright edge that runs from gold through rose to red, with a
 * band of light that sweeps across as it appears.
 */
export const portraitFrame =
  'relative shine-pass rounded-card bg-linear-to-br from-champagne via-flame to-crimson p-[3px] shadow-glow'

/** The name across the bottom of a profile card, on a shadow so it reads over any picture. */
export const portraitCaption =
  'pointer-events-none absolute inset-x-[3px] bottom-[3px] rounded-b-[calc(var(--radius-card)-3px)] bg-linear-to-t from-velvet-950/90 via-velvet-950/50 to-transparent px-3 pt-10 pb-3 text-left font-display text-xl leading-tight font-extrabold wrap-anywhere text-white'
