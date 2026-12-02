/* Rebuilds the Vue/TS sources from the production bundle (legacy/r4m-next.html).
   Usage: NODE_PATH=<deps>/node_modules node --stack-size=8000 tools/decompile/index.cjs [outDir]
   Names for components / modules / bindings come from tools/decompile/names.json (optional). */
const fs = require('fs');
const path = require('path');
const prettier = require('prettier');
const { analyze, annotate } = require('./analyze.cjs');
const { plan, emitAll } = require('./emit.cjs');
const { splitCss } = require('./css.cjs');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'src'));

(async () => {
  const html = fs.readFileSync(path.join(ROOT, 'legacy/r4m-next.html'), 'utf8');
  const js = html.match(/<script type="module" crossorigin>([\s\S]*?)<\/script>/)[1];
  const css = html.match(/<style rel="stylesheet" crossorigin>([\s\S]*?)<\/style>/)[1];
  const namesFile = path.join(__dirname, 'names.json');
  const names = fs.existsSync(namesFile) ? JSON.parse(fs.readFileSync(namesFile, 'utf8')) : {};

  const A = analyze(js); annotate(A);
  const P = plan(A, { names });
  const assets = {};
  const { files, warnings } = emitAll(A, P, { names }, assets);

  const ids = new Set(A.comps.filter(c => c.scopeId).map(c => c.scopeId.slice(7)));
  const C = splitCss(css, ids);

  const fmt = async (code, parser) => { try { return await prettier.format(code, { parser, printWidth: 120, singleQuote: true, semi: false }); } catch (e) { warnings.push(`prettier(${parser}): ${e.message.split('\n')[0]}`); return code; } };
  const write = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };

  for (const d of ['components', 'modules', 'assets', 'styles']) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });

  const scopeIds = {};
  for (const [rel, f] of Object.entries(files)) {
    if (rel.endsWith('.ts') && typeof f === 'string') { write(rel, await fmt(f, 'typescript')); continue; }
    if (rel === 'main.ts') continue;
    const id = f.scopeId ? f.scopeId.slice(7) : null;
    if (id) scopeIds[`src/${rel}`] = id;
    let out = '';
    /* module-level code (runs once per module) goes to a plain <script>; imports and per-instance code to
       <script setup>, which is what exposes bindings to the template */
    if (f.module.length) out += `<script lang="ts">\n${(await fmt(f.module.join('\n\n'), 'typescript')).trim()}\n</script>\n\n`;
    const setup = [...(f.setup || [])];
    if (f.templateOnly && f.def && f.def.properties && f.def.properties.length) {
      const pp = f.def.properties.find(p => p.key && p.key.name === 'props');
      if (pp) setup.unshift(`defineProps(${require('@babel/generator').default(pp.value).code})`);
    }
    if (f.imports.length || setup.length) {
      const body = f.imports.join('\n') + '\n\n' + setup.join('\n');
      out += `<script setup lang="ts">\n${(await fmt(body, 'typescript')).trim()}\n</script>\n\n`;
    }
    out += `<template>\n${f.template}\n</template>\n`;
    if (id) out += `\n<style scoped>\n${(await fmt(C.scoped.get(id) || '', 'css')).trim()}\n</style>\n`;
    const plain = id && C.plain.get(id);
    if (plain) out += `\n<style>\n${(await fmt(plain, 'css')).trim()}\n</style>\n`;
    write(rel, out);
  }
  const unplacedPlain = [...C.plain.keys()].filter(k => !ids.has(k));
  if (unplacedPlain.length) warnings.push('plain css without component: ' + unplacedPlain);

  /* global css; the embedded font becomes a file */
  let fontN = 0;
  const unfont = s => s.replace(/url\((["']?)data:(font\/[\w+-]+|application\/font-[\w+-]+|application\/x-font-[\w+-]+);base64,([^"')]+)\1\)/g, (m, q, mime, b64) => {
    const ext = mime.split('/')[1].replace(/^(x-)?font-/, ''); const rel = `assets/fonts/font${++fontN}.${ext}`; assets[rel] = Buffer.from(b64, 'base64'); return `url('@/${rel}')`;
  });
  write('styles/head.css', await fmt(unfont(C.head), 'css'));
  write('styles/tail.css', await fmt(unfont(C.tail), 'css'));

  for (const [rel, buf] of Object.entries(assets)) write(rel, buf);
  write('assets/tiles/index.ts', `/* Map tiles of the prototype map, keyed "z/x/y". */
const files = import.meta.glob<string>('./*.webp', { eager: true, import: 'default' })
export const TILE_URLS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([file, url]) => [file.slice(2, -5).replace(/_/g, '/'), url]),
)
`);

  const M = files['main.ts'];
  const main = `import '@/styles/head.css'
${M.imports.join('\n')}
import '@/styles/tail.css'
import { startOverlays } from '@/overlays'

${M.code.replace(/;?\s*$/, '')}
startOverlays()
`;
  write('main.ts', await fmt(main, 'typescript'));
  fs.writeFileSync(path.join(OUT, 'scope-ids.json'), JSON.stringify(scopeIds, null, 2) + '\n');

  fs.writeFileSync(path.join(__dirname, 'warnings.txt'), warnings.join('\n') + '\n');
  console.log(`components ${A.comps.length}, modules ${P.modules.filter(m => !m.empty).length}, assets ${Object.keys(assets).length}, warnings ${warnings.length}`);
})().catch(e => { console.error(e); process.exit(1); });
