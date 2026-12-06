#!/usr/bin/env node
/* Generates vocab.json from Word Atlas C1/C2 entries. */
const fs = require('fs');
const path = require('path');

const DEFAULT_URLS = [
  process.env.WORD_ATLAS_URL,
  'https://raw.githubusercontent.com/0x-ai/word-atlas/main/words.json',
  'https://raw.githubusercontent.com/0x-ai/word-atlas/master/words.json',
  'https://0xlei.tech/words/atlas/words.json'
].filter(Boolean);

async function download() {
  if (process.argv.includes('--local')) {
    const p = path.join(__dirname, 'words.json');
    console.log('Reading local', p);
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  for (const url of DEFAULT_URLS) {
    try {
      console.log('Trying', url);
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      console.log('OK');
      return data;
    } catch (e) {
      console.warn('  failed:', e.message);
    }
  }
  throw new Error('All download attempts failed. Download words.json manually into this folder and run with --local.');
}

function loadConverter() {
  try {
    const OpenCC = require('opencc-js');
    const conv = OpenCC.Converter({ from: 'cn', to: 'tw' });
    console.log('OpenCC loaded — converting Chinese to Traditional');
    return conv;
  } catch (e) {
    console.log('opencc-js not installed — Chinese left as-is (may be Simplified).');
    console.log('To convert:  npm install opencc-js  then rerun.');
    return function (s) { return s; };
  }
}

async function main() {
  const data = await download();
  const words = Array.isArray(data) ? data : (data.words || []);
  console.log('Total entries:', words.length);

  const filtered = words.filter(w => w.cefr === 'C1' || w.cefr === 'C2');
  console.log('C1/C2 entries:', filtered.length);

  const conv = loadConverter();
  const out = filtered.map(w => {
    const sense = (w.senses && w.senses[0]) || {};
    const ex = (w.ex && w.ex[0]) || {};
    return {
      w: w.w,
      pos: sense.pos || '',
      zh: conv(sense.zh || ''),
      def: sense.en || '',
      ex: ex.en || '',
      exZh: conv(ex.zh || ''),
      cefr: w.cefr,
      topic: w.topic || 'general',
      uk: w.uk || '',
      us: w.us || ''
    };
  }).filter(x => x.w);

  const payload = {
    version: 1,
    generatedAt: new Date().toISOString(),
    source: 'Word Atlas (CC BY 4.0)',
    count: out.length,
    words: out
  };

  const outPath = path.join(__dirname, 'vocab.json');
  fs.writeFileSync(outPath, JSON.stringify(payload));
  console.log('Wrote', outPath, '—', out.length, 'words');
}

main().catch(e => { console.error(e); process.exit(1); });