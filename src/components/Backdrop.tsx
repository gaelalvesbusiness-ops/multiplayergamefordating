/**
 * The warm background behind every screen: ruby light from the top, deepening to burgundy and
 * dark wine, with a soft vignette at the edges. It never moves, so nothing competes with the page.
 */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden velvet-sky">
      <div className="absolute inset-0 bg-radial-[ellipse_at_50%_35%] from-transparent from-55% to-velvet-950/55" />
    </div>
  )
}
