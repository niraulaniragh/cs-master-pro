/**
 * PacketRunner.js - Arcade lane runner
 *
 * You are a data packet racing down a four-lane highway. Answer gates labelled
 * A-D rush towards you: be in the lane of the right answer when a gate arrives.
 * Firewalls cost a life, data bits give bonus points, and every right answer
 * makes the highway faster.
 *
 * World units: lanes sit at x = -1.5, -0.5, 0.5, 1.5 and z is the distance ahead.
 * Built on ArcadeKit (window, questions, scoring, XP).
 */
const PacketRunner = (() => {
    const FAR = 40;            // how far ahead things appear
    const CAM = 3.2;           // camera distance behind the player plane
    const PLAYER_Z = 1.2;      // where the player sits
    const LANE_COUNT = 4;
    const laneX = (i) => i - 1.5;

    const scale = (z) => CAM / (Math.max(-CAM * 0.9, z) + CAM);

    // Screen geometry for the current canvas size
    const view = (g) => {
        const horizon = g.h * 0.34;
        const ground = g.h * 0.97;
        const unit = Math.min(g.w * 0.235, g.h * 0.42);
        return { cx: g.w / 2, horizon, ground, unit };
    };
    const project = (v, x, z, y = 0) => {
        const s = scale(z);
        return { x: v.cx + x * s * v.unit, y: v.horizon + (v.ground - v.horizon) * s - y * s * v.unit, s };
    };

    const currentLane = (d) => Math.max(0, Math.min(LANE_COUNT - 1, Math.round(d.px + 1.5)));

    const makeScenery = (g) => {
        const d = g.data;
        d.stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.9, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6 }));
        d.towers = [];
        let x = -0.05;
        while (x < 1.05) {
            const w = 0.025 + Math.random() * 0.05;
            d.towers.push({ x, w, h: 0.25 + Math.random() * 0.75, lights: Array.from({ length: 6 }, () => Math.random() < 0.45), hue: Math.random() < 0.5 ? '#22d3ee' : '#a78bfa' });
            x += w + Math.random() * 0.012;
        }
    };

    const def = {
        key: 'packet-runner',
        id: 'packet-runner-modal',
        title: 'Packet Runner',
        icon: '🚀',
        color: '#22d3ee',
        tagline: 'Race down the data highway and fly through the right answer.',
        howTo: [
            'Read the question, then <b>switch into the lane</b> of the right answer before the gate reaches you.',
            'Dodge the red <b>firewalls</b>. Grab the gold <b>data bits</b> for bonus points.',
            'Every right answer makes you faster. You have <b>3 lives</b>.'
        ],
        keys: '← → or A / D to switch lanes · 1-4 jumps to a lane · P to pause',
        touch: 'Swipe, or tap the left or right side',
        pad: [
            { act: 'left', icon: '◀', label: 'Move left' },
            { act: 'right', icon: '▶', label: 'Move right' }
        ],
        padLayout: 'split',

        setup(g) {
            g.data = {
                lane: 1, px: laneX(1), tilt: 0,
                v: 8.5, distance: 0, distAcc: 0,
                objects: [],
                nextGateIn: 18,      // distance until the next gate appears on the horizon
                nextRowIn: 14,
                gateOut: false,      // a gate for the current question is on the road
                streaks: []
            };
            makeScenery(g);
        },

        resize(g) {
            if (g.data && g.data.stars) makeScenery(g);
        },

        onQuestion(g, q) {
            if (q) g.data.gateOut = false;
        },

        input(g, act, down) {
            if (!down) return;
            const d = g.data;
            if (act === 'left') d.lane = Math.max(0, d.lane - 1);
            else if (act === 'right') d.lane = Math.min(LANE_COUNT - 1, d.lane + 1);
            else if (act.startsWith('pick')) d.lane = Number(act.slice(4));
            else return;
            d.tilt = 0;
        },

        tap(g, x) {
            def.input(g, x < g.w / 2 ? 'left' : 'right', true);
        },

        idle(g, dt) {
            if (g.data.distance !== undefined) g.data.distance += 5 * dt;
        },

        update(g, dt) {
            const d = g.data;
            const target = Math.min(15, 8.5 + g.correct * 0.45);
            d.v += (target - d.v) * (1 - Math.exp(-dt * 1.5));
            const step = d.v * dt;
            d.distance += step;
            d.distAcc += step;
            if (d.distAcc >= 5) {
                d.distAcc -= 5;
                g.addScore(5);
            }

            // Player glides towards the chosen lane
            const tx = laneX(d.lane);
            const before = d.px;
            d.px += (tx - d.px) * (1 - Math.exp(-dt * 14));
            d.tilt = (d.px - before) / Math.max(dt, 0.001) * 0.05;

            // Spawn the gate for the current question
            d.nextGateIn -= step;
            // Always leave a couple of seconds to read the question before its gate appears
            const minRead = Math.max(1.6, 3 - g.correct * 0.08);
            if (g.q && !g.q.done && !d.gateOut && d.nextGateIn <= 0 && g.time - g.q.at >= minRead && !g.ending) {
                d.objects.push({ type: 'gate', z: FAR, q: g.q });
                d.gateOut = true;
            }

            // Spawn bits and firewalls, keeping clear of gates
            d.nextRowIn -= step;
            if (d.nextRowIn <= 0) {
                d.nextRowIn = 7 + Math.random() * 5;
                const gateNear = d.objects.some(o => o.type === 'gate' && Math.abs(o.z - FAR) < 11) || (d.nextGateIn < 11 && g.q && !d.gateOut);
                if (!gateNear) {
                    if (Math.random() < 0.42 && d.distance > 30) {
                        const lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
                        const count = g.correct >= 4 && Math.random() < 0.35 ? 2 : 1;
                        lanes.slice(0, count).forEach(l => d.objects.push({ type: 'wall', lane: l, z: FAR }));
                    } else {
                        const l = Math.floor(Math.random() * LANE_COUNT);
                        for (let k = 0; k < 3; k++) d.objects.push({ type: 'bit', lane: l, z: FAR + k * 1.8 });
                    }
                }
            }

            // Move everything towards the player and resolve what reaches them
            const v = view(g);
            const pl = project(v, d.px, PLAYER_Z);
            for (const o of d.objects) {
                const prevZ = o.z;
                o.z -= step;
                if (o.hit) { o.fade = (o.fade || 0) + dt * 3; continue; }
                if (prevZ >= PLAYER_Z && o.z < PLAYER_Z) {
                    const lane = currentLane(d);
                    if (o.type === 'gate') {
                        o.hit = true;
                        o.lane = lane;
                        const ok = g.answer(lane, pl.x, pl.y - 40);
                        o.ok = ok;
                        g.fx.burst(pl.x, pl.y - 20, ok ? g.colors[lane] : '#ef4444', ok ? 40 : 26, ok ? 320 : 220);
                        d.nextGateIn = 20;
                    } else if (o.type === 'bit' && o.lane === lane) {
                        o.hit = true;
                        o.fade = 1;
                        g.addScore(10, pl.x, pl.y - 30, '#fde68a');
                        g.fx.burst(pl.x, pl.y - 10, '#fde68a', 8, 120);
                    } else if (o.type === 'wall' && o.lane === lane) {
                        o.hit = true;
                        if (g.hurt(pl.x, pl.y - 40, 'Firewall!')) g.fx.burst(pl.x, pl.y - 10, '#f97316', 26, 260);
                    }
                }
            }
            d.objects = d.objects.filter(o => o.z > -1.5 && (o.fade || 0) < 1);

            // Speed streaks at the edges
            if (Math.random() < dt * (d.v - 6) * 0.9) d.streaks.push({ x: (Math.random() < 0.5 ? -1 : 1) * (2.3 + Math.random() * 3), z: FAR * 0.7 });
            for (const s of d.streaks) s.z -= step * 1.6;
            d.streaks = d.streaks.filter(s => s.z > 0);
        },

        draw(g, ctx) {
            const d = g.data;
            if (!d || !d.stars) return;
            const v = view(g);
            const W = g.w;
            const H = g.h;
            const t = g.t;

            // Sky
            const sky = ctx.createLinearGradient(0, 0, 0, v.horizon);
            sky.addColorStop(0, '#050816');
            sky.addColorStop(1, '#1a1340');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, W, v.horizon + 1);
            for (const s of d.stars) {
                ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + s.p);
                ctx.fillStyle = '#c7d2fe';
                ctx.fillRect(s.x * W, s.y * v.horizon, s.r, s.r);
            }
            ctx.globalAlpha = 1;
            const glow = ctx.createRadialGradient(v.cx, v.horizon, 0, v.cx, v.horizon, W * 0.55);
            glow.addColorStop(0, 'rgba(124, 58, 237, 0.55)');
            glow.addColorStop(0.5, 'rgba(34, 211, 238, 0.12)');
            glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, W, v.horizon + 2);

            // Server-tower skyline
            const drift = -d.px * 8;
            const maxH = v.horizon * 0.5;
            for (const tw of d.towers) {
                const x = tw.x * W + drift;
                const w = tw.w * W;
                const h = tw.h * maxH;
                ctx.fillStyle = '#0b1029';
                ctx.fillRect(x, v.horizon - h, w, h);
                ctx.fillStyle = tw.hue;
                tw.lights.forEach((on, i) => {
                    if (!on) return;
                    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.5 + i + tw.x * 20);
                    ctx.fillRect(x + w * 0.3, v.horizon - h + 6 + i * (h / 7), Math.max(1.5, w * 0.4), 1.5);
                });
                ctx.globalAlpha = 1;
            }

            // Ground
            const groundGrad = ctx.createLinearGradient(0, v.horizon, 0, H);
            groundGrad.addColorStop(0, '#0d0f2b');
            groundGrad.addColorStop(1, '#04060d');
            ctx.fillStyle = groundGrad;
            ctx.fillRect(0, v.horizon, W, H - v.horizon);

            // Floor grid beside the road
            ctx.lineWidth = 1;
            const gridOff = d.distance % 4;
            for (let k = 0; k < 11; k++) {
                const z = k * 4 - gridOff;
                if (z < 0) continue;
                const p = project(v, 0, z);
                ctx.strokeStyle = `rgba(129, 140, 248, ${0.28 * p.s})`;
                ctx.beginPath();
                ctx.moveTo(0, p.y);
                ctx.lineTo(W, p.y);
                ctx.stroke();
            }
            for (const x of [-12, -8, -5.5, -3.8, -2.7, 2.7, 3.8, 5.5, 8, 12]) {
                const a = project(v, x, FAR);
                const b = project(v, x, 0);
                ctx.strokeStyle = 'rgba(129, 140, 248, 0.16)';
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }

            // Road surface, with each lane faintly tinted in its answer colour
            const corners = (x0, x1) => [project(v, x0, FAR), project(v, x1, FAR), project(v, x1, -0.6), project(v, x0, -0.6)];
            const quad = (pts) => {
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y);
                for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
                ctx.closePath();
            };
            quad(corners(-2, 2));
            const roadGrad = ctx.createLinearGradient(0, v.horizon, 0, H);
            roadGrad.addColorStop(0, '#151a3d');
            roadGrad.addColorStop(1, '#0b0f26');
            ctx.fillStyle = roadGrad;
            ctx.fill();
            const asking = g.q && !g.q.done;
            for (let i = 0; i < LANE_COUNT; i++) {
                quad(corners(laneX(i) - 0.5, laneX(i) + 0.5));
                ctx.fillStyle = g.colors[i];
                ctx.globalAlpha = asking ? 0.07 + 0.03 * Math.sin(t * 3 + i) : 0.03;
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // Lane dashes
            const dashOff = d.distance % 3;
            for (const x of [-1, 0, 1]) {
                for (let k = 0; k < 14; k++) {
                    const z0 = k * 3 - dashOff;
                    const z1 = z0 + 1.3;
                    if (z1 < 0) continue;
                    const a = project(v, x, Math.max(z0, -0.5));
                    const b = project(v, x, z1);
                    ctx.strokeStyle = `rgba(199, 210, 254, ${0.15 + 0.4 * a.s})`;
                    ctx.lineWidth = Math.max(1, 3 * a.s);
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
            // Neon road edges
            ctx.save();
            g.draw.glow(ctx, '#22d3ee', 14);
            ctx.lineWidth = 3;
            for (const x of [-2, 2]) {
                const a = project(v, x, FAR);
                const b = project(v, x, -0.6);
                ctx.strokeStyle = x < 0 ? '#22d3ee' : '#a78bfa';
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
            ctx.restore();

            // Lane letters painted on the road while a question is open
            if (asking) {
                for (let i = 0; i < LANE_COUNT; i++) {
                    const p = project(v, laneX(i), 4.2);
                    ctx.globalAlpha = 0.5;
                    g.draw.letter(ctx, g.letters[i], p.x, p.y, Math.max(13, 30 * p.s * (v.unit / 150)), g.colors[i]);
                }
                ctx.globalAlpha = 1;
            }

            // Speed streaks
            ctx.strokeStyle = 'rgba(165, 180, 252, 0.35)';
            ctx.lineWidth = 1.5;
            for (const s of d.streaks) {
                const a = project(v, s.x, s.z);
                const b = project(v, s.x, s.z + 2.5);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }

            // Objects, far to near, with the player slotted in at its depth
            const objs = d.objects.slice().sort((a, b) => b.z - a.z);
            let playerDrawn = false;
            for (const o of objs) {
                if (!playerDrawn && o.z < PLAYER_Z) {
                    drawPlayer(g, ctx, v);
                    playerDrawn = true;
                }
                drawObject(g, ctx, v, o);
            }
            if (!playerDrawn) drawPlayer(g, ctx, v);

            // Distance to the next gate
            if (asking) {
                const gate = d.objects.find(o => o.type === 'gate' && !o.hit);
                const left = gate ? gate.z - PLAYER_Z : FAR - PLAYER_Z + Math.max(0, d.nextGateIn);
                const total = FAR - PLAYER_Z + 20;
                const k = Math.max(0, Math.min(1, 1 - left / total));
                const bw = Math.min(260, W * 0.5);
                const bx = (W - bw) / 2;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
                g.draw.roundRect(ctx, bx, 10, bw, 6, 3);
                ctx.fill();
                const bar = ctx.createLinearGradient(bx, 0, bx + bw, 0);
                bar.addColorStop(0, '#22d3ee');
                bar.addColorStop(1, k > 0.8 ? '#f472b6' : '#a78bfa');
                ctx.fillStyle = bar;
                g.draw.roundRect(ctx, bx, 10, bw * k, 6, 3);
                ctx.fill();
                ctx.font = `700 11px ${g.font}`;
                ctx.textAlign = 'center';
                ctx.fillStyle = 'rgba(226, 232, 255, 0.75)';
                ctx.fillText(gate ? 'GATE INCOMING' : 'NEXT GATE', W / 2, 30);
            }
        }
    };

    function drawPlayer(g, ctx, v) {
        const d = g.data;
        const p = project(v, d.px, PLAYER_Z);
        const S = 0.36 * p.s * v.unit;
        const blink = g.invuln > 0 && g.state === 'playing' ? (Math.sin(g.t * 32) > 0 ? 0.3 : 1) : 1;
        ctx.save();
        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + S * 0.15, S * 0.9, S * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(p.x, p.y - S * 0.55);
        ctx.rotate(Math.max(-0.35, Math.min(0.35, d.tilt)));
        ctx.globalAlpha = blink;
        // Engine glow
        const flame = S * (0.55 + 0.15 * Math.sin(g.t * 40));
        const eg = ctx.createRadialGradient(0, S * 0.55, 0, 0, S * 0.55, flame * 1.6);
        eg.addColorStop(0, 'rgba(165, 243, 252, 0.95)');
        eg.addColorStop(0.4, 'rgba(34, 211, 238, 0.5)');
        eg.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(0, S * 0.55, flame * 1.6, 0, Math.PI * 2);
        ctx.fill();
        // Body: a sleek arrow pointing down the road
        ctx.beginPath();
        ctx.moveTo(0, -S * 0.95);
        ctx.lineTo(S * 0.78, S * 0.2);
        ctx.lineTo(S * 0.42, S * 0.5);
        ctx.lineTo(-S * 0.42, S * 0.5);
        ctx.lineTo(-S * 0.78, S * 0.2);
        ctx.closePath();
        const body = ctx.createLinearGradient(0, -S, 0, S * 0.5);
        body.addColorStop(0, '#e0f2fe');
        body.addColorStop(0.35, '#22d3ee');
        body.addColorStop(1, '#6366f1');
        ctx.fillStyle = body;
        g.draw.glow(ctx, '#22d3ee', 18);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Core
        ctx.fillStyle = '#0b1029';
        g.draw.roundRect(ctx, -S * 0.2, -S * 0.15, S * 0.4, S * 0.36, S * 0.08);
        ctx.fill();
        ctx.fillStyle = Math.sin(g.t * 8) > 0 ? '#a5f3fc' : '#c4b5fd';
        ctx.fillRect(-S * 0.1, -S * 0.05, S * 0.2, S * 0.16);
        ctx.restore();
    }

    function drawObject(g, ctx, v, o) {
        const alpha = 1 - Math.min(1, o.fade || 0);
        if (alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        if (o.type === 'gate') {
            const d = g.data;
            const near = currentLane(d);
            for (let i = 0; i < LANE_COUNT; i++) {
                const a = project(v, laneX(i) - 0.43, o.z);
                const b = project(v, laneX(i) + 0.43, o.z);
                const hgt = 1.25 * a.s * v.unit;
                const x = a.x;
                const w = b.x - a.x;
                const y = a.y - hgt;
                const color = g.colors[i];
                const picked = o.hit && i === o.lane;
                const isRight = o.q && i === o.q.answer;
                let fill = color;
                if (o.hit) fill = isRight ? '#10b981' : (picked ? '#ef4444' : color);
                ctx.fillStyle = fill;
                ctx.globalAlpha = alpha * (o.hit ? (isRight || picked ? 0.45 : 0.08) : 0.17);
                g.draw.roundRect(ctx, x, y, w, hgt, Math.max(2, w * 0.12));
                ctx.fill();
                ctx.globalAlpha = alpha;
                ctx.lineWidth = Math.max(1.5, 5 * a.s);
                ctx.strokeStyle = fill;
                g.draw.glow(ctx, fill, i === near && !o.hit ? 24 : 10);
                ctx.stroke();
                ctx.shadowBlur = 0;
                if (i === near && !o.hit) {
                    ctx.globalAlpha = alpha * 0.25;
                    ctx.fillStyle = '#fff';
                    g.draw.roundRect(ctx, x, y, w, hgt, Math.max(2, w * 0.12));
                    ctx.fill();
                    ctx.globalAlpha = alpha;
                }
                g.draw.letter(ctx, g.letters[i], x + w / 2, y + hgt / 2, w * 0.55, '#fff');
            }
            // Sign across the top
            const l = project(v, -2.05, o.z);
            const r = project(v, 2.05, o.z);
            const top = l.y - 1.25 * l.s * v.unit;
            const sh = 0.24 * l.s * v.unit;
            ctx.fillStyle = 'rgba(11, 16, 41, 0.9)';
            g.draw.roundRect(ctx, l.x, top - sh - 4 * l.s, r.x - l.x, sh, sh * 0.3);
            ctx.fill();
            ctx.strokeStyle = 'rgba(165, 180, 252, 0.6)';
            ctx.lineWidth = 1;
            ctx.stroke();
            if (l.s > 0.18) {
                ctx.font = `800 ${Math.max(8, sh * 0.6)}px ${g.font}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#e0e7ff';
                ctx.fillText('ANSWER GATE', v.cx + (l.x + r.x - 2 * v.cx) / 2, top - sh / 2 - 4 * l.s);
            }
        } else if (o.type === 'bit') {
            const p = project(v, laneX(o.lane), o.z, 0.35 + 0.08 * Math.sin(g.t * 5 + o.z));
            const r = 0.13 * p.s * v.unit;
            ctx.translate(p.x, p.y);
            ctx.rotate(g.t * 3 + o.z);
            g.draw.glow(ctx, '#fde68a', 14);
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.lineTo(r, 0);
            ctx.lineTo(0, r);
            ctx.lineTo(-r, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(-r * 0.25, -r * 0.25, r * 0.5, r * 0.5);
        } else if (o.type === 'wall') {
            const a = project(v, laneX(o.lane) - 0.42, o.z);
            const b = project(v, laneX(o.lane) + 0.42, o.z);
            const hgt = 0.62 * a.s * v.unit;
            const x = a.x;
            const w = b.x - a.x;
            const y = a.y - hgt;
            const grad = ctx.createLinearGradient(0, y, 0, y + hgt);
            grad.addColorStop(0, '#fb923c');
            grad.addColorStop(1, '#b91c1c');
            ctx.fillStyle = grad;
            g.draw.glow(ctx, '#f97316', 18);
            g.draw.roundRect(ctx, x, y, w, hgt, Math.max(1, w * 0.06));
            ctx.fill();
            ctx.shadowBlur = 0;
            // Bricks
            ctx.strokeStyle = 'rgba(69, 10, 10, 0.55)';
            ctx.lineWidth = Math.max(1, 2 * a.s);
            for (let row = 1; row < 3; row++) {
                const yy = y + (hgt / 3) * row;
                ctx.beginPath();
                ctx.moveTo(x, yy);
                ctx.lineTo(x + w, yy);
                ctx.stroke();
            }
            for (let row = 0; row < 3; row++) {
                const off = row % 2 ? w / 4 : 0;
                for (let c = off; c < w; c += w / 2) {
                    if (c <= 0) continue;
                    ctx.beginPath();
                    ctx.moveTo(x + c, y + (hgt / 3) * row);
                    ctx.lineTo(x + c, y + (hgt / 3) * (row + 1));
                    ctx.stroke();
                }
            }
            if (a.s > 0.3) g.draw.letter(ctx, '⚠', x + w / 2, y - hgt * 0.35, hgt * 0.45, '#fed7aa');
        }
        ctx.restore();
    }

    return ArcadeKit.create(def);
})();
