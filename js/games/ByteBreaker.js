/**
 * ByteBreaker.js - paddle and ball
 *
 * Four answer blocks, A to D, sit at the top of the screen. Keep the ball in
 * play with the paddle and aim it at the block with the right answer. Memory
 * bricks in between are worth bonus points. Dropping the ball costs a life.
 *
 * Built on ArcadeKit (window, questions, scoring, XP).
 */
const ByteBreaker = (() => {
    const layout = (g) => {
        const d = g.data;
        d.padW = Math.max(84, Math.min(150, g.w * 0.16));
        d.padH = 12;
        d.padY = g.h - 28;
        d.r = Math.max(6, Math.min(9, g.h / 60));
        const gap = 10;
        const bw = (g.w - gap * 5) / 4;
        d.blockY = Math.max(18, g.h * 0.06);
        d.blockH = Math.max(34, Math.min(52, g.h * 0.1));
        d.slots = [0, 1, 2, 3].map(i => ({ x: gap + i * (bw + gap), w: bw }));
        d.brickTop = d.blockY + d.blockH + Math.max(26, g.h * 0.08);
        d.brickH = Math.max(14, Math.min(20, g.h * 0.035));
    };

    const makeBricks = (g) => {
        const d = g.data;
        const cols = Math.max(6, Math.min(10, Math.floor(g.w / 80)));
        const gap = 6;
        const bw = (g.w - gap * (cols + 1)) / cols;
        d.bricks = [];
        for (let row = 0; row < 2; row++) {
            for (let c = 0; c < cols; c++) {
                // a few gaps so the ball can get through to the answers
                if ((row + c) % 3 === 1 && Math.random() < 0.7) continue;
                d.bricks.push({ x: gap + c * (bw + gap), y: d.brickTop + row * (d.brickH + gap), w: bw, h: d.brickH, row });
            }
        }
    };

    const stick = (g) => {
        const d = g.data;
        d.stuck = true;
        d.bx = d.px;
        d.by = d.padY - d.r - 1;
        d.vx = 0; d.vy = 0;
        d.launchAt = g.time + 1.4;
    };
    const launch = (g) => {
        const d = g.data;
        if (!d.stuck) return;
        d.stuck = false;
        const sp = speed(g);
        const a = (-Math.PI / 2) + (Math.random() - 0.5) * 0.7;
        d.vx = Math.cos(a) * sp;
        d.vy = Math.sin(a) * sp;
    };
    const speed = (g) => Math.min(g.h * 1.25, g.h * (0.8 + g.correct * 0.025));

    const def = {
        key: 'byte-breaker',
        id: 'byte-breaker-modal',
        title: 'Byte Breaker',
        icon: '🧱',
        color: '#fb923c',
        tagline: 'Bounce the ball into the block with the right answer. Don\'t let it drop.',
        howTo: [
            'Move the paddle with <b>← →</b>, or drag on the game. Press <b>Space</b> or tap to launch.',
            'Aim the ball at the answer block <b>A to D</b> that is right. Wrong blocks cost a life.',
            'Smash memory bricks for bonus points. Dropping the ball also <b>costs a life</b>.'
        ],
        keys: '← → to move · Space to launch · P to pause',
        touch: 'Drag on the game to move the paddle, tap to launch',
        swipe: false,
        showWhy: true,
        nextDelay: 0.8,
        wrongDelay: 1.6,
        pad: [
            { act: 'left', icon: '◀', label: 'Left' },
            { act: 'fire', icon: '●', label: 'Launch' },
            { act: 'right', icon: '▶', label: 'Right' }
        ],

        setup(g) {
            g.data = { keys: { left: false, right: false }, blocks: [], bricks: [], resolved: [] };
            layout(g);
            const d = g.data;
            d.px = g.w / 2;
            makeBricks(g);
            stick(g);
        },

        resize(g) {
            const d = g.data;
            if (!d || !d.keys) return;
            layout(g);
            d.px = Math.max(d.padW / 2, Math.min(g.w - d.padW / 2, d.px));
            makeBricks(g);
            if (d.stuck) stick(g);
        },

        onQuestion(g, q) {
            const d = g.data;
            d.blocks = q ? [0, 1, 2, 3].map(i => ({ i, born: g.time, ...d.slots[i] })) : [];
        },

        input(g, act, down) {
            const d = g.data;
            if (act === 'left' || act === 'right') d.keys[act] = down;
            if (down && (act === 'fire' || act === 'up')) launch(g);
        },
        pointer(g, kind, x) {
            const d = g.data;
            if (kind === 'down' || kind === 'move') d.target = x;
            if (kind === 'up') d.target = null;
        },
        tap(g) { launch(g); },

        idle(g, dt) {
            const d = g.data;
            if (!d.keys) return;
            d.px = g.w / 2 + Math.sin(g.t * 0.9) * g.w * 0.3;
            if (d.stuck) { d.bx = d.px; d.by = d.padY - d.r - 1; }
        },

        update(g, dt) {
            const d = g.data;
            // Paddle
            const pv = g.w * 1.3;
            if (d.target != null) d.px += Math.max(-pv * dt, Math.min(pv * dt, d.target - d.px));
            if (d.keys.left) d.px -= pv * dt;
            if (d.keys.right) d.px += pv * dt;
            d.px = Math.max(d.padW / 2, Math.min(g.w - d.padW / 2, d.px));
            if (d.stuck) {
                d.bx = d.px;
                d.by = d.padY - d.r - 1;
                if (g.time >= d.launchAt) launch(g);
            } else {
                // Sub-steps so the ball never skips through a brick
                const steps = Math.ceil(Math.hypot(d.vx, d.vy) * dt / (d.r * 0.8));
                for (let s = 0; s < steps && !d.stuck; s++) step(g, dt / steps);
            }
            d.resolved = d.resolved.filter(r => g.t - r.at < 1.2);
            if (!d.bricks.length) makeBricks(g);
        },

        draw(g, ctx) {
            const d = g.data;
            if (!d || !d.keys) return;
            const t = g.t;
            const bg = ctx.createLinearGradient(0, 0, 0, g.h);
            bg.addColorStop(0, '#140b06');
            bg.addColorStop(1, '#070912');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, g.w, g.h);
            // Circuit-board grid
            ctx.strokeStyle = 'rgba(251, 146, 60, 0.06)';
            ctx.lineWidth = 1;
            for (let x = 0; x < g.w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, g.h); ctx.stroke(); }
            for (let y = 0; y < g.h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(g.w, y); ctx.stroke(); }

            // Answer blocks
            const drawBlock = (b, color, label, alpha) => {
                ctx.save();
                ctx.globalAlpha = alpha;
                const pop = Math.min(1, (g.time - (b.born || 0)) * 5 + 0.3);
                const h = d.blockH * pop;
                const y = d.blockY + (d.blockH - h) / 2;
                g.draw.glow(ctx, color, 16);
                ctx.fillStyle = color;
                g.draw.roundRect(ctx, b.x, y, b.w, h, 10);
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.fillStyle = 'rgba(255,255,255,0.18)';
                g.draw.roundRect(ctx, b.x + 3, y + 3, b.w - 6, h * 0.35, 8);
                ctx.fill();
                g.draw.letter(ctx, label, b.x + b.w / 2, y + h / 2, Math.min(h * 0.62, 30), '#0b1020');
                ctx.restore();
            };
            for (const b of d.blocks) drawBlock(b, g.colors[b.i], g.letters[b.i], g.time - b.born < 1.2 ? 0.45 : 1);
            for (const r of d.resolved) {
                const k = g.t - r.at;
                const ok = r.i === r.answer;
                drawBlock(r, ok ? '#10b981' : (r.picked ? '#ef4444' : 'rgba(100,116,139,0.8)'), ok ? '✓' : g.letters[r.i], Math.max(0, (ok ? 1 : 0.7) - k * 0.8));
            }

            // Memory bricks
            for (const b of d.bricks) {
                ctx.fillStyle = b.row ? '#7c3aed' : '#0891b2';
                g.draw.roundRect(ctx, b.x, b.y, b.w, b.h, 4);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.22)';
                for (let k = 0; k < 4; k++) ctx.fillRect(b.x + 6 + k * (b.w - 12) / 4, b.y + b.h - 4, (b.w - 12) / 8, 2);
            }

            // Paddle
            ctx.save();
            g.draw.glow(ctx, '#fb923c', 18);
            const pg = ctx.createLinearGradient(0, d.padY, 0, d.padY + d.padH);
            pg.addColorStop(0, '#fdba74');
            pg.addColorStop(1, '#ea580c');
            ctx.fillStyle = pg;
            g.draw.roundRect(ctx, d.px - d.padW / 2, d.padY, d.padW, d.padH, 6);
            ctx.fill();
            ctx.restore();

            // Ball
            const blink = g.invuln > 0 && g.state === 'playing' ? (Math.sin(t * 30) > 0 ? 0.4 : 1) : 1;
            ctx.save();
            ctx.globalAlpha = blink;
            g.draw.glow(ctx, '#fff', 16);
            ctx.fillStyle = '#fff7ed';
            ctx.beginPath();
            ctx.arc(d.bx, d.by, d.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            if (d.stuck && g.state === 'playing') {
                ctx.save();
                ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 6);
                ctx.font = `700 13px ${g.font}`;
                ctx.textAlign = 'center';
                ctx.fillStyle = '#fed7aa';
                ctx.fillText(g.isTouch ? 'Tap to launch' : 'Space to launch', d.px, d.padY - 26);
                ctx.restore();
            }
        }
    };

    function step(g, dt) {
        const d = g.data;
        d.bx += d.vx * dt;
        d.by += d.vy * dt;
        const r = d.r;
        // Walls
        if (d.bx < r) { d.bx = r; d.vx = Math.abs(d.vx); }
        if (d.bx > g.w - r) { d.bx = g.w - r; d.vx = -Math.abs(d.vx); }
        if (d.by < r) { d.by = r; d.vy = Math.abs(d.vy); }
        // Paddle: the further from the middle it lands, the sharper the angle
        if (d.vy > 0 && d.by + r >= d.padY && d.by + r <= d.padY + d.padH + 10 && Math.abs(d.bx - d.px) <= d.padW / 2 + r) {
            const off = Math.max(-1, Math.min(1, (d.bx - d.px) / (d.padW / 2)));
            const sp = speed(g);
            const a = -Math.PI / 2 + off * 1.05;
            d.vx = Math.cos(a) * sp;
            d.vy = Math.sin(a) * sp;
            d.by = d.padY - r - 0.5;
            try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play('click'); } catch (e) { /* optional */ }
        }
        // Dropped
        if (d.by > g.h + r * 2) {
            if (g.hurt(d.px, d.padY - 30, 'Dropped it!')) g.fx.burst(d.bx, g.h - 4, '#f87171', 16, 180);
            stick(g);
            return;
        }
        // Answer blocks
        for (const b of d.blocks) {
            if (hitRect(d, b.x, d.blockY, b.w, d.blockH)) {
                const q = g.q;
                const cx = b.x + b.w / 2;
                // New blocks are shielded for a moment, so a ball already in the air can't answer before you've read
                if (g.time - b.born < 1.2) return;
                if (q && !q.done) {
                    const ok = g.answer(b.i, cx, d.blockY + d.blockH + 24);
                    d.resolved = d.blocks.map(o => ({ ...o, at: g.t, picked: o === b, answer: q.answer }));
                    d.blocks = [];
                    g.fx.burst(cx, d.blockY + d.blockH / 2, ok ? g.colors[b.i] : '#ef4444', ok ? 34 : 20, ok ? 280 : 200);
                }
                return;
            }
        }
        // Memory bricks
        for (let k = 0; k < d.bricks.length; k++) {
            const b = d.bricks[k];
            if (hitRect(d, b.x, b.y, b.w, b.h)) {
                d.bricks.splice(k, 1);
                g.addScore(10, b.x + b.w / 2, b.y - 6, '#c4b5fd');
                g.fx.burst(b.x + b.w / 2, b.y + b.h / 2, b.row ? '#a78bfa' : '#22d3ee', 8, 120);
                return;
            }
        }
    }

    // Bounce off a rectangle; true if the ball hit it
    function hitRect(d, x, y, w, h) {
        const r = d.r;
        const nx = Math.max(x, Math.min(d.bx, x + w));
        const ny = Math.max(y, Math.min(d.by, y + h));
        const dx = d.bx - nx;
        const dy = d.by - ny;
        if (dx * dx + dy * dy > r * r) return false;
        if (Math.abs(dx) > Math.abs(dy)) {
            d.vx = dx > 0 ? Math.abs(d.vx) : -Math.abs(d.vx);
            d.bx = nx + (dx > 0 ? r : -r);
        } else {
            d.vy = dy > 0 ? Math.abs(d.vy) : -Math.abs(d.vy);
            d.by = ny + (dy > 0 ? r : -r);
            if (dx === 0 && dy === 0) d.vy = -d.vy;
        }
        return true;
    }

    return ArcadeKit.create(def);
})();
