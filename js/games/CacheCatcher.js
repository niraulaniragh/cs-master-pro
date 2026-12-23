/**
 * CacheCatcher.js - catch the falling answer
 *
 * The four answers, A to D, fall from the cloud. Slide the cache along the
 * bottom and catch the right one before it hits the ground. Catching a wrong
 * answer or a virus costs a life; gold bits are bonus points.
 *
 * Built on ArcadeKit (window, questions, scoring, XP).
 */
const CacheCatcher = (() => {
    const readTime = (q) => {
        const text = q.question.length + q.options.reduce((n, o) => n + o.length, 0);
        return Math.max(4.5, Math.min(9.5, 3 + text / 30));
    };

    const def = {
        key: 'cache-catcher',
        id: 'cache-catcher-modal',
        title: 'Cache Catcher',
        icon: '🧺',
        color: '#a3e635',
        tagline: 'Answers rain down from the cloud. Catch the right one, dodge the viruses.',
        howTo: [
            'Slide the cache with <b>← →</b>, or drag on the game. Catch the falling answer that is right.',
            'Catching a wrong answer, or a red <b>virus</b>, costs a life. Let the right answer land and it counts as a miss.',
            'Gold bits are bonus points. The rain gets faster as you score.'
        ],
        keys: '← → to move · P to pause',
        touch: 'Drag on the game to move',
        swipe: false,
        showWhy: true,
        nextDelay: 0.5,
        wrongDelay: 1.4,
        pad: [
            { act: 'left', icon: '◀', label: 'Left' },
            { act: 'right', icon: '▶', label: 'Right' }
        ],

        setup(g) {
            g.data = { keys: { left: false, right: false }, x: g.w / 2, drops: [], hazards: [], hazardT: 3, splashes: [], clouds: [] };
            for (let i = 0; i < 5; i++) g.data.clouds.push({ x: Math.random(), y: Math.random() * 0.12, s: 0.6 + Math.random() * 0.7 });
        },

        onQuestion(g, q) {
            const d = g.data;
            d.drops = [];
            if (!q) return;
            // Four lanes across the screen, in a random order, starting at different heights
            const lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
            const fall = readTime(q) * Math.max(0.6, 1 - g.correct * 0.015);
            const speed = (g.h * 0.9) / fall;
            lanes.forEach((lane, i) => {
                d.drops.push({ i, x: (lane + 0.5) * g.w / 4, y: -30 - Math.random() * g.h * 0.12, vy: speed * (0.92 + Math.random() * 0.16), wob: Math.random() * 6 });
            });
        },

        input(g, act, down) {
            if (act === 'left' || act === 'right') g.data.keys[act] = down;
        },
        pointer(g, kind, x) {
            const d = g.data;
            if (kind === 'down' || kind === 'move') d.target = x;
            if (kind === 'up') d.target = null;
        },

        idle(g, dt) {
            const d = g.data;
            if (!d.keys) return;
            d.x = g.w / 2 + Math.sin(g.t * 0.8) * g.w * 0.3;
            drift(g, dt);
        },

        update(g, dt) {
            const d = g.data;
            const w = catcherW(g);
            const v = g.w * 1.25;
            if (d.target != null) d.x += Math.max(-v * dt, Math.min(v * dt, d.target - d.x));
            if (d.keys.left) d.x -= v * dt;
            if (d.keys.right) d.x += v * dt;
            d.x = Math.max(w / 2, Math.min(g.w - w / 2, d.x));
            drift(g, dt);
            const top = g.h - 44;

            // Answers
            for (const p of d.drops) {
                p.y += p.vy * dt;
                if (p.done) continue;
                if (p.y > top - 10 && p.y < top + 22 && Math.abs(p.x - d.x) < w / 2 + 14 && g.q && !g.q.done) {
                    const ok = g.answer(p.i, p.x, top - 30);
                    d.drops.forEach(o => { o.done = true; o.answer = g.q.answer; o.picked = o === p; o.at = g.t; });
                    g.fx.burst(p.x, top, ok ? g.colors[p.i] : '#ef4444', ok ? 30 : 18, ok ? 240 : 180);
                    break;
                }
            }
            // The right answer hit the ground without being caught
            const right = g.q && !g.q.done ? d.drops.find(p => p.i === g.q.answer) : null;
            if (right && right.y > g.h + 10) {
                const q = g.q;
                g.answer(-1, right.x, g.h - 60);
                d.drops.forEach(o => { o.done = true; o.answer = q.answer; o.at = g.t; });
            }
            d.drops = d.drops.filter(p => !(p.done && g.t - p.at > 1) && p.y < g.h + 60);

            // Viruses and gold bits
            d.hazardT -= dt;
            if (d.hazardT <= 0) {
                d.hazardT = Math.max(1.4, 3.6 - g.correct * 0.08) * (0.7 + Math.random() * 0.6);
                const gold = Math.random() < 0.4;
                d.hazards.push({ gold, x: 20 + Math.random() * (g.w - 40), y: -20, vy: g.h * (gold ? 0.22 : 0.3) * (1 + g.correct * 0.02), spin: Math.random() * 6 });
            }
            for (const h of d.hazards) {
                h.y += h.vy * dt;
                h.spin += dt * 3;
                if (!h.hit && h.y > top - 8 && h.y < top + 20 && Math.abs(h.x - d.x) < w / 2 + 10) {
                    h.hit = true;
                    if (h.gold) {
                        g.addScore(25, h.x, top - 26, '#fde68a');
                        g.fx.burst(h.x, top, '#fde68a', 12, 140);
                    } else if (g.hurt(h.x, top - 26, 'Virus!')) {
                        g.fx.burst(h.x, top, '#ef4444', 20, 200);
                    }
                }
            }
            d.hazards = d.hazards.filter(h => !h.hit && h.y < g.h + 30);
        },

        draw(g, ctx) {
            const d = g.data;
            if (!d || !d.keys) return;
            const t = g.t;
            const bg = ctx.createLinearGradient(0, 0, 0, g.h);
            bg.addColorStop(0, '#0b1a12');
            bg.addColorStop(1, '#060a12');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, g.w, g.h);
            // Lane guides
            ctx.strokeStyle = 'rgba(163, 230, 53, 0.05)';
            for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(k * g.w / 4, 0); ctx.lineTo(k * g.w / 4, g.h); ctx.stroke(); }
            // Clouds
            for (const c of d.clouds) {
                ctx.fillStyle = 'rgba(148, 163, 184, 0.10)';
                const cx = c.x * g.w, cy = 14 + c.y * g.h, s = 26 * c.s;
                ctx.beginPath();
                ctx.arc(cx, cy, s, 0, Math.PI * 2);
                ctx.arc(cx + s, cy + 4, s * 0.8, 0, Math.PI * 2);
                ctx.arc(cx - s, cy + 6, s * 0.7, 0, Math.PI * 2);
                ctx.fill();
            }
            // Ground
            ctx.fillStyle = 'rgba(163, 230, 53, 0.08)';
            ctx.fillRect(0, g.h - 14, g.w, 14);

            // Hazards
            for (const h of d.hazards) {
                ctx.save();
                ctx.translate(h.x, h.y);
                ctx.rotate(h.spin);
                if (h.gold) {
                    g.draw.glow(ctx, '#fde68a', 12);
                    ctx.fillStyle = '#fbbf24';
                    ctx.fillRect(-7, -7, 14, 14);
                } else {
                    g.draw.glow(ctx, '#ef4444', 14);
                    ctx.fillStyle = '#dc2626';
                    ctx.beginPath();
                    ctx.arc(0, 0, 10, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#fca5a5';
                    ctx.lineWidth = 2;
                    for (let k = 0; k < 6; k++) {
                        const a = k * Math.PI / 3;
                        ctx.beginPath();
                        ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
                        ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15);
                        ctx.stroke();
                    }
                }
                ctx.restore();
            }

            // Answer drops
            const R = Math.max(17, Math.min(26, g.h / 18));
            for (const p of d.drops) {
                let color = g.colors[p.i];
                let label = g.letters[p.i];
                let alpha = 1;
                if (p.done) {
                    const ok = p.i === p.answer;
                    color = ok ? '#10b981' : (p.picked ? '#ef4444' : 'rgba(100,116,139,0.8)');
                    if (ok) label = '✓';
                    alpha = Math.max(0, 1 - (t - p.at));
                }
                const x = p.x + Math.sin(t * 2 + p.wob) * 4;
                ctx.save();
                ctx.globalAlpha = alpha;
                g.draw.glow(ctx, color, 16);
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(x, p.y - R * 1.5);
                ctx.quadraticCurveTo(x + R, p.y - R * 0.3, x + R, p.y + R * 0.1);
                ctx.arc(x, p.y + R * 0.1, R, 0, Math.PI);
                ctx.quadraticCurveTo(x - R, p.y - R * 0.3, x, p.y - R * 1.5);
                ctx.fill();
                ctx.shadowBlur = 0;
                g.draw.letter(ctx, label, x, p.y + R * 0.1, R * 1.05, '#0b1020');
                ctx.restore();
            }

            // The cache (catcher)
            const w = catcherW(g);
            const top = g.h - 44;
            const blink = g.invuln > 0 && g.state === 'playing' ? (Math.sin(t * 30) > 0 ? 0.4 : 1) : 1;
            ctx.save();
            ctx.globalAlpha = blink;
            g.draw.glow(ctx, '#a3e635', 16);
            ctx.fillStyle = '#365314';
            ctx.strokeStyle = '#bef264';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(d.x - w / 2, top);
            ctx.lineTo(d.x - w / 2 + 10, top + 26);
            ctx.lineTo(d.x + w / 2 - 10, top + 26);
            ctx.lineTo(d.x + w / 2, top);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#d9f99d';
            ctx.font = `800 11px ${g.font}`;
            ctx.textAlign = 'center';
            ctx.fillText('CACHE', d.x, top + 17);
            ctx.restore();
        }
    };

    function catcherW(g) { return Math.max(80, Math.min(140, g.w * 0.15)); }
    function drift(g, dt) {
        for (const c of g.data.clouds) {
            c.x += dt * 0.01 * c.s;
            if (c.x > 1.1) c.x = -0.1;
        }
    }

    return ArcadeKit.create(def);
})();
