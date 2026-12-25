// Content checks on the client folder's Markdown documents. Prints file names, counts and short
// matching lines only. Reads no secrets file.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, relative, basename } from 'node:path'

const D = 'C:/Users/root/Documents/multifulgame-client-delivery-1.0-test.10'
const REPO = 'C:/Users/root/Documents/Multifulgame/docs/milestone-3/local-completion'
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
const all = walk(D)
const md = all.filter((p) => p.endsWith('.md'))
const names = new Set(all.map((p) => basename(p)))
let problems = 0
const flag = (msg) => { problems++; console.log('  PROBLEM ' + msg) }

console.log(`Markdown files: ${md.length}`)

// 1. Encoding: valid UTF-8, BOM and line endings per file.
console.log('\n1. Encoding')
const enc = {}
for (const p of md) {
  const buf = readFileSync(p)
  const text = new TextDecoder('utf-8', { fatal: false }).decode(buf)
  if (text.includes('\uFFFD')) flag(`${relative(D, p)}: invalid UTF-8`)
  const bom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf
  const crlf = (text.match(/\r\n/g) || []).length
  const lf = (text.match(/(?<!\r)\n/g) || []).length
  const key = `${bom ? 'BOM' : 'no BOM'}, ${crlf && !lf ? 'CRLF' : lf && !crlf ? 'LF' : 'MIXED'}`
  if (key.includes('MIXED')) flag(`${relative(D, p)}: mixed line endings`)
  ;(enc[key] ||= []).push(relative(D, p))
}
for (const [k, v] of Object.entries(enc)) console.log(`  ${k}: ${v.length} files${v.length < 6 ? ' (' + v.join(', ') + ')' : ''}`)

// 2. NOVOS-DOCUMENTOS identical to the repo's local-completion documents.
console.log('\n2. NOVOS-DOCUMENTOS against the repo')
for (const p of md.filter((p) => p.includes('NOVOS-DOCUMENTOS'))) {
  const r = join(REPO, basename(p))
  if (!existsSync(r)) { flag(`${basename(p)}: no repo copy`); continue }
  const same = readFileSync(p).equals(readFileSync(r))
  console.log(`  ${basename(p)}: ${same ? 'identical' : 'DIFFERENT'}`)
  if (!same) problems++
}

// 3. Files the documents name: every `NAME.ext` in backticks must exist somewhere in the folder.
console.log('\n3. Files named in the documents')
const missing = new Map()
for (const p of md) {
  const text = readFileSync(p, 'utf8')
  for (const m of text.matchAll(/`([A-Za-z0-9_.-]+\.(md|apk|txt|xlsx|png|svg|webp|pdf))`/g)) {
    const n = m[1]
    if (!names.has(n) && !/^TEST-multiplayergame-1\.0-test\.\d+-(release|debug)\.apk$/.test(n)) {
      const k = `${n} (in ${basename(p)})`
      missing.set(k, (missing.get(k) || 0) + 1)
    }
  }
}
if (!missing.size) console.log('  every named file exists')
for (const [k, c] of missing) console.log(`  not in the folder: ${k} x${c}`)

// 4. Dates and times of the time-limited permissions, and the Rubi wording.
console.log('\n4. Time limits and Rubi')
const pats = {
  '18+ window 25/12 18h12': /25\/12,? (às )?18h12|25 de dezembro,? às 18h12/g,
  'photo grants 27/12 18h11': /27\/12,? (às )?18h11|27 de dezembro,? às 18h11/g,
  'other 18hNN times': /\b18h(0\d|1[03-9]|[2-5]\d)\b/g,
  'UTC times': /\b\d{1,2}:\d{2} UTC|\d{1,2}h\d{2} UTC/g,
}
for (const [label, re] of Object.entries(pats)) {
  let n = 0; const where = new Set()
  for (const p of md) { const c = (readFileSync(p, 'utf8').match(re) || []).length; if (c) { n += c; where.add(basename(p)) } }
  console.log(`  ${label}: ${n} in ${[...where].join(', ') || 'none'}`)
}
const rubiOn = []
for (const p of md) {
  readFileSync(p, 'utf8').split(/\r?\n/).forEach((line, i) => {
    if (/Rubi/.test(line) && /\b(está|fica|continua) ligada\b/i.test(line) && !/desligad/i.test(line)) rubiOn.push(`${basename(p)}:${i + 1}`)
  })
}
console.log(`  lines saying Rubi is on with no "desligada": ${rubiOn.length ? rubiOn.join(', ') : 'none'}`)
if (rubiOn.length) problems++

// 5. Test counts quoted.
console.log('\n5. Test counts')
for (const re of [/215 verifica/g, /6 roteiros|seis roteiros/g, /\b(\d{3}) (testes|verificações)/g]) {
  const hits = []
  for (const p of md) for (const m of readFileSync(p, 'utf8').matchAll(re)) hits.push(m[0])
  const counts = hits.reduce((a, h) => ((a[h] = (a[h] || 0) + 1), a), {})
  console.log(`  ${re.source}: ${JSON.stringify(counts)}`)
}

// 6. Identifiers that must not be there: e-mails other than @example.com, project IDs, key prefixes.
console.log('\n6. Identifiers')
for (const p of md) {
  const text = readFileSync(p, 'utf8')
  const emails = [...text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g)].map((m) => m[0]).filter((e) => !e.endsWith('@example.com'))
  if (emails.length) flag(`${relative(D, p)}: ${emails.length} e-mail(s) not @example.com`)
  if (/[a-z]{20}\.supabase\.co|vtlxjkrtalbkkmfvoidy|ciagvzclbkjyucjjtzco/.test(text)) flag(`${relative(D, p)}: a project ID`)
  if (/sb_(secret|publishable)_[A-Za-z0-9]/.test(text)) flag(`${relative(D, p)}: a key`)
  if (/\b(senha|password)\s*[:=]\s*\S{4,}/i.test(text)) flag(`${relative(D, p)}: a "senha:" value`)
}

// 7. English left in the Portuguese documents (outside code and tables of file names): common words.
console.log('\n7. English words outside code (top documents)')
const eng = /\b(the|and|with|which|should|would|there|because|without|before|after)\b/g
const counts = []
for (const p of md) {
  const text = readFileSync(p, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '')
  const n = (text.match(eng) || []).length
  if (n) counts.push([relative(D, p), n])
}
counts.sort((a, b) => b[1] - a[1])
console.log('  ' + (counts.slice(0, 8).map(([f, n]) => `${f}: ${n}`).join('\n  ') || 'none'))

console.log(`\nProblems: ${problems}`)
