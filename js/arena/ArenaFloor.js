/**
 * ArenaFloor.js - draws the floor of a Byte Arena map as a flat picture: a
 * circuit board with copper lines, printing, start zones and coolant pools.
 * Both views use it, the 3D one (ArenaWorld) and the simple one (ArenaFlat).
 *
 *   const canvas = ArenaFloor.paintFloor(match, theme, 64, ArenaFloor.dice(match.mapName));
 */
const ArenaFloor = (() => {
    'use strict';
    const { WALL, COOL } = ArenaData.TILE, US = '#3fc8ff', THEM = '#ff4f64';
    const LABELS = ['ALU', 'CPU', 'RAM', 'ROM', 'MAR', 'MDR', 'PC', 'CIR', 'ACC', 'BUS', 'GPU', 'I/O', 'USB', 'BIOS', 'SSD', 'CU'];

    // Random numbers that come out the same each time, so a map always looks the same
    const dice = (text) => {
        let s = 9;
        for (const c of text) s = Math.imul(s ^ c.charCodeAt(0), 0x5bd1e995);
        return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    };
    const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    // Mixes two colours the way light does
    const light = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), screen = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), MIXED = new Map();
    const mix = (a, b, k) => {
        const key = a + b + k;
        if (!MIXED.has(key)) { const [p, q] = [a, b].map(c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => light(v / 255)); }); MIXED.set(key, `#${p.map((v, i) => Math.round(screen(v + (q[i] - v) * k) * 255).toString(16).padStart(2, '0')).join('')}`); }
        return MIXED.get(key);
    };

    // ---------- the floor, drawn like a circuit board ----------
    const DIRS = [[1, 0], [0.707, 0.707], [0, 1], [-0.707, 0.707], [-1, 0], [-0.707, -0.707], [0, -1], [0.707, -0.707]];
    // A bundle of copper lines that turn together, with a gold pad at each end
    const copper = (g, roll, w, h, theme) => {
        let x = Math.floor(roll() * w) + 0.5, y = Math.floor(roll() * h) + 0.5, d = Math.floor(roll() * 4) * 2;
        const pts = [[x, y]], lines = 1 + Math.floor(roll() * 4), normals = [];
        for (let i = 0, legs = 2 + Math.floor(roll() * 2); i < legs; i++) {
            const len = 0.8 + roll() * 3.6;
            normals.push([-DIRS[d][1], DIRS[d][0]]);
            x += DIRS[d][0] * len; y += DIRS[d][1] * len; pts.push([x, y]);
            d = (d + (roll() < 0.5 ? 1 : 7)) % 8;
        }
        for (let k = 0; k < lines; k++) {
            const off = (k - (lines - 1) / 2) * 0.2;
            const line = pts.map(([px, py], i) => {
                const a = normals[Math.max(0, i - 1)], b = normals[Math.min(normals.length - 1, i)], s = off / (1 + a[0] * b[0] + a[1] * b[1]);
                return [px + (a[0] + b[0]) * s, py + (a[1] + b[1]) * s];
            });
            g.strokeStyle = theme.trace; g.lineWidth = 0.062; g.beginPath();
            line.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
            g.stroke();
            for (const [px, py] of [line[0], line[line.length - 1]]) {
                g.fillStyle = theme.pad; g.beginPath(); g.arc(px, py, 0.085, 0, 7); g.fill();
                g.fillStyle = mix(theme.floor2, '#101330', 0.55); g.beginPath(); g.arc(px, py, 0.036, 0, 7); g.fill();
            }
        }
    };
    const board = (g, w, h, theme, roll, busy) => {
        g.fillStyle = theme.floor; g.fillRect(0, 0, w, h);
        g.fillStyle = theme.floor2;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 2) g.fillRect(x, y, 1, 1);
        g.lineCap = g.lineJoin = 'round';
        for (let i = 0; i < w * h * busy; i++) copper(g, roll, w, h, theme);
        // white printing: part numbers and outlines
        g.globalAlpha = 0.42; g.strokeStyle = g.fillStyle = theme.silk; g.lineWidth = 0.03; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 0.2px "Hanken Grotesk", system-ui, sans-serif';
        for (let i = 0; i < w * h / 26; i++) {
            const x = Math.floor(roll() * w) + 0.5, y = Math.floor(roll() * h) + 0.5, kind = 'RCLUQD'[Math.floor(roll() * 6)];
            if (roll() < 0.5) { g.strokeRect(x - 0.3, y - 0.13, 0.6, 0.26); g.fillRect(x - 0.3, y - 0.13, 0.1, 0.26); } else { g.beginPath(); g.arc(x, y, 0.2, 0, 7); g.stroke(); }
            g.fillText(`${kind}${1 + Math.floor(roll() * 98)}`, x, y + 0.36);
        }
        g.globalAlpha = 1;
    };
    // The coolant's shape: its tiles, with the outside corners rounded off
    const pools = (g, G) => {
        const wet = (x, y) => G.tiles[y]?.[x] === COOL;
        g.beginPath();
        for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) {
            if (!wet(x, y)) continue;
            const l = wet(x - 1, y), r = wet(x + 1, y), u = wet(x, y - 1), d = wet(x, y + 1), k = 0.42, c = (a, b) => (a || b ? 0 : k);
            const e = 0.012, X = x - (l ? e : 0), Y = y - (u ? e : 0), W = 1 + (l ? e : 0) + (r ? e : 0), H = 1 + (u ? e : 0) + (d ? e : 0);
            const [tl, tr, br, bl] = [c(l, u), c(r, u), c(r, d), c(l, d)];
            g.moveTo(X + tl, Y); g.lineTo(X + W - tr, Y); g.arcTo(X + W, Y, X + W, Y + tr, tr); g.lineTo(X + W, Y + H - br); g.arcTo(X + W, Y + H, X + W - br, Y + H, br);
            g.lineTo(X + bl, Y + H); g.arcTo(X, Y + H, X, Y + H - bl, bl); g.lineTo(X, Y + tl); g.arcTo(X, Y, X + tl, Y, tl);
        }
    };
    const paintFloor = (G, theme, px, roll) => {
        const [c, g] = paper(G.w * px, G.h * px), cx = G.w / 2, cy = G.h / 2;
        g.scale(px, px);
        board(g, G.w, G.h, theme, roll, 0.075);
        g.strokeStyle = theme.silk; g.fillStyle = theme.silk;
        // where each team starts
        if (ArenaData.MODES[G.mode].kind !== 'free') {
            const zones = G.mode === 'bugs' ? [[G.h - 3.5, US]] : [[2.5, THEM], [G.h - 2.5, US]];
            zones.forEach(([y, color]) => {
                if (G.mode === 'ball') return;
                g.save(); g.beginPath(); g.roundRect ? g.roundRect(cx - 5.4, y - 1, 10.8, 2, 0.4) : g.rect(cx - 5.4, y - 1, 10.8, 2);
                g.globalAlpha = 0.2; g.fillStyle = color; g.fill(); g.clip(); g.globalAlpha = 0.26; g.strokeStyle = color; g.lineWidth = 0.34;
                for (let x = -7; x < 7; x++) { g.beginPath(); g.moveTo(cx + x, y + 1.2); g.lineTo(cx + x + 2.4, y - 1.2); g.stroke(); }
                g.restore();
                g.save(); g.globalAlpha = 0.75; g.strokeStyle = color; g.lineWidth = 0.09; g.beginPath(); g.roundRect ? g.roundRect(cx - 5.4, y - 1, 10.8, 2, 0.4) : g.rect(cx - 5.4, y - 1, 10.8, 2); g.stroke(); g.restore();
            });
        }
        // printed rings where the signal zones are, and warning stripes round the servers
        (G.zones || []).forEach(z => {
            g.save(); g.globalAlpha = 0.16; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(z.x, z.y, 2.6, 0, 7); g.fill(); g.globalAlpha = 0.8; g.lineWidth = 0.12; g.stroke(); g.lineWidth = 0.05; g.beginPath(); g.arc(z.x, z.y, 2.38, 0, 7); g.stroke();
            g.lineWidth = 0.16; g.lineCap = 'round'; g.globalAlpha = 0.55; [0.55, 1.05, 1.55].forEach(r => { g.beginPath(); g.arc(z.x, z.y + 0.75, r, -2.36, -0.78); g.stroke(); }); g.beginPath(); g.arc(z.x, z.y + 0.75, 0.16, 0, 7); g.fill(); g.restore();
        });
        (G.servers || []).forEach(s => {
            g.save(); g.beginPath(); g.arc(s.x, s.y, 1.75, 0, 7); g.arc(s.x, s.y, 1.42, 0, 7, true); g.globalAlpha = 0.85; g.fillStyle = '#2a2f55'; g.fill('evenodd'); g.clip('evenodd'); g.strokeStyle = s.team === 0 ? US : THEM; g.lineWidth = 0.26;
            for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; g.beginPath(); g.moveTo(s.x + Math.cos(a) * 1.3, s.y + Math.sin(a) * 1.3); g.lineTo(s.x + Math.cos(a + 0.22) * 1.9, s.y + Math.sin(a + 0.22) * 1.9); g.stroke(); }
            g.restore();
        });
        if (['gems', 'bugs', 'solo', 'duos', 'rounds'].includes(G.mode)) {      // a target round the middle
            g.save(); g.globalAlpha = 0.5; g.lineWidth = 0.1;
            [1.7, 2.05].forEach((r, i) => { g.setLineDash(i ? [0.5, 0.35] : []); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); });
            g.restore();
        }
        if (G.mode === 'ball') {
            g.save(); g.globalAlpha = 0.72; g.lineWidth = 0.13;
            g.beginPath(); g.moveTo(1, cy); g.lineTo(G.w - 1, cy); g.moveTo(cx + 2.4, cy); g.arc(cx, cy, 2.4, 0, 7); g.stroke();
            g.beginPath(); g.arc(cx, cy, 0.24, 0, 7); g.fill();
            for (const [y, s] of [[1, 1], [G.h - 1, -1]]) { g.beginPath(); g.moveTo(cx - 4.5, y); g.lineTo(cx - 4.5, y + s * 3); g.lineTo(cx + 4.5, y + s * 3); g.lineTo(cx + 4.5, y); g.stroke(); }
            for (const [y, color] of [[0, THEM], [G.h - 1, US]]) { g.globalAlpha = 0.95; g.fillStyle = color; g.fillRect(cx - 2.5, y, 5, 1); g.globalAlpha = 0.3; g.fillStyle = '#fff'; for (let i = 0; i < 10; i++) if (i % 2) g.fillRect(cx - 2.5 + i * 0.5, y, 0.5, 0.5); else g.fillRect(cx - 2.5 + i * 0.5, y + 0.5, 0.5, 0.5); }
            g.restore();
        }
        // solder pads under every chip, seen once the chip has been smashed
        for (let y = 1; y < G.h - 1; y++) for (let x = 1; x < G.w - 1; x++) {
            if (G.tiles[y][x] !== WALL) continue;
            g.globalAlpha = 0.5; g.fillStyle = mix(theme.floor2, '#0b0e28', 0.5); g.fillRect(x + 0.06, y + 0.06, 0.88, 0.88);
            g.globalAlpha = 1; g.fillStyle = theme.pad;
            for (let i = 0; i < 4; i++) { g.fillRect(x + 0.14 + i * 0.2, y + 0.1, 0.11, 0.17); g.fillRect(x + 0.14 + i * 0.2, y + 0.73, 0.11, 0.17); }
        }
        g.globalAlpha = 1;
        // a light edge, then a hole, where the coolant is
        pools(g, G);
        g.strokeStyle = mix(theme.floor, '#ffffff', 0.45); g.lineWidth = 0.22; g.stroke();
        g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over';
        return c;
    };

    // ---------- chips ----------
    // Splits the chip tiles into the biggest rectangles it can, so a row of tiles is one long chip
    const rectangles = (G) => {
        const is = (x, y) => x > 0 && y > 0 && x < G.w - 1 && y < G.h - 1 && G.tiles[y][x] === WALL && G.skin[y][x] === 0, done = new Set(), out = [], key = (x, y) => y * G.w + x;
        const open = (x, y) => is(x, y) && !done.has(key(x, y));
        for (let y = 1; y < G.h - 1; y++) for (let x = 1; x < G.w - 1; x++) {
            if (!open(x, y)) continue;
            let w = 1, h = 1;
            while (w < 4 && open(x + w, y)) w++;
            while (h < 4 && open(x, y + h)) h++;
            if (w >= h) h = 1; else w = 1;
            if (w > 1) { let ok = true; for (let i = 0; i < w; i++) ok = ok && open(x + i, y + 1); if (ok) h = 2; }
            for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) done.add(key(x + a, y + b));
            out.push({ x, y, w, h });
        }
        return out;
    };

    return { LABELS, dice, paper, mix, board, pools, paintFloor, rectangles, US, THEM };
})();
