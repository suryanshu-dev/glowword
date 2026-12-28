# Glowword

Find the hidden five-letter word in six guesses. A letter lights up fully in the right place, gets a glowing ring if it belongs elsewhere, and turns burnt black if it is not in the word. Tap any spot in the row to type there. Each word allows two hints, and you can give up to see the answer. Play as often as you like.

The whole game is one file: `docs/index.html`. It needs no server or internet.

```bash
npm install && npm run build   # rebuild docs/index.html (and a copy in dist/)
npm test                       # letter marking and word lists
npm run words                  # rebuild the word lists
```

- `scripts/build-words.mjs`: picks the answers. Add a word to `SKIP` to stop it being one.
- `src/game.js`: the rules. `src/main.js`: the screen. `src/night.js`: the fireflies.

Words come from the npm packages wordlist-english (built from SCOWL) and an-array-of-english-words. Typeface: Vollkorn (OFL). The artwork is original: `art/render.py` models and renders it in Blender, `art/pack.py` shrinks it into `src/art`.
