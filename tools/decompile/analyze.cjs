/* Reads the bundle, splits it into top-level items, finds the Vue runtime aliases, the components,
   and which items belong to which component / shared module. Annotates identifier nodes for the printers. */
const { parse } = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const bt = require('@babel/types');

/* Minified runtime binding -> vue export (read off their definitions in the bundle). */
const VUE = {
  M: 'createElementVNode', N: 'createVNode', k: 'openBlock', w: 'unref', S: 'toDisplayString', A: 'createElementBlock',
  P: 'createTextVNode', O: 'Fragment', F: 'createCommentVNode', T: 'withCtx', j: 'createBlock', x: 'normalizeClass',
  I: 'computed', D: 'renderList', E: 'defineComponent', b: 'normalizeStyle', C: 'ref', Jr: 'renderSlot', Nr: 'onMounted',
  Ea: 'createStaticVNode', Gn: 'withDirectives', Ir: 'onBeforeUnmount', Qn: 'watch', Wr: 'resolveDynamicComponent',
  ti: 'mergeModels', xi: 'useModel', Ss: 'vModelText', Aa: 'mergeProps', so: 'Transition', Ee: 'normalizeProps',
  qr: 'createSlots', Yt: 'reactive', Is: 'withModifiers', Jn: 'inject', Mn: 'nextTick', qn: 'provide', os: 'TransitionGroup',
  wa: 'guardReactiveProps', Es: 'vModelSelect', js: 'vModelDynamic', Eo: 'vShow', Bs: 'createApp',
};
const REF_MAKERS = new Set(['ref', 'computed', 'useModel', 'shallowRef', 'toRef', 'customRef']);

function analyze(js) {
  const ast = parse(js, { sourceType: 'module' });
  const body = ast.program.body;

  /* ── items ── */
  const items = [];
  const itemByNode = new Map();
  for (const s of body) {
    if (s.type === 'VariableDeclaration') {
      for (const d of s.declarations) { const it = { idx: items.length, kind: 'decl', declKind: s.kind, node: d, init: d.init, names: Object.keys(bt.getBindingIdentifiers(d.id)) }; items.push(it); itemByNode.set(d, it); }
    } else if (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') {
      const it = { idx: items.length, kind: s.type === 'FunctionDeclaration' ? 'func' : 'class', node: s, names: [s.id.name] }; items.push(it); itemByNode.set(s, it);
    } else {
      const it = { idx: items.length, kind: 'stmt', node: s, names: [] }; items.push(it); itemByNode.set(s, it);
    }
  }
  const byName = new Map(); items.forEach(it => it.names.forEach(n => byName.set(n, it)));

  /* runtime = everything before the first app module (`route4me-app-flow` key prefix) */
  const appStart = items.findIndex(it => it.kind === 'decl' && it.init && it.init.type === 'TemplateLiteral' && it.init.quasis[0].value.cooked === 'route4me-app-flow');
  if (appStart < 0) throw new Error('app start not found');
  items.forEach(it => { it.runtime = it.idx < appStart; });

  /* ── components ── */
  const isCall = (n, name) => n && n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === name;
  const objProp = (obj, key) => obj && obj.type === 'ObjectExpression' && obj.properties.find(p => p.key && (p.key.name === key || p.key.value === key));
  const strVal = n => n && (n.type === 'StringLiteral' ? n.value : n.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : null);
  const sfcOpts = n => { // L(...) second arg -> { scopeId, render }
    const o = {}; if (!n || n.type !== 'ArrayExpression') return o;
    for (const e of n.elements) { const k = strVal(e.elements[0]); o[k] = e.elements[1]; }
    return o;
  };
  const comps = [];
  const compByItem = new Map();
  const defItemOfName = new Map(); // E({..}) item name -> comp
  for (const it of items) {
    if (it.runtime || it.kind !== 'decl' || !it.init) continue;
    const init = it.init;
    let def = null, opts = {}, renderRef = null, baseRef = null;
    if (isCall(init, 'L')) {
      const a0 = init.arguments[0]; opts = sfcOpts(init.arguments[1]);
      if (isCall(a0, 'E')) def = a0.arguments[0];
      else if (a0.type === 'Identifier') baseRef = a0.name;
      if (opts.render) renderRef = opts.render.name;
    } else if (isCall(init, 'E') && objProp(init.arguments[0], '__name')) def = init.arguments[0];
    if (def) {
      const c = { name: strVal(objProp(def, '__name').value), def, items: [it], pub: [it.names[0]], scopeId: opts.__scopeId ? strVal(opts.__scopeId) : null };
      comps.push(c); compByItem.set(it, c); defItemOfName.set(it.names[0], c);
    } else if (baseRef) {
      const c0 = defItemOfName.get(baseRef);
      if (c0 && !opts.render) { c0.items.push(it); c0.pub.push(it.names[0]); c0.scopeId = c0.scopeId || strVal(opts.__scopeId); compByItem.set(it, c0); }
      else { // template-only SFC: L({}, [['render', fn], ['__scopeId', id]])
        const baseItem = byName.get(baseRef), rItem = byName.get(renderRef);
        const scopeId = strVal(opts.__scopeId);
        const c = { name: null, def: baseItem.init, items: [baseItem, rItem, it].filter(Boolean), pub: [baseRef, it.names[0]], scopeId, templateOnly: true, renderItem: rItem };
        comps.push(c); c.items.forEach(x => compByItem.set(x, c));
      }
    }
  }
  /* the _export_sfc helper `L` */
  const sfcHelper = byName.get('L');

  return { ast, items, byName, appStart, comps, compByItem, sfcHelper, itemByNode, strVal, objProp, isCall };
}

/* Second pass with scopes: dependency edges between items + identifier annotations. */
function annotate(A) {
  const { ast, items, itemByNode, comps } = A;
  const setupFns = new Map(), renderFns = new Map();
  for (const c of comps) {
    if (c.templateOnly) { renderFns.set(c.renderItem.node, c); continue; }
    const sp = c.def.properties.find(p => p.key && p.key.name === 'setup');
    if (!sp) { c.noSetup = true; continue; }
    const fn = sp.type === 'ObjectMethod' ? sp : sp.value;
    c.setupFn = fn; setupFns.set(fn, c);
    let last = fn.body.body[fn.body.body.length - 1];
    // the minifier folds trailing statements into the return: `return (onMounted(..), watch(..), (t, n) => ...)`
    if (last && last.type === 'ReturnStatement' && last.argument && last.argument.type === 'SequenceExpression') {
      const ex = last.argument.expressions, fnExpr = ex[ex.length - 1];
      if (/Function/.test(fnExpr.type)) {
        fn.body.body.splice(fn.body.body.length - 1, 1, ...ex.slice(0, -1).map(e => ({ type: 'ExpressionStatement', expression: e })), { type: 'ReturnStatement', argument: fnExpr });
        last = fn.body.body[fn.body.body.length - 1];
      }
    }
    if (last && last.type === 'ReturnStatement' && last.argument && /Function/.test(last.argument.type)) { c.renderFn = last.argument; renderFns.set(last.argument, c); }
    else c.noRender = true;
  }
  for (const c of comps) if (c.templateOnly) c.renderFn = c.renderItem.node;

  const topItemOf = p => { let q = p; while (q) { const it = itemByNode.get(q.node); if (it) return it; q = q.parentPath; } return null; };
  items.forEach(it => { it.deps = new Set(); it.assignedFrom = new Set(); it.assigns = new Set(); });

  traverse(ast, {
    VariableDeclarator(p) {
      const id = p.node.id; if (id.type !== 'Identifier') return;
      const b = p.scope.getBinding(id.name); if (b && b.constantViolations.length) id._reassigned = true;
    },
    Program(pp) {
      for (const [name, b] of Object.entries(pp.scope.bindings)) {
        const it = A.byName.get(name);
        for (const rp of b.referencePaths) { rp.node._prog = name; const u = topItemOf(rp); if (u && u !== it) u.deps.add(name); }
        for (const vp of b.constantViolations) {
          const ids = vp.isAssignmentExpression() ? Object.values(vp.get('left').getBindingIdentifierPaths ? vp.get('left').getBindingIdentifierPaths() : {}) : vp.isUpdateExpression() ? [vp.get('argument')] : Object.values(vp.getBindingIdentifierPaths());
          for (const ip of ids) if (ip.node && ip.node.name === name) { ip.node._prog = name; ip.node._assign = true; }
          const u = topItemOf(vp); if (u && u !== it) { u.deps.add(name); u.assigns.add(name); if (it) it.assignedFrom.add(u.idx); }
        }
        // declaration ids
        if (b.identifier) b.identifier._progDecl = name;
      }
    },
    Function(fp) {
      const c = setupFns.get(fp.node);
      if (c) {
        fp.node._scopeNames = fp.scope.bindings;
        const [p0, p1] = fp.node.params;
        if (p0 && p0.type === 'Identifier') { const b = fp.scope.getBinding(p0.name); b.referencePaths.forEach(r => { r.node._props = c; }); c.propsParam = p0.name; c.propsUsedInScript = b.referencePaths.some(r => !isInside(r, c.renderFn)); }
        if (p1 && p1.type === 'ObjectPattern') for (const pr of p1.properties) {
          const k = pr.key.name, v = pr.value.name; const b = fp.scope.getBinding(v);
          if (b) b.referencePaths.forEach(r => { r.node._ctxArg = k; });
          (c.ctxArgs = c.ctxArgs || {})[k] = v;
        }
        // setup-level ref bindings
        for (const [n, b] of Object.entries(fp.scope.bindings)) {
          if (b.kind === 'param') continue;
          const d = b.path.node;
          if (d.type === 'VariableDeclarator' && d.init && d.init.type === 'CallExpression' && d.init.callee.type === 'Identifier') {
            const vn = VUE[d.init.callee.name];
            if (vn && REF_MAKERS.has(vn) && !b.constantViolations.length) b.referencePaths.forEach(r => { r.node._ref = true; });
          }
        }
      }
      const rc = renderFns.get(fp.node);
      if (rc) {
        fp.node.params.forEach((p, i) => { if (p.type !== 'Identifier') return; const b = fp.scope.getBinding(p.name); b.referencePaths.forEach(r => { r.node._renderParam = i; }); });
        if (rc.templateOnly) rc.ctxName = fp.node.params[0] && fp.node.params[0].name;
      }
    },
  });
  function isInside(rp, fnNode) { if (!fnNode) return false; let q = rp; while (q) { if (q.node === fnNode) return true; q = q.parentPath; } return false; }
}

module.exports = { analyze, annotate, VUE, REF_MAKERS };
