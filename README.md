# C1/C2 Vocab Cards

A mobile-first vocabulary trainer for C1/C2 English words with Traditional Chinese translations.

## Deploy on GitHub Pages

1. Put `index.html` in your repo (root or `docs/`).
2. Optionally run `node build-vocab.js` to generate the full `vocab.json` from Word Atlas, then commit it.
3. Enable GitHub Pages for the branch/folder.

The app works without `vocab.json` using the embedded sample (~40 words). With `vocab.json`, the full C1/C2 set loads automatically.

## Full dataset (optional)

```bash
npm install opencc-js      # optional, converts Simplified → Traditional
node build-vocab.js
