import test from 'node:test'
import assert from 'node:assert/strict'
import { ANSWERS, ignored, isWord, judge, pickHint, pickWord } from '../src/game.js'

test('marks letters, counting repeated letters once each', () => {
  for (const [guess, answer, want] of [
    ['crane', 'crane', '22222'], ['pound', 'crisp', '10000'], ['speed', 'abide', '00101'], ['erase', 'speed', '10011'],
    ['llama', 'hello', '11000'], ['allow', 'hello', '01210'], ['geese', 'eagle', '11002'], ['sleep', 'steep', '20222'],
  ]) assert.equal(judge(guess, answer).join(''), want, `${guess} / ${answer}`)
})
test('answers are clean five-letter words and valid guesses', () => {
  assert.ok(ANSWERS.length > 800)
  assert.equal(new Set(ANSWERS).size, ANSWERS.length)
  for (const w of ANSWERS) assert.ok(/^[a-z]{5}$/.test(w) && isWord(w), w)
  assert.ok(isWord('crane') && isWord('birds') && !isWord('zzzzz') && !isWord('cat'))
})
test('does not repeat a word until all have been used', () => {
  const seen = []
  for (let i = 0; i < ANSWERS.length; i++) seen.push(pickWord(seen))
  assert.equal(new Set(seen).size, ANSWERS.length)
  assert.ok(isWord(pickWord(seen)))
})
test('hints give only places not lit or given yet', () => {
  for (let i = 0; i < 50; i++) assert.ok([1, 3].includes(pickHint(['chase'], [], 'crane')))
  assert.equal(pickHint(['chase'], [1], 'crane'), 3)
  assert.equal(pickHint(['chase'], [1, 3], 'crane'), -1)
})
test('a guess must use every clue found so far', () => {
  for (const [guess, rows, answer, want] of [
    ['pound', [], 'crane', null], ['slink', ['chase'], 'crane', { letter: 'c', place: 0 }], ['crane', ['chase'], 'crane', null],
    ['pound', ['laser'], 'crane', { letter: 'a', place: -1 }], ['cable', ['speed'], 'geese', { letter: 'e', place: 2 }],
    ['speck', ['geese'], 'speed', { letter: 'e', place: -1 }], ['speed', ['geese'], 'speed', null],
  ]) assert.deepEqual(ignored(guess, rows, answer), want, `${guess} after ${rows} / ${answer}`)
})
