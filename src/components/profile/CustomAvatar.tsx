import { useId } from 'react'
import {
  BACKGROUNDS,
  EYE_COLORS,
  HAIR_COLORS,
  OUTFIT_COLORS,
  SKIN_TONES,
  USUAL_LOOK,
  type AvatarLook,
} from '@/lib/avatarParts'
import { cn } from '@/lib/cn'
import { portraitShape } from './portraitStyles'

/**
 * A custom avatar from the avatar creator, drawn from its parts: head and shoulders, always
 * clothed, in the portraits' 4:5 shape. Placeholder art, flat shapes and colours, to be replaced
 * by the client's illustrations (lib/avatarParts.ts). Put it in an element with `portraitFrame`,
 * as AvatarPicture.
 */
export function CustomAvatar({ look, label }: { look: AvatarLook; label: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const skin = SKIN_TONES[look.skin] ?? SKIN_TONES[USUAL_LOOK.skin] ?? '#c98d63'
  const hair = HAIR_COLORS[look.hair_color] ?? '#3b2417'
  const outfit = OUTFIT_COLORS[look.outfit_color] ?? '#a3172f'
  const [top, bottom] = BACKGROUNDS[look.background] ?? ['#a3172f', '#4a0a17']
  const skinShade = mix(skin, '#000000', 0.18)

  return (
    <svg
      viewBox="0 0 400 500"
      role="img"
      aria-label={label}
      className={cn(portraitShape, 'block bg-velvet-900')}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${id}-sheen`} cx="0.35" cy="0.2" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${id}-bg)`} />
      <circle cx="200" cy="210" r="170" fill="#ffffff" opacity="0.06" />

      <HairBack style={look.hair} colour={hair} />
      <Outfit style={look.outfit} colour={outfit} sheen={`url(#${id}-sheen)`} />
      {/* The neck, and the shadow under the chin. */}
      <rect x="168" y="290" width="64" height="118" rx="24" fill={skin} />
      <path d="M168 312 Q200 346 232 312 L232 300 L168 300 Z" fill={skinShade} opacity="0.45" />
      <OutfitFront style={look.outfit} colour={outfit} sheen={`url(#${id}-sheen)`} />

      <ellipse cx="118" cy="226" rx="14" ry="24" fill={skin} />
      <ellipse cx="282" cy="226" rx="14" ry="24" fill={skin} />
      <ellipse cx="120" cy="228" rx="6" ry="12" fill={skinShade} opacity="0.35" />
      <ellipse cx="280" cy="228" rx="6" ry="12" fill={skinShade} opacity="0.35" />
      <Face shape={look.face} skin={skin} />
      <ellipse cx="156" cy="262" rx="18" ry="10" fill="#c0392b" opacity="0.1" />
      <ellipse cx="244" cy="262" rx="18" ry="10" fill="#c0392b" opacity="0.1" />

      <FacialHair style={look.facial_hair} colour={hair} />
      <Eyes shape={look.eyes} colour={EYE_COLORS[look.eye_color] ?? '#6b3f22'} skin={skin} />
      <Brows shape={look.brows} colour={mix(hair, '#000000', 0.25)} />
      <path
        d="M200 234 Q195 258 189 266 Q200 274 211 266"
        fill="none"
        stroke={skinShade}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      <Mouth shape={look.mouth} />
      <HairFront style={look.hair} colour={hair} />
      <Accessory kind={look.accessory} />
    </svg>
  )
}

/** `colour` moved towards `other` by `amount` (0 to 1). Both as #rrggbb. */
function mix(colour: string, other: string, amount: number): string {
  const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
  const from = channels(colour)
  const to = channels(other)
  return (
    '#' +
    from
      .map((value, index) =>
        Math.round(value + ((to[index] ?? value) - value) * amount)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

/** Draws `shape` on the left, and its mirror image on the right. */
function Mirrored({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <g transform="translate(400 0) scale(-1 1)">{children}</g>
    </>
  )
}

const FACES: Record<string, string> = {
  oval: 'M118 214 C118 140 156 112 200 112 C244 112 282 140 282 214 C282 286 244 324 200 324 C156 324 118 286 118 214 Z',
  round:
    'M112 220 C112 150 150 120 200 120 C250 120 288 150 288 220 C288 284 250 318 200 318 C150 318 112 284 112 220 Z',
  square:
    'M118 146 Q118 114 150 114 L250 114 Q282 114 282 146 L282 262 Q282 316 200 322 Q118 316 118 262 Z',
  heart:
    'M114 184 C114 126 158 112 200 112 C242 112 286 126 286 184 C286 252 244 314 200 324 C156 314 114 252 114 184 Z',
}

function Face({ shape, skin }: { shape: string; skin: string }) {
  return <path d={FACES[shape] ?? FACES.oval} fill={skin} />
}

function Eyes({ shape, colour, skin }: { shape: string; colour: string; skin: string }) {
  const lid = mix(skin, '#000000', 0.2)
  const white = '#fbf7f2'
  let eye
  switch (shape) {
    case 'round':
      eye = (
        <>
          <ellipse cx="168" cy="222" rx="15" ry="13" fill={white} />
          <circle cx="168" cy="223" r="8" fill={colour} />
          <circle cx="168" cy="223" r="3.6" fill="#120c0a" />
          <circle cx="171" cy="220" r="1.8" fill="#ffffff" />
          <path d="M152 219 Q168 204 184 219" fill="none" stroke="#1b1414" strokeWidth="2.6" />
        </>
      )
      break
    case 'hooded':
      eye = (
        <>
          <path d="M150 224 Q168 210 186 224 Q168 235 150 224 Z" fill={white} />
          <circle cx="168" cy="224" r="7" fill={colour} />
          <circle cx="168" cy="224" r="3.2" fill="#120c0a" />
          <path d="M147 222 Q168 204 189 222 Q168 214 147 222 Z" fill={lid} />
          <path d="M149 223 Q168 212 187 223" fill="none" stroke="#1b1414" strokeWidth="2.4" />
        </>
      )
      break
    case 'monolid':
      eye = (
        <>
          <path d="M150 224 Q168 215 186 223 Q168 232 150 224 Z" fill={white} />
          <circle cx="168" cy="224" r="6.4" fill={colour} />
          <circle cx="168" cy="224" r="3" fill="#120c0a" />
          <path d="M149 223 Q168 213 188 222" fill="none" stroke="#1b1414" strokeWidth="2.6" />
        </>
      )
      break
    default:
      eye = (
        <>
          <path d="M150 223 Q168 208 186 223 Q168 236 150 223 Z" fill={white} />
          <circle cx="168" cy="223" r="7" fill={colour} />
          <circle cx="168" cy="223" r="3.2" fill="#120c0a" />
          <circle cx="170.5" cy="220.5" r="1.6" fill="#ffffff" />
          <path d="M149 222 Q168 206 187 222" fill="none" stroke="#1b1414" strokeWidth="2.6" />
        </>
      )
  }
  return <Mirrored>{eye}</Mirrored>
}

const BROWS: Record<string, { d: string; width: number }> = {
  soft: { d: 'M150 196 Q168 186 187 193', width: 6 },
  straight: { d: 'M149 194 L188 191', width: 6 },
  arched: { d: 'M149 198 Q164 180 188 191', width: 5 },
  bold: { d: 'M148 196 Q168 183 189 192', width: 9 },
}

function Brows({ shape, colour }: { shape: string; colour: string }) {
  const brow = BROWS[shape] ?? BROWS.soft
  return (
    <Mirrored>
      <path
        d={brow?.d}
        fill="none"
        stroke={colour}
        strokeWidth={brow?.width}
        strokeLinecap="round"
      />
    </Mirrored>
  )
}

function Mouth({ shape }: { shape: string }) {
  const lips = '#b4535a'
  switch (shape) {
    case 'soft':
      return <path d="M182 289 Q200 300 218 289 Q200 293 182 289 Z" fill={lips} />
    case 'grin':
      return (
        <>
          <path d="M174 283 Q200 314 226 283 Q200 290 174 283 Z" fill="#5a1a20" />
          <path d="M180 285 Q200 296 220 285 Q200 290 180 285 Z" fill="#fbf7f2" />
        </>
      )
    case 'calm':
      return (
        <path
          d="M184 291 Q200 294 216 291"
          fill="none"
          stroke={lips}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      )
    default:
      return <path d="M176 285 Q200 307 224 285 Q200 295 176 285 Z" fill={lips} />
  }
}

function FacialHair({ style, colour }: { style: string; colour: string }) {
  switch (style) {
    case 'stubble':
      return (
        <path
          d="M128 258 Q140 330 200 336 Q260 330 272 258 Q244 300 200 302 Q156 300 128 258 Z"
          fill={colour}
          opacity="0.28"
        />
      )
    case 'beard':
      return (
        <path
          d="M122 236 Q124 346 200 352 Q276 346 278 236 Q264 292 230 298 Q200 284 170 298 Q136 292 122 236 Z"
          fill={colour}
        />
      )
    case 'moustache':
      return (
        <path
          d="M172 278 Q187 266 200 274 Q213 266 228 278 Q214 284 200 279 Q186 284 172 278 Z"
          fill={colour}
        />
      )
    default:
      return null
  }
}

function HairBack({ style, colour }: { style: string; colour: string }) {
  switch (style) {
    case 'long':
      return (
        <path
          d="M104 204 Q98 104 200 96 Q302 104 296 204 L302 420 Q250 444 200 434 Q150 444 98 420 Z"
          fill={colour}
        />
      )
    case 'waves':
      return (
        <path
          d="M104 200 Q98 102 200 96 Q302 102 296 200 Q308 282 290 340 Q308 392 282 432 Q240 446 200 438 Q160 446 118 432 Q92 392 110 340 Q92 282 104 200 Z"
          fill={colour}
        />
      )
    case 'bob':
      return (
        <path
          d="M102 204 Q98 98 200 94 Q302 98 298 204 L294 322 Q250 340 200 336 Q150 340 106 322 Z"
          fill={colour}
        />
      )
    case 'braids':
      return (
        <g fill={colour}>
          {[0, 1, 2, 3, 4, 5].map((step) => (
            <g key={step}>
              <ellipse cx="116" cy={268 + step * 30} rx="16" ry="18" />
              <ellipse cx="284" cy={268 + step * 30} rx="16" ry="18" />
            </g>
          ))}
        </g>
      )
    case 'afro':
      return <circle cx="200" cy="176" r="132" fill={colour} />
    case 'curly':
      return (
        <g fill={colour}>
          {[
            [116, 200],
            [284, 200],
            [112, 246],
            [288, 246],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="24" />
          ))}
        </g>
      )
    case 'bun':
      return <circle cx="200" cy="94" r="34" fill={colour} />
    default:
      return null
  }
}

function HairFront({ style, colour }: { style: string; colour: string }) {
  switch (style) {
    case 'crop':
      return (
        <path
          d="M120 182 Q122 108 200 104 Q278 108 280 182 Q262 140 200 134 Q138 140 120 182 Z"
          fill={colour}
        />
      )
    case 'curly':
      return (
        <g fill={colour}>
          <path d="M116 196 Q112 106 200 100 Q288 106 284 196 Q262 150 200 144 Q138 150 116 196 Z" />
          {[124, 150, 176, 200, 224, 250, 276].map((cx, index) => (
            <circle key={cx} cx={cx} cy={index % 2 ? 128 : 140} r="20" />
          ))}
        </g>
      )
    case 'bun':
    case 'braids':
      return (
        <path
          d="M116 200 Q114 106 200 102 Q286 106 284 200 Q270 140 200 128 Q130 140 116 200 Z"
          fill={colour}
        />
      )
    case 'long':
      return (
        <path
          d="M112 222 Q106 108 200 100 Q294 108 288 222 Q282 160 236 132 Q190 152 140 150 Q120 172 112 222 Z"
          fill={colour}
        />
      )
    case 'bob':
      return (
        <path
          d="M114 200 Q112 108 200 102 Q288 108 286 200 Q242 166 200 166 Q158 166 114 200 Z"
          fill={colour}
        />
      )
    case 'waves':
      return (
        <path
          d="M112 214 Q110 104 204 100 Q292 106 288 202 Q262 140 208 134 Q160 162 112 214 Z"
          fill={colour}
        />
      )
    case 'afro':
      return (
        <path
          d="M118 192 Q128 118 200 116 Q272 118 282 192 Q252 150 200 150 Q148 150 118 192 Z"
          fill={colour}
        />
      )
    case 'shaved':
      return (
        <path
          d="M120 178 Q122 108 200 104 Q278 108 280 178 Q262 138 200 132 Q138 138 120 178 Z"
          fill={colour}
          opacity="0.4"
        />
      )
    default:
      return (
        <path
          d="M116 200 Q110 108 200 102 Q290 108 284 200 Q270 150 230 140 Q190 162 150 146 Q124 160 116 200 Z"
          fill={colour}
        />
      )
  }
}

const SHOULDERS = 'M34 500 C40 424 112 390 200 388 C288 390 360 424 366 500 Z'

function Outfit({ style, colour, sheen }: { style: string; colour: string; sheen: string }) {
  const fill = style === 'tuxedo' ? '#17110f' : colour
  return (
    <>
      <path d={SHOULDERS} fill={fill} />
      {(style === 'velvet' || style === 'gown') && <path d={SHOULDERS} fill={sheen} />}
    </>
  )
}

/** What goes over the neck: collars, lapels, necklines. */
function OutfitFront({ style, colour, sheen }: { style: string; colour: string; sheen: string }) {
  const dark = mix(colour, '#000000', 0.3)
  const light = mix(colour, '#ffffff', 0.25)
  const shirt = '#f3ece2'
  switch (style) {
    case 'shirt':
      return (
        <>
          <path d="M168 392 Q200 404 232 392 L232 408 Q200 420 168 408 Z" fill={colour} />
          <Mirrored>
            <path d="M200 414 L162 384 L170 424 Z" fill={light} />
          </Mirrored>
          <path d="M200 416 L200 500" stroke={dark} strokeWidth="3" />
        </>
      )
    case 'sweater':
      return <rect x="160" y="370" width="80" height="40" rx="16" fill={dark} />
    case 'blazer':
    case 'tuxedo':
    case 'velvet': {
      const lapel = style === 'tuxedo' ? '#050404' : dark
      return (
        <>
          <path d="M166 394 L200 460 L234 394 Q200 410 166 394 Z" fill={shirt} />
          <Mirrored>
            <path d="M166 390 L200 460 L162 500 L118 420 Q140 398 166 390 Z" fill={lapel} />
          </Mirrored>
          {style === 'velvet' && <path d={SHOULDERS} fill={sheen} opacity="0.6" />}
          {style === 'tuxedo' && (
            <path d="M184 404 L200 412 L216 404 L216 420 L200 412 L184 420 Z" fill="#050404" />
          )}
        </>
      )
    }
    case 'jacket':
      return (
        <>
          <path d="M156 374 Q200 396 244 374 L250 394 Q200 412 150 394 Z" fill={dark} />
          <path d="M200 408 L200 500" stroke={light} strokeWidth="4" />
        </>
      )
    case 'dress':
      return (
        <path
          d="M150 396 Q200 424 250 396"
          fill="none"
          stroke={dark}
          strokeWidth="8"
          strokeLinecap="round"
        />
      )
    case 'gown':
      return (
        <>
          <path d="M170 394 Q200 440 230 394 L240 404 Q200 470 160 404 Z" fill={dark} />
          <path d="M176 392 L166 366 M224 392 L234 366" stroke={dark} strokeWidth="6" />
        </>
      )
    default:
      return (
        <path
          d="M164 392 Q200 420 236 392"
          fill="none"
          stroke={dark}
          strokeWidth="7"
          strokeLinecap="round"
        />
      )
  }
}

function Accessory({ kind }: { kind: string }) {
  const gold = '#d6b77c'
  switch (kind) {
    case 'studs':
      return (
        <Mirrored>
          <circle cx="119" cy="248" r="4.5" fill={gold} />
        </Mirrored>
      )
    case 'hoops':
      return (
        <Mirrored>
          <circle cx="119" cy="260" r="12" fill="none" stroke={gold} strokeWidth="3.5" />
        </Mirrored>
      )
    case 'pearls':
      return (
        <g fill="#fbf7f2" stroke="#d9cfc4" strokeWidth="1">
          {Array.from({ length: 11 }, (_, index) => {
            const x = 156 + index * 8.8
            const y = 392 + Math.sin((index / 10) * Math.PI) * 18
            return <circle key={index} cx={x} cy={y} r="5" />
          })}
        </g>
      )
    case 'chain':
      return (
        <>
          <path d="M154 388 Q200 426 246 388" fill="none" stroke={gold} strokeWidth="3" />
          <path d="M200 406 L208 416 L200 428 L192 416 Z" fill={gold} />
        </>
      )
    case 'round_glasses':
      return (
        <g fill="none" stroke="#1b1414" strokeWidth="4">
          <circle cx="168" cy="223" r="23" />
          <circle cx="232" cy="223" r="23" />
          <path d="M191 220 Q200 214 209 220 M145 218 L122 212 M255 218 L278 212" />
        </g>
      )
    case 'cateye_glasses':
      return (
        <g fill="none" stroke="#6e1a2e" strokeWidth="4.5" strokeLinejoin="round">
          <Mirrored>
            <path d="M144 214 Q166 206 190 214 Q190 240 168 242 Q146 240 144 214 L132 202" />
          </Mirrored>
          <path d="M190 218 Q200 212 210 218" />
        </g>
      )
    default:
      return null
  }
}
