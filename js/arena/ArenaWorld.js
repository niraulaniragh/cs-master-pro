/**
 * ArenaWorld.js - builds a Byte Arena map in 3D: the circuit board floor, the
 * walls (computer chips, heat sinks and capacitors), the glowing fibre you can
 * hide in, the coolant, the goals and everything outside the edge.
 *
 *   const world = ArenaWorld.build(scene, match, { low: false });
 *   world.update(seconds, robots);          // once per frame
 *   world.free();                           // when the match is over
 *
 * The map's x goes right and its y goes towards the camera, which is z in 3D.
 */
const ArenaWorld = (() => {
    'use strict';
    const T = THREE, { Shape, toon, outline, prop, INK, METAL, STEEL } = ArenaModels;
    const { THEMES, TILE } = ArenaData;
    const { FLOOR, WALL, GRASS, CRATE, COOL, GOAL, POP } = TILE;
    const FLAT = -Math.PI / 2;
    const { LABELS, dice, paper, mix, board, pools, paintFloor, rectangles, US, THEM } = ArenaFloor;
    const texture = (c, o = {}) => { const t = new T.CanvasTexture(c); t.colorSpace = o.plain ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = o.sharp || 1; if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

    // ---------- walls ----------
    const parts = new Map();                    // shapes are built once for each look, then copied
    const cached = (key, make) => { if (!parts.has(key)) { const m = new Shape(); make(m); parts.set(key, m.geometry()); } return parts.get(key); };
    // A computer chip w by h tiles. Its corner is at 0, 0
    const chipShape = (theme, w, h) => cached(`${theme.chip}/${w}x${h}`, (m) => {
        const long = w >= h, a = long ? w : h, side = 0.13, bw = w - (long ? 0.05 : side * 2), bh = h - (long ? side * 2 : 0.05), tall = 0.66, cx = w / 2, cz = h / 2;
        m.box(theme.chip, bw, tall, bh, cx, tall / 2 + 0.09, cz, { r: 0.09 });
        m.box(theme.chipTop, bw - 0.13, 0.09, bh - 0.13, cx, tall + 0.09, cz, { r: 0.045 });
        const n = Math.round(a * 4);
        for (let i = 0; i < n; i++) for (const s of [1, -1]) {
            const t = (i + 0.5) / n * a, o = side - 0.02;
            const [x, z] = long ? [t, s > 0 ? h - o / 2 : o / 2] : [s > 0 ? w - o / 2 : o / 2, t];
            m.box(METAL, long ? 0.115 : o + 0.06, 0.1, long ? o + 0.06 : 0.115, x, 0.42, z, { r: 0, s: 0 });
            m.box('#eef3fb', long ? 0.115 : 0.07, 0.42, long ? 0.07 : 0.115, x + (long ? 0 : s * 0.03), 0.21, z + (long ? s * 0.03 : 0), { r: 0, s: 0 });
        }
        if (long) m.cyl(theme.chip, 0.11, 0.05, 0.17, tall + 0.13, cz, { b: 0.01, seg: 14 }); else m.cyl(theme.chip, 0.11, 0.05, cx, tall + 0.13, 0.17, { b: 0.01, seg: 14 });
        m.ball(theme.rail2, 0.045, long ? 0.17 : cx - 0.22, tall + 0.14, long ? h - 0.32 : h - 0.2, { sy: 0.5, glow: 0.9, seg: 10 });
    });
    const sinkShape = (theme) => cached(`sink/${theme.sink}`, (m) => {
        m.box(mix(theme.sink, INK, 0.45), 0.94, 0.2, 0.94, 0, 0.1, 0, { r: 0.05, s: 1 });
        for (let i = 0; i < 5; i++) m.box(theme.sink, 0.1, 0.72, 0.9, -0.38 + i * 0.19, 0.5, 0, { r: 0.035, s: 1 });
        m.box(mix(theme.sink, INK, 0.3), 0.92, 0.1, 0.16, 0, 0.5, 0, { r: 0.03, s: 1 });
    });
    const capShape = (theme) => cached(`cap/${theme.cap}`, (m) => {
        m.cyl(INK, 0.45, 0.12, 0, 0.06, 0, { b: 0.03, seg: 26 }); m.cyl(theme.cap, 0.42, 0.86, 0, 0.5, 0, { b: 0.06, seg: 28 });
        m.cyl(theme.capTop, 0.345, 0.07, 0, 0.935, 0, { b: 0.025, seg: 26 });
        for (const r of [0.785, -0.785]) m.box(STEEL, 0.42, 0.03, 0.045, 0, 0.965, 0, { ry: r, r: 0, s: 0 });
        for (const y of [0.28, 0.5, 0.72]) m.box(theme.capTop, 0.05, 0.1, 0.1, 0.405, y, 0.12, { ry: -0.28, r: 0.01, s: 0 });
    });
    // Copies of shapes, moved into place and joined into one
    const weld = (list) => {
        const total = list.reduce((n, q) => n + q.geo.attributes.position.count, 0), g = new T.BufferGeometry();
        for (const [name, size] of [['position', 3], ['normal', 3], ['fat', 3], ['color', 3], ['glow', 1]]) {
            const out = new Float32Array(total * size);
            let at = 0;
            for (const q of list) {
                const a = q.geo.attributes[name].array;
                out.set(a, at);
                if (name === 'position') for (let i = 0; i < a.length; i += 3) { out[at + i] += q.x; out[at + i + 2] += q.z; }
                at += a.length;
            }
            g.setAttribute(name, new T.BufferAttribute(out, size));
        }
        return g;
    };
    let labels = null;
    const labelTexture = () => {
        if (labels) return labels;
        const [c, g] = paper(512, 512);
        g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        LABELS.forEach((t, i) => { const x = (i % 4) * 128 + 64, y = Math.floor(i / 4) * 128 + 64; g.font = `800 ${t.length > 3 ? 42 : 52}px "Hanken Grotesk", system-ui, sans-serif`; g.fillText(t, x, y - 8); g.font = '600 17px "Hanken Grotesk", system-ui, sans-serif'; g.globalAlpha = 0.6; g.fillText(`BA-${40 + i * 7}`, x, y + 30); g.globalAlpha = 1; });
        return (labels = texture(c, { sharp: 4 }));
    };
    const labelQuads = (list, G) => {
        const pos = [], uv = [], index = [];
        list.forEach((r, i) => {
            const n = (r.x * 7 + r.y * 13 + i) % LABELS.length, big = r.w >= 2 ? 0.52 : 0.33, cx = r.x + r.w / 2 + (r.w > 1 ? 0.08 : 0), cz = r.y + r.h / 2 + (r.h > 1 && r.w === 1 ? 0.1 : 0.02), y = 0.81, u = (n % 4) / 4, v = 1 - Math.floor(n / 4) / 4, at = pos.length / 3;
            pos.push(cx - big, y, cz - big, cx + big, y, cz - big, cx + big, y, cz + big, cx - big, y, cz + big);
            uv.push(u, v, u + 0.25, v, u + 0.25, v - 0.25, u, v - 0.25);
            index.push(at, at + 3, at + 1, at + 1, at + 3, at + 2);
        });
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(index);
        return g;
    };

    // ---------- the edge of the arena, and what's outside ----------
    // The far side is a row of memory sticks. The near side is low, so it never hides a robot
    const edge = (G, theme) => {
        const m = new Shape(), w = G.w, h = G.h, cx = w / 2, gap = G.mode === 'ball' ? 2.5 : 0;
        const stick = (x, z, len, turn, tall) => {        // a memory stick in its slot, along x (or z if turned)
            const put = (c, l, y0, y1, d, along, across, o = {}) => m.box(c, turn ? d : l, y1 - y0, turn ? l : d, x + (turn ? across : along), (y0 + y1) / 2, z + (turn ? along : across), { r: 0.04, s: 1, ...o });
            put(theme.rail, len - 0.08, 0, 0.42, 0.78, 0, 0, { r: 0.08 });
            put(theme.rail2, len - 0.5, 0.36, 0.47, 0.1, 0, 0.27, { r: 0.02, glow: 0.35 });
            if (tall) {
                put(mix(theme.out, '#0a2a3a', 0.45), len - 0.34, 0.3, tall, 0.13, 0, -0.08);
                const n = Math.max(1, Math.floor((len - 0.6) / 0.62));
                for (let i = 0; i < n; i++) put(INK, 0.42, tall - 0.5, tall - 0.12, 0.1, (i - (n - 1) / 2) * 0.62, 0.02, { r: 0.02, s: 0 });
                put(theme.pad, len - 0.5, 0.42, 0.54, 0.05, 0, 0.0, { r: 0, s: 0 });
                for (const s of [1, -1]) put('#f2f5fb', 0.13, 0.2, tall * 0.82, 0.3, s * (len / 2 - 0.14), -0.08, { r: 0.04 });
            } else for (const s of [1, -1]) { const X = s * (len / 2 - 0.3); m.cyl(METAL, 0.11, 0.06, x + (turn ? 0 : X), 0.44, z + (turn ? X : 0) - (turn ? 0 : 0.14), { b: 0.015, seg: 14 }); }
        };
        const run = (from, to, make) => { const n = Math.max(1, Math.round((to - from) / 4)), len = (to - from) / n; for (let i = 0; i < n; i++) make(from + len * (i + 0.5), len); };
        const spans = gap ? [[1, cx - gap - 0.1], [cx + gap + 0.1, w - 1]] : [[1, w - 1]];
        spans.forEach(([a, b]) => { run(a, b, (x, len) => stick(x, 0.5, len, false, 1.15)); run(a, b, (x, len) => stick(x, h - 0.5, len, false, 0)); });
        [0.5, w - 0.5].forEach(x => run(1, h - 1, (z, len) => stick(x, z, len, true, 0.8)));
        for (const [x, z] of [[0.5, 0.5], [w - 0.5, 0.5], [0.5, h - 0.5], [w - 0.5, h - 0.5]]) { const t = z < 1 ? 0.95 : 0.5; m.box(theme.rail2, 0.98, t, 0.98, x, t / 2, z, { r: 0.12 }); m.cyl(METAL, 0.27, 0.08, x, t + 0.02, z, { b: 0.03, seg: 20 }); m.box(INK, 0.34, 0.03, 0.07, x, t + 0.065, z, { r: 0, s: 0, ry: 0.6 }); m.box(INK, 0.07, 0.03, 0.34, x, t + 0.065, z, { r: 0, s: 0, ry: 0.6 }); }
        if (gap) {          // goals: a glowing frame with a net behind it
            for (const [z, back, color] of [[0.5, -1, THEM], [h - 0.5, 1, US]]) {
                const L = gap, far = z + back * 1.5, tall = back < 0 ? 1.5 : 0.75, front = z - back * 0.35;
                for (const s of [1, -1]) {
                    m.cyl('#ffffff', 0.14, tall, cx + s * L, tall / 2, front, { seg: 16, b: 0.05 }); m.cyl(color, 0.2, 0.3, cx + s * L, 0.15, front, { seg: 16, b: 0.05 }); m.ball(color, 0.19, cx + s * L, tall, front, { glow: 0.8, seg: 14 });
                    m.rod(color, 0.07, [cx + s * L, tall, front], [cx + s * L, 0.1, far], {}); m.rod(color, 0.07, [cx + s * L, 0.08, front], [cx + s * L, 0.08, far], {});
                }
                m.rod('#ffffff', 0.12, [cx - L, tall, front], [cx + L, tall, front], { seg: 14 }); m.rod(color, 0.07, [cx - L, 0.1, far], [cx + L, 0.1, far], {});
                for (let i = 1; i < 10; i++) { const x = cx - L + i * L / 5; m.rod('#ffffff', 0.02, [x, tall, front], [x, 0.1, far], { seg: 4 }); }
                for (let i = 1; i < 5; i++) { const k = i / 5; m.rod('#ffffff', 0.02, [cx - L, tall + (0.1 - tall) * k, front + (far - front) * k], [cx + L, tall + (0.1 - tall) * k, front + (far - front) * k], { seg: 4 }); }
            }
        }
        return m.geometry();
    };
    // Big parts standing outside the arena
    const PARTS = {
        tower(m, x, z, th, roll) { const r = 0.62 + roll() * 0.3, t = 1.3 + roll(); m.cyl(INK, r * 1.06, 0.2, x, 0.1, z, { seg: 26 }); m.cyl(th.cap, r, t, x, t / 2 + 0.05, z, { b: 0.1, seg: 28 }); m.cyl(th.capTop, r * 0.83, 0.1, x, t + 0.07, z, { b: 0.03, seg: 26 }); for (const a of [0.785, -0.785]) m.box(STEEL, r * 1.05, 0.04, 0.08, x, t + 0.12, z, { ry: a, r: 0, s: 0 }); },
        caps(m, x, z, th, roll) { [[-0.55, -0.3], [0.45, -0.45], [0, 0.5]].forEach(([a, b]) => { const t = 0.7 + roll() * 0.5; m.cyl(mix(th.cap, th.rail2, 0.5), 0.36, t, x + a, t / 2, z + b, { b: 0.06, seg: 22 }); m.cyl(th.capTop, 0.29, 0.07, x + a, t + 0.03, z + b, { b: 0.02, seg: 20 }); }); },
        coil(m, x, z, th) { m.tor(INK, 0.72, 0.3, x, 0.36, z, { rx: Math.PI / 2, seg: 26, tube: 10 }); for (let i = 0; i < 14; i++) { const a = i * 0.4488; m.tor('#e39a52', 0.34, 0.065, x + Math.cos(a) * 0.72, 0.36, z + Math.sin(a) * 0.72, { ry: -a, seg: 14, tube: 6 }); } },
        brain(m, x, z, th) { m.box(th.chip, 2.5, 0.5, 2.5, x, 0.33, z, { r: 0.1 }); m.box(th.chipTop, 1.7, 0.14, 1.7, x, 0.6, z, { r: 0.05 }); m.box(th.rail2, 0.9, 0.06, 0.9, x, 0.69, z, { r: 0.02, glow: 0.35, s: 1 }); for (let i = 0; i < 8; i++) for (const s of [1, -1]) { m.box(METAL, 0.16, 0.14, 0.34, x - 1.05 + i * 0.3, 0.14, z + s * 1.35, { r: 0, s: 0 }); m.box(METAL, 0.34, 0.14, 0.16, x + s * 1.35, 0.14, z - 1.05 + i * 0.3, { r: 0, s: 0 }); } },
        sink(m, x, z, th) { m.box(mix(th.sink, INK, 0.4), 2.1, 0.3, 1.7, x, 0.15, z, { r: 0.05, s: 1 }); for (let i = 0; i < 9; i++) m.box(th.sink, 0.13, 1.25, 1.6, x - 0.92 + i * 0.23, 0.85, z, { r: 0.04, s: 1 }); },
        port(m, x, z, th) { m.box('#dfe6f2', 1.7, 0.9, 1.4, x, 0.45, z, { r: 0.08 }); for (const s of [1, -1]) { m.box(INK, 0.6, 0.34, 0.1, x + s * 0.4, 0.45, z + 0.68, { r: 0.03, s: 1 }); m.box(th.rail2, 0.44, 0.09, 0.12, x + s * 0.4, 0.5, z + 0.68, { r: 0, s: 0 }); } },
        fan(m, x, z, th) { m.tor(th.chip, 1.22, 0.24, x, 0.3, z, { rx: Math.PI / 2, seg: 34, tube: 10 }); m.cyl(INK, 1.15, 0.1, x, 0.08, z, { seg: 30 }); m.cyl(th.rail2, 0.36, 0.34, x, 0.32, z, { b: 0.06, seg: 22 }); for (let i = 0; i < 7; i++) { const a = i * 0.8976; m.box(th.sink, 0.66, 0.05, 0.4, x + Math.cos(a) * 0.68, 0.27, z + Math.sin(a) * 0.68, { ry: -a, rx: 0.45, r: 0.02, s: 1 }); } }
    };
    // It comes in pieces, so only the ones you can see have to be drawn
    const outside = (G, theme, roll, low) => {
        const pieces = new Map(), names = Object.keys(PARTS), used = [], piece = (x, z) => { const k = z < 0 || z > G.h ? `${z < 0}${Math.floor((x + 6) / 11)}` : `${x < 0}|${Math.floor(z / 11)}`; if (!pieces.has(k)) pieces.set(k, new Shape()); return pieces.get(k); };
        const spots = [];
        for (let x = -5; x < G.w + 6; x += 3.1) for (const z of [-2.2, -5.4, -8.8]) spots.push([x, z]);
        for (let z = 1; z < G.h; z += 3.2) for (const x of [-2.2, -5.2, G.w + 2.2, G.w + 5.2]) spots.push([x, z]);
        for (let x = 0; x < G.w; x += 3.4) spots.push([x, G.h + 2]);
        for (const [sx, sz] of spots) {
            const x = sx + (roll() - 0.5) * 0.9, z = sz + (roll() - 0.5) * 0.9;
            if (roll() < 0.24 || (G.mode === 'ball' && Math.abs(x - G.w / 2) < 4.4 && (z > G.h || z > -4))) continue;
            let kind = names[Math.floor(roll() * names.length)];
            if (kind === used[used.length - 1]) kind = 'caps';
            if (z > G.h && (kind === 'tower' || kind === 'sink')) kind = 'coil';
            used.push(kind); if (low && used.length % 2) continue;
            PARTS[kind](piece(sx, sz), x, z, theme, roll);
        }
        // cables running past
        const m = new Shape();
        [['#ff5d6c', -3.6], ['#ffd23f', -3.95], ['#3fc8ff', -4.3]].forEach(([color, z], i) => {
            const pts = []; for (let x = -9; x <= G.w + 9; x += 3) pts.push(new T.Vector3(x, 0.12 + (i % 2) * 0.05, z + Math.sin(x * 0.35 + i * 0.25) * 0.55));
            m.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.13, 7), color, 0, 0, 0);
        });
        return [m, ...pieces.values()].map(q => q.geometry());
    };

    // ---------- fibre ----------
    // A tuft for one tile: strands that bend outwards, each with a bright tip. "sway" is 0 at the roots and 1 at the tips
    const tuft = (theme, low) => {
        const roll = dice('fibre'), n = low ? 15 : 26, pos = [], nor = [], fat = [], col = [], glow = [], sway = [];
        const c0 = new T.Color(theme.grass[0]), c1 = new T.Color(theme.grass[1]), c2 = new T.Color(theme.grass[2]), c = new T.Color();
        const ring = (cx, cy, cz, r, sides, turn) => Array.from({ length: sides }, (_, i) => { const a = turn + i / sides * Math.PI * 2; return [cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; });
        const vert = (p, k, tip, up = 0.35) => { pos.push(p[0], p[1], p[2]); const l = Math.hypot(p[3], up, p[4]) || 1; nor.push(p[3] / l, up / l, p[4] / l); fat.push(p[3], tip ? up : 0, p[4]); if (tip) c.copy(c2); else if (k < 0.55) c.lerpColors(c0, c1, k / 0.55); else c.lerpColors(c1, c2, (k - 0.55) * 0.55); col.push(c.r, c.g, c.b); glow.push(tip ? 0.9 : k * 0.22); sway.push(k); };
        for (let i = 0; i < n; i++) {
            const gx = (i % 5 + 0.5) / 5 - 0.5 + (roll() - 0.5) * 0.18, gz = (Math.floor(i / 5) % 5 + 0.5) / 5 - 0.5 + (roll() - 0.5) * 0.18, a = Math.atan2(gz, gx) + (roll() - 0.5) * 1.2, lean = 0.12 + roll() * 0.24, tall = 0.72 + roll() * 0.42, turn = roll() * 6;
            const at = (k) => [gx * 0.86 + Math.cos(a) * lean * k * k, tall * (k - 0.12 * k * k), gz * 0.86 + Math.sin(a) * lean * k * k], steps = [0, 0.45, 0.8, 1];
            for (let s = 0; s < 3; s++) {
                const A = ring(...at(steps[s]), 0.075 - steps[s] * 0.03, 4, turn), B = ring(...at(steps[s + 1]), 0.075 - steps[s + 1] * 0.03, 4, turn);
                for (let q = 0; q < 4; q++) { const p = (q + 1) % 4; vert(A[q], steps[s]); vert(B[q], steps[s + 1]); vert(A[p], steps[s]); vert(A[p], steps[s]); vert(B[q], steps[s + 1]); vert(B[p], steps[s + 1]); }
            }
            const [tx, ty, tz] = at(1), r = 0.075 + roll() * 0.02, R = ring(tx, ty + 0.03, tz, r, 6, turn);
            for (let q = 0; q < 6; q++) { const p = (q + 1) % 6; vert(R[q], 1, true); vert([tx, ty + 0.03 + r, tz, 0, 0], 1, true, 1); vert(R[p], 1, true); vert(R[p], 1, true); vert([tx, ty + 0.03 - r, tz, 0, 0], 1, true, -1); vert(R[q], 1, true); }
        }
        // a dark mound at the roots, so the floor doesn't show through
        const D = [[0.52, 0.0], [0.47, 0.2], [0.26, 0.34], [0, 0.38]];
        for (let s = 0; s < 3; s++) { const A = ring(0, D[s][1], 0, D[s][0], 8, 0.39), B = ring(0, D[s + 1][1], 0, D[s + 1][0], 8, 0.39); for (let q = 0; q < 8; q++) { const p = (q + 1) % 8; vert(A[q], 0); vert(B[q], 0); vert(A[p], 0); vert(A[p], 0); vert(B[q], 0); vert(B[p], 0); } }
        const g = new T.BufferGeometry();
        for (const [name, list, size] of [['position', pos, 3], ['normal', nor, 3], ['fat', fat, 3], ['color', col, 3], ['glow', glow, 1], ['sway', sway, 1]]) g.setAttribute(name, new T.Float32BufferAttribute(list, size));
        return g;
    };
    const HEADS = 10;       // how many robots can push the fibre aside
    const bend = (mat, u) => {
        const was = mat.onBeforeCompile, key = mat.customProgramCacheKey();
        mat.onBeforeCompile = (s, r) => {
            was(s, r); Object.assign(s.uniforms, u);
            s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float sway;\nuniform float time;\nuniform vec4 heads[${HEADS}];`)
                .replace('#include <project_vertex>', `
                    vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
                    vec2 root = instanceMatrix[3].xz;
                    float gust = sin(time * 1.7 + root.x * 0.9 + root.y * 0.6) + 0.5 * sin(time * 3.1 + root.x * 2.0 - root.y);
                    mvPosition.xz += vec2(0.07, 0.03) * gust * sway * sway;
                    for (int i = 0; i < ${HEADS}; i++) {
                        vec2 d = mvPosition.xz - heads[i].xy; float l = length(d) + 0.0001, k = (1.0 - smoothstep(0.25, heads[i].z, l)) * sway;
                        mvPosition.xz += d / l * k * 0.42; mvPosition.y *= 1.0 - k * heads[i].w;
                    }
                    mvPosition = modelViewMatrix * mvPosition;
                    gl_Position = projectionMatrix * mvPosition;`);
        };
        mat.customProgramCacheKey = () => `${key}-fibre`;
        return mat;
    };

    // ---------- coolant ----------
    const FLUID = {
        vertexShader: 'varying vec2 vAt; varying vec2 vUv; void main() { vUv = uv; vAt = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `
            uniform float time; uniform vec3 deep; uniform vec3 mid; uniform vec3 foam; uniform sampler2D mask; varying vec2 vAt; varying vec2 vUv;
            vec2 hash(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
            float cells(vec2 p) {       // thin lines where round cells meet, like light on water
                vec2 n = floor(p), f = fract(p); float a = 8.0, b = 8.0;
                for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = 0.5 + 0.42 * sin(time * 0.9 + 6.283 * hash(n + g)); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
                return b - a;
            }
            void main() {
                float m = texture2D(mask, vUv).r, edge = m + 0.05 * sin(vAt.x * 5.0 + time * 1.8) + 0.05 * sin(vAt.y * 6.0 - time * 1.5);
                vec3 c = mix(mid, deep, smoothstep(0.55, 1.0, m));
                c = mix(c, foam, (1.0 - smoothstep(0.05, 0.085, cells(vAt * 1.25))) * 0.5);
                c = mix(c, foam, 1.0 - smoothstep(0.55, 0.6, edge));
                gl_FragColor = vec4(c, 1.0);
                #include <colorspace_fragment>
            }`
    };

    // ---------- corruption, closing in during Last one standing ----------
    const CORRUPT = {
        vertexShader: 'varying vec2 vAt; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vAt = p.xz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `
            uniform float time; uniform vec4 box; varying vec2 vAt;
            float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
            void main() {
                float d = max(max(box.x - vAt.x, vAt.x - box.z), max(box.y - vAt.y, vAt.y - box.w));    // how far outside the safe area
                if (d < 0.0) discard;
                vec2 big = floor(vAt * 2.0), small = floor(vAt * 6.0);
                float t = floor(time * 5.0), n = hash(big + floor(time * 1.6 + hash(big) * 4.0)), s = hash(small + t);
                vec3 c = mix(vec3(0.36, 0.02, 0.42), vec3(0.93, 0.1, 0.5), step(0.62, n));
                c = mix(c, vec3(0.12, 0.98, 0.78), step(0.965, s)); c = mix(c, vec3(0.1, 0.0, 0.2), step(0.8, hash(big * 1.7 + 3.0)) * 0.7);
                float rim = 1.0 - smoothstep(0.05, 0.12, d + 0.05 * step(0.5, hash(vec2(floor((vAt.x + vAt.y) * 5.0), t))));
                gl_FragColor = vec4(mix(c, vec3(1.0, 0.75, 0.95), rim), mix(0.5 + 0.2 * n, 1.0, rim));
                #include <colorspace_fragment>
            }`
    };

    // ---------- putting it together ----------
    const DUMMY = new T.Object3D();
    // Many copies of one shape, with its outline
    const copies = (geo, max, mat, line, o = {}) => {
        const a = new T.InstancedMesh(geo, mat, max), b = line && new T.InstancedMesh(geo, line, max), list = b ? [a, b] : [a];
        list.forEach(q => { q.count = 0; q.frustumCulled = false; });
        if (b) b.instanceMatrix = a.instanceMatrix;
        a.castShadow = o.shadow !== false; a.receiveShadow = !!o.receive;
        a.instanceMatrix.setUsage(T.DynamicDrawUsage);
        return {
            list, n: 0,
            begin() { this.n = 0; },
            add(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) { if (this.n >= max) return -1; DUMMY.position.set(x, y, z); DUMMY.rotation.set(rx, ry, rz, 'YXZ'); DUMMY.scale.set(sx, sy, sz); DUMMY.updateMatrix(); a.setMatrixAt(this.n, DUMMY.matrix); return this.n++; },
            color(i, c) { a.setColorAt(i, c); a.instanceColor.needsUpdate = true; },
            end() { list.forEach(q => { q.count = this.n; }); a.instanceMatrix.needsUpdate = true; },
            free() { list.forEach(q => { q.removeFromParent(); q.dispose(); }); }
        };
    };

    const build = (scene, G, o = {}) => {
        const theme = THEMES[G.theme], roll = dice(G.mapName), low = !!o.low, w = G.w, h = G.h, root = new T.Group(), junk = [], keep = (q) => { junk.push(q); return q; };
        const mat = keep(toon()), line = keep(outline(0.024)), thick = keep(outline(0.034));
        const plane = (W, H, m, x, y, z) => { const q = new T.Mesh(keep(new T.PlaneGeometry(W, H)), m); q.rotation.x = FLAT; q.position.set(x, y, z); root.add(q); return q; };
        const solid = (geo, lines = line, shadow = true) => { const a = new T.Mesh(geo, mat), b = new T.Mesh(geo, lines); a.castShadow = shadow; a.receiveShadow = true; root.add(a, b); return [a, b]; };
        scene.add(root);
        scene.background = keep(new T.Color(theme.fog)); scene.fog = new T.Fog(theme.fog, 24, 46);

        // floor
        const px = low ? 40 : Math.min(72, Math.floor(o.maxTexture / Math.max(w, h)) || 64);
        const art = keep(texture(paintFloor(G, theme, px, roll), { sharp: 8 }));
        const wet = G.tiles.some(r => r.includes(COOL));
        const floor = plane(w, h, keep(new T.MeshLambertMaterial({ map: art, alphaTest: wet ? 0.5 : 0 })), w / 2, 0, h / 2);
        floor.receiveShadow = true;
        const [outC, outG] = paper(16 * 48, 16 * 48); outG.scale(48, 48);
        board(outG, 16, 16, { ...theme, floor: theme.out, floor2: mix(theme.out, '#000000', 0.05), trace: mix(theme.out, theme.trace, 0.42), pad: mix(theme.out, theme.pad, 0.6), silk: mix(theme.out, theme.silk, 0.4) }, roll, 0.12);
        const outArt = keep(texture(outC, { repeat: true, sharp: 4 })); outArt.repeat.set(5, 5);
        const apron = plane(80, 80, keep(new T.MeshLambertMaterial({ map: outArt })), w / 2, -0.62, h / 2); apron.receiveShadow = true;
        solid(keep(edge(G, theme)));
        outside(G, theme, roll, low).forEach(geo => { const [a, b] = solid(keep(geo), thick); a.position.y = b.position.y = -0.6; a.receiveShadow = false; });
        { const q = new T.Mesh(keep(new T.BoxGeometry(w, 0.62, h)), keep(new T.MeshLambertMaterial({ color: mix(theme.out, '#000000', 0.35) }))); q.position.set(w / 2, -0.62, h / 2); root.add(q); }

        // coolant, down inside the floor. The bank is made of a few darker copies of the floor
        let fluid = null;
        if (wet) {
            const bank = keep(new T.MeshBasicMaterial({ map: art, alphaTest: 0.5, color: '#7d7a9c' }));
            for (let i = 1; i <= 4; i++) plane(w, h, bank, w / 2, -i * 0.062, h / 2);
            const [mc, mg] = paper(w * 16, h * 16); mg.fillStyle = '#000'; mg.fillRect(0, 0, mc.width, mc.height);
            mg.shadowColor = '#fff'; mg.shadowBlur = 11; mg.shadowOffsetX = 5000; mg.translate(-5000, 0); mg.scale(16, 16); pools(mg, G); mg.fillStyle = '#fff'; mg.fill(); mg.fill();
            fluid = keep(new T.ShaderMaterial({ ...FLUID, uniforms: { time: { value: 0 }, deep: { value: new T.Color(theme.fluid[0]) }, mid: { value: new T.Color(theme.fluid[1]) }, foam: { value: new T.Color(theme.fluid[2]) }, mask: { value: keep(texture(mc, { plain: true })) } } }));
            plane(w, h, fluid, w / 2, -0.25, h / 2);
        }

        // soft dark patches where things meet the floor. Small, so it is quick to redraw when a wall breaks
        const [shadeC, shadeG] = paper(w * 14, h * 14), shadeT = keep(texture(shadeC));
        const shade = plane(w, h, keep(new T.MeshBasicMaterial({ map: shadeT, transparent: true, depthWrite: false })), w / 2, 0.012, h / 2); shade.renderOrder = 1;
        const drawShade = () => {
            const g = shadeG;
            g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, shadeC.width, shadeC.height);
            g.shadowColor = 'rgba(16,14,52,.78)'; g.shadowBlur = 8; g.shadowOffsetX = 5000; g.setTransform(14, 0, 0, 14, -5000, 0); g.fillStyle = '#000';
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const t = G.tiles[y][x];
                if (t === WALL || t === CRATE || t === POP) g.fillRect(x + 0.02, y + 0.02, 0.96, 1.02);
            }
            g.shadowColor = 'rgba(30,10,70,.6)'; g.shadowBlur = 5;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (G.tiles[y][x] === GRASS) g.fillRect(x + 0.05, y + 0.05, 0.9, 0.95);
            shadeT.needsUpdate = true;
        };

        // walls and fibre are rebuilt when something breaks
        let chips = null, names = null;
        const count = (t, s) => G.tiles.reduce((n, r, y) => n + r.filter((q, x) => q === t && (s === undefined || G.skin[y][x] === s)).length, 0);
        const sinks = copies(sinkShape(theme), Math.max(1, count(WALL, 1)), mat, line, { receive: true }), caps = copies(capShape(theme), Math.max(1, count(WALL, 2)), mat, line, { receive: true });
        const u = { time: { value: 0 }, heads: { value: Array.from({ length: HEADS }, () => new T.Vector4(-99, -99, 1, 0)) } };
        const tuftShape = keep(tuft(theme, low)), fibre = copies(tuftShape, Math.max(1, count(GRASS)), keep(bend(toon({ rim: 0.25 }), u)), low ? null : keep(bend(outline(0.02, mix(theme.grass[0], INK, 0.55)), u)), { shadow: false, receive: true });
        const crateMat = keep(toon()), crates = copies(prop('crate'), 40, crateMat, line, { receive: true }), windows = copies(prop('window'), 60, crateMat, line, { receive: true });
        [sinks, caps, fibre, crates, windows].forEach(q => q.list.forEach(m => root.add(m)));
        const labelMat = keep(new T.MeshBasicMaterial({ map: labelTexture(), transparent: true, depthWrite: false, opacity: 0.8, color: theme.silk, polygonOffset: true, polygonOffsetFactor: -2 }));
        let seen = -1;
        const rebuild = () => {
            seen = G.changed;
            if (chips) { chips.forEach(q => { q.removeFromParent(); }); chips[0].geometry.dispose(); names.geometry.dispose(); names.removeFromParent(); }
            const list = rectangles(G);
            chips = solid(weld(list.map(r => ({ geo: chipShape(theme, r.w, r.h), x: r.x, z: r.y }))));
            names = new T.Mesh(labelQuads(list, G), labelMat); names.renderOrder = 2; root.add(names);
            [sinks, caps, fibre].forEach(q => q.begin());
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const t = G.tiles[y][x], edgeTile = !x || !y || x === w - 1 || y === h - 1;
                if (t === WALL && !edgeTile && G.skin[y][x] === 1) sinks.add(x + 0.5, 0, y + 0.5);
                else if (t === WALL && !edgeTile && G.skin[y][x] === 2) caps.add(x + 0.5, 0, y + 0.5, (x * 5 + y * 3) % 7 * 0.35 - 1);
                else if (t === GRASS) { const k = ((x * 73 + y * 151) % 100) / 100; fibre.add(x + 0.5, 0, y + 0.5, Math.floor(k * 4) * Math.PI / 2 + k, 0.96 + k * 0.12); }
            }
            [sinks, caps, fibre].forEach(q => q.end());
            drawShade();
        };

        // corruption
        let rot = null;
        if (['solo', 'duos', 'rounds'].includes(G.mode)) {
            rot = keep(new T.ShaderMaterial({ ...CORRUPT, transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, box: { value: new T.Vector4(0, 0, w, h) } } }));
            const q = plane(w, h, rot, w / 2, 0.035, h / 2); q.renderOrder = 3;
            // glitchy blocks standing along the edge of it
            rot.blocks = copies(cached('block', m => m.box('#ffffff', 1, 1, 1, 0, 0.5, 0, { r: 0.06, s: 1 })), 150, keep(toon({ rim: 0.2 })), line, {}); rot.blocks.list.forEach(b => root.add(b));
        }
        if (G.mode === 'gems') { const [a, b] = solid(prop('port')); [a, b].forEach(q => q.position.set(w / 2, 0, h / 2)); }

        const tint = new T.Color(), ROT = [new T.Color('#e8318f'), new T.Color('#5b1580'), new T.Color('#24f0c0'), new T.Color('#8a1fb0')];
        const update = (t, heads) => {
            if (G.changed !== seen) rebuild();
            if (fluid) fluid.uniforms.time.value = t;
            u.time.value = t;
            u.heads.value.forEach((v, i) => { const q = heads[i]; if (q) v.set(q.x, q.y, q.r, q.down); else v.set(-99, -99, 1, 0); });
            crates.begin(); windows.begin();
            G.crates.forEach((c, k) => { const s = c.flash > 0 ? c.flash / 0.15 : 0, i = crates.add(k % w + 0.5 + Math.sin(t * 70) * s * 0.05, 0, Math.floor(k / w) + 0.5, 0, 1 + s * 0.08); if (i >= 0) crates.color(i, tint.setScalar(1 + s * 1.6)); });
            G.pops.forEach((p, k) => { const s = Math.min(1, p.t * 7), pop = s < 1 ? s * 1.15 : 1 + p.flash * 0.7, end = Math.min(1, p.left * 5), i = windows.add(k % w + 0.5, 0, Math.floor(k / w) + 0.5, Math.atan2(Math.cos(p.a), Math.sin(p.a)) * 0 + Math.sin(k) * 0.12, pop * end, pop * end * 1.15, pop * end * 1.6); if (i >= 0) windows.color(i, tint.setScalar(1 + p.flash * 6)); });
            crates.end(); windows.end();
            if (rot) {
                const z = G.zone, B = ArenaRules.safeBox();
                rot.uniforms.time.value = t; rot.uniforms.box.value.set(B.x0, B.y0, B.x1, B.y1);
                rot.blocks.begin();
                if (z > 0.02 && z < w / 2) for (let i = 0; i < 148; i++) {
                    const side = i % 4, n = (Math.floor(i / 4) + 0.5) / 37, r = ((i * 0.61803) % 1), blink = Math.sin(t * (1.5 + r * 2) + i * 2.4), ax = B.x0 + n * (B.x1 - B.x0), ay = B.y0 + n * (B.y1 - B.y0), out = 0.12 + ((i * 0.377) % 1) * 1.5;
                    const x = side < 2 ? ax : side === 2 ? B.x0 - out : B.x1 + out, y = side === 0 ? B.y0 - out : side === 1 ? B.y1 + out : ay;
                    const size = (0.36 + r * 0.6) * (0.62 + 0.38 * blink), tall = size * (1 + ((i * 7) % 5) * 0.35), k = rot.blocks.add(x, 0, y, Math.floor(r * 4) * 0.4, size, side === 1 ? size : tall, size);
                    if (k >= 0) rot.blocks.color(k, ROT[i % 4]);
                }
                rot.blocks.end();
            }
        };
        rebuild();
        return {
            theme, root, update,
            free() {
                root.removeFromParent(); chips[0].geometry.dispose(); names.geometry.dispose();
                [sinks, caps, fibre, crates, windows].forEach(q => q.free()); if (rot) rot.blocks.free();
                junk.forEach(q => q.dispose && q.dispose());
                scene.fog = null; scene.background = null;
            }
        };
    };
    const clear = () => { parts.forEach(g => g.dispose()); parts.clear(); if (labels) { labels.dispose(); labels = null; } };

    return { build, copies, dice, paper, texture, mix, clear, US, THEM };
})();
