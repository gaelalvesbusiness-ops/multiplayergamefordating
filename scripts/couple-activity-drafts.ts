// Draws the DRAFT pictures of Modo Casal's Kama Sutra pack (src/content/coupleActivities/packs/
// kamaSutra.ts), awaiting the client's review. Original work, drawn here in code: symbols, never
// bodies or anything explicit, in the app's burgundy, ruby and gold, in an arch, the same for all
// twelve. Each is 1200 × 900 (4:3), WebP, under 200 KB, with "RASCUNHO" written on it.
//
//   node scripts/couple-activity-drafts.ts [--svg <folder>] [--png <folder>]
//
// Writes src/assets/couple-activities-drafts/kama_sutra/<activity id>.webp; with --svg, the
// drawings' SVG sources too (for a designer to work from), and with --png, PNG copies. Needs
// Chrome (tests/browser/chrome.ts finds it; CHROME_PATH overrides), which turns each drawing into
// a picture without a window. Nothing leaves this computer.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import kamaSutra from '../src/content/coupleActivities/packs/kamaSutra.ts'
import { Chrome, findChrome } from '../tests/browser/chrome.ts'

const ROOT = join(import.meta.dirname, '..')
const OUT = join(ROOT, 'src/assets/couple-activities-drafts', kamaSutra.id)
const W = 1200
const H = 900
const LIMIT = 200 * 1024

const C = {
  gold: '#d9b26a',
  goldLight: '#f2d99c',
  goldDeep: '#a9803f',
  ruby: '#b52440',
  rubyDeep: '#7e1529',
  rose: '#e3a1aa',
  ivory: '#f4e8d3',
  night: '#1e050b',
}

// --- Helpers ------------------------------------------------------------------------------------

/** The same "random" numbers every time, so the drawings never change by themselves. */
function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (value: number) => Number(value.toFixed(1))

/** A four-pointed sparkle. */
function sparkle(x: number, y: number, r: number, fill = C.goldLight, opacity = 1): string {
  return `<path d="M${f(x)},${f(y - r)} Q${f(x)},${f(y)} ${f(x + r)},${f(y)} Q${f(x)},${f(y)} ${f(x)},${f(y + r)} Q${f(x)},${f(y)} ${f(x - r)},${f(y)} Q${f(x)},${f(y)} ${f(x)},${f(y - r)} Z" fill="${fill}" opacity="${opacity}"/>`
}

/** A leaf, pointing along +x from its stem at the origin, `length` long. */
function leaf(
  x: number,
  y: number,
  angle: number,
  length: number,
  fill: string,
  vein = C.goldLight,
): string {
  const l = length
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})"><path d="M0,0 C${f(l * 0.2)},${f(-l * 0.3)} ${f(l * 0.72)},${f(-l * 0.34)} ${f(l)},0 C${f(l * 0.72)},${f(l * 0.34)} ${f(l * 0.2)},${f(l * 0.3)} 0,0 Z" fill="${fill}"/><path d="M${f(l * 0.08)},0 L${f(l * 0.86)},0" stroke="${vein}" stroke-width="1.4" opacity="0.7"/></g>`
}

/** A heart centred on (x, y), `size` wide. */
function heart(x: number, y: number, size: number, fill: string): string {
  const s = size / 2
  return `<path d="M${f(x)},${f(y + s * 0.9)} C${f(x - s * 1.6)},${f(y - s * 0.1)} ${f(x - s * 0.9)},${f(y - s * 1.3)} ${f(x)},${f(y - s * 0.45)} C${f(x + s * 0.9)},${f(y - s * 1.3)} ${f(x + s * 1.6)},${f(y - s * 0.1)} ${f(x)},${f(y + s * 0.9)} Z" fill="${fill}"/>`
}

/** A five-petalled flower. */
function flower(x: number, y: number, r: number, petal: string, centre = C.gold): string {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = i * 72 - 90
    return `<ellipse cx="${f(r * 0.55)}" cy="0" rx="${f(r * 0.55)}" ry="${f(r * 0.36)}" transform="rotate(${a})" fill="${petal}"/>`
  }).join('')
  return `<g transform="translate(${f(x)} ${f(y)})">${petals}<circle r="${f(r * 0.28)}" fill="${centre}"/><circle r="${f(r * 0.12)}" fill="${C.goldLight}"/></g>`
}

/** A polyline through points, as a path. */
function line(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)},${f(y)}`).join(' ')
}

/** A crescent, gibbous or full moon: `lit` from 0 (none) to 1 (full). */
function moon(id: string, x: number, y: number, r: number, lit: number): string {
  const glow = `<circle cx="${x}" cy="${y}" r="${r * 2}" fill="url(#moonGlow)"/>`
  if (lit >= 1) {
    return `${glow}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#moonFace)"/>`
  }
  const offset = r * 2 * lit
  return `${glow}<mask id="${id}"><rect x="${x - r * 2}" y="${y - r * 2}" width="${r * 4}" height="${r * 4}" fill="#000"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${f(x - offset)}" cy="${f(y - r * 0.12)}" r="${f(r * 1.02)}" fill="#000"/></mask><circle cx="${x}" cy="${y}" r="${r}" fill="url(#moonFace)" mask="url(#${id})"/>`
}

// --- The frame ----------------------------------------------------------------------------------

const ARCH = 'M330,820 L330,380 A270,270 0 0 1 870,380 L870,820 Z'
const ARCH_INNER = 'M346,804 L346,380 A254,254 0 0 1 854,380 L854,804 Z'

function frame(motif: string, seed: number, mark: boolean): string {
  const next = random(seed * 7919)
  const rays = Array.from({ length: 25 }, (_, i) => {
    const a = ((200 + i * 5.8) * Math.PI) / 180
    return `<line x1="600" y1="860" x2="${f(600 + 1100 * Math.cos(a))}" y2="${f(860 + 1100 * Math.sin(a))}"/>`
  }).join('')
  const stars = Array.from({ length: 16 }, () => {
    const side = next() < 0.5 ? next() * 270 + 30 : next() * 270 + 900
    return sparkle(side, next() * 760 + 60, next() * 7 + 3, C.goldLight, f(next() * 0.5 + 0.25))
  }).join('')
  const corners = [
    [330, 820],
    [870, 820],
  ]
    .map(
      ([x, y]) =>
        `<rect x="${(x ?? 0) - 7}" y="${(y ?? 0) - 7}" width="14" height="14" transform="rotate(45 ${x} ${y})" fill="${C.gold}"/>`,
    )
    .join('')
  const keystone = `<path d="M600,96 L612,110 L600,124 L588,110 Z" fill="${C.gold}"/>`
  const draft = mark
    ? `<text x="600" y="866" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="19" letter-spacing="5" fill="${C.gold}" opacity="0.9">RASCUNHO · AGUARDA APROVAÇÃO DO CLIENTE</text>`
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#6e1a2c"/><stop offset="0.55" stop-color="#43101c"/><stop offset="1" stop-color="#22060d"/></radialGradient>
<linearGradient id="arch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c1526"/><stop offset="1" stop-color="#330a15"/></linearGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.goldLight}" stop-opacity="0.3"/><stop offset="1" stop-color="${C.goldLight}" stop-opacity="0"/></radialGradient>
<radialGradient id="moonGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.goldLight}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.goldLight}" stop-opacity="0"/></radialGradient>
<radialGradient id="moonFace" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fbeec6"/><stop offset="0.6" stop-color="${C.goldLight}"/><stop offset="1" stop-color="${C.gold}"/></radialGradient>
<linearGradient id="goldBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.goldDeep}"/><stop offset="0.5" stop-color="${C.goldLight}"/><stop offset="1" stop-color="${C.goldDeep}"/></linearGradient>
<radialGradient id="rubyDisc" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#d43a55"/><stop offset="0.6" stop-color="${C.ruby}"/><stop offset="1" stop-color="${C.rubyDeep}"/></radialGradient>
<linearGradient id="ivoryPage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3e4"/><stop offset="1" stop-color="#e5d2b2"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14030a"/><stop offset="1" stop-color="#3a0c18"/></linearGradient>
<filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="6"/></filter>
<clipPath id="archClip"><path d="${ARCH_INNER}"/></clipPath>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<g stroke="${C.goldLight}" stroke-width="1.2" opacity="0.07">${rays}</g>
${stars}
<path d="${ARCH}" fill="url(#arch)"/>
<g clip-path="url(#archClip)"><ellipse cx="600" cy="470" rx="320" ry="300" fill="url(#glow)"/>${motif}</g>
<path d="${ARCH}" fill="none" stroke="${C.gold}" stroke-width="3"/>
<path d="${ARCH_INNER}" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.7"/>
${corners}${keystone}${draft}
</svg>`
}

// --- The twelve drawings ------------------------------------------------------------------------

// A face in profile, looking right, its forehead at the origin.
const PROFILE =
  'M-84,262 C-78,245 -80,222 -96,205 C-130,175 -152,130 -150,70 C-160,-10 -100,-70 -20,-60 C20,-55 10,-20 6,0 C14,30 16,50 9,66 C7,76 12,86 26,108 C32,118 28,124 13,127 C16,133 19,137 17,142 C13,146 10,148 11,151 C15,155 17,160 13,165 C9,170 6,173 9,181 C13,193 9,204 -6,212 C-16,222 -18,240 -14,262'

function portrait(): string {
  const head = (x: number, mirror: boolean) =>
    `<g transform="translate(${x} 330) scale(${mirror ? -1.25 : 1.25} 1.25)"><path d="${PROFILE}" fill="${C.ruby}" fill-opacity="0.28" stroke="${C.gold}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></g>`
  return `${head(545, false)}${head(655, true)}
<path d="M527,658 C540,720 575,742 600,742 C625,742 660,720 673,658" fill="none" stroke="${C.gold}" stroke-width="4" stroke-linecap="round"/>
<path d="M440,772 C500,752 560,770 600,742 C640,770 700,752 760,772" fill="none" stroke="${C.goldLight}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
${sparkle(600, 300, 16, C.goldLight)}${sparkle(600, 255, 7, C.rose, 0.9)}${sparkle(470, 220, 6, C.goldLight, 0.7)}${sparkle(735, 230, 5, C.goldLight, 0.6)}`
}

function milkAndWater(): string {
  const spiral = (phase: number, colour: string, width: number, opacity = 1) => {
    const points: [number, number][] = []
    const k = 205 / (6 * Math.PI)
    for (let t = 0.3; t <= 6 * Math.PI; t += 0.04) {
      const r = k * t
      points.push([600 + r * Math.cos(t + phase), 470 + r * Math.sin(t + phase)])
    }
    return `<path d="${line(points)}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`
  }
  return `<clipPath id="disc"><circle cx="600" cy="470" r="200"/></clipPath>
<circle cx="600" cy="470" r="200" fill="#2a0811"/>
<g clip-path="url(#disc)">${spiral(0, C.ivory, 28)}${spiral(Math.PI, C.ruby, 28)}${spiral(Math.PI / 2, C.goldLight, 2.2, 0.85)}${spiral((3 * Math.PI) / 2, C.goldLight, 2.2, 0.85)}</g>
<circle cx="600" cy="470" r="200" fill="none" stroke="${C.gold}" stroke-width="4"/>
<circle cx="600" cy="470" r="216" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.7"/>
<path d="M560,196 C548,216 548,230 560,236 C572,230 572,216 560,196 Z" fill="${C.ivory}"/>
<path d="M640,196 C628,216 628,230 640,236 C652,230 652,216 640,196 Z" fill="${C.ruby}" stroke="${C.goldLight}" stroke-width="1"/>
${sparkle(600, 726, 10, C.goldLight)}${sparkle(470, 700, 5, C.goldLight, 0.6)}${sparkle(735, 700, 5, C.goldLight, 0.6)}`
}

function twiningCreeper(): string {
  const turns = 4.5
  const top = 215
  const bottom = 780
  const at = (t: number): [number, number] => [
    600 + 64 * Math.sin(t),
    bottom - (t / (turns * 2 * Math.PI)) * (bottom - top),
  ]
  const back: string[] = []
  const front: string[] = []
  let run: [number, number][] = []
  let inFront = Math.cos(0) > 0
  for (let t = 0; t <= turns * 2 * Math.PI; t += 0.03) {
    const now = Math.cos(t) > 0
    run.push(at(t))
    if (now !== inFront) {
      ;(inFront ? front : back).push(line(run))
      run = [at(t)]
      inFront = now
    }
  }
  ;(inFront ? front : back).push(line(run))
  const leaves: string[] = []
  for (let k = 0; k * Math.PI + Math.PI / 2 <= turns * 2 * Math.PI; k++) {
    const t = k * Math.PI + Math.PI / 2
    const [x, y] = at(t)
    const right = Math.sin(t) > 0
    leaves.push(leaf(x, y, right ? -28 : 208, 50, k % 2 ? C.rose : C.ruby))
    leaves.push(leaf(x, y + 6, right ? 20 : 160, 34, C.rubyDeep))
  }
  const trunk = `<path d="M572,800 C578,640 586,420 590,200 L610,200 C614,420 622,640 628,800 Z" fill="url(#goldBar)"/>`
  return `<g fill="none" stroke="${C.rubyDeep}" stroke-width="10" stroke-linecap="round">${back.map((d) => `<path d="${d}"/>`).join('')}</g>
${trunk}
<g fill="none" stroke="${C.ruby}" stroke-width="11" stroke-linecap="round">${front.map((d) => `<path d="${d}"/>`).join('')}</g>
${leaves.join('')}
${flower(600, 186, 26, C.ruby)}
<ellipse cx="600" cy="802" rx="130" ry="10" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.8"/>
<path d="M660,300 c18,-8 26,8 14,16 c-10,6 -18,-4 -8,-8" fill="none" stroke="${C.goldLight}" stroke-width="2"/>
<path d="M540,520 c-18,-8 -26,8 -14,16 c10,6 18,-4 8,-8" fill="none" stroke="${C.goldLight}" stroke-width="2"/>`
}

function climbingTheTree(): string {
  const branch = (d: string, width: number) =>
    `<path d="${d}" fill="none" stroke="url(#goldBar)" stroke-width="${width}" stroke-linecap="round"/>`
  const bezier = (p: number[], t: number): [number, number] => {
    const [x0 = 0, y0 = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0, x3 = 0, y3 = 0] = p
    const u = 1 - t
    return [
      u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
      u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
    ]
  }
  const curves = [
    [600, 540, 520, 470, 400, 420, 420, 320],
    [420, 320, 435, 250, 540, 230, 600, 300],
    [600, 540, 680, 470, 800, 420, 780, 320],
    [780, 320, 765, 250, 660, 230, 600, 300],
  ]
  const leaves: string[] = []
  curves.forEach((curve, c) => {
    for (let i = 1; i < 6; i++) {
      const [x, y] = bezier(curve, i / 6)
      const outward = c < 2 ? 180 + (i % 2 ? -40 : 40) : i % 2 ? -40 : 40
      leaves.push(
        leaf(
          x,
          y,
          outward + (c % 2 ? -60 : 0) * (c < 2 ? 1 : -1),
          30,
          i % 2 ? C.gold : C.goldLight,
          C.goldDeep,
        ),
      )
    }
  })
  const steps = [700, 650, 600].map((y, i) => leaf(586, y, 200 - i * 10, 26, C.rose)).join('')
  return `<path d="M574,800 C580,700 588,600 590,540 L610,540 C612,600 620,700 626,800 Z" fill="url(#goldBar)"/>
${curves.map((curve) => branch(`M${curve[0]},${curve[1]} C${curve[2]},${curve[3]} ${curve[4]},${curve[5]} ${curve[6]},${curve[7]}`, 12)).join('')}
${leaves.join('')}${steps}
${heart(600, 262, 46, C.ruby)}${sparkle(600, 200, 10, C.goldLight)}
<path d="M580,800 C560,812 530,816 500,812 M620,800 C640,812 670,816 700,812 M600,800 L600,818" fill="none" stroke="${C.gold}" stroke-width="3" stroke-linecap="round"/>
${sparkle(450, 220, 6, C.goldLight, 0.7)}${sparkle(760, 210, 5, C.goldLight, 0.7)}`
}

function completingTheVerse(): string {
  const leftPage = 'M600,430 C540,405 440,400 380,415 L380,650 C440,635 540,640 600,665 Z'
  const rightPage = 'M600,430 C660,405 760,400 820,415 L820,650 C760,635 660,640 600,665 Z'
  const rows = [0, 1, 2, 3, 4, 5, 6]
  const next = random(5)
  const lines = rows
    .map((row) => {
      const y = 452 + row * 28
      const leftEnd = row === 6 ? 594 : 410 + next() * 60 + 90
      const rightEnd = 650 + next() * 60 + 90
      const left = `<path d="M410,${y + 6} Q500,${y - 4} ${f(leftEnd)},${y + (row === 6 ? 14 : 4)}" fill="none" stroke="${C.goldDeep}" stroke-width="3" stroke-linecap="round"/>`
      const right =
        row === 6
          ? ''
          : `<path d="M630,${y + 4} Q700,${y - 4} ${f(rightEnd)},${y + 6}" fill="none" stroke="${C.ruby}" stroke-width="3" stroke-linecap="round"/>`
      return left + right
    })
    .join('')
  return `<path d="M372,662 C440,648 540,652 600,680 C660,652 760,648 828,662 L828,672 C760,660 660,664 600,692 C540,664 440,660 372,672 Z" fill="${C.goldDeep}"/>
<path d="${leftPage}" fill="url(#ivoryPage)"/><path d="${rightPage}" fill="url(#ivoryPage)"/>
<path d="M600,430 L600,665" stroke="#c8ae86" stroke-width="2"/>
${lines}
<linearGradient id="meet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.goldDeep}"/><stop offset="1" stop-color="${C.ruby}"/></linearGradient>
<path d="M560,632 C585,640 615,640 640,630 Q720,620 790,628" fill="none" stroke="url(#meet)" stroke-width="4" stroke-linecap="round"/>
${sparkle(600, 636, 12, C.gold)}
<g transform="translate(700 410) rotate(-38)"><path d="M0,0 C30,-40 90,-70 170,-74 C130,-50 70,-24 0,0 Z" fill="${C.gold}"/><path d="M0,0 C40,-30 100,-56 170,-74" fill="none" stroke="${C.goldLight}" stroke-width="2"/><path d="M0,0 L-24,10" stroke="${C.goldLight}" stroke-width="3" stroke-linecap="round"/></g>
${sparkle(470, 330, 7, C.goldLight, 0.8)}${sparkle(520, 280, 4, C.goldLight, 0.6)}`
}

function mendingAQuarrel(): string {
  const crack = [
    [586, 270],
    [612, 322],
    [588, 372],
    [620, 424],
    [594, 474],
    [624, 522],
    [596, 572],
    [618, 620],
    [600, 672],
  ] as [number, number][]
  const leftHalf = `M300,250 ${crack.map(([x, y]) => `L${x},${y}`).join(' ')} L300,690 Z`
  const rightHalf = `M900,250 ${crack.map(([x, y]) => `L${x},${y}`).join(' ')} L900,690 Z`
  const seam = line(crack)
  return `<clipPath id="leftHalf"><path d="${leftHalf}"/></clipPath><clipPath id="rightHalf"><path d="${rightHalf}"/></clipPath>
<g transform="translate(-7 0)" clip-path="url(#leftHalf)"><circle cx="600" cy="470" r="196" fill="url(#rubyDisc)"/></g>
<g transform="translate(7 0)" clip-path="url(#rightHalf)"><circle cx="600" cy="470" r="196" fill="url(#rubyDisc)"/></g>
<circle cx="600" cy="470" r="212" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.7"/>
<path d="${seam}" fill="none" stroke="${C.goldLight}" stroke-width="18" opacity="0.45" filter="url(#soft)"/>
<path d="${seam}" fill="none" stroke="${C.gold}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>
<path d="${seam}" fill="none" stroke="${C.goldLight}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M612,322 L660,350 L690,344 M620,424 L566,446 L540,438 M624,522 L676,548" fill="none" stroke="${C.gold}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
${sparkle(690, 344, 8, C.goldLight)}${sparkle(540, 438, 7, C.goldLight)}${sparkle(600, 236, 10, C.goldLight)}`
}

function scentsEyesClosed(): string {
  const wisp = (x: number, colour: string, sway: number) =>
    `<path d="M${x},548 C${x - 40 * sway},480 ${x + 60 * sway},420 ${x},360 C${x - 50 * sway},300 ${x + 30 * sway},262 ${x + 10 * sway},236 c${-14 * sway},-14 ${-30 * sway},4 ${-18 * sway},16" fill="none" stroke="${colour}" stroke-width="6" stroke-linecap="round" opacity="0.92"/>`
  const anise = Array.from(
    { length: 8 },
    (_, i) =>
      `<ellipse cx="13" cy="0" rx="12" ry="5" transform="rotate(${i * 45})" fill="${C.gold}"/>`,
  ).join('')
  return `${wisp(570, C.gold, 1)}${wisp(600, C.rose, -1)}${wisp(630, C.ivory, 0.8)}
<ellipse cx="600" cy="704" rx="170" ry="24" fill="${C.goldDeep}"/><ellipse cx="600" cy="698" rx="160" ry="20" fill="${C.gold}"/>
<path d="M500,560 L700,560 C700,642 660,690 600,690 C540,690 500,642 500,560 Z" fill="url(#ivoryPage)"/>
<path d="M698,586 C748,586 748,646 690,652" fill="none" stroke="${C.ivory}" stroke-width="11" stroke-linecap="round"/>
<ellipse cx="600" cy="560" rx="100" ry="16" fill="${C.rubyDeep}" stroke="${C.gold}" stroke-width="2"/>
<path d="M520,600 C560,610 640,610 680,600" fill="none" stroke="${C.gold}" stroke-width="3"/>
<g transform="translate(470 700) rotate(-12)"><rect x="-34" y="-7" width="68" height="14" rx="7" fill="#9a5a2a"/><rect x="-30" y="5" width="60" height="12" rx="6" fill="#b8733a"/></g>
<g transform="translate(735 698)">${anise}<circle r="5" fill="${C.goldLight}"/></g>
${sparkle(540, 300, 7, C.goldLight, 0.8)}${sparkle(675, 270, 6, C.goldLight, 0.7)}`
}

function threeEvenings(): string {
  const next = random(8)
  const stars = Array.from({ length: 22 }, () => {
    const x = 370 + next() * 460
    const y = 160 + next() * 300
    const nearMoon = [
      [450, 430],
      [600, 360],
      [750, 430],
    ].some(([mx = 0, my = 0]) => Math.hypot(x - mx, y - my) < 95)
    return nearMoon ? '' : sparkle(x, y, next() * 6 + 2.5, C.goldLight, f(next() * 0.5 + 0.4))
  }).join('')
  return `${stars}
<path d="M450,430 Q525,370 600,360 Q675,370 750,430" fill="none" stroke="${C.gold}" stroke-width="2" stroke-dasharray="3 10" stroke-linecap="round" opacity="0.8"/>
${moon('moonA', 450, 430, 50, 0.32)}${moon('moonB', 600, 360, 56, 0.62)}${moon('moonC', 750, 430, 50, 1)}
<path d="M346,650 C450,600 520,620 600,640 C690,662 760,606 854,628 L854,804 L346,804 Z" fill="${C.rubyDeep}"/>
<path d="M346,650 C450,600 520,620 600,640 C690,662 760,606 854,628" fill="none" stroke="${C.gold}" stroke-width="2.5"/>
<path d="M346,712 C430,680 540,700 620,708 C700,716 780,688 854,698 L854,804 L346,804 Z" fill="${C.ruby}"/>
<path d="M346,712 C430,680 540,700 620,708 C700,716 780,688 854,698" fill="none" stroke="${C.goldLight}" stroke-width="1.5" opacity="0.8"/>`
}

function sesameAndRice(): string {
  const next = random(9)
  const outline: [number, number][] = []
  for (let t = 0; t < Math.PI * 2; t += 0.02) {
    outline.push([
      600 + 13 * 16 * Math.sin(t) ** 3,
      455 - 13 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
    ])
  }
  const inside = (x: number, y: number) => {
    let hit = false
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [xi = 0, yi = 0] = outline[i] ?? []
      const [xj = 0, yj = 0] = outline[j] ?? []
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
    }
    return hit
  }
  const placed: [number, number][] = []
  const grains: string[] = []
  for (let tries = 0; tries < 9000 && placed.length < 640; tries++) {
    const x = 370 + next() * 460
    const y = 250 + next() * 440
    if (!inside(x, y)) continue
    if (placed.some(([px, py]) => Math.hypot(px - x, py - y) < 13)) continue
    placed.push([x, y])
    const angle = f(next() * 180)
    grains.push(
      next() < 0.58
        ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="8.5" ry="3.8" transform="rotate(${angle} ${f(x)} ${f(y)})" fill="${next() < 0.5 ? C.ivory : '#ecdcbf'}"/>`
        : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="5" ry="2.9" transform="rotate(${angle} ${f(x)} ${f(y)})" fill="${next() < 0.6 ? '#b8823e' : C.goldLight}"/>`,
    )
  }
  const strays = Array.from({ length: 14 }, () => {
    const x = 420 + next() * 360
    const y = 690 + next() * 90
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="3.2" transform="rotate(${f(next() * 180)} ${f(x)} ${f(y)})" fill="${C.ivory}" opacity="0.7"/>`
  }).join('')
  return `<path d="${line(outline)} Z" fill="${C.rubyDeep}" opacity="0.55"/>${grains.join('')}${strays}
${sparkle(600, 236, 10, C.goldLight)}${sparkle(440, 300, 6, C.goldLight, 0.7)}${sparkle(765, 300, 6, C.goldLight, 0.7)}`
}

function combingHair(): string {
  const strands = Array.from({ length: 16 }, (_, i) => {
    const points: [number, number][] = []
    for (let s = 0; s <= 1.0001; s += 0.02) {
      points.push([
        372 + 410 * s,
        215 + 420 * s + 38 * Math.sin(2 * Math.PI * s * 1.25 + i * 0.13) + i * 8,
      ])
    }
    const colour = [C.goldLight, C.gold, C.goldDeep][i % 3]
    return `<path d="${line(points)}" fill="none" stroke="${colour}" stroke-width="${i % 4 ? 3 : 4.5}" stroke-linecap="round" opacity="${f(0.65 + (i % 3) * 0.15)}"/>`
  }).join('')
  const teeth = Array.from(
    { length: 17 },
    (_, i) => `<rect x="${-112 + i * 14}" y="16" width="7" height="58" rx="3" fill="${C.ruby}"/>`,
  ).join('')
  return `${strands}
<g transform="translate(600 455) rotate(-48)"><rect x="-122" y="-20" width="244" height="40" rx="14" fill="${C.ruby}" stroke="${C.gold}" stroke-width="3"/>${teeth}<path d="M-100,0 L100,0" stroke="${C.goldLight}" stroke-width="2" opacity="0.8"/></g>
<g transform="translate(772 700)"><path d="M0,0 C-40,-34 -64,-6 -40,10 C-24,20 -10,10 0,0 Z" fill="${C.ruby}"/><path d="M0,0 C40,-34 64,-6 40,10 C24,20 10,10 0,0 Z" fill="${C.ruby}"/><path d="M0,0 L-24,52 M0,0 L20,54" stroke="${C.ruby}" stroke-width="7" stroke-linecap="round"/><circle r="9" fill="${C.gold}"/></g>
${flower(430, 280, 22, C.rose)}${sparkle(700, 300, 7, C.goldLight, 0.8)}`
}

function moonAndStars(): string {
  const next = random(11)
  const window = 'M420,760 L420,400 A180,180 0 0 1 780,400 L780,760 Z'
  const stars = Array.from({ length: 24 }, () =>
    sparkle(
      440 + next() * 320,
      240 + next() * 500,
      next() * 6 + 2,
      next() < 0.3 ? C.ivory : C.goldLight,
      f(next() * 0.5 + 0.45),
    ),
  ).join('')
  return `<path d="M346,180 C420,260 410,560 376,804 L346,804 Z" fill="${C.rubyDeep}"/><path d="M854,180 C780,260 790,560 824,804 L854,804 Z" fill="${C.rubyDeep}"/>
<path d="M346,180 C420,260 410,560 376,804 M854,180 C780,260 790,560 824,804" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.8"/>
<clipPath id="pane"><path d="${window}"/></clipPath>
<path d="${window}" fill="url(#night)"/>
<g clip-path="url(#pane)">${stars}${moon('moonD', 660, 380, 84, 0.42)}</g>
<path d="${window}" fill="none" stroke="${C.gold}" stroke-width="7"/>
<path d="M600,222 L600,760 M420,540 L780,540" stroke="${C.gold}" stroke-width="3" opacity="0.85"/>
<rect x="396" y="758" width="408" height="20" rx="4" fill="url(#goldBar)"/>`
}

function garlandGift(): string {
  const cx = 600
  const cy = 455
  const r = 172
  const leaves = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2
    const x = cx + r * Math.cos(a)
    const y = cy + r * Math.sin(a)
    const tangent = (a * 180) / Math.PI + 90
    return leaf(
      x,
      y,
      tangent + (i % 2 ? 35 : -35) + 180 * (i % 4 < 2 ? 0 : 1),
      34,
      i % 3 ? C.gold : C.goldDeep,
      C.goldLight,
    )
  }).join('')
  const flowers = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2
    return flower(
      cx + r * Math.cos(a),
      cy + r * Math.sin(a),
      i % 2 ? 24 : 30,
      i % 2 ? C.rose : C.ruby,
    )
  }).join('')
  const buds = Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) / 8) * Math.PI * 2 - Math.PI / 2
    return `<circle cx="${f(cx + (r + 4) * Math.cos(a))}" cy="${f(cy + (r + 4) * Math.sin(a))}" r="6" fill="${C.ivory}"/>`
  }).join('')
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.goldDeep}" stroke-width="6"/>
${leaves}${buds}${flowers}
<g transform="translate(${cx} ${cy + r + 18})"><path d="M0,0 C-56,-44 -92,-6 -58,16 C-36,30 -14,14 0,0 Z" fill="${C.ruby}" stroke="${C.gold}" stroke-width="2"/><path d="M0,0 C56,-44 92,-6 58,16 C36,30 14,14 0,0 Z" fill="${C.ruby}" stroke="${C.gold}" stroke-width="2"/><path d="M-4,4 C-20,40 -34,70 -48,96 M4,4 C20,40 34,70 50,94" stroke="${C.ruby}" stroke-width="9" stroke-linecap="round"/><circle r="12" fill="${C.gold}"/></g>
${heart(cx, cy - 6, 40, C.ruby)}${sparkle(cx, cy - 60, 8, C.goldLight, 0.8)}`
}

const DRAWINGS: Record<string, () => string> = {
  'kama_sutra.two_minute_portrait': portrait,
  'kama_sutra.milk_and_water': milkAndWater,
  'kama_sutra.twining_creeper': twiningCreeper,
  'kama_sutra.climbing_the_tree': climbingTheTree,
  'kama_sutra.completing_the_verse': completingTheVerse,
  'kama_sutra.mending_a_quarrel': mendingAQuarrel,
  'kama_sutra.scents_eyes_closed': scentsEyesClosed,
  'kama_sutra.three_evenings': threeEvenings,
  'kama_sutra.sesame_and_rice': sesameAndRice,
  'kama_sutra.combing_hair': combingHair,
  'kama_sutra.moon_and_stars': moonAndStars,
  'kama_sutra.garland_gift': garlandGift,
}

// --- Drawing them -------------------------------------------------------------------------------

function option(name: string): string | null {
  const index = process.argv.indexOf(name)
  return index > 0 ? (process.argv[index + 1] ?? null) : null
}

const svgFolder = option('--svg')
const pngFolder = option('--png')
const chromePath = findChrome()
if (!chromePath) throw new Error('Chrome is needed: set CHROME_PATH')
for (const folder of [OUT, svgFolder, pngFolder]) if (folder) mkdirSync(folder, { recursive: true })

const chrome = await Chrome.launch(chromePath)
try {
  const page = await chrome.newPage()
  for (const [index, activity] of kamaSutra.activities.entries()) {
    const draw = DRAWINGS[activity.id]
    if (!draw) throw new Error(`No drawing for ${activity.id}`)
    const svg = frame(draw(), index + 1, true)
    if (svgFolder) writeFileSync(join(svgFolder, `${activity.id}.svg`), svg)
    const render = (type: string, quality: number) =>
      page.evaluate<string>(`(async () => {
        const image = new Image()
        image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(svg)})
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = ${W}
        canvas.height = ${H}
        canvas.getContext('2d').drawImage(image, 0, 0)
        return canvas.toDataURL(${JSON.stringify(type)}, ${quality})
      })()`)
    let quality = 0.86
    let bytes: Buffer
    for (;;) {
      const url = await render('image/webp', quality)
      if (!url.startsWith('data:image/webp;base64,')) throw new Error('Chrome made no WebP')
      bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
      if (bytes.length < LIMIT - 8 * 1024 || quality <= 0.5) break
      quality -= 0.06
    }
    if (bytes.length >= LIMIT) throw new Error(`${activity.id} is ${bytes.length} bytes`)
    writeFileSync(join(OUT, `${activity.id}.webp`), bytes)
    if (pngFolder) {
      const png = await render('image/png', 1)
      writeFileSync(
        join(pngFolder, `${activity.id}.png`),
        Buffer.from(png.slice(png.indexOf(',') + 1), 'base64'),
      )
    }
    console.log(
      `${activity.id}.webp  ${(bytes.length / 1024).toFixed(1)} KB  (quality ${quality.toFixed(2)})`,
    )
  }
} finally {
  await chrome.close()
}
