/**
 * ArenaWords.js - the flat layer on top of Byte Arena: health bars, names,
 * numbers that float up, the blackout, and the arrow that points to the ball.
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
    let trail = new WeakMap(), dark = 0;

    const draw = (c, G, dt, { W, H, dpr, unit: u, t, spot, shown }, extra) => {
        const me = G.me;
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        // it gets dark in a blackout, and red round the edges when you're nearly out
        dark += ((G.event && G.event.id === 'blackout' && !G.over ? 1 : 0) - dark) * Math.min(1, dt * 4);
        if (dark > 0.02 && !me.dead) { const [x, y] = spot(me.x, me.y, 0.6), g = c.createRadialGradient(x, y, u * 2.4, x, y, u * 5.2); g.addColorStop(0, 'rgba(8,6,30,0)'); g.addColorStop(1, `rgba(8,6,30,${0.93 * dark})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
        const danger = me.dead || G.over ? 0 : Math.max(me.hp < me.max * 0.33 ? 0.55 + 0.2 * Math.sin(t * 7) : 0, me.struck < 0.25 ? 0.7 * (1 - me.struck / 0.25) : 0);
        if (danger > 0) { const r = Math.hypot(W, H) / 2, g = c.createRadialGradient(W / 2, H / 2, r * 0.62, W / 2, H / 2, r); g.addColorStop(0, 'rgba(255,30,70,0)'); g.addColorStop(1, `rgba(255,30,70,${0.36 * danger})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }

        // your own bar comes last, so nobody else's can cover it
        if (!(G.t === 0 && G.intro > 1.1)) for (const f of [...G.units, ...G.robots.filter(q => q !== me), me]) {
            const k = clamp(f.hp / f.max, 0, 1);
            let was = trail.get(f) ?? k; was = Math.max(k, was - dt * 0.7); trail.set(f, was);
            if (f.dead || f.kind === 'boss' || !shown(f)) continue;
            const mine = f === me, robot = f.kind === 'robot', color = mine ? MINE : f.team === me.team ? US : THEM, top = f.kind === 'bug' ? 0.95 : f.kind === 'sentry' ? 1.3 : 2.15 + Math.min(0.24, (f.chips || 0) * 0.035);
            const [x, y] = spot(f.x, f.y, top), w = u * (robot ? 1.2 : 0.74), h = u * (robot ? 0.21 : 0.11);
            if (x < -80 || x > W + 80 || y < -40 || y > H + 60) continue;
            battery(c, x, y, w, h, k, was, color, robot ? Math.round(f.max / 25) : 1);
            if (!robot) continue;
            say(c, String(Math.max(1, Math.ceil(f.hp))), x, y + h * 0.55, u * 0.21, '#ffffff', 0.26);
            say(c, f.name, x, y - u * 0.2, u * 0.23, mine ? '#d8ffe3' : '#ffffff', 0.24);
            if (mine) for (let i = 0; i < ArenaRules.AMMO; i++) {           // your shots, as three little lights
                const bw = (w - u * 0.1) / 3, bx = x - w / 2 + i * (bw + u * 0.05), by = y + h + u * 0.09, q = i < f.ammo ? 1 : i === f.ammo ? f.load : 0;
                c.fillStyle = INK; pill(c, bx - 2, by - 2, bw + 4, u * 0.1 + 4, u * 0.06); c.fill(); c.fillStyle = '#39406b'; pill(c, bx, by, bw, u * 0.1, u * 0.04); c.fill();
                if (q > 0.06) { c.fillStyle = q === 1 ? '#ffb52e' : '#a87b2c'; pill(c, bx, by, bw * q, u * 0.1, u * 0.04); c.fill(); }
            }
            const tag = f.bits || f.chips;                                  // bits or chips it is carrying
            if (tag) { const bx = x + w / 2 + u * 0.3, by = y + h / 2; c.fillStyle = INK; c.beginPath(); c.arc(bx, by, u * 0.21, 0, TAU); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(bx, by, u * 0.17, 0, TAU); c.fill(); c.font = `400 ${u * 0.22}px ${FONT}`; c.fillStyle = '#4a3200'; c.fillText(String(tag), bx, by + 1); }
        }
        for (const q of G.floats) {
            const [color, size] = FLOATS[q.kind] || FLOATS.hit, k = q.t / 0.95, pop = q.t < 0.1 ? 0.6 + q.t * 7 : q.t < 0.2 ? 1.3 - (q.t - 0.1) * 3 : 1, [x, y] = spot(q.x, q.y, q.up);
            c.globalAlpha = clamp((1 - k) * 3, 0, 1); say(c, q.text, x, y - ease(k) * u * 0.8, u * size * pop, color, 0.24); c.globalAlpha = 1;
        }
        // an arrow at the edge of the screen points to the ball or the giant bug
        const goal = G.over || G.intro > 0 ? null : G.ball && G.restart <= 0 && G.ball.carrier !== me ? [G.ball, '#9dfcff'] : G.boss && !G.boss.dead ? [G.boss, '#7dff6a'] : null;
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
    const reset = () => { trail = new WeakMap(); dark = 0; };

    return { draw, reset, say, pill, battery, shade, FONT };
})();
