// Picks less common but known five-letter words as answers and a much larger set as allowed guesses. Run with `npm run words`.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const need = createRequire(import.meta.url)
const tiers = need('wordlist-english'), big = need('an-array-of-english-words')
const five = words => words.filter(w => /^[a-z]{5}$/.test(w))
const common = new Set(five(['english/10', 'english/20', 'english/american/10', 'english/american/20'].flatMap(t => tiers[t])))
const uncommon = five(['english/35', 'english/american/35'].flatMap(t => tiers[t])).filter(w => !common.has(w))
const known = new Set(five(Object.values(tiers).flat()))
// Not wanted as answers: rude or upsetting words, names, and forms people find unfair.
const SKIP = new Set('bitch whore penis pussy cocky dildo horny negro nazis rapes raped rapes slave slain crack boobs shits damns hells arses bloke queer semen vomit feces abuse bible quran jesus saint satan titty faggy dykes spick wench whoop welsh dutch greek irish roman latin swiss texas paris henry james jones harry peter david billy jimmy bobby terry simon frank maria japan china india italy spain korea kenya syria iraqi asian ascii unix macro aside gypsy moron idiot drunk stool booze whips drugs bosom erect organ virus widow rapid areas ideas menus zeros datum sigma flied naked booby booty bawdy buxom chink enema fagot fatty fetus groin harem hippy hobos kinky lynch noose nuder obese opium ovary pansy prick sperm spunk thong tramp urine uteri harry maria sally gimme gonna wanna kinda sorta dunno mamas mamma papas abler barer baser bluer coyer cuter dimer direr drier freer gayer haler huger icier lamer laxer liker muter odder paler purer rawer rifer riper ruder sager saner shyer sizer slier sorer surer tamer truer viler weest wryer edger acing aping awing axing cuing eking ruing altos arias auras autos comas delis fleas galas genii gurus halos iotas kilos kiwis memos okras pleas pumas radii sagas saris silos sodas sofas solos tacos taxis togas tubas tunas visas plied pried shied spied feted shoos'.split(' '))
SKIP.delete('aside'); SKIP.delete('rapid'); SKIP.delete('organ'); SKIP.delete('virus')
const base = new Set(Object.values(tiers).flat())
const form = w => (w.endsWith('s') && !/(ss|us|is|as|os)$/.test(w)) || (w.endsWith('ed') && (base.has(w.slice(0, -1)) || base.has(w.slice(0, -2))))
const answers = [...new Set(uncommon)].filter(w => !SKIP.has(w) && !form(w) && big.includes(w)).sort()
const guesses = [...new Set([...five(big), ...known])].filter(w => !answers.includes(w)).sort()
writeFileSync(new URL('../src/words.json', import.meta.url), JSON.stringify({ answers: answers.join(''), guesses: guesses.join('') }))
console.log(answers.length, 'answers', guesses.length, 'other guesses')
console.log(answers.join(' '))
