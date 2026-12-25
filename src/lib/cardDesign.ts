/**
 * The card design the player chose in the shop, shown on their own screen only: it's put on
 * <html> as data-card-design, which styles/index.css turns into the back of every card. Null is
 * the usual back. Nobody else sees it: their own screen shows their own design.
 */
export function applyCardDesign(design: string | null): void {
  const root = document.documentElement
  if (design) root.dataset.cardDesign = design
  else delete root.dataset.cardDesign
}
