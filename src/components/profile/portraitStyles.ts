/**
 * The shape every large avatar takes: a 4:5 card with rounded corners, like a dating profile.
 * It sits inside `portraitFrame`, so its corners are 2px tighter. Small avatars, such as the ones
 * beside the cards in a game, stay round.
 */
export const portraitShape = 'aspect-4/5 w-full rounded-[calc(var(--radius-card)-2px)] object-cover'

/** The frame around a large avatar: a thin line of restrained gold, and a deep shadow. */
export const portraitFrame = 'relative rounded-card gold-frame p-[2px] shadow-card'

/** The name across the bottom of a profile card, on a shadow so it reads over any picture. */
export const portraitCaption =
  'pointer-events-none absolute inset-x-[2px] bottom-[2px] rounded-b-[calc(var(--radius-card)-2px)] bg-linear-to-t from-velvet-950/90 via-velvet-950/50 to-transparent px-3 pt-10 pb-3 text-left font-display text-xl leading-tight font-semibold wrap-anywhere text-white'
