/*!
 * Typeface — style configurator for R4M Next.
 * A standalone module: it does not touch the app bundle. It reads the live DOM / CSSOM,
 * keeps its edits in localStorage and applies them through one generated <style id="tf-style">.
 *
 *  Settings (gear, top right). Options: the design fixes as switches (src/options). Presets: colour variants and roles, board, icon set, layout, type, corners,
 *  map pins, shadow and glow, and saved presets. Everything is written as CSS custom properties (the --c-*, --r-*,
 *  --shadow-* tokens and the --ts-<style>-* text styles the components use), so a reload paints the final look at once.
 *  Overrides saved by older versions (S.rules, S.binds) still apply.
 */
import typefaceCss from './typeface.css?inline'
import type { ClaudeDb } from '../globals'
import { OPTIONS, OPTION_SOURCES, optionState, resetOptions, setOption, setOptionsOf } from '@/options'

/* A text style tuple (computed or configured). */
interface TextTuple { family: string; size: string; weight: string; lh: string; ls: string; tt: string }
/* window.__typeface (debug / console API) */
export interface TypefaceApi {
  state(): Record<string, unknown>;   // the persisted configuration (free-form JSON)
  open(): void;
  css(): string;
}

export function startTypeface(): void {
  'use strict';
  if (window.__typeface) return;
  window.__typeface = {};

  /* ───────────────────────── helpers ───────────────────────── */
  const $ = (s, r: ParentNode = document) => r.querySelector(s);
  const $$ = (s, r: ParentNode = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 8);
  const STRONG = ':root .r4m-next.r4m-next.r4m-next.r4m-next';

  /* ───────────────────────── state ───────────────────────── */
  const KEY = 'typeface:v2';
  /* The type scale: every text on every screen snaps to one of these. Best-practice rules used:
     one family, <= 3 weights per size, one line-height per size, a modular step between sizes (12·13·15·17·20·26·32). */
  const OS = '"Open Sans", -apple-system, system-ui, sans-serif';
  const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
  const SYS = '-apple-system, system-ui, sans-serif';
  const T = (id: string, name: string, family: string, size: string, weight: number, lh: string, ls: string, tt?: string): { id: string; name: string; scale: boolean; key: string | null; orig: TextTuple; value: TextTuple } => ({ id, name, scale: true, key: null, orig: { family, size, weight: String(weight), lh, ls, tt: tt || 'none' }, value: { family, size, weight: String(weight), lh, ls, tt: tt || 'none' } });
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
  /* Radius scale. Hairlines (<=3px), pills and circles are left alone. */
  const RSCALE = [['xs', 4], ['sm', 8], ['md', 12], ['lg', 16], ['xl', 28]];
  const defaultCustom = () => RSCALE.map(r => ({ name: '--r-' + r[0], kind: 'radius', value: r[1] + 'px', group: 'Radius' })).concat([{ name: '--shadow-lift', kind: 'shadow', value: '0 12px 32px rgba(30,43,72,.16), 0 2px 6px rgba(30,43,72,.06)', group: 'Elevation' }]);
  const defaultLabels = () => { const l = { '--shadow-lift': 'lift' }; RSCALE.forEach(r => { l['--r-' + r[0]] = r[0] + ' · ' + r[1]; }); return l; };
  /* Project preset (Cobalt): the starting point for a fresh browser and for "Reset all". Imported from a Typeface export on 2026-11-23.
     Paste a newer export's values here to change the project default; saved states in localStorage keep their own values until Reset. */
  const PRESET = {
    mode: 'light',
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
  const PROJECT_PRESETS = [{"id":"rh0u8m","name":"one","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"ui":{"outlines":false,"iconBox":false,"noticeOutline":true,"noticeEdge":true},"colors":{"--c-text-1":"#0f1626","--c-text-2":"#535966","--c-text-3":"#636975","--c-bg":"#f5f8fa","--c-surface":"#ffffff","--c-surface-2":"#f3f3f4","--c-line":"#e7e8e9","--c-line-strong":"#d4d5d8","--c-primary":"#1e3a8a","--c-primary-soft":"#e4e7f1","--c-action":"#3e8901","--c-action-press":"#387b01","--c-on-action":"#f7f9fc","--c-success":"#80bf00","--c-success-soft":"#f0f8e1","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#ff6400","--c-warning-soft":"#fff1e6","--c-nav-bg":"#0b3b47","--c-nav-ink":"#f7f9fc","--c-nav-ink-2":"#99adb4","--c-pin":"#ff6400","--c-route":"#3f7fe8","--c-route-done":"#b9c3dc","--c-map-land":"#eef2f7","--c-map-road":"#ffffff","--c-map-water":"#c9dcf8","--c-map-park":"#dff0d2","--c-control":"#1e3a8a","--c-on-control":"#ffffff","--c-pressed":"#e8f2f7"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"700","body-l":"700","body":"700","body-strong":"600","caption":"700","caption-strong":"600","label":"600","overline":"600"},"radii":[4,8,6,8,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"oevjab","name":"two","mode":"light","iconSet":{"set":"phosphor","weight":"bold"},"colors":{"--c-text-1":"#0f1b3d","--c-text-2":"#3f4d78","--c-text-3":"#5d6a8f","--c-bg":"#f2f5fc","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#1e3a8a","--c-primary-soft":"#e0e8fb","--c-action":"#2563eb","--c-action-press":"#1d4ed8","--c-on-action":"#ffffff","--c-success":"#16a34a","--c-success-soft":"#dcf5e4","--c-danger":"#e11d48","--c-danger-soft":"#fde4ea","--c-warning":"#db4d00","--c-warning-soft":"#fbeae0","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,6,16,24],"ts":110,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":-1,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.35px","title-l":"-0.29px","title-m":"-0.22px","headline":"-0.19px","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"1m2gvw","name":"three","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"colors":{"--c-text-1":"#0f1b3d","--c-text-2":"#3f4d78","--c-text-3":"#5d6a8f","--c-bg":"#f2f5fc","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#2c65d8","--c-primary-soft":"#e6edfa","--c-action":"#037219","--c-action-press":"#036717","--c-on-action":"#f7f9fc","--c-success":"#80bf00","--c-success-soft":"#f0f8e1","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#e8590c","--c-warning-soft":"#fcebe2","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"600","title-l":"600","title-m":"600","headline":"600","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,6,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}}];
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
  const SHARED_DEFAULT = {"v":2,"tokens":{"--r-pin":{"value":"var(--r-md)"},"--r-sheet":{"value":"var(--r-xl)"},"--c-text-1":{"value":"#0f1626"},"--c-text-2":{"value":"#535966"},"--c-text-3":{"value":"#636975"},"--c-bg":{"value":"#f5f8fa"},"--c-surface":{"value":"#ffffff"},"--c-surface-2":{"value":"#f3f3f4"},"--c-line":{"value":"#e7e8e9"},"--c-line-strong":{"value":"#d4d5d8"},"--c-primary":{"value":"#1e3a8a"},"--c-primary-soft":{"value":"#e4e7f1"},"--c-action":{"value":"#3e8901"},"--c-action-press":{"value":"#387b01"},"--c-on-action":{"value":"#f7f9fc"},"--c-success":{"value":"#80bf00"},"--c-success-soft":{"value":"#f0f8e1"},"--c-danger":{"value":"#d64f4f"},"--c-danger-soft":{"value":"#fbecec"},"--c-warning":{"value":"#ff6400"},"--c-warning-soft":{"value":"#fff1e6"},"--c-nav-bg":{"value":"#0b3b47"},"--c-nav-ink":{"value":"#f7f9fc"},"--c-nav-ink-2":{"value":"#99adb4"},"--c-pin":{"value":"#ff6400"},"--c-route":{"value":"#3f7fe8"},"--c-route-done":{"value":"#b9c3dc"},"--c-map-land":{"value":"#eef2f7"},"--c-map-road":{"value":"#ffffff"},"--c-map-water":{"value":"#c9dcf8"},"--c-map-park":{"value":"#dff0d2"},"--c-control":{"value":"#1e3a8a"},"--c-on-control":{"value":"#ffffff"},"--r-xs":{"value":"4px"},"--r-sm":{"value":"8px"},"--r-md":{"value":"6px"},"--r-lg":{"value":"8px"},"--r-xl":{"value":"24px"},"--shadow-float":{"value":"0px 0px 2px rgba(0, 0, 0, 0.25), 0px 2px 8px rgba(0, 0, 0, 0.15)"},"--shadow-sheet":{"value":"0px 0px 2px rgba(0, 0, 0, 0.25), 0px -4px 16px rgba(0, 0, 0, 0.15)"},"--shadow-card":{"value":"0px 0px 2px rgba(0, 0, 0, 0.15), 0px 0px 8px rgba(0, 0, 0, 0.05)"},"--shadow-action":{"value":"none"},"--shadow-lift":{"value":"0px 0px 2px rgba(0, 0, 0, 0.25), 0px 4px 16px rgba(0, 0, 0, 0.15)"},"--c-pressed":{"value":"#e8f2f7"}},"custom":[{"name":"--r-xs","kind":"radius","value":"4px","group":"Radius"},{"name":"--r-sm","kind":"radius","value":"8px","group":"Radius"},{"name":"--r-md","kind":"radius","value":"12px","group":"Radius"},{"name":"--r-lg","kind":"radius","value":"16px","group":"Radius"},{"name":"--r-xl","kind":"radius","value":"28px","group":"Radius"},{"name":"--shadow-lift","kind":"shadow","value":"0 12px 32px rgba(30,43,72,.16), 0 2px 6px rgba(30,43,72,.06)","group":"Elevation"}],"hidden":[],"labels":{"--shadow-lift":"lift","--r-xs":"xs · 4","--r-sm":"sm · 8","--r-md":"md · 6","--r-lg":"lg · 8","--r-xl":"xl · 24"},"styles":[{"id":"display","name":"Heading/Display","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"32px","weight":"800","lh":"38px","ls":"-0.64px","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"32px","weight":"700","lh":"38px","ls":"-0.64px","tt":"none"}},{"id":"title-l","name":"Heading/Title L","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"26px","weight":"800","lh":"32px","ls":"-0.52px","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"26px","weight":"700","lh":"32px","ls":"-0.52px","tt":"none"}},{"id":"title-m","name":"Heading/Title M","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"800","lh":"26px","ls":"-0.4px","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"700","lh":"26px","ls":"-0.4px","tt":"none"}},{"id":"headline","name":"Heading/Headline","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"700","lh":"24px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"700","lh":"24px","ls":"normal","tt":"none"}},{"id":"body-xl","name":"Body/Extra large","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"400","lh":"26px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"20px","weight":"700","lh":"26px","ls":"normal","tt":"none"}},{"id":"body-l","name":"Body/Large","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"500","lh":"24px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"17px","weight":"700","lh":"24px","ls":"normal","tt":"none"}},{"id":"body","name":"Body/Default","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"400","lh":"21px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"700","lh":"21px","ls":"normal","tt":"none"}},{"id":"body-strong","name":"Body/Strong","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"700","lh":"21px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"15px","weight":"600","lh":"21px","ls":"normal","tt":"none"}},{"id":"caption","name":"Caption/Default","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"400","lh":"18px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"700","lh":"18px","ls":"normal","tt":"none"}},{"id":"caption-strong","name":"Caption/Strong","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"700","lh":"18px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"13px","weight":"600","lh":"18px","ls":"normal","tt":"none"}},{"id":"label","name":"Label/Small","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"700","lh":"16px","ls":"normal","tt":"none"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"600","lh":"16px","ls":"normal","tt":"none"}},{"id":"overline","name":"Label/Overline","scale":true,"key":null,"orig":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"700","lh":"16px","ls":"0.84px","tt":"uppercase"},"value":{"family":"\"Open Sans\", -apple-system, system-ui, sans-serif","size":"12px","weight":"600","lh":"16px","ls":"0.84px","tt":"uppercase"}},{"id":"system","name":"System/Status bar","scale":true,"key":null,"orig":{"family":"-apple-system, system-ui, sans-serif","size":"17px","weight":"600","lh":"22px","ls":"normal","tt":"none"},"value":{"family":"-apple-system, system-ui, sans-serif","size":"17px","weight":"600","lh":"22px","ls":"normal","tt":"none"}},{"id":"mono","name":"Mono/Default","scale":true,"key":null,"orig":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"12px","weight":"400","lh":"16px","ls":"normal","tt":"none"},"value":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"12px","weight":"400","lh":"16px","ls":"normal","tt":"none"}},{"id":"mono-l","name":"Mono/Code","scale":true,"key":null,"orig":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"17px","weight":"700","lh":"24px","ls":"0.68px","tt":"none"},"value":{"family":"ui-monospace, SFMono-Regular, Menlo, monospace","size":"17px","weight":"700","lh":"24px","ls":"0.68px","tt":"none"}}],"delKeys":[],"binds":[{"sel":"p.empty__text","ts":"body","rank":0}],"rules":[{"id":"yxeti0","sel":"label.addr","rank":0,"decl":{"padding-right":"16px","padding-left":"16px"}},{"id":"bl1eay","sel":"label.search","rank":0,"decl":{"margin-top":"12px","gap":"8px","padding-right":"12px","padding-left":"12px"}},{"id":"vlyv9v","sel":".node[data-node=\"address-input\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > label:nth-child(3) > button:nth-child(3) > svg:nth-child(1)","rank":2,"decl":{"width":"16px","height":"16px"}},{"id":"co7yy3","sel":".node[data-node=\"my-routes-empty\"] span.steps__icon > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"9hr99c","sel":"button.btn:not(:disabled) > svg","rank":0,"decl":{"width":"24px","height":"24px"}},{"id":"j9llsk","sel":"button.field__clear > svg","rank":0,"decl":{"width":"16px","height":"16px"}},{"id":"002s9s","sel":".node[data-node=\"address-input\"] span.place__pin.place__pin--accent > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"lmeg0e","sel":".node[data-node=\"address-input\"] span.place__pin:not(.place__pin--accent) > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"m1f9kk","sel":".node[data-node=\"address-input\"] :is(button.field__clear, button.search__clear)","rank":1,"decl":{"margin-right":"4px"}},{"id":"0eknl0","sel":".node[data-node=\"address-input\"] span.search__sep","rank":1,"decl":{"margin-right":"-4px"}},{"id":"eihelj","sel":".node[data-node=\"address-input\"] button.search__tool","rank":1,"decl":{"margin-right":"-8px"}},{"id":"synffx","sel":".node[data-node=\"address-input\"] button.place > svg","rank":1,"decl":{"width":"24px","height":"24px"}},{"id":"8o5pwu","sel":"button.place > svg","rank":0,"decl":{"width":"20px","height":"20px"}},{"id":"jkmacw","sel":".node[data-node=\"address-input\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > section:nth-child(1) > button:nth-child(2) > svg:nth-child(3)","rank":2,"decl":{"width":"20px","height":"20px"}},{"id":"rlek74","sel":"span.section__count","rank":0,"decl":{"background-color":"var(--c-line)"}},{"id":"7iadhm","sel":"button.addr__btn","rank":0,"decl":{"margin-right":"-8px"}},{"id":"lugf9l","sel":"button.btn.btn--quiet:not(:disabled)","rank":0,"decl":{"padding-right":"16px","padding-left":"16px"}},{"id":"0abgnb","sel":".node[data-node=\"route-overview-planned\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > button:nth-child(1) > svg:nth-child(1)","rank":2,"decl":{"width":"24px"}},{"id":"71v2vy","sel":".node[data-node=\"route-overview-planned\"] button.icon-btn.icon-btn--float > svg","rank":1,"decl":{"width":"24px","height":"24px"}},{"id":"0lkbjm","sel":".node[data-node=\"destination-detail\"] button.map__adjust svg","rank":1,"decl":{"width":"18px","height":"18px"}},{"id":"t6w84c","sel":".node[data-node=\"destinations-list\"] span.bar__fact > svg","rank":1,"decl":{"width":"18px","height":"18px"}},{"id":"xsch0l","sel":".node[data-node=\"destination-detail\"] label.field:not(.field--filled) > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"edfj57","sel":".node[data-node=\"destinations-list\"] div.row:not(.row--completed):not(.row--failed):not(.row--locked):not(.row--disabled)","rank":1,"decl":{"padding-left":"12px","padding-right":"12px"}},{"id":"5pozjm","sel":".node[data-node=\"destinations-list\"] button.row__grip > svg","rank":1,"decl":{"width":"20px","height":"20px"}},{"id":"7q03ws","sel":".node[data-node=\"destinations-list\"] span.row__lead:not(.row__lead--lock)","rank":1,"decl":{"margin-right":"4px"}},{"id":"8o93fi","sel":".node[data-node=\"route-overview-late\"] button.icon-btn.icon-btn--float > svg","rank":1,"decl":{"width":"24px","height":"24px"}},{"id":"16xkk1","sel":".node[data-node=\"route-action-menu\"] > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > section:nth-child(2) > div:nth-child(3) > div:nth-child(4)","rank":2,"decl":{"margin-top":"8px"}},{"id":"3sb50v","sel":".node[data-node=\"driver-code\"] span.row__icon > svg","rank":1,"decl":{"width":"18px","height":"18px"}}],"icons":[],"texts":[],"mode":"light","th":{"hw":null,"bw":null,"sw":null,"hls":null,"rs":null,"rm":null,"rl":null,"ts":100,"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"pstk":null,"pw":null,"ptx":null,"bd":"#0f4835"},"semFix":true,"semFix2":true,"userPresets":[{"id":"rh0u8m","name":"one","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"ui":{"outlines":false,"iconBox":false,"noticeOutline":true,"noticeEdge":true},"colors":{"--c-text-1":"#0f1626","--c-text-2":"#535966","--c-text-3":"#636975","--c-bg":"#f5f8fa","--c-surface":"#ffffff","--c-surface-2":"#f3f3f4","--c-line":"#e7e8e9","--c-line-strong":"#d4d5d8","--c-primary":"#1e3a8a","--c-primary-soft":"#e4e7f1","--c-action":"#3e8901","--c-action-press":"#387b01","--c-on-action":"#f7f9fc","--c-success":"#80bf00","--c-success-soft":"#f0f8e1","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#ff6400","--c-warning-soft":"#fff1e6","--c-nav-bg":"#0b3b47","--c-nav-ink":"#f7f9fc","--c-nav-ink-2":"#99adb4","--c-pin":"#ff6400","--c-route":"#3f7fe8","--c-route-done":"#b9c3dc","--c-map-land":"#eef2f7","--c-map-road":"#ffffff","--c-map-water":"#c9dcf8","--c-map-park":"#dff0d2","--c-control":"#1e3a8a","--c-on-control":"#ffffff","--c-pressed":"#e8f2f7"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"700","body-l":"700","body":"700","body-strong":"600","caption":"700","caption-strong":"600","label":"600","overline":"600"},"radii":[4,8,6,8,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"oevjab","name":"two","mode":"light","iconSet":{"set":"phosphor","weight":"bold"},"colors":{"--c-text-1":"#0f1b3d","--c-text-2":"#3f4d78","--c-text-3":"#5d6a8f","--c-bg":"#f2f5fc","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#1e3a8a","--c-primary-soft":"#e0e8fb","--c-action":"#2563eb","--c-action-press":"#1d4ed8","--c-on-action":"#ffffff","--c-success":"#16a34a","--c-success-soft":"#dcf5e4","--c-danger":"#e11d48","--c-danger-soft":"#fde4ea","--c-warning":"#db4d00","--c-warning-soft":"#fbeae0","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"700","title-l":"700","title-m":"700","headline":"700","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,6,16,24],"ts":110,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":-1,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.35px","title-l":"-0.29px","title-m":"-0.22px","headline":"-0.19px","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}},{"id":"1m2gvw","name":"three","mode":"light","iconSet":{"set":"mdi","weight":"regular"},"colors":{"--c-text-1":"#0f1b3d","--c-text-2":"#3f4d78","--c-text-3":"#5d6a8f","--c-bg":"#f2f5fc","--c-surface":"#ffffff","--c-surface-2":"#e6ecf9","--c-line":"#dbe3f4","--c-line-strong":"#c0cde8","--c-primary":"#2c65d8","--c-primary-soft":"#e6edfa","--c-action":"#037219","--c-action-press":"#036717","--c-on-action":"#f7f9fc","--c-success":"#80bf00","--c-success-soft":"#f0f8e1","--c-danger":"#d64f4f","--c-danger-soft":"#fbecec","--c-warning":"#e8590c","--c-warning-soft":"#fcebe2","--c-nav-bg":"#0f1f4d","--c-nav-ink":"#ffffff","--c-nav-ink-2":"#a9b8e0","--c-pin":"#3b82f6","--c-route":"#2f5fd0","--c-route-done":"#c0cde8","--c-map-land":"#eaf0fa","--c-map-road":"#ffffff","--c-map-water":"#cfe0fb","--c-map-park":"#daf0dc","--c-control":"#2563eb","--c-on-control":"#ffffff"},"weights":{"display":"600","title-l":"600","title-m":"600","headline":"600","body-xl":"500","body-l":"500","body":"500","body-strong":"700","caption":"500","caption-strong":"700","label":"700","overline":"700"},"radii":[4,8,6,16,24],"ts":100,"th":{"shOn":true,"shK":100,"shB":100,"glOn":false,"glK":100,"glB":100,"pc":null,"pz":100,"pnum":true,"pout":false,"psh":false,"hls":null,"pstk":null,"pw":null,"ptx":null},"ls":{"display":"-0.64px","title-l":"-0.52px","title-m":"-0.4px","headline":"normal","body-xl":"normal","body-l":"normal","body":"normal","body-strong":"normal","caption":"normal","caption-strong":"normal","label":"normal","overline":"0.84px"}}],"ppSeed":1,"bpSeed":1,"iconSet":{"set":"mdi","weight":"regular"},"presetOn":"rh0u8m","defV":8,"ui":{"outlines":false,"iconBox":false,"noticeOutline":true,"noticeEdge":true}};
  const blank0 = () => {
    const st = defaultStyles();
    st.forEach(x => { const v = PRESET.styles[x.id]; if (v) x.value = Object.assign({}, x.value, { size: v[0], weight: String(v[1]), lh: v[2], ls: v[3] }); });   // orig keeps the shipped scale (Reset style, type-size slider)
    const tokens = { '--r-pin': { value: 'var(--r-md)' }, '--r-sheet': { value: 'var(--r-xl)' } };
    Object.keys(PRESET.tokens).forEach(k => { tokens[k] = { value: PRESET.tokens[k] }; });
    const labels = defaultLabels(); RSCALE.forEach(r => { labels['--r-' + r[0]] = r[0] + ' · ' + parseFloat(PRESET.tokens['--r-' + r[0]]); });
    return { v: 2, tokens, custom: defaultCustom(), hidden: [], labels, styles: st, delKeys: [], binds: PROJECT_BINDS.map(b => Object.assign({}, b)), rules: [], icons: [], texts: [],
             mode: PRESET.mode, th: Object.assign({}, PRESET.th), semFix: true, semFix2: true,
             userPresets: JSON.parse(JSON.stringify(PROJECT_PRESETS)), ppSeed: 1, bpSeed: 1 };
  };
  const blank = () => Object.assign(blank0(), JSON.parse(JSON.stringify(SHARED_DEFAULT)));
  let S;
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
  let RDB: ClaudeDb | null = null, remoteOK = false, lastRemote = '', remoteBusy = false, remoteT = 0, remoteDirty = false;
  const withTimeout = <V>(p: Promise<V>, ms: number) => Promise.race([p, new Promise<undefined>(r => setTimeout(() => r(undefined), ms))]);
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
    clearTimeout(remoteT); remoteT = window.setTimeout(pushRemote, 700);
    if (!H.skip) { clearTimeout(H.t); H.t = window.setTimeout(histRecord, 400); }   // a burst of changes (a slider drag) is one undo step
  };
  const saveNow = async () => {
    clearTimeout(saveT); clearTimeout(remoteT);
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* */ }
    for (let i = 0; i < 20 && remoteBusy; i++) await new Promise(r => setTimeout(r, 100));
    await pushRemote();
  };
  /* Quick swatches for every colour role (one column per hue). Status colours keep their own controls. */
  const C_KEYS = ["text-1", "text-2", "text-3", "bg", "surface", "surface-2", "line", "line-strong", "primary", "primary-soft", "action", "action-press", "on-action", "success", "success-soft", "danger", "danger-soft", "warning", "warning-soft", "nav-bg", "nav-ink", "nav-ink-2", "pin", "route", "route-done", "map-land", "map-road", "map-water", "map-park"].map(k => '--c-' + k);
  const SWATCH_SETS = [
    { light: '#1e2b48 #5a6888 #677189 #f4f7fb #ffffff #f0f3f9 #e7e9f0 #d3d8e4 #333e94 #ebedf8 #80bf00 #77b100 #ffffff #80bf00 #f0f8e1 #d64f4f #fbecec #ff6400 #fff1e6 #1e2b48 #ffffff #9aa6c4 #ff6400 #3f7fe8 #b9c3dc #eef2f7 #ffffff #c9dcf8 #dff0d2'.split(' ') },
    { light: '#0b2a33 #3d6470 #5f7f89 #eef8fa #ffffff #e2f1f4 #d5e8ec #b9d6dc #0b7a8c #dcf1f4 #0fa3a3 #0c8a8a #ffffff #1aa36f #def5ea #d9485f #fbe8eb #f59e0b #fff3d9 #0b3b47 #ffffff #9fc7d0 #ff7a59 #1d7fd1 #b5d3dc #e3f1f3 #ffffff #bfe3f5 #d3efdd'.split(' ') },
    { light: '#12261b #46604f #627a6a #f3f8f4 #ffffff #e8f1ea #dce8df #c2d6c8 #14532d #dcefe2 #166534 #14532d #ffffff #16a34a #dcf5e4 #d64f4f #fbecec #f59e0b #fff3d9 #0f2e1d #ffffff #a8c4b2 #15803d #2f7d5b #b9d3c3 #eaf3ec #ffffff #c9e0f0 #d3ecd9'.split(' ') },
    { light: '#0f1b3d #3f4d78 #5d6a8f #f2f5fc #ffffff #e6ecf9 #dbe3f4 #c0cde8 #1e3a8a #e0e8fb #2563eb #1d4ed8 #ffffff #16a34a #dcf5e4 #e11d48 #fde4ea #f59e0b #fff1d1 #0f1f4d #ffffff #a9b8e0 #3b82f6 #2f5fd0 #c0cde8 #eaf0fa #ffffff #cfe0fb #daf0dc'.split(' ') },
    { light: '#0b2540 #3d5a7a #5a7694 #eef7ff #ffffff #e1f0fd #d3e7f8 #b3d4f0 #0284c7 #d9eefc #0a84d6 #0870b8 #ffffff #16a34a #dcf5e4 #e11d48 #fde4ea #f59e0b #fff1d1 #0369a1 #ffffff #bfe3fa #38bdf8 #0a84d6 #b3d4f0 #e6f3fc #ffffff #bfe3fb #d6efe0'.split(' ') },
  ];
  const curMode = () => 'light';
  /* status colours are semantic: they have their own controls */
  const SEM = ['--c-success', '--c-success-soft', '--c-danger', '--c-danger-soft', '--c-warning', '--c-warning-soft'];
  const P_RN = ['--r-xs', '--r-sm', '--r-md', '--r-lg', '--r-xl'];
  const P_SN = ['--shadow-card', '--shadow-float', '--shadow-lift', '--shadow-sheet', '--shadow-action'];
  const P_GRP = { display: 0, 'title-l': 0, 'title-m': 0, headline: 0, 'body-xl': 1, 'body-l': 1, body: 2, caption: 2, 'body-strong': 3, 'caption-strong': 3, label: 3, overline: 3 };
  /* ───────────────────────── Theme controls (Presets tab) ─────────────────────────
     Manual theme: colour roles (+ auto-readable text), type, corners, shadow and glow (independent),
     and user presets saved locally. null in S.th = "leave what is there". */
  const TH_DEF = () => ({ hw: null, bw: null, sw: null, hls: null, rs: null, rm: null, rl: null, ts: null, shOn: true, shK: 100, shB: 100, glOn: true, glK: 100, glB: 100, pc: null, pz: 100, pnum: true, pout: false, psh: false, pstk: null, pw: null, ptx: null, bd: null });
  const TH = () => S.th || (S.th = TH_DEF());
  const UP = () => S.userPresets || (S.userPresets = []);
  /* Layout switches (not part of a preset): grey outlines around surfaces, tinted tiles behind icons. They are classes on <html>, layout-switches.css reads them.
     The components panel (design-system kit on the board) is hidden per browser, only for the demo: it is not shared. */
  const UI_DEF = () => ({ outlines: false, iconBox: true, noticeOutline: false, noticeEdge: false });
  const UIS = () => S.ui || (S.ui = UI_DEF());
  const KIT_KEY = 'typeface:hideKit';
  const kitHidden = () => { try { return localStorage.getItem(KIT_KEY) !== '0'; } catch (e) { return true; } }; /* demo mode: hidden unless switched off */
  function applyUI() {
    const h = document.documentElement, u = UIS();
    h.classList.toggle('tf-outlines', !!u.outlines); h.classList.toggle('tf-icon-bare', u.iconBox === false); h.classList.toggle('tf-hide-kit', kitHidden());
    h.classList.toggle('tf-notice-outline', !!u.noticeOutline); h.classList.toggle('tf-notice-edge', !!u.noticeEdge);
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
    const t1 = okOn(d1) ? d1 : [INK_D, INK_L].map(ink => [ink, Math.min(ratio(ink, bg), ratio(ink, sf))] as [string, number]).sort((a, b) => b[1] - a[1])[0][0];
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
    corners: [['rs', 'Small (chips, tags)', 0, 12, 1, () => parseFloat(tokVal(TOKMAP['--r-xs'])), ' px'], ['rm', 'Medium (buttons, fields, cards)', 0, 24, 1, () => parseFloat(tokVal(TOKMAP['--r-md'])), ' px'], ['rl', 'Large (sheets)', 0, 48, 1, () => parseFloat(tokVal(TOKMAP['--r-xl'])), ' px']],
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
    return { id: uid(), name, mode: curMode(), iconSet: { set: ic.set, weight: ic.weight }, ui: { outlines: !!UIS().outlines, iconBox: UIS().iconBox !== false, noticeOutline: !!UIS().noticeOutline, noticeEdge: !!UIS().noticeEdge }, colors, weights, radii: P_RN.map(n => parseFloat(tokVal(TOKMAP[n]))), ts: t.ts, th: { shOn: t.shOn, shK: t.shK, shB: t.shB, glOn: t.glOn, glK: t.glK, glB: t.glB, pc: t.pc, pz: t.pz, pnum: t.pnum, pout: t.pout, psh: t.psh, hls: t.hls, pstk: t.pstk, pw: t.pw, ptx: t.ptx }, ls: (() => { const m = {}; S.styles.forEach(s => { if (s.id in P_GRP) m[s.id] = s.value.ls; }); return m; })() };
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
     and "one" is applied. The saved copy of "one" is replaced by the shipped one, so a changed default reaches browsers that saw an older one.
     The user's own presets stay. */
  const DEF_V = 8;   // 4: design-system shadows, Medium radius 8; 5: outlines off by default; 6: Medium radius 6, background #f5f8fa; 7: MDI icon set; 8: the 2026-12-02 export (Medium 6 / Large 8, pressed #e8f2f7, bare icons, notice outline + edge, dark green board)
  function adoptDefault() {
    S.defV = DEF_V;
    const one = PROJECT_PRESETS[0], PINS = ['pc', 'pz', 'pnum', 'pout', 'psh', 'pstk', 'pw', 'ptx'];
    PROJECT_PRESETS.forEach(pp => { if (!UP().some(x => x.id === pp.id)) UP().push(JSON.parse(JSON.stringify(pp))); });
    { const i = UP().findIndex(x => x.id === one.id); if (i >= 0) UP()[i] = JSON.parse(JSON.stringify(one)); }
    UP().forEach(u => { u.radii = one.radii.slice(); u.th = Object.assign({}, u.th); PINS.forEach(k => { u.th[k] = one.th[k]; }); });
    const p = UP().find(x => x.id === one.id) || one;
    S.mode = p.mode;
    Object.keys(p.colors).forEach(n => setTok(n, p.colors[n]));
    if (!('--c-pressed' in p.colors)) S.tokens['--c-pressed'] = null;   // a preset without a pressed colour uses the default
    S.styles.forEach(st => { if (st.id in p.weights) st.value.weight = String(p.weights[st.id]); if (p.ls && st.id in p.ls) st.value.ls = p.ls[st.id]; });
    P_RN.forEach((n, i) => setTok(n, p.radii[i] + 'px'));
    S.th = Object.assign(TH_DEF(), p.th, { ts: p.ts == null ? null : p.ts, bd: TH().bd });
    if (p.ts == null) S.styles.forEach(st => { if (st.scale && st.orig) { st.value.size = st.orig.size; st.value.lh = st.orig.lh; } });
    const pi = p.iconSet || { set: 'default', weight: 'regular' };
    S.iconSet = { set: pi.set || 'default', weight: pi.weight || 'regular' };
    S.ui = Object.assign(UI_DEF(), (p as { ui?: object }).ui || {}); S.presetOn = p.id;   // the preset's layout switches
    applyTheme();
  }
  function updateSaved(id) {
    const i = UP().findIndex(x => x.id === id); if (i < 0) return;
    const n = snapshot(UP()[i].name); n.id = id; UP()[i] = n; S.presetOn = id; commit();
  }
  function deleteSaved(id) { S.userPresets = UP().filter(x => x.id !== id); if (S.presetOn === id) S.presetOn = null; commit(); }

  function renderPresets() {
    const mode = curMode();
    const saved = '<div class="tf-sec"><h4>Saved presets</h4>' +
      '<div class="tf-saverow"><input class="tf-in" data-pn placeholder="Preset name" maxlength="32"><button class="tf-btn is-acc tf-save" data-act="save-preset">Save as Preset</button></div>' +
      (UP().length ? '<div class="tf-ulist">' + UP().map(p => '<div class="tf-urow' + (S.presetOn === p.id ? ' is-on' : '') + '"><span class="tf-udots">' +
        ['--c-bg', '--c-primary', '--c-action', '--c-nav-bg'].map(k => '<i style="background:' + p.colors[k] + '"></i>').join('') + '</span><b>' + esc(p.name) + '</b><span class="tf-grow"></span>' +
        '<button class="tf-btn" data-act="up-apply" data-v="' + p.id + '">Apply</button><button class="tf-btn" data-act="up-update" data-v="' + p.id + '" title="Overwrite this preset with the current settings">Update</button><button class="tf-btn is-danger" data-act="up-del" data-v="' + p.id + '" aria-label="Delete preset">Delete</button></div>').join('') + '</div>'
        : '<div class="tf-hint" style="margin-top:8px">Nothing saved yet. Tune the theme below, then save it.</div>') + '</div>';
    const rowFor = r => {
      const hex = getHex(r.tok), pr = readPair(r.id), q = ratio(pr[0], pr[1]);
      const list = r.quick || Array.from(new Set(SWATCH_SETS.map(p => p[mode][C_KEYS.indexOf(r.q || r.tok)])));
      const quick = list.map(h => '<button class="tf-qs' + (h === hex ? ' is-on' : '') + '" style="background:' + h + '" data-act="role" data-role="' + r.id + '" data-v="' + h + '" aria-label="' + h + '"></button>').join('');
      return '<div class="tf-crow"><div class="tf-clabel"><span>' + r.label + '</span><span class="tf-cchip" data-chip="' + r.id + '" style="background:' + pr[1] + ';color:' + pr[0] + '">Aa <small>' + q.toFixed(1) + '</small></span></div>' +
        '<div class="tf-cctl">' + quick + '<input type="color" class="tf-cpick" data-clr="' + r.id + '" value="' + hex + '" aria-label="' + r.label + ' colour"></div></div>';
    };
    const colors = '<div class="tf-sec"><h4>Colours</h4><div class="tf-hint">Pick a swatch or use the colour picker. Text colours adjust automatically to stay readable.</div>' + ROLES.filter(r => !r.grp).map(rowFor).join('') + '</div>' +
      '<div class="tf-sec"><h4>Status colours</h4><div class="tf-hint">Success follows the Primary Accent (done states, checkmarks) until you set it here.</div>' + ROLES.filter(r => r.grp === 'status').map(rowFor).join('') + '</div>';
    const bc = TH().bd || BOARD_DEF;
    const boardSec = '<div class="tf-sec"><h4>Board</h4><div class="tf-hint">The plane the screens lie on.</div><div class="tf-crow"><div class="tf-clabel"><span>Board background</span></div><div class="tf-cctl">' +
      ['#eceef2', '#ffffff', '#f4f7fb', '#dde2ea', '#c9d1dc', '#2b2d31', '#14171c'].map(h => '<button class="tf-qs' + (h === bc ? ' is-on' : '') + '" style="background:' + h + '" data-act="board" data-v="' + h + '" aria-label="' + h + '"></button>').join('') +
      '<input type="color" class="tf-cpick" data-boardclr value="' + bc + '" aria-label="Board background colour"></div></div>' +
      (TH().bd ? '<button class="tf-btn" data-act="board" data-v="" style="margin-top:8px">Reset board</button>' : '') + '</div>';
    const ic = ICS();
    const iconsSec = '<div class="tf-sec"><h4>Icon set</h4><div class="tf-seg" style="grid-template-columns:repeat(3,1fr)">' +
      [['default', 'Default'], ['phosphor', 'Phosphor'], ['mdi', 'MDI']].map(x => '<button class="' + (ic.set === x[0] ? 'is-on' : '') + '" data-act="iconset" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
      (ic.set === 'phosphor' ? '<div class="tf-seg" style="margin-top:6px;grid-template-columns:repeat(3,1fr)">' + ['regular', 'bold', 'fill'].map(w => '<button class="' + (ic.weight === w ? 'is-on' : '') + '" data-act="iconw" data-v="' + w + '">' + w[0].toUpperCase() + w.slice(1) + '</button>').join('') + '</div>' : '') +
      '<div class="tf-hint" style="margin-top:8px">' + (ic.set === 'default' ? 'Pick Phosphor or Material Design Icons to swap the whole set at once.' : 'Every icon is swapped for its ' + (ic.set === 'mdi' ? 'Material Design Icons' : 'Phosphor') + ' twin (flag → flag, check → check…).') + '</div></div>';
    const layoutSec = '<div class="tf-sec"><h4>Layout</h4>' +
      uiToggle('outlines', 'Soft outlines (cards, groups)', !!UIS().outlines) +
      uiToggle('iconBox', 'Tile behind icons (18px icon). Off: bare 24px icon', UIS().iconBox !== false) +
      uiToggle('noticeOutline', 'Outline on notices (banners, warnings)', !!UIS().noticeOutline) +
      uiToggle('noticeEdge', 'Bright left edge on notices', !!UIS().noticeEdge) +
      uiToggle('kit', 'Demo mode: hide the components panel (this browser)', kitHidden()) +
      '</div>';
    return saved + colors + boardSec + iconsSec + layoutSec +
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
    /* every pin: the numbered markers of the route maps and the drop pin of Destination Detail */
    const MARKS = ['.rm__svg .rm__mark', '.map__pin .map__mark'];
    const M = (...parts: string[]) => MARKS.map(m => parts.map(p => m + ' ' + p).join(',')).join(',');
    let o = '';
    if (t.pout) {
      o += M('path[fill="#FF6400" i]') + '{fill:#fff !important;stroke:' + stk + ' !important;stroke-width:' + (t.pw != null ? t.pw : 2.4) + 'px !important;stroke-opacity:1 !important}\n' +
           M('path[fill="#FFD8BF" i]') + '{fill:#fff !important;stroke:' + soft + ' !important;stroke-width:2.4px !important;stroke-opacity:1 !important}\n' +
           M('text[fill="#fff" i]', 'path[fill="#fff" i]') + '{fill:' + (t.ptx || c) + ' !important}\n' +
           M('text[fill="#BF4B00" i]') + '{fill:' + softInk + ' !important}\n';
    } else {
      o += M('path[fill="#FF6400" i]') + '{fill:' + c + ' !important}\n' +
           M('path[fill="#FFD8BF" i]') + '{fill:' + soft + ' !important}\n' +
           M('text[fill="#fff" i]', 'path[fill="#fff" i]') + '{fill:' + (t.ptx || ink) + ' !important}\n' +
           M('text[fill="#BF4B00" i]') + '{fill:' + softInk + ' !important}\n';
      o += M('path[stroke]') + '{stroke:' + stk + ' !important;stroke-opacity:1 !important;stroke-width:' + sw + 'px !important}\n';
    }
    if (t.pz !== 100) o += M('> path', '> text') + '{transform:scale(' + (t.pz / 100) + ')}\n';
    if (!t.pnum) o += M('text.rm__num') + '{display:none}\n';
    if (t.psh) o += MARKS.join(',') + '{filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}\n';
    return o;
  }
  function setPinText(hex) { TH().ptx = hex ? hex.toLowerCase() : null; commit(true); }
  function setPinStroke(hex) { TH().pstk = hex.toLowerCase(); commit(true); }
  function setPinColor(hex) { TH().pc = hex.toLowerCase(); setTok('--c-pin', hex.toLowerCase()); commit(true); }
  function refreshChips() {
    ROLES.forEach(r => { const el = $('[data-chip="' + r.id + '"]', bodyEl); if (!el) return; const pr = readPair(r.id); el.style.background = pr[1]; el.style.color = pr[0]; el.querySelector('small').textContent = ratio(pr[0], pr[1]).toFixed(1); });
  }
  const ui: { open: boolean; tab: 'presets' | 'options' } = { open: false, tab: 'presets' };

  /* ───────────────────────── CSSOM + normalisers ───────────────────────── */
  let _rules = null;
  function RULES() {
    if (_rules) return _rules;
    _rules = [];
    const walk = list => { for (const r of list) { if (r instanceof CSSStyleRule) _rules.push(r); else if (r.cssRules && !(r instanceof CSSStyleRule)) walk(r.cssRules); } };
    for (const ss of document.styleSheets) {
      if (ss.ownerNode && (ss.ownerNode as Element).id === 'tf-style') continue;
      try { walk(ss.cssRules); } catch (e) { /* cross-origin */ }
    }
    return _rules;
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

  /* ───────────────────────── tokens ───────────────────────── */
  const TOKEN_RE = /^--(c|sp|r|shadow)-/;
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
  const tokVal = t => S.tokens[t.name] && S.tokens[t.name].value != null ? S.tokens[t.name].value : t.def;
  const isHidden = t => S.hidden.indexOf(t.name) > -1;
  const roots = () => $$('.r4m-next');

  function discoverTokens() {
    const found = new Map();
    for (const r of roots()) {
      for (const p of Array.from<string>(r.style)) if (TOKEN_RE.test(p) && !found.has(p)) found.set(p, r);
    }
    const first = roots()[0];
    if (first) for (const r of RULES()) {
      let m = false; try { m = first.matches(r.selectorText); } catch (e) { /* */ }
      if (m) for (const p of Array.from<string>(r.style)) if (TOKEN_RE.test(p) && !found.has(p)) found.set(p, first);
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


  /* ───────────────────────── text styles ───────────────────────── */
  const TS_PROPS = { family: 'font-family', size: 'font-size', weight: 'font-weight', lh: 'line-height', ls: 'letter-spacing', tt: 'text-transform' };
  const WEIGHTS = { 100: 'Thin', 200: 'Extralight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold', 800: 'Extrabold', 900: 'Black' };
  const firstFamily = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
  const byId = id => S.styles.find(s => s.id === id);
  const byKey = {};
  const reindex = () => { for (const k in byKey) delete byKey[k]; S.styles.forEach(s => { if (s.key) byKey[s.key] = s; }); };
  const parseRGBA = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  let queue = new Set<Element>(), qTimer = 0;
  function enqueue(node) {
    if (node.nodeType !== 1) return;
    queue.add(node);
    if (!qTimer) qTimer = window.setTimeout(drain, 60);
  }
  function drain() {
    qTimer = 0;
    queue = new Set<Element>();
    applyIcons();
  }



  /* ───────────────────────── CSS emit ───────────────────────── */
  let styleEl;
  /* The board: the plane the screens lie on (grey with a dot grid). Not a design token of the screens, so it is its own setting. */
  const BOARD_DEF = '#eceef2';
  const boardCSS = () => {
    const c = TH().bd; if (!c) return '';
    const dot = lum(c) > .5 ? 'rgba(30,43,72,.07)' : 'rgba(255,255,255,.07)';
    let o = 'html .board.board{background-color:' + c + ' !important;background-image:radial-gradient(circle,' + dot + ' 0.75px,rgba(0,0,0,0) 1.25px) !important}\n';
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
    // text styles: the components read --ts-<style>-<prop>; binds (older saved overrides) attach a style to a selector
    const tsVars = S.styles.filter(s => !s.custom).map(s => Object.keys(TS_PROPS).map(k => '--ts-' + s.id + '-' + k + ':' + s.value[k]).join(';')).join(';');
    if (tsVars) out += STRONG + ',' + STRONG + ' *{' + tsVars + '}\n';
    for (const b of S.binds.slice().sort((x, y) => x.rank - y.rank)) {
      const st = byId(b.ts); if (!st) continue;
      out += b.sel + '{' + Object.keys(TS_PROPS).map(k => TS_PROPS[k] + ':var(--ts-' + st.id + '-' + k + ') !important').join(';') + '}\n';
    }
    out += pinCSS();
    applyUI();
    out += boardCSS();
    const bare = UIS().iconBox === false;   // bare icons: 24px everywhere, so hand-set icon sizes (stored rules on an svg) do not apply, except clear buttons, map controls and header facts
    const KEEP_SZ = /clear|map__adjust|bar__fact/;
    S.rules.slice().sort((a, b) => a.rank - b.rank).forEach(r => {
      const skipSz = bare && /svg/.test(r.sel) && !KEEP_SZ.test(r.sel);
      const d = Object.keys(r.decl).filter(p => !(skipSz && (p === 'width' || p === 'height'))).map(p => p + ':' + r.decl[p] + ' !important').join(';');
      if (d) out += r.sel + '{' + d + '}\n';
    });
    styleEl.textContent = out;
  }
  const cssForExport = () => '/* Typeface export */\n' + styleEl.textContent

  /* ───────────────────────── token-aware lookups ───────────────────────── */

  /* ───────────────────────── apply + save ───────────────────────── */
  function commit(noRender?: boolean) { emitCSS(); save(); if (!noRender) scheduleRender(); }

  /* ───────────────────────── UI shell ───────────────────────── */
  const ICON = {
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  };
  let root, panel, bodyEl, gear;

  function build() {
    const css = document.createElement('style'); css.id = 'tf-css'; css.textContent = typefaceCss; document.head.appendChild(css);
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'tf-style'; document.head.appendChild(styleEl); }
    root = document.createElement('div'); root.id = 'tf-root';
    root.innerHTML =
      '<button class="tf-gear" aria-pressed="false" aria-label="Settings" title="Settings — presets">' + ICON.gear + '</button>' +
      '<div class="tf-panel" role="dialog" aria-label="Typeface">' +
        '<div class="tf-head">' +
          '<button class="tf-tab is-on" data-act="tab" data-v="presets">Presets</button>' +
          '<button class="tf-tab" data-act="tab" data-v="options">Options</button>' +
        '</div>' +
        '<div class="tf-body"></div>' +
        '<div class="tf-foot"><button class="tf-btn" data-act="export">Export CSS / JSON</button><span class="tf-grow" style="flex:1"></span><button class="tf-btn is-danger" data-act="reset-all">Reset all</button></div>' +
      '</div>';
    document.body.appendChild(root);
    kitBtn = $('.tf-kit', root); gear = $('.tf-gear', root); panel = $('.tf-panel', root); bodyEl = $('.tf-body', root);
    ['keydown', 'keyup', 'wheel', 'pointerdown', 'mousedown', 'click', 'dblclick', 'contextmenu'].forEach(ev => root.addEventListener(ev, e => {
      if (ev === 'keydown' && e.key === 'Escape') return;
      e.stopPropagation();
    }));
    gear.addEventListener('click', () => setOpen(!ui.open));
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKey);
    if (!probe) mkProbe();
  }
  function setOpen(v) {
    ui.open = v;
    panel.classList.toggle('is-open', v); gear.setAttribute('aria-pressed', v);
    if (v) { placeUI(); render(); }
  }
  function placeUI() {
    gear.style.right = '12px'; panel.style.right = '12px'; if (kitBtn) kitBtn.style.right = '56px';
  }
  let rT = 0;
  function scheduleRender() { if (rT) return; rT = requestAnimationFrame(() => { rT = 0; render(); }); }
  function render() {
    if (!ui.open) return;
    const top = bodyEl.scrollTop;
    root.querySelectorAll('.tf-tab').forEach(t => t.classList.toggle('is-on', t.dataset.v === ui.tab));
    bodyEl.innerHTML = ui.tab === 'options' ? renderOptions() : renderPresets();
    bodyEl.scrollTop = top;
  }
  /* Options tab: every design fix of the prototype as a switch, grouped by where it came from. */
  function renderOptions() {
    let h = '<div class="tf-sec"><div class="tf-hint">Design fixes applied on top of the screens. Each one can be switched off to see the screens without it. Hover a row for the details.</div>' +
      '<div class="tf-saverow" style="margin-top:8px"><button class="tf-btn" data-act="opt-reset">Reset to defaults</button></div></div>';
    for (const source of OPTION_SOURCES) {
      const list = OPTIONS.filter(o => o.source === source);
      if (!list.length) continue;
      const on = list.filter(o => optionState[o.id]).length;
      h += '<div class="tf-sec"><h4>' + esc(source) + ' <span class="tf-hint">' + on + ' of ' + list.length + ' on</span><span style="flex:1"></span>' +
        '<button class="tf-btn" data-act="opt-all" data-v="' + esc(source) + '|1">All on</button><button class="tf-btn" data-act="opt-all" data-v="' + esc(source) + '|0">All off</button></h4>';
      for (const o of list) {
        const isOn = !!optionState[o.id];
        h += '<div class="tf-trow tf-opt" title="' + esc(o.description) + '"><span>' + esc(o.label) + '</span>' +
          '<button class="tf-switch' + (isOn ? ' is-on' : '') + '" role="switch" aria-checked="' + isOn + '" data-act="opt" data-v="' + esc(o.id) + '"><i></i></button></div>';
      }
      h += '</div>';
    }
    return h;
  }

  /* ───────────────────────── events ───────────────────────── */
  function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.act, v = b.dataset.v;
    switch (a) {
      case 'tab': ui.tab = v === 'options' ? 'options' : 'presets'; render(); break;
      case 'opt': setOption(v, !optionState[v]); render(); break;
      case 'opt-all': { const [source, on] = v.split('|'); setOptionsOf(source as (typeof OPTION_SOURCES)[number], on === '1'); render(); break; }
      case 'opt-reset': resetOptions(); render(); break;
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
      case 'export': showExport(); break;
      case 'reset-all': if (confirm('Reset every Typeface edit (tokens, text styles, overrides)?')) resetAll(); break;
    }
  }
  function onChange(e) {
    const t = e.target;
    if (t.dataset.clr || t.hasAttribute('data-boardclr') || t.hasAttribute('data-pinclr') || t.hasAttribute('data-pinstroke') || t.hasAttribute('data-pintext')) render();
  }
  function onInput(e) {
    const t = e.target;
    if (t.dataset.th) { const k = t.dataset.th, d = sliderDef(k); TH()[k] = +t.value; applyTheme(); commit(true); const b = $('[data-thv="' + k + '"]', bodyEl); if (b) b.textContent = t.value + d[6]; return; }
    if (t.dataset.clr) { setRole(t.dataset.clr, t.value); refreshChips(); return; }
    if (t.hasAttribute('data-boardclr')) { setBoard(t.value); return; }
    if (t.hasAttribute('data-pinstroke')) { setPinStroke(t.value); return; }
    if (t.hasAttribute('data-pintext')) { setPinText(t.value); return; }
    if (t.hasAttribute('data-pinclr')) { setPinColor(t.value); const ch = $('[data-pinchip]', bodyEl), ink = inkFor(t.value); if (ch) { ch.style.background = t.value; ch.style.color = ink; ch.querySelector('small').textContent = ratio(ink, t.value).toFixed(1); } }
  }
  function onKey(e) {
    const t = e.target;
    if (e.key === 'Enter' && t.dataset && t.dataset.pn !== undefined) { savePreset(); return; }
    if (e.key === 'Enter' && t.tagName === 'INPUT') { t.blur(); return; }
  }
  function restoreState(json) {
    S = Object.assign(blank(), JSON.parse(json));
    root && root.setAttribute('data-mode', S.mode);
    discoverTokens(); applyIcons(); emitCSS(); save();
    render();
  }
  function resetAll() {
    S = blank(); adoptDefault();
    try { localStorage.removeItem(KEY); } catch (e) { /* */ }
    save();   // the shared copy is reset too
    discoverTokens(); applyIcons(); emitCSS(); render();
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
      const a = (e.target as HTMLElement).dataset.m;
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

  /* Esc closes the panel; Ctrl/Cmd+Z / Ctrl+Shift+Z / Ctrl+Y step through the undo history */
  function bindKeys() {
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.open) setOpen(false); });
    document.addEventListener('keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const k = e.key.toLowerCase(); if (k !== 'z' && k !== 'y') return;
      const t = e.target as HTMLElement; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;   // fields keep their own text undo
      e.preventDefault(); histStep(k === 'y' || e.shiftKey ? 1 : -1);
    }, true);
    addEventListener('resize', () => placeUI());
  }

  const svgSig = svg => svg.getAttribute('data-tf-od') || Array.from<Element>(svg.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse')).map(p => p.getAttribute('d') || p.outerHTML).join('|');
  function restoreIcon(svg) {
    const o = svg.getAttribute('data-tf-orig'); if (!o) return;
    try { const d = JSON.parse(o); svg.innerHTML = d.html; ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'viewBox'].forEach(a => { if (d[a] == null) svg.removeAttribute(a); else svg.setAttribute(a, d[a]); }); } catch (e) { /* */ }
    if (svg.hasAttribute('data-tf-fs')) { svg.style.removeProperty('fill'); svg.removeAttribute('data-tf-fs'); }
    ['data-tf-orig', 'data-tf-od', 'data-tf-ph', 'data-tf-vdots'].forEach(a => svg.removeAttribute(a));
  }
  /* Global icon sets (Phosphor, Material Design Icons): data files are loaded on demand; each glyph is matched to its twin by meaning */
  const ICON_SETS = { phosphor: { g: '__tfPhosphor', label: 'Phosphor' }, mdi: { g: '__tfMdi', label: 'MDI' } };
  const ICON_DATA = {}, ICON_LOADING = {};
  function loadIconSet(set) {
    const def = ICON_SETS[set];
    if (window[def.g]) { ICON_DATA[set] = window[def.g]; return Promise.resolve(ICON_DATA[set]); }
    if (ICON_LOADING[set]) return ICON_LOADING[set];
    ICON_LOADING[set] = (set === 'mdi' ? import('./mdi') : import('./phosphor')).then(m => { window[def.g] = ICON_DATA[set] = m.default; return ICON_DATA[set]; }, e => { ICON_LOADING[set] = null; throw e; });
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
    if (svg.getAttribute('data-tf-ph') === key) return;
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
   // horizontal "more" dots are vertical in this app (patches.css rotates them)
  }
  function applyIcons() {
    const c = ICS(), on = c.set !== 'default', key = on ? iconKey(c) : '';
    $$('svg[data-tf-ph]').forEach(sv => { if (sv.getAttribute('data-tf-ph') !== key) restoreIcon(sv); });
    if (on) {
      if (!ICON_DATA[c.set]) { loadIconSet(c.set).then(applyIcons).catch(() => { /* offline: keep the default set */ }); return; }
      const todo = $$('.r4m-next svg').filter(sv => !sv.closest('#tf-root') && sv.getAttribute('data-tf-ph') !== key);
      const infos = todo.map(sv => { const cs = getComputedStyle(sv); return { stroke: cs.stroke, color: cs.color }; });   // read first, write after
      todo.forEach((sv, i) => paintSet(sv, c, infos[i]));
    }
  }
  function setIconSet(set: string, weight?: string) {
    const c = ICS(); if (set) c.set = set; if (weight) c.weight = weight;
    applyIcons(); commit(true); render();
  }
  /* ───────────────────────── boot ───────────────────────── */
  /* state saved by older versions */
  function migrate() {
    if (!S.bpSeed) { S.bpSeed = 1; PROJECT_BINDS.forEach(b => { if (!S.binds.some(x => x.sel === b.sel)) S.binds.push(Object.assign({}, b)); }); save(); }   // project defaults reach states saved before they existed
    if (!S.semFix) { SEM.forEach(n => { delete S.tokens[n]; }); S.semFix = true; }
    if (!S.semFix2) { S.semFix2 = true; const a = S.tokens['--c-action'] && S.tokens['--c-action'].value; if (a && /^#[0-9a-f]{6}$/i.test(a) && a.toLowerCase() !== '#80bf00') { S.tokens['--c-success'] = { value: a }; S.tokens['--c-success-soft'] = { value: mix(a, '#ffffff', .88) }; } }   // earlier palettes recoloured success / warning / danger: restore the originals
  }
  function boot() {
    migrate();
    build();
    discoverTokens();
    if (S.defV !== DEF_V) { adoptDefault(); discoverTokens(); save(); }
    reindex();
    emitCSS();
    bindKeys();
    new MutationObserver(muts => {
      for (const m of muts) {
        for (const n of m.addedNodes) if (n.nodeType === 1 && !(root && root.contains(n)) && n !== probe) enqueue(n);
      }
      if (ui.open) placeUI();
    }).observe(document.body, { childList: true, subtree: true });
    enqueue(document.body);
    histRecord();   // the starting point of the undo history
    window.__typeface = { state: () => S, open: () => setOpen(true), css: cssForExport };
  }
  function waitReady(n) {
    if ($('.r4m-next') || n > 80) return loadRemote().then(boot);
    setTimeout(() => waitReady(n + 1), 150);
  }
  /* The saved theme is plain CSS (custom properties): write it at once, before the app paints its first frame.
     Only the panel and the token discovery wait for the screens (waitReady → boot). */
  function paintEarly() {
    migrate();
    styleEl = document.createElement('style'); styleEl.id = 'tf-style'; document.head.appendChild(styleEl);
    mkProbe();
    TOK = Object.keys(S.tokens).filter(n => S.tokens[n] && S.tokens[n].value != null).map(n => ({ name: n, kind: kindOfName(n), group: '', def: '' }))
      .concat(S.custom.map(c => ({ name: c.name, kind: c.kind, group: c.group, def: c.value, custom: true })));
    TOKMAP = {}; TOK.forEach(t => { TOKMAP[t.name] = t; });
    if (S.defV !== DEF_V) { adoptDefault(); save(); }
    emitCSS();
  }
  paintEarly();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => waitReady(0)); else waitReady(0);
}
