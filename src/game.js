import words from './words.json' with { type: 'json' }

export const SIZE = 5
export const TRIES = 6
export const ANSWERS = words.answers.match(/.{5}/g)
const allowed = new Set([...ANSWERS, ...words.guesses.match(/.{5}/g)])
export const isWord = w => allowed.has(w)

// Marks each letter: 2 right place, 1 elsewhere in the word, 0 not in it (or no more copies of it).
export function judge(guess, answer) {
  const marks = [...guess].map((c, i) => c === answer[i] ? 2 : 0)
  const spare = [...answer].filter((_, i) => marks[i] !== 2)
  return marks.map((m, i) => { if (m) return m; const at = spare.indexOf(guess[i]); if (at < 0) return 0; spare.splice(at, 1); return 1 })
}

export function pickWord(seen = [], random = Math.random) {
  const skip = new Set(seen), fresh = ANSWERS.filter(w => !skip.has(w)), pool = fresh.length ? fresh : ANSWERS
  return pool[Math.floor(random() * pool.length)]
}
