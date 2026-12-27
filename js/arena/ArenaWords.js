/**
 * ArenaWords.js - the flat layer on top of Byte Arena: health bars, names,
 * numbers that float up, the little faces, and the arrow that points to the ball.
 *
 *   ArenaWords.draw(c, match, dt, screen, extra);
 *
 * screen = { W, H, dpr, unit, t, spot, shown }
 *   unit    how many pixels one map tile takes up
 *   spot    spot(x, y, height) gives the place on the screen, as [x, y]
 *   shown   shown(robot) says if you can see that robot right now
 * extra(c, W, H) can draw more on top, such as the thumb sticks.
 */
const ArenaWords = (() => {
    'use strict';
    const FONT = '"Russo One", "Arial Black", "Hanken Grotesk", system-ui, sans-serif', INK = '#171b38', GOLD = '#ffd23f', MINE = '#5df08a', US = '#3fc8ff', THEM = '#ff4f64', TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
    const say = (c, text, x, y, size, color, line = 0.2) => { c.font = `400 ${size}px ${FONT}`; c.lineWidth = size * line; c.strokeStyle = INK; c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y); };
    const pill = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };

    // A colour made lighter (k above 0) or darker (k below 0)
    const SHADES = new Map();
    const shade = (hex, k) => {
        const key = hex + k;
        if (!SHADES.has(key)) { const n = parseInt(hex.slice(1), 16), to = k > 0 ? [255, 255, 255] : [0, 0, 34], q = Math.abs(k); SHADES.set(key, `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (to[i] - v) * q)).join()})`); }
        return SHADES.get(key);
    };
    // A health bar shaped like a battery. "was" is the white part that catches up after a hit
    const battery = (c, x, y, w, h, k, was, color, notches) => {
        const e = Math.max(2, h * 0.16);
        c.fillStyle = INK; pill(c, x - w / 2 - e, y - e, w + e * 2, h + e * 2, h * 0.34); c.fill(); pill(c, x + w / 2 + e * 0.6, y + h * 0.24, h * 0.3, h * 0.52, h * 0.14); c.fill();
        c.save(); c.fillStyle = '#39406b'; pill(c, x - w / 2, y, w, h, h * 0.2); c.fill(); c.clip();
        c.fillStyle = '#ffffff'; c.fillRect(x - w / 2, y, w * was, h); c.fillStyle = shade(color, -0.28); c.fillRect(x - w / 2, y, w * k, h); c.fillStyle = color; c.fillRect(x - w / 2, y, w * k, h * 0.68); c.fillStyle = shade(color, 0.45); c.fillRect(x - w / 2, y, w * k, h * 0.2);
        c.fillStyle = 'rgba(23,27,56,.4)'; for (let i = 1; i < notches; i++) c.fillRect(x - w / 2 + w * i / notches - 0.75, y, 1.5, h);
        c.restore();
    };

    const FLOATS = { hit: ['#ffffff', 0.42], big: [GOLD, 0.6], hurt: ['#ff7b84', 0.44], heal: ['#62f08a', 0.42], gold: [GOLD, 0.42], note: ['#9fe0ff', 0.4], ko: ['#ff9f43', 0.58] };
    let trail = new WeakMap();

    // ---------- the little faces (emotes): what a robot's screen would show ----------
    const GLOW = ['#7dff9a', '#ffd23f', '#6fdcff', '#cfc9ff', '#ff6b78', '#ffd23f', '#6fdcff', '#ff93bd', '#b9b2ff', '#7dff9a', '#ffb0b8', '#ffd23f'];
    // n: which one, in the order of ArenaData.EMOTES. (x, y) is its middle and s its width
    const screen = (c, n, x, y, s) => {
        const col = GLOW[n] || GLOW[0], line = (w, ...pts) => { c.lineWidth = w; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); };
        c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round';
        c.fillStyle = INK; pill(c, -50, -38, 100, 76, 20); c.fill(); c.fillStyle = shade(n === 4 ? '#8a2440' : '#39407a', -0.15); pill(c, -43, -31, 86, 62, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; pill(c, -36, -26, 72, 12, 6); c.fill();
        c.strokeStyle = c.fillStyle = col;
        if (n === 5) { c.font = `400 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GG', 0, 3); }
        else if (n === 0) { for (const d of [-1, 1]) line(8, [d * 21 - 9, -4], [d * 21, -14], [d * 21 + 9, -4]); c.lineWidth = 8; c.beginPath(); c.arc(0, 2, 15, 0.35, Math.PI - 0.35); c.stroke(); }
        else if (n === 1) { for (const d of [-1, 1]) line(8, [d * 29, -17], [d * 14, -9], [d * 29, -1]); c.beginPath(); c.arc(0, 5, 16, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = '#6fdcff'; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 35, 9, 5, 0, TAU); c.fill(); } }
        else if (n === 2) { c.lineWidth = 7; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 20, -8, 9, 0, TAU); c.stroke(); } c.beginPath(); c.ellipse(0, 17, 7, 9, 0, 0, TAU); c.fill(); }
        else if (n === 3) { for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 20, -6, 6, 0, TAU); c.fill(); } line(7, [-17, 17], [-8, 11], [0, 17], [8, 11], [17, 17]); c.fillStyle = '#6fdcff'; c.beginPath(); c.moveTo(35, -26); c.quadraticCurveTo(45, -11, 35, -9); c.quadraticCurveTo(25, -11, 35, -26); c.fill(); }
        else if (n === 6) { for (const d of [-1, 1]) { pill(c, d * 21 - 16, -17, 32, 19, 6); c.fill(); } line(6, [-34, -15], [34, -15]); c.lineWidth = 6; c.beginPath(); c.arc(4, 6, 13, 0.3, Math.PI - 0.9); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; for (const d of [-1, 1]) c.fillRect(d * 21 - 10, -13, 8, 5); }
        else if (n === 7) { for (const d of [-1, 1]) { const x0 = d * 21; c.beginPath(); c.moveTo(x0, 6); c.bezierCurveTo(x0 - 24, -10, x0 - 12, -27, x0, -14); c.bezierCurveTo(x0 + 12, -27, x0 + 24, -10, x0, 6); c.fill(); } c.lineWidth = 7; c.beginPath(); c.arc(0, 8, 12, 0.3, Math.PI - 0.3); c.stroke(); }
        else if (n === 8) { for (const d of [-1, 1]) line(7, [d * 20 - 10, -5], [d * 20, -1], [d * 20 + 10, -5]); c.beginPath(); c.ellipse(0, 16, 6, 5, 0, 0, TAU); c.fill(); c.font = `400 20px ${FONT}`; c.textAlign = 'center'; c.fillText('z', 28, -17); c.font = `400 14px ${FONT}`; c.fillText('z', 38, -25); }
        else if (n === 9) { for (const d of [-1, 1]) line(8, [d * 21 - 9, -4], [d * 21, -13], [d * 21 + 9, -4]); c.beginPath(); c.arc(0, 4, 14, 0, Math.PI); c.closePath(); c.fill(); [['#ffd23f', -34, -20], ['#ff6b9d', -6, -24], ['#6fdcff', 32, -19], ['#ff6b9d', -36, 14], ['#ffd23f', 36, 12], ['#6fdcff', -22, 22]].forEach(([q, a, b]) => { c.fillStyle = q; c.save(); c.translate(a, b); c.rotate(a); c.fillRect(-4, -3, 8, 6); c.restore(); }); }
        else if (n === 10) { for (const d of [-1, 1]) { line(7, [d * 21 - 8, -15], [d * 21 + 8, 1]); line(7, [d * 21 + 8, -15], [d * 21 - 8, 1]); } line(6, [-16, 17], [-8, 12], [0, 18], [8, 12], [16, 17]); }
        else if (n === 11) { c.beginPath(); c.moveTo(-26, -6); c.lineTo(-30, -27); c.lineTo(-14, -16); c.lineTo(0, -30); c.lineTo(14, -16); c.lineTo(30, -27); c.lineTo(26, -6); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 16, 5, 5, 0, TAU); c.fill(); } c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.arc(0, 11, 11, 0.3, Math.PI - 0.3); c.stroke(); }
        else { line(8, [-32, -19], [-13, -10]); line(8, [32, -19], [13, -10]); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 19, -1, 5, 0, TAU); c.fill(); } line(6, [-18, 19], [-12, 12], [-6, 19], [0, 12], [6, 19], [12, 12], [18, 19]); }
        c.restore();
    };
    const bubble = (c, n, x, y, s, k) => {         // k: 0 to 1, how far through it is
        const pop = k < 0.08 ? k / 0.08 * 1.15 : k < 0.14 ? 1.15 - (k - 0.08) * 2.5 : 1, w = s * pop, h = w * 0.86;
        c.save(); c.globalAlpha = clamp((1 - k) * 7, 0, 1); c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = Math.max(2, s * 0.055); c.lineJoin = 'round';
        c.beginPath(); c.moveTo(x - w * 0.12, y + h * 0.42); c.lineTo(x - w * 0.02, y + h * 0.72); c.lineTo(x + w * 0.16, y + h * 0.42); c.closePath(); c.stroke(); c.fill(); pill(c, x - w / 2, y - h / 2, w, h, w * 0.24); c.stroke(); c.fill();
        c.beginPath(); c.moveTo(x - w * 0.1, y + h * 0.4); c.lineTo(x - w * 0.02, y + h * 0.64); c.lineTo(x + w * 0.13, y + h * 0.4); c.closePath(); c.fill();
        screen(c, n, x, y, w * 0.82); c.restore();
    };

    // a small flame beside the name of a robot that is on fire
    const flame = (c, x, y, r) => {
        c.save(); c.translate(x, y); c.lineJoin = 'round';
        for (const [k, color] of [[1, '#ff6a2b'], [0.55, '#ffd84a']]) { const q = r * k; c.beginPath(); c.moveTo(0, -q * 1.25 + (r - q) * 0.9); c.bezierCurveTo(q * 0.25, -q * 0.5, q, -q * 0.1 + (r - q) * 0.6, q * 0.85, q * 0.45 + (r - q) * 0.7); c.bezierCurveTo(q * 0.7, q * 1.1 + (r - q) * 0.2, -q * 0.7, q * 1.1 + (r - q) * 0.2, -q * 0.85, q * 0.45 + (r - q) * 0.7); c.bezierCurveTo(-q, 0, -q * 0.45, -q * 0.15, 0, -q * 1.25 + (r - q) * 0.9); c.closePath(); if (k === 1) { c.strokeStyle = INK; c.lineWidth = r * 0.45; c.stroke(); } c.fillStyle = color; c.fill(); }
        c.restore();
    };
    const draw = (c, G, dt, { W, H, dpr, unit: u, t, spot, shown }, extra) => {
        const me = G.me;
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        // red round the edges when you're nearly out
        const danger = me.dead || G.over ? 0 : Math.max(me.hp < me.max * 0.33 ? 0.55 + 0.2 * Math.sin(t * 7) : 0, me.struck < 0.25 ? 0.7 * (1 - me.struck / 0.25) : 0);
        if (danger > 0) { const r = Math.hypot(W, H) / 2, g = c.createRadialGradient(W / 2, H / 2, r * 0.62, W / 2, H / 2, r); g.addColorStop(0, 'rgba(255,30,70,0)'); g.addColorStop(1, `rgba(255,30,70,${0.36 * danger})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }

        // where a hit came from: a red curve on that side of your robot
        if (G.pain && (G.pain.t += dt) < 0.6 && !me.dead) { const [x, y] = spot(me.x, me.y, 0.5), k = 1 - G.pain.t / 0.6; c.save(); c.globalAlpha = k; c.strokeStyle = '#ff3b56'; c.lineCap = 'round'; c.lineWidth = u * 0.16 * k + 2; c.translate(x, y); c.scale(1, 0.86); c.beginPath(); c.arc(0, 0, u * 1.55, G.pain.a - 0.42, G.pain.a + 0.42); c.stroke(); c.restore(); }

        // your own bar comes last, so nobody else's can cover it
        if (!(G.t === 0 && G.intro > 1.1)) for (const f of [...G.units, ...G.robots.filter(q => q !== me), me]) {
            const k = clamp(f.hp / f.max, 0, 1);
            let was = trail.get(f) ?? k; was = Math.max(k, was - dt * 0.7); trail.set(f, was);
            if (f.kind === 'mal') {                                         // only the big ones, and only once they're hurt
                if (f.dead || f.hp >= f.max || f.max < 90 || (f.type === 'trojan' && !f.awake)) continue; const [x, y] = spot(f.x, f.y, f.type === 'ransom' ? 1.9 : 1.55); battery(c, x, y, u * (f.type === 'ransom' ? 1.2 : 0.8), u * 0.13, k, was, THEM, 1); continue;
            }
            if (f.dead || f.kind === 'boss' || !shown(f)) continue;
            if (f.kind === 'server') {                                      // a big bar, with how much of it is left
                const [x, y] = spot(f.x, f.y, 3.55), w = u * 2.5, h = u * 0.3; if (x < -160 || x > W + 160 || y < -60 || y > H + 80) continue;
                battery(c, x, y, w, h, k, was, f.team === me.team ? US : THEM, 5); say(c, `${Math.ceil(k * 100)}%`, x, y + h * 0.54, u * 0.27, '#ffffff', 0.26); continue;
            }
            const mine = f === me, robot = f.kind === 'robot', color = mine ? MINE : f.team === me.team ? US : THEM, top = f.kind === 'bug' ? 0.95 : f.kind === 'sentry' ? 1.3 : 2.15 + Math.min(0.24, (f.chips || 0) * 0.035) + (f.boost === 'giant' ? 0.85 : 0);
            const [x, y] = spot(f.x, f.y, top), w = u * (robot ? 1.2 : 0.74), h = u * (robot ? 0.21 : 0.11);
            if (x < -80 || x > W + 80 || y < -40 || y > H + 60) continue;
            battery(c, x, y, w, h, k, was, color, robot ? Math.round(f.max / 25) : 1);
            if (!robot) continue;
            say(c, String(Math.max(1, Math.ceil(f.hp))), x, y + h * 0.55, u * 0.21, '#ffffff', 0.26);
            say(c, f.name, x, y - u * 0.2, u * 0.23, mine ? '#d8ffe3' : '#ffffff', 0.24);
            if (mine) for (let i = 0, n = f.clip || ArenaRules.AMMO; i < n; i++) { // your shots, as little lights
                const bw = (w - u * 0.05 * (n - 1)) / n, bx = x - w / 2 + i * (bw + u * 0.05), by = y + h + u * 0.09, q = i < f.ammo ? 1 : i === f.ammo ? f.load : 0;
                c.fillStyle = INK; pill(c, bx - 2, by - 2, bw + 4, u * 0.1 + 4, u * 0.06); c.fill(); c.fillStyle = '#39406b'; pill(c, bx, by, bw, u * 0.1, u * 0.04); c.fill();
                if (q > 0.06) { c.fillStyle = q === 1 ? '#ffb52e' : '#a87b2c'; pill(c, bx, by, bw * q, u * 0.1, u * 0.04); c.fill(); }
            }
            if (f.fire) flame(c, x - w / 2 - u * 0.24, y + h * 0.45, u * (0.29 + 0.025 * Math.sin(t * 13)));
            const tag = f.bits || f.chips;                                  // bits or chips it is carrying
            if (tag) { const bx = x + w / 2 + u * 0.3, by = y + h / 2; c.fillStyle = INK; c.beginPath(); c.arc(bx, by, u * 0.21, 0, TAU); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(bx, by, u * 0.17, 0, TAU); c.fill(); c.font = `400 ${u * 0.22}px ${FONT}`; c.fillStyle = '#4a3200'; c.fillText(String(tag), bx, by + 1); }
        }
        for (const f of G.robots) if (f.mood && !f.dead && shown(f)) {
            const k = (f.mood.t += dt) / 2.1; if (k >= 1) { f.mood = null; continue; }
            const [x, y] = spot(f.x, f.y, 2.2 + (f.boost === 'giant' ? 0.85 : 0)); bubble(c, f.mood.n, x + u * 0.2, y - u * 1.0, u * 1.15, k);
        }
        for (const q of G.floats) {
            const [color, size] = FLOATS[q.kind] || FLOATS.hit, k = q.t / 0.95, pop = q.t < 0.1 ? 0.6 + q.t * 7 : q.t < 0.2 ? 1.3 - (q.t - 0.1) * 3 : 1, [x, y] = spot(q.x, q.y, q.up);
            c.globalAlpha = clamp((1 - k) * 3, 0, 1); say(c, q.text, x, y - ease(k) * u * 0.8, u * size * pop, color, 0.24); c.globalAlpha = 1;
        }
        // the seconds until a power cell is there
        if (G.cell && G.cell.soon > 0) { const [x, y] = spot(G.cell.x, G.cell.y, 0.7); say(c, String(Math.ceil(G.cell.soon)), x, y, u * 0.75, '#ffffff', 0.2); }
        // malware you can't see yet: small red arrows round the edge
        if (G.storm && !G.over) { let n = 0; for (const q of G.units) { if (q.kind !== 'mal' || q.awake === false || n > 9) continue; const [x, y] = spot(q.x, q.y, 0.3); if (x > 0 && y > 0 && x < W && y < H) continue; n++; const a = Math.atan2(y - H / 2, x - W / 2), k = Math.min((W / 2 - 15) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 15) / Math.abs(Math.sin(a) || 1e-6)); c.save(); c.translate(W / 2 + Math.cos(a) * k, H / 2 + Math.sin(a) * k); c.rotate(a); c.fillStyle = THEM; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -9); c.lineTo(-6, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); } }
        // an arrow at the edge of the screen points to the ball, the giant bug or a power cell
        const goal = G.over || G.intro > 0 ? null : G.ball && G.restart <= 0 && G.ball.carrier !== me ? [G.ball, '#9dfcff'] : G.boss && !G.boss.dead ? [G.boss, '#7dff6a'] : G.cell ? [G.cell, '#ffe680'] : null;
        if (goal) {
            const [x, y] = spot(goal[0].x, goal[0].y, 0.4), pad = 46;
            if (x < 0 || y < 0 || x > W || y > H) {
                const a = Math.atan2(y - H / 2, x - W / 2), k = Math.min((W / 2 - pad) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - pad - 20) / Math.abs(Math.sin(a) || 1e-6));
                c.save(); c.translate(W / 2 + Math.cos(a) * k, H / 2 + Math.sin(a) * k); c.rotate(a); c.fillStyle = goal[1]; c.strokeStyle = INK; c.lineWidth = 5;
                c.beginPath(); c.moveTo(24, 0); c.lineTo(-12, -17); c.lineTo(-5, 0); c.lineTo(-12, 17); c.closePath(); c.stroke(); c.fill(); c.restore();
            }
        }
        if (extra) extra(c, W, H);
    };
    const reset = () => { trail = new WeakMap(); };

    return { draw, reset, say, pill, battery, shade, screen, FONT };
})();
