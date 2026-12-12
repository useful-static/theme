#!/usr/bin/env node
// Print switcher.js's built-in family list as family.json, checked by the
// switcher's own check(): the file known.name publishes at /family.json.
//
//   node tools/family-json.mjs > ../known.name/public/family.json
//   node tools/family-json.mjs --check ../known.name/public/family.json   # exit 1 if it fails check()
//
// The published file is the one source of the family list; the built-in list
// is only the fallback. Listing or unlisting a site edits the published file
// (and, at the next theme release, the built-in list to match).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const src = readFileSync(fileURLToPath(new URL('../switcher.js', import.meta.url)), 'utf8');
const ctx = { window: {}, document: { readyState: 'complete', querySelectorAll: () => [] }, localStorage: undefined };
vm.runInNewContext(src, ctx);
const S = ctx.window.Switcher;

if (process.argv[2] === '--check') {
  const f = JSON.parse(readFileSync(process.argv[3], 'utf8'));
  const ok = S.check(f);
  const missing = ok ? S.builtin.sites.map((s) => s.domain).filter((d) => !ok.sites.some((s) => s.domain === d)) : [];
  if (!ok) { console.log(`FAIL ${process.argv[3]}: does not pass the switcher's check()`); process.exit(1); }
  console.log(`PASS ${process.argv[3]}: ${ok.sites.length} site(s): ${ok.sites.map((s) => s.domain).join(', ')}`);
  if (missing.length) console.log(`NOTE built-in sites not in the published list (unlisted since this theme release): ${missing.join(', ')}`);
} else {
  process.stdout.write(JSON.stringify(S.check(S.builtin), null, 2) + '\n');
}
