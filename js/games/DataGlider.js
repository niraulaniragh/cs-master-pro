/**
 * DataGlider.js - one-button flyer
 *
 * Tap (or press Space / Up) to give the glider a lift; gravity does the rest.
 * Each question sends a firewall with four gates, A to D. Fly through the gate
 * with the right answer. Clipping a divider or the floor or ceiling costs a
 * life, and the question comes round again on the next wall.
 *
 * Built on ArcadeKit (window, questions, scoring, XP).
 */
const DataGlider = (() => {
    const WALL_W = 38;

    const readTime = (q) => {
        if (!q) return 4;
        const text = q.question.length + q.options.reduce((n, o) => n + o.length, 0);
        return Math.max(4.2, Math.min(9, 2.6 + text / 32));
    };

    const spawnWall = (g, q) => {
        const d = g.data;
        const startX = g.w + WALL_W;
        const dist = startX - d.x;
        const speed = Math.min(d.maxSpeed(), dist / readTime(q));
        d.walls.push({ x: startX, q, speed, crossed: false, crashed: false, born: g.t });
    };

    const bandOf = (g, y) => {
        const band = g.h / 4;
        return Math.max(0, Math.min(3, Math.floor(y / band)));
    };
    // The solid divider between two gates (and the frame top and bottom)
    const onDivider = (g, y, r) => {
        const band = g.h / 4;
        const half = Math.max(7, band * 0.09);
        for (let k = 1; k < 4; k++) if (Math.abs(y - k * band) < half + r * 0.6) return true;
        return false;
    };

    const def = {
        key: 'data-glider',
        id: 'data-glider-modal',
        title: 'Data Glider',
        icon: '🛩️',
        color: '#38bdf8',
        tagline: 'One button, four gates. Fly your data packet through the right answer.',
        howTo: [
            'Tap the screen, or press <b>Space</b> or <b>↑</b>, to lift the glider. Let go to drop.',
            'Each question brings a firewall with gates <b>A to D</b>. Fly through the right one.',
            'Hitting a divider, the floor or the roof <b>costs a life</b>. Gold bits are bonus points.'
        ],
        keys: 'Space or ↑ to lift · P to pause',
        touch: 'Tap anywhere on the game to lift',
        swipe: false,
        showWhy: true,
        nextDelay: 0.2,
        wrongDelay: 0.9,
        invuln: 1.2,

        setup(g) {
            g.data = {
                x: Math.max(70, g.w * 0.2), y: g.h * 0.45, vy: 0, tilt: 0,
                walls: [], bits: [], bitTimer: 2.5, trail: [], stars: [],
                maxSpeed: () => Math.min(230, 120 + g.correct * 5)
            };
            for (let i = 0; i < 60; i++) g.data.stars.push({ x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8 });
        },

        resize(g) {
            const d = g.data;
            if (d && d.walls) d.x = Math.max(70, g.w * 0.2);
        },

        onQuestion(g, q) {
            if (q) spawnWall(g, q);
        },

        input(g, act, down) {
            if (down && (act === 'fire' || act === 'up')) flap(g);
        },
        pointer(g, kind) {
            if (kind === 'down') flap(g);
        },

        idle(g, dt) {
            const d = g.data;
            if (!d.stars) return;
            d.y = g.h * 0.45 + Math.sin(g.t * 1.6) * g.h * 0.08;
            d.tilt = Math.cos(g.t * 1.6) * -0.25;
            scrollStars(g, dt, 60);
            trail(g, dt);
        },

        update(g, dt) {
            const d = g.data;
            const r = glider(g);
            // Hover until the first tap, so nobody drops out of the sky before they're ready
            if (!d.flying) {
                d.y += (g.h * 0.45 + Math.sin(g.t * 3) * 8 - d.y) * Math.min(1, dt * 4);
                d.vy = 0;
                d.tilt = 0;
            }
            // Physics
            if (d.flying) d.vy += g.h * 1.6 * dt;
            d.vy = Math.min(d.vy, g.h * 1.2);
            d.y += d.vy * dt;
            d.tilt = Math.max(-0.6, Math.min(0.9, d.vy / (g.h * 1.4)));
            if (d.y < r) {
                d.y = r; d.vy = Math.abs(d.vy) * 0.3;
                if (g.hurt(d.x, d.y + 30, 'Roof!')) g.fx.burst(d.x, d.y, '#f87171', 14, 160);
            } else if (d.y > g.h - r) {
                d.y = g.h - r; d.vy = -g.h * 0.55;
                if (g.hurt(d.x, d.y - 30, 'Floor!')) g.fx.burst(d.x, d.y, '#f87171', 14, 160);
            }
            scrollStars(g, dt, d.walls[0] ? d.walls[0].speed : 100);
            trail(g, dt);

            // Walls (they wait for the first tap)
            for (const w of d.walls) {
                if (d.flying) w.x -= w.speed * dt;
                const front = w.x - WALL_W / 2;
                const back = w.x + WALL_W / 2;
                const inside = d.x + r > front && d.x - r < back;
                if (inside && !w.crossed && !w.crashed && w.q === g.q && !g.q.done) {
                    if (onDivider(g, d.y, r) && g.invuln <= 0) {
                        w.crashed = true;
                        if (g.hurt(d.x + 20, d.y - 26, 'Crash!')) g.fx.burst(d.x, d.y, '#f87171', 22, 220);
                        d.vy = -g.h * 0.3;
                    }
                }
                if (!w.crossed && d.x > back && !w.crashed) {
                    w.crossed = true;
                    if (w.q === g.q && g.q && !g.q.done) {
                        const i = bandOf(g, d.y);
                        w.picked = i;
                        const ok = g.answer(i, d.x + 40, d.y - 30);
                        g.fx.burst(d.x, d.y, ok ? g.colors[i] : '#ef4444', ok ? 30 : 18, ok ? 260 : 180);
                        w.result = ok;
                    }
                }
            }
            d.walls = d.walls.filter(w => w.x >= -WALL_W * 2);
            // A wall that was crashed into comes round again for the same question
            if (!g.ending && g.q && !g.q.done && !d.walls.some(w => w.q === g.q && !w.crashed && !w.crossed)) spawnWall(g, g.q);

            // Bonus bits between walls
            d.bitTimer -= dt;
            if (d.bitTimer <= 0) {
                d.bitTimer = 2.2 + Math.random() * 2.5;
                const band = g.h / 4;
                d.bits.push({ x: g.w + 20, y: band * (Math.floor(Math.random() * 4) + 0.5), got: false });
            }
            const sp = d.walls[0] ? d.walls[0].speed : 110;
            for (const b of d.bits) {
                b.x -= sp * dt;
                if (!b.got && Math.hypot(b.x - d.x, b.y - d.y) < r + 12) {
                    b.got = true;
                    g.addScore(20, b.x, b.y - 18, '#fde68a');
                    g.fx.burst(b.x, b.y, '#fde68a', 10, 130);
                }
            }
            d.bits = d.bits.filter(b => !b.got && b.x > -30 && !d.walls.some(w => Math.abs(w.x - b.x) < WALL_W));
        },

        draw(g, ctx) {
            const d = g.data;
            if (!d || !d.stars) return;
            const t = g.t;
            // Sky
            const bg = ctx.createLinearGradient(0, 0, 0, g.h);
            bg.addColorStop(0, '#061226');
            bg.addColorStop(1, '#0a0a1f');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, g.w, g.h);
            for (const s of d.stars) {
                ctx.globalAlpha = 0.25 + s.z * 0.5;
                ctx.fillStyle = s.z > 0.7 ? '#bae6fd' : '#64748b';
                ctx.fillRect(s.x * g.w, s.y * g.h, s.z * 2.2, s.z * 2.2);
            }
            ctx.globalAlpha = 1;
            // Lane guides
            const band = g.h / 4;
            ctx.save();
            ctx.setLineDash([4, 10]);
            ctx.strokeStyle = 'rgba(148, 163, 255, 0.08)';
            for (let k = 1; k < 4; k++) {
                ctx.beginPath(); ctx.moveTo(0, k * band); ctx.lineTo(g.w, k * band); ctx.stroke();
            }
            ctx.restore();

            // Bits
            for (const b of d.bits) {
                ctx.save();
                ctx.translate(b.x, b.y);
                ctx.rotate(t * 2.5);
                g.draw.glow(ctx, '#fde68a', 12);
                ctx.fillStyle = '#fbbf24';
                ctx.fillRect(-6, -6, 12, 12);
                ctx.restore();
            }

            // Walls
            for (const w of d.walls) drawWall(g, ctx, w);

            // Trail and glider
            for (const p of d.trail) {
                ctx.globalAlpha = Math.max(0, 0.5 - p.age);
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.arc(p.x, p.y, 3 * (1 - p.age), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            const r = glider(g);
            const blink = g.invuln > 0 && g.state === 'playing' ? (Math.sin(t * 30) > 0 ? 0.35 : 1) : 1;
            ctx.save();
            ctx.globalAlpha = blink;
            ctx.translate(d.x, d.y);
            ctx.rotate(d.tilt);
            g.draw.glow(ctx, '#38bdf8', 18);
            ctx.fillStyle = '#e0f2fe';
            ctx.beginPath();
            ctx.moveTo(r * 1.5, 0);
            ctx.lineTo(-r, -r * 0.95);
            ctx.lineTo(-r * 0.45, 0);
            ctx.lineTo(-r, r * 0.95);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.moveTo(r * 1.5, 0);
            ctx.lineTo(-r * 0.45, 0);
            ctx.lineTo(-r, r * 0.95);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            if (!d.flying && g.state === 'playing') {
                ctx.save();
                ctx.globalAlpha = 0.65 + 0.3 * Math.sin(t * 5);
                ctx.font = `800 15px ${g.font}`;
                ctx.textAlign = 'center';
                ctx.fillStyle = '#bae6fd';
                ctx.fillText(g.isTouch ? 'Tap to fly' : 'Press Space to fly', d.x + 10, d.y - 34);
                ctx.restore();
            }
        }
    };

    function glider(g) { return Math.max(11, Math.min(17, g.h / 28)); }

    function flap(g) {
        const d = g.data;
        if (!d || g.state !== 'playing') return;
        d.flying = true;
        d.vy = -g.h * 0.55;
        try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play('click'); } catch (e) { /* optional */ }
    }

    function scrollStars(g, dt, speed) {
        for (const s of g.data.stars) {
            s.x -= (speed * s.z * 0.35 * dt) / g.w;
            if (s.x < 0) { s.x += 1; s.y = Math.random(); }
        }
    }
    function trail(g, dt) {
        const d = g.data;
        d.trail.forEach(p => { p.age += dt * 1.4; p.x -= 70 * dt; });
        d.trail = d.trail.filter(p => p.age < 0.5);
        if (d.trail.length < 40) d.trail.push({ x: d.x - 10, y: d.y, age: 0 });
    }

    function drawWall(g, ctx, w) {
        const band = g.h / 4;
        const half = Math.max(7, band * 0.09);
        const x0 = w.x - WALL_W / 2;
        const settled = w.crossed && w.result !== undefined;
        ctx.save();
        for (let i = 0; i < 4; i++) {
            const top = i * band + (i === 0 ? 0 : half);
            const bot = (i + 1) * band - (i === 3 ? 0 : half);
            let color = g.colors[i];
            if (settled) color = i === (w.q ? w.q.answer : -1) ? '#10b981' : (i === w.picked ? '#ef4444' : 'rgba(100,116,139,0.6)');
            // Gate (an energy field you fly through)
            const grad = ctx.createLinearGradient(x0, 0, x0 + WALL_W, 0);
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(0.5, color);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalAlpha = (w.crashed && !w.crossed ? 0.4 : 1) * 0.22;
            ctx.fillStyle = grad;
            ctx.fillRect(x0, top, WALL_W, bot - top);
            ctx.globalAlpha = w.crashed && !w.crossed ? 0.4 : 1;
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.strokeRect(x0 + 1, top + 1, WALL_W - 2, bot - top - 2);
            const size = Math.min(WALL_W * 0.8, band * 0.36);
            ctx.beginPath();
            ctx.fillStyle = color;
            g.draw.glow(ctx, color, 14);
            ctx.arc(w.x, (top + bot) / 2, size * 0.62, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            g.draw.letter(ctx, settled && i === (w.q ? w.q.answer : -1) ? '✓' : g.letters[i], w.x, (top + bot) / 2, size * 0.85, '#0b1020');
        }
        // Dividers (solid)
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = 'rgba(148, 163, 255, 0.45)';
        for (let k = 1; k < 4; k++) {
            g.draw.roundRect(ctx, x0 - 6, k * band - half, WALL_W + 12, half * 2, 4);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }

    return ArcadeKit.create(def);
})();
