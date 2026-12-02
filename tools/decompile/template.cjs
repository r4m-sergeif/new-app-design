/* Compiled Vue render function (AST) -> SFC <template> source. */
const generate = require('@babel/generator').default;
const { VUE } = require('./analyze.cjs');

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const vueName = n => n && n.type === 'Identifier' && n._prog && VUE[n._prog] ? VUE[n._prog] : null;
const callName = n => n && n.type === 'CallExpression' ? vueName(n.callee) : null;
const isCache = n => n && n.type === 'MemberExpression' && n.object.type === 'Identifier' && n.object._renderParam === 1;
function strip(n) { // cache wrappers: `_cache[0] ||= x`, `(_cache[0] ||= x)`
  while (n && n.type === 'AssignmentExpression' && (n.operator === '||=' || n.operator === '=') && isCache(n.left)) n = n.right;
  while (n && n.type === 'LogicalExpression' && n.operator === '||' && isCache(n.left) && n.right.type === 'AssignmentExpression' && isCache(n.right.left)) n = n.right.right;
  return n;
}
const strLit = n => n && (n.type === 'StringLiteral' ? n.value : n.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis.map(q => q.value.cooked).join('') : null);
const isNum = n => n && n.type === 'NumericLiteral';

function makeTemplate(c, X) {
  /* X: { rename(progName) -> string, compTag(progName) -> tag|null, hoist(name) -> node|null, use(progName), warn(msg) } */
  const warn = m => X.warn(`[${c.fileName}] ${m}`);

  /* ── expressions ── */
  function tx(n, pmap) {
    if (n == null || typeof n !== 'object') return n;
    if (Array.isArray(n)) return n.map(x => tx(x, pmap));
    switch (n.type) {
      case 'Identifier': {
        if (pmap && pmap[n.name] && !n._prog) return { type: 'Identifier', name: pmap[n.name] };
        if (n._props) return { type: 'Identifier', name: '$props' };
        if (n._renderParam === 0) return { type: 'Identifier', name: c.templateOnly ? '$props' : '_ctx' };
        if (n._prog) { X.use(n._prog); return { type: 'Identifier', name: X.rename(n._prog) }; }
        return { type: 'Identifier', name: n.name };
      }
      case 'CallExpression': {
        const v = vueName(n.callee);
        if (v === 'unref') return tx(n.arguments[0], pmap);
        if (v === 'normalizeClass' || v === 'normalizeStyle' || v === 'toDisplayString') return tx(n.arguments[0], pmap);
        break;
      }
      case 'MemberExpression': case 'OptionalMemberExpression': {
        const o = n.object;
        if (o.type === 'Identifier' && !n.computed) {
          const p = n.property.name;
          if (o._ref && p === 'value') return { type: 'Identifier', name: o.name };
          if (o._props) return c.setupNames.has(p) ? mem('$props', p) : { type: 'Identifier', name: p };
          if (o._renderParam === 0) return { type: 'Identifier', name: p };
        }
        break;
      }
      case 'AssignmentExpression': if (isCache(n.left)) return tx(strip(n), pmap); break;
      case 'UnaryExpression':
        if (n.operator === '!' && n.argument.type === 'NumericLiteral' && (n.argument.value === 0 || n.argument.value === 1)) return { type: 'BooleanLiteral', value: n.argument.value === 0 };
        if (n.operator === 'void' && n.argument.type === 'NumericLiteral' && n.argument.value === 0) return { type: 'Identifier', name: 'undefined' };
        break;
      case 'ObjectProperty': {
        // shorthand {a} where a gets renamed must stop being shorthand
        const r = { ...n, key: n.computed ? tx(n.key, pmap) : n.key.type === 'StringLiteral' ? { type: 'StringLiteral', value: n.key.value } : n.key, value: tx(n.value, pmap) };
        delete r.extra;
        if (n.shorthand && !(r.value.type === 'Identifier' && r.value.name === n.key.name)) r.shorthand = false;
        return clean(r);
      }
    }
    const r = {};
    for (const k of Object.keys(n)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'leadingComments' || k === 'trailingComments' || k === 'extra') continue;
      const v = n[k];
      if (k === 'property' && !n.computed && (n.type === 'MemberExpression' || n.type === 'OptionalMemberExpression')) { r[k] = v; continue; }
      if ((k === 'key') && !n.computed && /Property|Method/.test(n.type)) { r[k] = v.type === 'StringLiteral' ? { type: 'StringLiteral', value: v.value } : v; continue; }
      r[k] = v && typeof v === 'object' ? tx(v, pmap) : v;
    }
    return r;
  }
  const mem = (o, p) => ({ type: 'MemberExpression', object: { type: 'Identifier', name: o }, property: { type: 'Identifier', name: p }, computed: false });
  const clean = r => { delete r.start; delete r.end; delete r.loc; return r; };
  function ex(n, pmap) {
    const out = generate(tx(n, pmap), { concise: true, jsescOption: { quotes: 'single', minimal: true } }).code;
    if (/\b(openBlock|createElementBlock|createVNode|createElementVNode|withCtx|renderList)\(/.test(out)) warn('runtime helper left in expression: ' + out.slice(0, 120));
    // a `"` can only sit inside a string / template / regex literal here, where \u0022 means the same: keeps attribute values free of &quot;
    return out.replace(/;$/, '').replace(/"/g, '\\u0022');
  }
  const esc = s => s.replace(/&(?=[#a-zA-Z0-9]+;)/g, '&amp;').replace(/"/g, '&quot;');
  const escText = s => s.replace(/&(?=[#a-zA-Z0-9]+;)/g, '&amp;').replace(/</g, '&lt;').replace(/\{\{/g, '{&#123;');

  /* ── handlers ── */
  function handler(v0) {
    let v = strip(v0), mods = [];
    if (callName(v) === 'withModifiers') { mods = v.arguments[1].elements.map(strLit); v = strip(v.arguments[0]); }
    if (/Function/.test(v.type)) {
      const ps = v.params;
      // (...args) => X && X(...args)   ->  X
      if (ps.length === 1 && ps[0].type === 'RestElement' && v.body.type === 'LogicalExpression' && v.body.operator === '&&' && v.body.right.type === 'CallExpression')
        return { code: ex(v.body.left), mods };
      if (ps.length <= 1 && (!ps[0] || ps[0].type === 'Identifier')) {
        const pmap = ps[0] ? { [ps[0].name]: '$event' } : null;
        if (v.body.type === 'BlockStatement') {
          const parts = v.body.body.map(s => s.type === 'ExpressionStatement' ? ex(s.expression, pmap) : null);
          if (parts.every(Boolean)) return { code: parts.join('; '), mods };
          return { code: ex(v), mods };
        }
        let b = v.body;
        if (b.type === 'SequenceExpression') return { code: b.expressions.map(e => ex(e, pmap)).join('; '), mods };
        return { code: ex(b, pmap), mods };
      }
      return { code: ex(v), mods };
    }
    return { code: ex(v), mods };
  }

  /* ── props object -> attributes ── */
  function propsObj(p) {
    p = strip(p);
    if (!p || p.type === 'NullLiteral') return [];
    if (p.type === 'Identifier' && !p._ref) { const h = X.hoist(p); if (h) return propsObj(h); }
    if (p.type === 'ObjectExpression') return p.properties;
    const v = callName(p);
    if (v === 'normalizeProps' || v === 'guardReactiveProps') return propsObj(p.arguments[0]);
    if (v === 'mergeProps') return p.arguments.flatMap(a => { const pa = strip(a); return pa.type === 'ObjectExpression' || (pa.type === 'Identifier' && X.hoist(pa)) ? propsObj(pa) : [{ type: 'SpreadElement', argument: pa }]; });
    return [{ type: 'SpreadElement', argument: p }];
  }
  function attrs(p, isComp) {
    const list = propsObj(p), out = [];
    const keyOf = q => q.key && (q.key.type === 'Identifier' ? q.key.name : q.key.value);
    const byKey = new Map(list.filter(q => q.type !== 'SpreadElement').map(q => [keyOf(q), q]));
    const done = new Set();
    for (const q of list) {
      if (q.type === 'SpreadElement') { out.push({ a: `v-bind="${esc(ex(q.argument))}"` }); continue; }
      const k = keyOf(q); if (done.has(k)) continue;
      const v = strip(q.value);
      if (k === 'key') { out.push(isNum(v) ? { a: `:key="${v.value}"`, autoKey: true } : { a: `:key="${esc(ex(v))}"` }); continue; }
      if (k === 'ref_for' || k === 'ref_key') continue;
      if (k === 'ref') { const rk = byKey.get('ref_key'); out.push({ a: rk ? `ref="${v.type === 'Identifier' ? v.name : strLit(rk.value)}"` : strLit(v) != null ? `ref="${strLit(v)}"` : `:ref="${esc(ex(v))}"` }); continue; }
      if (k === 'class') {
        const s = strLit(v); if (s != null) { out.push({ a: `class="${esc(s)}"` }); continue; }
        let a = callName(v) === 'normalizeClass' ? v.arguments[0] : v;
        if (a.type === 'ArrayExpression' && a.elements.length >= 2 && strLit(a.elements[0]) != null) {
          out.push({ a: `class="${esc(strLit(a.elements[0]))}"` });
          const rest = a.elements.slice(1); out.push({ a: `:class="${esc(rest.length === 1 ? ex(rest[0]) : ex({ type: 'ArrayExpression', elements: rest }))}"` });
        } else out.push({ a: `:class="${esc(ex(a))}"` });
        continue;
      }
      if (k === 'style') {
        const s = strLit(v); if (s != null) { out.push({ a: `style="${esc(s)}"` }); continue; }
        const a = callName(v) === 'normalizeStyle' ? v.arguments[0] : v;
        out.push({ a: `:style="${esc(ex(a))}"` }); continue;
      }
      if (k === 'innerHTML') { out.push({ a: `v-html="${esc(ex(v))}"` }); continue; }
      if (k === 'textContent') { out.push({ a: `v-text="${esc(ex(v))}"` }); continue; }
      if (/^on[A-Z:]/.test(k) || /^on[a-z]+:/.test(k)) {
        let ev = k.slice(2); const mods = [];
        let m; while ((m = ev.match(/(Capture|Once|Passive)$/)) && ev !== m[1]) { mods.unshift(m[1].toLowerCase()); ev = ev.slice(0, -m[1].length); }
        ev = ev[0].toLowerCase() + ev.slice(1);   // onUpdate:modelValue -> update:modelValue
        // component v-model
        if (isComp && ev.startsWith('update:')) {
          const prop = ev.slice(7), pq = byKey.get(prop), hv = strip(v);
          if (pq && /Function/.test(hv.type) && hv.params.length === 1 && hv.body.type === 'AssignmentExpression' && hv.body.right.type === 'Identifier' && hv.body.right.name === hv.params[0].name && ex(hv.body.left) === ex(strip(pq.value))) {
            const mq = byKey.get(prop === 'modelValue' ? 'modelModifiers' : prop + 'Modifiers');
            const mm = mq && mq.value.type === 'ObjectExpression' ? mq.value.properties.map(x => '.' + keyOf(x)).join('') : '';
            if (mq) done.add(keyOf(mq));
            const idx = out.findIndex(o => o.prop === prop); if (idx >= 0) out.splice(idx, 1);
            done.add(prop);
            out.push({ a: `v-model${prop === 'modelValue' ? '' : ':' + prop}${mm}="${esc(ex(strip(pq.value)))}"` });
            continue;
          }
        }
        const h = handler(v);
        out.push({ a: `@${ev}${[...mods, ...h.mods].map(x => '.' + x).join('')}="${esc(h.code)}"`, ev });
        continue;
      }
      const s = strLit(v);
      if (s != null) out.push({ a: `${k}="${esc(s)}"`, prop: k });
      else out.push({ a: `:${k}="${esc(ex(v))}"`, prop: k });
    }
    return out;
  }

  /* ── vnodes ── */
  function text(n) {
    n = strip(n);
    const s = strLit(n); if (s != null) return s === '' ? [] : [{ t: 'text', v: s }];
    if (callName(n) === 'toDisplayString') return [{ t: 'interp', e: ex(n.arguments[0]) }];
    if (n.type === 'BinaryExpression' && n.operator === '+') return [...text(n.left), ...text(n.right)];
    if (n.type === 'TemplateLiteral') { const r = []; n.quasis.forEach((q, i) => { if (q.value.cooked) r.push({ t: 'text', v: q.value.cooked }); if (n.expressions[i]) r.push(...text(n.expressions[i])); }); return r; }
    return [{ t: 'interp', e: ex(n) }];
  }
  function children(a) {
    a = strip(a);
    if (!a || a.type === 'NullLiteral') return [];
    if (a.type === 'ArrayExpression') return a.elements.flatMap(e => e.type === 'SpreadElement' ? children(e.argument) : conv(e));
    return text(a);
  }
  function tagOf(tn) {
    tn = strip(tn);
    const s = strLit(tn); if (s != null) return { tag: s };
    const v = vueName(tn);
    if (v === 'Fragment') return { frag: true };
    if (v === 'Transition' || v === 'TransitionGroup') return { tag: v, comp: true };
    if (callName(tn) === 'resolveDynamicComponent') return { tag: 'component', comp: true, is: ex(tn.arguments[0]) };
    let id = callName(tn) === 'unref' ? tn.arguments[0] : tn;
    if (id.type === 'Identifier' && id._prog) { const t = X.compTag(id._prog); if (t) { X.use(id._prog); return { tag: t, comp: true }; } }
    return { tag: 'component', comp: true, is: ex(tn) };
  }
  function slotsOf(o) {
    o = strip(o);
    if (!o || o.type === 'NullLiteral') return [];
    if (o.type === 'ArrayExpression') return children(o);
    if (callName(o) === 'createSlots') {
      const base = slotsOf(o.arguments[0]);
      const dyn = o.arguments[1].elements.flatMap(d => {
        d = strip(d);
        if (d.type === 'ConditionalExpression') {
          const isVoid = n => n.type === 'UnaryExpression' && n.operator === 'void' || n.type === 'Identifier' && n.name === 'undefined';
          if (isVoid(d.consequent)) { const t = slotTpl(d.alternate); t.attrs.unshift({ a: `v-if="${esc('!' + wrapP(ex(d.test)))}"` }); return [t]; }
          const t = slotTpl(d.consequent); t.attrs.unshift({ a: `v-if="${esc(ex(d.test))}"` }); return [t];
        }
        return [slotTpl(d)];
      });
      return wrapDefault(base).concat(dyn);
    }
    if (o.type !== 'ObjectExpression') { warn('slots: ' + o.type); return [{ t: 'raw', html: `<!-- TODO slots ${o.type} -->` }]; }
    const slots = o.properties.filter(q => !(q.key && (q.key.name === '_' || q.key.value === '_')));
    const res = slots.map(q => {
      const name = q.key.type === 'Identifier' ? q.key.name : q.key.value;
      const fn = callName(q.value) === 'withCtx' ? q.value.arguments[0] : q.value;
      return { name, fn };
    });
    if (res.length === 1 && res[0].name === 'default' && !res[0].fn.params.length) return fnBody(res[0].fn);
    return res.map(s => ({ t: 'el', tag: 'template', attrs: [{ a: `#${s.name}${s.fn.params.length ? `="${esc(s.fn.params.map(p => gen(p)).join(', '))}"` : ''}` }], children: fnBody(s.fn) }));
  }
  function wrapDefault(nodes) { return nodes.length && nodes.every(n => n.tag === 'template' && n.attrs[0].a.startsWith('#')) ? nodes : nodes.length ? [{ t: 'el', tag: 'template', attrs: [{ a: '#default' }], children: nodes }] : []; }
  function slotTpl(d) { // { name, fn, key }
    const nm = d.properties.find(q => q.key.name === 'name'), fq = d.properties.find(q => q.key.name === 'fn');
    const fn = callName(fq.value) === 'withCtx' ? fq.value.arguments[0] : fq.value;
    const name = strLit(nm.value);
    return { t: 'el', tag: 'template', attrs: [{ a: name != null ? `#${name}${fn.params.length ? `="${esc(fn.params.map(gen).join(', '))}"` : ''}` : `#[${esc(ex(nm.value))}]` }], children: fnBody(fn) };
  }
  const wrapP = s => /^[\w$.]+$/.test(s) ? s : `(${s})`;
  const gen = p => generate(tx(p), { concise: true, jsescOption: { quotes: 'single' } }).code;
  function fnBody(fn) {
    let b = fn.body;
    if (b.type === 'BlockStatement') { const r = b.body.find(s => s.type === 'ReturnStatement'); if (b.body.length > 1) warn('block-bodied slot/list fn'); b = r ? r.argument : null; }
    return b ? children(b.type === 'ArrayExpression' ? b : { type: 'ArrayExpression', elements: [b] }) : [];
  }

  function vnode(call) {
    const [tn, p, ch] = call.arguments;
    const T = tagOf(tn);
    if (T.frag) {
      const chs = strip(ch);
      if (callName(chs) === 'renderList') return vfor(chs, p);
      const kids = children(chs);
      const a = attrs(p, false);
      return [{ t: 'frag', attrs: a, children: kids }];
    }
    const node = { t: 'el', tag: T.tag, comp: !!T.comp, attrs: attrs(p, T.comp), children: [] };
    if (T.is) node.attrs.unshift({ a: `:is="${esc(T.is)}"` });
    node.children = T.comp ? slotsOf(ch) : children(ch);
    return [node];
  }
  function vfor(rl, fragProps) {
    const [src, fn] = rl.arguments;
    const alias = fn.params.length === 1 ? gen(fn.params[0]) : `(${fn.params.map(gen).join(', ')})`;
    const srcS = ex(src);
    const kids = fnBody(fn);
    const dir = { a: `v-for="${esc(alias)} in ${esc(srcS)}"` };
    if (kids.length === 1 && kids[0].t === 'el') { kids[0].attrs.unshift(dir); return kids; }
    if (kids.length === 1 && kids[0].t === 'frag') { return [{ t: 'el', tag: 'template', attrs: [dir, ...kids[0].attrs], children: kids[0].children }]; }
    return [{ t: 'el', tag: 'template', attrs: [dir], children: kids }];
  }
  function cond(e) {
    const br = []; let cur = e;
    while (cur && cur.type === 'ConditionalExpression') { br.push({ test: cur.test, cons: cur.consequent }); cur = strip(cur.alternate); }
    const isPlaceholder = cur && callName(cur) === 'createCommentVNode';
    if (!isPlaceholder) br.push({ test: null, cons: cur });
    // `a ? <nothing> : X`  ->  X v-if="!a"
    const empty = n => { n = strip(n); return n && callName(n) === 'createCommentVNode' && strLit(n.arguments[0]) === 'v-if'; };
    if (br.length === 2 && !br[1].test && empty(br[0].cons)) br.splice(0, 2, { test: { type: 'UnaryExpression', operator: '!', prefix: true, argument: br[0].test, _neg: true }, cons: br[1].cons });
    return br.map((b, i) => {
      let nodes = conv(b.cons);
      let node;
      if (nodes.length === 1 && nodes[0].t === 'el') node = nodes[0];
      else if (nodes.length === 1 && nodes[0].t === 'frag') node = { t: 'el', tag: 'template', attrs: nodes[0].attrs, children: nodes[0].children };
      else node = { t: 'el', tag: 'template', attrs: [], children: nodes };
      node.attrs = node.attrs.filter(a => !a.autoKey);
      const d = i === 0 ? `v-if="${esc(ex(b.test))}"` : b.test ? `v-else-if="${esc(ex(b.test))}"` : 'v-else';
      node.attrs.unshift({ a: d });
      return node;
    });
  }
  function conv(e) {
    e = strip(e);
    if (!e) return [];
    if (e.type === 'SequenceExpression') return conv(e.expressions[e.expressions.length - 1]);
    if (e.type === 'ConditionalExpression') return cond(e);
    const v = callName(e);
    switch (v) {
      case 'createElementBlock': case 'createElementVNode': case 'createBlock': case 'createVNode': return vnode(e);
      case 'createCommentVNode': { const s = strLit(e.arguments[0]); return s && s !== 'v-if' ? [{ t: 'raw', html: `<!--${s}-->` }] : []; }
      case 'createTextVNode': return e.arguments.length ? text(e.arguments[0]) : [{ t: 'text', v: ' ' }];
      case 'toDisplayString': return [{ t: 'interp', e: ex(e.arguments[0]) }];
      case 'createStaticVNode': return [{ t: 'raw', html: strLit(e.arguments[0]).replace(/ data-v-[0-9a-f]{8}(="")?/g, '') }];
      case 'renderSlot': {
        const [, nm, pr, fb] = e.arguments;
        const name = strLit(nm);
        const a = attrs(pr, false);
        if (name !== 'default') a.unshift(name != null ? { a: `name="${name}"` } : { a: `:name="${esc(ex(nm))}"` });
        return [{ t: 'el', tag: 'slot', attrs: a, children: fb && /Function/.test(fb.type) ? fnBody(fb) : [] }];
      }
      case 'withDirectives': {
        const nodes = conv(e.arguments[0]); const node = nodes[0];
        for (const d of e.arguments[1].elements) {
          const [dir, val, arg, mods] = d.elements;
          const dn = vueName(dir);
          const modS = mods && mods.type === 'ObjectExpression' ? mods.properties.map(q => '.' + (q.key.name || q.key.value)).join('') : '';
          const argS = arg && strLit(arg) ? ':' + strLit(arg) : '';
          if (dn === 'vShow') node.attrs.push({ a: `v-show="${esc(ex(val))}"` });
          else if (dn && dn.startsWith('vModel')) {
            node.attrs = node.attrs.filter(a => a.ev !== 'update:modelValue');
            node.attrs.push({ a: `v-model${modS}="${esc(ex(val))}"` });
          } else {
            const nm = dir.type === 'Identifier' && dir._prog ? X.directive(dir._prog) : null;
            if (!nm) warn('custom directive ' + gen(dir));
            node.attrs.push({ a: `v-${nm || 'TODO'}${argS}${modS}${val ? `="${esc(ex(val))}"` : ''}` });
          }
        }
        return nodes;
      }
    }
    if (e.type === 'StringLiteral' || e.type === 'TemplateLiteral' || e.type === 'BinaryExpression') return text(e);
    warn('unhandled vnode expr: ' + gen(e).slice(0, 140));
    return [{ t: 'raw', html: `<!-- TODO: ${gen(e).slice(0, 80).replace(/--/g, '- -')} -->` }];
  }

  /* ── print ── */
  function print(nodes, ind) {
    const inline = nodes.some(n => n.t === 'text' || n.t === 'interp');
    if (inline) return ind + nodes.map(n => one(n, '')).join('');
    return nodes.map(n => one(n, ind)).join('\n');
  }
  function one(n, ind) {
    if (n.t === 'text') return escText(n.v);
    if (n.t === 'interp') return `{{ ${n.e} }}`;
    if (n.t === 'raw') return ind + n.html;
    if (n.t === 'frag') return print(n.children, ind);
    const as = n.attrs.map(a => a.a);
    const flat = as.length ? ' ' + as.join(' ') : '';
    const multi = ind.length + n.tag.length + flat.length > 110 && as.length > 1;
    const open = multi ? `<${n.tag}\n${as.map(a => ind + '  ' + a).join('\n')}\n${ind}` : `<${n.tag}${flat}`;
    if (!n.children.length) return ind + open + (VOID.has(n.tag) || n.comp || n.tag === 'slot' || n.tag === 'component' ? (multi ? '/>' : ' />') : `></${n.tag}>`);
    const inline = n.children.some(k => k.t === 'text' || k.t === 'interp');
    if (inline) return ind + open + '>' + n.children.map(k => one(k, '')).join('') + `</${n.tag}>`;
    return ind + open + '>\n' + print(n.children, ind + '  ') + '\n' + ind + `</${n.tag}>`;
  }

  /* render fn body -> template */
  const rf = c.renderFn;
  let body = rf.body;
  if (body.type === 'BlockStatement') { const r = body.body[body.body.length - 1]; if (body.body.length > 1) warn('render fn has statements'); body = r.argument; }
  const nodes = conv(body);
  return print(nodes, '  ');
}

module.exports = { makeTemplate };
