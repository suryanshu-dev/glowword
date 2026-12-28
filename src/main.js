import { SIZE, TRIES, isWord, judge, pickWord } from './game.js'
import { fireflies } from './night.js'
import { sound } from './sound.js'
import './style.css'

const $ = id => document.getElementById(id)
const GAP = .22 // seconds between letters when a guess is revealed
const MEANING = ['not in the word', 'elsewhere in the word', 'in the right place']
const calm = matchMedia('(prefers-reduced-motion: reduce)')

// Storage can be blocked (private windows); the game still works without it.
const blank = () => ({ wins: Array(TRIES).fill(0), lost: 0, streak: 0, best: 0, seen: [], word: null, rows: [] })
const load = () => { try { const s = { ...blank(), ...JSON.parse(localStorage.getItem('glowword')) }; return Array.isArray(s.wins) && s.wins.length === TRIES && Array.isArray(s.seen) && Array.isArray(s.rows) && s.rows.every(isWord) && (!s.word || isWord(s.word)) ? s : blank() } catch { return blank() } }
const save = () => { try { localStorage.setItem('glowword', JSON.stringify(state)) } catch {} }
const state = load()

let typed = '', busy = false, over = false, keys = {}, note = 0

const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k != null)); return n }
const button = (text, cls, act) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = act; return b }
const say = (text, stay) => { clearTimeout(note); $('note').textContent = text; $('note').classList.toggle('on', !!text); if (text && !stay) note = setTimeout(() => $('note').classList.remove('on'), 1800) }

const board = $('board'), cells = []
for (let r = 0; r < TRIES; r++) {
  const row = el('div', 'row'); row.setAttribute('role', 'group'); cells.push([])
  for (let c = 0; c < SIZE; c++) { const cell = el('span', 'cell'); cells[r].push(cell); row.append(cell) }
  board.append(row)
}
for (const line of ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<']) {
  const row = el('div', 'keys')
  for (const k of line) {
    const b = button(k === '>' ? 'Enter' : k === '<' ? '' : k, k === '>' ? 'key wide' : k === '<' ? 'key wide back' : 'key', () => { press(k === '>' ? 'Enter' : k === '<' ? 'Backspace' : k); b.blur() })
    if (k === '<') { b.setAttribute('aria-label', 'Delete'); b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7Zm3.5 4.5 5 5m0-5-5 5"/></svg>' }
    if (/[a-z]/.test(k)) keys[k] = b
    row.append(b)
  }
  $('keyboard').append(row)
}

// The glow-worm lights a segment for every place in the word already found.
const lamps = [...document.querySelectorAll('#worm .lamp')]
const light = () => { const found = new Set(state.rows.flatMap(g => judge(g, state.word).flatMap((m, i) => m === 2 ? [i] : []))); lamps.forEach((l, i) => l.classList.toggle('lit', found.has(i))) }

function paint(r, c, letter, mark) {
  const cell = cells[r][c]
  cell.textContent = letter; cell.className = `cell${letter ? ' full' : ''}${mark == null ? '' : ` m${mark}`}`
}
function mark(letter, m) {
  const b = keys[letter], now = +(b.dataset.m ?? -1)
  if (m > now) { b.dataset.m = m; b.setAttribute('aria-label', `${letter}, ${MEANING[m]}`) }
}

function begin() {
  over = false; busy = false; typed = ''
  if (!state.word) { state.word = pickWord(state.seen); state.rows = []; save() }
  for (let r = 0; r < TRIES; r++) {
    const g = state.rows[r], marks = g && judge(g, state.word)
    for (let c = 0; c < SIZE; c++) paint(r, c, g?.[c] ?? '', marks?.[c])
    cells[r][0].parentNode.setAttribute('aria-label', g ? spell(g, marks) : `Guess ${r + 1}, empty`)
  }
  for (const k in keys) { delete keys[k].dataset.m; keys[k].removeAttribute('aria-label') }
  for (const g of state.rows) judge(g, state.word).forEach((m, i) => mark(g[i], m))
  light(); say(''); $('done').replaceChildren(); document.body.classList.remove('over', 'won')
  $('streak').textContent = state.streak ? `${state.streak} in a row` : ''
}
const spell = (g, marks) => [...g].map((l, i) => `${l.toUpperCase()} ${MEANING[marks[i]]}`).join(', ')

function press(k) {
  if (busy || over || $('help').open) return
  const r = state.rows.length
  if (k === 'Enter') return submit()
  if (k === 'Backspace') { if (typed) { typed = typed.slice(0, -1); paint(r, typed.length, '') } return }
  if (typed.length < SIZE) { paint(r, typed.length, k); typed += k; sound.key() }
}

async function submit() {
  const r = state.rows.length, row = cells[r][0].parentNode
  if (typed.length < SIZE || !isWord(typed)) {
    say(typed.length < SIZE ? 'Five letters, please' : 'I don’t know that word'); sound.no()
    row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); return
  }
  busy = true
  const guess = typed, marks = judge(guess, state.word), gap = calm.matches ? 0 : GAP, won = guess === state.word
  typed = ''; state.rows.push(guess)
  const word = state.word, lost = !won && state.rows.length === TRIES
  // Saved before the reveal, so closing the page mid-way cannot undo a guess.
  if (won || lost) {
    if (won) { state.wins[r]++; state.streak++; state.best = Math.max(state.best, state.streak) } else { state.lost++; state.streak = 0 }
    state.seen.push(word); if (state.seen.length > 800) state.seen.shift()
    const rows = state.rows; state.word = null; state.rows = []; save(); state.word = word; state.rows = rows
  } else save()
  sound.reveal(marks, gap)
  for (let c = 0; c < SIZE; c++) { paint(r, c, guess[c], marks[c]); await new Promise(f => setTimeout(f, gap * 1000)) }
  marks.forEach((m, i) => mark(guess[i], m)); light()
  row.setAttribute('aria-label', spell(guess, marks)); $('live').textContent = spell(guess, marks)
  busy = false
  if (won || lost) finish(won, r + 1, word)
}

function finish(won, tries, word) {
  over = true; state.word = null; state.rows = []
  document.body.classList.add('over'); document.body.classList.toggle('won', won)
  won ? sound.win() : sound.lose()
  const most = Math.max(1, ...state.wins), games = state.wins.reduce((a, b) => a + b, 0) + state.lost
  const bars = el('ol', 'bars')
  state.wins.forEach((n, i) => { const b = el('li', won && i === tries - 1 ? 'now' : '', el('span', '', String(i + 1)), el('i'), el('span', '', String(n))); b.style.setProperty('--n', n / most); b.setAttribute('aria-label', `${n} solved in ${i + 1}`); bars.append(b) })
  const next = button('New word', 'main', () => { begin(); $('live').textContent = 'New word' })
  $('done').replaceChildren(
    el('h2', '', won ? ['Pure luck!', 'Dazzling!', 'Brilliant!', 'Glowing!', 'Nice one!', 'Just in time!'][tries - 1] : 'Lights out'),
    el('p', '', won ? `You found ${word.toUpperCase()} in ${tries === 1 ? 'one guess' : `${tries} guesses`}.` : `The word was ${word.toUpperCase()}.`),
    el('p', 'dim', `${games} played, ${Math.round((games - state.lost) / games * 100)}% found, best run ${state.best}`), bars, next)
  $('streak').textContent = state.streak ? `${state.streak} in a row` : ''
  $('live').textContent = $('done').querySelector('h2').textContent + ' ' + $('done').querySelector('p').textContent
  next.focus({ preventScroll: true })
}

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Enter' && document.activeElement?.tagName === 'BUTTON') return // Enter works the focused button
  if (e.key === 'Enter' || e.key === 'Backspace') { e.preventDefault(); press(e.key) } else if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase())
})
const mute = $('mute'), label = () => { mute.setAttribute('aria-pressed', sound.quiet); mute.classList.toggle('off', sound.quiet) }
mute.onclick = () => { sound.toggle(); label(); sound.key(); mute.blur() }
$('help').querySelector('form').onsubmit = () => document.activeElement?.blur()
$('ask').onclick = () => $('help').showModal()
$('help').addEventListener('close', () => document.activeElement?.blur()) // so Enter submits a guess straight away
label(); fireflies($('night'), calm); begin()
if (!state.seen.length && !state.rows.length) $('help').showModal()
