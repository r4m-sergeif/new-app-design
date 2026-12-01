/*!
 * Typeface — style configurator for R4M Next.
 * A standalone module: it does not touch the app bundle. It reads the live DOM / CSSOM,
 * keeps its edits in localStorage and applies them through one generated <style id="tf-style">.
 *
 *  Settings (gear, top right)
 *    Styles  — global library: Color / Type / Space / Radius / Shadow. Edit, rename, add, hide, reset.
 *    Inspect — click any element: see its styles, switch a linked style/token, detach and edit by hand.
 */
(function () {
  'use strict';
  if (window.__typeface) return;
  window.__typeface = {};

  /* ───────────────────────── helpers ───────────────────────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 8);
  const cssEsc = s => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^\w-]/g, '\\$&');
  const SCRIPT = document.currentScript;
  const BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^/]*$/, '') : 'typeface/';
  const STRONG = ':root .r4m-next.r4m-next.r4m-next.r4m-next';

  /* ───────────────────────── state ───────────────────────── */
  const KEY = 'typeface:v2';
  /* The type scale: every text on every screen snaps to one of these. Best-practice rules used:
     one family, <= 3 weights per size, one line-height per size, a modular step between sizes (12·13·15·17·20·26·32). */
  const OS = '"Open Sans", -apple-system, system-ui, sans-serif';
  const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
  const SYS = '-apple-system, system-ui, sans-serif';
  const T = (id, name, family, size, weight, lh, ls, tt) => ({ id, name, scale: true, key: null, orig: { family, size, weight: String(weight), lh, ls, tt: tt || 'none' }, value: { family, size, weight: String(weight), lh, ls, tt: tt || 'none' } });
  const defaultStyles = () => [
    T('display', 'Heading/Display', OS, '32px', 800, '38px', '-0.64px'),
    T('title-l', 'Heading/Title L', OS, '26px', 800, '32px', '-0.52px'),
    T('title-m', 'Heading/Title M', OS, '20px', 800, '26px', '-0.4px'),
    T('headline', 'Heading/Headline', OS, '17px', 700, '24px', 'normal'),
    T('body-xl', 'Body/Extra large', OS, '20px', 400, '26px', 'normal'),
    T('body-l', 'Body/Large', OS, '17px', 500, '24px', 'normal'),
    T('body', 'Body/Default', OS, '15px', 400, '21px', 'normal'),
    T('body-strong', 'Body/Strong', OS, '15px', 700, '21px', 'normal'),
    T('caption', 'Caption/Default', OS, '13px', 400, '18px', 'normal'),
    T('caption-strong', 'Caption/Strong', OS, '13px', 700, '18px', 'normal'),
    T('label', 'Label/Small', OS, '12px', 700, '16px', 'normal'),
    T('overline', 'Label/Overline', OS, '12px', 700, '16px', '0.84px', 'uppercase'),
    T('system', 'System/Status bar', SYS, '17px', 600, '22px', 'normal'),
    T('mono', 'Mono/Default', MONO, '12px', 400, '16px', 'normal'),
    T('mono-l', 'Mono/Code', MONO, '17px', 700, '24px', '0.68px'),
  ];
  /* Which scale style an arbitrary text tuple belongs to (merge rule). */
  function snapText(t) {
    const size = parseFloat(t.size), w = parseInt(t.weight, 10) || 400, ls = parseFloat(t.ls) || 0;
    const fam = firstFamily(t.family);
    if (/mono|menlo|courier/i.test(fam)) return size >= 16 ? 'mono-l' : 'mono';
    if (!/open sans/i.test(fam)) return 'system';
    if (size >= 30) return 'display';
    if (size >= 24) return 'title-l';
    if (size >= 19) return w >= 700 ? 'title-m' : 'body-xl';
    if (size >= 16) return w >= 600 ? 'headline' : 'body-l';
    if (size >= 14) return w >= 600 ? 'body-strong' : 'body';
    if (size >= 13) return w >= 600 ? 'caption-strong' : 'caption';
    return (t.tt === 'uppercase' || ls >= 0.5) ? 'overline' : 'label';
  }
  /* Radius scale. Hairlines (<=3px), pills and circles are left alone. */
  const RSCALE = [['xs', 4], ['sm', 8], ['md', 12], ['lg', 16], ['xl', 28]];
  const snapRadius = px => px <= 3 ? null : px <= 5 ? 'xs' : px <= 9 ? 'sm' : px <= 14 ? 'md' : px <= 19 ? 'lg' : 'xl';
  const defaultCustom = () => RSCALE.map(r => ({ name: '--r-' + r[0], kind: 'radius', value: r[1] + 'px', group: 'Radius' })).concat([{ name: '--shadow-lift', kind: 'shadow', value: '0 12px 32px rgba(30,43,72,.16), 0 2px 6px rgba(30,43,72,.06)', group: 'Elevation' }]);
  const defaultLabels = () => { const l = { '--shadow-lift': 'lift' }; RSCALE.forEach(r => { l['--r-' + r[0]] = r[0] + ' · ' + r[1]; }); return l; };
  /* Project preset (Cobalt): the starting point for a fresh browser and for "Reset all". Imported from a Typeface export on 2026-11-23.
     Paste a newer export's values here to change the project default; saved states in localStorage keep their own values until Reset. */
  const PRESET = {
    palette: 'orchid', mode: 'light',
    tokens: {
      '--c-text-1': '#0f1b3d', '--c-text-2': '#3f4d78', '--c-text-3': '#5d6a8f', '--c-bg': '#f2f5fc', '--c-surface': '#ffffff', '--c-surface-2': '#e6ecf9',
      '--c-line': '#dbe3f4', '--c-line-strong': '#c0cde8', '--c-primary': '#1e3a8a', '--c-primary-soft': '#e0e8fb', '--c-action': '#2563eb', '--c-action-press': '#1d4ed8',
      '--c-on-action': '#ffffff', '--c-success': '#16a34a', '--c-success-soft': '#dcf5e4', '--c-danger': '#e11d48', '--c-danger-soft': '#fde4ea',
      '--c-warning': '#db4d00', '--c-warning-soft': '#fbeae0', '--c-nav-bg': '#0f1f4d', '--c-nav-ink': '#ffffff', '--c-nav-ink-2': '#a9b8e0',
      '--c-pin': '#3b82f6', '--c-route': '#2f5fd0', '--c-route-done': '#c0cde8', '--c-map-land': '#eaf0fa', '--c-map-road': '#ffffff', '--c-map-water': '#cfe0fb', '--c-map-park': '#daf0dc',
      '--c-control': '#80bf00', '--c-on-control': '#ffffff',
      '--r-xs': '3px', '--r-sm': '6px', '--r-md': '5px', '--r-lg': '7px', '--r-xl': '24px',
      '--shadow-float': '0 7.4px 25.9px rgba(30, 43, 72,0.259)', '--shadow-sheet': '0 -14.8px 59.2px rgba(30, 43, 72,0.222)',
      '--shadow-card': '0 1.9px 3.7px rgba(30, 43, 72,0.074), 0 14.8px 44.4px rgba(30, 43, 72,0.111)', '--shadow-action': 'none',
      '--shadow-lift': '0 22.2px 59.2px rgba(30,43,72,0.296), 0 3.7px 11.1px rgba(30,43,72,0.111)'
    },
    // theme sliders (Presets tab) that produce the values above; applyTheme() recomputes from these
    th: { hw: 700, bw: 500, sw: 700, hls: -1, rs: 3, rm: 5, rl: 24, ts: 110, shOn: true, shK: 185, shB: 185, glOn: false, glK: 100, glB: 100,
          pc: null, pz: 100, pnum: true, pout: false, psh: false, pstk: '#965e40', pw: 1, ptx: null },
    // text styles: id -> [size, weight, line-height, letter-spacing]
    styles: {
      'display': ['35px', 700, '42px', '-0.35px'], 'title-l': ['29px', 700, '35px', '-0.29px'], 'title-m': ['22px', 700, '29px', '-0.22px'], 'headline': ['19px', 700, '26px', '-0.19px'],
      'body-xl': ['22px', 500, '29px', 'normal'], 'body-l': ['19px', 500, '26px', 'normal'], 'body': ['17px', 500, '23px', 'normal'], 'body-strong': ['17px', 700, '23px', 'normal'],
      'caption': ['14px', 500, '20px', 'normal'], 'caption-strong': ['14px', 700, '20px', 'normal'], 'label': ['13px', 700, '18px', 'normal'], 'overline': ['13px', 700, '18px', '0.84px'],
      'system': ['19px', 600, '24px', 'normal'], 'mono': ['13px', 400, '18px', 'normal'], 'mono-l': ['19px', 700, '26px', '0.68px']
    }
  };
  /* Project presets "one", "two", "three", "four" (exported from Typeface on 2026-11-26, with their icon sets). They ship with the prototype, so they exist on any computer,
     and are added to the user's saved presets once per browser (S.ppSeed); a preset deleted afterwards stays deleted. */
  const PROJECT_PRESETS = [{"id":"rh0u8m","name":"one","mode":"light","colors":{"--c-text-1":"#0f1626","--c-text-2":"#535966","--c-text-3":"#636975","--c-bg":"#f2f5fc","--c-surface":"#ffffff","--c-surface-2":"#f3f3f4","--c-line":"#e7e8e9","--c-line-strong":"#d4d5d8","--c-primary":"#1e3a8a","--c-primary-soft":"#e4e7f1","--c-action":"#3e8901","--c-action-press":"#387b01","--c-on-action":"#f7f9fc","--c-success":"#80bf00","--c-success-soft":"#f0f8e1","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#ff6400","--c-warning-soft":"#fff1e6","--c-nav-bg":"#0b3b47","--c-nav-ink":"#f7f9fc","--c-nav-ink-2":"#99adb4","--c-pin":"#ff6400","--c-route":"#3f7fe8","--c-route-done":"#b9c3dc","--c-map-land":"#eef2f7","--c-map-road":"#ffffff","--c-map-water":"#c9dcf8","--c-map-park":"#dff0d2","--c-control":"#1e3a8a","--c-on-control":"#ffffff"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"700","body-l":"700","body":"700","body-strong":"600","caption":"700","caption-strong":"600","label":"600","overline":"600"},"radii":[4,8,8,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"oevjab","name":"two","mode":"light","iconSet":{"set":"phosphor","weight":"bold"},"colors":{"--c-text-1":"#0f1b3d","--c-text-2":"#3f4d78","--c-text-3":"#5d6a8f","--c-bg":"#f2f5fc","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#1e3a8a","--c-primary-soft":"#e0e8fb","--c-action":"#2563eb","--c-action-press":"#1d4ed8","--c-on-action":"#ffffff","--c-success":"#16a34a","--c-success-soft":"#dcf5e4","--c-danger":"#e11d48","--c-danger-soft":"#fde4ea","--c-warning":"#db4d00","--c-warning-soft":"#fbeae0","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,12,16,24],"ts":110,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":-1,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.35px","title-l":"-0.29px","title-m":"-0.22px","headline":"-0.19px","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"1m2gvw","name":"three","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"colors":{"--c-text-1":"#0f1b3d","--c-text-2":"#3f4d78","--c-text-3":"#5d6a8f","--c-bg":"#f2f5fc","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#2c65d8","--c-primary-soft":"#e6edfa","--c-action":"#037219","--c-action-press":"#036717","--c-on-action":"#f7f9fc","--c-success":"#80bf00","--c-success-soft":"#f0f8e1","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#e8590c","--c-warning-soft":"#fcebe2","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"600","title-l":"600","title-m":"600","headline":"600","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,12,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"wsolbc","name":"four","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"colors":{"--c-text-1":"#1e2b48","--c-text-2":"#5a6888","--c-text-3":"#677189","--c-bg":"#f4f7fb","--c-surface":"#ffffff","--c-surface-2":"#f3f3f4","--c-line":"#e7e8e9","--c-line-strong":"#d4d5d8","--c-primary":"#3180a4","--c-primary-soft":"#e6f0f4","--c-action":"#6cb77b","--c-action-press":"#61a56f","--c-on-action":"#ffffff","--c-success":"#6cb77b","--c-success-soft":"#edf6ef","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#ff6400","--c-warning-soft":"#fff1e6","--c-nav-bg":"#0b3b47","--c-nav-ink":"#f7f9fc","--c-nav-ink-2":"#99adb4","--c-pin":"#ff6400","--c-route":"#3f7fe8","--c-route-done":"#b9c3dc","--c-map-land":"#eef2f7","--c-map-road":"#ffffff","--c-map-water":"#c9dcf8","--c-map-park":"#dff0d2","--c-control":"#77daee","--c-on-control":"#0f1626"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"600","body-l":"600","body":"600","body-strong":"600","caption":"600","caption-strong":"600","label":"600","overline":"600"},"radii":[4,8,12,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}}];
  /* Project defaults for "which text style an element uses" (same idea as the presets above, added once per saved state: S.bpSeed).
     End Route sheet: summary line (Body + Title M), section title (Overline), destination rows: time (Body, muted) | street (Headline) |
     customer (Caption), and the "and N more" footer (Caption/Strong). */
  const PROJECT_BINDS = [
    { sel: '.node[data-node="end-route"] .finish > span', ts: 'body', rank: 1 },
    { sel: '.node[data-node="end-route"] .finish > b', ts: 'title-m', rank: 1 },
    { sel: '.node[data-node="end-route"] .modal__body .label', ts: 'overline', rank: 1 },
    { sel: '.node[data-node="end-route"] .left__eta', ts: 'body', rank: 1 },
    { sel: '.node[data-node="end-route"] .left__street', ts: 'headline', rank: 1 },
    { sel: '.node[data-node="end-route"] .left__meta', ts: 'caption', rank: 1 },
    { sel: '.node[data-node="end-route"] .left__more', ts: 'caption-strong', rank: 1 },
  ];
  /* Project default = the configuration saved on 2026-12-01 (shared copy of the working artifact). A fresh browser, "Reset all" and a new viewer start from it. */
  const SHARED_DEFAULT = {"tokens":{"--r-pin":{"value":"var(--r-md)"},"--r-sheet":{"value":"var(--r-xl)"},"--c-text-1":{"value":"#1e2b48"},"--c-text-2":{"value":"#5a6888"},"--c-text-3":{"value":"#677189"},"--c-bg":{"value":"#fafcff"},"--c-surface":{"value":"#ffffff"},"--c-surface-2":{"value":"#f3f3f4"},"--c-line":{"value":"#e7e8e9"},"--c-line-strong":{"value":"#d4d5d8"},"--c-primary":{"value":"#333e94"},"--c-primary-soft":{"value":"#e7e8f2"},"--c-action":{"value":"#259753"},"--c-action-press":{"value":"#21884b"},"--c-on-action":{"value":"#ffffff"},"--c-success":{"value":"#259753"},"--c-success-soft":{"value":"#e5f3ea"},"--c-danger":{"value":"#d64f4f"},"--c-danger-soft":{"value":"#fbecec"},"--c-warning":{"value":"#f59e0b"},"--c-warning-soft":{"value":"#fef3e2"},"--c-nav-bg":{"value":"#0b3b47"},"--c-nav-ink":{"value":"#f7f9fc"},"--c-nav-ink-2":{"value":"#99adb4"},"--c-pin":{"value":"#ff6400"},"--c-route":{"value":"#3f7fe8"},"--c-route-done":{"value":"#b9c3dc"},"--c-map-land":{"value":"#eef2f7"},"--c-map-road":{"value":"#ffffff"},"--c-map-water":{"value":"#c9dcf8"},"--c-map-park":{"value":"#dff0d2"},"--c-control":{"value":"#2e48b1"},"--c-on-control":{"value":"#ffffff"},"--r-xs":{"value":"4px"},"--r-sm":{"value":"8px"},"--r-md":{"value":"12px"},"--r-lg":{"value":"16px"},"--r-xl":{"value":"24px"},"--shadow-float":{"value":"0 6px 21px rgba(30, 43, 72,0.175)"},"--shadow-sheet":{"value":"0 -12px 48px rgba(30, 43, 72,0.15)"},"--shadow-card":{"value":"0 1.5px 3px rgba(30, 43, 72,0.05), 0 12px 36px rgba(30, 43, 72,0.075)"},"--shadow-action":{"value":"none"},"--shadow-lift":{"value":"0 18px 48px rgba(30,43,72,0.2), 0 3px 9px rgba(30,43,72,0.075)"},"--c-pressed":{"value":"#f0f7ff"}},"custom":[{"name":"--r-xs","kind":"radius","value":"4px","group":"Radius"},{"name":"--r-sm","kind":"radius","value":"8px","group":"Radius"},{"name":"--r-md","kind":"radius","value":"12px","group":"Radius"},{"name":"--r-lg","kind":"radius","value":"16px","group":"Radius"},{"name":"--r-xl","kind":"radius","value":"28px","group":"Radius"},{"name":"--shadow-lift","kind":"shadow","value":"0 12px 32px rgba(30,43,72,.16), 0 2px 6px rgba(30,43,72,.06)","group":"Elevation"}],"hidden":[],"labels":{"--shadow-lift":"lift","--r-xs":"xs · 4","--r-sm":"sm · 8","--r-md":"md · 12","--r-lg":"lg · 16","--r-xl":"xl · 24"},"styles":[{"id":"display","name":"Heading/Display","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"32px","weight":"800","lh":"38px","ls":"-0.64px","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"32px","weight":"700","lh":"38px","ls":"-0.64px","tt":"none"}},{"id":"title-l","name":"Heading/Title L","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"26px","weight":"800","lh":"32px","ls":"-0.52px","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"26px","weight":"700","lh":"32px","ls":"-0.52px","tt":"none"}},{"id":"title-m","name":"Heading/Title M","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"800","lh":"26px","ls":"-0.4px","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"700","lh":"26px","ls":"-0.4px","tt":"none"}},{"id":"headline","name":"Heading/Headline","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"700","lh":"24px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"700","lh":"24px","ls":"normal","tt":"none"}},{"id":"body-xl","name":"Body/Extra large","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"400","lh":"26px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"700","lh":"26px","ls":"normal","tt":"none"}},{"id":"body-l","name":"Body/Large","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"500","lh":"24px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"700","lh":"24px","ls":"normal","tt":"none"}},{"id":"body","name":"Body/Default","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"400","lh":"21px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"700","lh":"21px","ls":"normal","tt":"none"}},{"id":"body-strong","name":"Body/Strong","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"700","lh":"21px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"600","lh":"21px","ls":"normal","tt":"none"}},{"id":"caption","name":"Caption/Default","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"400","lh":"18px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"700","lh":"18px","ls":"normal","tt":"none"}},{"id":"caption-strong","name":"Caption/Strong","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"700","lh":"18px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"600","lh":"18px","ls":"normal","tt":"none"}},{"id":"label","name":"Label/Small","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"700","lh":"16px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"600","lh":"16px","ls":"normal","tt":"none"}},{"id":"overline","name":"Label/Overline","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"700","lh":"16px","ls":"0.84px","tt":"uppercase"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"600","lh":"16px","ls":"0.84px","tt":"uppercase"}},{"id":"system","name":"System/Status bar","scale":true,"key":null,"orig":{"family":"-apple-system, system-ui, sans-serif","size":"17px","weight":"600","lh":"22px","ls":"normal","tt":"none"},"value":{"family":"-apple-system, system-ui, sans-serif","size":"17px","weight":"600","lh":"22px","ls":"normal","tt":"none"}},{"id":"mono","name":"Mono/Default","scale":true,"key":null,"orig":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"12px","weight":"400","lh":"16px","ls":"normal","tt":"none"},"value":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"12px","weight":"400","lh":"16px","ls":"normal","tt":"none"}},{"id":"mono-l","name":"Mono/Code","scale":true,"key":null,"orig":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"17px","weight":"700","lh":"24px","ls":"0.68px","tt":"none"},"value":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"17px","weight":"700","lh":"24px","ls":"0.68px","tt":"none"}}],"delKeys":[],"binds":[{"sel":"p.empty__text","ts":"body","rank":0}],"rules":[{"id":"yxeti0","sel":"label.addr","rank":0,"decl":{"padding-right":"16px","padding-left":"16px"}},{"id":"bl1eay","sel":"label.search","rank":0,"decl":{"margin-top":"12px","gap":"8px","padding-right":"12px","padding-left":"12px"}},{"id":"vlyv9v","sel":".node[data-node=\"address-input\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > label:nth-child(3) > button:nth-child(3) > svg:nth-child(1)","rank":2,"decl":{"width":"16px","height":"16px"}},{"id":"co7yy3","sel":".node[data-node=\"my-routes-empty\"] span.steps__icon > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"9hr99c","sel":"button.btn:not(:disabled) > svg","rank":0,"decl":{"width":"24px","height":"24px"}},{"id":"j9llsk","sel":"button.field__clear > svg","rank":0,"decl":{"width":"16px","height":"16px"}},{"id":"002s9s","sel":".node[data-node=\"address-input\"] span.place__pin.place__pin--accent > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"lmeg0e","sel":".node[data-node=\"address-input\"] span.place__pin:not(.place__pin--accent) > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"m1f9kk","sel":".node[data-node=\"address-input\"] :is(button.field__clear, button.search__clear)","rank":1,"decl":{"margin-right":"4px"}},{"id":"0eknl0","sel":".node[data-node=\"address-input\"] span.search__sep","rank":1,"decl":{"margin-right":"-4px"}},{"id":"eihelj","sel":".node[data-node=\"address-input\"] button.search__tool","rank":1,"decl":{"margin-right":"-8px"}},{"id":"synffx","sel":".node[data-node=\"address-input\"] button.place > svg","rank":1,"decl":{"width":"24px","height":"24px"}},{"id":"8o5pwu","sel":"button.place > svg","rank":0,"decl":{"width":"20px","height":"20px"}},{"id":"jkmacw","sel":".node[data-node=\"address-input\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > section:nth-child(1) > button:nth-child(2) > svg:nth-child(3)","rank":2,"decl":{"width":"20px","height":"20px"}},{"id":"rlek74","sel":"span.section__count","rank":0,"decl":{"background-color":"var(--c-line)"}},{"id":"7iadhm","sel":"button.addr__btn","rank":0,"decl":{"margin-right":"-8px"}},{"id":"lugf9l","sel":"button.btn.btn--quiet:not(:disabled)","rank":0,"decl":{"padding-right":"16px","padding-left":"16px"}},{"id":"0abgnb","sel":".node[data-node=\"route-overview-planned\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > button:nth-child(1) > svg:nth-child(1)","rank":2,"decl":{"width":"24px"}},{"id":"71v2vy","sel":".node[data-node=\"route-overview-planned\"] button.icon-btn.icon-btn--float > svg","rank":1,"decl":{"width":"24px","height":"24px"}},{"id":"0lkbjm","sel":".node[data-node=\"destination-detail\"] button.map__adjust svg","rank":1,"decl":{"width":"18px","height":"18px"}},{"id":"t6w84c","sel":".node[data-node=\"destinations-list\"] span.bar__fact > svg","rank":1,"decl":{"width":"18px","height":"18px"}},{"id":"xsch0l","sel":".node[data-node=\"destination-detail\"] label.field:not(.field--filled) > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"edfj57","sel":".node[data-node=\"destinations-list\"] div.row:not(.row--completed):not(.row--failed):not(.row--locked):not(.row--disabled)","rank":1,"decl":{"padding-left":"12px","padding-right":"12px"}},{"id":"5pozjm","sel":".node[data-node=\"destinations-list\"] button.row__grip > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"7q03ws","sel":".node[data-node=\"destinations-list\"] span.row__lead:not(.row__lead--lock)","rank":1,"decl":{"margin-right":"4px"}},{"id":"8o93fi","sel":".node[data-node=\"route-overview-late\"] button.icon-btn.icon-btn--float > svg","rank":1,"decl":{"width":"24px","height":"24px"}},{"id":"16xkk1","sel":".node[data-node=\"route-action-menu\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > section:nth-child(2) > div:nth-child(3) > div:nth-child(4)","rank":2,"decl":{"margin-top":"8px"}},{"id":"3sb50v","sel":".node[data-node=\"driver-code\"] span.row__icon > svg","rank":1,"decl":{"width":"18px","height":"18px"}}],"icons":[],"texts":[],"palette":"route","mode":"light","th":{"hw":null,"bw":null,"sw":null,"hls":null,"rs":null,"rm":null,"rl":null,"ts":100,"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"pstk":null,"pw":null,"ptx":null,"bd":"#0f4835"},"semFix":true,"semFix2":true,"userPresets":[{"id":"rh0u8m","name":"one","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"ui":{"outlines":false,"iconBox":true,"hangBack":false},"colors":{"--c-text-1":"#1e2b48","--c-text-2":"#5a6888","--c-text-3":"#677189","--c-bg":"#fafcff","--c-surface":"#ffffff","--c-surface-2":"#f3f3f4","--c-line":"#e7e8e9","--c-line-strong":"#d4d5d8","--c-primary":"#333e94","--c-primary-soft":"#e7e8f2","--c-action":"#259753","--c-action-press":"#21884b","--c-on-action":"#ffffff","--c-success":"#259753","--c-success-soft":"#e5f3ea","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#f59e0b","--c-warning-soft":"#fef3e2","--c-nav-bg":"#0b3b47","--c-nav-ink":"#f7f9fc","--c-nav-ink-2":"#99adb4","--c-pin":"#ff6400","--c-route":"#3f7fe8","--c-route-done":"#b9c3dc","--c-map-land":"#eef2f7","--c-map-road":"#ffffff","--c-map-water":"#c9dcf8","--c-map-park":"#dff0d2","--c-control":"#2e48b1","--c-on-control":"#ffffff","--c-pressed":"#f0f7ff"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"700","body-l":"700","body":"700","body-strong":"600","caption":"700","caption-strong":"600","label":"600","overline":"600"},"radii":[4,8,12,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"oevjab","name":"two","mode":"light","iconSet":{"set":"phosphor","weight":"bold"},"colors":{"--c-text-1":"#1e2b48","--c-text-2":"#5a6888","--c-text-3":"#677189","--c-bg":"#fafcff","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#1e3a8a","--c-primary-soft":"#e0e8fb","--c-action":"#2563eb","--c-action-press":"#1d4ed8","--c-on-action":"#ffffff","--c-success":"#16a34a","--c-success-soft":"#dcf5e4","--c-danger":"#e11d48","--c-danger-soft":"#fde4ea","--c-warning":"#db4d00","--c-warning-soft":"#fbeae0","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,12,16,24],"ts":110,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":-1,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.35px","title-l":"-0.29px","title-m":"-0.22px","headline":"-0.19px","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"1m2gvw","name":"three","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"colors":{"--c-text-1":"#1e2b48","--c-text-2":"#5a6888","--c-text-3":"#677189","--c-bg":"#fafcff","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#2c65d8","--c-primary-soft":"#e6edfa","--c-action":"#037219","--c-action-press":"#036717","--c-on-action":"#f7f9fc","--c-success":"#80bf00","--c-success-soft":"#f0f8e1","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#e8590c","--c-warning-soft":"#fcebe2","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"600","title-l":"600","title-m":"600","headline":"600","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,12,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"wsolbc","name":"four","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"colors":{"--c-text-1":"#1e2b48","--c-text-2":"#5a6888","--c-text-3":"#677189","--c-bg":"#fafcff","--c-surface":"#ffffff","--c-surface-2":"#f3f3f4","--c-line":"#e7e8e9","--c-line-strong":"#d4d5d8","--c-primary":"#3180a4","--c-primary-soft":"#e6f0f4","--c-action":"#6cb77b","--c-action-press":"#61a56f","--c-on-action":"#ffffff","--c-success":"#6cb77b","--c-success-soft":"#edf6ef","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#ff6400","--c-warning-soft":"#fff1e6","--c-nav-bg":"#0b3b47","--c-nav-ink":"#f7f9fc","--c-nav-ink-2":"#99adb4","--c-pin":"#ff6400","--c-route":"#3f7fe8","--c-route-done":"#b9c3dc","--c-map-land":"#eef2f7","--c-map-road":"#ffffff","--c-map-water":"#c9dcf8","--c-map-park":"#dff0d2","--c-control":"#77daee","--c-on-control":"#0f1626"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"600","body-l":"600","body":"600","body-strong":"600","caption":"600","caption-strong":"600","label":"600","overline":"600"},"radii":[4,8,12,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}}],"ppSeed":1,"bpSeed":1,"iconSet":{"set":"mdi","weight":"regular"},"presetOn":"rh0u8m","defV":3,"ui":{"outlines":false,"iconBox":true,"hangBack":false}};
  const blank0 = () => {
    const st = defaultStyles();
    st.forEach(x => { const v = PRESET.styles[x.id]; if (v) x.value = Object.assign({}, x.value, { size: v[0], weight: String(v[1]), lh: v[2], ls: v[3] }); });   // orig keeps the shipped scale (Reset style, type-size slider)
    const tokens = { '--r-pin': { value: 'var(--r-md)' }, '--r-sheet': { value: 'var(--r-xl)' } };
    Object.keys(PRESET.tokens).forEach(k => { tokens[k] = { value: PRESET.tokens[k] }; });
    const labels = defaultLabels(); RSCALE.forEach(r => { labels['--r-' + r[0]] = r[0] + ' · ' + parseFloat(PRESET.tokens['--r-' + r[0]]); });
    return { v: 2, tokens, custom: defaultCustom(), hidden: [], labels, styles: st, delKeys: [], binds: PROJECT_BINDS.map(b => Object.assign({}, b)), rules: [], icons: [], texts: [],
             palette: PRESET.palette, mode: PRESET.mode, th: Object.assign({}, PRESET.th), semFix: true, semFix2: true,
             userPresets: JSON.parse(JSON.stringify(PROJECT_PRESETS)), ppSeed: 1, bpSeed: 1 };
  };
  const blank = () => Object.assign(blank0(), JSON.parse(JSON.stringify(SHARED_DEFAULT)));
  let S, SKIP = false, _ss = null; const HARD = new Map();
  const SKIPSET = () => _ss || (_ss = new Set(P_RN.concat(C_KEYS, ['--c-control', '--c-on-control'])));
  try {
    localStorage.removeItem('typeface:v1');
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    S = Object.assign(blank(), saved);
    if (!saved.ppSeed) {   // saved state from before the project presets existed: add them once, keep the user's own
      const have = new Set((saved.userPresets || []).map(x => x.id));
      S.userPresets = (saved.userPresets || []).concat(PROJECT_PRESETS.filter(x => !have.has(x.id)).map(x => JSON.parse(JSON.stringify(x))));
      S.ppSeed = 1;
    }
  } catch (e) { S = blank(); }
  let saveT;
  /* Shared copy: when the page is an artifact with the db capability, every change is also written to one shared document,
     so another browser (or another person) opening the same artifact sees the same configuration. localStorage stays as the offline copy. */
  /* Undo / redo (Ctrl/Cmd+Z, Ctrl+Shift+Z or Ctrl+Y): snapshots of the whole configuration, kept for this page visit. */
  const H = { a: [], i: -1, t: 0, skip: false };
  function histRecord() {
    clearTimeout(H.t); H.t = 0; if (H.skip || !S) return;
    const j = JSON.stringify(S); if (H.i >= 0 && H.a[H.i] === j) return;
    H.a.length = H.i + 1; H.a.push(j); if (H.a.length > 80) H.a.shift(); H.i = H.a.length - 1;
  }
  function histStep(d) {
    if (H.t) histRecord();                 // a change made a moment ago counts as a step too
    const n = H.i + d; if (n < 0 || n >= H.a.length) return false;
    H.i = n; H.skip = true; try { restoreState(H.a[n]); } finally { H.skip = false; }
    return true;
  }
  const RDOC = 'config/typeface';
  let RDB = null, remoteOK = false, lastRemote = '', remoteBusy = false, remoteT = 0, remoteDirty = false;
  const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(undefined), ms))]);
  async function loadRemote() {
    try {
      const c = window.claude; if (!c || !c.use) return;
      RDB = await withTimeout(c.use('db'), 3000); if (!RDB) return;
      const snap = await withTimeout(RDB.doc(RDOC).get(), 4000); if (!snap) { RDB = null; return; }
      remoteOK = true;
      const d = snap.exists && snap.data();
      if (d && typeof d.json === 'string') {
        const r = JSON.parse(d.json);
        S = Object.assign(blank(), r); lastRemote = d.json;
        try { localStorage.setItem(KEY, d.json); } catch (e) { /* */ }
      } else { pushRemote(); }   // nothing shared yet: this browser's current state becomes the shared one
    } catch (e) { RDB = null; }
  }
  async function pushRemote() {
    if (!RDB || !remoteOK) return;
    if (remoteBusy) { remoteDirty = true; return; }
    const json = JSON.stringify(S); if (json === lastRemote) return;
    remoteBusy = true;
    try { await RDB.doc(RDOC).set({ json, at: Date.now() }); lastRemote = json; }
    catch (e) { if (e && (e.code === 'permission_denied' || e.code === 'not_granted')) remoteOK = false; /* viewers who cannot write keep their edits local */ }
    remoteBusy = false;
    if (remoteDirty) { remoteDirty = false; pushRemote(); }
  }
  const save = () => {
    clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* quota / private mode */ } }, 150);
    clearTimeout(remoteT); remoteT = setTimeout(pushRemote, 700);
    if (!H.skip) { clearTimeout(H.t); H.t = setTimeout(histRecord, 400); }   // a burst of changes (a slider drag) is one undo step
  };
  const saveNow = async () => {
    clearTimeout(saveT); clearTimeout(remoteT);
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* */ }
    for (let i = 0; i < 20 && remoteBusy; i++) await new Promise(r => setTimeout(r, 100));
    await pushRemote();
  };
  /* Colour palettes: 4 hues x light/dark. Mode and palette are independent switches; both write the --c-* tokens. */
  const C_KEYS = ["text-1", "text-2", "text-3", "bg", "surface", "surface-2", "line", "line-strong", "primary", "primary-soft", "action", "action-press", "on-action", "success", "success-soft", "danger", "danger-soft", "warning", "warning-soft", "nav-bg", "nav-ink", "nav-ink-2", "pin", "route", "route-done", "map-land", "map-road", "map-water", "map-park"].map(k => '--c-' + k);
  const PALETTES = [
    { id: 'route', name: 'Route', note: 'navy + lime', light: '#1e2b48 #5a6888 #677189 #f4f7fb #ffffff #f0f3f9 #e7e9f0 #d3d8e4 #333e94 #ebedf8 #80bf00 #77b100 #ffffff #80bf00 #f0f8e1 #d64f4f #fbecec #ff6400 #fff1e6 #1e2b48 #ffffff #9aa6c4 #ff6400 #3f7fe8 #b9c3dc #eef2f7 #ffffff #c9dcf8 #dff0d2'.split(' ') },
    { id: 'ocean', name: 'Ocean', note: 'teal + aqua', light: '#0b2a33 #3d6470 #5f7f89 #eef8fa #ffffff #e2f1f4 #d5e8ec #b9d6dc #0b7a8c #dcf1f4 #0fa3a3 #0c8a8a #ffffff #1aa36f #def5ea #d9485f #fbe8eb #f59e0b #fff3d9 #0b3b47 #ffffff #9fc7d0 #ff7a59 #1d7fd1 #b5d3dc #e3f1f3 #ffffff #bfe3f5 #d3efdd'.split(' ') },
    { id: 'sunset', name: 'Forest', note: 'dark green + mint', light: '#12261b #46604f #627a6a #f3f8f4 #ffffff #e8f1ea #dce8df #c2d6c8 #14532d #dcefe2 #166534 #14532d #ffffff #16a34a #dcf5e4 #d64f4f #fbecec #f59e0b #fff3d9 #0f2e1d #ffffff #a8c4b2 #15803d #2f7d5b #b9d3c3 #eaf3ec #ffffff #c9e0f0 #d3ecd9'.split(' ') },
    { id: 'orchid', name: 'Cobalt', note: 'dark blue + sky', light: '#0f1b3d #3f4d78 #5d6a8f #f2f5fc #ffffff #e6ecf9 #dbe3f4 #c0cde8 #1e3a8a #e0e8fb #2563eb #1d4ed8 #ffffff #16a34a #dcf5e4 #e11d48 #fde4ea #f59e0b #fff1d1 #0f1f4d #ffffff #a9b8e0 #3b82f6 #2f5fd0 #c0cde8 #eaf0fa #ffffff #cfe0fb #daf0dc'.split(' ') },
    { id: 'sky', name: 'Sky', note: 'bright light blue', light: '#0b2540 #3d5a7a #5a7694 #eef7ff #ffffff #e1f0fd #d3e7f8 #b3d4f0 #0284c7 #d9eefc #0a84d6 #0870b8 #ffffff #16a34a #dcf5e4 #e11d48 #fde4ea #f59e0b #fff1d1 #0369a1 #ffffff #bfe3fa #38bdf8 #0a84d6 #b3d4f0 #e6f3fc #ffffff #bfe3fb #d6efe0'.split(' ') },
  ];
  const curMode = () => 'light';
  /* status colours are semantic: palettes never touch them, they have their own controls */
  const SEM = ['--c-success', '--c-success-soft', '--c-danger', '--c-danger-soft', '--c-warning', '--c-warning-soft'];
  const palMatches = (p, m) => C_KEYS.every((n, i) => SEM.indexOf(n) > -1 || TOKMAP[n] && tokVal(TOKMAP[n]).toLowerCase() === p[m || curMode()][i]);
  function applyColors(pid, mode) {
    const p = PALETTES.find(x => x.id === pid); if (!p) return;
    S.mode = mode; C_KEYS.forEach((n, i) => { if (SEM.indexOf(n) < 0) S.tokens[n] = Object.assign({}, S.tokens[n], { value: p[mode][i] }); });
    { const a = p[mode][C_KEYS.indexOf('--c-action')]; const lime = p.id === 'route'; setTok('--c-success', lime ? p[mode][C_KEYS.indexOf('--c-success')] : a); setTok('--c-success-soft', lime ? p[mode][C_KEYS.indexOf('--c-success-soft')] : mix(a, '#ffffff', .88)); }   // 'done' states follow the accent
    setTok('--c-control', p[mode][C_KEYS.indexOf('--c-action')]); setTok('--c-on-control', p[mode][C_KEYS.indexOf('--c-on-action')]);
    root && root.setAttribute('data-mode', mode); applyTheme(); commit();
  }
  const curPalette = () => PALETTES.find(p => palMatches(p));
  const setMode = m => { const p = curPalette() || PALETTES.find(x => x.id === (S.palette || 'route')); S.palette = p.id; applyColors(p.id, m); };
  const setPalette = id => { S.palette = id; applyColors(id, curMode()); };
  const P_RN = ['--r-xs', '--r-sm', '--r-md', '--r-lg', '--r-xl'];
  const P_SN = ['--shadow-card', '--shadow-float', '--shadow-lift', '--shadow-sheet', '--shadow-action'];
  const P_GRP = { display: 0, 'title-l': 0, 'title-m': 0, headline: 0, 'body-xl': 1, 'body-l': 1, body: 2, caption: 2, 'body-strong': 3, 'caption-strong': 3, label: 3, overline: 3 };
  /* ───────────────────────── Theme controls (Presets tab) ─────────────────────────
     Manual theme: colour roles (+ auto-readable text), type, corners, shadow and glow (independent),
     and user presets saved locally. null in S.th = "leave what is there". */
  const TH_DEF = () => ({ hw: null, bw: null, sw: null, hls: null, rs: null, rm: null, rl: null, ts: null, shOn: true, shK: 100, shB: 100, glOn: true, glK: 100, glB: 100, pc: null, pz: 100, pnum: true, pout: false, psh: false, pstk: null, pw: null, ptx: null, bd: null });
  const TH = () => S.th || (S.th = TH_DEF());
  const UP = () => S.userPresets || (S.userPresets = []);
  /* Layout switches (not part of a preset): grey outlines around surfaces, tinted tiles behind icons. They are classes on <html>, patches.css reads them.
     The components panel (design-system kit on the board) is hidden per browser, only for the demo: it is not shared. */
  const UI_DEF = () => ({ outlines: false, iconBox: true, hangBack: false });
  const UIS = () => S.ui || (S.ui = UI_DEF());
  const KIT_KEY = 'typeface:hideKit';
  const kitHidden = () => { try { return localStorage.getItem(KIT_KEY) !== '0'; } catch (e) { return true; } }; /* demo mode: hidden unless switched off */
  function applyUI() {
    const h = document.documentElement, u = UIS();
    h.classList.toggle('tf-outlines', !!u.outlines); h.classList.toggle('tf-icon-bare', u.iconBox === false); h.classList.toggle('tf-hang-back', !!u.hangBack); h.classList.toggle('tf-hide-kit', kitHidden());
    if (kitBtn) { const on = kitHidden(); kitBtn.setAttribute('aria-pressed', String(on)); kitBtn.title = on ? 'Show the components panel' : 'Hide the components panel (demo)'; }
  }
  function setKit(hide) { try { localStorage.setItem(KIT_KEY, hide ? '1' : '0'); } catch (e) { /* */ } applyUI(); }
  let kitBtn = null;
  const setTok = (n, v) => { S.tokens[n] = Object.assign({}, S.tokens[n], { value: v }); };
  const hex2rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb2hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = h => { const c = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05); };
  const INK_D = '#0f1626', INK_L = '#ffffff';
  /* on-colour text: white stays white on every saturated / mid colour (as in the design); dark only on genuinely light fills. */
  const inkFor = bg => lum(bg) > .5 ? INK_D : INK_L;
  const getHex = n => {
    const t = TOKMAP[n]; const v = t ? String(tokVal(t)).trim() : '';
    if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
    const p = parseRGBA(normFor('color', v)); return p ? rgb2hex([p.r, p.g, p.b]) : '#000000';
  };
  /* text tokens always readable on the chosen background + surface */
  function autoText() {
    const bg = getHex('--c-bg'), sf = getHex('--c-surface');
    const def = n => { const t = TOKMAP[n]; const p = t && parseRGBA(normFor('color', t.def)); return p ? rgb2hex([p.r, p.g, p.b]) : null; };
    const okOn = c => c && Math.min(ratio(c, bg), ratio(c, sf)) >= 7;
    const d1 = def('--c-text-1');
    // keep the design's own text colour whenever it is readable, so returning to the original background restores the original text
    const t1 = okOn(d1) ? d1 : [INK_D, INK_L].map(ink => [ink, Math.min(ratio(ink, bg), ratio(ink, sf))]).sort((a, b) => b[1] - a[1])[0][0];
    const keep = n => { const c = def(n); return t1 === d1 && c && Math.min(ratio(c, bg), ratio(c, sf)) >= 4.5 ? c : null; };
    const soft = k => { let m = k, c = mix(t1, bg, m); while (m > 0 && Math.min(ratio(c, bg), ratio(c, sf)) < 4.5) { m = Math.max(0, m - .05); c = mix(t1, bg, m); } return c; };
    setTok('--c-text-1', t1); setTok('--c-text-2', keep('--c-text-2') || soft(.30)); setTok('--c-text-3', keep('--c-text-3') || soft(.42));
  }
  const ROLES = [
    { id: 'bg', label: 'Background', tok: '--c-bg' },
    { id: 'surface', label: 'Surface (cards)', tok: '--c-surface' },
    { id: 'primary', label: 'Primary', tok: '--c-primary' },
    { id: 'action', label: 'Primary Accent (buttons)', tok: '--c-action' },
    { id: 'control', label: 'Secondary Accent (switch, checkbox)', tok: '--c-control', q: '--c-action' },
    { id: 'nav', label: 'Header / dark bars', tok: '--c-nav-bg' },
    { id: 'pressed', label: 'Pressed / selected row', tok: '--c-pressed', quick: ['#e4e7f1', '#e6ecf9', '#dbeafe', '#e5e7eb', '#dcfce7', '#fde7d3'] },
    { id: 'warning', label: 'Warning (orange)', tok: '--c-warning', grp: 'status', quick: ['#ff6400', '#f59e0b', '#ffb020', '#e8590c', '#ca8a04'] },
    { id: 'danger', label: 'Danger / Red', tok: '--c-danger', grp: 'status', quick: ['#d64f4f', '#e11d48', '#c8274a', '#b91c1c', '#f43f5e'] },
    { id: 'success', label: 'Success', tok: '--c-success', grp: 'status', quick: ['#80bf00', '#16a34a', '#1aa36f', '#0d9488', '#22c55e'] },
  ];
  function setRole(id, hex) {
    hex = hex.toLowerCase();
    if (id === 'bg') { setTok('--c-bg', hex); autoText(); }
    else if (id === 'surface') {
      const ink = inkFor(hex); setTok('--c-surface', hex); setTok('--c-surface-2', mix(hex, ink, .05)); setTok('--c-line', mix(hex, ink, .10)); setTok('--c-line-strong', mix(hex, ink, .18)); autoText();
    } else if (id === 'primary') { setTok('--c-primary', hex); setTok('--c-primary-soft', mix(hex, getHex('--c-surface'), .88)); }
    else if (id === 'action') { setTok('--c-action', hex); setTok('--c-success', hex); setTok('--c-success-soft', mix(hex, '#ffffff', .88)); setTok('--c-action-press', mix(hex, '#000000', .1)); setTok('--c-on-action', inkFor(hex)); }
    else if (id === 'warning' || id === 'danger' || id === 'success') { setTok('--c-' + id, hex); setTok('--c-' + id + '-soft', mix(hex, '#ffffff', .88)); }
    else if (id === 'pressed') setTok('--c-pressed', hex);
    else if (id === 'control') { setTok('--c-control', hex); setTok('--c-on-control', inkFor(hex)); }
    else if (id === 'nav') { const ink = inkFor(hex); setTok('--c-nav-bg', hex); setTok('--c-nav-ink', ink); setTok('--c-nav-ink-2', mix(ink, hex, .4)); }
    applyTheme(); commit(true);
  }
  /* what is read on what: [text colour, background] for the readability badge */
  function readPair(id) {
    if (id === 'bg') return [getHex('--c-text-1'), getHex('--c-bg')];
    if (id === 'surface') return [getHex('--c-text-1'), getHex('--c-surface')];
    if (id === 'primary') return [getHex('--c-primary'), getHex('--c-surface')];
    if (id === 'action') return [getHex('--c-on-action'), getHex('--c-action')];
    if (id === 'control') return [getHex('--c-on-control'), getHex('--c-control')];
    if (id === 'pressed') return [getHex('--c-text-1'), getHex('--c-pressed')];
    if (id === 'warning' || id === 'danger' || id === 'success') return [getHex('--c-' + id), getHex('--c-surface')];
    return [getHex('--c-nav-ink'), getHex('--c-nav-bg')];
  }
  const scaleShadow = (str, k) => k === 1 ? str : str.replace(/rgba\(([^)]*),\s*([\d.]+)\)/g, (m, c, a) => 'rgba(' + c + ',' + Math.min(1, +(a * k).toFixed(3)) + ')');
  const scaleBlur = (str, k) => k === 1 ? str : str.replace(/(\S+) (-?[\d.]+)px (-?[\d.]+)px (rgba?\([^)]*\))/g, (m, x, y, b, c) => x + ' ' + +(y * k).toFixed(1) + 'px ' + +(b * k).toFixed(1) + 'px ' + c);
  /* Design-system elevation (Elevation page): Card / Overlay / Modal at 100 % strength and 100 % blur are exactly these values; sheet = Modal pointing up. */
  const DS_SHADOW = {
    '--shadow-card': '0px 0px 2px rgba(0, 0, 0, 0.15), 0px 0px 8px rgba(0, 0, 0, 0.05)',
    '--shadow-float': '0px 0px 2px rgba(0, 0, 0, 0.25), 0px 2px 8px rgba(0, 0, 0, 0.15)',
    '--shadow-lift': '0px 0px 2px rgba(0, 0, 0, 0.25), 0px 4px 16px rgba(0, 0, 0, 0.15)',
    '--shadow-sheet': '0px 0px 2px rgba(0, 0, 0, 0.25), 0px -4px 16px rgba(0, 0, 0, 0.15)'
  };
  function applyTheme() {
    const t = TH(), w = [t.hw, t.bw, t.bw, t.sw];
    S.styles.forEach(s => { if (s.id in P_GRP && w[P_GRP[s.id]] != null) s.value.weight = String(w[P_GRP[s.id]]); });
    if (t.rs != null) { setTok('--r-xs', t.rs + 'px'); setTok('--r-sm', Math.round(t.rs * 2) + 'px'); }
    if (t.rm != null) { setTok('--r-md', t.rm + 'px'); setTok('--r-lg', Math.round(t.rm * 4 / 3) + 'px'); }
    if (t.rl != null) setTok('--r-xl', t.rl + 'px');
    P_RN.forEach(n => { S.labels[n] = n.slice(4) + ' · ' + parseFloat(tokVal(TOKMAP[n])); });
    ['--shadow-card', '--shadow-float', '--shadow-lift', '--shadow-sheet'].forEach(n => setTok(n, !t.shOn || t.shK === 0 ? 'none' : scaleBlur(scaleShadow(DS_SHADOW[n], t.shK / 100), t.shB / 100)));
    const rgb = hex2rgb(getHex('--c-action'));       // glow follows the accent colour
    setTok('--shadow-action', !t.glOn || t.glK === 0 ? 'none' : '0 ' + Math.round(8 * t.glB / 100) + 'px ' + Math.round(20 * t.glB / 100) + 'px rgba(' + rgb.join(',') + ',' + Math.min(1, +(.32 * t.glK / 100).toFixed(3)) + ')');
    if (t.ts != null) S.styles.forEach(s => { if (!s.scale || !s.orig) return; const k = t.ts / 100; s.value.size = Math.round(parseFloat(s.orig.size) * k) + 'px'; if (/px$/.test(s.orig.lh)) s.value.lh = Math.round(parseFloat(s.orig.lh) * k) + 'px'; });
    if (t.hls != null) S.styles.forEach(s => { if (s.id in P_GRP && P_GRP[s.id] === 0) s.value.ls = (t.hls / 100 * parseFloat(s.value.size)).toFixed(2) + 'px'; });
  }
  /* sliders: key, label, min, max, step, current value (when untouched), unit */
  const stW = id => +((S.styles.find(s => s.id === id) || { value: {} }).value.weight) || 400;
  const SLIDERS = {
    type: [['hw', 'Heading weight', 300, 800, 100, () => stW('display'), ''], ['bw', 'Body weight', 300, 800, 100, () => stW('body'), ''], ['sw', 'Strong / label weight', 300, 800, 100, () => stW('body-strong'), ''], ['ts', 'Type size', 80, 130, 5, () => 100, ' %'], ['hls', 'Heading letter spacing', -5, 10, 1, () => { const v = (S.styles.find(x => x.id === 'display') || { value: {} }).value; const k = parseFloat(v.ls) / parseFloat(v.size) * 100; return isFinite(k) ? Math.round(k) : 0; }, ' %']],
    corners: [['rs', 'Small (chips, tags)', 0, 12, 1, () => parseFloat(tokVal(TOKMAP['--r-xs'])), ' px'], ['rm', 'Medium (buttons, fields)', 0, 24, 1, () => parseFloat(tokVal(TOKMAP['--r-md'])), ' px'], ['rl', 'Large (sheets, cards)', 0, 48, 1, () => parseFloat(tokVal(TOKMAP['--r-xl'])), ' px']],
    shadow: [['shK', 'Strength', 0, 200, 5, null, ' %'], ['shB', 'Blur / distance', 50, 200, 5, null, ' %']],
    pins: [['pz', 'Pin size', 60, 160, 5, null, ' %'], ['pw', 'Outline width', 0, 4, .5, () => 1, ' px']],
    glow: [['glK', 'Intensity', 0, 200, 5, null, ' %'], ['glB', 'Size', 50, 200, 5, null, ' %']],
  };
  const thVal = d => { const v = TH()[d[0]]; return v != null ? v : d[5] ? (d[4] < 1 ? d[5]() : Math.round(d[5]())) : 100; };
  const slider = d => '<label class="tf-sl"><span>' + d[1] + '</span><b data-thv="' + d[0] + '">' + thVal(d) + d[6] + '</b><input type="range" data-th="' + d[0] + '" min="' + d[2] + '" max="' + d[3] + '" step="' + d[4] + '" value="' + thVal(d) + '"></label>';
  const sliderDef = k => [].concat(SLIDERS.type, SLIDERS.corners, SLIDERS.shadow, SLIDERS.glow, SLIDERS.pins).find(d => d[0] === k);
  const uiToggle = (key, label, on) => '<div class="tf-trow"><span>' + label + '</span><button class="tf-switch' + (on ? ' is-on' : '') + '" role="switch" aria-checked="' + on + '" data-act="ui-toggle" data-v="' + key + '"><i></i></button></div>';
  const toggle = (key, label, on) => '<div class="tf-trow"><span>' + label + '</span><button class="tf-switch' + (on ? ' is-on' : '') + '" role="switch" aria-checked="' + on + '" data-act="th-toggle" data-v="' + key + '"><i></i></button></div>';

  /* user presets */
  function snapshot(name) {
    const colors = {}; C_KEYS.concat(['--c-control', '--c-on-control']).forEach(n => { colors[n] = getHex(n); });
    if (S.tokens['--c-pressed'] && S.tokens['--c-pressed'].value != null) colors['--c-pressed'] = getHex('--c-pressed');
    const weights = {}; S.styles.forEach(s => { if (s.id in P_GRP) weights[s.id] = s.value.weight; });
    const t = TH();
    const ic = ICS();
    return { id: uid(), name, mode: curMode(), iconSet: { set: ic.set, weight: ic.weight }, ui: { outlines: !!UIS().outlines, iconBox: UIS().iconBox !== false, hangBack: !!UIS().hangBack }, colors, weights, radii: P_RN.map(n => parseFloat(tokVal(TOKMAP[n]))), ts: t.ts, th: { shOn: t.shOn, shK: t.shK, shB: t.shB, glOn: t.glOn, glK: t.glK, glB: t.glB, pc: t.pc, pz: t.pz, pnum: t.pnum, pout: t.pout, psh: t.psh, hls: t.hls, pstk: t.pstk, pw: t.pw, ptx: t.ptx }, ls: (() => { const m = {}; S.styles.forEach(s => { if (s.id in P_GRP) m[s.id] = s.value.ls; }); return m; })() };
  }
  function savePreset() {
    const inp = $('[data-pn]', bodyEl); const name = (inp && inp.value.trim()) || 'Preset ' + (UP().length + 1);
    UP().push(snapshot(name)); S.presetOn = UP()[UP().length - 1].id; commit();
  }
  function applySaved(id) {
    const p = UP().find(x => x.id === id); if (!p) return;
    S.mode = p.mode; root && root.setAttribute('data-mode', p.mode);
    Object.keys(p.colors).forEach(n => setTok(n, p.colors[n]));
    if (!('--c-pressed' in p.colors)) delete S.tokens['--c-pressed'];   // a preset without a pressed colour uses the default (Primary Soft)
    S.styles.forEach(s => { if (s.id in p.weights) s.value.weight = String(p.weights[s.id]); if (p.ls && s.id in p.ls) s.value.ls = p.ls[s.id]; });
    P_RN.forEach((n, i) => setTok(n, p.radii[i] + 'px'));
    S.th = Object.assign(TH_DEF(), p.th, { ts: p.ts == null ? null : p.ts, bd: TH().bd });   // the board colour is not part of a preset
    if (p.ts == null) S.styles.forEach(s => { if (s.scale && s.orig) { s.value.size = s.orig.size; s.value.lh = s.orig.lh; } });
    const pi = p.iconSet || { set: 'default', weight: 'regular' };   // presets saved before icon sets existed mean "default"
    S.iconSet = { set: pi.set || 'default', weight: pi.weight || 'regular' };
    S.ui = Object.assign(UI_DEF(), p.ui || {});   // layout switches (grey outlines, tile behind icons) are part of a preset
    applyTheme(); applyIcons(); S.presetOn = id; commit();
  }
  /* The project default is preset "one" with all its settings (colours, type, corners, shadows, pins, icon set), also for anybody who opens a shared copy.
     Runs once per saved state (S.defV), before the screen is built: the project presets are synced (corners and pins of every preset follow "one"),
     and "one" is applied. The user's own presets stay. */
  const DEF_V = 5;   // 4: design-system shadows, Medium radius 8; 5: outlines off by default
  function adoptDefault() {
    S.defV = DEF_V;
    const one = PROJECT_PRESETS[0], PINS = ['pc', 'pz', 'pnum', 'pout', 'psh', 'pstk', 'pw', 'ptx'];
    PROJECT_PRESETS.forEach(pp => { if (!UP().some(x => x.id === pp.id)) UP().push(JSON.parse(JSON.stringify(pp))); });
    UP().forEach(u => { u.radii = one.radii.slice(); u.th = Object.assign({}, u.th); PINS.forEach(k => { u.th[k] = one.th[k]; }); });
    const p = UP().find(x => x.id === one.id) || one;
    S.mode = p.mode;
    Object.keys(p.colors).forEach(n => setTok(n, p.colors[n]));
    S.tokens['--c-pressed'] = null;
    S.styles.forEach(st => { if (st.id in p.weights) st.value.weight = String(p.weights[st.id]); if (p.ls && st.id in p.ls) st.value.ls = p.ls[st.id]; });
    P_RN.forEach((n, i) => setTok(n, p.radii[i] + 'px'));
    S.th = Object.assign(TH_DEF(), p.th, { ts: p.ts == null ? null : p.ts, bd: TH().bd });
    if (p.ts == null) S.styles.forEach(st => { if (st.scale && st.orig) { st.value.size = st.orig.size; st.value.lh = st.orig.lh; } });
    const pi = p.iconSet || { set: 'default', weight: 'regular' };
    S.iconSet = { set: pi.set || 'default', weight: pi.weight || 'regular' };
    S.ui = UI_DEF(); S.presetOn = p.id;
    applyTheme();
  }
  function updateSaved(id) {
    const i = UP().findIndex(x => x.id === id); if (i < 0) return;
    const n = snapshot(UP()[i].name); n.id = id; UP()[i] = n; S.presetOn = id; commit();
  }
  function deleteSaved(id) { S.userPresets = UP().filter(x => x.id !== id); if (S.presetOn === id) S.presetOn = null; commit(); }

  function renderPresets() {
    const mode = curMode(), cp = curPalette();
    const saved = '<div class="tf-sec"><h4>Saved presets</h4>' +
      '<div class="tf-saverow"><input class="tf-in" data-pn placeholder="Preset name" maxlength="32"><button class="tf-btn is-acc tf-save" data-act="save-preset">Save as Preset</button></div>' +
      (UP().length ? '<div class="tf-ulist">' + UP().map(p => '<div class="tf-urow' + (S.presetOn === p.id ? ' is-on' : '') + '"><span class="tf-udots">' +
        ['--c-bg', '--c-primary', '--c-action', '--c-nav-bg'].map(k => '<i style="background:' + p.colors[k] + '"></i>').join('') + '</span><b>' + esc(p.name) + '</b><span class="tf-grow"></span>' +
        '<button class="tf-btn" data-act="up-apply" data-v="' + p.id + '">Apply</button><button class="tf-btn" data-act="up-update" data-v="' + p.id + '" title="Overwrite this preset with the current settings">Update</button><button class="tf-btn is-danger" data-act="up-del" data-v="' + p.id + '" aria-label="Delete preset">Delete</button></div>').join('') + '</div>'
        : '<div class="tf-hint" style="margin-top:8px">Nothing saved yet. Tune the theme below, then save it.</div>') + '</div>';
    const pals = '<div class="tf-sec"><h4>Colour variants</h4><div class="tf-hint">Quick start. Pick one, then fine-tune the colours below.</div></div><div class="tf-pgrid">' + PALETTES.map(p => {
      const c = p[mode], g = k => c[C_KEYS.indexOf('--c-' + k)];
      return '<button class="tf-pcard' + (cp && cp.id === p.id ? ' is-on' : '') + '" data-act="palette" data-v="' + p.id + '"><span class="tf-pprev tf-ppal" style="background:' + g('bg') + '"><span class="tf-pcol" style="background:' + g('surface') + ';box-shadow:inset 0 0 0 1px ' + g('line') + '"></span><span class="tf-pcol" style="background:' + g('nav-bg') + '"></span><span class="tf-pcol" style="background:' + g('primary') + '"></span><span class="tf-pcol" style="background:' + g('action') + '"></span><span class="tf-pcol" style="background:' + g('text-1') + '"></span></span><span class="tf-pname">' + p.name + '</span><span class="tf-pnote">' + p.note + '</span></button>';
    }).join('') + '</div>';
    const rowFor = r => {
      const hex = getHex(r.tok), pr = readPair(r.id), q = ratio(pr[0], pr[1]);
      const list = r.quick || Array.from(new Set(PALETTES.map(p => p[mode][C_KEYS.indexOf(r.q || r.tok)])));
      const quick = list.map(h => '<button class="tf-qs' + (h === hex ? ' is-on' : '') + '" style="background:' + h + '" data-act="role" data-role="' + r.id + '" data-v="' + h + '" aria-label="' + h + '"></button>').join('');
      return '<div class="tf-crow"><div class="tf-clabel"><span>' + r.label + '</span><span class="tf-cchip" data-chip="' + r.id + '" style="background:' + pr[1] + ';color:' + pr[0] + '">Aa <small>' + q.toFixed(1) + '</small></span></div>' +
        '<div class="tf-cctl">' + quick + '<input type="color" class="tf-cpick" data-clr="' + r.id + '" value="' + hex + '" aria-label="' + r.label + ' colour"></div></div>';
    };
    const colors = '<div class="tf-sec"><h4>Colours</h4><div class="tf-hint">Pick from the variants or use the colour picker. Text colours adjust automatically to stay readable.</div>' + ROLES.filter(r => !r.grp).map(rowFor).join('') + '</div>' +
      '<div class="tf-sec"><h4>Status colours</h4><div class="tf-hint">Warning and Danger do not change with the colour variants. Success follows the Primary Accent (done states, checkmarks) until you set it here.</div>' + ROLES.filter(r => r.grp === 'status').map(rowFor).join('') + '</div>';
    const bc = TH().bd || BOARD_DEF;
    const boardSec = '<div class="tf-sec"><h4>Board</h4><div class="tf-hint">The plane the screens lie on.</div><div class="tf-crow"><div class="tf-clabel"><span>Board background</span></div><div class="tf-cctl">' +
      ['#eceef2', '#ffffff', '#f4f7fb', '#dde2ea', '#c9d1dc', '#2b2d31', '#14171c'].map(h => '<button class="tf-qs' + (h === bc ? ' is-on' : '') + '" style="background:' + h + '" data-act="board" data-v="' + h + '" aria-label="' + h + '"></button>').join('') +
      '<input type="color" class="tf-cpick" data-boardclr value="' + bc + '" aria-label="Board background colour"></div></div>' +
      (TH().bd ? '<button class="tf-btn" data-act="board" data-v="" style="margin-top:8px">Reset board</button>' : '') + '</div>';
    const ic = ICS();
    const iconsSec = '<div class="tf-sec"><h4>Icon set</h4><div class="tf-seg" style="grid-template-columns:repeat(3,1fr)">' +
      [['default', 'Default'], ['phosphor', 'Phosphor'], ['mdi', 'MDI']].map(x => '<button class="' + (ic.set === x[0] ? 'is-on' : '') + '" data-act="iconset" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
      (ic.set === 'phosphor' ? '<div class="tf-seg" style="margin-top:6px;grid-template-columns:repeat(3,1fr)">' + ['regular', 'bold', 'fill'].map(w => '<button class="' + (ic.weight === w ? 'is-on' : '') + '" data-act="iconw" data-v="' + w + '">' + w[0].toUpperCase() + w.slice(1) + '</button>').join('') + '</div>' : '') +
      '<div class="tf-hint" style="margin-top:8px">' + (ic.set === 'default' ? 'Pick Phosphor or Material Design Icons to swap the whole set at once.' : 'Every icon is swapped for its ' + (ic.set === 'mdi' ? 'Material Design Icons' : 'Phosphor') + ' twin (flag → flag, check → check…).') + ' Icons you replaced by hand in Inspect keep their own choice.</div></div>';
    const layoutSec = '<div class="tf-sec"><h4>Layout</h4>' +
      uiToggle('outlines', 'Soft outlines (cards, groups)', !!UIS().outlines) +
      uiToggle('iconBox', 'Tile behind icons (18px icon). Off: bare 24px icon', UIS().iconBox !== false) +
      uiToggle('hangBack', 'Back button hangs left: its label starts at the title, the chevron sits outside the left edge', !!UIS().hangBack) +
      uiToggle('kit', 'Demo mode: hide the components panel (this browser)', kitHidden()) +
      '</div>';
    return saved + pals + colors + boardSec + iconsSec + layoutSec +
      '<div class="tf-sec"><h4>Type</h4>' + SLIDERS.type.map(slider).join('') + '</div>' +
      '<div class="tf-sec"><h4>Corners</h4>' + SLIDERS.corners.map(slider).join('') + '</div>' +
      '<div class="tf-sec"><h4>Map pins</h4>' + (() => {
        const t = TH(), c = t.pc || PIN_DEF, ink = inkFor(c);
        return '<div class="tf-crow" style="margin-top:0"><div class="tf-clabel"><span>Pin colour</span><span class="tf-cchip" data-pinchip style="background:' + c + ';color:' + ink + '">12 <small>' + ratio(ink, c).toFixed(1) + '</small></span></div><div class="tf-cctl">' +
          PIN_QUICK.map(h => '<button class="tf-qs' + (h === c ? ' is-on' : '') + '" style="background:' + h + '" data-act="pin-color" data-v="' + h + '" aria-label="' + h + '"></button>').join('') +
          '<input type="color" class="tf-cpick" data-pinclr value="' + c + '" aria-label="Pin colour"></div></div><div style="height:10px"></div>';
      })() + (() => {
        const t = TH(), pc = t.pc || PIN_DEF, tc = t.ptx || (t.pout ? pc : inkFor(pc)), bgc = t.pout ? '#ffffff' : pc;
        return '<div class="tf-crow" style="margin-top:0"><div class="tf-clabel"><span>Number colour' + (t.ptx ? '' : ' (auto)') + '</span><span class="tf-cchip" data-pintxtchip style="background:' + bgc + ';color:' + tc + '">12 <small>' + ratio(tc, bgc).toFixed(1) + '</small></span></div><div class="tf-cctl">' +
          '<button class="tf-btn" data-act="pin-text-auto">Auto</button>' + ['#ffffff', '#1f2937', '#000000', '#ffd400'].map(h => '<button class="tf-qs' + (h === t.ptx ? ' is-on' : '') + '" style="background:' + h + '" data-act="pin-text" data-v="' + h + '" aria-label="' + h + '"></button>').join('') +
          '<input type="color" class="tf-cpick" data-pintext value="' + tc + '" aria-label="Pin number colour"></div></div><div style="height:10px"></div>';
      })() + (() => {
        const sc = TH().pstk || pinStrokeDef(TH().pc || PIN_DEF);
        return '<div class="tf-crow" style="margin-top:0"><div class="tf-clabel"><span>Outline colour</span><span class="tf-cchip" style="background:' + sc + ';color:' + inkFor(sc) + '">' + sc + '</span></div><div class="tf-cctl">' +
          [pinStrokeDef(TH().pc || PIN_DEF), '#ffffff', '#1f2937', '#000000', '#ffd400'].map(h => '<button class="tf-qs' + (h === sc ? ' is-on' : '') + '" style="background:' + h + '" data-act="pin-stroke" data-v="' + h + '" aria-label="' + h + '"></button>').join('') +
          '<input type="color" class="tf-cpick" data-pinstroke value="' + sc + '" aria-label="Pin outline colour"></div></div><div style="height:10px"></div>';
      })() + SLIDERS.pins.map(slider).join('') + toggle('pnum', 'Show numbers', TH().pnum) + toggle('pout', 'Outline style', TH().pout) + toggle('psh', 'Pin shadow', TH().psh) + '<div class="tf-hint">Number and icon colour switch automatically to stay readable.</div></div>' +
      '<div class="tf-sec"><h4>Shadow</h4>' + toggle('shOn', 'Drop shadows (cards, sheets)', TH().shOn) + SLIDERS.shadow.map(slider).join('') + '</div>' +
      '<div class="tf-sec"><h4>Glow</h4>' + toggle('glOn', 'Glow (accent buttons)', TH().glOn) + SLIDERS.glow.map(slider).join('') + '<div class="tf-hint">Glow is separate from shadow: switch either off without touching the other.</div></div>';
  }
  /* Map pins (the numbered markers on the route map are SVG groups .rm__mark with hard-coded fills) */
  const PIN_DEF = '#ff6400', PIN_QUICK = ['#ff6400', '#2563eb', '#16a34a', '#7c3aed', '#e11d48', '#1f2937'];
  /* Pin outline: by default a dark warm shade of the pin's own colour (45% towards black), 1px. It was white, 1.5px. */
  const PIN_W = 1;
  const pinStrokeDef = c => mix(c, '#000000', .45);
  function pinCSS() {
    const t = TH();
    const c = t.pc || PIN_DEF, ink = inkFor(c), soft = mix(c, '#ffffff', .78), softInk = mix(c, '#000000', .35);
    const stk = t.pstk || pinStrokeDef(c), sw = t.pw != null ? t.pw : PIN_W;
    const M = '.rm__svg .rm__mark ';
    let o = '';
    if (t.pout) {
      o += M + 'path[fill="#FF6400" i]{fill:#fff !important;stroke:' + stk + ' !important;stroke-width:' + (t.pw != null ? t.pw : 2.4) + 'px !important;stroke-opacity:1 !important}\n' +
           M + 'path[fill="#FFD8BF" i]{fill:#fff !important;stroke:' + soft + ' !important;stroke-width:2.4px !important;stroke-opacity:1 !important}\n' +
           M + 'text[fill="#fff" i],' + M + 'path[fill="#fff" i]{fill:' + (t.ptx || c) + ' !important}\n' +
           M + 'text[fill="#BF4B00" i]{fill:' + softInk + ' !important}\n';
    } else {
      o += M + 'path[fill="#FF6400" i]{fill:' + c + ' !important}\n' +
           M + 'path[fill="#FFD8BF" i]{fill:' + soft + ' !important}\n' +
           M + 'text[fill="#fff" i],' + M + 'path[fill="#fff" i]{fill:' + (t.ptx || ink) + ' !important}\n' +
           M + 'text[fill="#BF4B00" i]{fill:' + softInk + ' !important}\n';
      o += M + 'path[stroke]{stroke:' + stk + ' !important;stroke-opacity:1 !important;stroke-width:' + sw + 'px !important}\n';
    }
    if (t.pz !== 100) o += M + '> path,' + M + '> text{transform:scale(' + (t.pz / 100) + ')}\n';
    if (!t.pnum) o += M + 'text.rm__num{display:none}\n';
    if (t.psh) o += '.rm__svg .rm__mark{filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}\n';
    return o;
  }
  function setPinText(hex) { TH().ptx = hex ? hex.toLowerCase() : null; commit(true); }
  function setPinStroke(hex) { TH().pstk = hex.toLowerCase(); commit(true); }
  function setPinColor(hex) { TH().pc = hex.toLowerCase(); setTok('--c-pin', hex.toLowerCase()); commit(true); }
  function refreshChips() {
    ROLES.forEach(r => { const el = $('[data-chip="' + r.id + '"]', bodyEl); if (!el) return; const pr = readPair(r.id); el.style.background = pr[1]; el.style.color = pr[0]; el.querySelector('small').textContent = ratio(pr[0], pr[1]).toFixed(1); });
  }
  const ui = { open: false, tab: 'presets', cat: 'color', q: '', openId: null, scope: 2, var: 'this', st: 'auto', picking: false };
  let SEL = null, HOVER = null;

  /* ───────────────────────── CSSOM + normalisers ───────────────────────── */
  let _rules = null, MR = new WeakMap();
  function RULES() {
    if (_rules) return _rules;
    _rules = [];
    const walk = list => { for (const r of list) { if (r instanceof CSSStyleRule) _rules.push(r); else if (r.cssRules && !(r instanceof CSSStyleRule)) walk(r.cssRules); } };
    for (const ss of document.styleSheets) {
      if (ss.ownerNode && ss.ownerNode.id === 'tf-style') continue;
      try { walk(ss.cssRules); } catch (e) { /* cross-origin */ }
    }
    return _rules;
  }
  function matchRules(el) {
    let m = MR.get(el);
    if (m) return m;
    m = [];
    for (const r of RULES()) { try { if (el.matches(r.selectorText)) m.push(r); } catch (e) { /* ignore */ } }
    MR.set(el, m);
    return m;
  }
  let probe;
  function mkProbe() {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;width:0;height:0';
    document.body.appendChild(probe);
  }
  const normColor = v => { probe.style.color = ''; probe.style.color = v; return probe.style.color ? getComputedStyle(probe).color : null; };
  const normLen = v => { probe.style.width = ''; probe.style.width = v; return probe.style.width ? getComputedStyle(probe).width : null; };
  const normShadow = v => { probe.style.boxShadow = ''; probe.style.boxShadow = v; return probe.style.boxShadow ? getComputedStyle(probe).boxShadow : null; };
  const normFor = (kind, v) => { if (v == null || v === '') return null; try { return kind === 'color' ? normColor(v) : kind === 'shadow' ? normShadow(v) : normLen(v); } catch (e) { return null; } };
  const rgbToHex = c => {
    const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (p.length > 3 && p[3] < 1) return null;
    return '#' + p.slice(0, 3).map(n => Math.round(n).toString(16).padStart(2, '0')).join('');
  };
  const isTransparent = c => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c) || /rgba?\([^)]*\/\s*0\)$/.test(c);

  /* ───────────────────────── tokens ───────────────────────── */
  const TOKEN_RE = /^--(c|sp|r|shadow)-/;
  const KINDS = [['color', 'Color'], ['type', 'Type'], ['space', 'Space'], ['radius', 'Radius'], ['shadow', 'Shadow']];
  let TOK = [], TOKMAP = {};
  const kindOfName = n => ({ c: 'color', sp: 'space', r: 'radius', shadow: 'shadow' }[(TOKEN_RE.exec(n) || [])[1]]);
  function groupOf(n, kind) {
    if (kind === 'color') {
      if (/^--c-text/.test(n)) return 'Text';
      if (/^--c-(bg|surface|line)/.test(n)) return 'Surface & lines';
      if (/^--c-(primary|action|on-action)/.test(n)) return 'Brand & action';
      if (/^--c-(success|danger|warning)/.test(n)) return 'Status';
      if (/^--c-nav/.test(n)) return 'Navigation';
      if (/^--c-(map|pin|route)/.test(n)) return 'Map & route';
      return 'Other';
    }
    return { space: 'Spacing', radius: 'Radius', shadow: 'Elevation' }[kind];
  }
  const GROUP_ORDER = ['Text', 'Surface & lines', 'Brand & action', 'Status', 'Navigation', 'Map & route', 'Other', 'Spacing', 'Radius', 'Elevation'];
  const tokVal = t => (!SKIP && S.tokens[t.name] && S.tokens[t.name].value != null) || (SKIP && S.tokens[t.name] && S.tokens[t.name].value != null && !SKIPSET().has(t.name)) ? S.tokens[t.name].value : t.def;
  const tokLabel = t => S.labels[t.name] || t.name.replace(/^--(c|sp|r|shadow)-/, '');
  const isHidden = t => S.hidden.indexOf(t.name) > -1;
  const roots = () => $$('.r4m-next');

  function discoverTokens() {
    const found = new Map();
    for (const r of roots()) {
      for (const p of Array.from(r.style)) if (TOKEN_RE.test(p) && !found.has(p)) found.set(p, r);
    }
    const first = roots()[0];
    if (first) for (const r of RULES()) {
      let m = false; try { m = first.matches(r.selectorText); } catch (e) { /* */ }
      if (m) for (const p of Array.from(r.style)) if (TOKEN_RE.test(p) && !found.has(p)) found.set(p, first);
    }
    TOK = [];
    found.forEach((root, name) => {
      const kind = kindOfName(name);
      const def = getComputedStyle(root).getPropertyValue(name).trim();
      TOK.push({ name, kind, group: groupOf(name, kind), def });
    });
    for (const c of S.custom) TOK.push({ name: c.name, kind: c.kind, group: c.group || groupOf(c.name, c.kind) || 'Custom', def: c.value, custom: true });
    TOK.sort((a, b) => (GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group)));
    TOKMAP = {}; TOK.forEach(t => { TOKMAP[t.name] = t; });
  }

  /* how many rules of the app reference a token — computed once */
  let _uses = null;
  function usesOf(name) {
    if (!_uses) {
      _uses = {};
      for (const r of RULES()) {
        const t = r.cssText; if (t.indexOf('var(') < 0) continue;
        const re = /var\(\s*(--[\w-]+)/g; let m; const seen = new Set();
        while ((m = re.exec(t))) { if (!seen.has(m[1])) { seen.add(m[1]); _uses[m[1]] = (_uses[m[1]] || 0) + 1; } }
      }
    }
    return _uses[name] || 0;
  }

  /* ───────────────────────── text styles ───────────────────────── */
  const TS_PROPS = { family: 'font-family', size: 'font-size', weight: 'font-weight', lh: 'line-height', ls: 'letter-spacing', tt: 'text-transform' };
  const WEIGHTS = { 100: 'Thin', 200: 'Extralight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold', 800: 'Extrabold', 900: 'Black' };
  const tupleOf = el => { const s = getComputedStyle(el); return { family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, tt: s.textTransform }; };
  const keyOf = t => [t.family, t.size, t.weight, t.lh, t.ls, t.tt].join('|');
  const firstFamily = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
  const byId = id => S.styles.find(s => s.id === id);
  const byKey = {};
  const reindex = () => { for (const k in byKey) delete byKey[k]; S.styles.forEach(s => { if (s.key) byKey[s.key] = s; }); };
  function seedName(t) {
    const size = parseFloat(t.size), fam = firstFamily(t.family), ls = parseFloat(t.ls) || 0;
    const w = WEIGHTS[t.weight] || t.weight;
    let group;
    if (!/open sans/i.test(fam)) group = 'System';
    else if (t.tt === 'uppercase' || (size <= 12 && ls >= 0.5)) group = 'Overline';
    else if (size >= 30) group = 'Display';
    else if (size >= 24) group = 'Title L';
    else if (size >= 19) group = 'Title M';
    else if (size >= 16) group = 'Headline';
    else if (size >= 14) group = 'Body';
    else if (size >= 13) group = 'Caption';
    else group = 'Label';
    const base = group + '/' + w;
    let name = base;
    const taken = n => S.styles.some(x => x.name === n);
    if (taken(name)) {
      const c = S.styles.find(x => x.name === base) || S.styles.find(x => x.name.indexOf(base) === 0);
      const o = (c && c.orig) || {}, d = [];
      if (o.size !== t.size) d.push(parseFloat(t.size) + 'px');
      if (o.lh !== t.lh) d.push('lh ' + (t.lh === 'normal' ? 'auto' : parseFloat(t.lh)));
      if (o.ls !== t.ls) d.push('ls ' + (t.ls === 'normal' ? '0' : parseFloat(t.ls)));
      if (o.tt !== t.tt) d.push(t.tt);
      if (firstFamily(o.family) !== fam) d.push(fam);
      name = base + ' · ' + (d.join(' ') || 'alt');
    }
    for (let i = 2; taken(name); i++) name = name.replace(/ #\d+$/, '') + ' #' + i;
    return name;
  }
  let seen = new WeakSet(); const RCOMBO = new Set();
  /* ---- colours and shadows that are not on a token are bound to the closest one ---- */
  const CUSE = { fg: new Set(), bg: new Set(), bd: new Set(), sh: new Set() };
  const REPORT = { fg: {}, bg: {}, bd: {}, sh: {}, left: {} };
  const parseRGBA = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  let _ctab = null;
  const colorTable = () => _ctab || (_ctab = TOK.filter(t => t.kind === 'color' && !isHidden(t)).map(t => ({ name: t.name, c: parseRGBA(normFor('color', t.def)) })).filter(x => x.c && x.c.a === 1));
  const COLOR_LIMIT = 46;
  function snapColor(c, limit, k) {
    const p = parseRGBA(c); if (!p || p.a < 0.99) return { skip: true };
    let best = null, d0 = 1e9;
    for (const t of colorTable()) {
      if (k && k !== 'fg' && /^--c-text/.test(t.name)) continue;
      const d = Math.hypot(p.r - t.c.r, p.g - t.c.g, p.b - t.c.b);
      if (d < d0) { d0 = d; best = t; }
    }
    if (d0 === 0) return { exact: colorTable().filter(t => t.c.r === p.r && t.c.g === p.g && t.c.b === p.b).map(t => t.name) };   // exactly on a token value
    return d0 <= (limit || COLOR_LIMIT) && best ? { token: best.name, d: d0 } : { left: c };
  }
  const splitLayers = v => { const out = []; let d = 0, cur = ''; for (const ch of v) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
  const normTokDef = t => normFor('shadow', t.def);
  /* A shadow that equals a shadow token as resolved for this element (themes set the tokens on .r4m-next, not on :root)
   * is that token: a card stays --shadow-card instead of being guessed from its shape. */
  const _shNorm = new Map();
  function shadowTokenOf(s, v) {
    for (const t of TOK) {
      if (t.kind !== 'shadow') continue;
      const raw = s.getPropertyValue(t.name).trim();
      if (!raw || raw === 'none') continue;
      let n = _shNorm.get(raw);
      if (n === undefined) { n = normFor('shadow', raw); _shNorm.set(raw, n); }
      if (n === v) return t.name;
    }
    return null;
  }
  function snapShadow(v) {
    if (!v || v === 'none') return null;
    if (TOK.filter(t => t.kind === 'shadow').some(t => normTokDef(t) === v)) return null;   // already a token value
    const all = splitLayers(v).filter(l => !/inset/.test(l)).map(l => { const col = parseRGBA(l); const n = l.replace(/rgba?\([^)]*\)|color\([^)]*\)/, '').trim().split(/\s+/).map(parseFloat); return { col, y: n[1], blur: n[2] || 0, spread: n[3] || 0 }; });
    if (all.some(l => l.blur === 0 && l.spread !== 0)) return null;   // focus rings / halos keep their own look
    const L = all.filter(l => l.blur > 0);
    if (!L.length || Math.max.apply(null, L.map(l => l.blur)) <= 4) return null;   // hairline shadows stay
    const f = L[0];
    if (f.col && f.col.g > f.col.r + 30 && f.col.g > f.col.b + 30) return '--shadow-action';
    if (f.y < 0) return '--shadow-sheet';
    if (f.blur >= 28 || f.y >= 10) return '--shadow-lift';
    return '--shadow-float';
  }
  function ownText(el) { for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; }
  const XHTML = 'http://www.w3.org/1999/xhtml';
  function tagBatch(els, held) {
    const work = [];
    for (const el of els) {
      if (!el.isConnected || seen.has(el) || el.namespaceURI !== XHTML) continue;
      if (!el.closest('.r4m-next') || el.closest('#tf-root') || el.closest('svg')) continue;
      work.push(el);
    }
    const ovr = !held && radiiOverridden(); if (ovr) { SKIP = true; _normTok.clear(); _ctab = null; emitCSS(); }   // measure hard-coded values against the default palette / radii
    const reads = work.map(el => {                          // reads first…
      const s = getComputedStyle(el), o = { w: el.offsetWidth, h: el.offsetHeight };
      if (!el.hasAttribute('data-tf-ts') && ownText(el)) o.t = { family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, tt: s.textTransform };
      if (!el.hasAttribute('data-tf-r')) o.r = [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius];
      if (o.t && !el.hasAttribute('data-tf-fg')) o.fg = s.color;
      if (!el.hasAttribute('data-tf-bg') && s.backgroundImage === 'none') o.bg = s.backgroundColor;
      const bc = [s.borderTopColor, s.borderRightColor, s.borderBottomColor, s.borderLeftColor];
      if (!el.hasAttribute('data-tf-bd') && parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && bc.every(x => x === bc[0])) o.bd = bc[0];
      if (!el.hasAttribute('data-tf-sh') && s.boxShadow !== 'none') { o.sh = s.boxShadow; o.shTok = shadowTokenOf(s, o.sh); }
      return o;
    });
    let newCombo = false;
    work.forEach((el, i) => {                               // …writes after
      const o = reads[i];
      if (!o.w && !o.h) return;                             // not laid out yet: look again later
      seen.add(el);
      [['fg', o.fg], ['bg', o.bg], ['bd', o.bd]].forEach(([k, v]) => {
        if (v == null) return;
        let r = snapColor(v, k === 'fg' ? 100 : 0, k);          // text must always be on a token
        if (r.exact) {                                      // a hard-coded value equal to a token: bind it, so palettes can reach it
          const prop = k === 'fg' ? 'color' : k === 'bg' ? 'background-color' : 'border-top-color';
          const hk = el.tagName + '.' + el.className + '|' + prop;   // per class combo: the rule scan is expensive
          let hard = HARD.get(hk);
          if (hard === undefined) { hard = !Array.from(declaredText(el, propsFor(prop), k === 'fg').matchAll(/var\(\s*(--[\w-]+)/g)).some(m => SKIPSET().has(m[1])); HARD.set(hk, hard); }
          const pick = k === 'fg' ? (r.exact.length === 1 ? r.exact[0] : null) : (r.exact.find(n => !/^--c-text/.test(n)) || null);
          r = hard && pick ? { token: pick, d: 0 } : { skip: true };
        }
        if (r.token) { el.setAttribute('data-tf-' + k, r.token); if (!CUSE[k].has(r.token)) { CUSE[k].add(r.token); newCombo = true; } const key = v + ' → ' + r.token; REPORT[k][key] = (REPORT[k][key] || 0) + 1; }
        else if (r.left) REPORT.left[k + ' ' + r.left] = (REPORT.left[k + ' ' + r.left] || 0) + 1;
      });
      if (o.sh) { const tk = o.shTok || snapShadow(o.sh); if (tk && TOKMAP[tk]) { el.setAttribute('data-tf-sh', tk); if (!CUSE.sh.has(tk)) { CUSE.sh.add(tk); newCombo = true; } const key = o.sh.slice(0, 70) + ' → ' + tk; REPORT.sh[key] = (REPORT.sh[key] || 0) + 1; } }
      if (o.t) { const id = snapText(o.t); if (byId(id)) el.setAttribute('data-tf-ts', id); }
      if (o.r && o.r.every(r => /^[\d.]+px$/.test(r))) {
        const px = o.r.map(parseFloat), half = Math.min(o.w, o.h) / 2;
        if (Math.max.apply(null, px) < half || half === 0) {  // not a pill / circle
          const keys = px.map(v => v === 0 ? '0' : (snapRadius(v) || '0px:' + v));
          const changed = keys.some(k => k !== '0' && k.indexOf(':') < 0);
          if (changed) { const val = keys.join(' '); el.setAttribute('data-tf-r', val); if (!RCOMBO.has(val)) { RCOMBO.add(val); newCombo = true; } }
        }
      }
    });
    if (ovr) { SKIP = false; _normTok.clear(); _ctab = null; emitCSS(); } else if (newCombo && !held) emitCSS();
    if (ui.open && SEL && work.indexOf(SEL) > -1) scheduleRender();
  }
  let queue = new Set(), qTimer = 0;
  function enqueue(node) {
    if (node.nodeType !== 1) return;
    queue.add(node);
    if (!qTimer) qTimer = setTimeout(drain, 60);
  }
  function drain() {
    qTimer = 0;
    const els = [];
    queue.forEach(n => { if (!n.isConnected) return; els.push(n); n.querySelectorAll && n.querySelectorAll('*').forEach(c => els.push(c)); });
    queue = new Set();
    applyBinds(); applyIcons(); applyTexts(els);
    tagPass(els);
  }
  function tagPass(els) {
    const todo = els.filter(el => !seen.has(el) && el.isConnected && el.namespaceURI === XHTML && (el.offsetWidth || el.offsetHeight));   // hidden / done ones cost nothing
    if (!todo.length) return;
    if (radiiOverridden()) {                                // one default-palette window for the whole pass: a single restyle, no flicker
      SKIP = true; _normTok.clear(); _ctab = null; emitCSS();
      try { tagBatch(todo, true); } finally { SKIP = false; _normTok.clear(); _ctab = null; emitCSS(); }
      return;
    }
    const CH = 400; let i = 0;
    (function step() {
      tagBatch(todo.slice(i, i + CH)); i += CH;
      if (i < todo.length) setTimeout(step, 0);
    })();
  }

  /* ───────────────────────── scopes, rules, binds ───────────────────────── */
  const ownClasses = el => Array.from(el.classList).filter(c => !/^tf-/.test(c));
  function baseSel(el) {
    const tag = el.tagName.toLowerCase();
    const cl = ownClasses(el);
    return tag + cl.map(c => '.' + cssEsc(c)).join('');
  }

  /* ───────────────────────── Component registry ─────────────────────────
     Every control of the app is ONE named component with its own variants (Primary, Secondary…) and states (Default, Hover, Pressed,
     Focus, Disabled, On…). "Similar" edits address exactly one component + variant + state, built from the app's real class names.
     Nothing here is "every icon": the icons of a search button, a clear button and a row menu are three different components. */
  const PSEUDO = { hover: [':hover', 'Hover'], pressed: [':active', 'Pressed'], focus: [':focus-visible', 'Focus'] };
  const BTN_P = ['hover', 'pressed', 'focus'];
  const mk = (id, name, group, root, o) => Object.assign({ id, name, group, root, icon: '> svg', variants: [], states: [], pseudo: [] }, o || {});
  const COMPONENTS = [
    mk('button', 'Button', 'Buttons', 'button.btn', { pseudo: BTN_P, states: [['disabled', 'Disabled', ':disabled']],
      variants: [['primary', 'Primary', '.btn--primary'], ['secondary', 'Secondary', '.btn--secondary'], ['success', 'Success', '.btn--success'], ['danger', 'Danger', '.btn--danger'], ['quiet', 'Quiet', '.btn--quiet']] }),
    mk('action', 'List action', 'Buttons', 'button.action', { pseudo: BTN_P, icon: 'svg',
      variants: [['neutral', 'Neutral', '.action--neutral'], ['primary', 'Primary', '.action--primary'], ['danger', 'Danger', '.action--danger']] }),
    mk('icon-btn', 'Icon button', 'Icon buttons', 'button.icon-btn', { pseudo: BTN_P,
      variants: [['default', 'Standard', ':not(.icon-btn--float):not(.icon-btn--dark)'], ['float', 'Floating', '.icon-btn--float'], ['dark', 'Dark', '.icon-btn--dark']] }),
    mk('map-tool', 'Map tool', 'Icon buttons', 'button.tool', { pseudo: BTN_P, variants: [['default', 'Standard', ':not(.tool--solo)'], ['solo', 'Single', '.tool--solo']] }),
    mk('addr-btn', 'Address field button (mic, camera)', 'Icon buttons', 'button.addr__btn', { pseudo: BTN_P }),
    mk('search-tool', 'Search field tool', 'Icon buttons', 'button.search__tool', { pseudo: BTN_P }),
    mk('clear', 'Clear button (every input)', 'Icon buttons', ':is(button.field__clear, button.search__clear)', { pseudo: BTN_P }),
    mk('stepper', 'Stepper button', 'Icon buttons', 'button.stepper__btn', { pseudo: BTN_P }),
    mk('row-more', 'Row menu button', 'Icon buttons', 'button.row__more', { pseudo: BTN_P }),
    mk('row-grip', 'Row drag handle', 'Icon buttons', 'button.row__grip', { pseudo: BTN_P }),
    mk('bar-more', 'Bar menu button', 'Icon buttons', 'button.bar__more', { pseudo: BTN_P }),
    mk('back', 'Back button', 'Icon buttons', 'button.screen-header__back', { pseudo: BTN_P }),
    mk('zoom', 'Zoom button', 'Icon buttons', 'button.lc__zbtn', { pseudo: BTN_P }),
    mk('glass', 'Scanner button', 'Icon buttons', 'button.scanner__glass', { pseudo: BTN_P, variants: [['default', 'Standard', ':not(.scanner__glass--round)'], ['round', 'Round', '.scanner__glass--round']] }),
    mk('torch', 'Torch button', 'Icon buttons', 'button.scan__torch', { pseudo: BTN_P }),
    mk('sc-side', 'Camera side button', 'Icon buttons', 'button.sc__side', { pseudo: BTN_P }),
    mk('nx-btn', 'Group button', 'Icon buttons', 'button.nx-group__btn', { pseudo: BTN_P, states: [['off', 'Off', '.nx-group__btn--off']] }),
    mk('slide-who', 'Slide author button', 'Icon buttons', 'button.slide__who', { pseudo: BTN_P }),
    mk('switch', 'Switch', 'Selection', 'button.switch', { pseudo: ['focus'], icon: '> svg', states: [['on', 'On', '.switch--on'], ['disabled', 'Disabled', ':disabled']] }),
    mk('radio', 'Radio', 'Selection', 'span.radio', { states: [['on', 'On', '.radio--on']] }),
    mk('checkbox', 'Checkbox', 'Selection', 'span.checkbox', { states: [['on', 'On', '.checkbox--on']] }),
    mk('seg', 'Segment', 'Selection', 'button.seg__item', { pseudo: ['hover', 'focus'], states: [['on', 'Selected', '.seg__item--on']] }),
    mk('tab', 'Tab', 'Selection', 'button.tb__tab', { pseudo: ['hover', 'focus'], icon: 'svg', states: [['on', 'Selected', '.tb__tab--on']] }),
    mk('chip', 'Chip', 'Selection', 'button.chip', { pseudo: ['hover', 'focus'], states: [['selected', 'Selected', '.chip--selected']] }),
    mk('pill', 'Pill', 'Selection', 'button.pill', { pseudo: ['hover', 'focus'] }),
    mk('su-chip', 'Suggestion chip', 'Selection', 'button.su__chip', { pseudo: ['hover', 'focus'] }),
    mk('st-chip', 'Time chip', 'Selection', 'button.st__chip', { pseudo: ['hover', 'focus'], states: [['on', 'Selected', '.st__chip--on']] }),
    mk('day', 'Weekday', 'Selection', 'button.days__day', { pseudo: ['hover', 'focus'], states: [['on', 'Selected', '.days__day--on']] }),
    mk('rc-day', 'Calendar day', 'Selection', 'button.rc__day', { pseudo: ['hover', 'focus'], states: [['on', 'Selected', '.rc__day--on'], ['today', 'Today', '.rc__day--today'], ['past', 'Past', '.rc__day--past']] }),
    mk('cal-day', 'Month day', 'Selection', 'button.cal__day', { pseudo: ['hover', 'focus'], states: [['on', 'Selected', '.cal__day--on'], ['today', 'Today', '.cal__day--today']] }),
    mk('wheel', 'Wheel item', 'Selection', 'button.wheel__item', { states: [['on', 'Selected', '.wheel__item--on']] }),
    mk('app', 'App choice', 'Selection', 'button.app', { pseudo: ['hover', 'focus'], icon: 'svg', states: [['on', 'Selected', '.app--on']] }),
    mk('field', 'Text field', 'Inputs', 'label.field', { pseudo: ['hover'], states: [['filled', 'Filled', '.field--filled'], ['focus', 'Focused', ':focus-within']] }),
    mk('search', 'Search field', 'Inputs', 'label.search', { pseudo: ['hover'], states: [['focus', 'Focused', ':focus-within']] }),
    mk('addr', 'Address field', 'Inputs', 'label.addr', { pseudo: ['hover'], states: [['focus', 'Focused', ':focus-within']] }),
    mk('select', 'Select', 'Inputs', 'label.end__row', { pseudo: ['hover'], states: [['focus', 'Focused', ':focus-within']] }),
    mk('textarea', 'Text area', 'Inputs', 'textarea.su__area', { pseudo: ['hover', 'focus'] }),
    mk('row', 'List row', 'Lists', 'div.row', { pseudo: ['hover'], states: [['completed', 'Completed', '.row--completed'], ['failed', 'Failed', '.row--failed'], ['locked', 'Locked', '.row--locked'], ['disabled', 'Disabled', '.row--disabled']] }),
    mk('task', 'Task', 'Lists', 'button.task', { pseudo: ['hover', 'focus'], icon: 'svg', variants: [['required', 'Required', '.task--required'], ['optional', 'Optional', ':not(.task--required)']], states: [['done', 'Done', '.task--done']] }),
    mk('asset-row', 'Asset row', 'Lists', 'button.asset-row', { pseudo: ['hover', 'focus'], variants: [['regular', 'Regular', ':not(.asset-row--compact)'], ['compact', 'Compact', '.asset-row--compact']], states: [['done', 'Done', '.asset-row--done']] }),
    mk('menu-item', 'Menu item', 'Lists', 'button.md__item', { pseudo: ['hover', 'focus'] }),
    mk('place', 'Place', 'Lists', 'button.place', { pseudo: ['hover', 'focus'] }),
    mk('pk-row', 'Picker row', 'Lists', 'button.pk__row', { pseudo: ['hover', 'focus'], states: [['on', 'Selected', '.pk__row--on']] }),
    mk('mv-row', 'Move row', 'Lists', 'button.mv__row', { pseudo: ['hover', 'focus'], states: [['on', 'Selected', '.mv__row--on']] }),
    mk('tag', 'Tag', 'Badges', 'span.tag', { variants: [['plain', 'Plain', '.tag--plain'], ['delivery', 'Delivery', '.tag--delivery'], ['pickup', 'Pickup', '.tag--pickup'], ['done', 'Done', '.tag--done'], ['now', 'Now', '.tag--now']] }),
    mk('hero-badge', 'Hero badge', 'Badges', 'span.hero__badge', { variants: [['default', 'Standard', ':not(.hero__badge--arrived)'], ['arrived', 'Arrived', '.hero__badge--arrived']] }),
    mk('eta-chip', 'ETA chip', 'Badges', 'span.nav__eta-chip'),
    mk('banner', 'Banner', 'Messages', 'div.banner', { icon: 'svg', variants: [['info', 'Info', '.banner--info'], ['success', 'Success', '.banner--success'], ['danger', 'Danger', '.banner--danger']] }),
    mk('toast', 'Toast', 'Messages', 'div.toast', { icon: 'svg' }),

    mk('sign-provider', 'Sign-in provider button', 'Buttons', 'button.au__provider', { pseudo: BTN_P, icon: 'svg' }),
    mk('text-link', 'Text link', 'Buttons', 'button.au__link', { pseudo: ['hover', 'focus'] }),
    mk('sheet-link', 'Sheet link', 'Buttons', 'button.sheet__link', { pseudo: ['hover', 'focus'] }),
    mk('show-pw', 'Show password', 'Buttons', 'button.au__show', { pseudo: BTN_P }),
    mk('toast-action', 'Toast action', 'Buttons', 'button.toast__action', { pseudo: BTN_P }),
    mk('rs-cancel', 'Cancel link', 'Buttons', 'button.rs__cancel', { pseudo: BTN_P }),
    mk('lc-sug', 'Place suggestion', 'Lists', 'button.lc__sug', { pseudo: ['hover', 'focus'], icon: 'svg' }),
    mk('check-row', 'Check row', 'Lists', 'button.check-row', { pseudo: ['hover', 'focus'], icon: 'svg' }),
    mk('assets-btn', 'Assets button', 'Buttons', 'button.assets', { pseudo: BTN_P, icon: 'svg' }),
    mk('card-map', 'Card map button', 'Buttons', 'button.card__map', { pseudo: BTN_P, icon: 'svg' }),
    mk('today-avatar', 'Avatar button', 'Buttons', 'button.today__avatar', { pseudo: BTN_P }),
    mk('sc-shutter', 'Shutter button', 'Icon buttons', 'button.sc__shutter', { pseudo: BTN_P }),
    mk('map-adjust', 'Map adjust button', 'Buttons', 'button.map__adjust', { pseudo: BTN_P, icon: 'svg' }),
    mk('hold-btn', 'Hold button', 'Buttons', 'button.hold', { pseudo: BTN_P, icon: 'svg' }),
    mk('month', 'Month button', 'Buttons', 'button.month', { pseudo: BTN_P, icon: 'svg' }),
    mk('head-sub', 'Header sub button', 'Buttons', 'button.head__sub', { pseudo: BTN_P, icon: 'svg' }),
    mk('detail-btn', 'Detail photo button', 'Buttons', 'button.detail__shoot', { pseudo: BTN_P }),
    mk('detail-report', 'Report button', 'Buttons', 'button.detail__report', { pseudo: BTN_P, icon: 'svg' }),
    mk('md-current', 'Current route card', 'Lists', 'button.md__current', { pseudo: ['hover', 'focus'], icon: 'svg' }),
    mk('lc-change', 'Change link', 'Buttons', 'button.lc__change', { pseudo: ['hover', 'focus'] }),
    mk('go', 'Go button', 'Buttons', 'button.go', { pseudo: BTN_P, icon: 'svg' }),
    mk('st-input', 'Time input', 'Inputs', 'input.st__input', { pseudo: ['hover', 'focus'] }),
    mk('status-icons', 'Status icons', 'Icon slots', 'span.status__icons'),
    mk('row-icon', 'Row icon', 'Icon slots', 'span.row__icon'),
    mk('row-lead', 'Row lead icon', 'Icon slots', 'span.row__lead', { states: [['locked', 'Locked', '.row__lead--lock']] }),
    mk('row-index', 'Row number', 'Icon slots', 'span.row__index'),
    mk('row-home', 'Row home marker', 'Icon slots', 'span.row__home'),
    mk('task-state', 'Task state icon', 'Icon slots', 'span.task__state'),
    mk('route-map', 'Route map', 'Icon slots', 'div.rm'),
    mk('bar-fact', 'Bar fact', 'Icon slots', 'span.bar__fact'),
    mk('rs-start', 'Start marker', 'Icon slots', 'span.rs__start', { states: [['done', 'Done', '.rs__start--done']] }),
    mk('mv-time', 'Move time', 'Icon slots', 'span.mv__time'),
    mk('asset-icon', 'Asset icon', 'Icon slots', 'span.asset-icon', { variants: [['regular', 'Regular', '.asset-icon--regular'], ['small', 'Small', '.asset-icon--small']], states: [['done', 'Done', '.asset-icon--done']] }),
    mk('hint', 'Hint', 'Icon slots', 'p.hint'),
    mk('note', 'Note', 'Icon slots', 'p.note'),
    mk('calm-note', 'Calm note', 'Icon slots', 'p.calm__note'),
    mk('unload-icon', 'Unload icon', 'Icon slots', 'span.unload__icon'),
    mk('acct-avatar', 'Account avatar', 'Icon slots', 'span.acct__avatar'),
    mk('ac-avatar', 'Contact avatar', 'Icon slots', 'span.ac__avatar'),
    mk('cf-icon', 'Confirm icon', 'Icon slots', 'span.cf__icon'),
    mk('place-pin', 'Place pin', 'Icon slots', 'span.place__pin', { variants: [['default', 'Standard', ':not(.place__pin--accent)'], ['accent', 'Accent', '.place__pin--accent']] }),
    mk('place-add', 'Place add', 'Icon slots', 'span.place__add'),
    mk('card-expiry', 'Card expiry', 'Icon slots', 'span.card__expiry'),
    mk('later', 'Later card', 'Icon slots', 'article.later'),
    mk('summary-check', 'Summary check', 'Icon slots', 'span.summary__check'),
    mk('steps-icon', 'Step icon', 'Icon slots', 'span.steps__icon'),
    mk('next-chip', 'Next chip', 'Icon slots', 'span.next__chip'),
    mk('intent', 'Intent badge', 'Badges', 'span.intent', { variants: [['drop', 'Drop', '.intent--drop'], ['pickup', 'Pickup', '.intent--pickup']] }),
    mk('rc-expiry', 'Expiry text', 'Icon slots', 'p.rc__expiry'),
    mk('sc-mode', 'Camera mode', 'Icon slots', 'span.sc__mode'),
    mk('au-msg', 'Sign-in message', 'Icon slots', 'p.au__msg'),
    mk('lc-pin', 'Map pin', 'Icon slots', 'span.lc__pin'),
    mk('go-disc', 'Go disc', 'Icon slots', 'span.go__disc'),
    mk('head-badge', 'Header badge', 'Icon slots', 'span.head__badge'),
    mk('hold-label', 'Hold label', 'Icon slots', 'span.hold__label'),
    mk('warn', 'Warning', 'Messages', 'div.warn'),
    mk('origin-index', 'Origin number', 'Icon slots', 'span.origin__index'),
    mk('next-index', 'Next number', 'Icon slots', 'span.next__index'),
    mk('section-icon', 'Section icon', 'Icon slots', 'span.section__icon', { variants: [['primary', 'Primary', '.section__icon--primary'], ['success', 'Success', '.section__icon--success'], ['warning', 'Warning', '.section__icon--warning']] }),
    mk('asset-check', 'Asset check', 'Icon slots', 'span.asset-icon__check'),
    mk('asset-done', 'Asset done mark', 'Icon slots', 'span.asset-row__done'),
    mk('stamp', 'Photo stamp', 'Icon slots', 'figcaption.detail__stamp'),
    mk('empty-art', 'Empty state art', 'Icon slots', 'section.empty'),
    mk('map', 'Map', 'Icon slots', 'div.map'),
    mk('sign', 'Signature', 'Icon slots', 'div.sign'),
    mk('code-art', 'Code art', 'Icon slots', 'div.detail__code'),
    mk('frame-badge', 'Frame badge', 'Icon slots', 'span.frame__badge'),
    mk('place-value', 'Place value', 'Icon slots', 'span.sheet__place-value'),
    mk('md-avatar', 'Menu avatar', 'Icon slots', 'span.md__avatar'),
    mk('empty-icon', 'Empty state icon', 'Icon slots', 'span.rc__empty-icon'),
    mk('empty-icon-rs', 'Empty state icon (search)', 'Icon slots', 'span.rs__empty-icon'),
    mk('empty-icon-lc', 'Empty state icon (places)', 'Icon slots', 'span.lc__empty-icon'),
    mk('voice-mic', 'Voice mic', 'Icon slots', 'span.vo__mic'),
    mk('mo-pill', 'Mode pill', 'Buttons', 'button.mo-pill', { pseudo: BTN_P, icon: 'svg' }),
    mk('no-turn', 'Turn icon', 'Icon slots', 'span.no__turn'),
    mk('no-muted', 'Muted icon', 'Icon slots', 'span.no__muted'),
    mk('lc-plan', 'Plan card', 'Icon slots', 'div.lc__plan'),
    mk('lc-addr-icon', 'Address icon', 'Icon slots', 'span.lc__addr-icon'),
    mk('su-done', 'Done icon', 'Icon slots', 'span.su__done-icon'),
  ];
  const depthOf = e => { let d = 0; for (let n = e; n; n = n.parentElement) d++; return d; };
  /* Which component (and variant / state) an element belongs to. For an icon: the component whose icon slot it sits in. */
  function compOf(el) {
    if (!el || !el.matches) return null;
    const isSvg = el.tagName.toLowerCase() === 'svg';
    let best = null, bd = -1;
    for (const c of COMPONENTS) {
      let root = null;
      try {
        if (isSvg) { if (!el.matches(c.root + ' ' + c.icon)) continue; root = el.closest(c.root); }
        else { if (!el.matches(c.root)) continue; root = el; }
      } catch (e) { continue; }
      if (!root) continue;
      const d = depthOf(root); if (d > bd) { bd = d; best = { c, part: isSvg ? 'icon' : 'self', root }; }
    }
    if (!best) return null;
    const c = best.c, rs = c.root;
    const v = c.variants.find(x => { try { return best.root.matches(rs + x[2]); } catch (e) { return false; } });
    const st = c.states.find(x => { try { return best.root.matches(rs + x[2]) && x[0] !== 'focus'; } catch (e) { return false; } });
    best.variant = v ? v[0] : null; best.state = st ? st[0] : 'default';
    return best;
  }
  const notStates = c => c.states.filter(x => x[0] !== 'focus').map(x => ':not(' + x[2] + ')').join('');
  /* The CSS selector of one component / variant / state ("all" = every state, "default" = none of the special ones). */
  function compSel(c, part, vid, sid) {
    let sel = c.root;
    if (vid) { const v = c.variants.find(x => x[0] === vid); if (v) sel += v[2]; }
    if (sid === 'default') sel += notStates(c);
    else if (sid && sid !== 'all') {
      const st = c.states.find(x => x[0] === sid);
      if (st) sel += st[2];
      else if (PSEUDO[sid]) sel += PSEUDO[sid][0] + notStates(c);
    }
    return part === 'icon' ? sel + ' ' + c.icon : sel;
  }
  const stateLabel = (c, sid) => sid === 'default' ? 'Default' : sid === 'all' ? 'All states' : (c.states.find(x => x[0] === sid) || [0, (PSEUDO[sid] || [0, sid])[1]])[1];
  const isDyn = (c, id) => id === 'focus' || !!PSEUDO[id];   // states that only exist while the user interacts: no static element to count
  const statesOf = c => [['default', 'Default']].concat(c.states.map(x => [x[0], x[1]]), c.pseudo.filter(k => !c.states.some(x => x[0] === k)).map(k => [k, PSEUDO[k][1]]));
  function everywhereSel(el) {
    let sel = baseSel(el), cur = el, depth = 0;
    while (!/\./.test(sel) && cur.parentElement && depth < 5) { cur = cur.parentElement; sel = baseSel(cur) + ' > ' + sel; depth++; }
    return sel;
  }
  function pathSel(el) {
    const parts = []; let cur = el;
    while (cur && cur.nodeType === 1 && !cur.classList.contains('node') && cur !== document.body) {
      const idx = Array.from(cur.parentElement.children).indexOf(cur) + 1;
      parts.unshift(cur.tagName.toLowerCase() + ':nth-child(' + idx + ')');
      cur = cur.parentElement;
    }
    const node = cur && cur.classList && cur.classList.contains('node') ? '.node[data-node="' + cssEsc(cur.dataset.node || '') + '"]' : 'body';
    return node + ' > ' + parts.join(' > ');
  }
  /* An icon with no registered component is scoped by the exact element that holds it (its tag + classes), never by the shared "icon" class. */
  function iconHolderSel(svg) {
    let cur = svg.parentElement, depth = 0;
    while (cur && depth < 4 && !ownClasses(cur).length) { cur = cur.parentElement; depth++; }
    return cur ? baseSel(cur) + ' ' + (cur === svg.parentElement ? '> ' : '') + 'svg' : 'svg';
  }
  function scopesFor(el) {
    const isSvg = el.tagName.toLowerCase() === 'svg';
    const co = compOf(el);
    let ev;
    if (co) {
      const vid = co.c.variants.length && ui.var !== 'all' ? co.variant : null;
      const sid = ui.st === 'auto' ? co.state : ui.st;
      ev = compSel(co.c, co.part, vid, sid);
    } else ev = isSvg ? iconHolderSel(el) : everywhereSel(el);
    const node = el.closest('.node');
    const screenSel = node ? '.node[data-node="' + cssEsc(node.dataset.node || '') + '"] ' + ev : ev;
    const list = [
      { id: 2, label: 'Only here', sel: pathSel(el) },
      { id: 1, label: 'Similar · this screen', sel: screenSel },
      { id: 0, label: 'Similar · all screens', sel: ev },
    ];
    if (!isSvg) {   // whole-screen and global scopes use a zero-specificity selector, so any narrower rule still wins over them
      list.push({ id: 3, label: 'This screen', sel: (node ? ':where(.node[data-node="' + cssEsc(node.dataset.node || '') + '"])' : ':where(.r4m-next)') + ' *' });
      list.push({ id: 4, label: 'Everywhere', sel: ':where(.r4m-next) *' });
    }
    list.forEach(s => { try { s.count = document.querySelectorAll(s.sel).length; } catch (e) { s.count = 0; } });
    list.comp = co;
    return list;
  }
  const scopeOf = (list, id) => list.find(x => x.id === id) || list.find(x => x.id === 2) || list[0];
  const curScope = () => scopeOf(scopesFor(SEL), ui.scope);
  const RANK = id => id === 3 ? -1 : id === 4 ? -2 : id;                    // broad to narrow: everywhere < screen < similar (all) < similar (screen) < here
  const cScope = () => ui.scope === 3 ? 1 : ui.scope === 4 ? 0 : ui.scope;  // texts and icons are per kind: "this screen" / "everywhere" mean the same text / icon there
  function ruleFor(sel, create) {
    let r = S.rules.find(x => x.sel === sel);
    if (!r && create) { r = { id: uid(), sel, rank: RANK(ui.scope), decl: {} }; S.rules.push(r); }
    return r;
  }
  function applyBinds() {
    const binds = S.binds.slice().sort((a, b) => a.rank - b.rank);
    for (const b of binds) {
      let els = []; try { els = $$(b.sel); } catch (e) { continue; }
      for (const el of els) {
        if (b.ts === 'none') { el.setAttribute('data-tf-ts', 'none'); el.removeAttribute('data-tf-b'); }
        else el.setAttribute('data-tf-b', b.ts);
      }
    }
  }
  function clearAttrs(attr, id) { $$('[' + attr + '="' + id + '"]').forEach(e => e.removeAttribute(attr)); }

  /* ───────────────────────── CSS emit ───────────────────────── */
  let styleEl;
  const radiiOverridden = () => P_RN.concat(C_KEYS, ['--c-control']).some(n => TOKMAP[n] && tokVal(TOKMAP[n]) !== TOKMAP[n].def);
  /* The board: the plane the screens lie on (grey with a dot grid). Not a design token of the screens, so it is its own setting. */
  const BOARD_DEF = '#eceef2';
  const boardCSS = () => {
    const c = TH().bd; if (!c) return '';
    const dot = lum(c) > .5 ? 'rgba(30,43,72,.09)' : 'rgba(255,255,255,.10)';
    let o = 'html .board.board{background-color:' + c + ' !important;background-image:radial-gradient(circle,' + dot + ' 1.25px,rgba(0,0,0,0) 1.75px) !important}\n';
    if (lum(c) <= .5) {   // dark board: the titles and labels that hang on it (not inside a screen) turn light
      const ink = '#f1f4f9', soft = mix(ink, c, .32), faint = mix(ink, c, .5);
      o += 'html .board .flowhead__name.flowhead__name,html .board .kithead__name.kithead__name{color:' + ink + ' !important}\n' +
        'html .board .node__name.node__name,html .board .kithead__over.kithead__over,html .board .flowhead__over.flowhead__over{color:' + soft + ' !important}\n' +
        'html .board .flowhead__count.flowhead__count{color:' + faint + ' !important}\n';
    }
    return o;
  };
  function setBoard(hex) { TH().bd = hex ? hex.toLowerCase() : null; commit(true); }
  function emitCSS() {
    let out = '';
    const tdecl = TOK.filter(t => (S.tokens[t.name] && S.tokens[t.name].value != null) || t.custom).map(t => t.name + ':' + tokVal(t) + ' !important').join(';');
    if (tdecl) out += STRONG + ',' + STRONG + ' *{' + tdecl + '}\n';
    for (const s of S.styles) {
      if (s.custom) continue;
      out += ':where([data-tf-ts="' + s.id + '"]){' + Object.keys(TS_PROPS).map(k => TS_PROPS[k] + ':' + s.value[k] + ' !important').join(';') + '}\n';
    }
    for (const s of S.styles) out += ':where([data-tf-b="' + s.id + '"]){' + Object.keys(TS_PROPS).map(k => TS_PROPS[k] + ':' + s.value[k] + ' !important').join(';') + '}\n';
    const A = { fg: ['color', 'fg'], bg: ['background-color', 'bg'], bd: ['border-color', 'bd'], sh: ['box-shadow', 'sh'] };
    Object.keys(A).forEach(k => CUSE[k].forEach(n => { out += '[data-tf-' + A[k][1] + '="' + n + '"]{' + A[k][0] + ':var(' + n + ') !important}\n'; }));
    RCOMBO.forEach(v => { out += '[data-tf-r="' + v + '"]{border-radius:' + v.split(' ').map(k => /^\d/.test(k) ? (k === '0' ? '0' : k.split(':')[1] + 'px') : 'var(--r-' + k + ')').join(' ') + ' !important}\n'; });
    out += pinCSS();
    applyUI();
    out += boardCSS();
    const bare = UIS().iconBox === false;   // bare icons: 24px everywhere, so hand-set icon sizes (Inspect rules on an svg) do not apply, except clear buttons, map controls and header facts
    const KEEP_SZ = /clear|map__adjust|bar__fact/;
    S.rules.slice().sort((a, b) => a.rank - b.rank).forEach(r => {
      const skipSz = bare && /svg/.test(r.sel) && !KEEP_SZ.test(r.sel);
      const d = Object.keys(r.decl).filter(p => !(skipSz && (p === 'width' || p === 'height'))).map(p => p + ':' + r.decl[p] + ' !important').join(';');
      if (d) out += r.sel + '{' + d + '}\n';
    });
    styleEl.textContent = out;
  }
  const cssForExport = () => '/* Typeface export */\n' + styleEl.textContent
    .replace(/:where\(\[data-tf-(ts|b)="([^"]+)"\]\)/g, (m, t, id) => { const s = byId(id); return '[data-tf-' + t + '="' + (s ? s.name : id) + '"]'; });

  /* ───────────────────────── token-aware lookups ───────────────────────── */
  const INH = new Set(['color', 'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-transform']);
  function propsFor(p) {
    let m;
    if ((m = /^(padding|margin)-/.exec(p))) return [p, m[1]];
    if (/^border-.*-radius$/.test(p)) return [p, 'border-radius'];
    if (/^border-(top|right|bottom|left)-color$/.test(p)) return [p, 'border-color', 'border'];
    if (p === 'row-gap' || p === 'column-gap') return [p, 'gap'];
    if (p === 'background-color') return [p, 'background'];
    return [p];
  }
  function declaredText(el, props, inherit) {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const found = [];
      for (const p of props) { const v = e.style.getPropertyValue(p); if (v) found.push(v); }
      for (const r of matchRules(e)) for (const p of props) { const v = r.style.getPropertyValue(p); if (v) found.push(v); }
      for (const r of S.rules) { try { if (e.matches(r.sel)) for (const p of props) if (r.decl[p]) found.push(r.decl[p]); } catch (x) { /* */ } }
      if (found.length || !inherit) return found.join(' ');
    }
    return '';
  }
  const _normTok = new Map();
  const normTok = t => { const k = t.name + '=' + tokVal(t); if (!_normTok.has(k)) _normTok.set(k, normFor(t.kind, tokVal(t))); return _normTok.get(k); };
  function boundToken(el, prop, kind, computed) {
    const at = prop === 'color' ? 'fg' : prop === 'background-color' ? 'bg' : /^border-.*-color$/.test(prop) ? 'bd' : prop === 'box-shadow' ? 'sh' : null;
    if (at && TOKMAP[el.getAttribute('data-tf-' + at)]) return TOKMAP[el.getAttribute('data-tf-' + at)];
    const m = /^border-(top-left|top-right|bottom-right|bottom-left)-radius$/.exec(prop);
    if (m && el.getAttribute('data-tf-r')) { const v = el.getAttribute('data-tf-r').split(' ')[['top-left', 'top-right', 'bottom-right', 'bottom-left'].indexOf(m[1])]; if (TOKMAP['--r-' + v]) return TOKMAP['--r-' + v]; }
    const txt = declaredText(el, propsFor(prop), INH.has(prop));
    const names = Array.from(txt.matchAll(/var\(\s*(--[\w-]+)/g)).map(m => m[1]);
    for (const n of names) { const t = TOKMAP[n]; if (t && t.kind === kind && normTok(t) === computed) return t; }
    return null;
  }
  const tokensByValue = (kind, normed) => normed ? TOK.filter(t => t.kind === kind && !isHidden(t) && normTok(t) === normed) : [];

  /* ───────────────────────── mutations from the inspector ───────────────────────── */
  function commit(noRender) { _normTok.clear(); _ctab = null; emitCSS(); save(); if (!noRender) scheduleRender(); }
  function setProp(prop, val) {
    const sc = curScope(); const r = ruleFor(sc.sel, true);
    if (prop === 'border-radius') ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'].forEach(k => delete r.decl[k]);
    if (/^border-.*-radius$/.test(prop)) delete r.decl['border-radius'];
    if (prop === 'border-width' && getComputedStyle(SEL).borderTopStyle === 'none') r.decl['border-style'] = 'solid';
    if (prop === 'gap') { delete r.decl['row-gap']; delete r.decl['column-gap']; }
    r.decl[prop] = val; r.rank = RANK(ui.scope);
    commit();
  }
  function clearProp(prop) {
    const sc = curScope(); const r = ruleFor(sc.sel); if (!r) return;
    delete r.decl[prop];
    if (!Object.keys(r.decl).length) S.rules = S.rules.filter(x => x !== r);
    commit();
  }
  function bindStyle(id) {
    const sc = curScope();
    S.binds = S.binds.filter(b => b.sel !== sc.sel);
    S.binds.push({ sel: sc.sel, ts: id, rank: RANK(ui.scope) });
    const r = ruleFor(sc.sel);
    if (r) { Object.keys(TS_PROPS).forEach(k => delete r.decl[TS_PROPS[k]]); if (!Object.keys(r.decl).length) S.rules = S.rules.filter(x => x !== r); }
    applyBinds(); commit();
  }
  function detachStyle() {
    const sc = curScope(); const cs = getComputedStyle(SEL);
    S.binds = S.binds.filter(b => b.sel !== sc.sel);
    S.binds.push({ sel: sc.sel, ts: 'none', rank: RANK(ui.scope) });
    const r = ruleFor(sc.sel, true);
    Object.keys(TS_PROPS).forEach(k => { r.decl[TS_PROPS[k]] = cs.getPropertyValue(TS_PROPS[k]); });
    r.rank = RANK(ui.scope);
    applyBinds(); commit();
  }
  function createStyleFromEl() {
    const t = tupleOf(SEL), id = uid();
    S.styles.push({ id, name: 'Custom/New style', key: null, custom: true, orig: t, value: Object.assign({}, t) });
    bindStyle(id);
    ui.tab = 'styles'; ui.cat = 'type'; ui.openId = id; ui.focusName = true; ui.q = ''; commit();
  }
  function linkOf(el) {
    const b = el.getAttribute('data-tf-b'), t = el.getAttribute('data-tf-ts');
    const id = b || (t && t !== 'none' ? t : null);
    return { style: id ? byId(id) : null, detached: t === 'none' && !b, bound: !!b };
  }

  /* ───────────────────────── UI shell ───────────────────────── */
  const ICON = {
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    cursor: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3l14 7-6 2-2 6z"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    unlink: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.8 13.2l1.7-1.7a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M5.2 10.8l-1.7 1.7a5 5 0 0 0 7 7l1.7-1.7"/><path d="M8 2v3M2 8h3M16 22v-3M22 16h-3"/></svg>',
    reset: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    diamond: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2l10 10-10 10L2 12z"/></svg>',
  };
  let root, panel, bodyEl, gear, ovHover, ovSel, ovPad, ovMar, tagEl, menuEl;

  function build() {
    const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = BASE + 'typeface.css'; document.head.appendChild(link);
    styleEl = document.createElement('style'); styleEl.id = 'tf-style'; document.head.appendChild(styleEl);
    root = document.createElement('div'); root.id = 'tf-root';
    root.innerHTML =
      '<button class="tf-gear" aria-pressed="false" aria-label="Settings" title="Settings — styles &amp; inspector">' + ICON.gear + '</button>' +
      '<div class="tf-panel" role="dialog" aria-label="Typeface">' +
        '<div class="tf-head">' +
          '<button class="tf-tab" data-act="tab" data-v="presets">Presets</button>' +
          '<button class="tf-tab" data-act="tab" data-v="inspect">Inspect</button>' +
          '<button class="tf-tab" data-act="tab" data-v="styles">Styles</button>' +
          '<button class="tf-tab" data-act="tab" data-v="components">Components</button>' +
          '<button class="tf-tab" data-act="tab" data-v="tablet">Tablet</button>' +
          '<span class="tf-grow"></span>' +
          '<button class="tf-pick" data-act="pick" title="Pick elements on the canvas (Esc to deselect)">' + ICON.cursor + '<span>Pick</span></button>' +
        '</div>' +
        '<div class="tf-body"></div>' +
        '<div class="tf-foot"><button class="tf-btn" data-act="export">Export CSS / JSON</button><span class="tf-grow" style="flex:1"></span><button class="tf-btn is-danger" data-act="reset-all">Reset all</button></div>' +
      '</div>' +
      '<div class="tf-ov tf-ov--mar"></div><div class="tf-ov tf-ov--pad"></div><div class="tf-ov tf-ov--hover"></div><div class="tf-ov tf-ov--sel"></div><div class="tf-tag"></div>';
    document.body.appendChild(root);
    kitBtn = $('.tf-kit', root); gear = $('.tf-gear', root); panel = $('.tf-panel', root); bodyEl = $('.tf-body', root);
    ovMar = $('.tf-ov--mar', root); ovPad = $('.tf-ov--pad', root); ovHover = $('.tf-ov--hover', root); ovSel = $('.tf-ov--sel', root); tagEl = $('.tf-tag', root);
    ['keydown', 'keyup', 'wheel', 'pointerdown', 'mousedown', 'click', 'dblclick', 'contextmenu'].forEach(ev => root.addEventListener(ev, e => {
      if (ev === 'keydown' && e.key === 'Escape') return;
      e.stopPropagation();
    }));
    gear.addEventListener('click', () => setOpen(!ui.open));
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKey);
    mkProbe();
  }
  function setOpen(v) {
    ui.open = v;
    panel.classList.toggle('is-open', v); gear.setAttribute('aria-pressed', v);
    document.body.classList.toggle('tf-picking', v && ui.picking);
    if (v) { placeUI(); render(); } else { hideOverlays(); closeMenu(); }
  }
  /* keep clear of the prototype's own inspector, which docks to the right */
  function placeUI() {
    const insp = $('.inspector:not(.inspector--window)');
    const off = insp ? insp.offsetWidth : 0;
    gear.style.right = (12 + off) + 'px'; panel.style.right = (12 + off) + 'px'; if (kitBtn) kitBtn.style.right = (12 + off + 44) + 'px';
  }
  let rT = 0;
  function scheduleRender() { if (rT) return; rT = requestAnimationFrame(() => { rT = 0; render(); }); }
  function render() {
    if (!ui.open) return;
    $$('.tf-tab', root).forEach(t => t.classList.toggle('is-on', t.dataset.v === ui.tab));
    $('.tf-pick', root).classList.toggle('is-on', ui.picking);
        document.body.classList.toggle('tf-picking', ui.picking);
    const top = bodyEl.scrollTop;
    MR = new WeakMap(); _normTok.clear();
    bodyEl.innerHTML = ui.tab === 'styles' ? renderStyles() : ui.tab === 'presets' ? renderPresets() : ui.tab === 'tablet' ? renderTablet() : ui.tab === 'components' ? renderComponents() : renderInspect();
    if (ui.tab === 'components') fillPreviews();
    bodyEl.scrollTop = top;
    if (ui.focusName) { ui.focusName = false; const n = $('[data-f="name"]', bodyEl); if (n) { n.focus(); n.select(); } }
    drawSel();
  }

  /* ───────────────────────── small view helpers ───────────────────────── */
  const swatch = (c, extra) => '<span class="tf-sw' + (extra || '') + '" style="--c:' + esc(c) + '"></span>';
  const px = v => (v == null ? '' : String(v));
  const tsSpec = v => parseFloat(v.size) + (v.lh && v.lh !== 'normal' ? '/' + parseFloat(v.lh) : '') + ' · ' + (WEIGHTS[v.weight] || v.weight);
  const tsFontStyle = v => 'font-family:' + esc(v.family) + ';font-weight:' + esc(v.weight);
  const usesStyle = id => document.querySelectorAll('[data-tf-ts="' + id + '"],[data-tf-b="' + id + '"]').length;


  /* ───────────────────────── Components tab ───────────────────────── */
  let PV = [];
  const compEls = (c, vid, sid) => { try { return $$(compSel(c, 'self', vid, sid)).filter(e => !e.closest('#tf-root')); } catch (x) { return []; } };
  function renderComponents() {
    PV = [];
    let h = '<div class="tf-sec"><div class="tf-hint">Every control is one component with its own variants and states. Press a state to select that control on the board: edits then change only that variant in that state.</div></div>';
    const groups = {}; COMPONENTS.forEach(c => (groups[c.group] = groups[c.group] || []).push(c));
    Object.keys(groups).forEach(g => {
      let gh = '';
      groups[g].forEach(c => {
        const all = compEls(c, null, 'all'); if (!all.length) return;
        const vs = c.variants.length ? c.variants.map(v => [v[0], v[1]]) : [[null, 'Default']];
        gh += '<div class="tf-cmp"><div class="tf-cmp__h"><b>' + esc(c.name) + '</b><span class="tf-cnt">' + all.length + '</span></div>';
        vs.forEach(v => {
          const base = compEls(c, v[0], 'default'); const sample = base[0] || compEls(c, v[0], 'all')[0]; if (!sample) return;
          const chips = statesOf(c).map(st => {
            const dyn = isDyn(c, st[0]);
            const n = dyn ? base.length : compEls(c, v[0], st[0]).length;
            if (!n) return '';
            return '<button class="tf-state" data-act="comp-go" data-c="' + c.id + '" data-v="' + (v[0] || '') + '" data-s="' + esc(st[0]) + '">' + esc(st[1]) + (dyn ? '' : '<em>' + n + '</em>') + '</button>';
          }).join('');
          PV.push(sample);
          gh += '<div class="tf-cmp__v">' + (c.variants.length ? '<div class="tf-cmp__vn">' + esc(v[1]) + '</div>' : '') + '<div class="tf-prev" data-pv="' + (PV.length - 1) + '"></div><div class="tf-states">' + chips + '</div></div>';
        });
        gh += '</div>';
      });
      if (gh) h += '<div class="tf-grp"><span class="tf-grow">' + esc(g) + '</span></div>' + gh;
    });
    return h;
  }
  function fillPreviews() {
    $$('.tf-prev', bodyEl).forEach(box => {
      const el = PV[+box.dataset.pv]; if (!el || !el.isConnected) return;
      try {
        const host = el.closest('.r4m-next'); if (!host) return;
        if (el.offsetHeight > 140 || el.offsetWidth > 520 || el.querySelectorAll('*').length > 60) { box.classList.add('is-big'); box.textContent = Math.round(el.offsetWidth) + ' × ' + Math.round(el.offsetHeight); return; }   // whole-screen areas are not previewed
        const w = host.cloneNode(false); w.removeAttribute('id');
        w.style.cssText = 'position:static;display:block;width:auto;height:auto;min-height:0;max-width:260px;background:transparent;padding:0;margin:0;overflow:visible;transform:none;pointer-events:none';
        const cl = el.cloneNode(true); cl.removeAttribute('id');
        w.appendChild(cl); box.appendChild(w);
        const p = el.parentElement && getComputedStyle(el.parentElement).backgroundColor; box.style.background = isTransparent(p) ? '#f2f5fc' : p;
      } catch (e) { /* no preview */ }
    });
  }
  function compGo(cid, vid, sid) {
    const c = COMPONENTS.find(x => x.id === cid); if (!c) return;
    const find = isDyn(c, sid) ? 'default' : sid;
    const els = compEls(c, vid || null, find).concat(compEls(c, vid || null, 'all'));
    const el = els.find(e => e.offsetParent !== null) || els[0]; if (!el) return;
    select(el); ui.scope = 0; ui.var = 'this'; ui.st = sid; render();
    try { el.scrollIntoView({ block: 'center', inline: 'center' }); } catch (e) { /* the board pans by transform */ }
  }

  /* ───────────────────────── Space between neighbours ─────────────────────────
     A row of icon / text / divider / button shares ONE gap value, but each neighbour pair needs its own distance.
     Every pair gets its own field: it is the visible distance, and a change is written as a margin on the first item of the pair
     (scope applies as usual: only here, similar, …), so no other pair moves. */
  let PAIRS = [];
  function flowKids(el) {
    return Array.from(el.children).filter(k => {
      if (/^(SCRIPT|STYLE)$/.test(k.tagName) || k.classList.contains('seg__thumb')) return false;
      const c = getComputedStyle(k); return c.display !== 'none' && c.position !== 'absolute' && c.position !== 'fixed';
    });
  }
  function kidLabel(k) {
    const tag = k.tagName.toLowerCase();
    if (tag === 'svg') return 'Icon';
    if (tag === 'input' || tag === 'textarea') return 'Text';
    if (tag === 'select') return 'Select';
    const co = compOf(k); if (co && co.part === 'self') return co.c.name.replace(/ \(.*\)$/, '');
    const c = getComputedStyle(k);
    if (!(k.textContent || '').trim() && !k.querySelector('svg') && (parseFloat(c.width) <= 2 || parseFloat(c.height) <= 2)) return 'Divider';
    const r = roleOf(k); if (r && r !== tag) return r;
    const cn = (ownClasses(k)[0] || tag).replace(/__|--|[_-]/g, ' '); return cn.charAt(0).toUpperCase() + cn.slice(1);
  }
  function pairDist(a, b, k, axis) {
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const first = axis === 'x' ? (ra.left <= rb.left ? [ra, rb] : [rb, ra]) : (ra.top <= rb.top ? [ra, rb] : [rb, ra]);
    return (axis === 'x' ? first[1].left - first[0].right : first[1].top - first[0].bottom) / k;
  }
  /* The margin of `a` that faces `b`. */
  function pairSide(a, b, axis) {
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    return axis === 'x' ? (ra.left <= rb.left ? 'margin-right' : 'margin-left') : (ra.top <= rb.top ? 'margin-bottom' : 'margin-top');
  }
  function renderPairs(el, cs) {
    PAIRS = [];
    if (!/flex|grid/.test(cs.display) || el.tagName.toLowerCase() === 'svg') return '';
    const axis = /column/.test(cs.flexDirection) ? 'y' : 'x';
    const kids = flowKids(el); if (kids.length < 2 || kids.length > 14) return '';
    const k = sc(el);
    let rows = '';
    for (let i = 0; i < kids.length - 1; i++) {
      const a = kids[i], b = kids[i + 1], d = pairDist(a, b, k, axis), side = pairSide(a, b, axis);
      PAIRS.push({ a, b, axis, side });
      const sel = scopesFor(a); const target = scopeOf(sel, ui.scope > 2 ? 2 : ui.scope).sel; const rule = ruleFor(target);
      const over = !!(rule && rule.decl[side] != null);
      rows += '<div class="tf-row tf-pair' + (over ? ' is-over' : '') + '" style="grid-template-columns:minmax(0,1fr) 76px auto"><label title="' + esc(kidLabel(a) + ' → ' + kidLabel(b)) + '">' + esc(kidLabel(a)) + '<i> ↔ </i>' + esc(kidLabel(b)) + '</label>' +
        '<div class="tf-fld"><input class="tf-in tf-mono" data-pair="' + i + '" data-step value="' + (Math.round(d * 10) / 10) + 'px"></div>' +
        '<div class="tf-act">' + (over ? '<button class="tf-ic" data-act="pair-reset" data-i="' + i + '" title="Back to the original spacing">' + ICON.reset + '</button>' : '') + '<button class="tf-ic" data-act="pair-select" data-i="' + i + '" title="Select the first item">' + ICON.cursor + '</button></div></div>';
    }
    return '<div class="tf-sec"><h4>Space between items</h4><div class="tf-hint" style="margin-bottom:6px">Each pair has its own distance. Changing one moves only that pair (' + (ui.scope > 2 ? scopeOf(scopesFor(el), 2).label : scopeOf(scopesFor(el), ui.scope).label).toLowerCase() + ').</div>' + rows + '</div>';
  }
  function pairTarget(a) {
    const keep = [ui.var, ui.st]; ui.var = 'this'; ui.st = 'auto';
    try { return scopeOf(scopesFor(a), ui.scope > 2 ? 2 : ui.scope).sel; } finally { ui.var = keep[0]; ui.st = keep[1]; }
  }
  function setPair(i, val) {
    const pr = PAIRS[i]; if (!pr || !pr.a.isConnected) return;
    const D = parseFloat(val); if (isNaN(D)) return;
    const k = sc(SEL), cur = pairDist(pr.a, pr.b, k, pr.axis), m = parseFloat(getComputedStyle(pr.a).getPropertyValue(pr.side)) || 0;
    const r = ruleFor(pairTarget(pr.a), true); r.decl[pr.side] = (Math.round((m + (D - cur)) * 10) / 10) + 'px'; r.rank = RANK(ui.scope > 2 ? 2 : ui.scope);
    commit();
  }
  function resetPair(i) {
    const pr = PAIRS[i]; if (!pr) return;
    const r = ruleFor(pairTarget(pr.a)); if (!r) return;
    delete r.decl[pr.side]; if (!Object.keys(r.decl).length) S.rules = S.rules.filter(x => x !== r);
    commit();
  }
  /* ───────────────────────── TABLET tab ─────────────────────────
   * One button. The mode itself lives in tablet/tablet.js (window.__tablet). */
  function tabletOn() { return !!(window.__tablet && window.__tablet.config && window.__tablet.config.mode === 'tablet'); }
  function renderTablet() {
    const on = tabletOn(), ready = !!(window.__tablet && window.__tablet.set);
    return '<div class="tf-sec"><button class="tf-btn tf-save" data-act="tablet-toggle"' + (ready ? '' : ' disabled') + ' style="width:100%;height:36px">' +
      (on ? 'Back to phone mode' : 'Enable tablet mode') + '</button>' +
      '<p class="tf-hint" style="margin:10px 0 0;line-height:16px">' +
      (on ? 'Every screen is shown as a tablet in landscape, with the map beside the panel.' : 'Shows every screen as a tablet in landscape: the phone screen becomes a panel, the map fills the rest.') +
      '</p></div>';
  }

  /* ───────────────────────── STYLES tab ───────────────────────── */
  function renderStyles() {
    let h = '<div class="tf-cats">' + KINDS.map(k => '<button class="tf-cat' + (ui.cat === k[0] ? ' is-on' : '') + '" data-act="cat" data-v="' + k[0] + '">' + k[1] + '</button>').join('') + '</div>' +
      '<div class="tf-search"><input class="tf-in" data-act="q" placeholder="Search styles" value="' + esc(ui.q) + '"></div>';
    h += ui.cat === 'type' ? renderTypeList() : renderTokenList(ui.cat);
    return h;
  }
  function tokenPreview(t) {
    const v = tokVal(t);
    if (t.kind === 'color') return swatch(v, ' tf-sw--lg');
    if (t.kind === 'shadow') return '<span class="tf-shprev" style="box-shadow:' + esc(v) + '"></span>';
    if (t.kind === 'radius') return '<span class="tf-rprev" style="border-top-left-radius:' + esc(v) + '"></span>';
    return '<span class="tf-sprev" style="width:' + Math.min(48, Math.max(2, parseFloat(v) || 2)) + 'px"></span>';
  }
  function renderTokenList(kind) {
    const q = ui.q.toLowerCase();
    const list = TOK.filter(t => t.kind === kind && !isHidden(t) && (!q || (tokLabel(t) + t.name + tokVal(t)).toLowerCase().indexOf(q) > -1));
    const groups = {}; list.forEach(t => (groups[t.group] = groups[t.group] || []).push(t));
    const order = Object.keys(groups).sort((a, b) => GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b));
    let h = '<div class="tf-list">';
    if (!order.length) h += '<div class="tf-empty">Nothing here.</div>';
    for (const g of order) {
      h += '<div class="tf-grp"><span class="tf-grow">' + esc(g) + '</span><button class="tf-ic" data-act="add-token" data-v="' + kind + '" data-g="' + esc(g) + '" title="New ' + kind + ' token">' + ICON.plus + '</button></div>';
      for (const t of groups[g]) {
        const open = ui.openId === t.name, over = S.tokens[t.name] && S.tokens[t.name].value != null;
        h += '<button class="tf-item' + (open ? ' is-open' : '') + '" data-act="open" data-v="' + esc(t.name) + '">' + tokenPreview(t) +
          '<span class="tf-grow"><span class="tf-nm">' + esc(tokLabel(t)) + (over ? ' <span style="color:var(--tf-acc)">●</span>' : '') + '</span><span class="tf-sub tf-mono">' + esc(tokVal(t)) + '</span></span>' +
          '<span class="tf-cnt">' + (t.custom ? 'custom' : usesOf(t.name) + ' uses') + '</span></button>';
        if (open) h += tokenEditor(t);
      }
    }
    const hid = TOK.filter(t => t.kind === kind && isHidden(t));
    if (hid.length) h += '<div class="tf-sec" style="border:0"><span class="tf-hint">' + hid.length + ' hidden · </span><button class="tf-pill" style="display:inline-flex;width:auto;height:20px" data-act="restore" data-v="' + kind + '">Restore</button></div>';
    return h + '</div>';
  }
  function tokenEditor(t) {
    const v = tokVal(t), over = S.tokens[t.name] && S.tokens[t.name].value != null;
    let valIn;
    if (t.kind === 'color') {
      const hex = rgbToHex(normColor(v)) || '#000000';
      valIn = '<div class="tf-fld"><span class="tf-sw tf-sw--lg" style="--c:' + esc(v) + '"><input type="color" data-f="color" data-n="' + esc(t.name) + '" value="' + hex + '"></span><input class="tf-in tf-mono" data-f="tok" data-n="' + esc(t.name) + '" data-live value="' + esc(v) + '"></div>';
    } else valIn = '<input class="tf-in tf-mono" data-f="tok" data-n="' + esc(t.name) + '" data-live data-step value="' + esc(v) + '">';
    return '<div class="tf-edit">' +
      '<div class="tf-row"><label>Name</label><input class="tf-in" data-f="label" data-n="' + esc(t.name) + '" value="' + esc(tokLabel(t)) + '"></div>' +
      '<div class="tf-row"><label>Value</label>' + valIn + '</div>' +
      '<div class="tf-row"><label>Variable</label><span class="tf-mono tf-mut">' + esc(t.name) + '</span></div>' +
      '<div class="tf-btns">' + (over ? '<button class="tf-btn" data-act="reset-token" data-v="' + esc(t.name) + '">' + ICON.reset + 'Reset</button>' : '') +
      '<button class="tf-btn is-danger" data-act="del-token" data-v="' + esc(t.name) + '">' + ICON.trash + (t.custom ? 'Delete' : 'Hide') + '</button></div>' +
      (t.custom ? '' : '<div class="tf-hint" style="margin-top:2px">' + usesOf(t.name) + ' rules in the app use this variable. “Hide” removes it from lists; the app keeps the value.</div>') +
      '</div>';
  }
  function renderTypeList() {
    const q = ui.q.toLowerCase();
    const list = S.styles.filter(s => !q || s.name.toLowerCase().indexOf(q) > -1);
    const groups = {};
    list.forEach(s => { const g = s.name.indexOf('/') > -1 ? s.name.split('/')[0] : 'Other'; (groups[g] = groups[g] || []).push(s); });
    const order = ['Display', 'Title L', 'Title M', 'Headline', 'Body', 'Caption', 'Label', 'Overline', 'System'];
    const names = Object.keys(groups).sort((a, b) => { const x = order.indexOf(a), y = order.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a.localeCompare(b); });
    let h = '<div class="tf-list"><div class="tf-grp"><span class="tf-grow">Text styles · ' + S.styles.length + '</span><button class="tf-ic" data-act="add-style" title="New text style">' + ICON.plus + '</button></div>';
    if (!names.length) h += '<div class="tf-empty"><b>No text styles yet</b>They appear as screens render. Open a screen on the board.</div>';
    for (const g of names) {
      h += '<div class="tf-grp" style="padding-top:8px">' + esc(g) + '</div>';
      groups[g].sort((a, b) => parseFloat(b.value.size) - parseFloat(a.value.size) || b.value.weight - a.value.weight);
      for (const s of groups[g]) {
        const open = ui.openId === s.id, dirty = s.orig && Object.keys(TS_PROPS).some(k => s.value[k] !== s.orig[k]);
        h += '<button class="tf-item' + (open ? ' is-open' : '') + '" data-act="open" data-v="' + s.id + '"><span class="tf-aa" style="' + tsFontStyle(s.value) + ';font-size:' + Math.min(22, parseFloat(s.value.size)) + 'px">Aa</span>' +
          '<span class="tf-grow"><span class="tf-nm">' + esc(s.name.replace(/^[^/]*\//, '')) + (dirty ? ' <span style="color:var(--tf-acc)">●</span>' : '') + '</span><span class="tf-sub">' + esc(firstFamily(s.value.family)) + ' · ' + tsSpec(s.value) + '</span></span>' +
          '<span class="tf-cnt">' + usesStyle(s.id) + ' el</span></button>';
        if (open) h += styleEditor(s, dirty);
      }
    }
    return h + '</div>';
  }
  function styleEditor(s, dirty) {
    const v = s.value;
    const wOpts = Object.keys(WEIGHTS).map(w => '<option value="' + w + '"' + (String(v.weight) === w ? ' selected' : '') + '>' + w + ' · ' + WEIGHTS[w] + '</option>').join('');
    const ttOpts = ['none', 'uppercase', 'lowercase', 'capitalize'].map(t => '<option' + (v.tt === t ? ' selected' : '') + '>' + t + '</option>').join('');
    const fams = Array.from(new Set(S.styles.map(x => x.value.family).concat(['"Open Sans", -apple-system, system-ui, sans-serif', '"Nunito Variable", system-ui, sans-serif', '-apple-system, system-ui, sans-serif'])));
    const F = (k, extra) => 'data-f="ts" data-id="' + s.id + '" data-k="' + k + '" data-live ' + (extra || '');
    return '<div class="tf-edit">' +
      '<div class="tf-row"><label>Name</label><input class="tf-in" data-f="name" data-id="' + s.id + '" value="' + esc(s.name) + '" placeholder="Group/Name"></div>' +
      '<div class="tf-row"><label>Font</label><input class="tf-in" list="tf-fams" ' + F('family') + ' value="' + esc(v.family) + '"><datalist id="tf-fams">' + fams.map(f => '<option value="' + esc(f) + '">').join('') + '</datalist></div>' +
      '<div class="tf-row"><label>Weight</label><select class="tf-in" ' + F('weight') + '>' + wOpts + '</select></div>' +
      '<div class="tf-row"><label>Size</label><input class="tf-in" ' + F('size', 'data-step') + ' value="' + esc(v.size) + '"></div>' +
      '<div class="tf-row"><label>Line height</label><input class="tf-in" ' + F('lh', 'data-step') + ' value="' + esc(v.lh) + '"></div>' +
      '<div class="tf-row"><label>Letter spacing</label><input class="tf-in" ' + F('ls', 'data-step') + ' value="' + esc(v.ls) + '"></div>' +
      '<div class="tf-row"><label>Case</label><select class="tf-in" ' + F('tt') + '>' + ttOpts + '</select></div>' +
      '<div class="tf-row"><label>Used by</label><span class="tf-mut">' + usesStyle(s.id) + ' elements</span></div>' +
      '<div class="tf-btns">' + (dirty ? '<button class="tf-btn" data-act="reset-style" data-v="' + s.id + '">' + ICON.reset + 'Reset</button>' : '') +
      '<button class="tf-btn" data-act="dup-style" data-v="' + s.id + '">Duplicate</button>' +
      '<button class="tf-btn is-danger" data-act="del-style" data-v="' + s.id + '">' + ICON.trash + 'Delete</button></div></div>';
  }

  /* ───────────────────────── INSPECT tab ───────────────────────── */
  const ROLE = [[/(^|[_-])btn|button/, 'Button'], [/tablist|(^|\s)seg($|\s)|seg(?!__)\b/, 'Tabs'], [/seg__item|(^|[_-])tab($|[_-])/, 'Tab'], [/title|head__name|name/, 'Title'], [/(^|[_-])list/, 'List'], [/(^|[_-])row/, 'Row'], [/card/, 'Card'], [/sheet/, 'Sheet'], [/icon/, 'Icon'], [/input|field|search/, 'Field'], [/chip|pill|badge/, 'Chip'], [/banner|toast/, 'Banner'], [/header|head($|[_-])|bar/, 'Header']];
  function roleOf(el) {
    const cl = el.getAttribute('role') === 'tablist' ? 'tablist' : Array.from(el.classList).join(' ');
    for (const [re, n] of ROLE) if (re.test(cl)) return n;
    return el.tagName.toLowerCase();
  }
  const shortName = el => { const c = ownClasses(el)[0]; return c ? '.' + c : el.tagName.toLowerCase(); };
  const pxv = v => parseFloat(v) || 0;


  /* The component line: what this element is, and which variant / state a "Similar" edit will touch. */
  function compBar(sc) {
    const co = sc.comp; if (!co) return '<div class="tf-hint" style="margin-top:4px">Not a registered component: “similar” means the same element class.</div>';
    const c = co.c, cur = ui.st === 'auto' ? co.state : ui.st;
    let h = '<div class="tf-comp"><div class="tf-comp__t"><b>' + esc(c.name) + '</b>' + (co.part === 'icon' ? ' · icon' : '') + (co.variant ? ' · ' + esc((c.variants.find(x => x[0] === co.variant) || [0, co.variant])[1]) : '') + ' · ' + esc(stateLabel(c, co.state)) + '</div>';
    if (ui.scope === 0 || ui.scope === 1) {
      if (c.variants.length) h += '<div class="tf-comp__r"><span>Variant</span><div class="tf-seg" style="grid-template-columns:1fr 1fr"><button class="' + (ui.var !== 'all' ? 'is-on' : '') + '" data-act="comp-var" data-v="this">This variant</button><button class="' + (ui.var === 'all' ? 'is-on' : '') + '" data-act="comp-var" data-v="all">All variants</button></div></div>';
      h += '<div class="tf-comp__r"><span>State</span><select class="tf-in" data-f="comp-state">' + statesOf(c).concat([['all', 'All states']]).map(x => '<option value="' + esc(x[0]) + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select></div>';
    }
    return h + '</div>';
  }
  function renderInspect() {
    if (SEL && !SEL.isConnected) SEL = null;
    if (!SEL) return '<div class="tf-empty"><b>Click any element</b>Button, title, tab bar, list, header — on any screen of the board. You will see its fonts, colours, spacing and radius, and can swap or detach styles.<br><br><button class="tf-btn is-acc" data-act="pick">' + ICON.cursor + 'Pick an element</button></div>';
    const el = SEL, cs = getComputedStyle(el), r = el.getBoundingClientRect();
    const sc = scopesFor(el);
    if (!sc.some(x => x.id === ui.scope)) ui.scope = 2;   // icons have no whole-screen / global scope
    const rule = ruleFor(scopeOf(sc, ui.scope).sel);
    const over = p => !!(rule && rule.decl[p] != null);
    const chain = []; for (let e = el; e && e.nodeType === 1 && !e.classList.contains('phone__screen') && e.tagName !== 'BODY'; e = e.parentElement) { chain.unshift(e); if (chain.length > 8) break; }
    const sw = el.offsetWidth || r.width, sh = el.offsetHeight || r.height;

    let h = '<div class="tf-el"><div class="tf-el__name">' + esc(roleOf(el)) + '<small>' + Math.round(sw) + ' × ' + Math.round(sh) + '</small></div>' +
      '<div class="tf-el__sel tf-mono">' + esc(sc[0].sel.length > 80 ? sc[0].sel.slice(-80) : sc[0].sel) + '</div>' +
      '<div class="tf-crumbs">' + chain.slice(-5).map((e, i, a) => (i ? '<i>›</i>' : (chain.length > 5 ? '<i>…</i>' : '')) + '<button class="tf-crumb' + (e === el ? ' is-cur' : '') + '" data-act="crumb" data-i="' + chain.indexOf(e) + '" title="Select this level">' + esc(shortName(e)) + '</button>').join('') + '</div>' +
      '<div class="tf-scope">' + sc.map(s => '<button class="' + (ui.scope === s.id ? 'is-on' : '') + '" data-act="scope" data-v="' + s.id + '" title="' + esc(s.sel) + '">' + s.label + '<em>×' + s.count + '</em></button>').join('') + '</div>' +
      '<div class="tf-hint" style="margin-top:6px">Edits apply to: <b style="color:var(--tf-text)">' + scopeOf(sc, ui.scope).label.toLowerCase() + '</b> (' + scopeOf(sc, ui.scope).count + ')</div>' + compBar(sc) + '</div>';

    /* Text */
    const isSvg = el.tagName.toLowerCase() === 'svg';
    if (isSvg) h += renderIcon(el); else h += renderContent(el);
    if (!isSvg) {   // an icon button: the icon inside has its own size and colour, one click away
      const icons = Array.from(el.querySelectorAll('svg')).filter(v => v.closest('.r4m-next') && !v.closest('#tf-root')).slice(0, 4);
      if (icons.length) {
        h += '<div class="tf-sec"><h4>Icon inside' + (icons.length > 1 ? ' · ' + icons.length : '') + '</h4>' +
          icons.map(v => { const vs = getComputedStyle(v); return '<button class="tf-item" data-act="select-el" data-ref="' + register(v) + '" title="Select the icon: size, colour, replace"><span class="tf-ico">' + v.outerHTML.replace(/\sdata-v-[\w-]+=""/g, '').replace(/<svg /, '<svg style="width:20px;height:20px" ') + '</span><span class="tf-grow"><span class="tf-nm">' + esc(v.getAttribute('data-tf-icon') || 'Icon') + '</span></span><span class="tf-mut tf-mono">' + Math.round(parseFloat(vs.width)) + ' × ' + Math.round(parseFloat(vs.height)) + '</span></button>'; }).join('') +
          '<div class="tf-hint" style="margin-top:4px">Click the icon to change its size and colour.</div></div>';
      }
    }
    const link = linkOf(el), hasText = !isSvg && (ownText(el) || link.style || link.detached);
    if (hasText) {
      const txt = Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.nodeValue.trim()).join(' ').trim();
      h += '<div class="tf-sec"><h4>Text</h4>' + (txt ? '<div class="tf-sample">“' + esc(txt.slice(0, 60)) + '”</div>' : '');
      if (link.style) {
        const st = link.style;
        h += '<div class="tf-ts"><button class="tf-tspill is-linked" data-act="pick-ts" title="Switch text style"><span class="tf-aa" style="' + tsFontStyle(st.value) + '">Aa</span><span class="tf-tsmeta"><span class="tf-tsname">' + esc(st.name) + '</span><span class="tf-tsspec">' + esc(tsSpec(st.value)) + '</span></span>' + ICON.chev + '</button>' +
          '<button class="tf-ic" data-act="detach-ts" title="Detach style — edit by hand">' + ICON.unlink + '</button><button class="tf-ic" data-act="goto-ts" data-v="' + st.id + '" title="Edit this style globally">' + ICON.gear + '</button></div>';
      } else {
        h += '<div class="tf-ts"><button class="tf-tspill" data-act="pick-ts"><span class="tf-aa">Aa</span><span class="tf-tsmeta"><span class="tf-tsname">' + (link.detached || over('font-size') ? 'Detached — manual values' : 'No text style') + '</span><span class="tf-tsspec">Link a style from the library</span></span>' + ICON.chev + '</button>' +
          '<button class="tf-ic" data-act="new-ts" title="Create a text style from these values">' + ICON.plus + '</button></div>';
        const fam = firstFamily(cs.fontFamily);
        h += '<div style="margin-top:8px">' +
          rowSel('Weight', 'font-weight', cs.fontWeight, Object.keys(WEIGHTS).map(w => [w, w + ' · ' + WEIGHTS[w]]), over) +
          rowIn('Size', 'font-size', cs.fontSize, over) + rowIn('Line height', 'line-height', cs.lineHeight, over) + rowIn('Letter sp.', 'letter-spacing', cs.letterSpacing, over) +
          rowIn('Font', 'font-family', cs.fontFamily, over, fam) +
          rowSel('Case', 'text-transform', cs.textTransform, ['none', 'uppercase', 'lowercase', 'capitalize'].map(x => [x, x]), over) + '</div>';
      }
      h += '<div style="margin-top:6px">' + tokRow('Colour', 'color', 'color', el, cs, over) + '</div></div>';
    }

    /* Fill / border */
    let fill = '';
    if (!isTransparent(cs.backgroundColor)) fill += tokRow('Fill', 'background-color', 'color', el, cs, over);
    const bw = pxv(cs.borderTopWidth);
    if (bw > 0 && cs.borderTopStyle !== 'none' && (!isTransparent(cs.borderTopColor) || over('border-width'))) fill += rowIn('Border', 'border-width', cs.borderTopWidth, over) + tokRow('Stroke', 'border-top-color', 'color', el, cs, over);
    if (fill) h += '<div class="tf-sec"><h4>Fill &amp; border</h4>' + fill + '</div>';

    /* Spacing */
    const pads = ['top', 'right', 'bottom', 'left'].map(s => ['padding-' + s, cs.getPropertyValue('padding-' + s)]);
    const mars = ['top', 'right', 'bottom', 'left'].map(s => ['margin-' + s, cs.getPropertyValue('margin-' + s)]);
    let sp = '<div class="tf-hint" style="margin-bottom:4px">Padding</div><div class="tf-grid2">' + pads.map(p => tokRow(({ top: 'Top', right: 'Right', bottom: 'Bottom', left: 'Left' })[p[0].slice(8)], p[0], 'space', el, cs, over, true)).join('') + '</div>';
    const pcs = el.parentElement ? getComputedStyle(el.parentElement) : null;   // inside a flex/grid row the margin is how one item moves away from its neighbour, so it is always offered there
    if (mars.some(m => pxv(m[1]) !== 0) || (pcs && /flex|grid/.test(pcs.display))) sp += '<div class="tf-hint" style="margin:6px 0 4px">Margin</div><div class="tf-grid2">' + mars.map(p => tokRow(({ top: 'Top', right: 'Right', bottom: 'Bottom', left: 'Left' })[p[0].slice(7)], p[0], 'space', el, cs, over, true)).join('') + '</div>';
    if (/flex|grid/.test(cs.display)) {
      sp += '<div class="tf-hint" style="margin:6px 0 4px">Layout · ' + cs.display + (cs.display.indexOf('flex') > -1 ? ' ' + cs.flexDirection : '') + '</div>';
      if (cs.rowGap === cs.columnGap) sp += tokRow('Gap', 'gap', 'space', el, cs, over, false, cs.rowGap);
      else sp += tokRow('Row gap', 'row-gap', 'space', el, cs, over) + tokRow('Col gap', 'column-gap', 'space', el, cs, over);
    }
    h += '<div class="tf-sec"><h4>Spacing &amp; layout</h4>' + sp + '</div>';
    h += renderPairs(el, cs);

    /* Shape */
    const radii = ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map(c => cs.getPropertyValue('border-' + c + '-radius'));
    let shape = '';
    if (radii.every(x => x === radii[0])) { if (pxv(radii[0]) > 0 || over('border-radius')) shape += tokRow('Radius', 'border-radius', 'radius', el, cs, over, false, radii[0], 'border-top-left-radius'); }
    else shape += ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map(c => tokRow(c.replace('-', ' '), 'border-' + c + '-radius', 'radius', el, cs, over)).join('');
    if (cs.boxShadow !== 'none') shape += tokRow('Shadow', 'box-shadow', 'shadow', el, cs, over);
    shape += rowIn('Opacity', 'opacity', cs.opacity, over);
    h += '<div class="tf-sec"><h4>Shape &amp; effects</h4>' + shape + '</div>';

    h += renderItems(el);
    h += renderInside(el);
    return h;
  }

  /* ---- row builders ---- */
  function rowIn(label, prop, val, over, ph) {
    return '<div class="tf-row' + (over(prop) ? ' is-over' : '') + '"><label>' + label + '</label><div class="tf-fld"><input class="tf-in tf-val" data-prop="' + prop + '" data-step value="' + esc(prop === 'font-family' ? (ph || val) : val) + '" title="' + esc(val) + '"></div><div class="tf-act">' + (over(prop) ? '<button class="tf-ic" data-act="reset-prop" data-prop="' + prop + '" title="Remove override">' + ICON.reset + '</button>' : '') + '</div></div>';
  }
  function rowSel(label, prop, val, opts, over) {
    return '<div class="tf-row' + (over(prop) ? ' is-over' : '') + '"><label>' + label + '</label><div class="tf-fld"><select class="tf-in tf-val" data-prop="' + prop + '">' + opts.map(o => '<option value="' + o[0] + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></div><div class="tf-act">' + (over(prop) ? '<button class="tf-ic" data-act="reset-prop" data-prop="' + prop + '" title="Remove override">' + ICON.reset + '</button>' : '') + '</div></div>';
  }
  /* A property that can be bound to a token: pill when linked, input + suggestion when not. */
  function tokRow(label, prop, kind, el, cs, over, compact, valOverride, readProp) {
    const val = valOverride != null ? valOverride : cs.getPropertyValue(readProp || prop);
    const normed = normFor(kind, val);
    const bound = boundToken(el, readProp || prop, kind, normed);
    const sugg = !bound ? tokensByValue(kind, normed).filter(t => !(kind !== 'color' && pxv(val) === 0))[0] : null;
    let fld;
    if (bound) {
      fld = '<button class="tf-pill" data-act="pick-tok" data-prop="' + prop + '" data-kind="' + kind + '" title="' + esc(bound.name) + ' — switch token">' + (kind === 'color' ? swatch(val) : ICON.diamond) + '<span class="t">' + esc(tokLabel(bound)) + '</span></button>';
    } else if (kind === 'color') {
      const hex = rgbToHex(val) || '#000000';
      fld = '<span class="tf-sw tf-sw--lg" style="--c:' + esc(val) + '"><input type="color" class="tf-val" data-prop="' + prop + '" data-live value="' + hex + '"></span><input class="tf-in tf-mono tf-val" data-prop="' + prop + '" value="' + esc(rgbToHex(val) || val) + '">';
    } else {
      fld = '<input class="tf-in tf-mono tf-val" data-prop="' + prop + '" data-step value="' + esc(val) + '">';
    }
    if (sugg && !compact) fld += '<button class="tf-sugg" data-act="link-tok" data-prop="' + prop + '" data-name="' + esc(sugg.name) + '" title="Same value as ' + esc(sugg.name) + ' — link it">≈ ' + esc(tokLabel(sugg)) + '</button>';
    let act = '';
    if (bound) act += '<button class="tf-ic" data-act="detach-tok" data-prop="' + prop + '" data-val="' + esc(val) + '" title="Detach token — keep the value">' + ICON.unlink + '</button>';
    else if (sugg && compact) act += '<button class="tf-ic is-sugg" data-act="link-tok" data-prop="' + prop + '" data-name="' + esc(sugg.name) + '" title="Same value as ' + esc(sugg.name) + ' — click to link">' + ICON.link + '</button>';
    else act += '<button class="tf-ic" data-act="pick-tok" data-prop="' + prop + '" data-kind="' + kind + '" title="Apply a token">' + ICON.link + '</button>';
    if (over(prop)) act += '<button class="tf-ic" data-act="reset-prop" data-prop="' + prop + '" title="Remove override">' + ICON.reset + '</button>';
    return '<div class="tf-row' + (over(prop) ? ' is-over' : '') + '"><label>' + label + '</label><div class="tf-fld">' + fld + '</div><div class="tf-act">' + act + '</div></div>';
  }

  /* ---- children / items ---- */
  function renderItems(el) {
    const kids = Array.from(el.children).filter(k => !/^(SCRIPT|STYLE)$/.test(k.tagName) && !k.classList.contains('seg__thumb'));
    if (!kids.length) return '';
    const sig = k => k.tagName.toLowerCase() + ownClasses(k).filter(c => c.indexOf('--') < 0).slice(0, 2).map(c => '.' + c).join('');
    const groups = {}; kids.forEach(k => (groups[sig(k)] = groups[sig(k)] || []).push(k));
    const isTabs = el.getAttribute('role') === 'tablist';
    const top = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length)[0];
    const repeated = groups[top].length >= 2 || isTabs;
    let h = '<div class="tf-sec"><h4><span class="tf-grow">' + (isTabs ? 'Tabs' : 'Items') + ' · ' + kids.length + '</span></h4>';
    h += '<div class="tf-hint" style="margin-bottom:6px">' + Object.keys(groups).slice(0, 4).map(k => groups[k].length + ' × ' + esc(k.length > 34 ? k.slice(0, 34) + '…' : k)).join(' · ') + '</div>';
    if (repeated) {
      h += groups[top].slice(0, 14).map((k, i) => {
        const tn = firstTextNode(k);
        const label = (k.textContent || '').trim().replace(/\s+/g, ' ');
        return '<div class="tf-row" style="grid-template-columns:20px minmax(0,1fr) auto"><label>' + (i + 1) + '</label><div class="tf-fld">' +
          (tn ? '<input class="tf-in" data-f="label-text" data-i="' + i + '" value="' + esc(tn.nodeValue.trim()) + '" title="Preview only — resets when the screen re-renders">' : '<span class="tf-mut" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(label.slice(0, 40) || '—') + '</span>') +
          '</div><div class="tf-act"><button class="tf-ic" data-act="select-kid" data-top="' + esc(top) + '" data-i="' + i + '" title="Select">' + ICON.cursor + '</button></div></div>';
      }).join('');
      if (groups[top].length > 14) h += '<div class="tf-hint">+ ' + (groups[top].length - 14) + ' more</div>';
      KIDS = groups[top];
    }
    return h + '</div>';
  }
  let KIDS = [];
  function firstTextNode(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() ? 1 : 3 });
    return w.nextNode();
  }

  /* ---- styles & colours used inside the selection ---- */
  function renderInside(el) {
    const all = [el].concat(Array.from(el.querySelectorAll('*')).slice(0, 700));
    const ts = new Map(), cols = new Map();
    for (const e of all) {
      if (e.closest('svg') && e.tagName !== 'svg') continue;
      if (ownText(e)) {
        const l = linkOf(e), key = l.style ? l.style.id : 'none:' + keyOf(tupleOf(e));
        let g = ts.get(key); if (!g) { g = { style: l.style, el: e, n: 0, sample: '', t: tupleOf(e) }; ts.set(key, g); }
        g.n++; if (!g.sample) g.sample = (e.textContent || '').trim().slice(0, 28);
        const c = getComputedStyle(e).color; const k = 'fg|' + c; const cg = cols.get(k) || { c, role: 'Text', n: 0 }; cg.n++; cols.set(k, cg);
      }
      const bg = getComputedStyle(e).backgroundColor;
      if (!isTransparent(bg)) { const k = 'bg|' + bg; const cg = cols.get(k) || { c: bg, role: 'Fill', n: 0 }; cg.n++; cols.set(k, cg); }
    }
    let h = '';
    if (ts.size) {
      h += '<div class="tf-sec" style="padding-bottom:6px"><h4>Text styles inside · ' + ts.size + '</h4></div><div class="tf-list" style="border-bottom:1px solid var(--tf-line);padding-bottom:6px">';
      Array.from(ts.values()).sort((a, b) => b.n - a.n).slice(0, 14).forEach(g => {
        const v = g.style ? g.style.value : g.t;
        h += '<button class="tf-item" data-act="select-el" data-ref="' + register(g.el) + '"><span class="tf-aa" style="' + tsFontStyle(v) + ';font-size:' + Math.min(20, parseFloat(v.size)) + 'px">Aa</span><span class="tf-grow"><span class="tf-nm">' + (g.style ? esc(g.style.name) : 'Unlinked · ' + esc(tsSpec(v))) + '</span><span class="tf-sub">“' + esc(g.sample) + '” · ' + g.n + '×</span></span>' + ICON.chev + '</button>';
      });
      h += '</div>';
    }
    if (cols.size) {
      h += '<div class="tf-sec"><h4>Colours inside</h4>' + Array.from(cols.values()).sort((a, b) => b.n - a.n).slice(0, 12).map(c => {
        const nc = normColor(c.c), t = tokensByValue('color', nc)[0];
        return '<button class="tf-item" style="padding:3px 0;min-height:28px" ' + (t ? 'data-act="goto-tok" data-v="' + esc(t.name) + '"' : '') + '>' + swatch(c.c, ' tf-sw--lg') + '<span class="tf-grow"><span class="tf-nm">' + (t ? esc(tokLabel(t)) : '<span class="tf-mono">' + esc(rgbToHex(nc) || c.c) + '</span>') + '</span><span class="tf-sub">' + c.role + ' · ' + c.n + '×' + (t ? '' : ' · no token') + '</span></span></button>';
      }).join('') + '</div>';
    }
    return h;
  }
  const REFS = new Map(); let refN = 0;
  const register = el => { REFS.set(++refN, el); if (REFS.size > 300) REFS.delete(REFS.keys().next().value); return refN; };

  /* ───────────────────────── menu ───────────────────────── */
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; document.removeEventListener('pointerdown', outside, true); } }
  function outside(e) { if (menuEl && !menuEl.contains(e.target)) closeMenu(); }
  function openMenu(anchor, items, onPick, search) {
    closeMenu();
    menuEl = document.createElement('div'); menuEl.className = 'tf-menu';
    const draw = q => {
      let h = '', last = null;
      items.filter(i => !q || (i.label + ' ' + (i.group || '') + ' ' + (i.sub || '')).toLowerCase().indexOf(q) > -1).forEach(i => {
        if (i.group !== last) { h += '<div class="tf-menu__g">' + esc(i.group || '') + '</div>'; last = i.group; }
        h += '<button class="tf-mi' + (i.active ? ' is-act' : '') + '" data-i="' + items.indexOf(i) + '">' + (i.pre || '') + '<span>' + esc(i.label) + '</span><span class="tf-sub">' + esc(i.sub || '') + '</span></button>';
      });
      $('.tf-menu__list', menuEl).innerHTML = h || '<div class="tf-menu__g">No matches</div>';
    };
    menuEl.innerHTML = (search ? '<input class="tf-in" placeholder="Search">' : '') + '<div class="tf-menu__list"></div>';
    root.appendChild(menuEl); draw('');
    const r = anchor.getBoundingClientRect(), w = 260;
    menuEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
    const below = innerHeight - r.bottom, h = Math.min(360, menuEl.offsetHeight);
    menuEl.style.top = (below > h + 10 || r.top < h ? Math.min(r.bottom + 4, innerHeight - h - 8) : r.top - h - 4) + 'px';
    const inp = $('input', menuEl); if (inp) { inp.focus(); inp.addEventListener('input', () => draw(inp.value.toLowerCase())); }
    menuEl.addEventListener('click', e => { const b = e.target.closest('.tf-mi'); if (b) { const it = items[+b.dataset.i]; closeMenu(); onPick(it); } });
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  }

  /* ───────────────────────── events ───────────────────────── */
  function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.act, v = b.dataset.v;
    switch (a) {
      case 'iconset': setIconSet(v); break;
      case 'iconw': setIconSet(null, v); break;
      case 'save-preset': savePreset(); break;
      case 'pin-color': setPinColor(v); render(); break;
      case 'pin-stroke': setPinStroke(v); render(); break;
      case 'pin-text': setPinText(v); render(); break;
      case 'pin-text-auto': setPinText(null); render(); break;
      case 'up-apply': applySaved(v); break;
      case 'up-update': updateSaved(v); break;
      case 'up-del': deleteSaved(v); break;
      case 'board': setBoard(v); render(); break;
      case 'role': setRole(b.dataset.role, v); render(); break;
      case 'ui-toggle': { if (v === 'kit') setKit(!kitHidden()); else { const u = UIS(); u[v] = v === 'iconBox' ? !(u[v] !== false) : !u[v]; commit(true); } render(); break; }
      case 'kit-eye': setKit(!kitHidden()); render(); break;
      case 'th-toggle': { const t = TH(); t[v] = !t[v]; applyTheme(); commit(); break; }
      case 'mode': setMode(v); break;
      case 'palette': setPalette(v); break;
      case 'tab': ui.tab = v; ui.openId = null; render(); break;
      case 'tablet-toggle': if (window.__tablet && window.__tablet.set) { window.__tablet.set({ mode: tabletOn() ? 'phone' : 'tablet' }); render(); } break;
      case 'cat': ui.cat = v; ui.openId = null; ui.q = ''; render(); break;
      case 'open': ui.openId = ui.openId === v ? null : v; render(); break;
      case 'pick': ui.picking = !ui.picking; render(); break;
      case 'scope': ui.scope = +v; render(); break;
      case 'pair-reset': resetPair(+b.dataset.i); break;
      case 'pair-select': { const pr = PAIRS[+b.dataset.i]; if (pr && pr.a.isConnected) select(pr.a); break; }
      case 'comp-var': ui.var = v; render(); break;
      case 'comp-go': compGo(b.dataset.c, b.dataset.v, b.dataset.s); break;
      case 'crumb': { const chain = []; for (let x = SEL; x && !x.classList.contains('phone__screen') && x.tagName !== 'BODY'; x = x.parentElement) chain.unshift(x); select(chain[+b.dataset.i] || SEL); break; }
      case 'select-kid': { select(KIDS[+b.dataset.i]); break; }
      case 'select-el': { const t = REFS.get(+b.dataset.ref); if (t && t.isConnected) select(t); break; }
      case 'goto-ts': ui.tab = 'styles'; ui.cat = 'type'; ui.openId = v; ui.q = ''; render(); setTimeout(() => { const o = $('.tf-item.is-open', bodyEl); o && o.scrollIntoView({ block: 'center' }); }, 0); break;
      case 'goto-tok': { const t = TOKMAP[v]; ui.tab = 'styles'; ui.cat = t ? t.kind : 'color'; ui.openId = v; ui.q = ''; render(); setTimeout(() => { const o = $('.tf-item.is-open', bodyEl); o && o.scrollIntoView({ block: 'center' }); }, 0); break; }
      case 'pick-ts': {
        const cur = linkOf(SEL).style;
        openMenu(b, S.styles.slice().sort((x, y) => x.name.localeCompare(y.name)).map(s => ({ id: s.id, label: s.name.replace(/^[^/]*\//, ''), group: s.name.indexOf('/') > -1 ? s.name.split('/')[0] : 'Other', sub: tsSpec(s.value), active: cur && cur.id === s.id, pre: '<span class="tf-aa" style="width:22px;font-size:14px;' + tsFontStyle(s.value) + ';color:inherit">Aa</span>' })), it => bindStyle(it.id), true);
        break;
      }
      case 'detach-ts': detachStyle(); break;
      case 'icon-pick': openIconPicker(); break;
      case 'icon-reset': resetIcon(SEL); break;
      case 'text-reset': if (CT) resetText(CT); break;
      case 'new-ts': createStyleFromEl(); break;
      case 'pick-tok': {
        const kind = b.dataset.kind, prop = b.dataset.prop;
        const cur = boundToken(SEL, prop === 'border-radius' ? 'border-top-left-radius' : prop, kind, normFor(kind, getComputedStyle(SEL).getPropertyValue(prop === 'border-radius' ? 'border-top-left-radius' : prop)));
        openMenu(b, TOK.filter(t => t.kind === kind && !isHidden(t)).map(t => ({ name: t.name, label: tokLabel(t), group: t.group, sub: tokVal(t), active: cur && cur.name === t.name, pre: kind === 'color' ? swatch(tokVal(t)) : '' })), it => setProp(prop, 'var(' + it.name + ')'), true);
        break;
      }
      case 'link-tok': setProp(b.dataset.prop, 'var(' + b.dataset.name + ')'); break;
      case 'detach-tok': setProp(b.dataset.prop, b.dataset.val); break;
      case 'reset-prop': clearProp(b.dataset.prop); break;
      case 'add-token': addToken(b.dataset.v, b.dataset.g); break;
      case 'del-token': delToken(v); break;
      case 'reset-token': delete S.tokens[v]; commit(); break;
      case 'restore': S.hidden = S.hidden.filter(n => !TOKMAP[n] || TOKMAP[n].kind !== v); commit(); break;
      case 'add-style': { const id = uid(), t = { family: '"Open Sans", -apple-system, system-ui, sans-serif', size: '15px', weight: '400', lh: '21px', ls: 'normal', tt: 'none' }; S.styles.push({ id, name: 'Custom/New style', key: null, custom: true, orig: t, value: Object.assign({}, t) }); ui.openId = id; ui.focusName = true; commit(); break; }
      case 'dup-style': { const s = byId(v), id = uid(); S.styles.push({ id, name: s.name + ' copy', key: null, custom: true, orig: Object.assign({}, s.value), value: Object.assign({}, s.value) }); ui.openId = id; commit(); break; }
      case 'reset-style': { const s = byId(v); s.value = Object.assign({}, s.orig); commit(); break; }
      case 'del-style': delStyle(v); break;
      case 'export': showExport(); break;
      case 'reset-all': if (confirm('Reset every Typeface edit (tokens, text styles, overrides)?')) resetAll(); break;
    }
  }
  function onChange(e) {
    const t = e.target;
    if (t.dataset.clr || t.hasAttribute('data-boardclr') || t.hasAttribute('data-pinclr') || t.hasAttribute('data-pinstroke') || t.hasAttribute('data-pintext')) { render(); return; }
    if (t.classList.contains('tf-val') && t.dataset.prop) { setProp(t.dataset.prop, fixVal(t.dataset.prop, t.value)); return; }
    if (t.dataset.f === 'tok') { setTokenValue(t.dataset.n, t.value); commit(); return; }
    if (t.dataset.f === 'color') { setTokenValue(t.dataset.n, t.value); commit(); return; }
    if (t.dataset.f === 'label') { const v = t.value.trim(); if (v) S.labels[t.dataset.n] = v; else delete S.labels[t.dataset.n]; commit(); return; }
    if (t.dataset.f === 'name') { const s = byId(t.dataset.id); if (s && t.value.trim()) { s.name = t.value.trim(); commit(); } return; }
    if (t.dataset.f === 'ts') { setTsField(t); commit(); return; }
    if (t.dataset.pair !== undefined) { setPair(+t.dataset.pair, t.value); return; }
    if (t.dataset.f === 'comp-state') { ui.st = t.value; render(); return; }
    if (t.dataset.f === 'content') { if (CT) setText(CT, t.value.trim(), cScope()); return; }
    if (t.dataset.f === 'label-text') { const k = KIDS[+t.dataset.i]; const tn = k && firstTextNode(k); if (tn && tn.parentElement) setText(tn.parentElement, t.value.trim(), 2); return; }
  }
  function onInput(e) {
    const t = e.target;
    if (t.dataset.act === 'q') { ui.q = t.value; const pos = t.selectionStart; render(); const n = $('[data-act="q"]', bodyEl); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.dataset.th) { const k = t.dataset.th, d = sliderDef(k); TH()[k] = +t.value; applyTheme(); commit(true); const b = $('[data-thv="' + k + '"]', bodyEl); if (b) b.textContent = t.value + d[6]; return; }
    if (t.dataset.clr) { setRole(t.dataset.clr, t.value); refreshChips(); return; }
    if (t.hasAttribute('data-boardclr')) { setBoard(t.value); return; }
    if (t.hasAttribute('data-pinstroke')) { setPinStroke(t.value); return; }
    if (t.hasAttribute('data-pintext')) { setPinText(t.value); return; }
    if (t.hasAttribute('data-pinclr')) { setPinColor(t.value); const ch = $('[data-pinchip]', bodyEl), ink = inkFor(t.value); if (ch) { ch.style.background = t.value; ch.style.color = ink; ch.querySelector('small').textContent = ratio(ink, t.value).toFixed(1); } return; }
    if (!t.hasAttribute('data-live')) return;
    // live preview without re-rendering (keeps focus)
    if (t.dataset.f === 'tok' || t.dataset.f === 'color') { setTokenValue(t.dataset.n, t.value); emitCSS(); save(); const sw = t.closest('.tf-edit') && $('.tf-sw', t.closest('.tf-edit')); if (sw) sw.style.setProperty('--c', t.value); }
    else if (t.dataset.f === 'ts') { setTsField(t); emitCSS(); save(); }
    else if (t.classList.contains('tf-val') && t.type === 'color') { const r = ruleFor(curScope().sel, true); r.decl[t.dataset.prop] = t.value; r.rank = RANK(ui.scope); emitCSS(); save(); const sw = t.parentElement; sw.style.setProperty('--c', t.value); }
  }
  function onKey(e) {
    const t = e.target;
    if (e.key === 'Enter' && t.dataset && t.dataset.pn !== undefined) { savePreset(); return; }
    if (e.key === 'Enter' && t.tagName === 'INPUT') { t.blur(); return; }
    if (t.hasAttribute && t.hasAttribute('data-step') && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const m = /^(-?\d*\.?\d+)(px|em|rem|%)?$/.exec(t.value.trim()); if (!m) return;
      e.preventDefault();
      const step = (e.shiftKey ? 10 : 1) * (e.altKey ? .1 : 1) * (e.key === 'ArrowUp' ? 1 : -1);
      const n = Math.round((parseFloat(m[1]) + step) * 100) / 100;
      t.value = n + (m[2] || (t.dataset.prop === 'opacity' || t.dataset.k === 'lh' && !m[2] ? '' : 'px'));
      t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  const fixLen = v => /^-?\d*\.?\d+$/.test(v.trim()) ? v.trim() + 'px' : v.trim();
  function fixVal(prop, v) {
    if (prop === 'opacity' || prop === 'font-weight' || prop === 'font-family' || prop === 'text-transform') return v;
    if (prop === 'line-height') return /^\d*\.?\d+$/.test(v.trim()) && parseFloat(v) <= 4 ? v.trim() : fixLen(v);
    if (prop === 'box-shadow') return v;
    return /^-?\d*\.?\d+$/.test(v.trim()) ? fixLen(v) : v;
  }
  function setTokenValue(name, v) {
    const t = TOKMAP[name]; if (!t) return;
    v = t.kind === 'space' || t.kind === 'radius' ? fixLen(v) : v;
    if (t.custom) { const c = S.custom.find(x => x.name === name); c.value = v; t.def = v; }
    else if (v === t.def) delete S.tokens[name]; else S.tokens[name] = { value: v };
  }
  function setTsField(t) {
    const s = byId(t.dataset.id); if (!s) return; const k = t.dataset.k; let v = t.value;
    if (k === 'size' || k === 'ls') v = fixLen(v); if (k === 'lh') v = fixVal('line-height', v);
    s.value[k] = v;
  }
  function addToken(kind, group) {
    const pre = { color: 'c', space: 'sp', radius: 'r', shadow: 'shadow' }[kind];
    let i = 1; while (TOKMAP['--' + pre + '-custom-' + i]) i++;
    const name = '--' + pre + '-custom-' + i;
    const value = { color: '#7a5cff', space: '12px', radius: '12px', shadow: '0 4px 14px rgba(0,0,0,.18)' }[kind];
    S.custom.push({ name, kind, value, group: group === 'Other' ? 'Custom' : group });
    S.labels[name] = 'custom-' + i;
    discoverTokens(); ui.openId = name; commit();
  }
  function delToken(name) {
    const t = TOKMAP[name]; if (!t) return;
    if (t.custom) { S.custom = S.custom.filter(c => c.name !== name); delete S.labels[name]; delete S.tokens[name]; discoverTokens(); }
    else {
      const n = usesOf(name);
      if (n && !confirm('“' + tokLabel(t) + '” is referenced by ' + n + ' CSS rules. It will be hidden from lists and pickers, but the app keeps using its current value. Hide it?')) return;
      S.hidden.push(name);
    }
    ui.openId = null; commit();
  }
  function delStyle(id) {
    const s = byId(id); if (!s) return;
    const n = usesStyle(id);
    if (n && !confirm('Delete “' + s.name + '”? ' + n + ' elements go back to the original CSS of the app.')) return;
    if (s.key) S.delKeys.push(s.key);
    S.styles = S.styles.filter(x => x !== s); S.binds = S.binds.filter(b => b.ts !== id);
    clearAttrs('data-tf-ts', id); clearAttrs('data-tf-b', id); reindex();
    ui.openId = null; commit();
  }
  function restoreState(json) {
    $$('svg[data-tf-icon]').forEach(restoreIcon); $$('[data-tf-tx]').forEach(restoreText);
    S = Object.assign(blank(), JSON.parse(json));
    $$('[data-tf-ts]').forEach(e => e.removeAttribute('data-tf-ts')); $$('[data-tf-b]').forEach(e => e.removeAttribute('data-tf-b'));
    seen = new WeakSet(); RCOMBO.clear(); Object.keys(CUSE).forEach(k => CUSE[k].clear());
    ['r', 'fg', 'bg', 'bd', 'sh'].forEach(a => $$('[data-tf-' + a + ']').forEach(e => e.removeAttribute('data-tf-' + a)));
    root && root.setAttribute('data-mode', S.mode);
    discoverTokens(); applyBinds(); applyIcons(); emitCSS(); save();
    ui.openId = null; render();
    enqueue(document.body);
  }
  function resetAll() {
    $$('svg[data-tf-icon]').forEach(restoreIcon); $$('[data-tf-tx]').forEach(restoreText);
    S = blank(); adoptDefault(); $$('[data-tf-ts]').forEach(e => e.removeAttribute('data-tf-ts')); $$('[data-tf-b]').forEach(e => e.removeAttribute('data-tf-b'));
    seen = new WeakSet(); RCOMBO.clear(); Object.keys(CUSE).forEach(k => CUSE[k].clear());
    ['r', 'fg', 'bg', 'bd', 'sh'].forEach(a => $$('[data-tf-' + a + ']').forEach(e => e.removeAttribute('data-tf-' + a)));
    try { localStorage.removeItem(KEY); } catch (e) { /* */ }
    save();   // the shared copy is reset too
    discoverTokens(); emitCSS(); ui.openId = null; render();
    enqueue(document.body);
  }
  function showExport() {
    const m = document.createElement('div'); m.className = 'tf-modal';
    const fresh = () => JSON.stringify(Object.assign({}, S, { userPresets: UP() }), null, 2);   // always include saved presets
    m.innerHTML = '<div class="tf-modal__box"><div class="tf-row" style="grid-template-columns:1fr auto"><b style="font-size:14px">Export / import</b><button class="tf-ic" data-m="x">✕</button></div>' +
      '<div class="tf-hint">CSS is the generated override sheet (paste it after the app styles). JSON is the full Typeface state — import it on another machine.</div><textarea spellcheck="false"></textarea>' +
      '<div class="tf-modal__row"><button class="tf-btn" data-m="css">Show CSS</button><button class="tf-btn" data-m="json">Show JSON</button><button class="tf-btn" data-m="copy-css">Copy CSS</button><button class="tf-btn" data-m="copy-json">Copy JSON (with presets)</button><button class="tf-btn is-acc" data-m="import">Import JSON</button></div></div>';
    root.appendChild(m);
    const ta = $('textarea', m); ta.value = cssForExport();
    m.addEventListener('click', e => {
      const a = e.target.dataset.m;
      if (e.target === m || a === 'x') m.remove();
      if (a === 'css') ta.value = cssForExport();
      if (a === 'json') ta.value = fresh();
      if (a === 'copy-css' || a === 'copy-json') {
        const txt = a === 'copy-json' ? fresh() : cssForExport(); ta.value = txt; ta.select();
        const fb = () => { try { document.execCommand('copy'); } catch (x) { /* */ } };
        try { navigator.clipboard.writeText(txt).catch(fb); } catch (x) { fb(); }
      }
      if (a === 'import') { try { const d = JSON.parse(ta.value); if (!d || !(d.v >= 1)) throw 0; S = Object.assign(blank(), d); saveNow().then(() => location.reload()); } catch (x) { alert('Paste Typeface JSON into the box first.'); } }
    });
  }

  /* ───────────────────────── picking + overlays ───────────────────────── */
  const isApp = el => el && el.nodeType === 1 && el.closest('.r4m-next') && !el.closest('#tf-root');
  function pickTarget(e) { const t = e.target; if (!isApp(t)) return null; const v = t.closest && t.closest('svg'); return v && v.closest('.r4m-next') ? v : t; }
  function select(el) {
    SEL = el; closeMenu(); ui.tab = 'inspect'; ui.var = 'this'; ui.st = 'auto';
    if (!ui.open) setOpen(true); else render();
  }
  const sc = el => { const w = el.offsetWidth || parseFloat(getComputedStyle(el).width); return w ? el.getBoundingClientRect().width / w : 1; };
  function place(ov, r, bt, br, bb, bl) {
    ov.style.display = 'block'; ov.style.left = r.left + 'px'; ov.style.top = r.top + 'px'; ov.style.width = r.width + 'px'; ov.style.height = r.height + 'px';
    ov.style.borderWidth = (bt || 0) + 'px ' + (br || 0) + 'px ' + (bb || 0) + 'px ' + (bl || 0) + 'px';
  }
  function hideOverlays() { [ovHover, ovSel, ovPad, ovMar, tagEl].forEach(o => o && (o.style.display = 'none')); }
  function drawSel() {
    if (!ui.open || ui.tab !== 'inspect' || !SEL || !SEL.isConnected) { [ovSel, ovPad, ovMar, tagEl].forEach(o => o.style.display = 'none'); return; }
    const r = SEL.getBoundingClientRect(), k = sc(SEL), cs = getComputedStyle(SEL);
    const m = ['Top', 'Right', 'Bottom', 'Left'].map(s => pxv(cs['margin' + s]) * k);
    const p = ['Top', 'Right', 'Bottom', 'Left'].map(s => pxv(cs['padding' + s]) * k);
    const b = ['Top', 'Right', 'Bottom', 'Left'].map(s => pxv(cs['border' + s + 'Width']) * k);
    ovSel.style.display = 'block'; Object.assign(ovSel.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const mr = { left: r.left - m[3], top: r.top - m[0], width: r.width + m[1] + m[3], height: r.height + m[0] + m[2] };
    ovMar.style.display = 'block'; Object.assign(ovMar.style, { left: mr.left + 'px', top: mr.top + 'px', width: mr.width + 'px', height: mr.height + 'px', borderWidth: m[0] + 'px ' + m[1] + 'px ' + m[2] + 'px ' + m[3] + 'px', boxSizing: 'border-box' });
    ovMar.style.background = 'transparent';
    ovPad.style.display = 'block'; Object.assign(ovPad.style, { left: (r.left + b[3]) + 'px', top: (r.top + b[0]) + 'px', width: (r.width - b[1] - b[3]) + 'px', height: (r.height - b[0] - b[2]) + 'px', borderWidth: p[0] + 'px ' + p[1] + 'px ' + p[2] + 'px ' + p[3] + 'px', boxSizing: 'border-box' });
    tagEl.style.display = 'block'; tagEl.textContent = roleOf(SEL) + '  ' + Math.round(SEL.offsetWidth || r.width) + ' × ' + Math.round(SEL.offsetHeight || r.height);
    tagEl.style.left = Math.max(4, r.left) + 'px'; tagEl.style.top = Math.max(18, r.top - 2) + 'px';
  }
  function bindCanvas() {
    document.addEventListener('mousemove', e => {
      if (!ui.open || !ui.picking) { if (HOVER) { HOVER = null; ovHover.style.display = 'none'; } return; }
      const t = pickTarget(e);
      if (t === HOVER) return; HOVER = t;
      if (!t) { ovHover.style.display = 'none'; return; }
      const r = t.getBoundingClientRect(); ovHover.style.display = 'block';
      Object.assign(ovHover.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    }, true);
    /* While picking, presses on a screen are ours: the board must not open the screen, buttons must not fire.
       Hold Space to pan the board through a screen like in Figma; drag on empty canvas always pans. */
    let space = false;
    const typing = t => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    document.addEventListener('keydown', e => { if (e.code === 'Space' && ui.open && !typing(e.target)) { space = true; e.preventDefault(); } }, true);
    document.addEventListener('keyup', e => { if (e.code === 'Space') space = false; }, true);
    addEventListener('blur', () => { space = false; });
    const swallow = e => {
      if (!ui.open || !ui.picking || space) return;
      if (!pickTarget(e)) return;
      e.preventDefault(); e.stopImmediatePropagation();
    };
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'dblclick', 'auxclick', 'submit', 'contextmenu'].forEach(ev => document.addEventListener(ev, swallow, true));
    document.addEventListener('click', e => {
      if (!ui.open || !ui.picking || space) return;
      const t = pickTarget(e); if (!t) return;
      e.preventDefault(); e.stopImmediatePropagation();
      select(t);
    }, true);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && ui.open) { if (menuEl) closeMenu(); else if (SEL) { SEL = null; render(); } else setOpen(false); }
    });
    document.addEventListener('keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const k = e.key.toLowerCase(); if (k !== 'z' && k !== 'y') return;
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;   // fields keep their own text undo
      e.preventDefault(); histStep(k === 'y' || e.shiftKey ? 1 : -1);
    }, true);
    (function loop() { if (ui.open && SEL) drawSel(); requestAnimationFrame(loop); })();
    addEventListener('resize', () => placeUI());
  }

  /* ───────────────────────── text content ───────────────────────── */
  const ownTextOf = el => Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim();
  function paintText(el, text) {
    const nodes = Array.from(el.childNodes).filter(n => n.nodeType === 3 && n.nodeValue.trim());
    if (!nodes.length) return;
    if (!el.hasAttribute('data-tf-ot')) el.setAttribute('data-tf-ot', ownTextOf(el));
    if (nodes[0].nodeValue.trim() !== text) nodes[0].nodeValue = text;
    for (let i = 1; i < nodes.length; i++) nodes[i].nodeValue = '';
    el.setAttribute('data-tf-tx', '1');
  }
  function restoreText(el) {
    const o = el.getAttribute('data-tf-ot');
    if (o != null) paintText(el, o);
    el.removeAttribute('data-tf-tx'); el.removeAttribute('data-tf-ot');
  }
  /* scope 0 = every element with this exact text, 1 = same text on this screen, 2 = this element */
  function applyTexts(els) {
    if (!S.texts.length) return;
    const list = (els || $$('.r4m-next *')).filter(e => e.nodeType === 1 && e.closest && e.closest('.r4m-next') && !e.closest('#tf-root') && ownText(e));
    const entries = S.texts.slice().sort((a, b) => a.scope - b.scope);
    for (const el of list) {
      const orig = el.hasAttribute('data-tf-ot') ? el.getAttribute('data-tf-ot') : ownTextOf(el), node = el.closest('.node');
      let t = null;
      for (const e of entries) {
        if (e.scope === 2) { try { if (el.matches(e.sel)) t = e.text; } catch (x) { /* */ } }
        else if (e.orig === orig && (e.scope === 0 || (node && node.dataset.node === e.node))) t = e.text;
      }
      if (t != null) paintText(el, t);
    }
  }
  function contentTarget(el) {
    if (el.tagName.toLowerCase() === 'svg') return null;
    if (ownText(el)) return el;
    const hits = Array.from(el.querySelectorAll('*')).filter(e => e.namespaceURI === XHTML && ownText(e));
    return hits.length === 1 ? hits[0] : null;
  }
  let CT = null;
  function setText(el, text, scope) {
    const orig = el.hasAttribute('data-tf-ot') ? el.getAttribute('data-tf-ot') : ownTextOf(el);
    const node = el.closest('.node') ? el.closest('.node').dataset.node : '', sel = pathSel(el);
    S.texts = S.texts.filter(e => !(e.scope === scope && (scope === 2 ? e.sel === sel : e.orig === orig && e.node === node)));
    if (text !== orig) S.texts.push({ scope, orig, node, sel, text });
    $$('[data-tf-tx]').forEach(restoreText);
    applyTexts(); save(); scheduleRender();
  }
  function resetText(el) {
    const orig = el.getAttribute('data-tf-ot'); if (orig == null) return;
    const node = el.closest('.node') ? el.closest('.node').dataset.node : '', sel = pathSel(el);
    S.texts = S.texts.filter(e => !(e.scope === 2 ? e.sel === sel : e.orig === orig && (e.scope === 0 || e.node === node)));
    $$('[data-tf-tx]').forEach(restoreText); applyTexts(); save(); scheduleRender();
  }
  function renderContent(el) {
    CT = contentTarget(el); if (!CT) return '';
    const changed = CT.hasAttribute('data-tf-tx');
    return '<div class="tf-sec"><h4><span class="tf-grow">Content</span>' + (changed ? '<button class="tf-ic" data-act="text-reset" title="Back to the original text">' + ICON.reset + '</button>' : '') + '</h4>' +
      '<textarea class="tf-in" data-f="content" rows="2" style="height:auto;padding:6px 7px;resize:vertical;line-height:16px">' + esc(ownTextOf(CT)) + '</textarea>' +
      '<div class="tf-hint" style="margin-top:6px">' + (cScope() === 0 ? 'Changes this text everywhere it appears.' : cScope() === 1 ? 'Changes this text on this screen only.' : 'Changes this one element only.') + (CT === el ? '' : ' Text of the label inside.') + '</div></div>';
  }

  /* ───────────────────────── icons: Material Design Icons (Pictogrammers) ───────────────────────── */
  const MDI_VER = '7.4.47';
  let MDI = null, mdiPromise = null;
  const kebab = k => k.replace(/^mdi/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Za-z])([0-9])/g, '$1-$2').toLowerCase();
  function loadMDI() {
    if (mdiPromise) return mdiPromise;
    mdiPromise = import('https://cdn.jsdelivr.net/npm/@mdi/js@' + MDI_VER + '/+esm').then(async m => {
      const list = [];
      Object.keys(m).forEach(k => { if (/^mdi[A-Z0-9]/.test(k) && typeof m[k] === 'string') list.push({ name: kebab(k), d: m[k], q: kebab(k).replace(/-/g, ' ') }); });
      try {   // aliases and tags make search friendlier ("pin" finds map-marker)
        const meta = await (await fetch('https://cdn.jsdelivr.net/npm/@mdi/svg@' + MDI_VER + '/meta.json')).json();
        const by = {}; list.forEach(i => { by[i.name] = i; });
        meta.forEach(i => { const t = by[i.name]; if (t) t.q += ' ' + (i.aliases || []).join(' ') + ' ' + (i.tags || []).join(' '); });
      } catch (e) { /* names only */ }
      MDI = { list, by: Object.fromEntries(list.map(i => [i.name, i])) };
      applyIcons();
      return MDI;
    }).catch(e => { mdiPromise = null; throw e; });
    return mdiPromise;
  }
  const svgSig = svg => svg.getAttribute('data-tf-od') || Array.from(svg.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse')).map(p => p.getAttribute('d') || p.outerHTML).join('|');
  function restoreIcon(svg) {
    const o = svg.getAttribute('data-tf-orig'); if (!o) return;
    try { const d = JSON.parse(o); svg.innerHTML = d.html; ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'viewBox'].forEach(a => { if (d[a] == null) svg.removeAttribute(a); else svg.setAttribute(a, d[a]); }); } catch (e) { /* */ }
    if (svg.hasAttribute('data-tf-fs')) { svg.style.removeProperty('fill'); svg.removeAttribute('data-tf-fs'); }
    ['data-tf-orig', 'data-tf-od', 'data-tf-icon', 'data-tf-ph', 'data-tf-vdots'].forEach(a => svg.removeAttribute(a));
  }
  function paintIcon(svg, name) {
    const it = MDI && MDI.by[name]; if (!it || svg.getAttribute('data-tf-icon') === name) return;
    if (!svg.hasAttribute('data-tf-orig')) {
      const d = { html: svg.innerHTML }; ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'viewBox'].forEach(a => { d[a] = svg.getAttribute(a); });
      svg.setAttribute('data-tf-od', svgSig(svg)); svg.setAttribute('data-tf-orig', JSON.stringify(d));
    }
    svg.innerHTML = '<path d="' + it.d + '"></path>';
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'currentColor'); svg.setAttribute('stroke', 'none');
    svg.removeAttribute('stroke-width'); svg.removeAttribute('stroke-linecap'); svg.removeAttribute('stroke-linejoin');
    svg.setAttribute('data-tf-icon', name);
  }
  /* scope 0 = every instance of this glyph, 1 = this screen, 2 = this element */
  /* Global icon set: Phosphor (https://phosphoricons.com), every glyph swapped for its semantic twin (flag -> flag, check -> check ...) */
  /* Global icon sets (Phosphor, Material Design Icons): data files are loaded on demand; each glyph is matched to its twin by meaning */
  const ICON_SETS = { phosphor: { file: 'phosphor.js', g: '__tfPhosphor', label: 'Phosphor' }, mdi: { file: 'mdi.js', g: '__tfMdi', label: 'MDI' } };
  const ICON_DATA = {}, ICON_LOADING = {};
  function loadIconSet(set) {
    const def = ICON_SETS[set];
    if (window[def.g]) { ICON_DATA[set] = window[def.g]; return Promise.resolve(ICON_DATA[set]); }
    if (ICON_LOADING[set]) return ICON_LOADING[set];
    ICON_LOADING[set] = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = BASE + def.file; sc.onload = () => { ICON_DATA[set] = window[def.g]; res(ICON_DATA[set]); }; sc.onerror = () => { ICON_LOADING[set] = null; rej(new Error(def.file)); }; document.head.appendChild(sc); });
    return ICON_LOADING[set];
  }
  const ICS = () => {
    const c = S.iconSet || (S.iconSet = { set: 'default', weight: 'regular' });
    if (!c.set) c.set = c.on ? 'phosphor' : 'default';
    return c;
  };
  const iconKey = c => c.set === 'phosphor' ? 'phosphor-' + c.weight : c.set;
  function paintSet(svg, c, info) {
    const key = iconKey(c);
    if (svg.getAttribute('data-tf-ph') === key || svg.hasAttribute('data-tf-icon')) return;
    const D = ICON_DATA[c.set], sig = svgSig(svg), name = D.sig[sig]; if (!name) return;
    let inner, vb;
    if (c.set === 'phosphor') { inner = D.weights[c.weight] && D.weights[c.weight][D.map[name]]; vb = '0 0 256 256'; }
    else { const p = D.paths[D.map[name]]; inner = p && '<path d="' + p + '"></path>'; vb = '0 0 24 24'; }
    if (!inner) return;
    // keep the glyph's own colour: outline icons drew it with stroke, the swapped set draws with fill
    const sa = svg.getAttribute('stroke'), fa = svg.getAttribute('fill');
    let spec = null;
    if (sa && sa !== 'none' && sa !== 'currentColor') spec = sa;
    else if (info && info.stroke && info.stroke !== 'none' && info.stroke !== info.color) spec = info.stroke;
    else if ((!sa || sa === 'none') && fa && fa !== 'none' && fa !== 'currentColor') spec = fa;
    if (!svg.hasAttribute('data-tf-orig')) {
      const d = { html: svg.innerHTML }; ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'viewBox'].forEach(a => { d[a] = svg.getAttribute(a); });
      svg.setAttribute('data-tf-od', sig); svg.setAttribute('data-tf-orig', JSON.stringify(d));
    }
    svg.innerHTML = inner;
    if (spec) { svg.style.fill = spec; svg.setAttribute('data-tf-fs', '1'); }
    svg.setAttribute('viewBox', vb); svg.setAttribute('fill', 'currentColor'); svg.setAttribute('stroke', 'none');
    svg.removeAttribute('stroke-width'); svg.removeAttribute('stroke-linecap'); svg.removeAttribute('stroke-linejoin');
    svg.setAttribute('data-tf-ph', key);
    if (sig === 'M12 12h.01M19 12h.01M5 12h.01') svg.setAttribute('data-tf-vdots', '1');   // horizontal "more" dots are vertical in this app (patches.css rotates them)
  }
  function applyIconSet() {
    const c = ICS(), on = c.set !== 'default', key = on ? iconKey(c) : '';
    $$('svg[data-tf-ph]').forEach(sv => { if (sv.getAttribute('data-tf-ph') !== key) restoreIcon(sv); });
    if (on) {
      if (!ICON_DATA[c.set]) { loadIconSet(c.set).then(applyIcons).catch(() => { /* offline: keep the default set */ }); return; }
      const todo = $$('.r4m-next svg').filter(sv => !sv.closest('#tf-root') && sv.getAttribute('data-tf-ph') !== key && !sv.hasAttribute('data-tf-icon'));
      const infos = todo.map(sv => { const cs = getComputedStyle(sv); return { stroke: cs.stroke, color: cs.color }; });   // read first, write after
      todo.forEach((sv, i) => paintSet(sv, c, infos[i]));
    }
  }
  function setIconSet(set, weight) {
    const c = ICS(); if (set) c.set = set; if (weight) c.weight = weight;
    applyIconSet(); applyIcons(); commit(true); render();
  }
  function applyIcons() {
    applyIconSet();
    if (!MDI || !S.icons.length) return;
    const entries = S.icons.slice().sort((a, b) => a.scope - b.scope);
    const svgs = $$('.r4m-next svg');
    for (const e of entries) {
      let hits;
      if (e.scope === 2) { try { hits = $$(e.sel); } catch (x) { hits = []; } }
      else hits = svgs.filter(s => svgSig(s) === e.key && (e.scope === 0 || (s.closest('.node') && s.closest('.node').dataset.node === e.node)));
      hits.forEach(s => paintIcon(s, e.name));
    }
  }
  function setIcon(svg, name) {
    const scope = cScope(), key = svgSig(svg), node = svg.closest('.node') ? svg.closest('.node').dataset.node : '';
    const sel = pathSel(svg);
    S.icons = S.icons.filter(e => !(e.scope === scope && (scope === 2 ? e.sel === sel : e.key === key && e.node === node)));
    S.icons.push({ scope, key, node, sel, name });
    $$('svg[data-tf-icon]').forEach(restoreIcon);          // rebuild from the rules so scopes stay consistent
    applyIcons(); save(); scheduleRender();
  }
  function resetIcon(svg) {
    const scope = cScope(), key = svgSig(svg), node = svg.closest('.node') ? svg.closest('.node').dataset.node : '', sel = pathSel(svg);
    S.icons = S.icons.filter(e => !(e.scope === scope && (scope === 2 ? e.sel === sel : e.key === key && e.node === node)));
    $$('svg[data-tf-icon]').forEach(restoreIcon); applyIcons(); save(); scheduleRender();
  }
  const iconSvg = (d, size) => '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" fill="currentColor"><path d="' + d + '"></path></svg>';
  function renderIcon(el) {
    const cs = getComputedStyle(el), name = el.getAttribute('data-tf-icon');
    const n = el.closest('.node'), sig = svgSig(el);
    const same = $$('.r4m-next svg').filter(s => svgSig(s) === sig).length;
    const sizes = [['width', cs.width], ['height', cs.height]];
    const over = p => false;
    let h = '<div class="tf-sec"><h4>Icon</h4><div class="tf-ts"><button class="tf-tspill is-linked" data-act="icon-pick" title="Replace with an icon from Material Design Icons"><span class="tf-ico">' + el.outerHTML.replace(/\sdata-v-[\w-]+=""/g, '').replace(/<svg /, '<svg style="width:24px;height:24px" ') + '</span><span class="tf-tsmeta"><span class="tf-tsname">' + (name ? esc(name) : 'Original icon') + '</span><span class="tf-tsspec">' + (name ? 'Material Design Icons · replaced' : same + ' like this · click to replace') + '</span></span>' + ICON.chev + '</button>' +
      (name ? '<button class="tf-ic" data-act="icon-reset" title="Back to the original icon">' + ICON.reset + '</button>' : '') + '</div>' +
      '<div style="margin-top:8px">' + rowIn('Width', 'width', cs.width, over) + rowIn('Height', 'height', cs.height, over) + tokRow('Colour', 'color', 'color', el, cs, p => false) + '</div></div>';
    return h;
  }
  let iconQ = '', iconLimit = 120;
  function openIconPicker() {
    const svg = SEL; if (!svg) return;
    const m = document.createElement('div'); m.className = 'tf-modal';
    m.innerHTML = '<div class="tf-modal__box tf-icons"><div class="tf-row" style="grid-template-columns:1fr auto"><b style="font-size:14px">Icon library · Material Design Icons</b><button class="tf-ic" data-m="x">✕</button></div>' +
      '<div class="tf-hint">Pictogrammers MDI ' + MDI_VER + '. Applies to: <b style="color:var(--tf-text)">' + ['every instance of this icon', 'this screen', 'this element'][cScope()] + '</b> (change in Inspect).</div>' +
      '<input class="tf-in" data-m="q" placeholder="Search 7 000+ icons — map, route, phone, camera…" style="height:32px"><div class="tf-igrid"><div class="tf-hint" style="padding:20px">Loading library…</div></div><div class="tf-modal__row"><button class="tf-btn" data-m="more" style="display:none">Show more</button></div></div>';
    root.appendChild(m);
    const grid = $('.tf-igrid', m), q = $('[data-m=q]', m), more = $('[data-m=more]', m);
    const draw = () => {
      const terms = iconQ.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = MDI.list.filter(i => terms.every(t => i.q.indexOf(t) > -1));
      grid.innerHTML = hits.slice(0, iconLimit).map(i => '<button class="tf-icell' + (svg.getAttribute('data-tf-icon') === i.name ? ' is-on' : '') + '" data-name="' + i.name + '" title="' + i.name + '">' + iconSvg(i.d) + '<span>' + i.name + '</span></button>').join('') || '<div class="tf-hint" style="padding:20px">Nothing found.</div>';
      more.style.display = hits.length > iconLimit ? '' : 'none'; more.textContent = 'Show more (' + (hits.length - iconLimit) + ')';
    };
    loadMDI().then(() => { draw(); q.focus(); }).catch(() => { grid.innerHTML = '<div class="tf-hint" style="padding:20px">Could not load the library from cdn.jsdelivr.net — check the connection.</div>'; });
    q.addEventListener('input', () => { iconQ = q.value; iconLimit = 120; if (MDI) draw(); });
    m.addEventListener('click', e => {
      const a = e.target.dataset.m, c = e.target.closest('.tf-icell');
      if (e.target === m || a === 'x') m.remove();
      else if (a === 'more') { iconLimit += 240; draw(); }
      else if (c) { setIcon(svg, c.dataset.name); m.remove(); }
    });
    m.addEventListener('keydown', e => { if (e.key === 'Escape') m.remove(); });
  }

  /* ───────────────────────── boot ───────────────────────── */
  function boot() {
    if (!S.bpSeed) { S.bpSeed = 1; PROJECT_BINDS.forEach(b => { if (!S.binds.some(x => x.sel === b.sel)) S.binds.push(Object.assign({}, b)); }); save(); }   // project defaults reach states saved before they existed
    if (!S.semFix) { SEM.forEach(n => { delete S.tokens[n]; }); S.semFix = true; }
    if (!S.semFix2) { S.semFix2 = true; const a = S.tokens['--c-action'] && S.tokens['--c-action'].value; if (a && /^#[0-9a-f]{6}$/i.test(a) && a.toLowerCase() !== '#80bf00') { S.tokens['--c-success'] = { value: a }; S.tokens['--c-success-soft'] = { value: mix(a, '#ffffff', .88) }; } }   // earlier palettes recoloured success / warning / danger: restore the originals
    build();
    discoverTokens();
    if (S.defV !== DEF_V) { adoptDefault(); discoverTokens(); save(); }
    reindex();
    applyBinds();
    emitCSS();
    bindCanvas();
    if (S.icons.length) loadMDI().catch(() => { /* offline: icons stay original */ });
    new MutationObserver(muts => {
      for (const m of muts) {
        if (m.type === 'characterData') { const pe = m.target.parentElement; if (pe && pe.hasAttribute('data-tf-tx')) applyTexts([pe]); continue; }
        if (m.type === 'attributes') { const svg = m.target.parentNode && m.target.parentNode.closest && m.target.parentNode.closest('svg[data-tf-icon]'); if (svg) { const n = svg.getAttribute('data-tf-icon'); svg.removeAttribute('data-tf-icon'); paintIcon(svg, n); } continue; }
        for (const n of m.addedNodes) if (n.nodeType === 1 && !(root && root.contains(n)) && n !== probe) enqueue(n);
      }
      if (ui.open) placeUI();
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['d'] });
    let rescanT = 0;   // panels that open later (display:none until shown) are tagged on the next interaction
    document.addEventListener('click', e => { if (root && root.contains(e.target)) return; clearTimeout(rescanT); rescanT = setTimeout(() => tagPass(Array.from(document.body.querySelectorAll('.r4m-next *'))), 500); }, true);
    enqueue(document.body);
    histRecord();   // the starting point of the undo history
    window.__typeface = { compOf, COMPONENTS, compSel, scopesFor, report: () => REPORT, state: () => S, select, open: () => setOpen(true), css: cssForExport };
  }
  function waitReady(n) {
    if ($('.r4m-next') || n > 80) return loadRemote().then(boot);
    setTimeout(() => waitReady(n + 1), 150);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => waitReady(0)); else waitReady(0);
})();
