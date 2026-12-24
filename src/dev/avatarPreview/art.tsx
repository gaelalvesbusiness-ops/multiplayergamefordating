import { ImagePlus } from 'lucide-react'
import { Fragment } from 'react'
import { cn } from '@/lib/cn'
import { artwork, artworkComplete } from './artwork'
import { artworkName, findCharacter, type ArtView, type CharacterId, type ModelId } from './content'

interface ArtFrameProps {
  model: ModelId
  character: CharacterId
  view: ArtView
  /** A small round avatar, cut from the portrait around the face. */
  round?: boolean
  /** Too small for words: a missing image shows only its icon. */
  compact?: boolean
  className?: string
}

/**
 * One character's picture in one style: the artwork when it has been provided, otherwise a frame
 * that says plainly which image is missing. It never stands in for a finished avatar.
 */
export function ArtFrame({
  model,
  character,
  view,
  round = false,
  compact = false,
  className,
}: ArtFrameProps) {
  const url = artwork.find(model, character, view)
  const name = findCharacter(character).name
  const shape = round
    ? 'aspect-square rounded-full'
    : view === 'retrato'
      ? 'aspect-4/5 rounded-[calc(var(--radius-card)-2px)]'
      : 'aspect-2/3 rounded-[calc(var(--radius-card)-2px)]'

  if (url) {
    return (
      <img
        src={url}
        alt={`${name}, ${view === 'corpo' ? 'corpo inteiro' : 'retrato'}`}
        className={cn(
          shape,
          'block w-full bg-velvet-900 object-cover',
          round || view === 'retrato' ? 'object-[50%_22%]' : 'object-top',
          className,
        )}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={`Imagem pendente: ${name}, ${view === 'corpo' ? 'corpo inteiro' : 'retrato'}`}
      className={cn(
        shape,
        'grid w-full place-items-center overflow-hidden border-2 border-dashed border-champagne/45 bg-velvet-950/70 bg-[repeating-linear-gradient(135deg,transparent_0_10px,rgb(214_183_124/0.06)_10px_20px)] text-center',
        className,
      )}
    >
      {round ? (
        <span aria-hidden className="font-display text-lg text-champagne/80">
          ?
        </span>
      ) : compact ? (
        <ImagePlus aria-hidden className="size-5 text-champagne/80" />
      ) : (
        <div className="grid justify-items-center gap-1.5 p-3">
          <ImagePlus aria-hidden className="size-7 text-champagne/80" />
          <p className="text-sm leading-tight font-semibold text-champagne">Imagem pendente</p>
          <p className="max-w-full font-mono text-[10px] leading-tight text-velvet-200">
            {/* Breaks only after a hyphen. */}
            {artworkName(model, character, view)
              .split('-')
              .map((part, index) => (
                <Fragment key={index}>
                  {index > 0 && (
                    <>
                      -<wbr />
                    </>
                  )}
                  {part}
                </Fragment>
              ))}
          </p>
        </div>
      )}
    </div>
  )
}

/**
 * Across a block that will become a screenshot, while any artwork is missing, so no picture of
 * the page without its artwork can pass for the finished preview.
 */
export function DraftMark() {
  if (artworkComplete) return null
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
    >
      <div className="absolute top-1/2 left-1/2 w-[160%] -translate-x-1/2 -translate-y-1/2 -rotate-12 bg-crimson/85 py-2 text-center text-sm font-bold tracking-[0.2em] text-white uppercase shadow-glow">
        Rascunho — sem a arte final
      </div>
    </div>
  )
}
