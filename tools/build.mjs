// Writes the apps from apps.js into the HTML pages, between the
// <!-- build:NAME --> ... <!-- /build:NAME --> markers. Safe to run any number of times.
//
//   node tools/build.mjs
//
// Vercel runs this on every deploy (see vercel.json), so editing apps.js is still all
// it takes to add an app. Run it locally too, to preview the change.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { apps, studio } from '../apps.js';
import * as r from '../render.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const blocks = {
  featured: r.featured(r.lead(apps)),
  cards: r.cards(apps),
  closeup: r.closeup(apps),
  trail: r.trail(apps, studio),
  'footer-apps': r.footerApps(apps),
  'app-rows': r.appRows(apps),
  jsonld: r.jsonLd(apps),
};

for (const page of ['index.html', 'about.html']) {
  const file = join(root, page);
  let html;
  try { html = readFileSync(file, 'utf8'); } catch { continue; }
  let count = 0;
  for (const [name, content] of Object.entries(blocks)) {
    const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`, 'g');
    html = html.replace(re, (_, open, close) => { count++; return `${open}${content}\n${close}`; });
  }
  writeFileSync(file, html);
  console.log(`${page}: ${count} blocks written`);
}
