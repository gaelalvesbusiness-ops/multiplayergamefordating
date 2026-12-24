import {
  CircleUserRound,
  Clock,
  Compass,
  Globe,
  Heart,
  HeartHandshake,
  Languages,
  MapPin,
  MessagesSquare,
  Sparkles,
  Spade,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import logo from '@/assets/logo.svg'
import { portraitCaption, portraitFrame } from '@/components/profile/portraitStyles'
import { SpinningWheel } from '@/components/truthOrDare/SpinningWheel'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { ArtFrame, DraftMark } from './art'
import { ISABELA, RAFAEL, findCharacter, type CharacterId, type ModelId } from './content'

// Phone-sized copies of the app's screens, drawn with the app's own styles and Brazilian
// Portuguese texts, with the preview's characters in place of the current avatars. Nothing on
// them works: they only show how a style would look.

type Tab = 'descobrir' | 'matches' | 'jogar' | 'amigos' | 'perfil'

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'descobrir', label: 'Descobrir', icon: Compass },
  { id: 'matches', label: 'Matches', icon: HeartHandshake },
  { id: 'jogar', label: 'Jogar', icon: Spade },
  { id: 'amigos', label: 'Amigos', icon: Users },
  { id: 'perfil', label: 'Perfil', icon: CircleUserRound },
]

/**
 * A phone, with the app's header and bottom navigation around a screen, and optionally a dialog
 * over all of it.
 */
export function PhoneFrame({
  tab,
  overlay,
  children,
}: {
  tab: Tab
  overlay?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="relative w-[390px] shrink-0 rounded-[46px] bg-velvet-950 p-3 shadow-card ring-1 ring-champagne/30">
      <div className="relative flex h-[790px] flex-col overflow-hidden rounded-[36px] velvet-sky">
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <img src={logo} alt="" className="size-9" />
            <div className="leading-none">
              <p className="font-display text-base font-semibold text-white">Multiplayergame</p>
              <p className="font-display text-xs text-champagne italic">for dating</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-xs font-semibold text-velvet-100 ring-1 ring-white/15">
            <Globe aria-hidden className="size-3.5" /> PT
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden px-4 pt-2 pb-24">{children}</div>
        <nav className="absolute inset-x-3 bottom-3 grid grid-cols-5 rounded-[28px] bg-velvet-950/85 px-1 py-2 ring-1 ring-white/10 backdrop-blur-md">
          {TABS.map(({ id, label, icon: Icon }) => (
            <span
              key={id}
              className={cn(
                'grid justify-items-center gap-0.5 text-[11px] font-semibold',
                id === tab ? 'text-champagne' : 'text-velvet-200',
              )}
            >
              <Icon aria-hidden className="size-5" />
              {label}
            </span>
          ))}
        </nav>
        {overlay && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-velvet-950/80 p-5 backdrop-blur-sm">
            {overlay}
          </div>
        )}
        <DraftMark />
      </div>
    </div>
  )
}

function Title({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-display text-3xl font-semibold tracking-tight text-white">{title}</h2>
      <p className="mt-1 text-velvet-200">{text}</p>
    </div>
  )
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2 text-sm text-velvet-100">
      <Icon aria-hidden className="size-4 shrink-0 text-champagne" />
      {children}
    </li>
  )
}

/** The profile: the player card, their facts and the profile's buttons. */
export function ProfileScreen({ model, character }: { model: ModelId; character: CharacterId }) {
  const person = findCharacter(character)
  return (
    <PhoneFrame tab="perfil">
      <Title title="Perfil" text="Como as outras pessoas veem você." />
      <figure className={cn(portraitFrame, 'mx-auto w-64')}>
        <ArtFrame model={model} character={character} view="retrato" />
        <figcaption className={portraitCaption}>
          {person.name}, {person.age}
        </figcaption>
      </figure>
      <ul className="mx-auto mt-5 grid w-64 gap-2">
        <Fact icon={MapPin}>{person.place}</Fact>
        <Fact icon={Languages}>Fala {person.languages.toLowerCase()}</Fact>
        <Fact icon={Clock}>{person.availability}</Fact>
      </ul>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button type="button" size="sm">
          Editar perfil
        </Button>
        <Button type="button" size="sm" variant="secondary">
          Trocar avatar
        </Button>
      </div>
    </PhoneFrame>
  )
}

/** Discover's content: someone's card, to like or skip. */
function DiscoverContent({ model, character }: { model: ModelId; character: CharacterId }) {
  const person = findCharacter(character)
  return (
    <>
      <Title title="Descobrir" text="Conheça novos jogadores." />
      <figure className={cn(portraitFrame, 'mx-auto w-[19rem]')}>
        <ArtFrame model={model} character={character} view="retrato" />
        <figcaption className={cn(portraitCaption, 'pt-16')}>
          <span className="block text-2xl">
            {person.name}, {person.age}
          </span>
          <span className="mt-1 flex items-center gap-1.5 font-sans text-sm font-normal text-velvet-100">
            <MapPin aria-hidden className="size-3.5 text-champagne" /> {person.place}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 font-sans text-sm font-normal text-velvet-100">
            <Languages aria-hidden className="size-3.5 text-champagne" /> Vocês falam português
          </span>
        </figcaption>
      </figure>
      <div className="mt-5 flex items-end justify-center gap-6">
        <span className="grid justify-items-center gap-1 text-xs font-semibold text-velvet-200">
          <span className="grid size-14 place-items-center rounded-full bg-ivory text-ink shadow-card ring-1 ring-ivory-edge">
            <X aria-hidden className="size-6" />
          </span>
          Pular
        </span>
        <span className="grid justify-items-center gap-1 text-xs font-semibold text-velvet-200">
          <span className="grid size-16 place-items-center rounded-full passion-gradient text-white shadow-glow ring-1 ring-champagne/30">
            <Heart aria-hidden className="size-7 fill-current" />
          </span>
          Curtir
        </span>
      </div>
    </>
  )
}

/** Discover. */
export function DiscoverScreen({ model, character }: { model: ModelId; character: CharacterId }) {
  return (
    <PhoneFrame tab="descobrir">
      <DiscoverContent model={model} character={character} />
    </PhoneFrame>
  )
}

function MatchPortrait({
  model,
  character,
  className,
}: {
  model: ModelId
  character: CharacterId
  className: string
}) {
  return (
    <div className={cn(portraitFrame, 'w-32 shrink-0', className)}>
      <ArtFrame model={model} character={character} view="retrato" />
    </div>
  )
}

/** A new match: the announcement over Discover, as the app shows it. */
export function MatchScreen({ model }: { model: ModelId }) {
  return (
    <PhoneFrame
      tab="descobrir"
      overlay={
        <div
          data-surface="ivory"
          className="grid w-full gap-5 rounded-card bg-ivory p-6 text-center text-ink shadow-card ring-1 ring-champagne/40"
        >
          <div className="flex items-center justify-center">
            <MatchPortrait model={model} character="feminino" className="-rotate-3" />
            <span
              aria-hidden
              className="relative z-10 -mx-4 grid size-12 shrink-0 place-items-center rounded-full bg-wine font-romance text-2xl text-champagne italic shadow-card ring-4 ring-ivory"
            >
              &amp;
            </span>
            <MatchPortrait model={model} character="masculino" className="rotate-3" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-wine">
              É recíproco!
            </h2>
            <p className="mt-2 text-lg">Você e {RAFAEL.name} se curtiram.</p>
          </div>
          <div className="grid gap-2">
            <Button type="button">Ver match</Button>
            <Button type="button" variant="secondary">
              Agora não
            </Button>
          </div>
        </div>
      }
    >
      <DiscoverContent model={model} character="masculino" />
    </PhoneFrame>
  )
}

function Seat({
  model,
  character,
  name,
  status,
  active,
}: {
  model: ModelId
  character: CharacterId
  name: string
  status: string
  active: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2.5 rounded-card p-2',
        active
          ? 'bg-ivory text-ink shadow-card ring-2 ring-champagne'
          : 'bg-white/6 ring-1 ring-white/10',
      )}
    >
      <span
        className={cn(
          'block size-11 shrink-0 rounded-full ring-2',
          active ? 'ring-champagne' : 'ring-white/30',
        )}
      >
        <ArtFrame model={model} character={character} view="retrato" round />
      </span>
      <div className="min-w-0">
        <p className={cn('text-sm leading-tight font-semibold', !active && 'text-white')}>{name}</p>
        <p className={cn('text-sm', active ? 'text-ink-muted' : 'text-velvet-200')}>{status}</p>
      </div>
    </div>
  )
}

/** A game for two: Verdade ou Desafio, with both characters at the table. */
export function GameScreen({ model }: { model: ModelId }) {
  return (
    <PhoneFrame tab="jogar">
      <div className="flex items-center gap-3">
        <div className={cn(portraitFrame, 'w-14 shrink-0')}>
          <ArtFrame model={model} character="masculino" view="retrato" compact />
        </div>
        <div className="grid min-w-0 gap-0.5">
          <p className="text-sm font-semibold text-velvet-200">Com {RAFAEL.name} · Seu match</p>
          <h2 className="font-display text-2xl leading-tight font-semibold text-white">
            Verdade ou Desafio
          </h2>
          <p className="text-sm text-velvet-100">
            Rodada 3 de 10 · <span className="font-semibold text-champagne">Sua vez</span>
          </p>
        </div>
      </div>
      <div className="relative mt-3 h-80">
        <div
          aria-hidden
          className="absolute inset-x-2 bottom-1 h-14 rounded-[50%] bg-radial from-champagne/25 via-wine/30 to-transparent blur-sm"
        />
        <div className="absolute bottom-0 left-0 w-28">
          <ArtFrame
            model={model}
            character="feminino"
            view="corpo"
            className="ring-1 ring-champagne/30"
          />
        </div>
        <div className="absolute right-0 bottom-0 w-28">
          <ArtFrame
            model={model}
            character="masculino"
            view="corpo"
            className="ring-1 ring-champagne/30"
          />
        </div>
        <div className="absolute top-1 left-1/2 w-36 -translate-x-1/2">
          <SpinningWheel
            segments={[
              'truth',
              'dare',
              'surprise',
              'special',
              'partner_choice',
              'couples_challenge',
            ]}
            result={null}
            spin={false}
          />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Seat
          model={model}
          character="feminino"
          name={`${ISABELA.name} (você)`}
          status="Sua vez"
          active
        />
        <Seat
          model={model}
          character="masculino"
          name={RAFAEL.name}
          status="Esperando"
          active={false}
        />
      </div>
      <Button type="button" fullWidth className="mt-3">
        Girar a roleta
      </Button>
    </PhoneFrame>
  )
}

function Activity({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <li className="flex items-center gap-3 rounded-card bg-ivory px-3 py-2.5 text-ink shadow-card ring-1 ring-ivory-edge">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-wine text-champagne">
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm leading-snug text-ink-muted">{text}</span>
      </span>
    </li>
  )
}

/** Modo Casal: the couple's own dashboard, with the app's texts. */
export function CoupleScreen({ model }: { model: ModelId }) {
  return (
    <PhoneFrame tab="jogar">
      <div className="relative overflow-hidden rounded-card bg-velvet-950/60 p-4 ring-1 ring-champagne/25">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-wine/50 blur-3xl"
        />
        <div className="relative flex items-end justify-center gap-1">
          <div className="w-28 -rotate-2">
            <ArtFrame
              model={model}
              character="feminino"
              view="corpo"
              className="ring-1 ring-champagne/40"
            />
          </div>
          <div className="w-28 rotate-2">
            <ArtFrame
              model={model}
              character="masculino"
              view="corpo"
              className="ring-1 ring-champagne/40"
            />
          </div>
          <span
            aria-hidden
            className="absolute bottom-3 left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full bg-wine text-champagne shadow-glow ring-2 ring-velvet-950"
          >
            <HeartHandshake className="size-5" />
          </span>
        </div>
        <div className="relative mt-3 grid gap-1 text-center">
          <p className="text-xs font-semibold tracking-wide text-champagne uppercase">Modo Casal</p>
          <h2 className="font-display text-2xl leading-tight font-semibold text-white">
            {ISABELA.name} &amp; {RAFAEL.name}
          </h2>
          <p className="text-sm text-velvet-200">No Modo Casal desde 12 de dezembro de 2026</p>
          <p className="flex items-center justify-center gap-2 text-sm text-velvet-100">
            <span aria-hidden className="size-2 rounded-full bg-online" /> {RAFAEL.name} está no
            Modo Casal agora
          </p>
        </div>
      </div>
      <h3 className="mt-3 mb-2 font-display text-xl font-semibold text-white">Jogar juntos</h3>
      <ul className="grid gap-2">
        <Activity
          icon={MessagesSquare}
          title="Entre Nós"
          text="Respondam cada um no seu tempo e descubram onde pensam igual."
        />
        <Activity
          icon={Spade}
          title="Verdade ou Desafio"
          text="A roleta para dois, com o desafio para casais quando estiverem juntos."
        />
        <Activity
          icon={Sparkles}
          title="Desafios para casais"
          text="Atividades para fazer juntos, no mesmo lugar, uma de cada vez."
        />
      </ul>
    </PhoneFrame>
  )
}
