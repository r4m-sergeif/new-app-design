/* Decides which file every top-level item goes to, then prints .vue / .ts files. */
const generate = require('@babel/generator').default;
const { VUE } = require('./analyze.cjs');
const { makeTemplate } = require('./template.cjs');

const MIME_EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/svg+xml': 'svg', 'image/gif': 'gif' };

function plan(A, opts) {
  const { items, comps, compByItem, byName } = A;
  const names = opts.names || {};
  /* component names (unique) */
  const used = new Map();
  comps.forEach(c => {
    let base = (names.components && names.components[c.scopeId || c.pub[0]]) || c.name || `Tpl_${c.scopeId.slice(7)}`;
    let n = base, i = 2; while (used.has(n)) n = base + i++;
    used.set(n, c); c.fileName = n;
  });
  // second pass: hand-picked names (keyed by the generated name) and folders
  comps.forEach(c => {
    const gen = c.fileName;
    if (names.componentRename && names.componentRename[gen]) c.fileName = names.componentRename[gen];
    c.dir = (names.componentDirs && names.componentDirs[gen]) || '';
    c.path = 'components/' + (c.dir ? c.dir + '/' : '') + c.fileName + '.vue';
  });
  const compByPub = new Map(); comps.forEach(c => c.pub.forEach(p => compByPub.set(p, c)));

  /* referrers */
  items.forEach(it => { it.referrers = new Set(); });
  items.forEach(u => u.deps.forEach(d => { const it = byName.get(d); if (it) it.referrers.add(u); }));

  /* images */
  const isImg = it => it.kind === 'decl' && it.init && (it.init.type === 'StringLiteral' || it.init.type === 'TemplateLiteral' && !it.init.expressions.length) && /^data:image\//.test(A.strVal(it.init) || '');
  items.forEach(it => { if (!it.runtime && isImg(it)) it.asset = true; });
  if (A.sfcHelper) A.sfcHelper.dropped = true;

  /* positional attach: items right before a component that only that component uses */
  const owner = new Map(); // item -> comp
  comps.forEach(c => c.items.forEach(it => owner.set(it, c)));
  const isFree = it => !it.runtime && !owner.has(it) && !it.asset && !it.dropped;
  for (const c of comps) {
    const first = Math.min(...c.items.map(i => i.idx));
    const members = new Set(c.items);
    for (let i = first - 1; i >= A.appStart; i--) {
      const it = items[i];
      if (owner.has(it) && owner.get(it) !== c) break;
      if (!isFree(it)) { if (it.asset || it.dropped) continue; break; }
      if (it.kind === 'stmt') break;
      if ([...it.assigns].some(n => !members.has(byName.get(n)))) break; // writes to a binding outside: keep it next to that binding
      const refs = [...it.referrers];
      if (!refs.length || !refs.every(r => members.has(r))) break;
      owner.set(it, c); members.add(it); c.private = c.private || []; c.private.unshift(it);
    }
    // items between the component's own items (e.g. hoists between a template-only base and its render fn)
    const last = Math.max(...c.items.map(i => i.idx));
    for (let i = first + 1; i < last; i++) {
      const it = items[i];
      if (!isFree(it) || it.kind === 'stmt' || [...it.assigns].some(n => !members.has(byName.get(n)))) continue;
      const refs = [...it.referrers];
      if (refs.length && refs.every(r => members.has(r))) { owner.set(it, c); members.add(it); (c.private = c.private || []).push(it); }
    }
  }
  /* runs of free items -> modules */
  const modules = []; let cur = null;
  for (let i = A.appStart; i < items.length; i++) {
    const it = items[i];
    if (owner.has(it)) { cur = null; continue; }
    if (!isFree(it)) continue;
    if (!cur) { cur = { items: [], name: null }; modules.push(cur); }
    cur.items.push(it); it.module = cur;
  }
  modules.forEach((m, i) => { const gen = `m${String(i).padStart(3, '0')}`; m.genName = gen; m.name = (names.modules && (names.modules[gen] || names.modules[m.items[0].names[0] || 'stmt' + m.items[0].idx])) || gen; });
  return { compByPub, owner, modules };
}

/* rename identifiers in place for printing script code */
function makeRenamer(A, P, opts) {
  const ren = opts.names && opts.names.bindings || {};
  return function rename(prog) {
    if (VUE[prog]) return VUE[prog];
    const c = P.compByPub.get(prog); if (c) return c.fileName;
    return ren[prog] || prog;
  };
}

function walk(n, f, parent, key) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { n.forEach(x => walk(x, f, parent, key)); return; }
  if (typeof n.type !== 'string') return;
  if (f(n, parent, key) === false) return;
  for (const k of Object.keys(n)) { if (k === 'loc' || k[0] === '_') continue; const v = n[k]; if (v && typeof v === 'object') walk(v, f, n, k); }
}

function emitAll(A, P, opts, assets) {
  const rename = makeRenamer(A, P, opts);
  const warnings = [];
  const files = {};

  /* ── data URLs anywhere -> asset imports ── */
  const assetOf = new Map(); // item -> {file, ident}
  const writeAsset = (dataUrl, base) => {
    const m = dataUrl.match(/^data:([^;,]+)(;base64)?,(.*)$/s);
    const ext = MIME_EXT[m[1]] || 'bin';
    const buf = m[2] ? Buffer.from(m[3], 'base64') : Buffer.from(decodeURIComponent(m[3]));
    const file = `assets/img/${base}.${ext}`; assets[file] = buf; return file;
  };
  for (const it of A.items) if (it.asset) assetOf.set(it, { file: writeAsset(A.strVal(it.init), rename(it.names[0])), ident: rename(it.names[0]) });

  /* inline data URLs and the tile JSON inside other items: replace by identifiers */
  const inlineAssets = new Map(); // ident -> file
  let tileUse = false;
  for (const it of A.items) {
    if (it.runtime || it.asset) continue;
    let k = 0;
    walk(it.node, (n, parent, key) => {
      if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'JSON' && n.arguments[0] && /data:image/.test(A.strVal(n.arguments[0]) || '')) {
        const obj = JSON.parse(A.strVal(n.arguments[0]));
        for (const [key2, url] of Object.entries(obj)) { const f = writeAsset(url, 'x'); delete assets[f]; const m = url.match(/^data:([^;,]+);base64,(.*)$/s); assets[`assets/tiles/${key2.replace(/\//g, '_')}.${MIME_EXT[m[1]]}`] = Buffer.from(m[2], 'base64'); }
        Object.keys(n).forEach(x => delete n[x]); n.type = 'Identifier'; n.name = 'TILE_URLS'; n._import = 'tiles'; tileUse = true;
        return false;
      }
      const s = (n.type === 'StringLiteral' || n.type === 'TemplateLiteral' && !n.expressions.length) ? A.strVal(n) : null;
      if (s && /^data:image\//.test(s) && s.length > 600) {
        const ident = `${rename(it.names[0] || 'stmt' + it.idx)}_img${k++}`;
        inlineAssets.set(ident, writeAsset(s, ident));
        Object.keys(n).forEach(x => delete n[x]); n.type = 'Identifier'; n.name = ident; n._import = 'asset';
      }
    });
  }

  /* file of each prog name */
  const fileOfItem = it => {
    const c = P.owner.get(it); if (c) return { kind: 'comp', c };
    if (it.module) return { kind: 'mod', m: it.module };
    return null;
  };

  /* ── printing helpers ── */
  const printNode = (node) => generate(node, { jsescOption: { minimal: true }, retainFunctionParens: true }).code;
  function prepare(node, uses, sctx) {
    // rename references in place, collect imports
    walk(node, (n, parent, key) => {
      if (n.type === 'UnaryExpression' && n.argument.type === 'NumericLiteral' && n.argument.value <= 1 && n.argument.value >= 0 && Number.isInteger(n.argument.value)) {
        if (n.operator === '!') { const v = n.argument.value === 0; Object.keys(n).forEach(x => delete n[x]); n.type = 'BooleanLiteral'; n.value = v; return false; }
        if (n.operator === 'void' && n.argument.value === 0) { Object.keys(n).forEach(x => delete n[x]); n.type = 'Identifier'; n.name = 'undefined'; return false; }
      }
      if (n.type === 'StringLiteral' && n.extra) delete n.extra;
      if (n.type === 'Identifier') {
        if (n._import === 'tiles') uses.tiles = true;
        else if (n._import === 'asset') uses.inline.add(n.name);
        if (n._progDecl && !n._prog && rename(n._progDecl) !== n.name) { if (parent && parent.type === 'ObjectProperty' && parent.shorthand && parent.value === n) parent.shorthand = false; n.name = rename(n._progDecl); }
        if (n._prog) { uses.prog.add(n._prog); const nn = rename(n._prog); if (parent && parent.type === 'ObjectProperty' && parent.shorthand && parent.value === n && nn !== n.name) parent.shorthand = false; n.name = nn; }
        else if (sctx && n._props) { n.name = sctx.propsName; }
        else if (sctx && n._ctxArg) { n.name = sctx.ctxNames[n._ctxArg] || n.name; }
      }
      if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee._prog === 't' && A.items[A.byName.get('t').idx].runtime) {
        // rolldown namespace helper: t({ default: () => X }) -> ({ default: X })
        const o = n.arguments[0]; Object.keys(n).forEach(x => delete n[x]);
        Object.assign(n, { type: 'ObjectExpression', properties: o.properties.map(p => ({ type: 'ObjectMethod', kind: 'get', key: p.key, params: [], computed: false, body: { type: 'BlockStatement', body: [{ type: 'ReturnStatement', argument: p.value.body }], directives: [] } })) });
      }
    });
  }
  function declOf(it) { // one top-level item -> statement text
    const n = it.node;
    if (it.kind === 'decl') {
      const kind = it.node.id._reassigned || !it.init ? 'let' : 'const';
      return `${kind} ${printNode(n)};`;
    }
    return printNode(n);
  }
  /* Imports are ordered by where the imported module sat in the original bundle: Vite then evaluates the
     modules (and injects their styles) in the same order as the production build did, which keeps the CSS cascade. */
  const posOfComp = c => Math.min(...c.items.map(i => i.idx));
  function importsFor(uses, selfFile, defined) {
    const byFile = new Map(); const vue = new Set(); const comps = []; const assetsL = [];
    for (const p of uses.prog) {
      if (defined.has(p)) continue;
      const it = A.byName.get(p);
      if (it && it.runtime) { if (VUE[p]) vue.add(VUE[p]); else if (p !== 't') warnings.push(`${selfFile}: runtime ref ${p}`); continue; }
      if (it && it.dropped) continue;
      const c = P.compByPub.get(p);
      if (c) { if (c.path !== selfFile) comps.push([posOfComp(c), `import ${c.fileName} from '@/${c.path}'`]); continue; }
      if (it && assetOf.has(it)) { assetsL.push(`import ${rename(p)} from '@/${assetOf.get(it).file}'`); continue; }
      const f = it && fileOfItem(it);
      if (!f) { warnings.push(`${selfFile}: no file for ${p}`); continue; }
      const path = f.kind === 'comp' ? `@/${f.c.path}` : `@/modules/${f.m.name}`;
      if (path === '@/' + selfFile.replace(/\.ts$/, '') || path === '@/' + selfFile) continue;
      if (f.kind === 'comp') warnings.push(`${selfFile}: imports private item ${p} of component ${f.c.fileName}`);
      const pos = f.kind === 'comp' ? posOfComp(f.c) : f.m.items[0].idx;
      if (!byFile.has(path)) byFile.set(path, { pos, names: new Set() }); byFile.get(path).names.add(rename(p));
    }
    for (const id of uses.inline) assetsL.push(`import ${id} from '@/${inlineAssets.get(id)}'`);
    if (uses.tiles) assetsL.push(`import { TILE_URLS } from '@/assets/tiles'`);
    const ordered = [...byFile].map(([path, v]) => [v.pos, `import { ${[...v.names].sort().join(', ')} } from '${path}'`]).concat(comps).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const out = [];
    if (vue.size) out.push(`import { ${[...vue].sort().join(', ')} } from 'vue'`);
    return out.concat(ordered, assetsL.sort());
  }
  const newUses = () => ({ prog: new Set(), inline: new Set(), tiles: false });

  /* ── modules ── */
  const mainStmt = A.items.find(it => it.kind === 'stmt' && /\.mount\(/.test(printNode(it.node)));
  for (const m of P.modules) {
    const uses = newUses(); const defined = new Set(m.items.flatMap(i => i.names));
    const body = [];
    for (const it of m.items) {
      if (it === mainStmt) continue;
      prepare(it.node, uses);
      let s = declOf(it);
      if (it.names.length && it.kind !== 'stmt') s = 'export ' + s;
      body.push(s);
    }
    if (!body.length) { m.empty = true; continue; }
    const imp = importsFor(uses, `modules/${m.name}.ts`, defined);
    files[`modules/${m.name}.ts`] = imp.join('\n') + '\n\n' + body.join('\n\n') + '\n';
    m.sideEffects = m.items.some(it => it.kind === 'stmt' && it !== mainStmt);
  }
  /* main */
  {
    const uses = newUses(); prepare(mainStmt.node, uses);
    let imp = importsFor(uses, 'main.ts', new Set());
    // side-effect-only modules join the ordered import list at their original position
    const posOfPath = l => { const mm = P.modules.find(x => l.includes(`'@/modules/${x.name}'`)); if (mm) return mm.items[0].idx; const cc = A.comps.find(x => l.includes(`'@/${x.path}'`)); return cc ? posOfComp(cc) : -1; };
    // a side-effect module that nobody imports still has to run: main imports it (after App, as the entry did)
    const importedSomewhere = m => A.items.some(u => !m.items.includes(u) && [...u.deps].some(d => m.items.some(it => it.names.includes(d))));
    const se = P.modules.filter(m => m.items.some(it => it.kind === 'stmt' && it !== mainStmt) && !importedSomewhere(m)).map(m => `import '@/modules/${m.name}'`);
    const named = imp.filter(l => !l.endsWith(`from 'vue'`));
    imp = imp.filter(l => l.endsWith(`from 'vue'`)).concat(named.sort((a, b) => posOfPath(a) - posOfPath(b)), se.filter(l => !named.some(n => n.includes(l.slice(7)))));
    files['main.ts'] = { imports: imp, code: printNode(mainStmt.node), sideEffectModules: P.modules.filter(m => m.sideEffects).sort((a, b) => a.items[0].idx - b.items[0].idx).map(m => m.name) };
  }

  /* ── components ── */
  for (const c of A.comps) {
    const X = {
      rename, warn: m => warnings.push(m),
      use: p => tplUses.add(p),
      compTag: p => { const cc = P.compByPub.get(p); return cc ? cc.fileName : null; },
      hoist: id => { const it = A.byName.get(id.name); if (it && P.owner.get(it) === c && it.init && it.init.type === 'ObjectExpression') return it.init; return null; },
      directive: p => null,
    };
    const tplUses = new Set();
    c.setupNames = new Set(c.setupFn ? Object.keys(c.setupFn._scopeNames || {}) : []);
    let template = '';
    try { template = c.renderFn ? makeTemplate(c, X) : ''; } catch (e) { warnings.push(`[${c.fileName}] template failed: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); template = '  <!-- TODO: template failed -->'; }

    const uses = newUses(); tplUses.forEach(p => uses.prog.add(p));
    const setupLines = [];
    let sctx = null;
    if (c.setupFn) {
      const fn = c.setupFn, stmts = fn.body.body.slice(0, -1);
      const [p0] = fn.params;
      sctx = { propsName: 'props', ctxNames: {} };
      // const props = __props alias
      if (p0) {
        const first = stmts[0];
        if (first && first.type === 'VariableDeclaration') {
          const di = first.declarations.findIndex(d => d.init && d.init.type === 'Identifier' && d.init._props);
          if (di >= 0) { sctx.propsName = first.declarations[di].id.name; first.declarations.splice(di, 1); if (!first.declarations.length) stmts.shift(); }
        }
      }
      const propsP = c.def.properties.find(p => p.key && p.key.name === 'props');
      const emitsP = c.def.properties.find(p => p.key && p.key.name === 'emits');
      const other = c.def.properties.filter(p => p.key && !['__name', 'props', 'emits', 'setup'].includes(p.key.name));
      let propsA = propsP && propsP.value, models = null, emitsA = emitsP && emitsP.value;
      if (propsA && A.isCall(propsA, 'ti')) { models = propsA.arguments[1]; propsA = propsA.arguments[0]; }
      if (emitsA && A.isCall(emitsA, 'ti')) emitsA = emitsA.arguments[0];
      if (emitsA && emitsA.type === 'ArrayExpression') emitsA = { ...emitsA, elements: emitsA.elements.filter(e => !/^update:/.test(A.strVal(e) || '') || !models) };
      const usesProps = p0 && (c.propsUsedInScript || sctx.propsName !== 'props');
      const emptyObj = n => !n || (n.type === 'ObjectExpression' && !n.properties.length) || (n.type === 'ArrayExpression' && !n.elements.length);
      if (other.length) { const o = { type: 'ObjectExpression', properties: other }; prepare(o, uses); setupLines.push(`defineOptions(${printNode(o)})`); }
      if (!emptyObj(propsA)) { prepare(propsA, uses); setupLines.push(`${usesProps ? `const ${sctx.propsName} = ` : ''}defineProps(${printNode(propsA)})`); }
      else if (usesProps) setupLines.push(`const ${sctx.propsName} = defineProps({})`);
      // emit
      const ctxP = fn.params[1];
      if (ctxP && ctxP.type === 'ObjectPattern') for (const pr of ctxP.properties) {
        const k = pr.key.name, v = pr.value.name;
        if (k === 'emit') {
          // `const emit = __emit` alias
          let name = 'emit';
          const first = stmts[0];
          if (first && first.type === 'VariableDeclaration') { const di = first.declarations.findIndex(d => d.init && d.init.type === 'Identifier' && d.init._ctxArg === 'emit'); if (di >= 0) { name = first.declarations[di].id.name; first.declarations.splice(di, 1); if (!first.declarations.length) stmts.shift(); } }
          sctx.ctxNames.emit = name; c.emitName = name;
          if (!emptyObj(emitsA)) { prepare(emitsA, uses); setupLines.push(`const ${name} = defineEmits(${printNode(emitsA)})`); }
        } else if (k === 'expose') sctx.ctxNames.expose = 'defineExpose';
        else if (k === 'slots') { sctx.ctxNames.slots = 'slots'; setupLines.push(`const slots = useSlots()`); uses.prog.add('__useSlots'); }
        else if (k === 'attrs') { sctx.ctxNames.attrs = 'attrs'; setupLines.push(`const attrs = useAttrs()`); uses.prog.add('__useAttrs'); }
      }
      if (!sctx.ctxNames.emit && !emptyObj(emitsA)) { prepare(emitsA, uses); setupLines.push(`defineEmits(${printNode(emitsA)})`); }
      // models: xi(props, 'name') -> defineModel
      const modelOpts = {};
      if (models) for (const p of models.properties) { const k = p.key.name || p.key.value; if (!/Modifiers$/.test(k)) modelOpts[k] = p.value; }
      for (const st of stmts) walk(st, (n) => {
        if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && VUE[n.callee._prog] === 'useModel') {
          const nm = A.strVal(n.arguments[1]); const o = modelOpts[nm];
          n.callee = { type: 'Identifier', name: 'defineModel' };
          n.arguments = [...(nm !== 'modelValue' ? [{ type: 'StringLiteral', value: nm }] : []), ...(o && o.properties.length ? [o] : [])];
        }
      });
      for (const st of stmts) {
        prepare(st, uses, sctx);
        setupLines.push(splitDecls(st));
      }
    }
    uses.prog.delete('__useSlots'); uses.prog.delete('__useAttrs');

    /* private module-level items, keep only what is referenced */
    const priv = (c.private || []).filter(it => !it.asset);
    const setupText = setupLines.join('\n') + '\n' + template;
    const keep = new Set();
    let changed = true; const refd = t => priv.filter(it => it.names.some(n => new RegExp(`(^|[^\\w$])${rename(n).replace(/\$/g, '\\$')}(?![\\w$])`).test(t)));
    let pool = setupText;
    while (changed) { changed = false; for (const it of refd(pool)) if (!keep.has(it)) { keep.add(it); changed = true; pool += '\n' + printNode(it.node); } }
    const modLines = [];
    for (const it of priv) if (keep.has(it)) { prepare(it.node, uses); modLines.push(declOf(it)); }
    for (const it of priv) if (!keep.has(it)) it.inlined = true;
    // which prog names are now defined locally
    const defined = new Set([...keep].flatMap(i => i.names)); c.pub.forEach(p => defined.add(p));
    // template-referenced names are in uses.prog too; drop the ones that were inlined hoists
    for (const it of priv) if (!keep.has(it)) it.names.forEach(n => uses.prog.delete(n));
    const imp = importsFor(uses, c.path, defined);
    if (setupLines.some(l => /\buseSlots\(\)/.test(l)) || setupLines.some(l => /\buseAttrs\(\)/.test(l))) {
      const extra = [/\buseSlots\(\)/, /\buseAttrs\(\)/].map((r, i) => setupLines.some(l => r.test(l)) ? ['useSlots', 'useAttrs'][i] : null).filter(Boolean);
      const vi = imp.findIndex(l => l.endsWith(`from 'vue'`));
      if (vi >= 0) imp[vi] = imp[vi].replace(/ \}/, ', ' + extra.join(', ') + ' }'); else imp.unshift(`import { ${extra.join(', ')} } from 'vue'`);
    }
    files[c.path] = { imports: imp, module: modLines, setup: c.setupFn ? setupLines : null, template, templateOnly: c.templateOnly, scopeId: c.scopeId, def: c.templateOnly ? c.def : null };
  }
  for (const it of A.items) for (const n of it.assigns || []) {
    const tgt = A.byName.get(n); if (!tgt || tgt.runtime) continue;
    const a = fileOfItem(it), b = fileOfItem(tgt);
    const key = f => f ? (f.kind === 'comp' ? 'c:' + f.c.fileName : 'm:' + f.m.name) : (P.compByPub.get(it.names[0]) ? 'c:' + P.compByPub.get(it.names[0]).fileName : '?');
    const ka = P.owner.get(it) ? 'c:' + P.owner.get(it).fileName : key(a);
    if (ka !== key(b)) warnings.push(`cross-file assignment: ${it.names[0] || 'stmt' + it.idx} (${ka}) writes ${n} (${key(b)})`);
  }
  return { files, warnings };

  function splitDecls(st) {
    if (st.type === 'VariableDeclaration' && st.declarations.length > 1) return st.declarations.map(d => `${d.id._reassigned || !d.init ? 'let' : 'const'} ${printNode(d)}`).join('\n');
    if (st.type === 'VariableDeclaration') { const d = st.declarations[0]; return `${d.id._reassigned || !d.init ? 'let' : 'const'} ${printNode(d)}`; }
    return printNode(st);
  }
}

module.exports = { plan, emitAll };
