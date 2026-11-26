window.lintSheet = () => {
    const rgba = (s) => {
        const cm = (s || '').match(/color\(srgb ([^)]+)\)/);
        if (cm) {
            const q = cm[1].split(/[ /]+/).filter(Boolean).map(Number);
            return [q[0] * 255, q[1] * 255, q[2] * 255, q[3] === undefined ? 1 : q[3]];
        }
        const m = (s || '').match(/rgba?\(([^)]+)\)/);
        if (!m) return [0, 0, 0, 0];
        const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
        return [p[0], p[1], p[2], p[3] === undefined ? 1 : p[3]];
    };
    const hsl = ([r, g, b]) => {
        r /= 255; g /= 255; b /= 255;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
        if (mx === mn) return [0, 0, l];
        const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return [h * 60, s, l];
    };
    const shown = (el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
    };
    const fullyShown = (el, stop) => {
        for (let e = el; e && e !== stop; e = e.parentElement) if (+getComputedStyle(e).opacity < 0.05) return false;
        return shown(el);
    };
    const boxed = (el) => {
        const cs = getComputedStyle(el);
        const bw = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth);
        const bc = rgba(cs.borderTopColor);
        const border = bw > 0 && bc[3] > 0.08 && cs.borderTopStyle !== 'none';
        const bg = rgba(cs.backgroundColor)[3] > 0.04 || cs.backgroundImage !== 'none';
        return { border, bg, radius: parseFloat(cs.borderTopLeftRadius) || 0 };
    };
    const interactive = (el) => /^(BUTTON|INPUT|TEXTAREA|SELECT|A|LABEL)$/.test(el.tagName) || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'switch';
    const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const lines = (el) => {
        const tops = [];
        for (const n of el.childNodes) {
            if (n.nodeType !== 3 || !n.textContent.trim()) continue;
            const r = document.createRange();
            r.selectNodeContents(n);
            for (const q of r.getClientRects()) if (q.width > 1 && !tops.some((t) => Math.abs(t - q.top) < 4)) tops.push(q.top);
        }
        return tops.length;
    };
    const textRect = (el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        return r.getBoundingClientRect();
    };
    const items = window.__lintItems || [...document.querySelectorAll('#sheet > div > div, .node')];
    return items.map((item) => {
        const label = item.firstElementChild?.textContent || '';
        const id = item.dataset?.node || label.split(' · ')[0];
        const screen = item.querySelector('.phone__screen');
        const issues = [];
        const add = (rule, el, detail) => {
            const t = (el.innerText || el.getAttribute('aria-label') || el.className?.baseVal || el.className || el.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 40);
            const key = rule + t + detail;
            if (!issues.some((i) => i.key === key)) issues.push({ key, rule, el: t, detail });
        };
        if (!screen) return { id, issues: [{ rule: 'render', el: '', detail: 'no screen' }], buttons: [] };
        const sr = screen.getBoundingClientRect();
        const scrims = [...screen.querySelectorAll('*')].filter((e) => {
            if (/scrim/i.test(e.className?.toString() || '')) return true;
            const cs = getComputedStyle(e);
            if (!/absolute|fixed/.test(cs.position) || e.children.length) return false;
            const r = e.getBoundingClientRect();
            const a = rgba(cs.backgroundColor)[3];
            return r.width * r.height > sr.width * sr.height * 0.85 && a > 0.15 && a < 0.9;
        });
        const scrim = scrims[scrims.length - 1];
        const front = (e) => !scrim || (scrim.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING && !scrim.contains(e));
        const all = [...screen.querySelectorAll('*')].filter((e) => !e.closest('svg') && !e.closest('.phone__island,.phone__home,.status-bar,.statusbar') && front(e) && fullyShown(e, screen));

        for (const el of all) {
            const cs = getComputedStyle(el);
            const txt = ownText(el);
            if (!txt) continue;
            const r = el.getBoundingClientRect();
            if (r.bottom < sr.top || r.top > sr.bottom) continue;
            const ox = cs.overflowX;
            if (el.scrollWidth > el.clientWidth + 1 && (cs.textOverflow === 'ellipsis' || ox === 'hidden' || ox === 'clip')) add('5 text-fit', el, cs.textOverflow === 'ellipsis' ? 'ellipsis' : 'clipped');
            if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none' && el.scrollHeight > el.clientHeight + 1) add('5 text-fit', el, 'line-clamp cut');
            const btn = el.closest('button,[role=button],.chip,.seg__item,.tab,.pill');
            if (btn && screen.contains(btn) && lines(el) > 1) add('5 text-fit', el, btn.getBoundingClientRect().height <= 64 ? 'label wraps' : 'row text wraps');
            const tr = textRect(el);
            if (btn && screen.contains(btn) && tr.width > 0) {
                const bcs = getComputedStyle(btn);
                const sides = parseFloat(bcs.borderLeftWidth) > 0 && parseFloat(bcs.borderRightWidth) > 0 && rgba(bcs.borderLeftColor)[3] > 0.08;
                const fill = rgba(bcs.backgroundColor)[3] > 0.04 || bcs.backgroundImage !== 'none';
                const brr = btn.getBoundingClientRect();
                if ((sides || fill) && brr.height <= 64) {
                    const gap = Math.min(tr.left - brr.left, brr.right - tr.right);
                    if (gap < 8) add('7 inset', el, `text ${Math.round(gap)}px from edge`);
                }
            }
            const scroller = (() => { for (let e = el.parentElement; e && e !== screen; e = e.parentElement) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowX)) return true; } return false; })();
            if (!scroller && tr.width > 0 && tr.bottom > sr.top && tr.top < sr.bottom && (tr.right > sr.right + 1 || tr.left < sr.left - 1)) add('5 text-fit', el, 'off screen');
            let box = el.parentElement;
            while (box && box !== screen && !(boxed(box).border || boxed(box).bg)) box = box.parentElement;
            if (!scroller && box && box !== screen && tr.width > 0) {
                const br = box.getBoundingClientRect();
                if (tr.right > br.right + 2 || tr.left < br.left - 2) add('5 text-fit', el, 'overflows its box');
            }
        }

        for (const el of all) {
            const b = boxed(el);
            if (!b.bg) continue;
            const r = el.getBoundingClientRect();
            if (r.width < 24 || r.height < 20) continue;
            const c = rgba(getComputedStyle(el).backgroundColor);
            if (c[3] < 0.6) continue;
            const [h, s, l] = hsl(c);
            if (!(h >= 70 && h <= 160 && s > 0.35 && l > 0.2 && l < 0.7)) continue;
            for (const t of [el, ...el.querySelectorAll('*')]) {
                if (t.closest('svg') && t.tagName !== 'svg') continue;
                if (!fullyShown(t, screen)) continue;
                const hasText = t.tagName === 'svg' || ownText(t);
                if (!hasText) continue;
                const inner = t.parentElement && t !== el ? t.parentElement.closest('*') : null;
                const own = rgba(getComputedStyle(t).backgroundColor);
                if (t !== el && own[3] > 0.6) continue;
                const col = rgba(getComputedStyle(t).color);
                if (!(col[0] > 230 && col[1] > 230 && col[2] > 230)) { add('6 white-on-green', t, `rgb(${col.slice(0, 3).join(',')}) on rgb(${c.slice(0, 3).join(',')})`); break; }
            }
        }

        const btns = all.filter((e) => {
            if (!(e.tagName === 'BUTTON' || e.getAttribute('role') === 'button')) return false;
            const b = boxed(e);
            const r = e.getBoundingClientRect();
            return (b.border || b.bg) && r.width >= 56 && r.height >= 28 && r.height <= 64 && (e.innerText || '').trim().length > 0 && !e.parentElement.closest('button');
        });
        const binfo = btns.map((e) => {
            const r = e.getBoundingClientRect();
            return { e, r, h: Math.round(r.height), rad: Math.round(boxed(e).radius), t: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 30) };
        });
        const anc = (a, b) => {
            let pa = a.e.parentElement;
            for (let i = 0; i < 4 && pa; i++, pa = pa.parentElement) if (pa.contains(b.e)) return true;
            return false;
        };
        const used = new Set();
        for (const a of binfo) {
            if (used.has(a)) continue;
            const group = [a];
            used.add(a);
            let grew = true;
            while (grew) {
                grew = false;
                for (const b of binfo) {
                    if (used.has(b)) continue;
                    if (group.some((g) => anc(g, b) && Math.max(g.r.top, b.r.top) - Math.min(g.r.bottom, b.r.bottom) <= 16 && Math.min(g.r.right, b.r.right) - Math.max(g.r.left, b.r.left) > -40)) {
                        group.push(b); used.add(b); grew = true;
                    }
                }
            }
            if (group.length < 2) continue;
            const hs = [...new Set(group.map((g) => g.h))];
            if (Math.max(...hs) - Math.min(...hs) > 2) add('1 block-grid', group[0].e.parentElement, `heights ${group.map((g) => `${g.t}:${g.h}`).join(' / ')}`);
            const rs = [...new Set(group.map((g) => g.rad))];
            if (Math.max(...rs) - Math.min(...rs) > 2 && Math.min(...rs) < 100) add('1 block-grid', group[0].e.parentElement, `radii ${group.map((g) => `${g.t}:${g.rad}`).join(' / ')}`);
            const rows = [];
            for (const g of group.sort((x, y) => x.r.top - y.r.top || x.r.left - y.r.left)) {
                const row = rows.find((rw) => Math.abs(rw[0].r.top - g.r.top) < 4);
                row ? row.push(g) : rows.push([g]);
            }
            for (const row of rows) {
                if (row.length === 2) {
                    const [x, y] = row.map((g) => g.r.width);
                    const sq = row.some((g) => Math.abs(g.r.width - g.r.height) < 6);
                    if (!sq && Math.min(x, y) / Math.max(x, y) < 0.8) add('1 block-grid', row[0].e.parentElement, `unequal pair ${row.map((g) => `${g.t}:${Math.round(g.r.width)}`).join(' / ')}`);
                }
            }
            const multi = rows.filter((rw) => rw.length > 1);
            for (let i = 1; i < multi.length; i++) {
                const p = multi[i - 1], q = multi[i];
                const edges = (rw) => rw.slice(0, -1).map((g) => Math.round(g.r.right));
                if (p.length === q.length && edges(p).some((e, k) => Math.abs(e - edges(q)[k]) > 4)) add('1 block-grid', q[0].e.parentElement, `rows misaligned ${edges(p)} vs ${edges(q)}`);
                if (p.length !== q.length) add('1 block-grid', q[0].e.parentElement, `rows ${p.length} vs ${q.length} columns`);
            }
        }

        for (const el of all) {
            if (interactive(el) || el.closest('button,[role=button],input,textarea,label')) continue;
            const b = boxed(el);
            if (!(b.border && b.radius >= 4)) continue;
            const r = el.getBoundingClientRect();
            if (r.height < 24 || r.width < 24) continue;
            let p = el.parentElement;
            for (let i = 0; i < 4 && p && p !== screen; i++, p = p.parentElement) {
                const pb = boxed(p);
                const pr = p.getBoundingClientRect();
                if (pb.border && pb.radius >= 6 && pr.width * pr.height > r.width * r.height * 1.6 && !interactive(p)) {
                    add('4 box-in-box', el, `inside ${(p.className || p.tagName).toString().slice(0, 30)}`);
                    break;
                }
            }
        }

        for (const el of all) {
            const r = el.getBoundingClientRect();
            if (r.width < 20 || r.width > 44 || Math.abs(r.width - r.height) > 4) continue;
            if (interactive(el) || el.closest('button,[role=button]')) continue;
            const b = boxed(el);
            if (!b.bg || !el.querySelector('svg') || (el.innerText || '').trim()) continue;
            const sib = [...(el.parentElement?.children || [])].find((s) => s !== el && (s.innerText || '').trim());
            if (sib && getComputedStyle(sib).textTransform === 'uppercase') add('4 header icon tile', sib, 'decorative tile at section header');
        }

        for (const el of all) {
            if (!interactive(el)) continue;
            const cs = getComputedStyle(el);
            const bc = rgba(cs.borderTopColor);
            const [h, sat] = hsl(bc);
            const r = el.getBoundingClientRect();
            if (parseFloat(cs.borderTopWidth) > 0 && bc[3] > 0.1 && (h < 15 || h > 340) && sat > 0.4 && rgba(cs.backgroundColor)[3] < 0.3 && r.width > sr.width * 0.6) add('2 hybrid control', el, 'outlined red row');
        }

        const parents = new Map();
        for (const el of all) {
            const b = boxed(el);
            if (!(b.border && b.radius >= 4)) continue;
            const r = el.getBoundingClientRect();
            if (r.height > 90 || r.height < 36 || r.width < sr.width * 0.6) continue;
            const p = el.parentElement;
            if (!p) continue;
            parents.set(p, [...(parents.get(p) || []), el]);
        }
        for (const [p, kids] of parents) {
            if (kids.length < 2) continue;
            const sorted = kids.map((k) => k.getBoundingClientRect()).sort((a, b) => a.top - b.top);
            const gaps = sorted.slice(1).map((r, i) => r.top - sorted[i].bottom);
            if (gaps.every((g) => g >= 2 && g <= 16) && kids.some((k) => interactive(k) || k.querySelector('svg'))) add('3 boxed menu rows', p, `${kids.length} boxed rows`);
        }

        const vis = (r) => r.bottom > sr.top + 40 && r.top < sr.bottom - 20 && r.right > sr.left && r.left < sr.right;
        const clipBox = (el) => {
            let r = { top: sr.top, bottom: sr.bottom };
            for (let e = el.parentElement; e && e !== screen; e = e.parentElement) {
                const cs = getComputedStyle(e);
                if (/hidden|clip|auto|scroll/.test(cs.overflowY) || /hidden|clip|auto|scroll/.test(cs.overflow)) {
                    const er = e.getBoundingClientRect();
                    r = { top: Math.max(r.top, er.top), bottom: Math.min(r.bottom, er.bottom) };
                }
            }
            return r;
        };
        const rails = [];
        for (const el of all) {
            for (const p of ['::before', '::after']) {
                const cs = getComputedStyle(el, p);
                if (cs.content === 'none' || cs.display === 'none' || cs.position !== 'absolute') continue;
                const w = parseFloat(cs.width), h = parseFloat(cs.height);
                const bl = cs.borderLeftStyle !== 'none' ? parseFloat(cs.borderLeftWidth) : 0;
                const bg = rgba(cs.backgroundColor)[3] > 0.05;
                if (!(w + bl <= 4 && h >= 8 && (bg || bl > 0))) continue;
                let cb = el;
                if (getComputedStyle(el).position === 'static') cb = el.offsetParent || el;
                const cr = cb.getBoundingClientRect();
                const top = cr.top + cb.clientTop + (cs.top !== 'auto' ? parseFloat(cs.top) : cb.clientHeight - parseFloat(cs.bottom) - h);
                const left = cr.left + cb.clientLeft + parseFloat(cs.left) + (parseFloat(cs.marginLeft) || 0);
                const hr = el.getBoundingClientRect();
                const hb = boxed(el);
                if ((hb.bg || hb.border) && (left + (w + bl) / 2 - hr.left <= 5 || hr.right - (left + (w + bl) / 2) <= 5)) continue;
                rails.push({ el, x: left + (w + bl) / 2, top, bottom: top + h });
            }
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            if (r.width > 0 && r.width <= 4 && r.height >= 8 && !el.children.length && (rgba(cs.backgroundColor)[3] > 0.05 || cs.borderLeftStyle !== 'none')) rails.push({ el, x: r.left + r.width / 2, top: r.top, bottom: r.bottom });
        }
        for (const rl of rails) {
            const ys = [];
            for (let y = Math.ceil(rl.top) + 0.5; y < rl.bottom; y += 1) {
                const t = document.elementFromPoint(rl.x, y);
                if (!t) continue;
                let covered = false;
                if (!(t === rl.el || rl.el.contains(t))) for (let e = t; e && !e.contains(rl.el); e = e.parentElement) if (rgba(getComputedStyle(e).backgroundColor)[3] > 0.5 || e.tagName === 'IMG') { covered = true; break; }
                if (!covered) ys.push(y);
            }
            rl.hidden = !ys.length;
            if (ys.length) { rl.top = Math.max(rl.top, ys[0] - 0.5); rl.bottom = Math.min(rl.bottom, ys[ys.length - 1] + 0.5); }
        }
        const markerPool = [...screen.querySelectorAll('*')].filter((e) => (!e.closest('svg') || e.tagName.toLowerCase() === 'svg') && front(e) && fullyShown(e, screen));
        const markers = markerPool.filter((e) => {
            const r = e.getBoundingClientRect();
            if (!(r.width >= 8 && r.width <= 56 && r.height >= 8 && r.height <= 56 && Math.abs(r.width - r.height) <= 14) || rails.some((q) => q.el === e)) return false;
            const b = boxed(e);
            return b.bg || b.border || /^(svg|img)$/i.test(e.tagName);
        });
        const cols = [];
        for (const rl of rails) {
            if (rl.hidden) continue;
            const cb = clipBox(rl.el);
            const top = Math.max(rl.top, cb.top), bottom = Math.min(rl.bottom, cb.bottom);
            if (bottom - top < 4) continue;
            const seg = { el: rl.el, x: rl.x, top, bottom, cutTop: rl.top < cb.top - 1, cutBottom: rl.bottom > cb.bottom + 1, clip: cb };
            const col = cols.find((c) => Math.abs(c.x - rl.x) <= 2.5);
            col ? col.segs.push(seg) : cols.push({ x: rl.x, segs: [seg] });
        }
        for (const col of cols) {
            if (col.segs.reduce((a, g) => a + g.bottom - g.top, 0) < 24) continue;
            const raw = markers.map((m) => [m, m.getBoundingClientRect()]).filter(([, r]) => r.left - 1 <= col.x && r.right + 1 >= col.x && vis(r)).sort((p, q) => p[1].top - q[1].top);
            const blocks = [];
            for (const [m, r] of raw) {
                const last = blocks[blocks.length - 1];
                if (last && r.top < last.bottom - 1) {
                    if (r.width * r.height > last.area) Object.assign(last, { el: m, cx: (r.left + r.right) / 2, area: r.width * r.height, svg: m.tagName.toLowerCase() === 'svg' && !boxed(m).bg });
                    last.bottom = Math.max(last.bottom, r.bottom);
                } else blocks.push({ el: m, top: r.top, bottom: r.bottom, cx: (r.left + r.right) / 2, area: r.width * r.height, svg: m.tagName.toLowerCase() === 'svg' && !boxed(m).bg });
            }
            const tag = (col.segs[0].el.className || col.segs[0].el.tagName).toString().slice(0, 30);
            const lo = Math.min(...col.segs.map((g) => g.top)), hi = Math.max(...col.segs.map((g) => g.bottom));
            for (let i = 0; i < blocks.length; i++) {
                const m = blocks[i];
                if (m.svg && col.segs.some((g) => g.top < m.bottom - 3 && g.bottom > m.top + 3)) add('8 rail', m.el, `${tag}: runs through the icon`);
                const n = blocks[i + 1];
                if (!n || n.top - m.bottom <= 1 || n.top - m.bottom > 160) continue;
                const inside = col.segs.filter((g) => g.top < n.top && g.bottom > m.bottom);
                if (!inside.length) continue;
                if (inside.some((g) => (g.cutBottom && g.bottom < n.top) || (g.cutTop && g.top > m.bottom))) continue;
                const spans = inside.map((g) => [Math.max(g.top, m.bottom), Math.min(g.bottom, n.top)]).sort((p, q) => p[0] - q[0]);
                let cur = m.bottom, gap = 0;
                for (const [t, b2] of spans) { if (t > cur) gap += t - cur; cur = Math.max(cur, b2); }
                gap += Math.max(0, n.top - cur);
                if (gap > 2) add('8 rail', m.el, `${tag}: ${Math.round(gap)}px gap between markers`);
                for (const k of [m, n]) if (Math.abs(k.cx - col.x) > 1.5) add('8 rail', k.el, `${tag}: ${Math.abs(k.cx - col.x).toFixed(1)}px off the marker centre`);
            }
        }

        for (const el of all) {
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.height < 24) continue;
            const cs = getComputedStyle(el);
            const fill = rgba(cs.backgroundColor)[3] > 0.04;
            const line = (parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none' && rgba(cs.borderBottomColor)[3] > 0.08) || (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && rgba(cs.borderTopColor)[3] > 0.08);
            if (!fill && !line) continue;
            if (parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none') continue;
            if (parseFloat(cs.borderTopLeftRadius) > 4 && fill) continue;
            let card = el.parentElement;
            while (card && card !== screen && !(boxed(card).bg || boxed(card).border)) card = card.parentElement;
            if (!card) continue;
            const cr = card.getBoundingClientRect();
            const ccs = getComputedStyle(card);
            const inL = cr.left + parseFloat(ccs.borderLeftWidth), inR = cr.right - parseFloat(ccs.borderRightWidth);
            if (r.width < (inR - inL) * 0.6) continue;
            const l = r.left - inL, rr = inR - r.right;
            if (l < -1 || rr < -1) continue;
            if (fill && Math.min(l, rr) <= 1 && Math.max(l, rr) > 2 && Math.max(l, rr) < 48) add('9 edge', el, `fill stops ${Math.round(Math.max(l, rr))}px short of the ${l > rr ? 'left' : 'right'} edge`);
            if (!fill && line && l <= 1 && rr > 2 && rr < 48) add('9 edge', el, `divider stops ${Math.round(rr)}px short of the right edge`);
        }

        for (const el of all) {
            if (!(interactive(el) && (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button'))) continue;
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.width < 16) continue;
            let inScroller = false;
            for (let e = el.parentElement; e && e !== screen; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) { inScroller = true; break; }
            if (inScroller) continue;
            for (let e = el.parentElement; e && e !== screen; e = e.parentElement) {
                const cs = getComputedStyle(e);
                if (!/hidden|clip/.test(cs.overflowX) && !/hidden|clip/.test(cs.overflow)) continue;
                const er = e.getBoundingClientRect();
                const cut = Math.max(er.left - r.left, r.right - er.right);
                if (cut > 1) add('10 clipped', el, `control cut by ${Math.round(cut)}px`);
                break;
            }
            if (r.right > sr.right + 1 || r.left < sr.left - 1) add('10 clipped', el, 'control off screen');
            const bcs = getComputedStyle(el);
            if (bcs.boxShadow !== 'none' && !/inset/.test(bcs.boxShadow) && rgba(bcs.backgroundColor)[3] < 0.05 && bcs.backgroundImage === 'none' && !(parseFloat(bcs.borderTopWidth) > 0 && rgba(bcs.borderTopColor)[3] > 0.08)) add('10 clipped', el, 'shadow on a ghost control draws a broken shape');
        }

        const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
        const greens = new Map(), reds = new Map();
        for (const el of all) {
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.width < 14 || r.height < 6) continue;
            const c = rgba(getComputedStyle(el).backgroundColor);
            if (c[3] < 0.9 || el.style.background || el.style.backgroundColor) continue;
            const [h, s, l] = hsl(c);
            if (s < 0.35 || l > 0.82 || l < 0.15) continue;
            if (h >= 70 && h <= 160) greens.set(hex(c), el);
            else if (h < 12 || h > 345) reds.set(hex(c), el);
        }
        if (greens.size > 1) add('11 one colour', [...greens.values()][0], `${greens.size} greens: ${[...greens.keys()].join(' ')}`);
        if (reds.size > 1) add('11 one colour', [...reds.values()][0], `${reds.size} reds: ${[...reds.keys()].join(' ')}`);

        const floats = all.filter((e) => {
            const cs = getComputedStyle(e);
            if (!/absolute|fixed/.test(cs.position)) return false;
            const r = e.getBoundingClientRect();
            if (!vis(r) || r.width < sr.width * 0.55 || r.width > sr.width - 4 || r.height < 36 || r.height > 220) return false;
            let solid = rgba(cs.backgroundColor)[3] > 0.6;
            for (const k of e.children) if (rgba(getComputedStyle(k).backgroundColor)[3] > 0.6 && Math.abs(k.getBoundingClientRect().width - r.width) < 2) solid = true;
            return solid && !e.closest('[class*=sheet],[class*=dock],[class*=footer],[class*=panel]');
        }).map((e) => ({ e, r: e.getBoundingClientRect() })).filter((f, i, arr) => !arr.some((g, j) => j !== i && g.e.contains(f.e) && Math.abs(g.r.width - f.r.width) < 2));
        for (let i = 0; i < floats.length; i++)
            for (let j = i + 1; j < floats.length; j++) {
                const a = floats[i], b = floats[j];
                if (Math.abs(a.r.top - b.r.top) > 260) continue;
                const dl = Math.abs(a.r.left - b.r.left), dr = Math.abs(a.r.right - b.r.right);
                if ((dl > 1.5 || dr > 1.5) && dl < 30 && dr < 30) add('12 line up', b.e, `overlays inset ${Math.round(a.r.left - sr.left)}/${Math.round(sr.right - a.r.right)} vs ${Math.round(b.r.left - sr.left)}/${Math.round(sr.right - b.r.right)}`);
            }

        for (const el of all) {
            if (!(el.tagName === 'BUTTON' || el.getAttribute('role') === 'button')) continue;
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.width > 110 || r.height < 52) continue;
            const cs = getComputedStyle(el);
            const svg = el.querySelector('svg');
            const txt = (el.innerText || '').trim();
            if (!svg || !txt || txt.length < 3) continue;
            const sv = svg.getBoundingClientRect();
            const tn = [...el.querySelectorAll('*'), el].flatMap((n) => [...n.childNodes].filter((c) => c.nodeType === 3 && c.textContent.trim()));
            if (!tn.length) continue;
            const rg = document.createRange();
            rg.selectNodeContents(tn[0]);
            const tr = rg.getBoundingClientRect();
            if (sv.bottom <= tr.top + 2 && (boxed(el).bg || boxed(el).border)) add('13 tile', el, 'icon-over-label tile button');
        }

        const labels = all.filter((e) => e.tagName === 'BUTTON' || e.getAttribute('role') === 'button').map((e) => (e.innerText || '').trim());
        if (labels.some((t) => /^previous\b/i.test(t)) && labels.some((t) => /^next\b/i.test(t))) add('14 paging', screen, 'Previous / Next buttons for paging');

        for (const el of all) {
            if (!(el.getAttribute('role') === 'radio' && el.getAttribute('aria-checked') === 'true')) continue;
            if (!el.querySelector('.radio, [class*=radio], input[type=radio], .check, [class*=check]')) continue;
            const sib = [...(el.parentElement?.children || [])].find((s) => s !== el && s.getAttribute('aria-checked') === 'false');
            if (!sib) continue;
            const a = rgba(getComputedStyle(el).backgroundColor), b = rgba(getComputedStyle(sib).backgroundColor);
            if (Math.abs(a[3] - b[3]) > 0.05 || a.slice(0, 3).some((v, k) => Math.abs(v - b[k]) > 4)) add('15 selection', el, 'chosen row is painted');
        }

        const actionBtns = binfo.filter((x) => x.h > 40 && x.r.width < sr.width * 0.75 && !['radio', 'switch', 'tab'].includes(x.e.getAttribute('role') || '') && !x.e.closest('[role=radiogroup],[role=tablist]') && !x.e.hasAttribute('aria-pressed') && !/chip|pill|tag/i.test(x.e.className?.toString() || ''));
        const heavy = all.filter((el) => {
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.height > sr.height * 0.6) return false;
            const inside = actionBtns.filter((x) => el.contains(x.e));
            return inside.length >= 4 && new Set(inside.map((x) => Math.round(x.r.top / 8))).size >= 2;
        });
        for (const el of heavy) if (!heavy.some((o) => o !== el && el.contains(o))) add('16 one decision', el, `${actionBtns.filter((x) => el.contains(x.e)).length} buttons in one block`);

        const inMap = (e) => !!e.closest('.rm, .map, [class*=map__], [class*=camera], [class*=viewfinder], [class*=hero], [class*=photo], [class*=street]');
        for (const svg of screen.querySelectorAll('svg')) {
            const r = svg.getBoundingClientRect();
            if (!vis(r) || r.width * r.height < sr.width * sr.height * 0.08 || svg.closest('.rm')) continue;
            const lines = svg.querySelectorAll('line').length, rects = svg.querySelectorAll('rect').length, polys = svg.querySelectorAll('polygon, polyline').length;
            if (lines >= 12 || (lines + polys >= 6 && rects >= 1)) add('17 real material', svg, `drawn map sketch (${lines} lines)`);
            else if (rects + polys >= 6 && r.height > 120 && !svg.querySelector('text')) add('17 real material', svg, 'drawn scene instead of a photo');
        }
        for (const img of screen.querySelectorAll('img')) {
            if (img.complete && img.naturalWidth === 0 && vis(img.getBoundingClientRect())) add('22 broken', img, 'image failed to load');
        }

        const lum = (c) => {
            const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
            return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
        };
        const bgOf = (e) => {
            for (let p = e; p && p !== document.body; p = p.parentElement) {
                const cs = getComputedStyle(p);
                if (cs.backgroundImage !== 'none' || p.tagName === 'IMG') return null;
                const c = rgba(cs.backgroundColor);
                if (c[3] > 0.92) return c;
                if (c[3] > 0.05) return null;
                if (p === screen) return c;
            }
            return null;
        };
        const texts = [];
        for (const el of all) {
            const txt = ownText(el);
            if (!txt) continue;
            const r = el.getBoundingClientRect();
            if (!vis(r)) continue;
            const cs = getComputedStyle(el);
            const tr = textRect(el);
            texts.push({ el, tr, txt });
            const fs = parseFloat(cs.fontSize);
            if (fs < 12 && !el.closest('.nx-attrib, [class*=attrib]')) add('24 small text', el, `${fs}px`);
            if (/\b(undefined|NaN|null)\b|\[object Object\]/.test(txt)) add('22 broken', el, `"${txt.slice(0, 30)}"`);
            if (tr.top < sr.top + 50 && !el.closest('[class*=status], [class*=island]') && r.width > 0) {
                const notch = tr.right > sr.left + sr.width * 0.28 && tr.left < sr.left + sr.width * 0.72 && tr.top < sr.top + 46;
                if (notch) add('25 status bar', el, 'text under the island');
            }
            const bg = bgOf(el);
            const fg = rgba(cs.color);
            if (bg && fg[3] > 0.5 && !inMap(el)) {
                const a = fg[3];
                const mix = fg.slice(0, 3).map((v, k) => v * a + bg[k] * (1 - a));
                const L1 = lum(mix), L2 = lum(bg);
                const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
                const large = fs >= 24 || (fs >= 18.5 && +cs.fontWeight >= 700);
                if (ratio < (large ? 3 : 4.5) && ratio < 4.4) add('20 contrast', el, `${ratio.toFixed(1)}:1 at ${fs}px`);
            }
        }
        for (let i = 0; i < texts.length; i++)
            for (let j = i + 1; j < texts.length; j++) {
                const a = texts[i], b = texts[j];
                if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
                const ox = Math.min(a.tr.right, b.tr.right) - Math.max(a.tr.left, b.tr.left);
                const oy = Math.min(a.tr.bottom, b.tr.bottom) - Math.max(a.tr.top, b.tr.top);
                if (ox > 3 && oy > 3 && !inMap(a.el) && !inMap(b.el)) {
                    const pa = document.elementFromPoint((Math.max(a.tr.left, b.tr.left) + Math.min(a.tr.right, b.tr.right)) / 2, (Math.max(a.tr.top, b.tr.top) + Math.min(a.tr.bottom, b.tr.bottom)) / 2);
                    if (pa && (a.el.contains(pa) || b.el.contains(pa) || pa === a.el || pa === b.el)) add('21 overlap', b.el, `text overlaps "${a.txt.slice(0, 20)}"`);
                }
            }

        for (const el of all) {
            if (!interactive(el) || /^(LABEL|INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) continue;
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.width === 0) continue;
            const host = el.parentElement?.closest('button, [role=button], label, [class*=row], [class*=field]');
            if (host && host !== el && host.getBoundingClientRect().height >= 44 && screen.contains(host)) continue;
            if (el.closest('p, li') && (el.innerText || '').trim().length > 2 && r.height >= 20) continue;
            if (Math.min(r.width, r.height) < 40) add('19 tap target', el, `${Math.round(r.width)}×${Math.round(r.height)}`);
        }

        for (const el of all) {
            if (!el.matches('.field, .search, .group__card')) continue;
            if (el.closest('.field-stack') && el.matches('.field')) continue;
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.width < 160 || r.height < 36) continue;
            const cs = getComputedStyle(el);
            const floats = el.closest('[class*="sheet"], [class*="modal"], [class*="toast"], [class*="popover"], [class*="overlay"]');
            const rad = parseFloat(cs.borderTopLeftRadius) || 0;
            if (rad > 0 && Math.abs(rad - 16) > 1 && rad < 40) add('28 surface radius', el, `radius ${Math.round(rad)}px, expected 16px`);
            if (!floats && cs.boxShadow !== 'none' && !/inset/.test(cs.boxShadow) && !el.matches(':focus-within')) add('30 surface shadow', el, 'static surface has a shadow');
            const bw = parseFloat(cs.borderTopWidth) || 0;
            if (bw > 0 && Math.abs(bw - 1) > 0.1 && !floats) add('29 surface outline', el, `outline ${bw}px, expected 1px`);
        }

        for (const el of all) {
            if (!el.matches('.seg')) continue;
            const sr = el.getBoundingClientRect();
            if (!vis(sr)) continue;
            for (const it of el.querySelectorAll('.seg__item')) {
                const ir = it.getBoundingClientRect(), lab = it.querySelector('.seg__label') || it;
                const range = document.createRange(); range.selectNodeContents(lab);
                const tr = range.getBoundingClientRect();
                if (ir.bottom > sr.bottom + 1 || ir.top < sr.top - 1) add('34 segment', it, `item ${Math.round(ir.height)}px sticks out of ${Math.round(sr.height)}px control`);
                else if (Math.abs((tr.top + tr.bottom) / 2 - (sr.top + sr.bottom) / 2) > 1.5) add('34 segment', it, 'label is not centred in the control');
            }
        }

        for (const el of all) {
            if (!el.matches('.btn--quiet')) continue;
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.width === 0) continue;
            const cs = getComputedStyle(el);
            if (!(parseFloat(cs.borderTopWidth) >= 1 && rgba(cs.borderTopColor)[3] > 0.3)) add('35 ghost button', el, 'secondary action has no outline, reads as a link');
            const prim = [...el.parentElement.children].find((x) => x !== el && x.matches('.btn--primary, .btn--success'));
            if (prim && Math.abs(prim.getBoundingClientRect().height - r.height) > 1) add('35 ghost button', el, `height ${Math.round(r.height)}px, primary is ${Math.round(prim.getBoundingClientRect().height)}px`);
        }

        for (const el of all) {
            if (!(el.tagName === 'BUTTON' || el.getAttribute('role') === 'button')) continue;
            const r = el.getBoundingClientRect();
            if (!vis(r) || r.width === 0 || r.top - screen.getBoundingClientRect().top > 110) continue;
            if ((el.innerText || '').trim().length > 0 || Math.abs(r.width - r.height) > 2 || r.width > 64) continue;
            const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
            if (rad < r.width / 2 - 1) add('27 top row circle', el, `icon button ${Math.round(r.width)}px with radius ${Math.round(rad)}px, not a circle`);
        }

        for (const el of all) {
            if (!(el.tagName === 'BUTTON' || el.getAttribute('role') === 'button')) continue;
            const cs = getComputedStyle(el);
            if (cs.display !== 'flex' && cs.display !== 'inline-flex') continue;
            if (cs.flexDirection.startsWith('column')) continue;
            const svg = [...el.children].find((c) => c.tagName.toLowerCase() === 'svg');
            const tn = [...el.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim()) || [...el.children].find((c) => c.tagName !== 'svg' && c.children.length === 0 && c.textContent.trim());
            if (!svg || !tn) continue;
            const rg = document.createRange();
            rg.selectNodeContents(tn);
            const rects = [...rg.getClientRects()];
            if (rects.length !== 1) continue;
            const s = svg.getBoundingClientRect(), t = rects[0];
            const d = Math.abs((s.top + s.bottom) / 2 - (t.top + t.bottom) / 2);
            if (d > 2.5) add('23 icon centre', el, `icon ${d.toFixed(1)}px off the text`);
        }

        for (const sc of all) {
            const cs = getComputedStyle(sc);
            if (!/auto|scroll/.test(cs.overflowY) || sc.scrollHeight <= sc.clientHeight + 4) continue;
            const r = sc.getBoundingClientRect();
            const max = sc.scrollHeight - sc.clientHeight;
            const last = [...sc.children].filter((c) => c.getBoundingClientRect().height > 8).pop();
            if (!last) continue;
            const lastBottom = last.getBoundingClientRect().bottom - (max - sc.scrollTop);
            const cover = all.find((f) => {
                if (sc.contains(f) || f.contains(sc)) return false;
                const fc = getComputedStyle(f);
                if (!/absolute|fixed/.test(fc.position) || rgba(fc.backgroundColor)[3] < 0.85) return false;
                const fr = f.getBoundingClientRect();
                return fr.width > r.width * 0.8 && fr.top < r.bottom && fr.bottom >= r.bottom - 4 && fr.top > r.top + 40;
            });
            if (cover && lastBottom > cover.getBoundingClientRect().top + 4) add('26 unreachable', last, `last item stays ${Math.round(lastBottom - cover.getBoundingClientRect().top)}px under the footer`);
        }

        for (const el of all) {
            if (el.offsetWidth - el.clientWidth - parseFloat(getComputedStyle(el).borderLeftWidth) - parseFloat(getComputedStyle(el).borderRightWidth) > 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) add('18 scrollbar', el, 'native scrollbar takes width');
        }

        return { id, issues: issues.map(({ key, ...i }) => i), buttons: binfo.map((b) => ({ h: b.h, r: b.rad, t: b.t })) };
    });
};

window.lintBoard = async () => {
    const canvas = document.querySelector('.board__canvas');
    const keep = canvas ? canvas.style.transform : '';
    const out = [];
    for (const node of document.querySelectorAll('.node')) {
        if (canvas) canvas.style.transform = `translate(${40 - node.offsetLeft}px, ${40 - node.offsetTop}px) scale(1)`;
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 120)));
        window.__lintItems = [node];
        out.push(...window.lintSheet());
    }
    window.__lintItems = null;
    if (canvas) canvas.style.transform = keep;
    window.__lint = out;
    const byRule = {};
    for (const s of out) for (const i of s.issues) byRule[i.rule] = (byRule[i.rule] || 0) + 1;
    return { screens: out.length, withIssues: out.filter((s) => s.issues.length).length, byRule };
};
