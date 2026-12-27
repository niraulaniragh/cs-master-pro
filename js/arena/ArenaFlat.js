/**
 * ArenaFlat.js - a simple flat picture of Byte Arena, for computers that can't
 * show 3D, or are too slow for it. It is used in the same way as ArenaView:
 * same names, same rules, but nothing here needs a graphics chip.
 *
 * The robots and the scenery are pictures taken of the 3D ones:
 *   flat-robots.webp   12 robots (rows) x 5 directions x standing, step, step
 *   flat-things.webp   the giant bug, small bugs, sentries, walls and crates
 *   flat-big.webp      each robot from the front, for the workshop
 * Wait for ArenaFlat.ready() before opening it.
 */
const ArenaFlat = (() => {
    'use strict';
    const { ROBOTS, IDS, THEMES, TILE } = ArenaData, { shade, pill, FONT } = ArenaWords, { LABELS, dice, paper, mix, board, pools, paintFloor, rectangles, US, THEM } = ArenaFloor;
    const INK = '#171b38', MINE = '#5df08a', GOLD = '#ffd23f', TAU = Math.PI * 2, OUT = 3;       // OUT: how many tiles you can see past the edge of the map
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);
    let V = null;

    // ---------- the pictures ----------
    const HERE = (document.currentScript || {}).src || '', ART = {}, LOOKS = Object.keys(THEMES);
    const ready = () => Promise.all(['robots', 'things', 'big'].map(n => ART[n] || new Promise((ok, fail) => { const i = new Image(); i.onload = () => { ART[n] = i; ok(); }; i.onerror = () => fail(new Error(`flat-${n}.webp did not load`)); i.src = HERE.replace('ArenaFlat.js', `flat-${n}.webp`); })));
    // Part of a sheet, with its middle at (x, y) and "wide" tiles across. "hit" (0 to 1) makes it whiter
    const stamp = (c, sheet, sx, sy, w, h, x, y, wide, flip, hit) => {
        const tall = wide * h / w; let art = ART[sheet];
        if (hit) { const [q, g] = V.spare || (V.spare = paper(300, 300)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, 300, 300); g.drawImage(art, sx, sy, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = hit; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); art = q; sx = sy = 0; }
        if (!flip) { c.drawImage(art, sx, sy, w, h, x - wide / 2, y - tall / 2, wide, tall); return; }
        c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(art, sx, sy, w, h, -wide / 2, -tall / 2, wide, tall); c.restore();
    };
    // The five directions go from up to down on the right. The left side is the same pictures, flipped
    const way = (a) => [Math.round((Math.atan2(Math.sin(a), Math.abs(Math.cos(a))) + Math.PI / 2) / (Math.PI / 4)), Math.cos(a) < -0.01];
    const CRATE = 12, WINDOW = 13, PORT = 14, BALL = 15;                                           // heat sinks are 0 to 3, capacitors 4 to 7, fibre 8 to 11
    const thing = (c, n, x, y, hit) => stamp(c, 'things', (n % 12) * 132, n < 12 ? 1100 : 1249, 132, n < 12 ? 166 : 151, x, y - (n < 12 ? 0.31 : 0.4), 1.65, false, hit);

    const open = (canvas, sheet, o = {}) => { V = { canvas, paper: sheet, c: canvas.getContext('2d'), ink: sheet.getContext('2d'), calm: !!o.calm, shakes: o.shakes !== false, t: 0, W: 1, H: 1, dpr: 1, S: 50, at: { x: 0, y: 0 }, bits: [], base: null, map: null, seen: -1, G: null, stage: null, faces: new Map(), walk: new WeakMap() }; resize(); return V; };
    const close = () => { V = null; };
    const scale = () => { V.S = clamp(Math.max(V.W / 24, Math.min(V.H / 12, V.W / 11)), 26, 84); V.base = null; };
    const resize = () => { if (!V) return; V.W = Math.max(1, V.canvas.clientWidth); V.H = Math.max(1, V.canvas.clientHeight); V.dpr = Math.min(1.5, window.devicePixelRatio || 1); for (const q of [V.canvas, V.paper]) { q.width = Math.round(V.W * V.dpr); q.height = Math.round(V.H * V.dpr); } scale(); };
    const disc = (c, x, y, r, fill, line, w = 3) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } };
    const oval = (c, x, y, rx, ry, fill, line, w) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } };
    const box = (c, x, y, w, h, r, fill, line, lw = 3) => { pill(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };

    // ---------- the map, drawn once and kept ----------
    const chip = (c, r, t, n) => {
        const { x, y, w, h } = r, up = 0.52, top = y - up + 0.06, deep = h - 0.1;
        box(c, x + 0.14, y + 0.12, w, h - 0.06, 0.12, 'rgba(18,12,50,.3)');
        c.fillStyle = INK; for (let i = 0; i < w * 4; i++) c.fillRect(x + 0.085 + i * 0.25, y + h - 0.17, 0.15, 0.25); c.fillStyle = '#e4eaf6'; for (let i = 0; i < w * 4; i++) c.fillRect(x + 0.115 + i * 0.25, y + h - 0.15, 0.09, 0.2);
        box(c, x + 0.04, top, w - 0.08, deep + up - 0.02, 0.1, t.chip, INK, 0.07);
        box(c, x + 0.075, top + 0.03, w - 0.15, deep - 0.06, 0.08, t.chipTop); box(c, x + 0.12, top + 0.06, w - 0.24, 0.07, 0.03, shade(t.chipTop, 0.22));
        c.beginPath(); if (w >= h) c.arc(x + 0.075, top + deep / 2, 0.13, -Math.PI / 2, Math.PI / 2); else c.arc(x + w / 2, top + 0.03, 0.13, 0, Math.PI); c.fillStyle = t.chip; c.fill();
        c.save(); c.translate(x + w / 2 + (w > 1 ? 0.06 : 0), top + deep / 2 + 0.03); c.globalAlpha = 0.72; c.fillStyle = t.silk; c.textAlign = 'center'; c.textBaseline = 'middle'; const s = w > 1 ? 0.4 : 0.25; c.scale(s / 40, s / 40); c.font = '800 40px "Hanken Grotesk", system-ui, sans-serif'; c.fillText(LABELS[(x * 7 + y * 13 + n) % LABELS.length], 0, 0); c.restore();
    };
    // The memory sticks round the edge, and the goals
    const rim = (c, G, t) => {
        const bar = (x, y, w, h) => { box(c, x + 0.05, y - 0.2, w - 0.1, h + 0.14, 0.12, t.rail, INK, 0.07); if (w > h) { c.fillStyle = t.rail2; c.fillRect(x + 0.24, y + 0.58, w - 0.48, 0.1); c.fillStyle = shade(t.rail, 0.16); c.fillRect(x + 0.14, y - 0.12, w - 0.28, 0.2); } else { c.fillStyle = t.rail2; c.fillRect(x + (x ? 0.2 : 0.7), y + 0.1, 0.1, h - 0.36); } };
        const gap = G.mode === 'ball' ? 2.5 : 0, mid = G.w / 2, row = (y) => { const runs = gap ? [[1, mid - gap], [mid + gap, G.w - 1]] : [[1, G.w - 1]]; runs.forEach(([a, b]) => { const n = Math.max(1, Math.round((b - a) / 4)), len = (b - a) / n; for (let i = 0; i < n; i++) bar(a + i * len, y, len, 1); }); };
        row(0); { const n = Math.max(1, Math.round((G.h - 2) / 4)), len = (G.h - 2) / n; for (let i = 0; i < n; i++) { bar(0, 1 + i * len, 1, len); bar(G.w - 1, 1 + i * len, 1, len); } } row(G.h - 1);
        for (const [x, y] of [[0, 0], [G.w - 1, 0], [0, G.h - 1], [G.w - 1, G.h - 1]]) { box(c, x + 0.03, y - 0.24, 0.94, 1.18, 0.14, shade(t.rail2, -0.25), INK, 0.07); box(c, x + 0.07, y - 0.2, 0.86, 0.86, 0.12, t.rail2); disc(c, x + 0.5, y + 0.23, 0.25, '#e4eaf6', INK, 0.05); c.fillStyle = INK; c.fillRect(x + 0.32, y + 0.2, 0.36, 0.07); c.fillRect(x + 0.465, y + 0.05, 0.07, 0.36); }
        if (gap) for (const [y, s, color] of [[0.4, -1, THEM], [G.h - 0.4, 1, US]]) {
            c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(mid - gap, Math.min(y, y + s * 1.6), gap * 2, 1.6); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.04; c.beginPath(); for (let i = 1; i < 12; i++) { c.moveTo(mid - gap + i * gap / 6, y); c.lineTo(mid - gap + i * gap / 6, y + s * 1.6); } for (let i = 1; i < 4; i++) { c.moveTo(mid - gap, y + s * i * 0.4); c.lineTo(mid + gap, y + s * i * 0.4); } c.stroke();
            for (const [col, w] of [[INK, 0.3], [color, 0.18]]) { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(mid - gap, y); c.lineTo(mid - gap, y + s * 1.6); c.lineTo(mid + gap, y + s * 1.6); c.lineTo(mid + gap, y); c.stroke(); }
            for (const [col, w] of [[INK, 0.34], ['#ffffff', 0.2]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(mid - gap, y); c.lineTo(mid + gap, y); c.stroke(); }
        }
    };
    const paintMap = (G) => {
        const t = THEMES[G.theme], look = LOOKS.indexOf(THEMES[G.theme].like || G.theme), px = Math.min(64, Math.round(V.S * V.dpr)), W = G.w + OUT * 2, H = G.h + OUT * 2;
        V.px = px; V.seen = G.changed;
        if (!V.base) {          // the board and what lies around it never change
            const roll = dice(G.mapName), [q, c] = V.base = paper(W * px, H * px), [tile, g] = paper(16 * 32, 16 * 32); V.map = paper(W * px, H * px);
            g.scale(32, 32); board(g, 16, 16, { ...t, floor: t.out, floor2: mix(t.out, '#000000', 0.05), trace: mix(t.out, t.trace, 0.42), pad: mix(t.out, t.pad, 0.6), silk: mix(t.out, t.silk, 0.4) }, roll, 0.12);
            for (let y = 0; y < q.height; y += px * 16) for (let x = 0; x < q.width; x += px * 16) c.drawImage(tile, x, y, px * 16, px * 16);
            c.scale(px, px); c.translate(OUT, OUT); c.fillStyle = 'rgba(12,8,40,.34)'; c.fillRect(-0.15, -0.15, G.w + 0.5, G.h + 0.6);
            for (let i = 0; i < W * 2 + H * 2; i += 3) { const [x, y] = i < W * 2 ? [i % W - OUT + 0.5, i < W ? -1.5 : G.h + 1.9] : [(i - W * 2) < H ? -1.9 : G.w + 1.9, (i - W * 2) % H - OUT + 0.5], k = roll(); if (k > 0.34 && !(G.mode === 'ball' && Math.abs(x - G.w / 2) < 4.4)) thing(c, (k > 0.62 ? 4 : 0) + look, x + roll() * 0.6, y); }
            c.save(); pools(c, G); c.clip(); c.fillStyle = t.fluid[1]; c.fillRect(0, 0, G.w, G.h); c.strokeStyle = t.fluid[2]; c.lineWidth = 0.06; c.globalAlpha = 0.7;
            const at = (x, y) => { const d = dice(`${x}/${y}`); return [(x + d() * 0.7) * 0.62, (y + d() * 0.7) * 0.62]; };
            c.beginPath(); for (let y = 0; y < G.h / 0.62; y++) for (let x = 0; x < G.w / 0.62; x++) { if ((G.tiles[Math.floor(y * 0.62)] || [])[Math.floor(x * 0.62)] !== TILE.COOL) continue; const a = at(x, y); c.moveTo(...a); c.lineTo(...at(x + 1, y)); c.moveTo(...a); c.lineTo(...at(x + (y % 2), y + 1)); } c.stroke(); c.restore();
            const f = paintFloor(G, t, px, roll), [bank, b] = paper(f.width, f.height); b.drawImage(f, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = 'rgba(16,10,54,.5)'; b.fillRect(0, 0, f.width, f.height); c.drawImage(bank, 0, 0.17, G.w, G.h); c.drawImage(f, 0, 0, G.w, G.h);     // the pools' edge, with its shadow on the coolant
        }
        const [q, c] = V.map; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(V.base[0], 0, 0); c.setTransform(px, 0, 0, px, OUT * px, OUT * px);
        rim(c, G, t);
        const chips = rectangles(G);
        if (G.mode === 'gems') thing(c, PORT, G.w / 2, G.h / 2);
        for (let y = 1; y < G.h - 1; y++) {
            chips.forEach((r, n) => { if (r.y + r.h - 1 === y) chip(c, r, t, n); });
            for (let x = 1; x < G.w - 1; x++) { const n = still(G, x, y, look); if (n >= 0) { oval(c, x + 0.56, y + 0.72, 0.5, 0.3, 'rgba(18,12,50,.28)'); thing(c, n, x + 0.5, y + 0.5); } }
        }
        return q;
    };
    // The picture for a tile that never moves, or -1
    const still = (G, x, y, look) => { const k = (G.tiles[y] || [])[x], s = (G.skin[y] || [])[x]; return k === TILE.GRASS ? 8 + look : k === TILE.WALL && s === 1 ? look : k === TILE.WALL && s === 2 ? 4 + look : -1; };
    // Walls and fibre in front of a robot are drawn again, over it
    const cover = (c, G, f, look, thin) => {
        for (let y = Math.floor(f.y); y <= Math.floor(f.y) + 1; y++) for (let x = Math.floor(f.x - 0.85); x <= Math.floor(f.x + 0.85); x++) {
            if (x < 1 || x > G.w - 2 || y < 1 || y > G.h - 2 || y + 0.5 < f.y - 0.12) continue;
            const n = still(G, x, y, look), px = V.px;
            if (n >= 8) { c.globalAlpha = thin ? 0.62 : 1; thing(c, n, x + 0.5, y + 0.5); c.globalAlpha = 1; } else if (n >= 0) thing(c, n, x + 0.5, y + 0.5);
            else if (G.tiles[y][x] === TILE.WALL) c.drawImage(V.map[0], (x + OUT) * px, (y + OUT - 0.46) * px, px, px * 1.4, x, y - 0.46, 1, 1.4);
        }
    };

    // ---------- robots ----------
    const robot = (c, f, step, moving, size) => {
        const [d, flip] = way(f.face), k = moving > 0.15 ? (Math.sin(step) > 0 ? 1 : 2) : 0, up = Math.abs(Math.cos(step)) * 0.05 * moving, back = Math.max(0, 1 - (f.fired ?? 9) / 0.16) * 0.09;
        stamp(c, 'robots', (d * 3 + k) * 160, IDS.indexOf(f.id) * 160, 160, 160, -Math.cos(f.face) * back, 0.1 - 0.337 * size - up - Math.sin(f.face) * back, 2.64 * size, flip, f.flash > 0.04 ? 0.75 : 0);
    };
    const bug = (c, f, step) => {
        const [d, flip] = way(f.face), s = Math.sin(step) > 0 ? 1 : 0;
        if (f.kind === 'bug') { stamp(c, 'things', (d * 2 + s) * 100, 900, 100, 100, 0, -0.05, 1.7, flip, f.flash > 0.04 ? 0.75 : 0); return; }
        const k = f.state === 'stomp' ? clamp(1 - f.wait / 0.85, 0, 1) : 0, up = k < 0.75 ? Math.sin(k / 0.75 * Math.PI * 0.62) * 0.9 : (1 - (k - 0.75) * 4) * 0.85, shake = f.state === 'aim' ? Math.sin(V.t * 60) * 0.05 : 0;
        stamp(c, 'things', d * 300, f.open > 0 ? 600 : s * 300, 300, 300, shake, -0.3 - Math.max(0, up), 5.1, flip, f.flash > 0.07 ? 0.22 : 0);
    };

    // A server, drawn standing up: four units with lights, and a lid in its team's colour
    const tower = (c, f, color) => {
        const k = f.flash > 0.04 ? 1 : 0, x = k ? Math.sin(V.t * 90) * 0.04 : 0, on = (i) => Math.sin(V.t * (2 + i % 3) + i * 1.7) > -0.3;
        oval(c, 0, 0.35, 1.3, 0.8, 'rgba(18,12,50,.35)'); box(c, -0.98 + x, -0.1, 1.96, 0.95, 0.24, shade(color, -0.35), INK, 0.08);
        box(c, -0.86 + x, -2.1, 1.72, 2.7, 0.14, '#2a3160', INK, 0.09);
        for (let i = 0; i < 4; i++) { const y = -1.62 + i * 0.53; box(c, -0.74 + x, y, 1.48, 0.43, 0.08, k ? '#8c98d6' : i % 2 ? '#4a558c' : '#3a4474'); c.fillStyle = INK; c.fillRect(-0.64 + x, y + 0.11, 0.84, 0.21); c.fillStyle = '#8c98d6'; for (let j = 0; j < 4; j++) c.fillRect(-0.58 + j * 0.2 + x, y + 0.15, 0.12, 0.13); disc(c, 0.38 + x, y + 0.215, 0.075, on(i) ? color : INK); disc(c, 0.57 + x, y + 0.215, 0.075, on(i + 4) ? '#7dff9a' : INK); }
        box(c, -0.93 + x, -2.45, 1.86, 0.72, 0.16, color, INK, 0.09); box(c, -0.62 + x, -2.32, 1.24, 0.4, 0.1, '#2a3160'); c.save(); c.translate(x, -2.2); c.scale(Math.cos(V.t * 0.9), 1); box(c, -0.28, -0.42, 0.56, 0.36, 0.16, '#e4eaf6', INK, 0.06); c.restore();
    };

    // ---------- a match ----------
    const level = (G) => { V.stage = null; V.bits = []; V.t = 0; V.shook = 0; V.at = { x: G.w / 2, y: G.h / 2 }; V.walk = new WeakMap(); ArenaWords.reset(); scale(); paintMap(G); };
    const sees = (G, f) => { const me = G.eye || G.me; return !f.dead && (f.team === me.team || G.over || (me.dead && G.mode !== 'solo') || ArenaRules.canSpot(me, f)); };
    const add = (kind, x, y, r, color, life = 0.35, o = {}) => { if (V.bits.length < 240) V.bits.push({ kind, x, y, r, color, life, t: 0, ...o }); };
    const burst = (x, y, n, color, v = 4) => { for (let i = 0; i < n; i++) { const a = rand(0, TAU), q = rand(0.3, 1) * v; add('dot', x, y, rand(0.06, 0.15), color, rand(0.25, 0.5), { vx: Math.cos(a) * q, vy: Math.sin(a) * q }); } };
    const CELL = ['#ffc93d', '#ff6b57', '#6fdcff'], TRAIL = { bits: ['#5df08a', '#ffd23f'], sparks: ['#ffe066', '#ff9a3d'], rainbow: ['#ff4f64', '#ffe14d', '#4be38a', '#3fa8ff'], bubbles: ['#8fe3ff', '#ffffff'], pixels: ['#ffd23f', '#3fc8ff', '#ff5f93'], gold: ['#ffd23f', '#fff6c8'] };
    const tint = (f) => (f && f.def ? f.def.color : f && f.kind === 'boss' ? '#7dff6a' : '#ffe066');
    const ON = {
        shot: (e) => { add('ring', e.x + Math.cos(e.a) * 0.6, e.y + Math.sin(e.a) * 0.6, 0.35, tint(e.by), 0.12); if (e.by.id === 'glitch') burst(e.x, e.y, 5, tint(e.by)); }, hit: (e) => burst(e.x, e.y, 5, '#fff'), thud: (e) => burst(e.x, e.y, 3, e.color || '#fff', 2.5), boom: (e) => { add('ring', e.x, e.y, e.r, '#ffb347', 0.35); add('fill', e.x, e.y, e.r, '#ffe08a', 0.18); burst(e.x, e.y, 10, '#ffb347', 6); V.shook = 0.2; },
        ko: (e) => { add('ring', e.x, e.y, 1.3, tint(e.q), 0.4); burst(e.x, e.y, 16, tint(e.q), 6); V.shook = 0.18; }, gone: (e) => burst(e.x, e.y, 9, tint(e.q)), spawn: (e) => add('ring', e.x, e.y, 1, '#fff', 0.4), blink: (e) => { add('ring', e.x0, e.y0, 0.7, tint(e.by)); add('ring', e.x, e.y, 0.9, tint(e.by)); add('line', e.x0, e.y0, 0.16, tint(e.by), 0.25, { x1: e.x, y1: e.y }); }, ambush: (e) => add('ring', e.x, e.y, 1, tint(e.by)),
        drive: (e) => add('ring', e.x, e.y, 1.2, GOLD, 0.4), wave: (e) => add('ring', e.x, e.y, e.r, '#ff9a4d', 0.4), emp: (e) => { add('ring', e.x, e.y, e.r, '#fff27a', 0.45); add('fill', e.x, e.y, e.r, '#fff27a', 0.15); }, beam: (e) => add('line', e.x, e.y, 0.6, tint(e.by), 0.45, { x1: e.ex, y1: e.ey }), gale: (e) => { for (let i = 0; i < 14; i++) { const a = e.a + rand(-0.6, 0.6); add('dot', e.x, e.y, 0.13, '#e6fbff', 0.5, { vx: Math.cos(a) * rand(5, 13), vy: Math.sin(a) * rand(5, 13) }); } },
        zap: (e) => { for (let i = 1; i < e.line.length; i++) { const p = e.line[i - 1], q = e.line[i]; add('line', p.x ?? p[0], p.y ?? p[1], 0.14, '#fff27a', 0.2, { x1: q.x ?? q[0], y1: q.y ?? q[1] }); } }, heal: (e) => add('plus', e.x + rand(-0.3, 0.3), e.y - 0.3, 0.16, '#62f08a', 0.6, { vy: -1 }), wall: (e) => burst(e.x, e.y, 8, '#8b93ab'), crateGone: (e) => burst(e.x, e.y, 10, '#ffc93d'), crate: (e) => burst(e.x, e.y, 3, '#ffc93d'), popGone: (e) => burst(e.x, e.y, 6, '#8fa2ff'),
        gadget: (e) => { add('ring', e.x, e.y, 1, tint(e.by), 0.3); if (['volt', 'breeze', 'kernel', 'ping'].includes(e.by.id)) burst(e.x, e.y, 9, { volt: '#fff27a', breeze: '#d9f4ff', kernel: '#5b4a72', ping: '#ffffff' }[e.by.id], 4); }, hop: (e) => { burst(e.x0, e.y0, 5, '#fff', 3); add('line', e.x0, e.y0, 0.2, '#c9a6ff', 0.3, { x1: e.x, y1: e.y }); add('ring', e.x, e.y, 0.8, '#c9a6ff', 0.3); },
        mend: (e) => { add('ring', e.x, e.y, e.r, '#62f08a', 0.45); add('fill', e.x, e.y, e.r, '#62f08a', 0.16); }, lag: (e) => { add('ring', e.x, e.y, e.r, '#17e3c8', 0.5); add('ring', e.x, e.y, e.r * 0.6, '#ff3f86', 0.45); }, clear: (e) => { add('ring', e.x, e.y, e.r, '#8fa2ff', 0.4); burst(e.x, e.y, 12, '#8fa2ff', 7); V.shook = 0.12; }, mine: (e) => add('ring', e.x, e.y, 0.6, GOLD, 0.3),
        freeze: (e) => { add('ring', e.x, e.y, 1, '#d9f4ff', 0.35); burst(e.x, e.y, 8, '#d9f4ff', 4); }, backup: (e) => add('ring', e.x, e.y, 1.2, '#b3a4ff', 0.4), ram: (e) => { add('ring', e.x, e.y, 1, '#ff8a4a', 0.3); burst(e.x, e.y, 8, '#ff8a4a', 5); V.shook = 0.15; },
        zoneTake: (e) => { add('ring', e.x, e.y, 2.6, e.team === 0 ? US : THEM, 0.6); add('fill', e.x, e.y, 2.6, e.team === 0 ? US : THEM, 0.25); }, serverGone: (e) => { for (let i = 0; i < 5; i++) add('ring', e.x + rand(-1, 1), e.y + rand(-1, 1), 1.6, '#ffb347', 0.35 + i * 0.12); burst(e.x, e.y, 40, '#ffb347', 9); V.shook = 0.5; },
        squash: (e) => { burst(e.x, e.y, e.type === 'ransom' ? 18 : 6, ArenaStorm.MALWARE[e.type].color, 5); add('ring', e.x, e.y, 0.6, '#ffffff', 0.18); }, trap: (e) => { add('ring', e.x, e.y, 1.2, '#ff3b4e', 0.35); burst(e.x, e.y, 8, '#ffc850', 4); }, kit: (e) => { add('ring', e.x, e.y, 1.2, '#62f08a', 0.4); add('plus', e.x, e.y - 0.5, 0.2, '#62f08a', 0.7, { vy: -1 }); }, levelUp: () => { const f = V.G && V.G.me; if (f) { add('ring', f.x, f.y, 2.4, GOLD, 0.6); burst(f.x, f.y, 16, GOLD, 6); } },
        chose: (e) => { const u = ArenaStorm.UPS[e.up] || ArenaStorm.FUSE[e.up]; add('ring', e.x, e.y, 2, (u && u.color) || GOLD, 0.5); burst(e.x, e.y, 12, (u && u.color) || GOLD, 5); }, lock: (e) => add('ring', e.x, e.y, 1.2, '#ff4f64', 0.5), cell: (e) => { add('ring', e.x, e.y, 2, CELL[e.n], 0.6); burst(e.x, e.y, 10, CELL[e.n], 5); }, gotCell: (e) => { add('ring', e.x, e.y, 2.6, CELL[e.n], 0.5); add('fill', e.x, e.y, 1.6, CELL[e.n], 0.25); burst(e.x, e.y, 18, CELL[e.n], 7); V.shook = 0.2; }, onFire: (e) => { add('ring', e.q.x, e.q.y, 2, '#ff8a2e', 0.5); burst(e.q.x, e.q.y, 18, '#ffb52e', 6); }, bounty: (e) => burst(e.by.x, e.by.y, 14, GOLD, 5),
        gotBit: (e) => add('ring', e.x, e.y, 0.6, GOLD, 0.3), gotChip: (e) => add('ring', e.x, e.y, 0.7, GOLD, 0.3), goal: (e) => { burst(e.x, e.y, 30, GOLD, 9); V.shook = 0.35; }, stomp: (e) => { add('ring', e.x, e.y, e.r, '#c69bff', 0.5); V.shook = 0.45; }, crash: (e) => { burst(e.x, e.y, 14, '#c6d0e2', 7); V.shook = 0.45; }, bossWarn: (e) => add('ring', e.x, e.y, 2, THEM, 0.6)
    };
    const spot = (x, y, h) => [(x - V.at.x) * V.S + V.W / 2, (y - V.at.y - h * 0.65) * V.S + V.H / 2];
    const frame = (G, dt, news, extra) => {
        if (!V) return;
        V.G = G; V.t += dt; if (V.seen !== G.changed || !V.base) paintMap(G);
        news.forEach(e => ON[e.k] && ON[e.k](e));
        const { c, S, W, H } = V, me = G.me, hw = W / S / 2, hh = H / S / 2, k = V.t < 0.1 ? 1 : Math.min(1, dt * 8), look = LOOKS.indexOf(THEMES[G.theme].like || G.theme);
        const eye = G.eye || me, x = G.w > hw * 2 ? clamp(eye.x, hw - 1.6, G.w - hw + 1.6) : G.w / 2, y = G.h > hh * 2 ? clamp(eye.y, hh - 2, G.h - hh + 2) : G.h / 2;
        V.at.x += (x - V.at.x) * k; V.at.y += (y - V.at.y) * k; V.shook = Math.max(0, V.shook - dt);
        const j = V.shakes && !V.calm ? V.shook * 0.35 : 0;
        c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); c.fillStyle = THEMES[G.theme].out; c.fillRect(0, 0, W, H);
        c.translate(W / 2 + rand(-j, j) * S, H / 2 + rand(-j, j) * S); c.scale(S, S); c.translate(-V.at.x, -V.at.y); c.lineJoin = 'round';
        c.drawImage(V.map[0], -OUT, -OUT, G.w + OUT * 2, G.h + OUT * 2);
        // where the giant bug is about to land or charge
        G.marks.forEach(m => { c.save(); c.translate(m.x, m.y); c.fillStyle = THEM; const q = clamp(m.t / m.len, 0, 1); if (m.shape === 'line') { c.rotate(m.a); c.globalAlpha = 0.24; c.fillRect(0, -m.wide / 2, m.r, m.wide); c.fillRect(0, -m.wide / 2, m.r * q, m.wide); } else { c.globalAlpha = 0.26; disc(c, 0, 0, m.r, THEM, '#fff', 0.08); disc(c, 0, 0, m.r * q, THEM); } c.restore(); });
        // signal zones, and mines: yours, or theirs when you're nearly on top of one
        G.zones.forEach(z => { const by = z.busy ? (Math.sin(V.t * 14) > 0 ? me.team : -2) : z.by, col = by === -1 ? '#ffffff' : by === me.team ? US : THEM; c.globalAlpha = by === -1 ? 0.1 : 0.24; disc(c, z.x, z.y, 2.6, col); c.globalAlpha = 0.9; c.setLineDash([0.5, 0.3]); c.lineDashOffset = -V.t * 0.8; disc(c, z.x, z.y, 2.5, null, col, 0.13); c.setLineDash([]); if (by !== -1) { const q = (V.t * 0.5) % 1; c.globalAlpha = 0.5 * (1 - q); disc(c, z.x, z.y, 2.5 * q, null, col, 0.1); } c.globalAlpha = 1; });
        G.mines.forEach(m => { const ours = m.team === me.team; if (!ours && Math.hypot(m.x - me.x, m.y - me.y) > 2.4) return; oval(c, m.x, m.y + 0.05, 0.36, 0.24, INK); oval(c, m.x, m.y, 0.3, 0.2, '#e0a868', ours ? US : THEM, 0.07); disc(c, m.x, m.y - 0.02, 0.09, Math.sin(V.t * 7 + m.x) > 0 ? '#ff5a3d' : '#8a2440'); });
        G.stations.forEach(s => { const col = s.team === me.team ? '#62f08a' : THEM; c.globalAlpha = 0.24; disc(c, s.x, s.y, s.r || 2.4, col); c.globalAlpha = 0.9; c.setLineDash([0.3, 0.2]); c.lineDashOffset = -V.t; disc(c, s.x, s.y, s.r || 2.4, null, col, 0.08); c.setLineDash([]); c.globalAlpha = 1; box(c, s.x - 0.3, s.y - 0.42, 0.6, 0.6, 0.12, '#ffffff', INK, 0.07); c.fillStyle = '#2aa857'; c.fillRect(s.x - 0.07, s.y - 0.34, 0.14, 0.44); c.fillRect(s.x - 0.22, s.y - 0.19, 0.44, 0.14); });
        G.bombs.forEach(b => { c.globalAlpha = 0.3; disc(c, b.x, b.y, b.r || 1.3, b.team === me.team ? US : THEM); c.globalAlpha = 0.9; disc(c, b.x, b.y, (b.r || 1.3) * clamp(b.t / b.len, 0, 1), null, '#fff', 0.06); c.globalAlpha = 1; });
        G.bits.forEach(b => { const q = b.y - 0.12 + Math.sin(V.t * 4 + b.x) * 0.05; oval(c, b.x, b.y + 0.16, 0.18, 0.09, 'rgba(18,12,50,.3)'); disc(c, b.x, q, 0.23, GOLD, INK, 0.07); disc(c, b.x, q, 0.13, '#ffe88a'); });
        G.chips.forEach(b => { const q = b.y - 0.1 + Math.sin(V.t * 4 + b.x) * 0.05; box(c, b.x - 0.25, q - 0.25, 0.5, 0.5, 0.1, GOLD, INK, 0.07); box(c, b.x - 0.12, q - 0.12, 0.24, 0.24, 0.05, '#fff3c4'); });
        // the next power cell, and Outbreak: portals, bits and what upgrades do
        if (G.cell) { const q = G.cell, col = CELL[q.n], k = q.soon > 0 ? 1 - q.soon / 5 : 1; c.globalAlpha = 0.3; disc(c, q.x, q.y, 1.05 * k, col); c.globalAlpha = 0.95; c.setLineDash([0.3, 0.2]); c.lineDashOffset = -V.t * 1.5; disc(c, q.x, q.y, 1.05, null, col, 0.12); c.setLineDash([]); c.globalAlpha = 1; if (q.soon <= 0) { const y = q.y - 0.3 + Math.sin(V.t * 3) * 0.08; oval(c, q.x, q.y + 0.2, 0.3, 0.15, 'rgba(18,12,50,.35)'); box(c, q.x - 0.24, y - 0.42, 0.48, 0.8, 0.14, col, INK, 0.08); box(c, q.x - 0.12, y - 0.55, 0.24, 0.16, 0.05, '#e4eaf6', INK, 0.06); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(q.x + 0.04, y - 0.28); c.lineTo(q.x - 0.14, y + 0.06); c.lineTo(q.x - 0.01, y + 0.06); c.lineTo(q.x - 0.05, y + 0.28); c.lineTo(q.x + 0.14, y - 0.07); c.lineTo(q.x + 0.01, y - 0.07); c.closePath(); c.fill(); } }
        G.gates.forEach(q => { const k = clamp(q.t / q.len, 0, 1), s = (q.type === 'boss' ? 2.2 : q.type === 'ransom' ? 1.1 : 0.65) * k; disc(c, q.x, q.y, s, '#2a0f57'); c.setLineDash([0.22, 0.16]); c.lineDashOffset = -V.t * 4; disc(c, q.x, q.y, s, null, '#ff3f9a', 0.12); c.setLineDash([]); });
        G.shards.forEach(p => { const y = p.y - 0.12 + Math.sin(V.t * 4 + p.x) * 0.05; if (p.kit) { c.fillStyle = '#62f08a'; disc(c, p.x, y, 0.36, '#ffffff', INK, 0.07); c.fillStyle = '#2fbf71'; c.fillRect(p.x - 0.07, y - 0.22, 0.14, 0.44); c.fillRect(p.x - 0.22, y - 0.07, 0.44, 0.14); return; } disc(c, p.x, y, p.v > 1 ? 0.2 : 0.12, GOLD, INK, 0.05); });
        G.robots.forEach(f => { if (f.dead || !f.up) return; const n = f.up; if (n.ring) { const r = 1.75 + 0.3 * n.ring; c.globalAlpha = 0.14; disc(c, f.x, f.y, r, n.zero ? '#9fe6ff' : '#ff6233'); c.globalAlpha = 0.95; c.setLineDash([0.4, 0.22]); c.lineDashOffset = -V.t * 2; disc(c, f.x, f.y, r, null, n.zero ? '#9fe6ff' : '#ff8a2e', 0.14); c.setLineDash([]); c.globalAlpha = 1; } });
        const aim = !me.dead && !G.over && G.intro <= 0 ? ArenaRules.aimNow() : null;
        if (aim && aim.q) { c.setLineDash([0.3, 0.2]); c.lineDashOffset = -V.t * 0.6; disc(c, aim.q.x, aim.q.y + 0.1, (aim.q.r || 0.38) + 0.4, null, '#fff', 0.09); c.setLineDash([]); }
        if (aim && aim.manual) { c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = 0.42; c.lineCap = 'round'; c.beginPath(); c.moveTo(me.x + Math.cos(aim.a) * 0.6, me.y + Math.sin(aim.a) * 0.6); c.lineTo(me.x + Math.cos(aim.a) * aim.d, me.y + Math.sin(aim.a) * aim.d); c.stroke(); c.globalAlpha = 1; }
        // everything that stands up, from the back to the front
        const all = G.robots.concat(G.units).filter(f => sees(G, f)).map(f => ({ y: f.y, f }));
        G.crates.forEach((q, n) => all.push({ y: Math.floor(n / G.w) + 0.6, n: CRATE, x: n % G.w + 0.5, hit: q.flash > 0 ? 0.6 : 0 })); G.pops.forEach((q, n) => all.push({ y: Math.floor(n / G.w) + 0.6, n: WINDOW, x: n % G.w + 0.5, hit: q.flash > 0 ? 0.6 : 0 }));
        if (G.ball) all.push({ y: G.ball.y, ball: G.ball });
        for (const q of all.sort((a, b) => a.y - b.y)) {
            if (q.ball) { oval(c, q.ball.x, q.y + 0.16, 0.3, 0.16, 'rgba(18,12,50,.32)'); c.save(); c.translate(q.ball.x, q.y - 0.12); c.rotate(q.ball.x * 1.4); c.translate(-q.ball.x, -q.y); thing(c, BALL, q.ball.x, q.y + 0.13); c.restore(); continue; }
            if (!q.f) { oval(c, q.x + 0.05, q.y + 0.14, 0.5, 0.28, 'rgba(18,12,50,.3)'); thing(c, q.n, q.x, q.y - 0.1, q.hit); continue; }
            const f = q.f, moving = Math.min(1, Math.hypot(f.mx || 0, f.my || 0)) || (f.kind === 'boss' && (f.state === 'walk' || f.state === 'charge') ? 1 : 0), ours = f.team === me.team, color = f === me ? MINE : ours ? US : THEM, r = (f.r || 0.38) * 1.4;
            const step = (V.walk.get(f) || 0) + moving * dt * (f.kind === 'boss' && f.state === 'charge' ? 26 : 14); V.walk.set(f, step);
            c.save(); c.translate(f.x, f.y);
            if (f.kind === 'mal') {
                const w = f.step * 2.7, hit = Math.max(0, 1 - f.struck / 0.14), up = f.slam > 0 ? Math.sin((1 - f.slam / 0.85) * Math.PI) * 0.9 : f.type === 'spy' ? 0 : Math.abs(Math.sin(w)) * 0.07; oval(c, 0, 0.08, f.r * 1.25, f.r * 0.8, 'rgba(18,12,50,.35)', f.type === 'trojan' && !f.awake ? null : THEM, 0.05); c.translate(f.type === 'trojan' && f.awake ? Math.sin(V.t * 70) * 0.05 : 0, -up);
                if (f.fuse > 0 && f.type === 'bomb') { c.globalAlpha = 0.35; disc(c, 0, -0.3, 1.7 * (1 - f.fuse / 0.5), '#ff2d46'); c.globalAlpha = 1; } ArenaMalware.draw(c, f.type, w, 1.15 * (1 + (f.fuse > 0 ? 0.25 : 0)), { left: Math.cos(f.face) < 0 && f.type !== 'trojan' && f.type !== 'ransom', hot: f.type === 'trojan' ? f.awake : f.fuse > 0, flash: f.flash > 0.03 ? 0.6 : hit * 0.3 }); if (f.slow > 0 || f.stun > 0) { c.globalAlpha = 0.35; disc(c, 0, -0.35, f.r * 1.5, '#9fe6ff'); c.globalAlpha = 1; } c.restore(); continue;
            }
            if (f.boost === 'giant') c.scale(1.4, 1.4);
            if (f.fire && Math.random() < dt * 30) add('dot', f.x + rand(-0.3, 0.3), f.y - rand(0, 0.7), rand(0.1, 0.2), Math.random() < 0.5 ? '#ff6233' : '#ffb52e', 0.45, { vy: -2 }); if (f.trail && moving > 0.5 && TRAIL[f.trail] && Math.random() < dt * 22) add(f.trail === 'bubbles' ? 'ring' : 'dot', f.x + rand(-0.2, 0.2), f.y + 0.1, rand(0.08, 0.16), TRAIL[f.trail][Math.floor(Math.random() * TRAIL[f.trail].length)], 0.6, { vy: -0.5 });
            if (f.boost === 'clock') { c.setLineDash([0.2, 0.12]); c.lineDashOffset = -V.t * 5; oval(c, 0, 0.12, r * 1.4, r, null, '#ffc93d', 0.1); c.setLineDash([]); }
            if (f.kind === 'server') { tower(c, f, color); c.restore(); if (f.hp < f.max * 0.6 && Math.random() < dt * (f.hp < f.max * 0.3 ? 14 : 5)) add('dot', f.x + rand(-0.6, 0.6), f.y - 2, 0.22, '#3b3450', 0.9, { vy: -1.4 }); continue; }
            if (f.hide > 0) c.globalAlpha = 0.45;
            if (f.fast > 0) { c.strokeStyle = '#fff2a8'; c.lineWidth = 0.07; c.lineCap = 'round'; for (let i = -1; i < 2; i++) { const q = Math.atan2(f.my || 0, f.mx || 0), ox = -Math.sin(q) * i * 0.28, oy = Math.cos(q) * i * 0.28 - 0.3; c.beginPath(); c.moveTo(ox - Math.cos(q) * 0.5, oy - Math.sin(q) * 0.5); c.lineTo(ox - Math.cos(q) * (1 + Math.sin(V.t * 30 + i) * 0.2), oy - Math.sin(q) * (1 + Math.sin(V.t * 30 + i) * 0.2)); c.stroke(); } }
            if (f.ice > 0) { c.setLineDash([0.18, 0.16]); c.lineDashOffset = V.t; oval(c, 0, 0.12, r * 1.2, r * 0.88, null, '#d9f4ff', 0.1); c.setLineDash([]); }
            oval(c, 0, 0.12, r, r * 0.72, 'rgba(18,12,50,.32)', color, 0.09);
            if (f.drive >= 1 && ours) { c.setLineDash([0.22, 0.15]); c.lineDashOffset = -V.t; oval(c, 0, 0.12, r * 1.28, r * 0.94, null, GOLD, 0.09); c.setLineDash([]); }
            if (f.kind === 'boss' || f.kind === 'bug') bug(c, f, step);
            else if (f.kind === 'sentry') { const [d, flip] = way(f.face); stamp(c, 'things', (d * 2 + (f.team === 0 ? 0 : 1)) * 100, 1000, 100, 100, 0, -0.08, 1.75, flip, f.flash > 0.04 ? 0.75 : 0); }
            else robot(c, f, step, moving, 1.12 + Math.min(0.24, (f.chips || 0) * 0.035));
            if (f.up) { const n = f.up, a0 = f.spin || V.t; if (n.disks) for (let i = 0; i < 1 + n.disks; i++) { const a = a0 * 3.4 + i * TAU / (1 + n.disks); c.save(); c.translate(Math.cos(a) * 1.5, Math.sin(a) * 1.5 - 0.2); c.rotate(V.t * 20); disc(c, 0, 0, 0.26, '#c6d0e2', INK, 0.06); c.fillStyle = '#8c98d6'; c.fillRect(-0.2, -0.05, 0.4, 0.1); c.restore(); } if (n.drone) for (let i = 0; i < n.drone; i++) { const a = a0 * 1.3 + i * TAU / n.drone; disc(c, Math.cos(a) * 1.15, Math.sin(a) * 1.15 - 0.9, 0.17, '#ffc527', INK, 0.06); disc(c, Math.cos(a) * 1.15 + 0.04, Math.sin(a) * 1.15 - 0.9, 0.06, '#8ff7ff'); } if (f.guarded) { c.globalAlpha = 0.6; disc(c, 0, -0.4, 0.95, null, '#b3a4ff', 0.08); c.globalAlpha = 1; } if (f.locked > 0) { c.strokeStyle = '#c6d0e2'; c.lineWidth = 0.12; c.beginPath(); c.moveTo(-0.5, -0.8); c.lineTo(0.5, 0); c.moveTo(0.5, -0.8); c.lineTo(-0.5, 0); c.stroke(); } }
            if (f.shield > 0) { c.globalAlpha = 0.3; disc(c, 0, -0.4, 0.95, '#9fe0ff'); c.globalAlpha = 0.9; disc(c, 0, -0.4, 0.95, null, '#fff', 0.07); }
            c.restore(); if (f.kind !== 'boss') cover(c, G, f, look, ours);
        }
        G.bombs.forEach(b => { const q = clamp(b.t / b.len, 0, 1), bx = b.x0 + (b.x - b.x0) * q, by = b.y0 + (b.y - b.y0) * q; oval(c, bx, by + 0.1, 0.2, 0.12, 'rgba(18,12,50,.35)'); disc(c, bx, by - 0.3 - Math.sin(q * Math.PI) * 1.7, 0.25, INK, GOLD, 0.09); });
        G.shots.forEach(s => { const col = s.color || (s.team === me.team ? US : THEM), a = s.a ?? Math.atan2(s.vy || 0, s.vx || 0), r = (s.r || 0.14) * 1.1, line = (w, color) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(s.x - Math.cos(a) * 0.32, s.y - Math.sin(a) * 0.32 - 0.3); c.lineTo(s.x, s.y - 0.3); c.stroke(); }; c.lineCap = 'round'; line(r * 2 + 0.13, INK); line(r * 2, col); line(r * 0.8, '#ffffff'); });
        V.bits = V.bits.filter(b => (b.t += dt) < b.life);
        for (const b of V.bits) { const q = b.t / b.life; b.x += (b.vx || 0) * dt; b.y += (b.vy || 0) * dt; c.globalAlpha = 1 - q * q; if (b.kind === 'ring') disc(c, b.x, b.y, b.r * (0.35 + 0.65 * q), null, b.color, 0.16 * (1 - q) + 0.03); else if (b.kind === 'fill') { c.globalAlpha *= 0.6; disc(c, b.x, b.y, b.r, b.color); } else if (b.kind === 'dot') disc(c, b.x, b.y - 0.2, b.r * (1 - q * 0.6), b.color); else if (b.kind === 'plus') { c.fillStyle = b.color; c.fillRect(b.x - 0.06, b.y - 0.17, 0.12, 0.34); c.fillRect(b.x - 0.17, b.y - 0.06, 0.34, 0.12); } else { c.strokeStyle = b.color; c.lineWidth = b.r * (1 - q); c.beginPath(); c.moveTo(b.x, b.y - 0.3); c.lineTo(b.x1, b.y1 - 0.3); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth *= 0.4; c.stroke(); } }
        c.globalAlpha = 1;
        if (G.zone > 0) { const z = ArenaRules.safeBox(), zw = Math.max(0, z.x1 - z.x0), zh = Math.max(0, z.y1 - z.y0); c.globalAlpha = 0.5; c.fillStyle = '#8a1fb0'; c.beginPath(); c.rect(-OUT, -OUT, G.w + OUT * 2, G.h + OUT * 2); c.rect(z.x0, z.y0, zw, zh); c.fill('evenodd'); c.globalAlpha = 1; c.strokeStyle = '#ff5fc4'; c.lineWidth = 0.14; c.strokeRect(z.x0, z.y0, zw, zh); }
        ArenaWords.draw(V.ink, G, dt, { W, H, dpr: V.dpr, unit: S, t: V.t, spot, shown: (f) => sees(G, f) }, extra);
    };

    // ---------- the workshop and the podium ----------
    const stage = (kind, cast, won) => { V.stage = { kind, won, cast, focus: V.stage ? V.stage.focus : { x: 0.5, y: 0.5, size: 0.6 }, t: 0, drag: 0 }; V.bits = []; V.ink.setTransform(1, 0, 0, 1, 0, 0); V.ink.clearRect(0, 0, V.paper.width, V.paper.height); };
    const shop = (id) => { if (!V.stage || V.stage.kind !== 'shop' || V.stage.cast[0].id !== id) stage('shop', [{ id }]); };
    const podium = (list, won) => stage('podium', list, won);
    const poke = () => { if (V && V.stage) V.stage.hop = 0.9; }, drag = (dx) => { if (V && V.stage) V.stage.drag = clamp(V.stage.drag + dx * 0.004, -0.5, 0.5); }, focus = (x, y, size) => { if (V && V.stage) V.stage.focus = { x, y, size }; };
    const front = (c, id, h) => { const i = IDS.indexOf(id); c.drawImage(ART.big, i % 4 * 400, Math.floor(i / 4) * 400, 400, 400, -h / 2, -h * 0.907, h, h); };
    const stageFrame = (dt) => {
        const s = V && V.stage; if (!s) return;
        s.t += dt; V.t += dt; s.hop = Math.max(0, (s.hop || 0) - dt); s.drag *= 1 - Math.min(1, dt * 3);
        const { c, W, H } = V, F = s.focus, size = Math.min(F.size * H, W * 0.9) * (s.kind === 'shop' ? 1 : 0.8), r = size * 0.6, color = s.kind === 'shop' ? ROBOTS[s.cast[0].id].color : s.won ? GOLD : '#7d86b8';
        c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); c.clearRect(0, 0, W, H); c.save(); c.translate(F.x * W, F.y * H + size * 0.42);
        // the turntable
        for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + s.t * 0.06, x = Math.cos(a) * r * 1.08, y = Math.sin(a) * r * 0.36; if (Math.sin(a) > -0.25) box(c, x - r * 0.09, y + r * 0.02, r * 0.18, r * 0.19, r * 0.04, '#2c3461', INK, 4); }
        oval(c, 0, r * 0.09, r * 1.06, r * 0.35, '#232a52', INK, 4); oval(c, 0, 0, r, r * 0.32, '#39426f', INK, 4); oval(c, 0, -r * 0.01, r * 0.94, r * 0.295, null, color, r * 0.05); oval(c, 0, -r * 0.015, r * 0.86, r * 0.268, '#525d99', INK, 3);
        c.fillStyle = '#e9eefb'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + s.t * 0.06; c.save(); c.translate(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.215); c.scale(1, 0.31); c.rotate(a); c.fillRect(-r * 0.06, -r * 0.028, r * 0.12, r * 0.056); c.restore(); }
        [2, 1, 0].forEach(i => {
            const f = s.cast[i]; if (!f) return;
            const cheer = f.mood === 'cheer' || s.hop > 0, up = cheer && !V.calm ? Math.abs(Math.sin(s.t * 6.5 + i)) * 0.1 : 0, h = size * (i ? 1.1 : 1.32), breathe = V.calm ? 0 : Math.sin(s.t * 2.6 + i) * 0.008, land = Math.min(1, s.t * 5), x = [0, -0.44, 0.44][i] * size, y = i ? -r * 0.07 : r * 0.07;
            oval(c, x, y, h * 0.2, h * 0.055, 'rgba(18,12,50,.36)');
            c.save(); c.translate(x, y - up * h - (1 - land) * h * 0.4); c.rotate(s.drag * 0.35 + (f.mood === 'sad' ? 0 : Math.sin(s.t * 1.3 + i) * 0.012)); c.scale((i === 1 ? -1 : 1) * (1 - breathe) * Math.cos(s.drag), 1 + breathe - (f.mood === 'sad' ? 0.03 : 0)); front(c, f.id, h); c.restore();
        });
        c.restore();
        if (s.kind === 'podium' && s.won && !V.calm && Math.random() < dt * 30) V.bits.push({ x: rand(0, W), y: -20, vx: rand(-30, 30), vy: rand(120, 260), a: rand(0, 6), life: 6, t: 0, color: [GOLD, US, '#ff5f93', MINE][Math.floor(rand(0, 4))] });
        V.bits = V.bits.filter(b => (b.t += dt) < b.life && b.y < H + 30); V.bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; c.save(); c.translate(b.x, b.y); c.rotate(b.a + b.t * 3); const q = Math.abs(Math.cos(b.t * 5)); c.fillStyle = b.color; c.fillRect(-7, -4 * q, 14, 8 * q + 1); c.restore(); });
    };
    const portrait = (id) => {
        if (!V.faces.has(id)) { const [q, c] = paper(168, 168), i = IDS.indexOf(id); c.imageSmoothingQuality = 'high'; c.drawImage(ART.big, i % 4 * 400 + 26, Math.floor(i / 4) * 400 + 24, 348, 348, 0, 0, 168, 168); V.faces.set(id, q); }
        return V.faces.get(id);
    };

    return { flat: true, ready, open, close, resize, level, frame, shop, podium, poke, drag, focus, stageFrame, portrait, paints: () => [], setQuality() {}, set shakes(on) { if (V) V.shakes = on; }, set calm(on) { if (V) V.calm = on; } };
})();
