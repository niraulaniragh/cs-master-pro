/**
 * VideoScenes: the animated building blocks of the video lessons (VideoLessons.js plays them).
 *
 * A scene type is a function (cfg, S) -> { el, mount?, act, ... }:
 *   el       the scene's content (the player puts the chapter heading above it)
 *   mount()  runs once el is on the stage, for layouts that need measuring
 *   act(a)   applies one beat's action. It sets the final state at once and only animates
 *            from the old state, so the same code can apply a beat instantly (seeking,
 *            resizing). It may return how long (ms at 1x speed) its animation needs.
 * S is the scene context from the player: S.narrow, S.instant, S.fx(el, keyframes, ms, opts),
 * S.scale(), S.answer(k) and S.uid.
 *
 * Text in scripts may use *bold*, `mono` and {shown|spoken} (see VideoLessons.speech).
 */
const VideoScenes = (() => {
    'use strict';

    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const md = (s) => {
        const keep = [];
        let t = String(s == null ? '' : s).replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');
        t = t.replace(/`([^`]+)`/g, (m, c) => { keep.push(`<span class="vl-mono">${esc(c)}</span>`); return `\u0001${keep.length - 1}\u0001`; });
        t = esc(t).replace(/\*([^*]+)\*/g, '<b>$1</b>');
        return t.replace(/\u0001(\d+)\u0001/g, (m, i) => keep[+i]);
    };
    const h = (tag, cls, html) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html != null) e.innerHTML = html;
        return e;
    };
    const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
    const has = (a, k) => !!a && Object.prototype.hasOwnProperty.call(a, k);
    const empty = (a) => !a || Object.keys(a).length === 0;
    const ico = (n) => {
        if (!n) return '';
        const brand = /^b:/.test(n);
        return `<i class="${brand ? 'fa-brands' : 'fa-solid'} fa-${esc(brand ? n.slice(2) : n)}" aria-hidden="true"></i>`;
    };
    const num = (x) => (x < 0 ? `\u2212${Math.abs(x)}` : String(x));
    let seq = 0;

    // Reveal-one-more helper used by the list-like scenes
    const reveal = (a, shown, total, keys) => {
        if (a.all) return total;
        if (has(a, 'show')) return Math.max(shown, a.show + 1);
        if (keys.some((k) => has(a, k))) return shown;
        return Math.min(total, shown + 1);
    };

    const T = {};

    // ---------- Intro card ----------
    T.title = (c) => {
        const el = h('div', 'vl-title');
        el.innerHTML = `
            <div class="vl-title-badge">${ico(c.icon)}<span>${esc(c.topicName || '')}</span>${c.paper ? `<em>${esc(c.paper)}</em>` : ''}</div>
            <div class="vl-title-h">${esc(c.title)}</div>
            <div class="vl-title-hook">${md(c.hook)}</div>
            <div class="vl-agenda">${(c.agenda || []).map((x, i) => `<span class="vl-ag" style="--i:${i}"><span>${i + 1}</span>${esc(x)}</span>`).join('')}</div>`;
        return {
            el,
            act(a) {
                if (a.hook) el.classList.add('hook');
                if (a.agenda) el.classList.add('agenda');
            }
        };
    };

    // ---------- "Picture it" analogy ----------
    T.picture = (c) => {
        const el = h('div', 'vl-picture', `<div class="vl-picture-ic">${ico('lightbulb')}</div><div class="vl-picture-t">${md(c.text)}</div>`);
        return { el, act() { el.classList.add('in'); } };
    };

    // ---------- Key points, revealed one by one ----------
    T.points = (c) => {
        const items = list(c.items).map((it) => (typeof it === 'string' ? { t: it } : Array.isArray(it) ? { i: it[0], t: it[1], s: it[2] } : it));
        const two = c.cols === 2 || (c.cols !== 1 && items.length > 5);
        const el = h('div', `vl-points${two ? ' two' : ''}${items.length > 4 ? ' many' : ''}`);
        items.forEach((it, i) => el.append(h('div', 'vl-pt', `<span class="vl-pt-ic">${it.i ? ico(it.i) : i + 1}</span><span class="vl-pt-tx"><span class="vl-pt-t">${md(it.t)}</span>${it.s ? `<span class="vl-pt-s">${md(it.s)}</span>` : ''}</span>`)));
        let shown = c.show || 0;
        const rows = [...el.children];
        rows.forEach((r, i) => r.classList.toggle('in', i < shown));
        return {
            el,
            act(a) {
                shown = reveal(a, shown, rows.length, ['hl']);
                const hl = has(a, 'hl') ? list(a.hl) : [shown - 1];
                rows.forEach((r, i) => {
                    r.classList.toggle('in', i < shown);
                    r.classList.toggle('hl', hl.includes(i));
                });
            }
        };
    };

    // ---------- Two columns side by side ----------
    T.compare = (c) => {
        const L = list(c.l);
        const R = list(c.r);
        const el = h('div', 'vl-compare');
        el.innerHTML = `
            <div class="vl-cmp-h l">${ico(L[1])}<span>${md(L[0])}</span></div>
            <div class="vl-cmp-h r">${ico(R[1])}<span>${md(R[0])}</span></div>
            ${c.rows.map((r, i) => `<div class="vl-cmp-c l" data-r="${i}">${md(r[0])}</div><div class="vl-cmp-c r" data-r="${i}">${md(r[1])}</div>`).join('')}`;
        let shown = 0;
        return {
            el,
            act(a) {
                shown = reveal(a, shown, c.rows.length, ['win']);
                el.querySelectorAll('.vl-cmp-c').forEach((x) => {
                    const r = +x.dataset.r;
                    x.classList.toggle('in', r < shown);
                    x.classList.toggle('hl', r === shown - 1 && !has(a, 'win'));
                });
                if (has(a, 'win')) el.dataset.win = a.win || '';
            }
        };
    };

    // ---------- Sort items into labelled bins ----------
    T.bins = (c, S) => {
        const bins = c.bins.map(list);
        const el = h('div', 'vl-bins');
        el.innerHTML = `<div class="vl-bins-deck" aria-hidden="true"></div><div class="vl-bins-row" style="--n:${bins.length}">${bins.map((b, i) => `<div class="vl-bin" data-b="${i}"><div class="vl-bin-h">${ico(b[1])}<span>${md(b[0])}</span></div><div class="vl-bin-items"></div></div>`).join('')}</div>`;
        const deck = el.querySelector('.vl-bins-deck');
        let next = 0;
        const drop = (k) => {
            const [text, b] = c.items[k];
            const box = el.querySelector(`.vl-bin[data-b="${b}"] .vl-bin-items`);
            const chip = h('span', 'vl-chip', md(text));
            box.append(chip);
            el.querySelectorAll('.vl-bin').forEach((x) => x.classList.toggle('hl', x.dataset.b === String(b)));
            if (S.instant) return;
            const s = S.scale() || 1;
            const d = deck.getBoundingClientRect();
            const t = chip.getBoundingClientRect();
            const dx = (d.left + d.width / 2 - (t.left + t.width / 2)) / s;
            const dy = (d.top + d.height / 2 - (t.top + t.height / 2)) / s;
            S.fx(chip, [
                { transform: `translate(${dx}px, ${dy}px) scale(1.3)`, opacity: 0 },
                { transform: `translate(${dx}px, ${dy}px) scale(1.3)`, opacity: 1, offset: 0.35 },
                { transform: 'none', opacity: 1 }
            ], 950);
        };
        return {
            el,
            act(a) {
                const n = a.all ? c.items.length - next : has(a, 'n') ? a.n : 1;
                for (let i = 0; i < n && next < c.items.length; i++) drop(next++);
                return 1000;
            }
        };
    };

    // ---------- Horizontal bar chart ----------
    T.bars = (c) => {
        const items = c.items.map(list);
        const max = c.max || Math.max(...items.map((x) => x[1]));
        const el = h('div', 'vl-bars');
        el.innerHTML = items.map((x) => `<div class="vl-bar" style="--p:${Math.max(0.01, x[1] / max)}"><span class="vl-bar-l">${md(x[0])}</span><span class="vl-bar-track"><span class="vl-bar-fill"></span><span class="vl-bar-v">${md(x[2] != null ? x[2] : `${x[1]}${c.unit || ''}`)}</span></span></div>`).join('');
        const rows = [...el.children];
        let shown = 0;
        return {
            el,
            act(a) {
                shown = reveal(a, shown, rows.length, ['hl']);
                rows.forEach((r, i) => {
                    r.classList.toggle('in', i < shown);
                    r.classList.toggle('hl', has(a, 'hl') ? list(a.hl).includes(i) : i === shown - 1);
                });
                return 900;
            }
        };
    };

    // ---------- A worked calculation, line by line ----------
    T.steps = (c) => {
        const el = h('div', 'vl-steps');
        el.innerHTML = `${c.q ? `<div class="vl-steps-q">${md(c.q)}</div>` : ''}<div class="vl-steps-lines">${c.lines.map((l, i) => `<div class="vl-step"><span class="vl-step-n">${i + 1}</span><span>${md(l)}</span></div>`).join('')}</div>${c.ans ? `<div class="vl-steps-ans">${md(c.ans)}</div>` : ''}`;
        const rows = [...el.querySelectorAll('.vl-step')];
        let shown = 0;
        return {
            el,
            act(a) {
                if (a.ans) {
                    shown = rows.length;
                    el.classList.add('done');
                } else shown = reveal(a, shown, rows.length, ['hl']);
                rows.forEach((r, i) => {
                    r.classList.toggle('in', i < shown);
                    r.classList.toggle('hl', !a.ans && (has(a, 'hl') ? list(a.hl).includes(i) : i === shown - 1));
                });
            }
        };
    };

    // ---------- Table that fills row by row ----------
    T.table = (c) => {
        const el = h('div', `vl-table${c.cols.length > 4 ? ' many' : ''}`);
        el.style.gridTemplateColumns = c.w || `repeat(${c.cols.length}, minmax(0, 1fr))`;
        el.innerHTML = c.cols.map((x) => `<div class="vl-th">${md(x)}</div>`).join('')
            + c.rows.map((r, i) => r.map((x, j) => `<div class="vl-td" data-r="${i}" data-c="${j}">${md(x)}</div>`).join('')).join('');
        const cells = [...el.querySelectorAll('.vl-td')];
        let shown = c.show || 0;
        const paint = (hr, hc) => cells.forEach((x) => {
            const r = +x.dataset.r;
            x.classList.toggle('in', r < shown);
            x.classList.toggle('hl', r === hr || (!!hc && r === hc[0] && +x.dataset.c === hc[1]));
        });
        paint(-1);
        return {
            el,
            act(a) {
                if (has(a, 'row')) shown = Math.max(shown, a.row + 1);
                else shown = reveal(a, shown, c.rows.length, ['hr', 'hc']);
                paint(has(a, 'hr') ? a.hr : has(a, 'hc') ? -1 : shown - 1, a.hc);
            }
        };
    };

    // ---------- Binary register: place values, flips, shifts, hex ----------
    T.bits = (c, S) => {
        let v = String(c.v).split('');
        const n = v.length;
        let pv = c.pv ? c.pv.slice() : v.map((_, i) => 2 ** (n - 1 - i));
        const el = h('div', `vl-bits${n > 8 ? ' many' : ''}`);
        el.innerHTML = `<div class="vl-brow">${v.map((b, i) => `<div class="vl-bcol" style="--i:${i}"><span class="vl-pv">${num(pv[i])}</span><span class="vl-bit" data-v="${b}">${b}</span></div>`).join('')}<div class="vl-hexes"></div></div><div class="vl-bsum"></div><div class="vl-bnote"></div>`;
        const row = el.querySelector('.vl-brow');
        const hexes = el.querySelector('.vl-hexes');
        const sum = el.querySelector('.vl-bsum');
        const note = el.querySelector('.vl-bnote');
        const cols = [...row.querySelectorAll('.vl-bcol')];
        const bit = (i) => cols[i].querySelector('.vl-bit');
        let autoSum = false;
        const paint = (changed = []) => cols.forEach((col, i) => {
            const b = bit(i);
            b.textContent = v[i];
            b.dataset.v = v[i];
            col.querySelector('.vl-pv').textContent = num(pv[i]);
            col.classList.toggle('neg', pv[i] < 0);
            const k = changed.indexOf(i);
            if (k >= 0) S.fx(b, [{ transform: 'rotateX(90deg) scale(.9)' }, { transform: 'none' }], 380, { delay: k * 90 });
        });
        const total = () => v.reduce((s, b, i) => s + (b === '1' ? pv[i] : 0), 0);
        const sumHTML = () => {
            const on = v.map((b, i) => (b === '1' ? pv[i] : null)).filter((x) => x !== null);
            if (!on.length) return '= <b>0</b>';
            return on.map((x, i) => (i === 0 ? num(x) : x < 0 ? ` \u2212 ${Math.abs(x)}` : ` + ${x}`)).join('') + ` = <b>${num(total())}</b>`;
        };
        const hexOn = () => {
            hexes.innerHTML = '';
            for (let g = 0; g < n; g += 4) {
                const a = bit(g);
                const z = bit(Math.min(n - 1, g + 3));
                const val = parseInt(v.slice(g, g + 4).join(''), 2);
                const d = h('div', 'vl-hex', `<span class="vl-hex-d">${val.toString(16).toUpperCase()}</span><span class="vl-hex-w">${val}</span>`);
                d.style.left = `${a.offsetLeft}px`;
                d.style.width = `${z.offsetLeft + z.offsetWidth - a.offsetLeft}px`;
                hexes.append(d);
            }
        };
        const shift = (dir, k, arith) => {
            const old = v.slice();
            const fill = arith ? old[0] : '0';
            v = dir < 0 ? old.slice(k).concat(Array(k).fill('0')) : Array(k).fill(fill).concat(old.slice(0, n - k));
            paint();
            if (S.instant) return 0;
            const W = bit(1).offsetLeft - bit(0).offsetLeft;
            cols.forEach((col, i) => {
                const fresh = dir < 0 ? i >= n - k : i < k;
                if (fresh) S.fx(bit(i), [{ opacity: 0, transform: `translateX(${dir < 0 ? W : -W}px)` }, { opacity: 1, transform: 'none' }], 420, { delay: 480 });
                else S.fx(bit(i), [{ transform: `translateX(${dir < 0 ? k * W : -k * W}px)` }, { transform: 'none' }], 600);
            });
            const lost = dir < 0 ? [...Array(k).keys()] : [...Array(k).keys()].map((j) => n - k + j);
            lost.forEach((i) => {
                const b = bit(i);
                const g = h('span', 'vl-bit vl-ghost', old[i]);
                g.dataset.v = old[i];
                g.style.left = `${b.offsetLeft}px`;
                g.style.top = `${b.offsetTop}px`;
                g.style.width = `${b.offsetWidth}px`;
                g.style.height = `${b.offsetHeight}px`;
                row.append(g);
                const an = S.fx(g, [{ transform: 'none', opacity: 1 }, { transform: `translate(${dir < 0 ? -k * W : k * W}px, 40px) rotate(${dir < 0 ? -25 : 25}deg)`, opacity: 0 }], 800, { fill: 'forwards' });
                if (an) an.onfinish = () => g.remove();
                else g.remove();
            });
            return 1000;
        };
        return {
            el,
            act(a) {
                let need = 0;
                if (has(a, 'pv')) el.classList.toggle('pv', !!a.pv);
                if (a.pvs) {
                    pv = a.pvs.slice();
                    el.classList.add('pv');
                    paint();
                }
                if (a.v) {
                    const nv = String(a.v).split('');
                    const ch = [];
                    nv.forEach((b, i) => { if (b !== v[i]) ch.push(i); });
                    v = nv;
                    paint(ch);
                    need = 400 + ch.length * 90;
                }
                if (a.flip) {
                    v = v.map((b) => (b === '1' ? '0' : '1'));
                    paint(cols.map((_, i) => i));
                    need = 400 + n * 90;
                }
                if (a.add1) {
                    const old = v.slice();
                    let i = n - 1;
                    while (i >= 0 && v[i] === '1') { v[i] = '0'; i--; }
                    if (i >= 0) v[i] = '1';
                    const ch = [];
                    for (let j = n - 1; j >= 0; j--) if (v[j] !== old[j]) ch.push(j);
                    paint(ch);
                    need = 400 + ch.length * 90;
                }
                if (a.shl) need = shift(-1, a.shl);
                if (a.shr) need = shift(1, a.shr);
                if (a.asr) need = shift(1, a.asr, true);
                if (has(a, 'hl')) cols.forEach((col, i) => col.classList.toggle('hl', list(a.hl).includes(i)));
                if (has(a, 'hex')) el.classList.toggle('hex', !!a.hex);
                if (el.classList.contains('hex')) hexOn();
                if (has(a, 'sum')) {
                    autoSum = a.sum === 1 || a.sum === true;
                    sum.innerHTML = autoSum ? sumHTML() : a.sum ? md(a.sum) : '';
                    sum.classList.toggle('in', !!a.sum);
                } else if (autoSum) sum.innerHTML = sumHTML();
                if (has(a, 'note')) {
                    note.innerHTML = a.note ? md(a.note) : '';
                    note.classList.toggle('in', !!a.note);
                }
                return need;
            }
        };
    };

    // ---------- Binary addition, column by column ----------
    T.add = (c, S) => {
        const A = String(c.x).split('');
        const B = String(c.y).split('');
        const n = A.length;
        const R = [];
        const C = [];
        let cin = 0;
        for (let i = n - 1; i >= 0; i--) {
            const s = +A[i] + +B[i] + cin;
            R[i] = String(s % 2);
            cin = s >> 1;
            C[i] = cin;
        }
        const el = h('div', 'vl-add');
        const cell = (cls, txt, i) => `<span class="vl-ac ${cls}" data-i="${i}">${txt}</span>`;
        el.innerHTML = `
            <div class="vl-add-grid" style="grid-template-columns: var(--alw) repeat(${n + 1}, var(--acw))">
                ${cell('lbl', '', -2)}${cell('cy', '', -1)}${A.map((_, i) => cell('cy', '', i)).join('')}
                ${cell('lbl', '', -2)}${cell('', '', -1)}${A.map((x, i) => cell('a', x, i)).join('')}
                ${cell('lbl', '+', -2)}${cell('', '', -1)}${B.map((x, i) => cell('b', x, i)).join('')}
                <span class="vl-add-line" style="grid-column: 2 / span ${n + 1}"></span>
                ${cell('lbl', '', -2)}${cell('r', '', -1)}${A.map((_, i) => cell('r', '', i)).join('')}
            </div>
            <div class="vl-add-side">
                <div class="vl-add-rules">
                    <span><b>0 + 0</b> = 0</span><span><b>0 + 1</b> = 1</span>
                    <span><b>1 + 1</b> = 0 carry 1</span><span><b>1 + 1 + 1</b> = 1 carry 1</span>
                </div>
                <div class="vl-add-note"></div>
            </div>`;
        const q = (s) => el.querySelector(s);
        const note = q('.vl-add-note');
        let done = 0;
        const step = (j, delay) => {
            const i = n - 1 - j;
            el.querySelectorAll('.vl-ac.col').forEach((x) => x.classList.remove('col'));
            el.querySelectorAll(`.vl-ac[data-i="${i}"]`).forEach((x) => x.classList.add('col'));
            const r = q(`.vl-ac.r[data-i="${i}"]`);
            r.textContent = R[i];
            r.classList.add('in');
            S.fx(r, [{ opacity: 0, transform: 'translateY(-18px)' }, { opacity: 1, transform: 'none' }], 340, { delay });
            if (C[i]) {
                const cc = q(`.vl-ac.cy[data-i="${i - 1}"]`);
                cc.textContent = '1';
                cc.classList.add('in');
                S.fx(cc, [{ opacity: 0, transform: 'translate(24px, 10px) scale(.6)' }, { opacity: 1, transform: 'none' }], 360, { delay: delay + 180 });
                if (i === 0) {
                    const o = q('.vl-ac.r[data-i="-1"]');
                    o.textContent = '1';
                    o.classList.add('in', 'bad');
                    S.fx(o, [{ opacity: 0 }, { opacity: 1 }], 300, { delay: delay + 320 });
                }
            }
        };
        return {
            el,
            act(a) {
                // the last column is finished: stop highlighting it
                if (done >= n) el.querySelectorAll('.vl-ac.col').forEach((x) => x.classList.remove('col'));
                const k = a.all ? n - done : has(a, 'cols') ? a.cols : empty(a) ? 1 : 0;
                let need = 0;
                for (let j = 0; j < k && done < n; j++, done++) {
                    step(done, j * 450);
                    need = j * 450 + 600;
                }
                if (has(a, 'rules')) el.classList.toggle('rules', !!a.rules);
                if (has(a, 'of')) el.classList.toggle('of', !!a.of);
                if (has(a, 'note')) {
                    note.innerHTML = a.note ? md(a.note) : '';
                    note.classList.toggle('in', !!a.note);
                }
                return need;
            }
        };
    };

    // ---------- Logic gates: a tiny parser, a circuit and its truth table ----------
    const parse = (src) => {
        const tk = String(src).match(/\(|\)|[A-Za-z_][A-Za-z0-9_]*/g) || [];
        let p = 0;
        const peek = () => (tk[p] || '').toUpperCase();
        const prim = () => {
            const t = tk[p++];
            const u = String(t).toUpperCase();
            if (u === 'NOT') return { t: 'not', x: prim() };
            if (t === '(') {
                const e = or();
                p++;
                return e;
            }
            return { t: 'v', n: t };
        };
        const and = () => {
            let l = prim();
            while (peek() === 'AND') { p++; l = { t: 'and', l, r: prim() }; }
            return l;
        };
        const or = () => {
            let l = and();
            while (peek() === 'OR') { p++; l = { t: 'or', l, r: and() }; }
            return l;
        };
        return or();
    };
    const evalE = (e, env) => {
        if (e.t === 'v') return env[e.n] ? 1 : 0;
        if (e.t === 'not') return evalE(e.x, env) ? 0 : 1;
        if (e.t === 'and') return evalE(e.l, env) & evalE(e.r, env);
        return evalE(e.l, env) | evalE(e.r, env);
    };
    const GATE = {
        and: { d: 'M0 0 H48 A36 36 0 0 1 48 72 H0 Z', out: 84, pin: 0, tx: 34 },
        or: { d: 'M0 0 Q26 36 0 72 Q60 72 96 36 Q60 0 0 0 Z', out: 96, pin: 10, tx: 44 },
        not: { d: 'M0 6 L76 36 L0 66 Z', out: 92, pin: 0, tx: 26 }
    };
    T.gate = (c) => {
        const el = h('div', `vl-gate${c.tt === false ? ' no-tt' : ''}`);
        el.innerHTML = '<div class="vl-circ"></div><div class="vl-tt"></div><div class="vl-gnote"></div>';
        const circ = el.querySelector('.vl-circ');
        const tt = el.querySelector('.vl-tt');
        const note = el.querySelector('.vl-gnote');
        let E;
        let names;
        let env = null;
        let filled = new Set();
        const outName = c.q || 'Q';
        const build = (src) => {
            E = parse(src);
            filled = new Set();
            env = null;
            const leaves = [];
            let maxD = 0;
            let id = 0;
            const place = (nd, d) => {
                nd._id = id++;
                nd._d = d;
                if (nd.t === 'v') { nd._row = leaves.length; leaves.push(nd); return; }
                maxD = Math.max(maxD, d);
                if (nd.t === 'not') { place(nd.x, d + 1); nd._row = nd.x._row; return; }
                place(nd.l, d + 1);
                place(nd.r, d + 1);
                nd._row = (nd.l._row + nd.r._row) / 2;
            };
            place(E, 0);
            const ROW = leaves.length > 2 ? 104 : 120;
            // room on the left for the longest input name (30px text is about 18px a letter)
            const IN_X = Math.max(92, 58 + Math.max(...leaves.map((l) => String(l.n).length)) * 18);
            const COL = 200;
            const H = Math.max(260, (leaves.length - 1) * ROW + 150);
            const top = (H - (leaves.length - 1) * ROW) / 2;
            const Y = (nd) => top + nd._row * ROW;
            const GX = (d) => IN_X + 110 + (maxD - d) * COL;
            const outPt = (nd) => (nd.t === 'v' ? [IN_X + 24, Y(nd)] : [GX(nd._d) + GATE[nd.t].out, Y(nd)]);
            const wire = (from, to) => {
                const [x1, y1] = from;
                const [x2, y2] = to;
                if (Math.abs(y1 - y2) < 1) return `M${x1} ${y1} H${x2}`;
                const xm = Math.max(x1 + 14, x2 - 30);
                return `M${x1} ${y1} H${xm} V${y2} H${x2}`;
            };
            let wires = '';
            let gates = '';
            let ins = '';
            const draw = (nd) => {
                if (nd.t === 'v') {
                    const y = Y(nd);
                    ins += `<text class="vl-gname" x="${IN_X - 34}" y="${y + 10}">${esc(nd.n)}</text><g class="vl-gin" data-n="${nd._id}"><circle cx="${IN_X}" cy="${y}" r="22"/><text class="vl-ginv" data-n="${nd._id}" x="${IN_X}" y="${y + 9}">?</text></g>`;
                    return;
                }
                const g = GATE[nd.t];
                const gx = GX(nd._d);
                const gy = Y(nd);
                gates += `<g class="vl-gbody" data-n="${nd._id}" transform="translate(${gx} ${gy - 36})"><path d="${g.d}"/>${nd.t === 'not' ? '<circle cx="84" cy="36" r="8"/>' : ''}<text x="${g.tx}" y="44">${nd.t.toUpperCase()}</text></g>`;
                const kids = nd.t === 'not' ? [nd.x] : [nd.l, nd.r];
                kids.forEach((k, j) => {
                    const pinY = nd.t === 'not' ? gy : gy + (j === 0 ? -18 : 18);
                    wires += `<path class="vl-wire" data-n="${k._id}" d="${wire(outPt(k), [gx + g.pin, pinY])}"/>`;
                    draw(k);
                });
            };
            draw(E);
            const [ox, oy] = outPt(E);
            const lampX = ox + 86;
            wires += `<path class="vl-wire" data-n="${E._id}" d="M${ox} ${oy} H${lampX - 26}"/>`;
            const W = lampX + 52 + String(outName).length * 19;
            circ.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="vl-gsvg" role="img" aria-label="${esc(src)}">${wires}${gates}${ins}<g class="vl-lamp" data-n="${E._id}"><circle cx="${lampX}" cy="${oy}" r="26"/><text x="${lampX}" y="${oy + 10}">?</text></g><text class="vl-gname out" x="${lampX + 36}" y="${oy + 10}">${esc(outName)}</text></svg><div class="vl-gexpr">${esc(outName)} = ${esc(String(src).replace(/\b(and|or|not)\b/gi, (m) => m.toUpperCase()).replace(/\s+/g, ' '))}</div>`;
            names = [];
            leaves.forEach((l) => { if (!names.includes(l.n)) names.push(l.n); });
            const rows = 2 ** names.length;
            tt.style.gridTemplateColumns = `repeat(${names.length + 1}, minmax(0, 1fr))`;
            tt.innerHTML = names.map((x) => `<div class="vl-th">${esc(x)}</div>`).join('') + `<div class="vl-th out">${esc(outName)}</div>`
                + Array.from({ length: rows }, (_, r) => {
                    const bits = r.toString(2).padStart(names.length, '0');
                    return bits.split('').map((b) => `<div class="vl-td in" data-r="${r}">${b}</div>`).join('') + `<div class="vl-td in out" data-r="${r}" data-o="1"></div>`;
                }).join('');
        };
        const paint = () => {
            const val = new Map();
            const walk = (nd) => {
                let r;
                if (nd.t === 'v') r = env[nd.n] ? 1 : 0;
                else if (nd.t === 'not') r = walk(nd.x) ? 0 : 1;
                else if (nd.t === 'and') r = walk(nd.l) & walk(nd.r);
                else r = walk(nd.l) | walk(nd.r);
                val.set(nd._id, r);
                return r;
            };
            walk(E);
            circ.classList.add('live');
            circ.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('on', val.get(+x.dataset.n) === 1));
            circ.querySelectorAll('.vl-ginv').forEach((t) => { t.textContent = val.get(+t.dataset.n); });
            const lampT = circ.querySelector('.vl-lamp text');
            if (lampT) lampT.textContent = val.get(E._id);
        };
        const fillRow = (r) => {
            const bits = r.toString(2).padStart(names.length, '0');
            const e = {};
            names.forEach((x, i) => { e[x] = +bits[i]; });
            const cellEl = tt.querySelector(`.vl-td[data-r="${r}"][data-o]`);
            if (cellEl) {
                cellEl.textContent = evalE(E, e);
                cellEl.classList.add('done');
            }
            filled.add(r);
        };
        build(c.e);
        return {
            el,
            act(a) {
                if (a.e) build(a.e);
                if (has(a, 'in')) {
                    const bits = String(a.in);
                    env = {};
                    names.forEach((x, i) => { env[x] = +bits[i] || 0; });
                    paint();
                    const r = parseInt(bits.padEnd(names.length, '0').slice(0, names.length), 2);
                    fillRow(r);
                    tt.querySelectorAll('.vl-td').forEach((x) => x.classList.toggle('hl', +x.dataset.r === r));
                }
                if (a.fill) for (let r = 0; r < 2 ** names.length; r++) fillRow(r);
                if (has(a, 'tt')) el.classList.toggle('no-tt', !a.tt);
                if (has(a, 'note')) {
                    note.innerHTML = a.note ? md(a.note) : '';
                    note.classList.toggle('in', !!a.note);
                }
            }
        };
    };

    // ---------- Array of boxes: compare, swap, pointers, ranges ----------
    T.array = (c, S) => {
        let vals = Array.isArray(c.v) ? c.v.slice() : String(c.v).split('');
        const el = h('div', `vl-array${vals.length > 8 ? ' many' : ''}`);
        el.innerHTML = '<div class="vl-arr-in"><div class="vl-ptrs"></div><div class="vl-cells"></div></div><div class="vl-arr-note"></div>';
        const cellsEl = el.querySelector('.vl-cells');
        const ptrEl = el.querySelector('.vl-ptrs');
        const note = el.querySelector('.vl-arr-note');
        const build = () => {
            cellsEl.innerHTML = vals.map((x, i) => `<div class="vl-cell" data-i="${i}"><span class="vl-cell-v">${esc(x)}</span>${c.idx === false ? '' : `<span class="vl-cell-i">${i}</span>`}</div>`).join('');
        };
        build();
        const cell = (i) => cellsEl.children[i];
        const all = () => [...cellsEl.children];
        const ptrs = {};
        const placePtrs = () => {
            const at = {};
            Object.entries(ptrs).forEach(([name, i]) => {
                let p = ptrEl.querySelector(`[data-p="${name}"]`);
                if (i == null || i < 0 || i >= vals.length) { if (p) p.remove(); return; }
                if (!p) {
                    p = h('span', 'vl-ptr', `<span>${esc(name)}</span>${ico('caret-down')}`);
                    p.dataset.p = name;
                    ptrEl.append(p);
                    if (!S.instant) S.fx(p, [{ opacity: 0, transform: 'translate(-50%, -20px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], 400);
                }
                const k = (at[i] = (at[i] || 0) + 1) - 1;
                const ce = cell(i);
                p.style.left = `${ce.offsetLeft + ce.offsetWidth / 2}px`;
                p.style.bottom = `${k * 44}px`;
            });
        };
        const swap = (i, j) => {
            const a = cell(i);
            const b = cell(j);
            const dx = b.offsetLeft - a.offsetLeft;
            [vals[i], vals[j]] = [vals[j], vals[i]];
            a.querySelector('.vl-cell-v').textContent = vals[i];
            b.querySelector('.vl-cell-v').textContent = vals[j];
            S.fx(a.querySelector('.vl-cell-v'), [{ transform: `translate(${dx}px, 0)` }, { transform: `translate(${dx / 2}px, -58px)`, offset: 0.5 }, { transform: 'none' }], 760);
            S.fx(b.querySelector('.vl-cell-v'), [{ transform: `translate(${-dx}px, 0)` }, { transform: `translate(${-dx / 2}px, 58px)`, offset: 0.5 }, { transform: 'none' }], 760);
        };
        return {
            el,
            mount: placePtrs,
            act(a) {
                let need = 0;
                if (a.v) {
                    vals = Array.isArray(a.v) ? a.v.slice() : String(a.v).split('');
                    build();
                }
                if (a.reset) all().forEach((x) => { x.className = 'vl-cell'; });
                if (a.clear) all().forEach((x) => x.classList.remove('cmp', 'hl', 'bad', 'rng'));
                if (has(a, 'cmp')) all().forEach((x, i) => x.classList.toggle('cmp', list(a.cmp).includes(i)));
                if (a.swap) { swap(a.swap[0], a.swap[1]); need = 800; }
                if (has(a, 'hl')) all().forEach((x, i) => x.classList.toggle('hl', list(a.hl).includes(i)));
                if (has(a, 'ok')) (a.ok === 'all' ? all().map((_, i) => i) : list(a.ok)).forEach((i) => cell(i).classList.add('ok'));
                if (has(a, 'bad')) list(a.bad).forEach((i) => cell(i).classList.add('bad'));
                if (has(a, 'dim')) for (let i = a.dim[0]; i <= a.dim[1]; i++) cell(i).classList.add('dim');
                if (has(a, 'rng')) all().forEach((x, i) => x.classList.toggle('rng', !!a.rng && i >= a.rng[0] && i <= a.rng[1]));
                if (a.ptr) {
                    Object.assign(ptrs, a.ptr);
                    placePtrs();
                } else if (a.v) placePtrs();
                if (has(a, 'note')) {
                    note.innerHTML = a.note ? md(a.note) : '';
                    note.classList.toggle('in', !!a.note);
                }
                return need;
            }
        };
    };

    // ---------- Rows of groups (merge sort, run-length encoding) ----------
    T.split = (c) => {
        const el = h('div', 'vl-split');
        el.innerHTML = c.rows.map((row, r) => `<div class="vl-lvl" data-r="${r}">${c.labels ? `<span class="vl-lvl-l">${md(c.labels[r] || '')}</span>` : ''}<div class="vl-groups">${row.map((g, k) => `<div class="vl-grp" data-g="${k}">${list(g).map((x) => `<span class="vl-cell sm"><span class="vl-cell-v">${esc(x)}</span></span>`).join('')}</div>`).join('')}</div></div>`).join('');
        const rows = [...el.children];
        let shown = c.show || 0;
        rows.forEach((r, i) => r.classList.toggle('in', i < shown));
        return {
            el,
            act(a) {
                shown = reveal(a, shown, rows.length, ['hl']);
                rows.forEach((r, i) => {
                    r.classList.toggle('in', i < shown);
                    r.classList.toggle('cur', i === shown - 1);
                });
                el.querySelectorAll('.vl-grp').forEach((g) => g.classList.remove('hl'));
                if (has(a, 'hl') && a.hl) {
                    const g = el.querySelector(`.vl-lvl[data-r="${a.hl[0]}"] .vl-grp[data-g="${a.hl[1]}"]`);
                    if (g) g.classList.add('hl');
                }
            }
        };
    };

    // ---------- Diagram of boxes and arrows (CPU, networks, flowcharts, pipelines) ----------
    const SHAPE = {
        dia: '<svg class="vl-nbg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,2 98,50 50,98 2,50" vector-effect="non-scaling-stroke"/></svg>',
        io: '<svg class="vl-nbg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="12,2 98,2 88,98 2,98" vector-effect="non-scaling-stroke"/></svg>'
    };
    T.flow = (c, S) => {
        const uid = `${S.uid}f${++seq}`;
        const nodes = c.n.map((r) => ({ id: r[0], x: r[1], y: r[2], label: r[3], icon: r[4], shape: r[5] || 'box', w: r[6], vis: !!c.all, st: '', hl: false, dim: false }));
        const edges = (c.e || []).map((r) => ({ a: r[0], b: r[1], label: r[2] || '', o: Object.assign({}, r[3] || {}), cut: false }));
        if (S.narrow && c.tr !== false) {
            const xs = nodes.map((nd) => nd.x);
            const ys = nodes.map((nd) => nd.y);
            if (Math.max(...xs) - Math.min(...xs) > (Math.max(...ys) - Math.min(...ys)) * 1.2) {
                nodes.forEach((nd) => { [nd.x, nd.y] = [nd.y, nd.x]; });
                edges.forEach((e) => { if (e.o.via) e.o.via = e.o.via.map(([x, y]) => [y, x]); });
            }
        }
        const byId = {};
        nodes.forEach((nd) => { byId[nd.id] = nd; });
        // keep the bottom free for notes, so a note never covers a box
        const hasNote = (c.b || []).some((x) => Array.isArray(x) && x[1] && x[1].note);
        const el = h('div', `vl-flow${c.small ? ' small' : ''}${hasNote ? ' has-note' : ''}`);
        el.innerHTML = `<svg class="vl-fsvg" aria-hidden="true"><defs><marker id="vlA${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z"/></marker></defs><g class="vl-fe"></g></svg><div class="vl-fn"></div><div class="vl-fnote"></div>`;
        const svg = el.querySelector('svg');
        const eg = el.querySelector('.vl-fe');
        const nl = el.querySelector('.vl-fn');
        const note = el.querySelector('.vl-fnote');
        nodes.forEach((nd) => {
            const [lab, val] = String(nd.label == null ? '' : nd.label).split('|');
            const d = h('div', `vl-node s-${nd.shape}`);
            d.dataset.id = nd.id;
            d.style.left = `${nd.x}%`;
            d.style.top = `${nd.y}%`;
            if (nd.w) d.style.width = `${nd.w}px`;
            d.innerHTML = `${SHAPE[nd.shape] || ''}${nd.icon ? `<span class="vl-node-ic">${ico(nd.icon)}</span>` : ''}${lab ? `<span class="vl-node-l">${md(lab)}</span>` : ''}${val != null ? `<span class="vl-node-v">${md(val)}</span>` : ''}`;
            nd.el = d;
            nl.append(d);
        });
        let W = 1;
        let H = 1;
        const P = (p) => [(p[0] / 100) * W, (p[1] / 100) * H];
        const clip = (nd, tx, ty) => {
            const dx = tx - nd.cx;
            const dy = ty - nd.cy;
            const len = Math.hypot(dx, dy);
            if (!len) return [nd.cx, nd.cy];
            const t = nd.shape === 'dia'
                ? 1 / (Math.abs(dx) / nd.hw + Math.abs(dy) / nd.hh)
                : Math.min(nd.hw / Math.max(Math.abs(dx), 1e-6), nd.hh / Math.max(Math.abs(dy), 1e-6));
            const tt = Math.min(1, t + 7 / len);
            return [nd.cx + dx * tt, nd.cy + dy * tt];
        };
        const findEdge = (a, b) => edges.find((e) => e.a === a && e.b === b) || edges.find((e) => e.a === b && e.b === a);
        const mount = () => {
            W = nl.offsetWidth || 1;
            H = nl.offsetHeight || 1;
            svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
            nodes.forEach((nd) => {
                nd.hw = nd.el.offsetWidth / 2;
                nd.hh = nd.el.offsetHeight / 2;
                // keep every box fully inside the diagram area
                nd.cx = Math.max(nd.hw + 4, Math.min(W - nd.hw - 4, (nd.x / 100) * W));
                nd.cy = Math.max(nd.hh + 4, Math.min(H - nd.hh - 4, (nd.y / 100) * H));
                nd.el.style.left = `${nd.cx}px`;
                nd.el.style.top = `${nd.cy}px`;
            });
            eg.innerHTML = '';
            nl.querySelectorAll('.vl-elab').forEach((x) => x.remove());
            edges.forEach((e) => {
                const A = byId[e.a];
                const B = byId[e.b];
                if (!A || !B) return;
                const via = (e.o.via || []).map(P);
                const first = via[0] || [B.cx, B.cy];
                const last = via[via.length - 1] || [A.cx, A.cy];
                e.pts = [clip(A, first[0], first[1]), ...via, clip(B, last[0], last[1])];
                const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                g.setAttribute('class', `vl-edge${e.o.dash ? ' dash' : ''}`);
                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', `M${e.pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L')}`);
                if (e.o.arrow !== 'none') path.setAttribute('marker-end', `url(#vlA${uid})`);
                if (e.o.arrow === 'both') path.setAttribute('marker-start', `url(#vlA${uid})`);
                g.append(path);
                const mid = Math.floor((e.pts.length - 1) / 2);
                const p1 = e.pts[mid];
                const p2 = e.pts[mid + 1] || p1;
                const mx = (p1[0] + p2[0]) / 2;
                const my = (p1[1] + p2[1]) / 2;
                const x = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                x.setAttribute('class', 'vl-cutx');
                x.setAttribute('d', `M${mx - 14} ${my - 14} L${mx + 14} ${my + 14} M${mx + 14} ${my - 14} L${mx - 14} ${my + 14}`);
                g.append(x);
                eg.append(g);
                e.g = g;
                if (e.label) {
                    const lab = h('span', 'vl-elab', md(e.label));
                    lab.style.left = `${mx}px`;
                    lab.style.top = `${my}px`;
                    nl.append(lab);
                    e.labEl = lab;
                }
            });
            paint();
        };
        const paint = () => {
            nodes.forEach((nd) => {
                nd.el.classList.toggle('in', nd.vis);
                nd.el.classList.toggle('hl', nd.hl);
                nd.el.classList.toggle('dim', nd.dim);
                nd.el.dataset.st = nd.st;
            });
            edges.forEach((e) => {
                if (!e.g) return;
                const on = byId[e.a].vis && byId[e.b].vis && !e.o.hide;
                e.g.classList.toggle('in', on);
                e.g.classList.toggle('cut', e.cut);
                e.g.classList.toggle('hot', !!e.hot);
                if (e.labEl) e.labEl.classList.toggle('in', on);
            });
        };
        const travel = (ids, tok, stay) => {
            nl.querySelectorAll('.vl-tok').forEach((t) => t.remove());
            const pts = [];
            for (let i = 0; i < ids.length - 1; i++) {
                const a = byId[ids[i]];
                const b = byId[ids[i + 1]];
                if (!a || !b) continue;
                const e = findEdge(ids[i], ids[i + 1]);
                let seg = e && e.pts ? e.pts.slice() : [];
                if (e && e.a !== ids[i]) seg = seg.reverse();
                if (!pts.length) pts.push([a.cx, a.cy]);
                pts.push(...seg, [b.cx, b.cy]);
            }
            if (pts.length < 2 || (S.instant && !stay)) return 0;
            const t = h('div', 'vl-tok', tok ? (String(tok).startsWith('i:') ? ico(String(tok).slice(2)) : md(tok)) : '');
            nl.append(t);
            const last = pts[pts.length - 1];
            t.style.left = `${last[0] - t.offsetWidth / 2}px`;
            t.style.top = `${last[1] - t.offsetHeight / 2}px`;
            if (S.instant) return 0;
            let L = 0;
            const at = [0];
            for (let i = 1; i < pts.length; i++) {
                L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
                at.push(L);
            }
            const span = stay ? 1 : 0.92;
            const kf = pts.map((p, i) => ({ transform: `translate(${p[0] - last[0]}px, ${p[1] - last[1]}px)`, offset: (L ? at[i] / L : i / (pts.length - 1)) * span }));
            if (!stay) kf.push({ transform: 'translate(0, 0) scale(.4)', opacity: 0, offset: 1 });
            const dur = Math.min(3400, 600 + L * 1.7);
            const an = S.fx(t, kf, dur, { ease: 'linear', fill: 'both' });
            if (an && !stay) an.onfinish = () => t.remove();
            return dur + 150;
        };
        return {
            el,
            mount,
            act(a) {
                let need = 0;
                if (empty(a)) {
                    const nx = nodes.find((nd) => !nd.vis);
                    if (nx) nx.vis = true;
                }
                if (a.all || a.show === '*') nodes.forEach((nd) => { nd.vis = true; });
                else if (has(a, 'show')) list(a.show).forEach((id) => { if (byId[id]) byId[id].vis = true; });
                if (has(a, 'hide')) list(a.hide).forEach((id) => { if (byId[id]) byId[id].vis = false; });
                if (has(a, 'hl')) nodes.forEach((nd) => { nd.hl = list(a.hl).includes(nd.id); });
                if (has(a, 'dim')) nodes.forEach((nd) => { nd.dim = list(a.dim).includes(nd.id); });
                if (a.clear) nodes.forEach((nd) => { nd.st = ''; });
                if (has(a, 'ok')) list(a.ok).forEach((id) => { if (byId[id]) byId[id].st = 'ok'; });
                if (has(a, 'bad')) list(a.bad).forEach((id) => { if (byId[id]) byId[id].st = 'bad'; });
                if (has(a, 'cut')) list(a.cut).forEach((id) => { const [x, y] = String(id).split('>'); const e = findEdge(x, y); if (e) e.cut = true; });
                if (has(a, 'hot')) {
                    edges.forEach((e) => { e.hot = false; });
                    list(a.hot).forEach((id) => { const [x, y] = String(id).split('>'); const e = findEdge(x, y); if (e) e.hot = true; });
                }
                if (a.set) Object.entries(a.set).forEach(([id, val]) => {
                    const nd = byId[id];
                    if (!nd) return;
                    let v = nd.el.querySelector('.vl-node-v');
                    if (!v) { v = h('span', 'vl-node-v'); nd.el.append(v); }
                    v.innerHTML = md(val);
                    S.fx(v, [{ transform: 'scale(1.35)', color: '#fde68a' }, { transform: 'none' }], 520);
                });
                if (a.lab) Object.entries(a.lab).forEach(([id, val]) => {
                    const nd = byId[id];
                    const l = nd && nd.el.querySelector('.vl-node-l');
                    if (l) l.innerHTML = md(val);
                });
                paint();
                if (a.go) need = travel(list(a.go), a.tok, a.stay);
                if (has(a, 'note')) {
                    note.innerHTML = a.note ? md(a.note) : '';
                    note.classList.toggle('in', !!a.note);
                }
                return need;
            }
        };
    };

    // ---------- Layers (TCP/IP, software layers), with a packet that gains headers ----------
    T.stack = (c, S) => {
        const layers = c.layers.map(list);
        const el = h('div', `vl-stack${c.pkt ? ' has-pkt' : ''}`);
        el.innerHTML = `<div class="vl-layers">${layers.map((L, i) => `<div class="vl-layer" data-i="${i}" style="--i:${i}">${L[2] ? `<span class="vl-layer-ic">${ico(L[2])}</span>` : ''}<span class="vl-layer-n">${md(L[0])}</span>${L[1] ? `<span class="vl-layer-d">${md(L[1])}</span>` : ''}</div>`).join('')}</div>${c.pkt ? '<div class="vl-pkt" aria-hidden="true"></div>' : ''}`;
        const rows = [...el.querySelectorAll('.vl-layer')];
        const pkt = el.querySelector('.vl-pkt');
        let shown = 0;
        let lastK = -1;
        const showPkt = (k) => {
            if (!pkt) return;
            if (k == null || k < 0) { pkt.classList.remove('in'); lastK = -1; return; }
            const parts = c.pkt.slice(0, k + 1).reverse();
            pkt.innerHTML = parts.map((p, i) => `<span class="vl-pkt-p${i === parts.length - 1 ? ' data' : ''}" style="--i:${i}">${md(p)}</span>`).join('');
            const r = rows[Math.min(k, rows.length - 1)];
            pkt.style.top = `${r.offsetTop + r.offsetHeight / 2}px`;
            pkt.classList.add('in');
            if (k > lastK && parts.length > 1) S.fx(pkt.firstChild, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], 480, { delay: 300 });
            lastK = k;
        };
        return {
            el,
            act(a) {
                shown = reveal(a, shown, rows.length, ['hl', 'pkt']);
                const hl = has(a, 'hl') ? list(a.hl) : has(a, 'pkt') ? [a.pkt] : [shown - 1];
                rows.forEach((r, i) => {
                    r.classList.toggle('in', i < shown);
                    r.classList.toggle('hl', hl.includes(i));
                });
                if (has(a, 'pkt')) showPkt(a.pkt);
                return 800;
            }
        };
    };

    // ---------- Code with line highlights, variables, output and a web preview ----------
    const KW = {
        ps: new Set('SET TO IF THEN ELSE END WHILE DO FOR FROM STEP EACH FOREACH REPEAT UNTIL TIMES RECEIVE SEND DISPLAY KEYBOARD PROCEDURE FUNCTION BEGIN RETURN AND OR NOT MOD DIV LENGTH INTEGER REAL STRING BOOLEAN CHARACTER CONST TRUE FALSE OPEN READ WRITE CLOSE'.split(' ')),
        py: new Set('def return if elif else while for in range print input int float str len and or not True False import from as with open global None break continue upper lower append'.split(' ')),
        sql: new Set('SELECT FROM WHERE ORDER BY ASC DESC INSERT INTO VALUES UPDATE SET DELETE AND OR LIKE CREATE TABLE PRIMARY KEY'.split(' '))
    };
    const hlCode = (line, lang) => {
        if (lang === 'html') {
            return esc(line).replace(/(&lt;\/?)([a-zA-Z0-9]+)(.*?)(\/?&gt;)/g, (m, a, tag, attrs, z) => `<span class="k">${a}${tag}</span><span class="a">${attrs}</span><span class="k">${z}</span>`);
        }
        if (lang === 'css') {
            const m = /^(\s*)([a-z-]+)(\s*:\s*)([^;]*)(;?)(.*)$/.exec(line);
            if (m && !/[{}]/.test(line)) return `${m[1]}<span class="a">${esc(m[2])}</span>${esc(m[3])}<span class="s">${esc(m[4])}</span>${esc(m[5])}${esc(m[6])}`;
            return `<span class="k">${esc(line)}</span>`;
        }
        const kw = KW[lang] || new Set();
        const cm = lang === 'sql' ? '--' : '#';
        let code = line;
        let comment = '';
        const ci = line.indexOf(cm);
        if (ci >= 0 && (line.slice(0, ci).match(/['"]/g) || []).length % 2 === 0) {
            code = line.slice(0, ci);
            comment = line.slice(ci);
        }
        const re = /('[^']*'|"[^"]*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)|([^'"A-Za-z_0-9]+)/g;
        let out = '';
        let m;
        while ((m = re.exec(code))) {
            if (m[1]) out += `<span class="s">${esc(m[1])}</span>`;
            else if (m[2]) out += `<span class="n">${m[2]}</span>`;
            else if (m[3]) out += kw.has(m[3]) ? `<span class="k">${m[3]}</span>` : esc(m[3]);
            else out += esc(m[0]);
        }
        return out + (comment ? `<span class="c">${esc(comment)}</span>` : '');
    };
    T.code = (c, S) => {
        const side = !!(c.vars || c.out || c.pv);
        const el = h('div', `vl-code${side ? ' side' : ''}${c.pv ? ' has-pv' : ''}`);
        el.innerHTML = `<div class="vl-src">${c.title ? `<div class="vl-src-t">${md(c.title)}</div>` : ''}<div class="vl-lines"></div></div>${side ? `<div class="vl-cside">${c.vars ? '<div class="vl-vars"></div>' : ''}${c.out ? `<div class="vl-out"><div class="vl-out-t">${ico('terminal')} Output</div><div class="vl-out-b"></div></div>` : ''}${c.pv ? `<div class="vl-web"><div class="vl-web-t"><i></i><i></i><i></i><span>${esc(c.pvTitle || 'Browser')}</span></div><div class="vl-web-b"></div></div>` : ''}</div>` : ''}<div class="vl-cnote"></div>`;
        const linesEl = el.querySelector('.vl-lines');
        const vars = el.querySelector('.vl-vars');
        const out = el.querySelector('.vl-out-b');
        const pvb = el.querySelector('.vl-web-b');
        const note = el.querySelector('.vl-cnote');
        let code = String(c.code);
        const draw = () => {
            const lines = code.split('\n');
            linesEl.innerHTML = lines.map((l, i) => `<div class="vl-ln" data-n="${i + 1}"><span class="vl-ln-n">${i + 1}</span><span class="vl-ln-s">${hlCode(l, c.lang) || ' '}</span></div>`).join('');
            const longest = Math.max(10, ...lines.map((l) => l.length));
            el.style.setProperty('--len', longest);
            el.style.setProperty('--rows', lines.length);
        };
        draw();
        if (vars) {
            const init = Array.isArray(c.vars) ? Object.fromEntries(c.vars.map((x) => [x, '\u2013'])) : c.vars;
            vars.innerHTML = Object.entries(init).map(([k, v]) => `<div class="vl-var" data-k="${esc(k)}"><span class="vl-var-k">${esc(k)}</span><span class="vl-var-v">${esc(v)}</span></div>`).join('');
        }
        if (pvb && c.pvHTML) pvb.innerHTML = c.pvHTML;
        const fit = () => {
            const src = el.querySelector('.vl-src');
            const w = src.clientWidth - 70;
            const rows = code.split('\n').length;
            const longest = Math.max(10, ...code.split('\n').map((l) => l.length));
            const byW = w / (longest * 0.61);
            const byH = (src.clientHeight - (c.title ? 50 : 16)) / (rows * 1.5);
            linesEl.style.fontSize = `${Math.max(15, Math.min(30, byW, byH))}px`;
        };
        return {
            el,
            mount: fit,
            act(a) {
                if (a.code) {
                    code = String(a.code);
                    draw();
                    fit();
                }
                if (has(a, 'ln')) {
                    const L = a.ln == null ? [] : Array.isArray(a.ln) ? a.ln : [a.ln, a.ln];
                    linesEl.querySelectorAll('.vl-ln').forEach((x) => {
                        const k = +x.dataset.n;
                        x.classList.toggle('hl', L.length > 0 && k >= L[0] && k <= L[1]);
                    });
                }
                if (a.mark) Object.entries(a.mark).forEach(([k, kind]) => {
                    const x = linesEl.querySelector(`.vl-ln[data-n="${k}"]`);
                    if (x) {
                        x.classList.remove('m-bad', 'm-ok');
                        if (kind) x.classList.add(`m-${kind}`);
                    }
                });
                if (a.set && vars) Object.entries(a.set).forEach(([k, v]) => {
                    let x = vars.querySelector(`.vl-var[data-k="${CSS.escape(k)}"]`);
                    if (!x) {
                        x = h('div', 'vl-var', `<span class="vl-var-k">${esc(k)}</span><span class="vl-var-v"></span>`);
                        x.dataset.k = k;
                        vars.append(x);
                    }
                    const vv = x.querySelector('.vl-var-v');
                    vv.textContent = v;
                    S.fx(vv, [{ transform: 'scale(1.4)', color: '#fde68a' }, { transform: 'none' }], 560);
                });
                if (a.cls && out) out.innerHTML = '';
                if (has(a, 'out') && out) list(a.out).forEach((line) => {
                    const ln = h('div', 'vl-out-l', esc(line));
                    out.append(ln);
                    S.fx(ln, [{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], 360);
                });
                if (has(a, 'pv') && pvb) {
                    pvb.innerHTML = a.pv;
                    S.fx(pvb, [{ opacity: 0.2 }, { opacity: 1 }], 420);
                }
                if (has(a, 'note')) {
                    note.innerHTML = a.note ? md(a.note) : '';
                    note.classList.toggle('in', !!a.note);
                }
            }
        };
    };

    // ---------- Bitmap pixels and colour depth ----------
    T.pixels = (c) => {
        const el = h('div', 'vl-pixels');
        el.innerHTML = '<div class="vl-pxwrap"><div class="vl-pxgrid"></div></div><div class="vl-pxinfo"></div>';
        const grid = el.querySelector('.vl-pxgrid');
        const info = el.querySelector('.vl-pxinfo');
        let img = c;
        const build = () => {
            const px = String(img.px).replace(/\s+/g, '');
            grid.style.setProperty('--w', img.pw);
            grid.style.setProperty('--h', img.ph);
            grid.style.aspectRatio = `${img.pw} / ${img.ph}`;
            grid.innerHTML = px.split('').map((ch, i) => {
                const k = parseInt(ch, 36);
                return `<span class="vl-px" style="--c:${img.pal[k] || '#000'};--d:${Math.floor(i / img.pw) + (i % img.pw) * 0.25}"><b>${img.depth ? k.toString(2).padStart(img.depth, '0') : ''}</b></span>`;
            }).join('');
            grid.classList.toggle('dense', img.pw * (img.depth || 1) > 32);
        };
        build();
        return {
            el,
            act(a) {
                if (a.img) {
                    img = Object.assign({}, c, a.img);
                    build();
                    el.classList.add('drawn');
                }
                if (has(a, 'draw')) el.classList.toggle('drawn', !!a.draw);
                if (has(a, 'bin')) el.classList.toggle('bin', !!a.bin);
                if (has(a, 'info')) {
                    info.innerHTML = a.info ? md(a.info) : '';
                    info.classList.toggle('in', !!a.info);
                }
                return 1200;
            }
        };
    };

    // ---------- Sound: an analogue wave, samples and bit depth ----------
    T.wave = (c, S) => {
        const VW = 1000;
        const VH = 440;
        const X0 = 70;
        const X1 = 975;
        const MID = 220;
        const AMP = 175;
        const f = (t) => 0.62 * Math.sin(2 * Math.PI * 1.35 * t) + 0.3 * Math.sin(2 * Math.PI * 3.2 * t + 0.9);
        const X = (t) => X0 + t * (X1 - X0);
        const Yv = (v) => MID - (v / 0.95) * AMP;
        let d = '';
        for (let i = 0; i <= 240; i++) d += `${i ? 'L' : 'M'}${X(i / 240).toFixed(1)} ${Yv(f(i / 240)).toFixed(1)}`;
        const el = h('div', 'vl-wave');
        el.innerHTML = `<svg viewBox="0 0 ${VW} ${VH}" class="vl-wsvg" role="img" aria-label="A sound wave being sampled"><g class="vl-wlv"></g><line class="vl-axis" x1="${X0}" y1="${MID}" x2="${X1}" y2="${MID}"/><line class="vl-axis" x1="${X0}" y1="28" x2="${X0}" y2="${VH - 28}"/><text class="vl-wl" x="${X1}" y="${MID + 34}" text-anchor="end">time</text><text class="vl-wl" x="${X0 + 12}" y="40">amplitude</text><path class="vl-wpath" d="${d}" pathLength="1"/><path class="vl-wstep" d="" /><g class="vl-wsm"></g></svg><div class="vl-winfo"></div>`;
        const lv = el.querySelector('.vl-wlv');
        const sm = el.querySelector('.vl-wsm');
        const step = el.querySelector('.vl-wstep');
        const info = el.querySelector('.vl-winfo');
        let rate = 0;
        let depth = 0;
        let bin = false;
        const levelY = (q, L) => MID + AMP - (q / (L - 1)) * 2 * AMP;
        const draw = () => {
            const L = depth ? 2 ** depth : 0;
            lv.innerHTML = L ? Array.from({ length: L }, (_, q) => `<line x1="${X0}" x2="${X1}" y1="${levelY(q, L).toFixed(1)}" y2="${levelY(q, L).toFixed(1)}"/>${L <= 16 ? `<text x="${X0 - 10}" y="${(levelY(q, L) + 6).toFixed(1)}">${q.toString(2).padStart(depth, '0')}</text>` : ''}`).join('') : '';
            let s = '';
            let st = '';
            for (let i = 0; i < rate; i++) {
                const t = (i + 0.5) / rate;
                const v = f(t);
                let y = Yv(v);
                let q = null;
                if (L) {
                    q = Math.max(0, Math.min(L - 1, Math.round(((y - (MID + AMP)) / (-2 * AMP)) * (L - 1))));
                    y = levelY(q, L);
                }
                const x = X(t);
                s += `<line class="vl-wln" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${MID}" y2="${y.toFixed(1)}" style="--i:${i}"/><circle class="vl-wdot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rate > 24 ? 5 : 8}" style="--i:${i}"/>`;
                if (bin && q != null && rate <= 14) s += `<text class="vl-wbin" x="${x.toFixed(1)}" y="${(y - 18).toFixed(1)}">${q.toString(2).padStart(depth, '0')}</text>`;
                const xa = X(i / rate);
                const xb = X((i + 1) / rate);
                st += `${i ? 'L' : 'M'}${xa.toFixed(1)} ${y.toFixed(1)} L${xb.toFixed(1)} ${y.toFixed(1)}`;
            }
            sm.innerHTML = s;
            step.setAttribute('d', st);
        };
        return {
            el,
            act(a) {
                if (has(a, 'wave')) el.classList.toggle('drawn', !!a.wave);
                if (has(a, 'rate')) { rate = a.rate; el.classList.add('drawn'); }
                if (has(a, 'depth')) depth = a.depth;
                if (has(a, 'bin')) bin = !!a.bin;
                if (has(a, 'step')) el.classList.toggle('stepped', !!a.step);
                if (has(a, 'rate') || has(a, 'depth') || has(a, 'bin')) draw();
                if (has(a, 'info')) {
                    info.innerHTML = a.info ? md(a.info) : '';
                    info.classList.toggle('in', !!a.info);
                }
                return 1300;
            }
        };
    };

    // ---------- Ciphers: Caesar, Vigenère and rail fence ----------
    const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    T.cipher = (c, S) => {
        const mode = c.mode || 'caesar';
        const text = String(c.text).toUpperCase();
        const el = h('div', `vl-cipher m-${mode}${String(c.text || '').length <= 8 ? ' short' : ''}`);
        const shiftOf = (i) => {
            if (mode === 'vig') {
                const kw = String(c.kw).toUpperCase();
                let k = 0;
                for (let j = 0; j < i; j++) if (/[A-Z]/.test(text[j])) k++;
                return AZ.indexOf(kw[k % kw.length]);
            }
            return c.key || 0;
        };
        const enc = (ch, k) => (/[A-Z]/.test(ch) ? AZ[(AZ.indexOf(ch) + k + 26) % 26] : ch);
        if (mode === 'rail') {
            const R = c.rails || 3;
            const pos = [];
            let r = 0;
            let d = 1;
            for (let i = 0; i < text.length; i++) {
                pos.push(r);
                if (R > 1) {
                    if (r === 0) d = 1;
                    else if (r === R - 1) d = -1;
                    r += d;
                }
            }
            el.style.setProperty('--len', text.length);
            el.innerHTML = `<div class="vl-rail" style="grid-template-columns: repeat(${text.length}, 1fr)">${Array.from({ length: R }, (_, rr) => text.split('').map((ch, i) => `<span class="vl-rc${pos[i] === rr ? ' has' : ''}" data-i="${i}" data-r="${rr}">${pos[i] === rr ? esc(ch) : ''}</span>`).join('')).join('')}</div><div class="vl-cout"><span class="vl-cout-l">Ciphertext</span><span class="vl-cout-t"></span></div>`;
            let placed = 0;
            let read = -1;
            const outT = el.querySelector('.vl-cout-t');
            const paint = () => {
                el.querySelectorAll('.vl-rc.has').forEach((x) => x.classList.toggle('in', +x.dataset.i < placed));
                el.querySelectorAll('.vl-rc').forEach((x) => x.classList.toggle('row', +x.dataset.r === read));
                let o = '';
                for (let rr = 0; rr <= read; rr++) for (let i = 0; i < text.length; i++) if (pos[i] === rr) o += text[i];
                outT.textContent = o;
            };
            return {
                el,
                act(a) {
                    if (a.all) { placed = text.length; read = R - 1; } else if (has(a, 'zig')) placed = a.zig === true || a.zig === 1 ? text.length : Math.min(text.length, placed + a.zig);
                    if (has(a, 'read')) read = Math.max(read, a.read);
                    paint();
                    return 900;
                }
            };
        }
        el.innerHTML = `${mode === 'caesar' ? `<div class="vl-strips"><div class="vl-strip top">${AZ.split('').map((ch) => `<span data-l="${ch}">${ch}</span>`).join('')}</div><div class="vl-strip bot">${AZ.split('').map((ch) => `<span data-l="${ch}">${ch}</span>`).join('')}</div></div>` : ''}<div class="vl-msg">${text.split('').map((ch, i) => `<div class="vl-mc" data-i="${i}">${mode === 'vig' ? `<span class="vl-mk"></span>` : ''}<span class="vl-mp">${esc(ch)}</span><span class="vl-mo"></span></div>`).join('')}</div>`;
        let done = 0;
        let shown = 0;
        const bot = el.querySelector('.vl-strip.bot');
        const setShift = (k) => {
            if (!bot) return;
            [...bot.children].forEach((s, i) => { s.textContent = AZ[(i + k) % 26]; });
            if (k && !S.instant) S.fx(bot, [{ transform: `translateX(${(k * 100) / 26}%)` }, { transform: 'none' }], 700);
        };
        const encOne = (i) => {
            const mc = el.querySelector(`.vl-mc[data-i="${i}"]`);
            const ch = text[i];
            const k = shiftOf(i);
            mc.querySelector('.vl-mo').textContent = enc(ch, k);
            mc.classList.add('done');
            el.querySelectorAll('.vl-mc').forEach((x) => x.classList.toggle('cur', x === mc));
            if (bot) {
                el.querySelectorAll('.vl-strip span').forEach((s) => s.classList.remove('hl'));
                const idx = AZ.indexOf(ch);
                if (idx >= 0) {
                    el.querySelector('.vl-strip.top').children[idx].classList.add('hl');
                    bot.children[idx].classList.add('hl');
                }
            }
            S.fx(mc.querySelector('.vl-mo'), [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], 360);
        };
        return {
            el,
            act(a) {
                if (has(a, 'strip')) { el.classList.toggle('strips', !!a.strip); setShift(0); }
                if (has(a, 'shift')) { el.classList.add('strips'); setShift(a.shift); }
                if (has(a, 'key')) el.classList.toggle('keys', !!a.key);
                if (el.classList.contains('keys')) el.querySelectorAll('.vl-mc').forEach((mc, i) => {
                    const ch = text[i];
                    if (!/[A-Z]/.test(ch)) return;
                    const k = shiftOf(i);
                    mc.querySelector('.vl-mk').innerHTML = `${AZ[k]}<small>+${k}</small>`;
                });
                if (has(a, 'msg')) shown = 1;
                const n = a.all ? text.length - done : has(a, 'enc') ? a.enc : 0;
                for (let j = 0; j < n && done < text.length; j++) encOne(done++);
                el.classList.toggle('msg', shown > 0 || done > 0);
                return 700;
            }
        };
    };

    // ---------- Pause-and-think question ----------
    T.quiz = (c, S) => {
        const el = h('div', 'vl-quiz');
        el.innerHTML = `<div class="vl-quiz-q">${md(c.q)}</div><div class="vl-quiz-o${c.o.some((o) => String(o).length > 34) ? ' long' : ''}">${c.o.map((o, i) => `<button type="button" class="vl-opt" data-k="${i}" disabled><span class="vl-opt-k">${'ABCD'[i]}</span><span class="vl-opt-t">${md(o)}</span></button>`).join('')}</div><div class="vl-quiz-foot"><div class="vl-quiz-timer"><span></span></div><div class="vl-quiz-why"></div></div>`;
        const ctl = { el, chosen: null };
        const opts = [...el.querySelectorAll('.vl-opt')];
        const bar = el.querySelector('.vl-quiz-timer span');
        let anim = null;
        opts.forEach((b) => b.addEventListener('click', (e) => {
            e.stopPropagation();
            S.answer(+b.dataset.k);
        }));
        ctl.countdown = (ms, total) => {
            if (anim) { anim.cancel(); anim = null; }
            if (ms == null) return;
            if (!ms) { bar.style.width = '0%'; return; }
            const from = Math.max(0, Math.min(1, ms / total));
            bar.style.width = '0%';
            if (bar.animate) anim = bar.animate([{ width: `${from * 100}%` }, { width: '0%' }], { duration: ms, easing: 'linear' });
        };
        ctl.act = (a) => {
            if (a.ask) {
                el.classList.add('ask');
                opts.forEach((b) => { b.disabled = false; });
            }
            if (a.reveal) {
                el.classList.add('rev');
                if (anim) { anim.cancel(); anim = null; }
                opts.forEach((b, i) => {
                    b.disabled = true;
                    b.classList.toggle('ok', i === c.a);
                    b.classList.toggle('bad', i === ctl.chosen && i !== c.a);
                    b.classList.toggle('mine', i === ctl.chosen);
                });
                const verdict = ctl.chosen == null ? '' : ctl.chosen === c.a ? '<b class="good">Correct!</b> ' : '<b class="bad">Not quite.</b> ';
                el.querySelector('.vl-quiz-why').innerHTML = verdict + md(c.why);
            }
        };
        return ctl;
    };

    // ---------- Common mistakes ----------
    T.mistake = (c) => {
        const el = h('div', 'vl-mistakes');
        el.innerHTML = c.items.map((m) => `<div class="vl-mis"><span class="vl-mis-ic">${ico('triangle-exclamation')}</span><div class="vl-mis-t">${md(m)}</div></div>`).join('');
        const rows = [...el.children];
        return {
            el,
            act(a) {
                const k = has(a, 'show') ? a.show : 0;
                rows.forEach((r, i) => {
                    r.classList.toggle('in', i <= k);
                    r.classList.toggle('hl', i === k);
                });
            }
        };
    };

    // ---------- Exam-style question with its mark points ----------
    T.exam = (c) => {
        const el = h('div', 'vl-exam');
        el.innerHTML = `<div class="vl-exam-top"><span class="vl-exam-cmd">${esc(c.cmd || 'Question')}</span><span class="vl-exam-marks">${c.marks} mark${c.marks === 1 ? '' : 's'}</span></div><div class="vl-exam-q">${md(c.q)}</div><div class="vl-exam-pts${c.points.length > 4 ? ' many' : ''}">${c.points.map((p) => `<div class="vl-exam-li"><span class="vl-tick">${ico('check')}</span><span class="vl-exam-p">${md(p)}</span></div>`).join('')}</div>${c.tip ? `<div class="vl-exam-tip">${ico('lightbulb')}<span>${md(c.tip)}</span></div>` : ''}`;
        const pts = [...el.querySelectorAll('.vl-exam-li')];
        return {
            el,
            act(a) {
                if (a.q) el.classList.add('q');
                if (has(a, 'pt')) {
                    el.classList.add('q', 'pts');
                    pts.forEach((p, i) => {
                        p.classList.toggle('in', i <= a.pt);
                        p.classList.toggle('hl', i === a.pt);
                    });
                }
                if (a.tip) {
                    el.classList.add('q', 'pts', 'tip');
                    pts.forEach((p) => { p.classList.add('in'); p.classList.remove('hl'); });
                }
            }
        };
    };

    // ---------- Recap ----------
    T.recap = (c) => {
        const el = h('div', 'vl-recap');
        el.innerHTML = c.items.map((r, i) => `<div class="vl-rc-i"><span class="vl-rc-n">${i + 1}</span><div class="vl-rc-t">${md(r)}</div></div>`).join('');
        const rows = [...el.children];
        return {
            el,
            act(a) {
                const k = has(a, 'show') ? a.show : rows.length - 1;
                rows.forEach((r, i) => {
                    r.classList.toggle('in', i <= k);
                    r.classList.toggle('hl', i === k);
                });
            }
        };
    };

    return { types: T, md, esc, parse, evalE, hlCode };
})();
