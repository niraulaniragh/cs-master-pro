/**
 * BugBlaster.js - Arcade shooter
 *
 * Each wave brings four bugs labelled A-D crawling down towards your firewall.
 * Shoot the bug that carries the right answer. Hitting a wrong bug, or letting
 * the wave reach the firewall, costs a life. Bugs also drop glitches to dodge,
 * and every wave is a little faster.
 *
 * Positions are stored as fractions of the play area so it can resize freely.
 * Built on ArcadeKit (window, questions, scoring, XP).
 */
const BugBlaster = (() => {
    const FIREWALL = 0.8;   // firewall line, as a fraction of the height
    const SHIP_Y = 0.92;

    const sizeOf = (g) => Math.max(34, Math.min(64, g.w * 0.085));

    const scrollStars = (d, dt) => {
        for (const s of d.stars) {
            s.y += dt * (0.02 + s.layer * 0.03);
            if (s.y > 1) { s.y -= 1; s.x = Math.random(); }
        }
    };

    const tryFire = (g) => {
        const d = g.data;
        if (d.cooldown > 0 || d.bullets.length >= 5) return;
        d.cooldown = 0.26;
        d.bullets.push({ x: d.shipX * g.w, y: SHIP_Y * g.h - sizeOf(g) * 0.5 });
        try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play('pop'); } catch (e) { /* optional */ }
    };

    const resolveWave = (g, ok, hitBug) => {
        const d = g.data;
        d.resolved = true;
        const q = g.q;
        for (const b of d.bugs) {
            if (b === hitBug) {
                b.dead = true;
                b.deathColor = ok ? g.colors[b.i] : '#ef4444';
            } else {
                b.reveal = q && b.i === q.answer;
                b.flee = true;
            }
        }
    };

    const def = {
        key: 'bug-blaster',
        id: 'bug-blaster-modal',
        title: 'Bug Blaster',
        icon: '👾',
        color: '#f472b6',
        tagline: 'Blast the bug carrying the right answer before it breaks through.',
        howTo: [
            'Four bugs, <b>A to D</b>, crawl towards your firewall. <b>Shoot the one with the right answer.</b>',
            'Hitting a wrong bug, or letting the wave reach the firewall, <b>costs a life</b>.',
            'Dodge the red glitches the bugs drop. Each wave comes in faster.'
        ],
        keys: '← → or A / D to move · Space to fire · P to pause',
        touch: 'Drag to move, tap to fire, or use the buttons',
        pad: [
            { act: 'left', icon: '◀', label: 'Move left' },
            { act: 'fire', icon: '✦', label: 'Fire' },
            { act: 'right', icon: '▶', label: 'Move right' }
        ],
        padLayout: 'row',
        swipe: false,
        nextDelay: 0.9,
        wrongDelay: 1.7,

        setup(g) {
            g.data = {
                shipX: 0.5, dragX: null, left: false, right: false, firing: false, cooldown: 0,
                bullets: [], bugs: [], glitches: [], wave: 0, resolved: true, glitchTimer: 2.5,
                stars: [0, 1, 2].map(layer => Array.from({ length: 30 + layer * 15 }, () => ({ x: Math.random(), y: Math.random(), layer })))
                    .flat()
            };
        },

        onQuestion(g, q) {
            const d = g.data;
            if (!q) return;
            d.wave++;
            d.resolved = false;
            d.glitchTimer = Math.max(1.4, 3.2 - d.wave * 0.12);
            const slots = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
            d.bugs = [0, 1, 2, 3].map(i => ({
                i,
                slot: slots[i],
                yf: -0.12 - Math.random() * 0.06,
                phase: Math.random() * Math.PI * 2,
                born: g.t
            }));
        },

        input(g, act, down) {
            const d = g.data;
            if (act === 'left') d.left = down;
            else if (act === 'right') d.right = down;
            else if (act === 'fire' || act === 'up') {
                d.firing = down;
                if (down) tryFire(g);
            }
        },

        // Drag anywhere to slide the ship (it follows the finger's movement); a tap fires
        pointer(g, type, x) {
            const d = g.data;
            if (type === 'down') d.dragX = x;
            else if (type === 'move' && d.dragX !== null && d.dragX !== undefined) {
                d.shipX = Math.max(0.05, Math.min(0.95, d.shipX + (x - d.dragX) / g.w * 1.15));
                d.dragX = x;
            } else if (type === 'up') d.dragX = null;
        },

        tap(g) {
            tryFire(g);
        },

        idle(g, dt) {
            const d = g.data;
            if (!d.stars) return;
            scrollStars(d, dt);
            d.shipX = 0.5 + Math.sin(g.t * 0.8) * 0.18;
        },

        update(g, dt) {
            const d = g.data;
            const S = sizeOf(g);
            scrollStars(d, dt);
            // Ship
            const speed = 0.9;
            if (d.left) d.shipX -= speed * dt;
            if (d.right) d.shipX += speed * dt;
            d.shipX = Math.max(0.05, Math.min(0.95, d.shipX));
            d.cooldown -= dt;
            if (d.firing) tryFire(g);

            // Bullets
            for (const b of d.bullets) b.y -= g.h * 1.5 * dt;
            d.bullets = d.bullets.filter(b => b.y > -20 && !b.gone);

            // Bugs
            const fall = 0.06 + Math.min(0.065, d.wave * 0.005);
            for (const b of d.bugs) {
                if (b.dead) { b.deadT = (b.deadT || 0) + dt; continue; }
                if (b.flee) { b.yf -= dt * 0.9; continue; }
                const entering = b.yf < 0.08;
                b.yf += dt * (entering ? 0.25 : fall);
            }
            const bugPos = (b) => ({
                x: g.w * (b.slot + 0.5) / 4 + Math.sin(g.t * 1.7 + b.phase) * g.w * 0.035,
                y: b.yf * g.h
            });

            // Bullet hits
            if (!d.resolved) {
                for (const bl of d.bullets) {
                    for (const b of d.bugs) {
                        if (b.dead || b.flee) continue;
                        const p = bugPos(b);
                        if (Math.abs(bl.x - p.x) < S * 0.5 && Math.abs(bl.y - p.y) < S * 0.48) {
                            bl.gone = true;
                            const ok = g.answer(b.i, p.x, p.y - S * 0.6);
                            g.fx.burst(p.x, p.y, ok ? g.colors[b.i] : '#ef4444', ok ? 46 : 24, ok ? 340 : 220);
                            resolveWave(g, ok, b);
                            break;
                        }
                    }
                    if (d.resolved) break;
                }
            }

            // The wave reached the firewall
            if (!d.resolved && d.bugs.some(b => !b.dead && !b.flee && b.yf * g.h + S * 0.4 >= FIREWALL * g.h)) {
                g.answer(-1, g.w / 2, FIREWALL * g.h - 30);
                g.fx.burst(g.w / 2, FIREWALL * g.h, '#ef4444', 30, 300);
                resolveWave(g, false, null);
            }
            d.bugs = d.bugs.filter(b => !(b.dead && b.deadT > 0.5) && !(b.flee && b.yf < -0.25));

            // Glitches dropped by the bugs
            if (!d.resolved && d.wave > 0) {
                d.glitchTimer -= dt;
                const alive = d.bugs.filter(b => !b.dead && !b.flee && b.yf > 0.08);
                if (d.glitchTimer <= 0 && alive.length) {
                    const b = alive[Math.floor(Math.random() * alive.length)];
                    const p = bugPos(b);
                    d.glitches.push({ x: p.x, y: p.y + S * 0.4 });
                    d.glitchTimer = Math.max(1.1, 3.2 - d.wave * 0.12) * (0.7 + Math.random() * 0.6);
                }
            }
            const shipPx = { x: d.shipX * g.w, y: SHIP_Y * g.h };
            for (const gl of d.glitches) {
                gl.y += g.h * 0.32 * dt;
                if (!gl.gone && Math.abs(gl.x - shipPx.x) < S * 0.45 && Math.abs(gl.y - shipPx.y) < S * 0.4) {
                    gl.gone = true;
                    if (g.hurt(shipPx.x, shipPx.y - S, 'Glitched!')) g.fx.burst(shipPx.x, shipPx.y, '#f87171', 22, 220);
                }
                for (const bl of d.bullets) {
                    if (!gl.gone && !bl.gone && Math.abs(bl.x - gl.x) < 12 && Math.abs(bl.y - gl.y) < 14) {
                        gl.gone = true;
                        bl.gone = true;
                        g.addScore(5, gl.x, gl.y, '#fde68a');
                        g.fx.burst(gl.x, gl.y, '#fca5a5', 8, 120);
                    }
                }
            }
            d.glitches = d.glitches.filter(gl => !gl.gone && gl.y < g.h + 20);
            d.bugPos = bugPos;
        },

        draw(g, ctx) {
            const d = g.data;
            if (!d || !d.stars) return;
            const W = g.w;
            const H = g.h;
            const S = sizeOf(g);
            const t = g.t;

            // Space
            const bg = ctx.createLinearGradient(0, 0, 0, H);
            bg.addColorStop(0, '#0a0620');
            bg.addColorStop(1, '#05040f');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);
            const neb = ctx.createRadialGradient(W * 0.75, H * 0.2, 0, W * 0.75, H * 0.2, W * 0.55);
            neb.addColorStop(0, 'rgba(236, 72, 153, 0.16)');
            neb.addColorStop(1, 'rgba(236, 72, 153, 0)');
            ctx.fillStyle = neb;
            ctx.fillRect(0, 0, W, H);
            const neb2 = ctx.createRadialGradient(W * 0.15, H * 0.6, 0, W * 0.15, H * 0.6, W * 0.5);
            neb2.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
            neb2.addColorStop(1, 'rgba(99, 102, 241, 0)');
            ctx.fillStyle = neb2;
            ctx.fillRect(0, 0, W, H);
            for (const s of d.stars) {
                ctx.globalAlpha = 0.3 + s.layer * 0.25;
                ctx.fillStyle = s.layer === 2 ? '#fbcfe8' : '#c7d2fe';
                const r = 0.6 + s.layer * 0.6;
                ctx.fillRect(s.x * W, s.y * H, r, r * (1 + s.layer));
            }
            ctx.globalAlpha = 1;

            // Firewall line
            const fy = FIREWALL * H;
            ctx.save();
            const danger = d.bugs.some(b => !b.dead && !b.flee && b.yf * H > fy - S * 2.2);
            const fwColor = danger ? '#f87171' : '#f472b6';
            g.draw.glow(ctx, fwColor, danger ? 18 : 10);
            ctx.strokeStyle = fwColor;
            ctx.globalAlpha = danger ? 0.6 + 0.4 * Math.sin(t * 14) : 0.55;
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 8]);
            ctx.lineDashOffset = -t * 30;
            ctx.beginPath();
            ctx.moveTo(0, fy);
            ctx.lineTo(W, fy);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
            ctx.save();
            ctx.font = `800 10px ${g.font}`;
            ctx.fillStyle = 'rgba(251, 207, 232, 0.7)';
            ctx.textAlign = 'left';
            ctx.fillText('FIREWALL', 10, fy - 6);
            ctx.restore();

            // Bugs
            const pos = d.bugPos || ((b) => ({ x: W * (b.slot + 0.5) / 4, y: b.yf * H }));
            for (const b of d.bugs) {
                const p = pos(b);
                drawBug(g, ctx, p.x, p.y, S, b, t);
            }

            // Glitches
            for (const gl of d.glitches) {
                ctx.save();
                ctx.translate(gl.x, gl.y);
                ctx.rotate(t * 6);
                g.draw.glow(ctx, '#ef4444', 12);
                ctx.fillStyle = '#f87171';
                ctx.fillRect(-5, -5, 10, 10);
                ctx.fillStyle = '#fff';
                ctx.fillRect(-2, -2, 4, 4);
                ctx.restore();
            }

            // Bullets
            ctx.save();
            g.draw.glow(ctx, '#67e8f9', 12);
            for (const bl of d.bullets) {
                const grad = ctx.createLinearGradient(bl.x, bl.y - 14, bl.x, bl.y + 6);
                grad.addColorStop(0, '#ecfeff');
                grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
                ctx.fillStyle = grad;
                g.draw.roundRect(ctx, bl.x - 2.5, bl.y - 14, 5, 20, 2.5);
                ctx.fill();
            }
            ctx.restore();

            // Ship
            drawShip(g, ctx, d.shipX * W, SHIP_Y * H, S, t);
        }
    };

    function drawBug(g, ctx, x, y, S, b, t) {
        const color = b.dead ? b.deathColor : (b.reveal ? '#10b981' : g.colors[b.i]);
        const alpha = b.dead ? Math.max(0, 1 - (b.deadT || 0) * 2) : (b.flee ? 0.75 : 1);
        if (alpha <= 0) return;
        const scale = b.dead ? 1 + (b.deadT || 0) * 1.2 : 1;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        const r = S * 0.4;
        // Wings
        const flap = 0.6 + 0.4 * Math.abs(Math.sin(t * 18 + b.phase));
        ctx.fillStyle = 'rgba(224, 231, 255, 0.22)';
        for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(side * r * 0.75, -r * 0.55, r * 0.6 * flap, r * 0.32, side * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
        // Legs
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.5, S * 0.04);
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
            for (let k = 0; k < 3; k++) {
                const wig = Math.sin(t * 10 + k * 2 + b.phase) * r * 0.12;
                const ly = -r * 0.35 + k * r * 0.4;
                ctx.beginPath();
                ctx.moveTo(side * r * 0.6, ly);
                ctx.lineTo(side * r * 1.15, ly + r * 0.12 + wig);
                ctx.stroke();
            }
        }
        // Antennae (pointing down, towards you)
        for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * r * 0.18, r * 0.75);
            ctx.quadraticCurveTo(side * r * 0.35, r * 1.15, side * r * 0.55 + Math.sin(t * 5 + side) * r * 0.08, r * 1.3);
            ctx.stroke();
        }
        // Body
        const body = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
        body.addColorStop(0, '#ffffff');
        body.addColorStop(0.3, color);
        body.addColorStop(1, color);
        ctx.fillStyle = body;
        g.draw.glow(ctx, color, b.reveal ? 26 : 14);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.78, r * 0.86, 0, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(11, 16, 32, 0.85)';
        ctx.beginPath();
        ctx.ellipse(0, r * 0.68, r * 0.42, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(side * r * 0.17, r * 0.7, r * 0.08, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
        // Letter
        ctx.save();
        ctx.globalAlpha = alpha;
        g.draw.letter(ctx, b.reveal ? '✓' : g.letters[b.i], x, y - S * 0.05, S * 0.42, '#0b1020');
        ctx.restore();
    }

    function drawShip(g, ctx, x, y, S, t) {
        const blink = g.invuln > 0 && g.state === 'playing' ? (Math.sin(t * 32) > 0 ? 0.3 : 1) : 1;
        const s = S * 0.55;
        ctx.save();
        ctx.globalAlpha = blink;
        ctx.translate(x, y);
        // Engine flame
        const fl = s * (0.5 + 0.2 * Math.sin(t * 45));
        const eg = ctx.createRadialGradient(0, s * 0.55, 0, 0, s * 0.55, fl * 1.4);
        eg.addColorStop(0, 'rgba(253, 242, 248, 0.95)');
        eg.addColorStop(0.4, 'rgba(244, 114, 182, 0.6)');
        eg.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(0, s * 0.55, fl * 1.4, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.95, s * 0.55);
        ctx.lineTo(s * 0.32, s * 0.32);
        ctx.lineTo(0, s * 0.5);
        ctx.lineTo(-s * 0.32, s * 0.32);
        ctx.lineTo(-s * 0.95, s * 0.55);
        ctx.closePath();
        const hull = ctx.createLinearGradient(0, -s, 0, s * 0.6);
        hull.addColorStop(0, '#e0e7ff');
        hull.addColorStop(0.45, '#818cf8');
        hull.addColorStop(1, '#4338ca');
        ctx.fillStyle = hull;
        g.draw.glow(ctx, '#818cf8', 16);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Cockpit
        ctx.fillStyle = '#22d3ee';
        g.draw.glow(ctx, '#22d3ee', 10);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.18, s * 0.14, s * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    return ArcadeKit.create(def);
})();
