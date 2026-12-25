// Draws the avatar CONCEPT drafts for the client's review: the 12 avatars players choose from
// (src/lib/avatarStyles.ts), redrawn as adults in the burgundy-and-gold presentation. Original
// work, drawn here in code, fully clothed, with "RASCUNHO" on every picture. Each keeps what
// identifies its classic avatar (hair, beard, glasses, scarf), so a player's saved choice still
// looks like the same person. They are flat vector drafts of the direction (cast, clothes,
// colours, framing), NOT the final finish: the client chooses that separately (the developer's
// page /dev/avatar-preview).
//
// Concepts 01 (amber, feminine) and 02 (basil, masculine) are the two initial concepts, with a
// portrait and a full-body picture each; 03 to 12 are provisional portraits in the same direction.
//
//   node scripts/avatar-concepts.ts --out <folder>
//
// Writes into <folder>: svg/ (the sources), retratos/ (PNG, 1080 × 1350), corpo/ (PNG,
// 1024 × 1536), webp-640x800/<avatar id>.webp (the format the app would need, under 150 KB),
// three boards (PAINEL-*.png) and inventario.json (every file, its size and SHA-256). It never
// writes into src/: the app keeps its classic avatars until the client approves a look and
// someone switches it (docs/milestone-3/avatar-style-integration.md). Needs Chrome
// (tests/browser/chrome.ts finds it; CHROME_PATH overrides). Nothing leaves this computer.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { AVATAR_IDS, type AvatarId } from '../src/lib/avatarStyles.ts'
import { Chrome, findChrome, type Page } from '../tests/browser/chrome.ts'

const ROOT = join(import.meta.dirname, '..')

const C = {
  gold: '#d9b26a',
  goldLight: '#f2d99c',
  goldDeep: '#a9803f',
  wine: '#5a1426',
  night: '#1e050b',
  ivory: '#f4e8d3',
  shade: '#4a0f1e',
}

// --- Colours --------------------------------------------------------------------------------------

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** `a` moved `t` of the way towards `b`. */
function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = channels(a)
  const [r2, g2, b2] = channels(b)
  const part = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, '0')
  return `#${part(r1, r2)}${part(g1, g2)}${part(b1, b2)}`
}

const shadow = (colour: string, t = 0.3) => mix(colour, C.shade, t)
const light = (colour: string, t = 0.22) => mix(colour, '#fff4e2', t)

/** Draws `body` again mirrored across the face's centre line (x = 400). */
const mirrored = (body: string) => `${body}<g transform="translate(800 0) scale(-1 1)">${body}</g>`

// --- The cast -------------------------------------------------------------------------------------

type Hair =
  | 'longWavy'
  | 'shortCrop'
  | 'afro'
  | 'hijab'
  | 'shaved'
  | 'graySwept'
  | 'straightBangs'
  | 'pixie'
  | 'beanie'
  | 'bun'
  | 'locs'
  | 'grayBun'
type Beard = 'none' | 'stubble' | 'full' | 'goatee' | 'mustache'
type Top =
  | 'knit'
  | 'denim'
  | 'blouseV'
  | 'plumBlouse'
  | 'turtleneck'
  | 'cardigan'
  | 'trench'
  | 'zipJacket'
  | 'flannel'
  | 'openShirt'
  | 'roundTop'
  | 'redBlouse'

interface Look {
  id: AvatarId
  number: number
  feminine: boolean
  older: boolean
  skin: string
  eyes: string
  brows: string
  hair: Hair
  hairColour: string
  hairLight: string
  beard: Beard
  glasses: 'none' | 'roundGold' | 'catRed'
  earrings: 'none' | 'hoops' | 'studs' | 'pearls'
  top: Top
  topColour: string
  /** What the picture shows, in Portuguese: a proposal for profile.avatars. */
  description: string
  /** What it keeps from the classic avatar with the same id. */
  keeps: string
}

const LOOKS: Look[] = [
  {
    id: 'amber',
    number: 1,
    feminine: true,
    older: false,
    skin: '#efc3a1',
    eyes: '#5d7438',
    brows: '#6e2c17',
    hair: 'longWavy',
    hairColour: '#8a3517',
    hairLight: '#c8693a',
    beard: 'none',
    glasses: 'none',
    earrings: 'hoops',
    top: 'knit',
    topColour: '#2e5a45',
    description: 'Cabelo ruivo longo e ondulado, argolas douradas e tricô verde-garrafa',
    keeps: 'Cabelo ruivo ondulado e roupa verde',
  },
  {
    id: 'basil',
    number: 2,
    feminine: false,
    older: false,
    skin: '#c48a60',
    eyes: '#45291b',
    brows: '#1c1412',
    hair: 'shortCrop',
    hairColour: '#1d1513',
    hairLight: '#4a3a34',
    beard: 'stubble',
    glasses: 'none',
    earrings: 'none',
    top: 'denim',
    topColour: '#33506f',
    description: 'Cabelo escuro curto, barba por fazer e jaqueta jeans escura sobre camiseta preta',
    keeps: 'Cabelo escuro curto, barba por fazer e jaqueta jeans',
  },
  {
    id: 'cleo',
    number: 3,
    feminine: true,
    older: false,
    skin: '#7b4a2d',
    eyes: '#3a2113',
    brows: '#1d120d',
    hair: 'afro',
    hairColour: '#1f1410',
    hairLight: '#4b3326',
    beard: 'none',
    glasses: 'none',
    earrings: 'hoops',
    top: 'blouseV',
    topColour: '#b0493a',
    description: 'Black power arredondado, argolas douradas e blusa terracota de decote em V',
    keeps: 'Black power, argolas douradas e blusa coral',
  },
  {
    id: 'dune',
    number: 4,
    feminine: true,
    older: false,
    skin: '#e3b58f',
    eyes: '#573821',
    brows: '#3a2620',
    hair: 'hijab',
    hairColour: '#1f5a62',
    hairLight: '#3a8088',
    beard: 'none',
    glasses: 'none',
    earrings: 'none',
    top: 'plumBlouse',
    topColour: '#5b2848',
    description: 'Lenço azul-petróleo com broche dourado e blusa cor de ameixa',
    keeps: 'Lenço azul-petróleo e blusa cor de ameixa',
  },
  {
    id: 'ember',
    number: 5,
    feminine: false,
    older: false,
    skin: '#5c3826',
    eyes: '#2d190f',
    brows: '#140c09',
    hair: 'shaved',
    hairColour: '#140c09',
    hairLight: '#3a2a22',
    beard: 'full',
    glasses: 'none',
    earrings: 'none',
    top: 'turtleneck',
    topColour: '#e6d7bb',
    description: 'Cabeça raspada, barba cheia e suéter creme de gola alta',
    keeps: 'Cabeça raspada, barba cheia e gola alta creme',
  },
  {
    id: 'frost',
    number: 6,
    feminine: false,
    older: true,
    skin: '#eccab1',
    eyes: '#5c7590',
    brows: '#8f8883',
    hair: 'graySwept',
    hairColour: '#bdb7b2',
    hairLight: '#ebe7e3',
    beard: 'mustache',
    glasses: 'roundGold',
    earrings: 'none',
    top: 'cardigan',
    topColour: '#22304d',
    description: 'Cabelo grisalho, bigode, óculos redondos dourados e cardigã azul-marinho',
    keeps: 'Cabelo grisalho, bigode, óculos redondos e cardigã azul-marinho',
  },
  {
    id: 'grove',
    number: 7,
    feminine: true,
    older: false,
    skin: '#f0d0b5',
    eyes: '#2b1a12',
    brows: '#15100e',
    hair: 'straightBangs',
    hairColour: '#16110f',
    hairLight: '#4a403c',
    beard: 'none',
    glasses: 'none',
    earrings: 'studs',
    top: 'trench',
    topColour: '#b07f2e',
    description: 'Cabelo preto liso e comprido, franja reta e trench coat cor de mostarda',
    keeps: 'Cabelo preto comprido com franja e capa amarela',
  },
  {
    id: 'haze',
    number: 8,
    feminine: true,
    older: false,
    skin: '#f4d1bf',
    eyes: '#69492f',
    brows: '#6b4a3e',
    hair: 'pixie',
    hairColour: '#cf7393',
    hairLight: '#f0abc2',
    beard: 'none',
    glasses: 'none',
    earrings: 'studs',
    top: 'zipJacket',
    topColour: '#583b7c',
    description: 'Cabelo curtinho rosa, fones de ouvido no pescoço e jaqueta violeta',
    keeps: 'Cabelo curtinho rosa, fones de ouvido e roupa violeta',
  },
  {
    id: 'indie',
    number: 9,
    feminine: false,
    older: false,
    skin: '#eec2a2',
    eyes: '#5b7888',
    brows: '#9a4a24',
    hair: 'beanie',
    hairColour: '#a9502a',
    hairLight: '#d77d4c',
    beard: 'full',
    glasses: 'none',
    earrings: 'none',
    top: 'flannel',
    topColour: '#7a2230',
    description: 'Gorro vinho de pompom, barba ruiva e camisa xadrez',
    keeps: 'Gorro de pompom, barba ruiva e camisa xadrez',
  },
  {
    id: 'jet',
    number: 10,
    feminine: false,
    older: false,
    skin: '#a7714c',
    eyes: '#382217',
    brows: '#17100d',
    hair: 'bun',
    hairColour: '#1a1210',
    hairLight: '#4a3730',
    beard: 'goatee',
    glasses: 'none',
    earrings: 'none',
    top: 'openShirt',
    topColour: '#1d5560',
    description: 'Cabelo escuro preso em coque, cavanhaque e camisa azul-petróleo',
    keeps: 'Coque, cavanhaque e camisa azul-petróleo',
  },
  {
    id: 'koa',
    number: 11,
    feminine: true,
    older: false,
    skin: '#6d4229',
    eyes: '#382013',
    brows: '#1a100b',
    hair: 'locs',
    hairColour: '#22150f',
    hairLight: '#4e3526',
    beard: 'none',
    glasses: 'none',
    earrings: 'studs',
    top: 'roundTop',
    topColour: '#a5502b',
    description: 'Dreads longos, faixa mostarda no cabelo e blusa laranja queimado',
    keeps: 'Dreads, faixa amarela e roupa laranja',
  },
  {
    id: 'luna',
    number: 12,
    feminine: true,
    older: true,
    skin: '#d8a07b',
    eyes: '#4e3725',
    brows: '#8a8288',
    hair: 'grayBun',
    hairColour: '#b8b3b8',
    hairLight: '#e6e1e5',
    beard: 'none',
    glasses: 'catRed',
    earrings: 'pearls',
    top: 'redBlouse',
    topColour: '#9e2230',
    description: 'Coque grisalho, óculos vermelhos, colar e brincos de pérolas e blusa vermelha',
    keeps: 'Coque grisalho, óculos vermelhos, pérolas e blusa vermelha',
  },
]

// One concept per avatar a player can choose, in the app's order.
if (LOOKS.map((look) => look.id).join() !== AVATAR_IDS.join())
  throw new Error('The concepts must be the 12 avatars of src/lib/avatarStyles.ts, in order')

const INITIAL: readonly AvatarId[] = ['amber', 'basil']

function findLook(id: AvatarId): Look {
  const look = LOOKS.find((candidate) => candidate.id === id)
  if (!look) throw new Error(`No concept for ${id}`)
  return look
}

// --- The head (drawn in a portrait's coordinates, 800 × 1000; the full body scales it) ----------

function faceOutline(look: Look): string {
  return look.feminine
    ? 'M400,252 C462,252 522,296 526,382 C529,446 516,506 492,548 C468,590 434,614 400,616 C366,614 332,590 308,548 C284,506 271,446 274,382 C278,296 338,252 400,252 Z'
    : 'M400,246 C468,246 530,292 534,382 C537,452 530,512 512,556 C494,596 446,622 400,624 C354,622 306,596 288,556 C270,512 263,452 266,382 C270,292 332,246 400,246 Z'
}

function defs(look: Look): string {
  const skin = look.skin
  return `<radialGradient id="bg" cx="50%" cy="36%" r="78%"><stop offset="0" stop-color="#6e1a2c"/><stop offset="0.55" stop-color="#42101c"/><stop offset="1" stop-color="#1e050b"/></radialGradient>
<radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.goldLight}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.goldLight}" stop-opacity="0"/></radialGradient>
<linearGradient id="skin" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stop-color="${light(skin, 0.14)}"/><stop offset="0.55" stop-color="${skin}"/><stop offset="1" stop-color="${shadow(skin, 0.22)}"/></linearGradient>
<linearGradient id="cloth" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="${light(look.topColour, 0.12)}"/><stop offset="0.5" stop-color="${look.topColour}"/><stop offset="1" stop-color="${shadow(look.topColour, 0.4)}"/></linearGradient>
<linearGradient id="hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(look.hairColour, look.hairLight, 0.35)}"/><stop offset="0.6" stop-color="${look.hairColour}"/><stop offset="1" stop-color="${shadow(look.hairColour, 0.35)}"/></linearGradient>
<radialGradient id="iris" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="${light(look.eyes, 0.35)}"/><stop offset="0.7" stop-color="${look.eyes}"/><stop offset="1" stop-color="${shadow(look.eyes, 0.5)}"/></radialGradient>
<radialGradient id="blush" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#d4506e" stop-opacity="0.13"/><stop offset="1" stop-color="#d4506e" stop-opacity="0"/></radialGradient>
<radialGradient id="pearl" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="#f1e8dc"/><stop offset="1" stop-color="#bfb1a0"/></radialGradient>
<linearGradient id="goldMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.goldLight}"/><stop offset="0.5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDeep}"/></linearGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="softer" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
<pattern id="curls" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M5,14 a7,7 0 1,1 14,0" fill="none" stroke="${look.hairLight}" stroke-width="2" opacity="0.35"/><path d="M18,25 a6,6 0 1,1 12,0" fill="none" stroke="${look.hairLight}" stroke-width="1.6" opacity="0.25"/></pattern>
<pattern id="knit" width="22" height="30" patternUnits="userSpaceOnUse"><path d="M5,0 Q11,7.5 5,15 Q-1,22.5 5,30 M16,0 Q22,7.5 16,15 Q10,22.5 16,30" fill="none" stroke="${light(look.topColour, 0.4)}" stroke-width="1.5" opacity="0.28"/></pattern>
<pattern id="plaid" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="${look.topColour}"/><rect y="20" width="64" height="16" fill="#24283d" opacity="0.55"/><rect x="20" width="16" height="64" fill="#24283d" opacity="0.45"/><rect y="50" width="64" height="3" fill="${C.gold}" opacity="0.5"/><rect x="50" width="3" height="64" fill="${C.gold}" opacity="0.45"/><rect y="6" width="64" height="2" fill="#000" opacity="0.25"/><rect x="6" width="2" height="64" fill="#000" opacity="0.25"/></pattern>
<clipPath id="eyeClip"><path d="M318,444 C332,429 364,429 384,448 C368,458 334,458 318,444 Z"/></clipPath>`
}

function hairBack(look: Look): string {
  const fill = 'url(#hair)'
  const strand = (d: string, width = 4, opacity = 0.35) =>
    `<path d="${d}" fill="none" stroke="${look.hairLight}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`
  switch (look.hair) {
    case 'longWavy':
      return `<path d="M400,206 C318,206 246,262 236,350 C230,410 222,460 212,520 C204,570 222,610 210,660 C198,712 204,770 236,812 C258,842 296,858 340,852 C370,848 386,836 400,826 C414,836 430,848 460,852 C504,858 542,842 564,812 C596,770 602,712 590,660 C578,610 596,570 588,520 C578,460 570,410 564,350 C554,262 482,206 400,206 Z" fill="${fill}"/>${mirrored(strand('M258,420 C246,480 266,530 246,600 C230,660 244,720 262,790') + strand('M282,560 C270,620 290,680 276,760', 3, 0.25))}`
    case 'afro': {
      const points: string[] = []
      const bumps = 26
      for (let i = 0; i <= bumps; i++) {
        const a = (i / bumps) * Math.PI * 2
        const mid = ((i - 0.5) / bumps) * Math.PI * 2
        const x = 400 + 226 * Math.cos(a)
        const y = 336 + 218 * Math.sin(a)
        if (i === 0) points.push(`M${x.toFixed(1)},${y.toFixed(1)}`)
        else
          points.push(
            `Q${(400 + 256 * Math.cos(mid)).toFixed(1)},${(336 + 246 * Math.sin(mid)).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`,
          )
      }
      const d = `${points.join(' ')} Z`
      return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#curls)"/>`
    }
    case 'hijab':
      return `<path d="M400,198 C288,198 222,282 220,392 C218,486 236,560 262,620 C228,684 170,744 128,860 L672,860 C630,744 572,684 538,620 C564,560 582,486 580,392 C578,282 512,198 400,198 Z" fill="${fill}"/>`
    case 'straightBangs':
      return `<path d="M400,210 C298,210 240,276 238,372 L232,724 C232,766 258,796 300,804 L500,804 C542,796 568,766 568,724 L562,372 C560,276 502,210 400,210 Z" fill="${fill}"/>${mirrored(strand('M262,430 L256,760', 5, 0.25))}`
    case 'locs': {
      let locs = ''
      for (let i = -6; i <= 6; i++) {
        const x0 = 400 + i * 16
        const y0 = 262 + Math.abs(i) * 5
        const x1 = 400 + i * 31
        const bottom = 720 + ((i * 37 + 80) % 46)
        const d = `M${x0},${y0} C${x0 + i * 9},${y0 + 140} ${x1},${bottom - 220} ${x1},${bottom}`
        locs += `<path d="${d}" fill="none" stroke="${i % 2 ? look.hairColour : mix(look.hairColour, look.hairLight, 0.25)}" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${look.hairLight}" stroke-width="17" stroke-dasharray="1.6 22" opacity="0.45"/>`
      }
      return locs
    }
    default:
      return ''
  }
}

function neck(look: Look): string {
  const d = look.feminine
    ? 'M360,560 L356,716 Q400,734 444,716 L440,560 Z'
    : 'M342,560 L336,720 Q400,740 464,720 L458,560 Z'
  return `<path d="${d}" fill="${mix(look.skin, C.shade, 0.1)}"/>
<path d="M352,574 C372,622 428,622 448,574 L446,664 C420,684 380,684 354,664 Z" fill="${shadow(look.skin, 0.45)}" opacity="0.55" filter="url(#softer)"/>`
}

function ears(look: Look): string {
  if (look.hair === 'hijab') return ''
  const x = look.feminine ? 276 : 268
  const ring =
    look.earrings === 'hoops'
      ? `<circle cx="${x + 1}" cy="${492}" r="20" fill="none" stroke="url(#goldMetal)" stroke-width="4.5"/>`
      : look.earrings === 'studs'
        ? `<circle cx="${x + 2}" cy="468" r="5" fill="url(#goldMetal)"/>`
        : look.earrings === 'pearls'
          ? `<circle cx="${x + 2}" cy="472" r="7.5" fill="url(#pearl)"/>`
          : ''
  return mirrored(
    `<ellipse cx="${x}" cy="440" rx="${look.feminine ? 17 : 19}" ry="${look.feminine ? 32 : 35}" fill="${shadow(look.skin, 0.12)}"/><path d="M${x - 4},420 C${x - 10},432 ${x - 8},452 ${x},462" fill="none" stroke="${shadow(look.skin, 0.4)}" stroke-width="2.5" opacity="0.6"/>${ring}`,
  )
}

function face(look: Look): string {
  const skin = look.skin
  const dark = shadow(skin, 0.4)
  const hi = light(skin, 0.4)
  const older = look.older
    ? `<g fill="none" stroke="${dark}" stroke-width="2" opacity="0.32" stroke-linecap="round"><path d="M344,352 Q400,342 456,352"/><path d="M356,370 Q400,362 444,370"/>${mirrored('<path d="M372,532 C360,548 356,568 362,590"/><path d="M306,446 l-10,-4 M308,458 l-11,1"/>')}</g>`
    : ''
  return `<path d="${faceOutline(look)}" fill="url(#skin)"/>
<path d="M486,300 C530,350 534,440 520,500 C506,556 470,600 430,614 C470,580 494,520 500,460 C506,400 500,340 486,300 Z" fill="${dark}" opacity="0.45" filter="url(#soft)"/>
<ellipse cx="380" cy="328" rx="62" ry="30" fill="${hi}" opacity="0.28" filter="url(#soft)"/>
<ellipse cx="330" cy="486" rx="30" ry="18" fill="${hi}" opacity="0.22" filter="url(#soft)"/>
${mirrored(`<ellipse cx="376" cy="430" rx="16" ry="10" fill="${dark}" opacity="0.22" filter="url(#softer)"/>`)}
<ellipse cx="396" cy="${look.feminine ? 598 : 604}" rx="20" ry="8" fill="${hi}" opacity="0.26" filter="url(#softer)"/>
${look.feminine ? mirrored('<ellipse cx="326" cy="518" rx="38" ry="22" fill="url(#blush)"/>') : `<path d="M296,490 C312,520 330,534 350,538" fill="none" stroke="${dark}" stroke-width="10" opacity="0.18" filter="url(#softer)"/>`}
${older}`
}

function beard(look: Look): string {
  const colour = look.hairColour === '#a9502a' ? '#9a4520' : look.hairColour
  const texture = (d: string) =>
    `<path d="${d}" fill="none" stroke="${look.hairLight}" stroke-width="2" stroke-linecap="round" opacity="0.35"/>`
  switch (look.beard) {
    case 'stubble':
      return `<path d="M272,462 C276,540 320,618 400,626 C480,618 524,540 528,462 C516,500 500,526 470,540 C450,548 432,542 414,538 C404,536 396,536 386,538 C368,542 350,548 330,540 C300,526 284,500 272,462 Z" fill="${colour}" opacity="0.2"/>`
    case 'full':
      return `<path d="M264,420 C262,520 296,646 400,672 C504,646 538,520 536,420 C524,466 514,498 498,520 C474,542 452,550 430,548 C418,542 382,542 370,548 C348,550 326,542 302,520 C286,498 276,466 264,420 Z" fill="${colour}"/>${texture('M300,540 l6,18 M330,578 l4,20 M360,604 l2,20 M400,616 l0,22 M440,604 l-2,20 M470,578 l-4,20 M500,540 l-6,18 M320,520 l6,14 M480,520 l-6,14')}`
    case 'goatee':
      return `<path d="M372,598 C384,594 416,594 428,598 C432,620 420,644 400,648 C380,644 368,620 372,598 Z" fill="${colour}"/>`
    default:
      return ''
  }
}

function mustache(look: Look): string {
  const colour = look.hairColour === '#a9502a' ? '#9a4520' : look.hairColour
  switch (look.beard) {
    case 'full':
      return `<path d="M360,548 C374,530 426,530 440,548 C448,560 446,574 438,578 C420,566 380,566 362,578 C354,574 352,560 360,548 Z" fill="${colour}"/>`
    case 'goatee':
      return `<path d="M358,562 C374,546 426,546 442,562 L446,600 C442,606 436,606 434,600 L432,570 C414,561 386,561 368,570 L366,600 C364,606 358,606 354,600 Z" fill="${colour}"/>`
    case 'mustache':
      return `<path d="M358,556 C374,538 426,538 442,556 C446,566 438,571 431,568 C416,560 384,560 369,568 C362,571 354,566 358,556 Z" fill="${look.hairColour}"/><path d="M366,556 C384,546 416,546 434,556" fill="none" stroke="${look.hairLight}" stroke-width="2" opacity="0.5"/>`
    default:
      return ''
  }
}

function features(look: Look): string {
  const skin = look.skin
  const dark = shadow(skin, 0.5)
  const lash = look.older ? '#3a2420' : '#1f100d'
  const eyeY = 446
  const eye = `<path d="M318,444 C332,429 364,429 384,448 C368,458 334,458 318,444 Z" fill="#f2ebe4"/>
<g clip-path="url(#eyeClip)"><circle cx="353" cy="443" r="${look.feminine ? 12.5 : 12}" fill="url(#iris)" stroke="${shadow(look.eyes, 0.6)}" stroke-width="1.5"/><circle cx="353" cy="443" r="5.5" fill="#160a08"/><path d="M314,436 C336,424 366,426 388,444 L388,430 L314,430 Z" fill="${dark}" opacity="0.25"/></g>
<path d="M315,444 C330,427 364,427 386,447" fill="none" stroke="${lash}" stroke-width="${look.feminine ? 4.5 : 3.6}" stroke-linecap="round"/>
${look.feminine ? `<path d="M316,443 L307,436" stroke="${lash}" stroke-width="3" stroke-linecap="round"/>` : ''}
<path d="M322,449 C338,459 366,460 380,452" fill="none" stroke="${dark}" stroke-width="1.5" opacity="0.5"/>
<path d="M322,430 C336,416 364,415 380,428" fill="none" stroke="${dark}" stroke-width="2" opacity="0.5"/>
${look.feminine ? `<path d="M320,436 C334,420 364,419 384,440 C364,428 336,428 320,436 Z" fill="${mix(skin, '#6e2236', 0.35)}" opacity="0.45"/>` : ''}`
  const brow = look.feminine
    ? `<path d="M312,412 C328,394 358,390 386,404 C360,398 332,402 312,412 Z" fill="${look.brows}" stroke="${look.brows}" stroke-width="4" stroke-linejoin="round"/>`
    : `<path d="M308,414 C326,398 360,394 390,404 L390,412 C360,406 330,408 308,420 Z" fill="${look.brows}"/>`
  const lips = mix(skin, '#8c2638', look.feminine ? 0.5 : 0.25)
  const mouthY = look.feminine ? 566 : 572
  const mouth = look.feminine
    ? `<path d="M362,566 C374,560 386,552 394,556 L400,558 L406,556 C414,552 426,560 438,566 C420,569 380,569 362,566 Z" fill="${shadow(lips, 0.2)}"/>
<path d="M364,567 C380,570 420,570 436,567 C428,586 412,592 400,592 C388,592 372,586 364,567 Z" fill="${lips}"/>
<path d="M360,566 C380,571 420,571 440,565" fill="none" stroke="${shadow(lips, 0.55)}" stroke-width="2.2" stroke-linecap="round"/>
<ellipse cx="404" cy="578" rx="12" ry="4" fill="#fff" opacity="0.22"/>`
    : `<path d="M366,572 C380,567 392,564 400,567 C408,564 420,567 434,572 C420,574 380,574 366,572 Z" fill="${shadow(lips, 0.25)}"/>
<path d="M368,573 C384,576 416,576 432,573 C424,586 410,589 400,589 C390,589 376,586 368,573 Z" fill="${lips}"/>
<path d="M364,572 C380,576 420,576 436,571" fill="none" stroke="${shadow(lips, 0.55)}" stroke-width="2.2" stroke-linecap="round"/>`
  const noseBase = look.feminine ? 518 : 524
  const nose = `<path d="M408,452 C416,480 424,500 424,${noseBase - 2} L410,${noseBase - 4} C410,492 406,470 402,452 Z" fill="${dark}" opacity="0.32" filter="url(#softer)"/>
<path d="M${look.feminine ? 380 : 376},${noseBase} C388,${noseBase + 10} 396,${noseBase + 12} 400,${noseBase + 11} C404,${noseBase + 12} 412,${noseBase + 10} ${look.feminine ? 420 : 424},${noseBase}" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
${mirrored(`<ellipse cx="387" cy="${noseBase + 4}" rx="5" ry="3" fill="${dark}" opacity="0.55"/>`)}
<ellipse cx="398" cy="${noseBase - 6}" rx="7" ry="5" fill="${light(skin, 0.45)}" opacity="0.45"/>
<ellipse cx="400" cy="${noseBase + 16}" rx="20" ry="6" fill="${dark}" opacity="0.22" filter="url(#softer)"/>`
  return `${mirrored(eye + brow)}
<circle cx="349" cy="${eyeY - 6}" r="3.2" fill="#fff" opacity="0.9"/><circle cx="445" cy="${eyeY - 6}" r="3.2" fill="#fff" opacity="0.9"/>
${nose}
${mouth}
<ellipse cx="400" cy="${mouthY + 38}" rx="22" ry="6" fill="${dark}" opacity="0.25" filter="url(#softer)"/>`
}

function hairFront(look: Look): string {
  const fill = 'url(#hair)'
  const hl = look.hairLight
  const strand = (d: string, width = 3, opacity = 0.4) =>
    `<path d="${d}" fill="none" stroke="${hl}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`
  switch (look.hair) {
    case 'longWavy':
      return `<path d="M262,452 C252,320 316,214 406,212 C494,212 552,300 538,450 C532,400 520,356 498,326 C476,298 446,282 414,276 C404,296 380,312 348,322 C314,334 290,366 278,410 C272,428 266,440 262,452 Z" fill="${fill}"/>
<path d="M278,392 C262,460 262,540 272,600 C280,650 268,710 246,770 C300,744 318,690 310,630 C304,580 300,500 304,430 Z" fill="${fill}"/>
<path d="M522,388 C540,460 540,540 530,604 C522,660 538,720 560,770 C510,746 490,690 494,630 C498,570 500,490 496,420 Z" fill="${fill}"/>
${strand('M414,276 C380,300 330,318 298,384')}${strand('M424,236 C474,248 512,290 526,360')}${strand('M398,226 C348,236 300,272 284,344', 2.5, 0.3)}${strand('M290,470 C284,540 296,600 280,680')}${strand('M512,470 C518,540 506,610 524,690')}`
    case 'shortCrop':
      return `<path d="M266,430 C262,350 276,280 312,244 C344,212 384,200 422,202 C478,206 526,240 538,300 C544,340 540,390 534,430 C528,400 522,372 510,350 C494,330 462,318 420,316 C378,314 336,320 310,336 C290,352 276,388 266,430 Z" fill="${fill}"/>
${mirrored(`<path d="M270,404 L290,398 L292,452 L282,458 Z" fill="${look.hairColour}" opacity="0.85"/><path d="M300,346 C304,336 312,330 322,326" fill="none" stroke="${look.hairLight}" stroke-width="2" opacity="0.3"/>`)}
${strand('M330,300 C360,262 420,240 480,254', 3, 0.35)}${strand('M350,320 C380,290 430,278 476,288', 2.5, 0.25)}`
    case 'afro':
      return `<path d="M272,440 C262,320 320,240 400,236 C480,240 538,320 528,440 C520,380 500,336 466,314 C446,304 424,300 400,300 C376,300 354,304 334,314 C300,336 280,380 272,440 Z" fill="${fill}"/><path d="M272,440 C262,320 320,240 400,236 C480,240 538,320 528,440 C520,380 500,336 466,314 C446,304 424,300 400,300 C376,300 354,304 334,314 C300,336 280,380 272,440 Z" fill="url(#curls)"/>`
    case 'hijab': {
      const ring = `M400,214 C300,214 244,292 242,392 C240,480 262,560 304,620 C336,664 368,684 400,688 C432,684 464,664 496,620 C538,560 560,480 558,392 C556,292 500,214 400,214 Z M400,264 C338,264 290,312 288,394 C286,472 310,548 350,596 C368,616 384,624 400,626 C416,624 432,616 450,596 C490,548 514,472 512,394 C510,312 462,264 400,264 Z`
      return `<path d="M300,598 C312,680 300,760 250,860 L550,860 C500,760 488,680 500,598 C470,650 440,672 400,674 C360,672 330,650 300,598 Z" fill="${fill}"/>
<path d="${ring}" fill="${fill}" fill-rule="evenodd"/>
<path d="M400,264 C338,264 290,312 288,394 C286,472 310,548 350,596 C368,616 384,624 400,626 C416,624 432,616 450,596 C490,548 514,472 512,394 C510,312 462,264 400,264 Z" fill="none" stroke="${shadow(look.hairColour, 0.45)}" stroke-width="9"/>
<g fill="none" stroke="${hl}" stroke-width="3" opacity="0.35" stroke-linecap="round"><path d="M262,420 C262,500 282,560 316,612"/><path d="M538,420 C538,500 518,560 484,612"/><path d="M330,680 C334,740 320,800 290,850"/><path d="M470,680 C466,740 480,800 510,850"/><path d="M330,240 C370,226 430,226 470,240"/></g>
<circle cx="508" cy="640" r="11" fill="url(#goldMetal)"/><circle cx="508" cy="640" r="5" fill="${C.goldLight}"/>`
    }
    case 'shaved':
      return `<path d="M276,380 C276,300 330,248 400,248 C470,248 524,300 524,380 C500,330 456,306 400,304 C344,306 300,330 276,380 Z" fill="${look.hairColour}" opacity="0.16"/>
<ellipse cx="372" cy="288" rx="44" ry="16" fill="${light(look.skin, 0.5)}" opacity="0.4" filter="url(#softer)"/>`
    case 'graySwept':
      return `<path d="M268,430 C262,360 270,300 300,262 C330,228 370,214 410,214 C466,216 510,240 532,290 C542,320 542,380 534,430 C528,400 522,370 512,350 C504,326 494,306 470,296 C450,300 430,296 412,286 C390,296 366,300 340,300 C312,310 290,350 280,390 Z" fill="${fill}"/>
${mirrored(`<path d="M268,430 C268,410 272,392 278,380 L292,384 L290,450 Z" fill="${look.hairColour}" opacity="0.7"/>`)}
${strand('M322,290 C360,252 430,236 500,262', 3, 0.5)}${strand('M300,330 C330,290 380,274 430,272', 2.5, 0.4)}`
    case 'straightBangs': {
      let fringe = ''
      for (let x = 512; x >= 288; x -= 16) fringe += ` L${x},${x % 32 === 0 ? 398 : 390}`
      return `<path d="M266,430 C260,300 320,222 400,220 C480,222 540,300 534,430 C530,410 526,396 522,392${fringe} L278,392 C274,396 270,410 266,430 Z" fill="${fill}"/>
${mirrored(`<path d="M270,392 L262,706 C282,696 300,684 308,664 L302,420 Z" fill="${fill}"/>`)}
${strand('M300,300 C340,268 460,268 500,300', 8, 0.3)}`
    }
    case 'pixie':
      return `<path d="M268,440 C256,330 300,236 394,226 C470,220 530,270 540,350 C544,384 540,416 534,446 C528,410 518,380 502,360 C496,372 484,380 470,380 C474,366 470,352 462,342 C452,358 436,366 420,366 C424,352 420,340 412,332 C398,350 376,358 354,356 C360,344 360,334 356,326 C338,344 316,356 294,358 C284,380 274,410 268,440 Z" fill="${fill}"/>
${strand('M330,262 C360,240 420,232 470,250')}${strand('M310,300 C340,280 380,270 420,272', 2.5, 0.3)}${strand('M450,280 C480,290 506,316 520,350', 2.5, 0.3)}`
    case 'beanie': {
      let ribs = ''
      for (let x = 282; x <= 518; x += 18) ribs += `<path d="M${x},346 L${x},398" />`
      let body = ''
      for (let x = 290; x <= 510; x += 22)
        body += `<path d="M${x},340 C${x + (x - 400) * 0.08},290 ${400 + (x - 400) * 0.6},236 ${400 + (x - 400) * 0.35},214" />`
      return `${mirrored(`<path d="M270,372 L296,372 C294,400 294,430 294,474 C282,468 274,440 270,410 Z" fill="${look.hairColour}"/>`)}
<path d="M272,358 C262,276 320,206 400,202 C480,206 538,276 528,358 Z" fill="#7a1a2a"/>
<g fill="none" stroke="#4e0f1a" stroke-width="2" opacity="0.6">${body}</g>
<path d="M262,346 C320,330 480,330 538,346 L540,392 C480,378 320,378 260,392 Z" fill="#8f2333"/>
<g fill="none" stroke="#5a1220" stroke-width="2.4" opacity="0.65">${ribs}</g>
<path d="M262,346 C320,330 480,330 538,346" fill="none" stroke="${C.goldLight}" stroke-width="2" opacity="0.35"/>
<circle cx="400" cy="186" r="34" fill="#e9dcc6"/><circle cx="388" cy="176" r="12" fill="#fff" opacity="0.35"/>`
    }
    case 'bun':
      return `<circle cx="400" cy="200" r="42" fill="${fill}"/>${strand('M372,190 C384,170 410,166 426,180', 3, 0.4)}
<path d="M266,430 C260,330 300,250 360,226 C390,216 420,216 450,224 C510,244 544,320 534,430 C528,390 520,360 506,340 C480,318 440,312 400,312 C360,312 320,320 296,340 C280,360 272,390 266,430 Z" fill="${fill}"/>
<path d="M370,236 C380,230 420,230 430,236" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>
${strand('M310,330 C330,280 370,250 394,240')}${strand('M490,330 C470,280 430,250 406,240')}${strand('M350,316 C362,280 384,256 398,244', 2.5, 0.3)}`
    case 'locs': {
      const front = (x: number, bottom: number) =>
        `<rect x="${x - 10}" y="380" width="20" height="${bottom - 380}" rx="10" fill="${look.hairColour}"/><path d="M${x - 9},430 Q${x},435 ${x + 9},430 M${x - 9},480 Q${x},485 ${x + 9},480 M${x - 9},530 Q${x},535 ${x + 9},530 M${x - 9},580 Q${x},585 ${x + 9},580 M${x - 9},630 Q${x},635 ${x + 9},630 M${x - 9},680 Q${x},685 ${x + 9},680" fill="none" stroke="${hl}" stroke-width="1.6" opacity="0.45"/>`
      return `<path d="M270,430 C262,320 316,236 400,232 C484,236 538,320 530,430 C524,400 514,370 498,352 L302,352 C286,370 276,400 270,430 Z" fill="${fill}"/>
${strand('M320,300 C350,260 400,250 440,256', 3, 0.3)}
<path d="M282,352 C330,330 470,330 518,352 L516,382 C470,362 330,362 284,382 Z" fill="#d1a12f"/>
<path d="M290,362 l14,-8 l14,8 l14,-8 l14,8 l14,-8 l14,8 l14,-8 l14,8 l14,-8 l14,8 l14,-8 l14,8 l14,-8 l14,8 l14,-8" fill="none" stroke="#8a6416" stroke-width="2.5" opacity="0.7"/>
${mirrored(front(276, 760) + front(298, 720))}`
    }
    case 'grayBun':
      return `<circle cx="400" cy="214" r="46" fill="${fill}"/><path d="M370,206 C380,186 414,182 428,198 C436,212 426,228 408,226" fill="none" stroke="${hl}" stroke-width="3" opacity="0.5"/>
<path d="M268,430 C260,320 318,236 400,232 C482,236 540,320 532,430 C526,390 512,350 486,326 C460,306 430,300 400,300 C370,300 340,306 314,326 C288,350 274,390 268,430 Z" fill="${fill}"/>
${strand('M300,360 C320,300 360,270 400,266', 3, 0.5)}${strand('M500,360 C480,300 440,270 400,266', 3, 0.5)}${strand('M320,330 C340,296 370,280 396,276', 2, 0.35)}`
  }
}

function glasses(look: Look): string {
  if (look.glasses === 'roundGold')
    return `${mirrored('<circle cx="352" cy="446" r="31" fill="#fff" fill-opacity="0.07" stroke="url(#goldMetal)" stroke-width="3.5"/><path d="M321,440 L274,430" stroke="url(#goldMetal)" stroke-width="3"/>')}<path d="M383,442 Q400,432 417,442" fill="none" stroke="url(#goldMetal)" stroke-width="3.5"/>`
  if (look.glasses === 'catRed')
    return `${mirrored('<path d="M318,428 C332,416 372,418 386,432 C390,454 378,472 352,474 C328,474 314,458 314,442 C310,434 304,424 298,414 C308,420 314,424 318,428 Z" fill="#fff" fill-opacity="0.07" stroke="#b3202f" stroke-width="5" stroke-linejoin="round"/><path d="M300,420 L276,428" stroke="#b3202f" stroke-width="4"/>')}<path d="M386,438 Q400,430 414,438" fill="none" stroke="#b3202f" stroke-width="5"/>`
  return ''
}

// --- The bust (portraits) -------------------------------------------------------------------------

function bust(look: Look): string {
  const base = look.feminine
    ? 'M150,1000 C150,880 200,780 290,748 C320,738 345,728 358,712 L442,712 C455,728 480,738 510,748 C600,780 650,880 650,1000 Z'
    : 'M100,1000 C104,860 170,770 280,742 C312,734 334,724 344,712 L456,712 C466,724 488,734 520,742 C630,770 696,860 700,1000 Z'
  const top = look.topColour
  const dark = shadow(top, 0.35)
  const rim = `<path d="${look.feminine ? 'M160,960 C166,866 214,782 290,752' : 'M112,960 C120,856 180,776 280,746'}" fill="none" stroke="${C.goldLight}" stroke-width="3" opacity="0.35"/>`
  const fold = `<path d="M${look.feminine ? 540 : 580},800 C${look.feminine ? 600 : 640},860 ${look.feminine ? 620 : 670},930 ${look.feminine ? 630 : 680},1000 L${look.feminine ? 560 : 600},1000 Z" fill="${dark}" opacity="0.45" filter="url(#soft)"/>`
  const skinV = (d: string) =>
    `<path d="${d}" fill="${mix(look.skin, C.shade, 0.1)}"/><path d="M372,738 C384,744 392,746 398,746 M428,738 C416,744 408,746 402,746" fill="none" stroke="${shadow(look.skin, 0.4)}" stroke-width="2" opacity="0.4"/>`
  let detail = ''
  switch (look.top) {
    case 'knit':
      detail = `<path d="${base}" fill="url(#knit)"/><path d="M352,708 C366,742 434,742 448,708 L462,714 C446,766 354,766 338,714 Z" fill="${dark}"/>
<g stroke="${light(top, 0.3)}" stroke-width="1.5" opacity="0.35">${Array.from({ length: 11 }, (_, i) => `<path d="M${346 + i * 10.8},${720 + Math.sin((i / 10) * Math.PI) * 26} l0,10"/>`).join('')}</g>
<path d="M372,760 C382,800 418,800 428,760" fill="none" stroke="url(#goldMetal)" stroke-width="1.8"/><path d="M400,798 l7,10 l-7,12 l-7,-12 Z" fill="url(#goldMetal)"/>`
      break
    case 'denim':
      detail = `<path d="M352,714 L448,714 C452,764 446,830 440,1000 L360,1000 C354,830 348,764 352,714 Z" fill="#1a181c"/>
<path d="M346,716 C364,746 436,746 454,716" fill="none" stroke="#0e0d10" stroke-width="7"/>
${mirrored(`<path d="M350,712 C330,716 300,728 284,742 L326,826 L370,772 Z" fill="${dark}"/><path d="M296,744 L330,812 L364,774" fill="none" stroke="#c9a46a" stroke-width="2" stroke-dasharray="6 5" opacity="0.75"/><path d="M362,780 L348,1000" fill="none" stroke="#c9a46a" stroke-width="2" stroke-dasharray="6 5" opacity="0.7"/><path d="M214,860 L318,860 L318,900 L266,914 L214,900 Z" fill="${dark}" opacity="0.6"/><path d="M220,866 L312,866 L312,896 L266,908 L220,896 Z" fill="none" stroke="#c9a46a" stroke-width="2" stroke-dasharray="5 4" opacity="0.7"/><circle cx="266" cy="902" r="6" fill="url(#goldMetal)"/>`)}`
      break
    case 'blouseV':
      detail = `${skinV('M356,710 L400,812 L444,710 Z')}<g fill="none" stroke="${light(top, 0.45)}" stroke-width="6" opacity="0.25" filter="url(#softer)"><path d="M250,820 C280,880 290,940 284,1000"/><path d="M520,800 C540,860 560,930 556,1000"/></g><path d="M356,710 L400,812 L444,710" fill="none" stroke="${dark}" stroke-width="5"/>`
      break
    case 'plumBlouse':
      detail = ''
      break
    case 'turtleneck':
      detail = `<path d="M336,640 C334,690 340,722 334,750 C370,770 430,770 466,750 C460,722 466,690 464,640 C430,658 370,658 336,640 Z" fill="url(#cloth)"/>
<path d="M338,660 C372,678 428,678 462,660" fill="none" stroke="${shadow(top, 0.3)}" stroke-width="3" opacity="0.6"/>
<path d="M444,668 C452,700 452,730 446,752" fill="none" stroke="${shadow(top, 0.4)}" stroke-width="10" opacity="0.35" filter="url(#softer)"/>`
      break
    case 'cardigan':
      detail = `<path d="M336,714 L400,900 L464,714 Z" fill="#efe9df"/>
${mirrored(`<path d="M348,712 L372,772 L398,728 Z" fill="#f8f3ea" stroke="#cfc6b8" stroke-width="2"/><path d="M336,714 L400,900" fill="none" stroke="${shadow(top, 0.25)}" stroke-width="16"/><circle cx="376" cy="830" r="0" fill="none"/>`)}
<circle cx="400" cy="930" r="7" fill="url(#goldMetal)"/><circle cx="400" cy="975" r="7" fill="url(#goldMetal)"/>`
      break
    case 'trench':
      detail = `<path d="M354,712 L400,840 L446,712 Z" fill="#17121a"/>
${mirrored(`<path d="M354,712 L300,736 C270,760 250,800 240,860 L312,904 L392,842 Z" fill="${shadow(top, 0.15)}"/><path d="M300,738 C272,762 254,800 244,856" fill="none" stroke="${light(top, 0.35)}" stroke-width="3" opacity="0.5"/><circle cx="330" cy="950" r="9" fill="#3a2a14"/>`)}`
      break
    case 'zipJacket':
      detail = `<path d="M344,690 C344,720 340,740 336,758 C370,772 430,772 464,758 C460,740 456,720 456,690 C430,706 370,706 344,690 Z" fill="${shadow(top, 0.15)}"/>
<path d="M400,768 L400,1000" stroke="url(#goldMetal)" stroke-width="4"/><rect x="394" y="772" width="12" height="30" rx="4" fill="url(#goldMetal)"/>`
      break
    case 'flannel':
      detail = `<path d="${base}" fill="url(#plaid)"/><path d="${base}" fill="url(#cloth)" opacity="0.35"/>
<path d="M362,712 C380,744 420,744 438,712 Z" fill="#ece4d6"/>
${mirrored('<path d="M346,708 L364,786 L400,736 Z" fill="#6a1c28" stroke="#24283d" stroke-width="2"/>')}
<path d="M400,744 L400,1000" stroke="#24283d" stroke-width="3" opacity="0.6"/><circle cx="400" cy="820" r="6" fill="#e9dcc6"/><circle cx="400" cy="900" r="6" fill="#e9dcc6"/>`
      break
    case 'openShirt':
      detail = `${skinV('M360,710 L400,800 L440,710 Z')}${mirrored(`<path d="M352,708 L366,792 L400,752 L362,712 Z" fill="${light(top, 0.12)}" stroke="${dark}" stroke-width="2"/>`)}<path d="M400,800 L400,1000" stroke="${dark}" stroke-width="3"/><circle cx="400" cy="860" r="5" fill="${light(top, 0.5)}"/><circle cx="400" cy="930" r="5" fill="${light(top, 0.5)}"/>`
      break
    case 'roundTop':
      detail = `${skinV('M348,712 C360,772 440,772 452,712 Z')}<path d="M348,712 C360,772 440,772 452,712" fill="none" stroke="${dark}" stroke-width="5"/><path d="M376,744 C384,784 416,784 424,744" fill="none" stroke="url(#goldMetal)" stroke-width="1.8"/><circle cx="400" cy="786" r="6" fill="url(#goldMetal)"/>`
      break
    case 'redBlouse':
      detail = `${skinV('M350,712 C364,750 436,750 450,712 Z')}<path d="M350,712 C364,750 436,750 450,712" fill="none" stroke="${dark}" stroke-width="5"/>${Array.from(
        { length: 13 },
        (_, i) => {
          const t = i / 12
          const x = 356 + t * 88
          const y = 724 + Math.sin(t * Math.PI) * 36
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="url(#pearl)"/>`
        },
      ).join('')}`
      break
  }
  return `<path d="${base}" fill="url(#cloth)"/>${detail}${fold}${rim}`
}

/** Things behind the neck: the headphones' band. */
function behind(look: Look): string {
  if (look.hair === 'pixie')
    return '<path d="M312,704 C314,640 486,640 488,704" fill="none" stroke="#1f1a22" stroke-width="13" stroke-linecap="round"/>'
  return ''
}

/** Things worn in front of everything: headphones, the locs in front, a scarf's drape. */
function front(look: Look): string {
  if (look.hair === 'pixie')
    return `${mirrored(`<g transform="rotate(-24 314 704)"><ellipse cx="314" cy="704" rx="30" ry="38" fill="#231d27"/><ellipse cx="314" cy="704" rx="19" ry="26" fill="#3a3040"/><ellipse cx="314" cy="704" rx="24" ry="32" fill="none" stroke="url(#goldMetal)" stroke-width="2.5"/></g>`)}`
  return ''
}

// --- Whole pictures -------------------------------------------------------------------------------

function draftMark(x: number, y: number, text: string): string {
  const width = text.length * 13 + 40
  return `<rect x="${x - width / 2}" y="${y - 26}" width="${width}" height="38" rx="19" fill="${C.night}" opacity="0.6"/><text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="19" letter-spacing="4" fill="${C.goldLight}">${text}</text>`
}

function portrait(look: Look): string {
  const n = String(look.number).padStart(2, '0')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
<defs>${defs(look)}</defs>
<rect width="800" height="1000" fill="url(#bg)"/>
<ellipse cx="400" cy="430" rx="330" ry="330" fill="url(#halo)"/>
<g transform="translate(0 14)">${hairBack(look)}</g>
${behind(look)}
<g transform="translate(0 14)">${neck(look)}</g>
${bust(look)}
<g transform="translate(0 14)">${ears(look)}
${face(look)}
${beard(look)}
${features(look)}
${mustache(look)}
${hairFront(look)}
${glasses(look)}</g>
${front(look)}
<rect x="22" y="22" width="756" height="956" rx="26" fill="none" stroke="${C.gold}" stroke-opacity="0.75" stroke-width="2.5"/>
${draftMark(400, 958, `RASCUNHO · CONCEITO ${n}`)}
</svg>`
}

/** The head's pieces, placed at a full body's scale. */
function placedHead(look: Look, scale: number, top: number, pieces: string): string {
  const skullTop = look.feminine ? 252 : 246
  const tx = 400 - 400 * scale
  const ty = top - skullTop * scale
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale})">${pieces}</g>`
}

function fullBodyAmber(look: Look): string {
  const s = 0.38
  const head = (pieces: string) => placedHead(look, s, 128, pieces)
  const top = look.topColour
  const torso =
    'M384,300 C368,308 344,314 326,320 C314,326 312,346 314,368 C316,396 322,420 330,440 C338,456 344,468 346,484 L454,484 C456,468 462,456 470,440 C478,420 484,396 486,368 C488,346 486,326 474,320 C456,314 432,308 416,300 C406,305 394,305 384,300 Z'
  const sleeve =
    'M326,320 C310,324 300,338 298,360 C296,396 292,432 288,470 C284,520 278,580 272,634 L272,652 L296,654 C298,606 302,560 306,520 C310,480 316,440 330,384 Z'
  const hand =
    'M272,650 C266,668 268,694 278,708 C286,716 298,712 300,700 C302,686 300,668 296,654 Z'
  const shoe = 'M300,1094 C294,1110 300,1124 322,1126 C346,1128 374,1126 382,1116 L380,1094 Z'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200">
<defs>${defs(look)}</defs>
<rect width="800" height="1200" fill="url(#bg)"/>
<ellipse cx="400" cy="560" rx="360" ry="520" fill="url(#halo)"/>
<ellipse cx="400" cy="1128" rx="170" ry="16" fill="#000" opacity="0.35" filter="url(#softer)"/>
${head(hairBack(look) + neck(look))}
${mirrored(`<path d="${sleeve}" fill="url(#cloth)"/><path d="M272,636 L296,638 L296,654 L272,652 Z" fill="${shadow(top, 0.2)}"/><path d="${hand}" fill="${look.skin}"/><path d="M278,692 l2,14 M287,694 l1,14" stroke="${shadow(look.skin, 0.4)}" stroke-width="1.5"/>`)}
<path d="${torso}" fill="url(#cloth)"/><path d="${torso}" fill="url(#knit)"/>
<path d="M384,300 C392,314 408,314 416,300" fill="none" stroke="${shadow(top, 0.35)}" stroke-width="6"/>
<path d="M462,340 C478,380 480,420 468,464" fill="none" stroke="${shadow(top, 0.5)}" stroke-width="14" opacity="0.35" filter="url(#softer)"/>
<path d="M392,312 C396,332 404,332 408,312" fill="none" stroke="url(#goldMetal)" stroke-width="1"/>
<path d="M346,468 L454,468 C462,498 472,528 480,560 C486,600 490,660 494,720 L508,1100 L416,1100 L406,700 C403,662 401,636 400,616 C399,636 397,662 394,700 L384,1100 L292,1100 L306,720 C310,660 314,600 320,560 C328,528 338,498 346,468 Z" fill="#17121a"/>
<path d="M332,640 L318,1092 M468,640 L482,1092" fill="none" stroke="#3a3040" stroke-width="2" opacity="0.6"/>
<path d="M344,468 L456,468 L458,486 L342,486 Z" fill="#0e0a0c"/><rect x="390" y="469" width="20" height="16" rx="2" fill="none" stroke="url(#goldMetal)" stroke-width="3"/>
${mirrored(`<path d="${shoe}" fill="#120d10"/><path d="M314,1112 C334,1108 356,1108 372,1112" fill="none" stroke="#fff" stroke-width="2" opacity="0.25"/>`)}
${head(ears(look) + face(look) + beard(look) + features(look) + mustache(look) + hairFront(look) + glasses(look))}
<path d="M324,324 C310,352 304,400 298,456" fill="none" stroke="${C.goldLight}" stroke-width="2.5" opacity="0.35"/>
<rect x="22" y="22" width="756" height="1156" rx="26" fill="none" stroke="${C.gold}" stroke-opacity="0.75" stroke-width="2.5"/>
${draftMark(400, 1166, 'RASCUNHO · CONCEITO 01 · CORPO INTEIRO')}
</svg>`
}

function fullBodyBasil(look: Look): string {
  const s = 0.37
  const head = (pieces: string) => placedHead(look, s, 110, pieces)
  const top = look.topColour
  const sleeve =
    'M300,304 C282,308 270,322 268,344 C266,390 264,440 262,480 C258,530 252,580 250,630 L250,648 L280,652 C282,610 286,560 290,510 C292,470 294,420 296,376 Z'
  const hand =
    'M251,648 C244,668 246,694 256,708 C264,718 278,716 282,704 C286,690 284,668 280,652 Z'
  const boot =
    'M304,1086 L388,1086 L390,1110 C390,1122 380,1128 362,1128 L312,1128 C298,1128 294,1118 298,1106 Z'
  const jacket =
    'M378,282 C358,290 326,298 300,304 C280,310 272,328 274,352 C278,420 286,490 292,566 L508,566 C514,490 522,420 526,352 C528,328 520,310 500,304 C474,298 442,290 422,282 Z'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200">
<defs>${defs(look)}</defs>
<rect width="800" height="1200" fill="url(#bg)"/>
<ellipse cx="400" cy="560" rx="360" ry="520" fill="url(#halo)"/>
<ellipse cx="400" cy="1128" rx="170" ry="16" fill="#000" opacity="0.35" filter="url(#softer)"/>
${head(hairBack(look) + neck(look))}
<path d="M294,560 L506,560 C512,610 514,660 510,710 L494,1092 L414,1092 L404,710 C402,680 401,650 400,626 C399,650 398,680 396,710 L386,1092 L306,1092 L290,710 C286,660 288,610 294,560 Z" fill="#2a2a31"/>
<path d="M346,650 L346,1088 M454,650 L454,1088" fill="none" stroke="#45454e" stroke-width="2" opacity="0.6"/>
${mirrored(`<path d="${boot}" fill="#5a3a26"/><path d="M300,1104 L388,1104" stroke="#3a2416" stroke-width="3"/><path d="M310,1092 C328,1098 352,1098 372,1094" fill="none" stroke="#fff" stroke-width="2" opacity="0.2"/>`)}
${mirrored(`<path d="${sleeve}" fill="url(#cloth)"/><path d="M250,632 L281,636 L280,652 L250,648 Z" fill="${shadow(top, 0.25)}"/><path d="M288,480 C284,530 280,570 280,610" fill="none" stroke="#c9a46a" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.6"/><path d="${hand}" fill="${look.skin}"/><path d="M258,692 l2,14 M267,694 l1,14" stroke="${shadow(look.skin, 0.4)}" stroke-width="1.5"/>`)}
<path d="${jacket}" fill="url(#cloth)"/>
<path d="M380,284 C388,296 412,296 420,284 L434,310 L428,566 L372,566 L366,310 Z" fill="#1a181c"/>
<path d="M380,284 C390,300 410,300 420,284" fill="none" stroke="#0e0d10" stroke-width="4"/>
${mirrored(`<path d="M378,282 C364,286 346,292 332,300 L354,344 L376,316 Z" fill="${shadow(top, 0.2)}"/><path d="M366,316 L372,566" fill="none" stroke="#c9a46a" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.7"/><path d="M314,360 L362,360 L362,382 L338,388 L314,382 Z" fill="${shadow(top, 0.2)}"/><path d="M317,364 L359,364 L359,379 L338,384 L317,379 Z" fill="none" stroke="#c9a46a" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.7"/><circle cx="338" cy="382" r="3.5" fill="url(#goldMetal)"/><path d="M290,548 L370,548 L372,566 L292,566 Z" fill="${shadow(top, 0.25)}"/>`)}
<path d="M492,330 C508,390 510,470 502,552" fill="none" stroke="${shadow(top, 0.5)}" stroke-width="14" opacity="0.3" filter="url(#softer)"/>
${head(ears(look) + face(look) + beard(look) + features(look) + mustache(look) + hairFront(look) + glasses(look))}
<path d="M298,310 C284,340 278,390 276,450" fill="none" stroke="${C.goldLight}" stroke-width="2.5" opacity="0.35"/>
<rect x="22" y="22" width="756" height="1156" rx="26" fill="none" stroke="${C.gold}" stroke-opacity="0.75" stroke-width="2.5"/>
${draftMark(400, 1166, 'RASCUNHO · CONCEITO 02 · CORPO INTEIRO')}
</svg>`
}

// --- Boards ---------------------------------------------------------------------------------------

const serif = `font-family="Georgia, 'Times New Roman', serif"`
const sans = `font-family="'Segoe UI', Arial, sans-serif"`

function boardFrame(width: number, height: number, title: string, subtitle: string, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs><radialGradient id="board" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#3a0c18"/><stop offset="1" stop-color="#14030a"/></radialGradient></defs>
<rect width="${width}" height="${height}" fill="url(#board)"/>
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="30" fill="none" stroke="${C.gold}" stroke-opacity="0.6" stroke-width="2"/>
<text x="80" y="118" ${serif} font-size="54" fill="${C.goldLight}">${title}</text>
<text x="80" y="170" ${sans} font-size="26" fill="${C.ivory}" opacity="0.85">${subtitle}</text>
${body}
<text x="${width - 80}" y="${height - 56}" text-anchor="end" ${sans} font-size="22" fill="${C.gold}" opacity="0.9">RASCUNHO · aguarda a aprovação do cliente · desenho vetorial, não é o acabamento final</text>
</svg>`
}

const image = (href: string, x: number, y: number, w: number, h: number) =>
  `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`

function boardInitial(urls: Record<string, string>): string {
  const swatches = [
    ['#6e1a2c', 'Vinho'],
    ['#42101c', 'Bordô profundo'],
    [C.gold, 'Dourado'],
    [C.goldLight, 'Dourado claro'],
    [C.ivory, 'Marfim'],
  ]
    .map(
      ([colour, name], i) =>
        `<rect x="${1880}" y="${300 + i * 120}" width="90" height="90" rx="14" fill="${colour}" stroke="${C.gold}" stroke-opacity="0.5"/><text x="1990" y="${355 + i * 120}" ${sans} font-size="24" fill="${C.ivory}">${name}</text>`,
    )
    .join('')
  const block = (x: number, look: Look, label: string) =>
    `${image(urls[`${look.id}-retrato`] ?? '', x, 240, 400, 500)}${image(urls[`${look.id}-corpo`] ?? '', x + 430, 240, 400, 600)}
<text x="${x}" y="900" ${serif} font-size="34" fill="${C.goldLight}">${label}</text>
<text x="${x}" y="944" ${sans} font-size="22" fill="${C.ivory}" opacity="0.85">${look.description}</text>
<text x="${x}" y="978" ${sans} font-size="20" fill="${C.ivory}" opacity="0.6">Mantém do avatar atual: ${look.keeps.toLowerCase()}</text>`
  return boardFrame(
    2400,
    1160,
    'Avatares — os dois conceitos iniciais',
    'Direção feminina e masculina: retrato (4:5) e corpo inteiro (2:3), apresentação em vinho e dourado',
    `${block(80, findLook('amber'), 'Conceito 01 · feminino · amber')}${block(960, findLook('basil'), 'Conceito 02 · masculino · basil')}
<text x="1880" y="270" ${sans} font-size="24" fill="${C.goldLight}">Paleta</text>${swatches}
<text x="1880" y="960" ${sans} font-size="20" fill="${C.ivory}" opacity="0.7">Adultos, roupa completa,</text><text x="1880" y="990" ${sans} font-size="20" fill="${C.ivory}" opacity="0.7">fundo liso, lê bem pequeno</text>`,
  )
}

function boardCast(urls: Record<string, string>): string {
  const cells = LOOKS.map((look, i) => {
    const col = i % 6
    const row = Math.floor(i / 6)
    const x = 80 + col * 380
    const y = 230 + row * 600
    const status = INITIAL.includes(look.id) ? 'inicial' : 'provisório'
    return `${image(urls[`${look.id}-retrato`] ?? '', x, y, 340, 425)}
<text x="${x}" y="${y + 466}" ${serif} font-size="28" fill="${C.goldLight}">${String(look.number).padStart(2, '0')} · ${look.id}</text>
<text x="${x}" y="${y + 500}" ${sans} font-size="20" fill="${status === 'inicial' ? C.gold : C.ivory}" opacity="0.9">${status === 'inicial' ? 'Conceito inicial' : 'Rascunho provisório'} · ${look.feminine ? 'feminino' : 'masculino'}</text>`
  }).join('')
  return boardFrame(
    2400,
    1500,
    'Avatares — o elenco de 12, na mesma direção',
    'Cada um mantém o que identifica o avatar atual com o mesmo nome; a escolha salva de cada jogador continua valendo',
    cells,
  )
}

function boardContinuity(urls: Record<string, string>, classic: Record<string, string>): string {
  const cells = LOOKS.map((look, i) => {
    const col = i % 4
    const row = Math.floor(i / 4)
    const x = 80 + col * 570
    const y = 230 + row * 400
    return `${image(classic[look.id] ?? '', x, y + 40, 200, 200)}<text x="${x + 100}" y="${y + 270}" text-anchor="middle" ${sans} font-size="18" fill="${C.ivory}" opacity="0.7">atual</text>
<path d="M${x + 222},${y + 140} l40,0 m-12,-12 l12,12 l-12,12" fill="none" stroke="${C.gold}" stroke-width="3"/>
${image(urls[`${look.id}-retrato`] ?? '', x + 280, y, 232, 290)}<text x="${x + 396}" y="${y + 320}" text-anchor="middle" ${sans} font-size="18" fill="${C.goldLight}">conceito ${String(look.number).padStart(2, '0')} · ${look.id}</text>`
  }).join('')
  return boardFrame(
    2400,
    1500,
    'Avatares — atual e conceito, lado a lado',
    'O cabelo, a barba, os óculos e o lenço continuam; a roupa e a apresentação ficam adultas, em vinho e dourado',
    cells,
  )
}

// --- Drawing them ---------------------------------------------------------------------------------

function option(name: string): string | null {
  const index = process.argv.indexOf(name)
  return index > 0 ? (process.argv[index + 1] ?? null) : null
}

const out = option('--out')
if (!out) throw new Error('Pass --out <folder>: the drafts never go into src/')
if (!relative(join(ROOT, 'src'), join(out)).startsWith('..'))
  throw new Error('The drafts never go into src/')
const chromePath = findChrome()
if (!chromePath) throw new Error('Chrome is needed: set CHROME_PATH')
for (const folder of ['svg', 'retratos', 'corpo', 'webp-640x800'])
  mkdirSync(join(out, folder), { recursive: true })

async function render(
  page: Page,
  svg: string,
  width: number,
  height: number,
  type: string,
  quality = 1,
) {
  const url = await page.evaluate<string>(`(async () => {
    const image = new Image()
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(svg)})
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = ${width}
    canvas.height = ${height}
    canvas.getContext('2d').drawImage(image, 0, 0, ${width}, ${height})
    return canvas.toDataURL(${JSON.stringify(type)}, ${quality})
  })()`)
  if (!url.startsWith(`data:${type};base64,`)) throw new Error(`Chrome made no ${type}`)
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
}

const written: { file: string; bytes: number; sha256: string; what: string }[] = []
function save(file: string, data: string | Buffer, what: string) {
  writeFileSync(join(out as string, file), data)
  const bytes = typeof data === 'string' ? Buffer.byteLength(data) : data.length
  written.push({
    file,
    bytes,
    sha256: createHash('sha256').update(data).digest('hex'),
    what,
  })
}

const dataUrl = (png: Buffer) => `data:image/png;base64,${png.toString('base64')}`

const chrome = await Chrome.launch(chromePath)
try {
  const page = await chrome.newPage()
  const urls: Record<string, string> = {}
  for (const look of LOOKS) {
    const n = String(look.number).padStart(2, '0')
    const status = INITIAL.includes(look.id) ? 'conceito inicial' : 'rascunho provisório'
    const svg = portrait(look)
    save(`svg/${n}-${look.id}-retrato.svg`, svg, `Fonte vetorial, ${status}`)
    const png = await render(page, svg, 1080, 1350, 'image/png')
    save(`retratos/${n}-${look.id}-retrato.png`, png, `Retrato 1080 × 1350, ${status}`)
    urls[`${look.id}-retrato`] = dataUrl(await render(page, svg, 540, 675, 'image/png'))
    let quality = 0.86
    let webp = await render(page, svg, 640, 800, 'image/webp', quality)
    while (webp.length > 140 * 1024 && quality > 0.5) {
      quality -= 0.06
      webp = await render(page, svg, 640, 800, 'image/webp', quality)
    }
    if (webp.length >= 150 * 1024) throw new Error(`${look.id}.webp is ${webp.length} bytes`)
    save(
      `webp-640x800/${look.id}.webp`,
      webp,
      `Formato do app (640 × 800, WebP), ${status}; NÃO está no app`,
    )
    if (INITIAL.includes(look.id)) {
      const body = look.id === 'amber' ? fullBodyAmber(look) : fullBodyBasil(look)
      save(`svg/${n}-${look.id}-corpo.svg`, body, 'Fonte vetorial, conceito inicial')
      const bodyPng = await render(page, body, 1024, 1536, 'image/png')
      save(
        `corpo/${n}-${look.id}-corpo.png`,
        bodyPng,
        'Corpo inteiro 1024 × 1536, conceito inicial',
      )
      urls[`${look.id}-corpo`] = dataUrl(await render(page, body, 512, 768, 'image/png'))
    }
    console.log(
      `${n} ${look.id}: retrato${INITIAL.includes(look.id) ? ' + corpo' : ''}, webp ${(webp.length / 1024).toFixed(1)} KB`,
    )
  }
  const classic: Record<string, string> = {}
  for (const id of AVATAR_IDS) {
    const svg = readFileSync(join(ROOT, 'src/assets/avatars', `${id}.svg`), 'utf8')
    classic[id] = dataUrl(await render(page, svg, 400, 400, 'image/png'))
  }
  save(
    'PAINEL-1-conceitos-iniciais.png',
    await render(page, boardInitial(urls), 2400, 1160, 'image/png'),
    'Painel: os dois conceitos iniciais',
  )
  save(
    'PAINEL-2-elenco-12.png',
    await render(page, boardCast(urls), 2400, 1500, 'image/png'),
    'Painel: os 12, iniciais e provisórios',
  )
  save(
    'PAINEL-3-atual-e-conceito.png',
    await render(page, boardContinuity(urls, classic), 2400, 1500, 'image/png'),
    'Painel: avatar atual ao lado do conceito',
  )
} finally {
  await chrome.close()
}

const inventory = {
  made: new Date().toISOString(),
  by: 'scripts/avatar-concepts.ts',
  status:
    'Rascunhos. Nada foi aprovado pelo cliente. O app continua com os avatares clássicos (SELECTED_AVATAR_STYLE = classic).',
  concepts: LOOKS.map((look) => ({
    number: look.number,
    avatarId: look.id,
    kind: INITIAL.includes(look.id) ? 'conceito inicial' : 'rascunho provisório',
    presentation: look.feminine ? 'feminino' : 'masculino',
    description: look.description,
    keepsFromClassic: look.keeps,
    needsClientApproval: true,
  })),
  files: written,
}
writeFileSync(join(out, 'inventario.json'), `${JSON.stringify(inventory, null, 2)}\n`)
console.log(`${written.length} files and inventario.json in ${out}`)
