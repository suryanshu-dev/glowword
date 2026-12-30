import words from './words.json' with { type: 'json' }

export const SIZE = 5
export const TRIES = 6
export const HINTS = 1
export const ANSWERS = words.answers.match(/.{5}/g)
const allowed = new Set([...ANSWERS, ...words.guesses.match(/.{5}/g)])
export const isWord = w => allowed.has(w)

// Marks each letter: 2 right place, 1 elsewhere in the word, 0 not in it (or no more copies of it).
export function judge(guess, answer) {
  const marks = [...guess].map((c, i) => c === answer[i] ? 2 : 0)
  const spare = [...answer].filter((_, i) => marks[i] !== 2)
  return marks.map((m, i) => { if (m) return m; const at = spare.indexOf(guess[i]); if (at < 0) return 0; spare.splice(at, 1); return 1 })
}

// Places already lit by earlier guesses.
export const found = (rows, answer) => new Set(rows.flatMap(g => judge(g, answer).flatMap((m, i) => m === 2 ? [i] : [])))

// The first clue a guess ignores: a lit letter moved (with its place) or a ringed one left out (place -1).
export function ignored(guess, rows, answer) {
  for (const i of [...found(rows, answer)].sort()) if (guess[i] !== answer[i]) return { letter: answer[i], place: i }
  const count = (w, l) => w.filter(x => x === l).length
  for (const g of rows) {
    const marks = judge(g, answer), good = [...g].filter((_, i) => marks[i])
    for (const l of good) if (count([...guess], l) < count(good, l)) return { letter: l, place: -1 }
  }
  return null
}

// Picks a place to give away: one not lit and not given before, or -1.
export function pickHint(rows, given, answer, random = Math.random) {
  const lit = found(rows, answer), left = [...answer].map((_, i) => i).filter(i => !lit.has(i) && !given.includes(i))
  return left.length ? left[Math.floor(random() * left.length)] : -1
}

export function pickWord(seen = [], random = Math.random) {
  const skip = new Set(seen), fresh = ANSWERS.filter(w => !skip.has(w)), pool = fresh.length ? fresh : ANSWERS
  return pool[Math.floor(random() * pool.length)]
}
