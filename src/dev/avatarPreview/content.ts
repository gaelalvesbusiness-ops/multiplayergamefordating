// The avatar style preview (development only, /dev/avatar-preview): the three styles the client
// chooses from, the two original characters drawn in each, and where their artwork comes from.
// See docs/avatars/avatar-preview.md. Nothing here reaches a production build: the page that
// uses it is only routed in development (src/routes/router.tsx).

export type ModelId = 1 | 2 | 3
export type CharacterId = 'feminino' | 'masculino'
export type ArtView = 'retrato' | 'corpo'

export interface Model {
  id: ModelId
  /** As the client reads it. */
  name: string
  short: string
  summary: string
  recommended: boolean
}

const MODEL_1: Model = {
  id: 1,
  name: 'Modelo 1 — 3D Semirrealista',
  short: '3D Semirrealista',
  summary:
    'Personagens em 3D com proporções naturais, pele e cabelos detalhados e luz de cinema. O visual mais realista que ainda roda bem no celular.',
  recommended: true,
}

const MODEL_2: Model = {
  id: 2,
  name: 'Modelo 2 — Ilustração Realista',
  short: 'Ilustração Realista',
  summary:
    'Arte digital pintada à mão, elegante e madura, com traços realistas. Bonita em retratos, mas não vira 3D nem ganha movimento.',
  recommended: false,
}

const MODEL_3: Model = {
  id: 3,
  name: 'Modelo 3 — 3D Estilizado',
  short: '3D Estilizado',
  summary:
    'Personagens em 3D modernos, com traços levemente estilizados e muita personalidade. O mais leve para o celular e o mais simples de personalizar.',
  recommended: false,
}

export const MODELS: readonly Model[] = [MODEL_1, MODEL_2, MODEL_3]

export function findModel(id: ModelId): Model {
  return id === 1 ? MODEL_1 : id === 2 ? MODEL_2 : MODEL_3
}

export interface Character {
  id: CharacterId
  /** Made up: no real person. */
  name: string
  age: number
  label: string
  place: string
  languages: string
  availability: string
  look: string
}

export const ISABELA: Character = {
  id: 'feminino',
  name: 'Isabela',
  age: 28,
  label: 'Personagem feminina',
  place: 'São Paulo, Brasil',
  languages: 'Português e inglês',
  availability: 'Noites e fins de semana',
  look: 'Cabelos castanho-escuros longos e ondulados, olhos castanhos, pele morena clara. Blusa de cetim cor de vinho, calça de alfaiataria preta, brincos de argola dourados.',
}

export const RAFAEL: Character = {
  id: 'masculino',
  name: 'Rafael',
  age: 31,
  label: 'Personagem masculino',
  place: 'Rio de Janeiro, Brasil',
  languages: 'Português e espanhol',
  availability: 'Fins de semana',
  look: 'Cabelo escuro curto com laterais baixas, barba aparada, olhos castanho-escuros, pele morena. Blazer grafite sobre camisa preta, calça escura, relógio dourado.',
}

export const CHARACTERS: readonly Character[] = [ISABELA, RAFAEL]

export function findCharacter(id: CharacterId): Character {
  return id === 'feminino' ? ISABELA : RAFAEL
}

export const VIEWS: readonly ArtView[] = ['retrato', 'corpo']

/** The extensions accepted for artwork, most preferred first. */
export const ARTWORK_EXTENSIONS = ['png', 'webp', 'jpg', 'jpeg'] as const

/** The file name an image is expected under, without its extension: "modelo-1-feminino-retrato". */
export function artworkName(model: ModelId, character: CharacterId, view: ArtView): string {
  return `modelo-${model}-${character}-${view}`
}

/** Every image the preview needs: 3 styles × 2 characters × 2 views. */
export function expectedArtwork(): string[] {
  return MODELS.flatMap((model) =>
    CHARACTERS.flatMap((character) =>
      VIEWS.map((view) => artworkName(model.id, character.id, view)),
    ),
  )
}

export interface ArtworkIndex {
  /** The image's address, or null when it hasn't been provided. */
  find: (model: ModelId, character: CharacterId, view: ArtView) => string | null
  /** The expected names with no image, in order. */
  missing: string[]
  total: number
}

/**
 * Indexes the artwork that exists, from a map of file paths to addresses (what Vite's
 * import.meta.glob returns). Only the expected names count, in any case, with an accepted
 * extension; when several extensions are present, the first in ARTWORK_EXTENSIONS wins.
 */
export function indexArtwork(files: Readonly<Record<string, string>>): ArtworkIndex {
  const found = new Map<string, { url: string; rank: number }>()
  for (const [path, url] of Object.entries(files)) {
    const file = (path.split(/[\\/]/).pop() ?? '').toLowerCase()
    const dot = file.lastIndexOf('.')
    if (dot <= 0) continue
    const rank = (ARTWORK_EXTENSIONS as readonly string[]).indexOf(file.slice(dot + 1))
    if (rank < 0) continue
    const name = file.slice(0, dot)
    const current = found.get(name)
    if (!current || rank < current.rank) found.set(name, { url, rank })
  }
  const expected = expectedArtwork()
  return {
    find: (model, character, view) => found.get(artworkName(model, character, view))?.url ?? null,
    missing: expected.filter((name) => !found.has(name)),
    total: expected.length,
  }
}

/** A model from a URL parameter, or the recommended one. */
export function readModel(value: string | null): ModelId {
  return (
    MODELS.find((model) => String(model.id) === value)?.id ??
    MODELS.find((model) => model.recommended)?.id ??
    1
  )
}

export type ScreenId = 'perfil' | 'descoberta' | 'match' | 'jogo' | 'casal'

export const SCREENS: readonly { id: ScreenId; label: string }[] = [
  { id: 'perfil', label: 'Visualizar perfil' },
  { id: 'descoberta', label: 'Visualizar no Descobrir' },
  { id: 'match', label: 'Visualizar o match' },
  { id: 'jogo', label: 'Visualizar no jogo' },
  { id: 'casal', label: 'Visualizar no Modo Casal' },
]

/** A screen from a URL parameter, or the profile. */
export function readScreen(value: string | null): ScreenId {
  return SCREENS.find((screen) => screen.id === value)?.id ?? 'perfil'
}
