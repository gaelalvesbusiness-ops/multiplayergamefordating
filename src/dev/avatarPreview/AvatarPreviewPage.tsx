import { Check, Crown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/cn'
import { ArtFrame, DraftMark } from './art'
import { artwork, artworkComplete } from './artwork'
import {
  CHARACTERS,
  MODELS,
  SCREENS,
  findModel,
  readModel,
  readScreen,
  type ModelId,
  type ScreenId,
} from './content'
import { CoupleScreen, DiscoverScreen, GameScreen, MatchScreen, ProfileScreen } from './screens'

/**
 * The avatar style preview, for the client to choose the style every game will share. Only
 * routed in development (src/routes/router.tsx); docs/avatars/avatar-preview.md explains it.
 * Its texts are Brazilian Portuguese, for the client. The style and the screen are in the
 * address (?modelo=1&tela=perfil), so a screenshot script can open each one.
 */
export function AvatarPreviewPage() {
  useDocumentTitle('Prévia dos avatares')
  const [params, setParams] = useSearchParams()
  const model = readModel(params.get('modelo'))
  const screen = readScreen(params.get('tela'))
  const chosen = findModel(model)

  function choose(next: { modelo?: ModelId; tela?: ScreenId }) {
    const updated = new URLSearchParams(params)
    if (next.modelo) updated.set('modelo', String(next.modelo))
    if (next.tela) updated.set('tela', next.tela)
    setParams(updated, { replace: true })
  }

  return (
    <div className="grid gap-12 pb-16">
      <header className="grid max-w-3xl gap-3">
        <p className="text-sm font-semibold tracking-wide text-champagne uppercase">
          Prévia de conceito · página de desenvolvimento
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          O estilo dos personagens
        </h1>
        <p className="text-lg text-velvet-100">
          Três estilos para os avatares que vão ser padronizados em todos os jogos. As imagens
          mostram o estilo, não os personagens finais: a personalização completa e as animações em
          3D ficam para a próxima etapa.
        </p>
        {!artworkComplete && (
          <div className="rounded-card bg-crimson/20 p-4 text-velvet-100 ring-1 ring-flame/50">
            <p className="font-semibold text-white">
              Faltam {artwork.missing.length} de {artwork.total} imagens.
            </p>
            <p className="mt-1 text-sm">
              As molduras tracejadas só marcam onde cada imagem vai entrar: não são avatares.
              Coloque as imagens em <code className="font-mono">src/dev/avatarPreview/art</code>,
              com os nomes do README dessa pasta.
            </p>
          </div>
        )}
      </header>

      <Section title="Escolha o estilo dos personagens">
        <div
          role="radiogroup"
          aria-label="Estilo dos personagens"
          className="grid gap-3 md:grid-cols-3"
        >
          {MODELS.map((option) => {
            const selected = option.id === model
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => choose({ modelo: option.id })}
                className={cn(
                  'grid grid-cols-[4.5rem_1fr] items-start gap-3 rounded-card p-3 text-left transition',
                  selected
                    ? 'bg-ivory text-ink shadow-card ring-2 ring-champagne'
                    : 'bg-white/6 text-velvet-100 ring-1 ring-white/12 hover:bg-white/10',
                )}
              >
                <div className={portraitFrame}>
                  <ArtFrame model={option.id} character="feminino" view="retrato" compact />
                </div>
                <span className="grid gap-1">
                  <span
                    className={cn(
                      'font-display text-lg leading-tight font-semibold',
                      !selected && 'text-white',
                    )}
                  >
                    {option.name}
                  </span>
                  {option.recommended && (
                    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-wine px-2 py-0.5 text-xs font-semibold text-champagne">
                      <Crown aria-hidden className="size-3" /> Recomendado
                    </span>
                  )}
                  <span className={cn('text-sm', selected ? 'text-ink-muted' : 'text-velvet-200')}>
                    {option.summary}
                  </span>
                  {selected && (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-crimson">
                      <Check aria-hidden className="size-4" /> Selecionado
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title={`Os personagens · ${chosen.short}`}>
        <ModelSheet model={model} />
      </Section>

      <Section title="Comparação dos três estilos">
        <Comparison />
      </Section>

      <Section title="Como fica no app">
        <div role="tablist" aria-label="Telas do app" className="flex flex-wrap gap-2">
          {SCREENS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={option.id === screen}
              onClick={() => choose({ tela: option.id })}
              className={cn(
                'min-h-11 rounded-full px-4 text-sm font-semibold transition',
                option.id === screen
                  ? 'bg-ivory text-ink ring-2 ring-champagne'
                  : 'bg-white/6 text-velvet-100 ring-1 ring-white/12 hover:bg-white/10',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-velvet-200">
          Com o {chosen.name}. Telas de exemplo: os botões não funcionam.
        </p>
        <div className="overflow-x-auto pb-2">
          <div data-capture="tela" className="flex w-fit gap-6 p-1">
            <ScreenExample screen={screen} model={model} />
          </div>
        </div>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">{title}</h2>
      {children}
    </section>
  )
}

function ScreenExample({ screen, model }: { screen: ScreenId; model: ModelId }) {
  switch (screen) {
    case 'perfil':
      return (
        <>
          <ProfileScreen model={model} character="feminino" />
          <ProfileScreen model={model} character="masculino" />
        </>
      )
    case 'descoberta':
      return <DiscoverScreen model={model} character="masculino" />
    case 'match':
      return (
        <>
          <DiscoverScreen model={model} character="masculino" />
          <MatchScreen model={model} />
        </>
      )
    case 'jogo':
      return <GameScreen model={model} />
    case 'casal':
      return <CoupleScreen model={model} />
  }
}

/** One style: both characters, portrait and full body, with what they look like. */
function ModelSheet({ model }: { model: ModelId }) {
  const chosen = findModel(model)
  return (
    <div
      data-capture="modelo"
      className="relative w-full max-w-[52rem] overflow-hidden rounded-card velvet-sky p-6 ring-1 ring-champagne/25 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold tracking-wide text-champagne uppercase">
            Prévia de conceito
          </p>
          <h3 className="font-display text-3xl font-semibold text-white">{chosen.name}</h3>
        </div>
        {chosen.recommended && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-wine px-3 py-1 text-sm font-semibold text-champagne ring-1 ring-champagne/40">
            <Crown aria-hidden className="size-4" /> Recomendado
          </span>
        )}
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        {CHARACTERS.map((character) => (
          <article key={character.id} className="grid gap-4">
            {/* 13 to 10: at full width, a 13rem portrait beside a 10rem full body. */}
            <div className="grid max-w-[23rem] grid-cols-[13fr_10fr] items-end gap-4">
              <figure className="grid gap-2">
                <div className={portraitFrame}>
                  <ArtFrame model={model} character={character.id} view="retrato" />
                </div>
                <figcaption className="text-center text-sm text-velvet-200">Retrato</figcaption>
              </figure>
              <figure className="grid gap-2">
                <div className={portraitFrame}>
                  <ArtFrame model={model} character={character.id} view="corpo" />
                </div>
                <figcaption className="text-center text-sm text-velvet-200">
                  Corpo inteiro
                </figcaption>
              </figure>
            </div>
            <div className="max-w-[24rem]">
              <h4 className="font-display text-2xl font-semibold text-white">
                {character.name}, {character.age}
              </h4>
              <p className="text-sm font-semibold text-champagne">{character.label}</p>
              <p className="mt-1 text-sm text-velvet-100">{character.look}</p>
            </div>
          </article>
        ))}
      </div>
      <DraftMark />
    </div>
  )
}

/** The three styles side by side, the same two characters in each. */
function Comparison() {
  return (
    <div
      data-capture="comparacao"
      className="relative w-full max-w-[46rem] overflow-hidden rounded-card velvet-sky p-6 ring-1 ring-champagne/25 sm:p-8"
    >
      <p className="text-sm font-semibold tracking-wide text-champagne uppercase">
        Prévia de conceito
      </p>
      <h3 className="font-display text-3xl font-semibold text-white">
        Os mesmos personagens, três estilos
      </h3>
      {/* On a phone, one style per row; wider, one per column, its rows lined up with the others. */}
      <div className="mt-6 grid gap-6 sm:grid-cols-3 sm:grid-rows-[auto_auto_auto] sm:gap-y-3">
        {MODELS.map((option) => (
          <div
            key={option.id}
            className="grid grid-cols-2 gap-3 sm:row-span-3 sm:grid-cols-1 sm:grid-rows-subgrid"
          >
            <div className="col-span-2 sm:col-span-1">
              <p className="font-display text-lg leading-tight font-semibold text-white">
                {option.name}
              </p>
              {option.recommended && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-wine px-2 py-0.5 text-xs font-semibold text-champagne">
                  <Crown aria-hidden className="size-3" /> Recomendado
                </span>
              )}
            </div>
            {CHARACTERS.map((character) => (
              <figure key={character.id} className="grid gap-1.5">
                <div className={portraitFrame}>
                  <ArtFrame model={option.id} character={character.id} view="retrato" />
                </div>
                <figcaption className="text-center text-sm text-velvet-200">
                  {character.name}, {character.age}
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
      <DraftMark />
    </div>
  )
}
