/* Bundle CSS -> per-component <style scoped> blocks + global head/tail CSS. Undoes Vue's scoped transform. */
const postcss = require('postcss');
const sp = require('postcss-selector-parser');

const ID_RE = /data-v-([0-9a-f]{8})(-s)?/;

function unscopeSelector(sel, id) {
  return sp(root => {
    root.each(selector => {
      // split into compounds
      const comps = [[]]; const combs = [];
      selector.each(n => { if (n.type === 'combinator') { combs.push(n); comps.push([]); } else comps[comps.length - 1].push(n); });
      let at = -1, slotted = false;
      comps.forEach((c, i) => c.forEach(n => { if (n.type === 'attribute' && n.attribute.startsWith('data-v-' + id)) { at = i; if (n.attribute.endsWith('-s')) slotted = true; } }));
      if (at < 0) return;
      const str = c => c.filter(n => !(n.type === 'attribute' && n.attribute.startsWith('data-v-' + id))).map(String).join('');
      const parts = comps.map(str);
      const join = (from, to) => { let s = ''; for (let i = from; i <= to; i++) { if (i > from) s += String(combs[i - 1]); s += parts[i]; } return s; };
      const last = comps.length - 1;
      let out;
      if (slotted) {
        out = (at > 0 ? join(0, at - 1) + String(combs[at - 1]) : '') + `:slotted(${parts[at].trim() || '*'})` + (at < last ? String(combs[at]) + join(at + 1, last) : '');
      } else if (at === last) {
        if (!parts[at].trim()) parts[at] = '*';
        out = join(0, at);
      } else {
        // `.a :deep(.b)` compiles to `.a[data-v] .b`
        const head = join(0, at).trim(), comb = String(combs[at]).trim(), tail = join(at + 1, last).trim();
        out = (head ? head + ' ' : '') + (comb && head ? comb + ' ' : '') + `:deep(${tail})`;
        if (comb && !head) out = `:deep(${comb} ${tail})`;
      }
      selector.replaceWith(sp.selector({ value: '' }).append(sp.string({ value: out.trim() })));
    });
  }).processSync(sel);
}

function idsIn(node) {
  const ids = new Set();
  if (node.walkRules) node.walkRules(r => { const m = r.selector.match(new RegExp(ID_RE, 'g')); if (m) m.forEach(x => ids.add(x.slice(7, 15))); });
  if (node.type === 'rule') { const m = node.selector.match(new RegExp(ID_RE, 'g')); if (m) m.forEach(x => ids.add(x.slice(7, 15))); }
  if (node.type === 'atrule' && /keyframes$/.test(node.name)) { const m = node.params.match(/-([0-9a-f]{8})$/); if (m) ids.add(m[1]); }
  return ids;
}

function splitCss(css, knownIds) {
  const root = postcss.parse(css);
  const nodes = root.nodes.slice();
  const seq = nodes.map(n => { const ids = [...idsIn(n)].filter(i => knownIds.has(i)); return { n, ids }; });
  const firstScoped = seq.findIndex(s => s.ids.length), lastScoped = seq.length - 1 - [...seq].reverse().findIndex(s => s.ids.length);
  const head = [], tail = [], byId = new Map(), plainById = new Map();
  const push = (m, id, n) => { if (!m.has(id)) m.set(id, []); m.get(id).push(n); };
  let prevId = null;
  seq.forEach((s, i) => {
    if (!s.ids.length) {
      if (i < firstScoped) head.push(s.n); else if (i > lastScoped) tail.push(s.n); else push(plainById, prevId, s.n);
      return;
    }
    if (s.ids.length > 1 && s.n.type === 'atrule') {
      for (const id of s.ids) { const cl = s.n.clone(); cl.nodes = []; s.n.each(ch => { if (idsIn(ch).has(id)) cl.append(ch.clone()); }); push(byId, id, cl); }
      prevId = s.ids[s.ids.length - 1]; return;
    }
    push(byId, s.ids[0], s.n); prevId = s.ids[0];
  });
  // undo scoping per component
  const out = new Map();
  for (const [id, list] of byId) {
    const r = postcss.root(); list.forEach(n => r.append(n.clone()));
    const kf = new Set();
    r.walkAtRules(/keyframes$/, a => { const m = a.params.match(new RegExp(`^(.*)-${id}$`)); if (m) { kf.add(m[1]); a.params = m[1]; } });
    r.walkRules(rule => {
      if (rule.parent && rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
      rule.selector = rule.selectors.map(s => s.includes('data-v-' + id) ? unscopeSelector(s, id) : s).join(',\n');
    });
    if (kf.size) r.walkDecls(/^animation(-name)?$/, d => { d.value = d.value.replace(new RegExp(`\\b([\\w-]+)-${id}\\b`, 'g'), (m, k) => kf.has(k) ? k : m); });
    out.set(id, r.toString());
  }
  const plain = new Map([...plainById].map(([id, list]) => { const r = postcss.root(); list.forEach(n => r.append(n.clone())); return [id, r.toString()]; }));
  const toS = list => { const r = postcss.root(); list.forEach(n => r.append(n.clone())); return r.toString(); };
  return { head: toS(head), tail: toS(tail), scoped: out, plain };
}

module.exports = { splitCss, unscopeSelector };
