/**
 * ArenaEffects.js - shots, sparks, smoke, explosions and markings on the ground.
 *
 * Every flat effect is a "sprite": a small picture from one sheet, drawn all at
 * once so hundreds of them stay fast. There are two layers: low (on the ground)
 * and high (in the air). Sprites are drawn again every frame:
 *
 *   low.flat('ring', x, y, height, size, turn, '#fff', 0.8);        // lying down
 *   high.face('glow', x, y, height, size, 0, '#fd0', 1, 1);         // facing you
 *   high.line('bolt', x0, y0, h0, x1, y1, h1, width, '#fd0', 1);    // between two points
 *
 * The last number is how much it glows: 0 is paint, 1 is pure light.
 */
const ArenaEffects = (() => {
    'use strict';
    const T = THREE, { toon, outline, Shape, prop, INK } = ArenaModels, { copies, paper, texture, US, THEM } = ArenaWorld;
    const { ROBOTS } = ArenaData;
    const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const TAU = Math.PI * 2;

    // ---------- the sheet of pictures ----------
    // Red says how bright the colour is, green how white it is, and see-through parts are see-through
    const CELLS = ['glow', 'ring', 'bolt', 'trail', 'star', 'puff', 'plus', 'gust', 'disc', 'target', 'strip', 'arrow', 'scorch', 'bubble', 'spark', 'dashes', 'laser'];
    const drawSheet = () => {
        const [c, g] = paper(1024, 1280), col = (r, w, a = 1) => `rgba(${Math.round(r * 255)},${Math.round(w * 255)},0,${a})`;
        const cell = (name, draw) => { const i = CELLS.indexOf(name); g.save(); g.translate((i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 128); g.beginPath(); g.rect(-126, -126, 252, 252); g.clip(); draw(); g.restore(); };
        const blob = (r, stops) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([k, s]) => q.addColorStop(k, s)); g.fillStyle = q; g.fillRect(-126, -126, 252, 252); };
        cell('glow', () => blob(124, [[0, col(1, 0.75)], [0.22, col(1, 0.3, 0.75)], [0.55, col(1, 0, 0.24)], [1, col(1, 0, 0)]]));
        cell('ring', () => blob(124, [[0, col(1, 0, 0)], [0.7, col(1, 0, 0.1)], [0.86, col(1, 0, 0.55)], [0.88, col(1, 0.7, 1)], [0.95, col(1, 0.7, 1)], [0.97, col(1, 0, 0)]]));
        cell('bolt', () => { for (const [w, h, x, s] of [[122, 118, 0, col(0.4, 0)], [114, 96, 0, col(1, 0)], [94, 64, 14, col(1, 0.6)], [76, 40, 26, col(1, 1)]]) { g.fillStyle = s; g.beginPath(); g.ellipse(x, 0, w, h, 0, 0, TAU); g.fill(); } });
        cell('laser', () => { for (const [h, s] of [[120, col(1, 0, 0.3)], [88, col(1, 0)], [46, col(1, 0.6)], [28, col(1, 1)]]) { g.fillStyle = s; g.fillRect(-126, -h, 252, h * 2); } });
        cell('trail', () => { const q = g.createLinearGradient(-124, 0, 124, 0); q.addColorStop(0, col(1, 0, 0)); q.addColorStop(1, col(1, 0.25, 0.95)); g.fillStyle = q; g.beginPath(); g.moveTo(-124, 0); g.quadraticCurveTo(20, -20, 124, -88); g.lineTo(124, 88); g.quadraticCurveTo(20, 20, -124, 0); g.fill(); });
        cell('star', () => { const star = (n, R, r, s, t = 0) => { g.fillStyle = s; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + t, d = i % 2 ? r : R * (i % 4 ? 0.72 : 1); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); }; star(8, 122, 46, col(1, 0)); star(8, 92, 36, col(1, 0.55)); star(8, 62, 26, col(1, 1)); });
        cell('puff', () => { g.fillStyle = col(0.72, 0); g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = col(1, 0); g.beginPath(); g.arc(-16, -26, 112, 0, TAU); g.fill(); g.fillStyle = col(1, 0.45); g.beginPath(); g.arc(-34, -48, 58, 0, TAU); g.fill(); g.restore(); });
        cell('plus', () => { for (const [w, l, s] of [[74, 90, col(0.28, 0)], [50, 78, col(1, 0)], [22, 62, col(1, 0.7)]]) { g.fillStyle = s; g.fillRect(-w / 2, -l, w, l * 2); g.fillRect(-l, -w / 2, l * 2, w); } });
        cell('gust', () => { for (const [r, w, a, s] of [[100, 26, 1.15, col(1, 0.8)], [72, 15, 0.9, col(1, 0.4, 0.8)], [48, 9, 0.7, col(1, 0.2, 0.6)]]) { g.strokeStyle = s; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r, -a, a); g.stroke(); } });
        cell('disc', () => { g.fillStyle = col(1, 0); g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.fill(); });
        cell('target', () => { for (const [w, s] of [[34, col(0.12, 0)], [20, col(1, 0.2)]]) { g.strokeStyle = s; g.lineWidth = w; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 100, i * TAU / 4 + 0.36, i * TAU / 4 + 1.2); g.stroke(); } } });
        cell('strip', () => { g.fillStyle = col(1, 0); g.fillRect(-126, -126, 252, 252); });
        cell('arrow', () => { g.strokeStyle = col(1, 0.4); g.lineWidth = 44; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-42, -84); g.lineTo(44, 0); g.lineTo(-42, 84); g.stroke(); });
        cell('scorch', () => { g.fillStyle = col(0.5, 0, 0.55); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i * 41) % 66; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 16 + (i * 23) % 18, 0, TAU); g.fill(); } g.fillStyle = col(0.45, 0, 0.5); for (let i = 0; i < 14; i++) { const a = i * 1.7, r = 92 + (i * 17) % 22; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 4 + (i * 7) % 7, 0, TAU); g.fill(); } });
        cell('bubble', () => { blob(122, [[0, col(1, 0.2, 0.1)], [0.6, col(1, 0.2, 0.16)], [0.85, col(1, 0.3, 0.45)], [0.93, col(1, 0.9, 1)], [0.985, col(1, 0.6, 1)], [1, col(1, 0, 0)]]); g.strokeStyle = col(1, 1, 0.9); g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 88, -2.7, -1.9); g.stroke(); g.beginPath(); g.arc(0, 0, 88, -1.65, -1.5); g.stroke(); });
        cell('spark', () => { const s = (R, r, q) => { g.fillStyle = q; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, d = i % 2 ? r : R; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); }; s(122, 30, col(1, 0.2)); s(80, 20, col(1, 1)); });
        cell('dashes', () => { g.strokeStyle = col(1, 0.3); g.lineWidth = 15; g.lineCap = 'butt'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(0, 0, 112, i * TAU / 18, i * TAU / 18 + 0.21); g.stroke(); } });
        return c;
    };

    const paints = new Map();
    const rgb = (hex) => { let c = paints.get(hex); if (!c) { const n = parseInt(hex.slice(1), 16); c = [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; paints.set(hex, c); } return c; };
    const SIZE = 15;        // numbers stored for each sprite
    class Layer {
        constructor(scene, map, max, order, view) {
            this.max = max; this.n = 0; this.view = view; this.data = new Float32Array(max * SIZE);
            const g = this.geo = new T.InstancedBufferGeometry(), b = this.buffer = new T.InstancedInterleavedBuffer(this.data, SIZE, 1);
            b.setUsage(T.DynamicDrawUsage);
            g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
            [['at', 3, 0], ['across', 3, 3], ['along', 3, 6], ['paint', 4, 9], ['look', 2, 13]].forEach(([n, s, o]) => g.setAttribute(n, new T.InterleavedBufferAttribute(b, s, o)));
            this.mat = new T.ShaderMaterial({
                uniforms: { sheet: { value: map } }, transparent: true, depthWrite: false, side: T.DoubleSide, premultipliedAlpha: true,
                vertexShader: 'attribute vec3 at; attribute vec3 across; attribute vec3 along; attribute vec4 paint; attribute vec2 look; varying vec2 vUv; varying vec4 vPaint; varying float vGlow; void main() { vPaint = paint; vGlow = look.y; vUv = (vec2(mod(look.x, 4.0), 4.0 - floor(look.x / 4.0)) + 0.5 + position.xy * 0.984) / vec2(4.0, 5.0); gl_Position = projectionMatrix * viewMatrix * vec4(at + across * position.x + along * position.y, 1.0); }',
                fragmentShader: 'uniform sampler2D sheet; varying vec2 vUv; varying vec4 vPaint; varying float vGlow; void main() { vec4 t = texture2D(sheet, vUv); float a = t.a * vPaint.a; if (a < 0.004) discard; gl_FragColor = vec4(mix(vPaint.rgb * t.r, vec3(1.0), t.g) * a, a * (1.0 - vGlow)); }'
            });
            this.mesh = new T.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order;
            scene.add(this.mesh);
        }
        put(cell, x, y, z, ax, ay, az, bx, by, bz, color, alpha, glow) {
            if (this.n >= this.max || alpha <= 0.004) return;
            const c = rgb(color);
            this.data.set([x, z, y, ax, ay, az, bx, by, bz, c[0], c[1], c[2], alpha > 1 ? 1 : alpha, CELLS.indexOf(cell), glow], this.n++ * SIZE);
        }
        // turn is measured like every angle in the game: 0 points right, and it grows clockwise
        flat(cell, x, y, h, size, turn = 0, color = '#ffffff', alpha = 1, glow = 0, tall = size) { const c = Math.cos(turn), s = Math.sin(turn); this.put(cell, x, y, h, c * size, 0, s * size, s * tall, 0, -c * tall, color, alpha, glow); }
        face(cell, x, y, h, size, turn = 0, color = '#ffffff', alpha = 1, glow = 0, tall = size) {
            const { right: r, up: u } = this.view, c = Math.cos(turn), s = Math.sin(turn);
            this.put(cell, x, y, h, (r.x * c + u.x * s) * size, (r.y * c + u.y * s) * size, (r.z * c + u.z * s) * size, (u.x * c - r.x * s) * tall, (u.y * c - r.y * s) * tall, (u.z * c - r.z * s) * tall, color, alpha, glow);
        }
        line(cell, x0, y0, h0, x1, y1, h1, width, color = '#ffffff', alpha = 1, glow = 0) {
            const dx = x1 - x0, dy = h1 - h0, dz = y1 - y0, f = this.view.ahead;
            let wx = dy * f.z - dz * f.y, wy = dz * f.x - dx * f.z, wz = dx * f.y - dy * f.x; const l = Math.hypot(wx, wy, wz) || 1;
            wx *= width / l; wy *= width / l; wz *= width / l;
            this.put(cell, (x0 + x1) / 2, (y0 + y1) / 2, (h0 + h1) / 2, dx, dy, dz, wx, wy, wz, color, alpha, glow);
        }
        end() { this.geo.instanceCount = this.n; this.buffer.clearUpdateRanges(); this.buffer.addUpdateRange(0, this.n * SIZE); this.buffer.needsUpdate = true; this.mesh.visible = this.n > 0; this.n = 0; }
        free() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
    }

    // ---------- the effects ----------
    // view: { right, up, ahead, shake(amount, x, y) } comes from the camera
    const create = (scene, view, o = {}) => {
        const sheet = texture(drawSheet(), { plain: true, sharp: 4 });
        const low = new Layer(scene, sheet, 700, 4, view), high = new Layer(scene, sheet, 1500, 8, view), calm = !!o.calm, few = o.low ? 0.5 : 1;
        const mat = toon(), line = outline(0.02), hot = toon({ rim: 0 });
        const one = (name, max, m = mat) => { const c = copies(prop(name), max, m, line); c.list.forEach(q => scene.add(q)); return c; };
        const cubeShape = (() => { const m = new Shape(); m.box('#ffffff', 1, 1, 1, 0, 0, 0, { r: 0.08, s: 1 }); return m.geometry(); })();
        const cubes = copies(cubeShape, 260, hot, line); cubes.list.forEach(q => scene.add(q));
        const things = { one: one('one', 60), zero: one('zero', 60), chip: one('chip', 40), bomb: one('bomb', 24), window: one('window', 40), ball: one('ball', 1), station: one('station', 6) };
        const tint = new T.Color();
        let bits = [], t = 0;             // everything that is flying, growing or fading

        // One moving, fading picture (or a cube). See step() for what each setting does
        const add = (p) => { if (bits.length < 900) bits.push({ t: -(p.wait || 0), life: 0.4, x: 0, y: 0, h: 0.5, vx: 0, vy: 0, vh: 0, drag: 0, g: 0, size: 1, end: p.size ?? 1, turn: 0, spin: 0, color: '#ffffff', alpha: 1, glow: 0, hold: 0, ...p }); };
        const ring = (x, y, r, color, p = {}) => add({ cell: 'ring', flat: true, x, y, h: 0.07, size: r * 0.5, end: r * 2.1, color, life: 0.4, glow: 0.55, ease: true, ...p });
        const flash = (x, y, h, size, color, p = {}) => add({ cell: 'glow', x, y, h, size, end: size * 0.4, color, life: 0.18, glow: 0.9, ...p });
        const puffs = (x, y, n, color, p = {}) => { for (let i = 0; i < Math.ceil(n * few); i++) { const a = rand(0, TAU), v = rand(0.3, 1) * (p.speed ?? 2.4); add({ cell: 'puff', x: x + Math.cos(a) * (p.wide ?? 0.1), y: y + Math.sin(a) * (p.wide ?? 0.1), h: p.h ?? 0.35, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rand(0.3, 1.6) * (p.up ?? 1), drag: 4, size: rand(0.7, 1) * (p.size ?? 0.6), end: 0.02, color: Array.isArray(color) ? pick(color) : color, life: rand(0.7, 1.1) * (p.life ?? 0.55), hold: 1, turn: rand(-0.4, 0.4), wait: p.wait || 0 }); } };
        const chunks = (x, y, n, colors, p = {}) => { for (let i = 0; i < Math.ceil(n * few); i++) { const a = p.a === undefined ? rand(0, TAU) : p.a + rand(-0.8, 0.8), v = rand(0.35, 1) * (p.speed ?? 4.5), s = rand(0.55, 1.2) * (p.size ?? 0.16); add({ cube: true, x: x + rand(-0.3, 0.3) * (p.wide ?? 1), y: y + rand(-0.3, 0.3) * (p.wide ?? 1), h: rand(0.2, 0.7), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rand(2.2, 5.6) * (p.up ?? 1), g: 15, drag: 0.8, size: s, end: s, color: pick(colors), life: rand(0.7, 1.25), spin: rand(-9, 9), turn: rand(0, 6), tilt: rand(0, 6), sx: rand(0.6, 1.5), sz: rand(0.6, 1.4) }); } };
        const sparks = (x, y, h, n, color, p = {}) => { for (let i = 0; i < Math.ceil(n * few); i++) { const a = p.a === undefined ? rand(0, TAU) : p.a + rand(-1, 1) * (p.arc ?? 0.7), v = rand(0.4, 1) * (p.speed ?? 7); add({ streak: p.long ?? 0.09, cell: 'bolt', x, y, h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rand(-0.5, 2.5) * (p.up ?? 1), drag: 5, size: p.size ?? 0.13, end: 0.02, color, life: rand(0.16, 0.34) * (p.life ?? 1), hold: 1, glow: 0.35 }); } };
        const rise = (x, y, n, cell, color, p = {}) => { for (let i = 0; i < Math.ceil(n * few); i++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * (p.wide ?? 0.5); add({ cell, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, h: rand(0.1, 0.6), vh: rand(0.9, 1.9), size: rand(0.7, 1.1) * (p.size ?? 0.3), end: 0.05, color, life: rand(0.5, 0.95), hold: 1, wait: rand(0, p.over ?? 0.25), glow: p.glow ?? 0, spin: p.spin ?? 0 }); } };
        const mark = (x, y, size, p = {}) => add({ cell: 'scorch', flat: true, x, y, h: 0.022, size, end: size, turn: rand(0, 6), color: '#2a1c3a', alpha: 0.5, life: 7, hold: 0.75, ...p });
        // a jagged line of lightning, redrawn differently each frame while it lasts
        const arc = (x0, y0, h0, x1, y1, h1, color, p = {}) => add({ arc: [x0, y0, h0, x1, y1, h1], color, life: 0.2, size: 0.2, wild: 0.32, ...p });
        const colorOf = (f) => (f && f.def ? f.def.color : f && f.kind === 'boss' ? '#7dff6a' : '#ffe066');
        const paintOf = (f) => { const d = f.kind === 'clone' ? ArenaModels.ROBOTS.fork : ArenaModels.ROBOTS[f.id], p = d && (d.paints[f.paint || 0] || d.paints[0]); return p ? [p.main, p.dark, p.pop, p.light, '#c6d0e2'] : f.kind === 'sentry' ? ['#8f5f35', '#c6d0e2', '#ffcf1f'] : ['#4b2a8c', '#7dff6a', '#2a1852']; };

        const muzzle = (e, f, big = 1) => {
            const x = e.x + Math.cos(e.a) * 0.62, y = e.y + Math.sin(e.a) * 0.62, c = colorOf(f);
            add({ cell: 'star', x, y, h: 0.62, size: 0.85 * big, end: 0.35 * big, color: c, life: 0.09, turn: rand(0, 6), glow: 0.25, hold: 1 });
            flash(x, y, 0.6, 1.5 * big, c, { life: 0.12, alpha: 0.7 });
        };
        const boom = (x, y, r, color) => {
            flash(x, y, 0.5, r * 3.4, '#fff1c4', { life: 0.16 }); ring(x, y, r * 1.12, color, { life: 0.38 });
            add({ cell: 'star', x, y, h: 0.6, size: r * 2.3, end: r * 1.2, color: '#ffd257', life: 0.13, turn: rand(0, 6), hold: 1, glow: 0.2 });
            puffs(x, y, 9, ['#ffffff', '#ffe08a', '#ffb347', color], { size: r * 0.72, speed: r * 3.4, life: 0.5, wide: r * 0.3 });
            puffs(x, y, 5, ['#5b4a72', '#7d6a94'], { size: r * 0.5, speed: r * 2.4, life: 0.8, up: 1.6, wait: 0.05 });
            chunks(x, y, 6, [color, '#ffe08a', '#3a3154'], { speed: 4 + r }); sparks(x, y, 0.5, 8, '#ffdf7a', { speed: 6 + r * 2 }); mark(x, y, r * 1.9);
        };
        const GOLD = '#ffd23f';
        const ON = {
            shot(e) { if (e.by.id !== 'glitch' && e.by.id !== 'volt') muzzle(e, e.by, { firewall: 1.6, kernel: 1.5, stack: 0.7, popup: 1.3 }[e.by.id] || 1.1); if (e.by.id === 'glitch') { ring(e.x, e.y, 0.9, colorOf(e.by), { life: 0.25 }); } },
            puff(e) { muzzle(e, e.by, e.by.id === 'breeze' ? 0.6 : 0.9); },
            sentryShot(e) { muzzle(e, null, 0.8); },
            spark(e) { sparks(e.x, e.y, 0.6, 6, e.color, { speed: 7 }); add({ cell: 'star', x: e.x, y: e.y, h: 0.65, size: 0.75, end: 0.3, color: e.color, life: 0.1, turn: rand(0, 6), hold: 1 }); },
            thud(e) { sparks(e.x, e.y, 0.5, 4, e.color, { speed: 4.5 }); puffs(e.x, e.y, 2, '#e9edf7', { size: 0.3, speed: 1.4, h: 0.5 }); },
            fizzle(e) { add({ cell: 'ring', x: e.x, y: e.y, h: 0.55, size: 0.15, end: 0.5, color: e.color, life: 0.16, glow: 0.3 }); },
            ricochet(e) { sparks(e.x, e.y, 0.55, 5, e.color, { speed: 6 }); add({ cell: 'ring', x: e.x, y: e.y, h: 0.55, size: 0.2, end: 0.9, color: e.color, life: 0.2, glow: 0.5 }); },
            split(e) { add({ cell: 'star', x: e.x, y: e.y, h: 0.55, size: 1, end: 0.4, color: e.color, life: 0.14, hold: 1, turn: e.a }); sparks(e.x, e.y, 0.55, 6, e.color, { a: e.a, speed: 6 }); },
            boom(e) { boom(e.x, e.y, e.r, colorOf(e.by)); view.shake(0.32, e.x, e.y); },
            wall(e) { const th = o.theme, c = [[th.chip, th.chipTop, '#eef3fb'], [th.sink, '#ffffff', '#8b98b4'], [th.cap, th.capTop, INK]][e.skin] || [th.chip]; chunks(e.x, e.y, 13, c, { size: 0.24, speed: 5 }); puffs(e.x, e.y, 6, ['#f3f5fb', '#d6dcec'], { size: 0.75, speed: 2.6 }); view.shake(0.2, e.x, e.y); },
            crate(e) { chunks(e.x, e.y, 3, ['#ffb92e', '#c97a10'], { size: 0.13, speed: 3 }); },
            crateGone(e) { chunks(e.x, e.y, 14, ['#ffb92e', '#c97a10', '#ffe680', INK], { size: 0.22, speed: 5 }); puffs(e.x, e.y, 5, '#fff0cf', { size: 0.7 }); flash(e.x, e.y, 0.5, 2.4, GOLD); rise(e.x, e.y, 5, 'spark', '#fff2a8', { size: 0.35 }); view.shake(0.16, e.x, e.y); },
            pop(e) { ring(e.x, e.y, 0.8, '#8fa2ff', { life: 0.25 }); puffs(e.x, e.y, 3, '#ffffff', { size: 0.4 }); },
            popHit(e) { sparks(e.x, e.y, 0.6, 4, '#8fa2ff', { speed: 5 }); }, popGone(e) { chunks(e.x, e.y, 6, ['#ffffff', '#5570ff', '#ff5f8f'], { size: 0.16, speed: 3.5 }); puffs(e.x, e.y, 3, '#eef1ff', { size: 0.5 }); },
            blocked(e) { add({ cell: 'ring', x: e.x, y: e.y, h: 0.7, size: 1.4, end: 2.2, color: '#ffffff', life: 0.18, glow: 0.6 }); },
            heal(e) { rise(e.x, e.y, 5, 'plus', '#58e68d', { size: 0.32 }); add({ cell: 'glow', flat: true, x: e.x, y: e.y, h: 0.05, size: 1.9, end: 2.3, color: '#58e68d', life: 0.4, alpha: 0.7, glow: 0.4 }); },
            stun(e) { sparks(e.x, e.y, 1, 7, '#fff27a', { speed: 4 }); },
            built(e) { puffs(e.x, e.y, 8, ['#ffffff', '#f3dfc0'], { size: 0.65, speed: 2.8 }); ring(e.x, e.y, 1.1, GOLD); chunks(e.x, e.y, 5, ['#8f5f35', GOLD], { size: 0.12 }); },
            station(e) { ring(e.x, e.y, 2.7, '#58e68d', { life: 0.6 }); rise(e.x, e.y, 12, 'plus', '#58e68d', { wide: 2, size: 0.36, over: 0.5 }); },
            clone(e) { ring(e.x, e.y, 1.2, '#ff62d2'); puffs(e.x, e.y, 7, ['#ffd3f3', '#ffffff'], { size: 0.6 }); for (let i = 0; i < 8; i++) add({ cell: 'strip', x: e.x + rand(-0.5, 0.5), y: e.y, h: rand(0.2, 1.4), size: rand(0.3, 0.8), tall: 0.07, end: 0, color: pick(['#ff62d2', '#8ff7ff']), life: rand(0.15, 0.35), glow: 0.5 }); },
            gone(e) {
                if (e.q.kind === 'boss') {
                    for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 1.3 : 0; add({ later: () => { boom(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 1.5, '#7dff6a'); view.shake(0.4, e.x, e.y); }, wait: i * 0.16, life: 0.01 }); }
                    chunks(e.x, e.y, 60, ['#4b2a8c', '#7dff6a', '#2a1852', '#ffb52e'], { size: 0.34, speed: 9, wide: 3, up: 1.4 }); return;
                }
                chunks(e.x, e.y, e.q.kind === 'bug' ? 7 : 10, paintOf(e.q), { size: 0.15 }); puffs(e.x, e.y, 5, e.q.kind === 'bug' ? ['#7dff6a', '#d8ffd0'] : ['#ffffff', '#d6dcec'], { size: 0.55 });
            },
            ko(e) {
                const c = paintOf(e.q);
                flash(e.x, e.y, 0.7, 4.2, '#ffffff', { life: 0.2 }); ring(e.x, e.y, 2, c[0], { life: 0.45 }); add({ cell: 'star', x: e.x, y: e.y, h: 0.8, size: 2.8, end: 1.2, color: c[0], life: 0.16, turn: rand(0, 6), hold: 1 });
                chunks(e.x, e.y, 22, c, { size: 0.21, speed: 6, up: 1.25 }); puffs(e.x, e.y, 10, ['#ffffff', '#e4e8f4', c[3]], { size: 0.85, speed: 3.6, life: 0.7 }); sparks(e.x, e.y, 0.7, 12, GOLD, { speed: 9, life: 1.3 }); mark(e.x, e.y, 1.7);
                add({ cell: 'spark', x: e.x, y: e.y, h: 1, vh: 3.4, drag: 1, size: 0.9, end: 0.2, color: c[0], life: 0.8, spin: 4, glow: 0.3 }); view.shake(0.38, e.x, e.y);
            },
            spawn(e) { const c = e.q.team === 0 ? US : THEM; add({ cell: 'glow', beam: true, x: e.x, y: e.y, h: 0, size: 2, end: 0.5, tall: 6, color: c, life: 0.45, alpha: 0.9, glow: 0.75 }); ring(e.x, e.y, 1.5, c, { life: 0.5, wait: 0.16 }); puffs(e.x, e.y, 6, '#ffffff', { size: 0.5, wait: 0.2, h: 0.1 }); },
            wave(e) { ring(e.x, e.y, e.r, '#ff8a4a', { life: 0.42 }); ring(e.x, e.y, e.r * 0.75, '#ffffff', { life: 0.34, wait: 0.05 }); for (let i = 0; i < 18; i++) { const a = i * TAU / 18; add({ cube: true, x: e.x + Math.cos(a) * 0.5, y: e.y + Math.sin(a) * 0.5, h: 0.2, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, vh: 2.4, g: 12, drag: 1.6, size: 0.24, end: 0.1, color: pick(['#ff6233', '#ffb52e', '#a32f17']), life: 0.55, sx: 1.6, turn: a, spin: 3, tilt: 0, sz: 0.8 }); } view.shake(0.4, e.x, e.y); mark(e.x, e.y, 2.6, { alpha: 0.4 }); },
            beam(e) {
                const c = colorOf(e.by), x0 = e.x + Math.cos(e.a ?? Math.atan2(e.ey - e.y, e.ex - e.x)) * 0.5, y0 = e.y + Math.sin(Math.atan2(e.ey - e.y, e.ex - e.x)) * 0.5;
                add({ beamLine: [x0, y0, e.ex, e.ey], color: c, size: 1.5, life: 0.42 }); flash(x0, y0, 0.7, 3.4, c, { life: 0.3 });
                for (let i = 1; i < 14; i++) { const k = i / 14, x = x0 + (e.ex - x0) * k, y = y0 + (e.ey - y0) * k; sparks(x, y, 0.6, 2, c, { speed: 5 }); add({ cell: 'glow', flat: true, x, y, h: 0.05, size: 1.8, end: 0.8, color: c, life: 0.5, alpha: 0.6, glow: 0.6 }); } view.shake(0.42, e.x, e.y);
            },
            zap(e) { const c = '#d8ff4d'; for (let i = 1; i < e.line.length; i++) { const [a, b] = [e.line[i - 1], e.line[i]]; arc(a[0], a[1], 0.7, b[0], b[1], 0.65, c, { life: 0.24, size: 0.26 }); arc(a[0], a[1], 0.7, b[0], b[1], 0.65, '#ffffff', { life: 0.16, size: 0.13, wild: 0.5 }); flash(b[0], b[1], 0.7, 1.9, c, { life: 0.2 }); sparks(b[0], b[1], 0.7, 6, c, { speed: 6 }); } flash(e.line[0][0], e.line[0][1], 0.7, 1.6, c); },
            emp(e) { ring(e.x, e.y, e.r, '#d8ff4d', { life: 0.45 }); ring(e.x, e.y, e.r * 0.7, '#ffffff', { life: 0.35, wait: 0.06 }); flash(e.x, e.y, 0.6, 7, '#ffe066', { life: 0.3 }); for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + rand(-0.2, 0.2), r = e.r * rand(0.7, 1); arc(e.x, e.y, 0.8, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 0.1, '#d8ff4d', { life: rand(0.25, 0.45), size: 0.22, wild: 0.6 }); } view.shake(0.45, e.x, e.y); },
            gale(e) { for (let i = 0; i < 26; i++) { const a = e.a + rand(-0.72, 0.72), v = rand(8, 14); add({ cell: 'gust', x: e.x + Math.cos(a) * 0.6, y: e.y + Math.sin(a) * 0.6, h: rand(0.2, 1), flat: i % 2 === 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.2, size: rand(0.6, 0.9), end: rand(1.4, 2.2), turn: a, turnFace: true, color: pick(['#c9f3ff', '#ffffff', '#7fd4ff']), life: rand(0.35, 0.6), wait: rand(0, 0.14), glow: 0.2 }); } puffs(e.x + Math.cos(e.a), e.y + Math.sin(e.a), 8, '#eaf8ff', { size: 0.7, speed: 5 }); view.shake(0.24, e.x, e.y); },
            ambush(e) { for (const q of [e.from, e]) { for (let i = 0; i < 10; i++) add({ cell: 'strip', x: q.x + rand(-0.5, 0.5), y: q.y, h: rand(0.1, 1.5), size: rand(0.4, 1.1), tall: rand(0.05, 0.14), end: 0, color: pick(['#17e3c8', '#ff3f86', '#ffffff']), life: rand(0.15, 0.4), glow: 0.4 }); ring(q.x, q.y, 1.4, '#17e3c8'); } for (let i = 0; i < 3; i++) add({ cell: 'gust', flat: true, x: e.x, y: e.y, h: 0.5, size: 2, end: 3.6, turn: i * 2.09, spin: 16, color: '#a5fff3', life: 0.3, glow: 0.4 }); view.shake(0.3, e.x, e.y); },
            drive(e) { const c = colorOf(e.by); ring(e.x, e.y, 1.5, c, { life: 0.35 }); rise(e.x, e.y, 9, 'spark', c, { wide: 0.7, size: 0.4, over: 0.15, glow: 0.4 }); },
            blink(e) { const c = colorOf(e.by); add({ beamLine: [e.x0, e.y0, e.x, e.y], color: '#8ff7ff', size: 0.9, life: 0.28 }); for (const [x, y] of [[e.x0, e.y0], [e.x, e.y]]) { ring(x, y, 1, '#8ff7ff', { life: 0.3 }); rise(x, y, 5, 'spark', '#c9fbff', { size: 0.3, over: 0.05 }); } puffs(e.x0, e.y0, 4, [c, '#ffffff'], { size: 0.45 }); },
            goal(e) { const c = e.team === 0 ? US : THEM; for (let i = 0; i < 46; i++) add({ cube: true, x: e.x + rand(-2.4, 2.4), y: e.y, h: rand(0.3, 1.4), vx: rand(-4, 4), vy: (e.y < 5 ? 1 : -1) * rand(1, 6), vh: rand(4, 9), g: 11, drag: 1.2, size: rand(0.12, 0.22), end: 0.12, color: pick([c, '#ffffff', GOLD]), life: rand(1, 1.8), sx: 1.5, sz: 0.3, spin: rand(-10, 10), turn: rand(0, 6), tilt: rand(0, 6) }); flash(e.x, e.y, 0.6, 8, c, { life: 0.4 }); ring(e.x, e.y, 3.4, c, { life: 0.6 }); view.shake(0.6, e.x, e.y); },
            kick(e) { ring(e.x, e.y, 0.8, '#ffffff', { life: 0.22 }); puffs(e.x, e.y, 3, '#ffffff', { size: 0.35, h: 0.1 }); }, bounce(e) { sparks(e.x, e.y, 0.3, 4, '#9dfcff', { speed: 4 }); },
            gotBall(e) { ring(e.x, e.y, 0.7, '#9dfcff', { life: 0.25 }); },
            bitOut(e) { ring(e.x, e.y, 1.1, GOLD); rise(e.x, e.y, 8, 'spark', GOLD, { size: 0.34 }); }, gotBit(e) { ring(e.x, e.y, 0.7, GOLD, { life: 0.22 }); rise(e.x, e.y, 4, 'spark', '#fff2a8', { size: 0.28, wide: 0.3 }); },
            gotChip(e) { ring(e.x, e.y, 1, GOLD); rise(e.x, e.y, 8, 'plus', GOLD, { size: 0.28 }); flash(e.x, e.y, 0.6, 2.2, GOLD); },
            bite(e) { sparks(e.x, e.y, 0.6, 6, '#7dff6a', { speed: 5 }); }, hatch(e) { puffs(e.x, e.y, 5, ['#7dff6a', '#d8ffd0'], { size: 0.5 }); ring(e.x, e.y, 0.9, '#7dff6a'); },
            spit(e) { flash(e.x + Math.cos(e.a) * 1.5, e.y + Math.sin(e.a) * 1.5, 0.9, 2.6, '#7dff6a'); puffs(e.x + Math.cos(e.a) * 1.6, e.y + Math.sin(e.a) * 1.6, 5, ['#b9ffab', '#7dff6a'], { size: 0.5 }); },
            stomp(e) { ring(e.x, e.y, e.r, '#c69bff', { life: 0.45 }); ring(e.x, e.y, e.r * 0.65, '#ffffff', { life: 0.35 }); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; puffs(e.x + Math.cos(a) * e.r * 0.72, e.y + Math.sin(a) * e.r * 0.72, 1, ['#e9e2f7', '#cbbce6'], { size: 0.9, speed: 1.4, h: 0.15, life: 0.8 }); } chunks(e.x, e.y, 16, ['#8779a8', '#5b4a7c', '#d9cdf0'], { speed: 7, wide: 4, size: 0.18 }); mark(e.x, e.y, 5.2, { alpha: 0.4 }); view.shake(0.8, e.x, e.y); },
            charge(e) { puffs(e.x, e.y, 10, ['#e9e2f7', '#cbbce6'], { size: 0.9, speed: 3 }); }, crash(e) { chunks(e.x, e.y, 24, ['#c6d0e2', '#76829c', GOLD], { speed: 7, size: 0.22 }); ring(e.x, e.y, 2.6, '#ffffff'); flash(e.x, e.y, 0.8, 5, '#ffffff'); view.shake(1, e.x, e.y); },
            finish(e) { if (e.place === 1) rise(o.me.x, o.me.y, 24, 'spark', GOLD, { wide: 1.6, size: 0.5, over: 0.8 }); }
        };

        // ---------- drawing things that belong to the match ----------
        const shots = (G) => {
            for (const s of G.shots) {
                const c = s.color, dx = Math.cos(s.a), dy = Math.sin(s.a), gone = (s.range || 8) - s.left, h = 0.58, tail = (l) => Math.min(l, gone * 0.8 + 0.1), foe = s.team !== o.me.team;
                low.flat('glow', s.x, s.y, 0.04, 1.15 + s.r * 2, 0, foe ? '#ff3b4e' : '#ffffff', foe ? 0.62 : 0.4, 0.35);
                const streak = (len, w, a = 0.75) => high.line('trail', s.x - dx * tail(len), s.y - dy * tail(len), h, s.x, s.y, h, w, c, a, 0.15), bolt = (len, w) => high.line('bolt', s.x - dx * len / 2, s.y - dy * len / 2, h, s.x + dx * len / 2, s.y + dy * len / 2, h, w, c), halo = (r, a = 0.5) => high.face('glow', s.x, s.y, h, r, 0, c, a, 0.7);
                if (s.look === 'dart') { streak(1.3, 0.24); halo(0.95); bolt(0.78, 0.26); }
                else if (s.look === 'ember') { const k = clamp(gone / s.range, 0, 1), col = k < 0.35 ? '#fff0a0' : k < 0.65 ? '#ffb52e' : '#ff6233'; halo(1.1, 0.5 - k * 0.3); high.face('puff', s.x - dx * 0.24, s.y - dy * 0.24, h, 0.3 * (1.1 - k * 0.5), 0, '#ff6233', 0.9); high.face('puff', s.x, s.y, h, 0.42 * (1.2 - k * 0.6), 0, col); }
                else if (s.look === 'slug') { streak(3, 0.34, 0.85); halo(1.7, 0.7); bolt(1.35, 0.32); }
                else if (s.look === 'pulse') { halo(1); high.face('plus', s.x, s.y, h, 0.55, t * 5, '#58e68d'); high.line('gust', s.x - dx * 0.5, s.y - dy * 0.5, h, s.x + dx * 0.1, s.y + dy * 0.1, h, 0.6, '#a8ffcf', 0.6, 0.2); }
                else if (s.look === 'orb') { streak(1.7, 0.36, 0.7); halo(1.2); high.face('puff', s.x, s.y, h, 0.44, 0, '#ff5f93'); high.face('ring', s.x, s.y, h, 0.6 + Math.sin(t * 16 + s.x) * 0.12, 0, '#ffffff', 0.9); }
                else if (s.look === 'rocket') { streak(1.5, 0.34, 0.6); halo(1.1); bolt(0.72, 0.4); high.line('bolt', s.x + dx * 0.16, s.y + dy * 0.16, h, s.x + dx * 0.5, s.y + dy * 0.5, h, 0.24, '#8ff7ff'); if (Math.random() < 0.5) add({ cell: 'puff', x: s.x - dx * 0.4, y: s.y - dy * 0.4, h, size: 0.24, end: 0.04, color: '#ffffff', life: 0.35, hold: 1, alpha: 0.85 }); }
                else if (s.look === 'wind') { for (let i = 0; i < 3; i++) high.line('gust', s.x - dx * (0.3 + i * 0.34), s.y - dy * (0.3 + i * 0.34), h, s.x + dx * (0.42 - i * 0.34), s.y + dy * (0.42 - i * 0.34), h, 0.95 - i * 0.2, i ? '#8fdcff' : '#e6faff', 0.95 - i * 0.28, 0.15); }
                else if (s.look === 'window') { halo(1.3 + s.r); const k = s.r * 2.3, i = things.window.add(s.x, 0.62 - k * 0.5, s.y, Math.atan2(dx, dy), k, k, k, 0, Math.sin(t * 14) * 0.12); if (i >= 0) things.window.color(i, tint.setScalar(1.1)); streak(1, k * 0.8, 0.4); }
                else if (s.look === 'prong') { streak(1.4, 0.32); halo(1.1); bolt(0.84, 0.28); if (s.split) for (const q of [0.17, -0.17]) high.line('bolt', s.x - dy * q - dx * 0.2, s.y + dx * q - dy * 0.2, h, s.x - dy * q + dx * 0.42, s.y + dx * q + dy * 0.42, h, 0.15, '#8dffcf'); }
                else if (s.look === 'blob') { const w = 0.1 * Math.sin(t * 18 + s.y * 3); low.flat('disc', s.x, s.y, 0.03, 0.5, 0, '#10331a', 0.3); halo(1.5, 0.6); high.face('puff', s.x, s.y, h, 0.66 + w, 0, '#23702a', 1, 0, 0.66 - w); high.face('puff', s.x, s.y, h + 0.02, 0.52 + w, 0, '#7dff6a', 1, 0, 0.52 - w); }
                else { streak(0.9, 0.2, 0.6); halo(0.8, 0.45); bolt(0.55, 0.24); }
            }
            for (const b of G.bombs) {
                const k = clamp(b.t / b.len, 0, 1), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - b.y0) * k, foe = b.team !== o.me.team, c = foe ? THEM : '#ffffff', up = Math.sin(k * Math.PI) * (1.1 + b.len * 1.7);
                low.flat('disc', b.x, b.y, 0.04, b.r * 2 * k, 0, c, 0.2); low.flat('ring', b.x, b.y, 0.05, b.r * 2.1, 0, c, 0.85); low.flat('disc', x, y, 0.03, 0.5, 0, '#120c30', 0.35 - up * 0.05);
                things.bomb.add(x, 0.5 + up, y, t * 5, 1.25, 1.25, 1.25, t * 9); high.face('glow', x, y, 0.6 + up, 0.9, 0, colorOf(b.by), 0.5, 0.7);
                if (Math.random() < 0.6) add({ cell: 'puff', x, y, h: 0.6 + up, size: 0.22, end: 0.03, color: pick(['#ffffff', colorOf(b.by)]), life: 0.35, hold: 1 });
            }
        };
        const items = (G) => {
            for (const s of G.stations) {
                const a = Math.min(1, s.left * 2), c = s.team === o.me.team ? '#58e68d' : THEM;
                low.flat('disc', s.x, s.y, 0.03, s.r * 2, 0, c, 0.16 * a); low.flat('ring', s.x, s.y, 0.04, s.r * 2.1, 0, c, 0.75 * a); low.flat('dashes', s.x, s.y, 0.045, s.r * 1.7, t * 0.7, c, 0.5 * a);
                things.station.add(s.x, 0, s.y, t, a); if (Math.random() < 0.16) rise(s.x, s.y, 1, 'plus', c, { wide: s.r * 0.8, size: 0.32 });
            }
            const float = (thing, p, big) => { const k = clamp(p.t * 5, 0.2, 1), y = 0.42 + Math.sin(t * 3 + p.x * 2) * 0.08 + Math.max(0, 0.3 - p.t) * 3; thing.add(p.x, y, p.y, Math.sin(t * 1.6 + p.y) * 0.7, big * k); low.flat('disc', p.x, p.y, 0.03, 0.55, 0, '#120c30', 0.28); low.flat('glow', p.x, p.y, 0.035, 1.7, 0, GOLD, 0.5, 0.5); };
            G.bits.forEach(p => float(p.one ? things.one : things.zero, p, 1.25)); G.chips.forEach(p => float(things.chip, p, 1.3));
            // robots carry their bits in a circle around them
            G.robots.forEach(f => { if (f.dead || !f.bits || (f !== o.me && !o.sees(f))) return; for (let i = 0; i < Math.min(f.bits, 10); i++) { const a = t * 2 + i * TAU / Math.min(f.bits, 10); (i % 2 ? things.one : things.zero).add(f.x + Math.cos(a) * 0.72, 0.55 + Math.sin(t * 4 + i) * 0.05, f.y + Math.sin(a) * 0.72, a, 0.55); } });
            for (const m of G.marks) {      // the giant bug's warnings
                const k = clamp(m.t / m.len, 0, 1), blink = 0.7 + 0.3 * Math.sin(t * 26);
                if (m.shape === 'circle') { low.flat('disc', m.x, m.y, 0.05, m.r * 2, 0, '#ff2d46', 0.2); low.flat('disc', m.x, m.y, 0.055, m.r * 2 * k, 0, '#ff2d46', 0.32); low.flat('ring', m.x, m.y, 0.06, m.r * 2.1, 0, '#ff2d46', blink); }
                else { const cx = m.x + Math.cos(m.a) * m.r / 2, cy = m.y + Math.sin(m.a) * m.r / 2; low.flat('strip', cx, cy, 0.05, m.r, m.a, '#ff2d46', 0.2, 0, m.wide); low.flat('strip', m.x + Math.cos(m.a) * m.r * k / 2, m.y + Math.sin(m.a) * m.r * k / 2, 0.055, m.r * k, m.a, '#ff2d46', 0.28, 0, m.wide); for (let i = 0; i < 6; i++) { const d = ((i / 6 + t * 0.9) % 1) * m.r; low.flat('arrow', m.x + Math.cos(m.a) * d, m.y + Math.sin(m.a) * d, 0.06, 1.1, m.a, '#ffffff', 0.75 * blink * Math.sin(d / m.r * Math.PI)); } }
            }
        };
        const spin = new T.Quaternion(), turnBy = new T.Quaternion(), axis = new T.Vector3(), M4 = new T.Matrix4(), ONE = new T.Vector3(1.12, 1.12, 1.12), P = new T.Vector3();
        const ball = (G, dt) => {
            const b = G.ball;
            if (!b || G.restart > 0) return;
            const v = Math.hypot(b.vx, b.vy);
            if (v > 0.1) { axis.set(b.vy / v, 0, -b.vx / v); spin.premultiply(turnBy.setFromAxisAngle(axis, v * dt / 0.32)); }
            const i = things.ball.add(b.x, 0, b.y); if (i >= 0) things.ball.list[0].setMatrixAt(i, M4.compose(P.set(b.x, 0.36 + b.z, b.y), spin, ONE));
            low.flat('disc', b.x, b.y, 0.03, 0.74, 0, '#120c30', 0.34); low.flat('glow', b.x, b.y, 0.035, 1.9, 0, '#8ff7ff', 0.45, 0.5);
            if (!b.carrier) { low.flat('dashes', b.x, b.y, 0.045, 1.5 + Math.sin(t * 5) * 0.1, t * 1.4, '#ffffff', 0.85); if (v > 6) high.line('trail', b.x - b.vx * 0.13, b.y - b.vy * 0.13, 0.36 + b.z, b.x, b.y, 0.36 + b.z, 0.6, '#bff6ff', 0.6, 0.2); }
        };

        const step = (dt) => {
            t += dt; cubes.begin();
            bits = bits.filter(p => {
                if ((p.t += dt) < 0) return true;
                if (p.later) { p.later(); return false; }
                const k = p.t / p.life;
                if (k >= 1) return false;
                const slow = Math.max(0, 1 - p.drag * dt);
                p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; p.vx *= slow; p.vy *= slow; p.vh = p.vh * (p.g ? 1 : slow) - p.g * dt; p.turn += p.spin * dt;
                const e = p.ease ? 1 - (1 - k) * (1 - k) : k, size = p.size + (p.end - p.size) * e, a = p.alpha * (p.hold ? clamp((1 - k) / Math.max(0.001, 1 - Math.min(p.hold, 0.75)), 0, 1) : 1 - k);
                if (p.cube) {
                    if (p.h < size * 0.5) { p.h = size * 0.5; if (p.vh < 0) { p.vh *= -0.4; p.vx *= 0.6; p.vy *= 0.6; p.spin *= 0.5; } }
                    const s = size * Math.min(1, (1 - k) * 4), i = cubes.add(p.x, p.h, p.y, p.turn, s * (p.sx || 1), s, s * (p.sz || 1), (p.tilt || 0) + p.t * p.spin); if (i >= 0) cubes.color(i, tint.set(p.color));
                } else if (p.arc) {
                    const [x0, y0, h0, x1, y1, h1] = p.arc, n = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.6)); let lx = x0, ly = y0, lh = h0;
                    for (let i = 1; i <= n; i++) { const q = i / n, w = i < n ? p.wild : 0, x = x0 + (x1 - x0) * q + rand(-w, w), y = y0 + (y1 - y0) * q + rand(-w, w), h = h0 + (h1 - h0) * q + rand(-w, w) * 0.6; high.line('laser', lx, ly, lh, x, y, h, p.size * (1 - k * 0.7), p.color, a, 0.2); lx = x; ly = y; lh = h; }
                } else if (p.beamLine) {
                    const [x0, y0, x1, y1] = p.beamLine, w = p.size * (1 - k * k);
                    high.line('laser', x0, y0, 0.62, x1, y1, 0.62, w * 0.8, p.color, a, 0.15); low.line('strip', x0, y0, 0.05, x1, y1, 0.05, w * 1.5, p.color, a * 0.35, 0.5);
                } else if (p.beam) high.put('glow', p.x, p.y, p.tall * 0.42, size, 0, 0, 0, p.tall, 0, p.color, a, p.glow);
                else if (p.streak) high.line(p.cell, p.x - p.vx * p.streak, p.y - p.vy * p.streak, p.h - p.vh * p.streak, p.x, p.y, p.h, size, p.color, a, p.glow);
                else if (p.flat) (p.h > 0.2 ? high : low).flat(p.cell, p.x, p.y, p.h, size, p.turn, p.color, a, p.glow);
                else if (p.turnFace) high.line(p.cell, p.x - Math.cos(p.turn) * size / 2, p.y - Math.sin(p.turn) * size / 2, p.h, p.x + Math.cos(p.turn) * size / 2, p.y + Math.sin(p.turn) * size / 2, p.h, size, p.color, a, p.glow);
                else high.face(p.cell, p.x, p.y, p.h, size, p.turn, p.color, a, p.glow, p.tall ?? size);
                return true;
            });
        };
        return {
            low, high, add, ring, flash, puffs, chunks, sparks, rise, arc, things,
            news(list) { if (calm) { const was = view.shake; view.shake = () => {}; list.forEach(e => ON[e.k] && ON[e.k](e)); view.shake = was; } else list.forEach(e => ON[e.k] && ON[e.k](e)); },
            begin() { Object.values(things).forEach(q => q.begin()); },
            match(G, dt) { items(G); ball(G, dt); shots(G); },
            step,
            end() { cubes.end(); Object.values(things).forEach(q => q.end()); low.end(); high.end(); },
            clear() { bits = []; }, get busy() { return bits.length; },
            free() { [low, high, cubes, ...Object.values(things)].forEach(q => q.free()); cubeShape.dispose(); sheet.dispose(); mat.dispose(); line.dispose(); hot.dispose(); }
        };
    };

    return { create };
})();
