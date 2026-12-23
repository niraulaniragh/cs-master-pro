/**
 * TowerDefense.js - "Firewall Defense", a tower defence game built on ArcadeKit.
 *
 * Malware (bugs, viruses, worms, trojans, and a ransomware boss every fifth
 * wave) crawls along the data cable towards your server. Build firewalls,
 * scanners, encryptors and patch cannons beside the cable to stop it.
 * Towers cost gold, and gold comes from answering the questions above the map:
 * every right answer pays, and three in a row overclocks every tower.
 * The waves never stop: the score is how long you keep the server safe.
 *
 * The simulation works in grid cells on a 14 x 8 map. On tall phone screens
 * the map is drawn turned on its side; only drawing and tapping change.
 */
const TowerDefense = (() => {
    const COLS = 14;
    const ROWS = 8;
    const FONT = (typeof ArcadeKit !== 'undefined' && ArcadeKit.FONT) || 'system-ui, sans-serif';
    // The cable, as cell-centre waypoints (x = column, y = row); the last cell is the server
    const WAYPOINTS = [[-0.6, 1.5], [3.5, 1.5], [3.5, 5.5], [7.5, 5.5], [7.5, 2.5], [10.5, 2.5], [10.5, 6.5], [13.5, 6.5]];

    const SEGS = [];
    let PATH_LEN = 0;
    for (let i = 0; i < WAYPOINTS.length - 1; i++) {
        const [x1, y1] = WAYPOINTS[i];
        const [x2, y2] = WAYPOINTS[i + 1];
        const len = Math.hypot(x2 - x1, y2 - y1);
        SEGS.push({ x1, y1, x2, y2, len, start: PATH_LEN });
        PATH_LEN += len;
    }
    const pointAt = (dist) => {
        for (const s of SEGS) {
            if (dist <= s.start + s.len) {
                const k = Math.max(0, (dist - s.start) / s.len);
                return { x: s.x1 + (s.x2 - s.x1) * k, y: s.y1 + (s.y2 - s.y1) * k };
            }
        }
        const last = SEGS[SEGS.length - 1];
        return { x: last.x2, y: last.y2 };
    };
    // Cells the cable runs through (nothing can be built there)
    const PATH_CELLS = new Set();
    for (const s of SEGS) {
        const steps = Math.ceil(s.len * 4);
        for (let k = 0; k <= steps; k++) {
            const x = s.x1 + (s.x2 - s.x1) * (k / steps);
            const y = s.y1 + (s.y2 - s.y1) * (k / steps);
            const c = Math.floor(x), r = Math.floor(y);
            if (c >= 0 && c < COLS && r >= 0 && r < ROWS) PATH_CELLS.add(`${c},${r}`);
        }
    }

    const TOWERS = {
        firewall: { name: 'Firewall', icon: '🔥', color: '#f97316', cost: 40, range: 2.2, rate: 1.6, damage: 12, speed: 10 },
        scanner: { name: 'Scanner', icon: '📡', color: '#22d3ee', cost: 60, range: 1.8, rate: 0.8, damage: 15, speed: 8, splash: 1.0 },
        encrypt: { name: 'Encryptor', icon: '🔒', color: '#a78bfa', cost: 50, range: 2.0, rate: 1.0, damage: 5, speed: 9, slow: 1.6 },
        patch: { name: 'Patch cannon', icon: '🎯', color: '#facc15', cost: 90, range: 3.4, rate: 0.45, damage: 55, speed: 14, strongest: true }
    };
    const ORDER = ['firewall', 'scanner', 'encrypt', 'patch'];
    const ENEMIES = {
        bug: { icon: '🐛', color: '#a3e635', hp: 30, speed: 1.55, reward: 6 },
        virus: { icon: '🦠', color: '#f472b6', hp: 62, speed: 1.15, reward: 9 },
        worm: { icon: '🪱', color: '#fb923c', hp: 42, speed: 2.2, reward: 10 },
        trojan: { icon: '🐴', color: '#facc15', hp: 150, speed: 0.85, reward: 18 },
        ransom: { icon: '💀', color: '#ef4444', hp: 650, speed: 0.62, reward: 90, boss: true, breach: 3 }
    };

    const stats = (t) => {
        const T = TOWERS[t.type];
        const k = t.level - 1;
        return { range: T.range * (1 + 0.12 * k), rate: T.rate * (1 + 0.15 * k), damage: T.damage * (1 + 0.5 * k) };
    };
    const upgradeCost = (t) => Math.round(TOWERS[t.type].cost * 0.8 * t.level);
    const hpScale = (n) => 1 + 0.2 * (n - 1) + 0.012 * (n - 1) * (n - 1);

    const waveList = (n) => {
        const list = [];
        const add = (type, k) => { for (let i = 0; i < k; i++) list.push(type); };
        if (n % 5 === 0) {
            add('bug', 3 + n);
            add('virus', Math.floor(n / 2));
        } else {
            add('bug', 4 + Math.ceil(n * 0.8));
            if (n >= 2) add('virus', Math.ceil(n * 0.7));
            if (n >= 3) add('worm', Math.ceil((n - 2) * 0.8));
            if (n >= 4) add('trojan', Math.ceil((n - 3) * 0.5));
        }
        for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
        }
        if (n % 5 === 0) for (let b = 0; b < 1 + Math.floor(n / 10); b++) list.push('ransom');
        return list;
    };

    // ---------- screen layout ----------
    const layout = (g) => {
        const portrait = g.h > g.w * 1.05;
        const cols = portrait ? ROWS : COLS;
        const rows = portrait ? COLS : ROWS;
        const barH = Math.round(Math.max(56, Math.min(80, g.h * 0.14)));
        const cell = Math.max(8, Math.floor(Math.min(g.w / cols, (g.h - barH - 6) / rows)));
        const ox = Math.round((g.w - cell * cols) / 2);
        const oy = Math.round(Math.max(3, (g.h - barH - cell * rows) / 2));
        const toScreen = (x, y) => (portrait ? { x: ox + y * cell, y: oy + x * cell } : { x: ox + x * cell, y: oy + y * cell });
        const cellAt = (px, py) => {
            const gx = portrait ? (py - oy) / cell : (px - ox) / cell;
            const gy = portrait ? (px - ox) / cell : (py - oy) / cell;
            const c = Math.floor(gx), r = Math.floor(gy);
            return c >= 0 && c < COLS && r >= 0 && r < ROWS ? { c, r } : null;
        };
        // build bar: four towers and the "next wave" button
        const barY = g.h - barH;
        const pad = 6, gap = 6;
        const waveW = Math.min(170, Math.max(84, g.w * 0.22));
        const towerW = Math.max(40, (g.w - pad * 2 - waveW - gap * 4) / 4);
        const buttons = ORDER.map((type, i) => ({ kind: 'tower', type, x: pad + i * (towerW + gap), y: barY + 6, w: towerW, h: barH - 12 }));
        buttons.push({ kind: 'wave', x: g.w - pad - waveW, y: barY + 6, w: waveW, h: barH - 12 });
        return { portrait, cell, ox, oy, barH, barY, toScreen, cellAt, buttons };
    };

    const sound = (type) => { try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play(type); } catch (e) { /* optional */ } };

    // ---------- game rules ----------
    const startWave = (g, early = false) => {
        const d = g.data;
        if (d.phase !== 'build') return;
        if (early && d.timer > 1) {
            const bonus = Math.floor(d.timer) * 3;
            d.gold += bonus;
            d.note = { text: `+${bonus} 🪙 for starting early`, left: 1.6 };
        }
        d.wave++;
        d.phase = 'wave';
        d.spawn = waveList(d.wave);
        d.spawnTimer = 0.4;
        d.banner = { text: d.wave % 5 === 0 ? `Wave ${d.wave}: RANSOMWARE BOSS!` : `Wave ${d.wave}`, left: 1.8 };
        sound(d.wave % 5 === 0 ? 'powerup' : 'whoosh');
    };

    const waveCleared = (g) => {
        const d = g.data;
        d.phase = 'build';
        d.timer = Math.max(6, 11 - d.wave * 0.25);
        const bonus = 20 + d.wave * 5;
        d.gold += bonus;
        g.addScore(50 * d.wave);
        d.banner = { text: `Wave ${d.wave} cleared! +${bonus} 🪙`, left: 2 };
        sound('success');
    };

    const hurt = (g, e, dmg) => {
        if (e.hp <= 0) return;
        e.hp -= dmg;
        e.hit = 0.1;
        if (e.hp > 0) return;
        const d = g.data;
        const base = ENEMIES[e.type];
        d.gold += base.reward;
        d.killed++;
        const L = layout(g);
        const p = pointAt(e.d);
        const sp = L.toScreen(p.x, p.y);
        g.addScore(base.reward * 2, sp.x, sp.y - L.cell * 0.4, '#fde68a');
        g.fx.burst(sp.x, sp.y, base.color, base.boss ? 44 : 14, base.boss ? 280 : 160);
        if (base.boss) {
            g.fx.shake = 0.5;
            g.fx.float('Ransomware destroyed!', sp.x, sp.y - L.cell, '#fca5a5', 20);
            sound('victory');
        } else if (d.t - d.lastPop > 0.12) {
            d.lastPop = d.t;
            sound('pop');
        }
    };

    const impact = (g, sh, p) => {
        const d = g.data;
        const T = TOWERS[sh.type];
        const sp = layout(g).toScreen(p.x, p.y);
        if (T.splash) {
            for (const e of d.enemies) {
                const q = pointAt(e.d);
                if (Math.hypot(q.x - p.x, q.y - p.y) <= T.splash) hurt(g, e, sh.damage);
            }
            g.fx.burst(sp.x, sp.y, T.color, 10, 150);
        } else if (sh.target && sh.target.hp > 0) {
            if (T.slow) sh.target.slowFor = T.slow;
            hurt(g, sh.target, sh.damage);
            g.fx.burst(sp.x, sp.y, T.color, 5, 90);
        }
    };

    // Tap hints ("Build beside the cable", "Need 50 🪙"...): only the newest one
    // stays on screen, so quick taps don't pile up overlapping messages
    const hint = (g, text, x, y) => {
        const list = g.fx.floats;
        if (Array.isArray(list)) {
            for (let i = list.length - 1; i >= 0; i--) if (list[i].hint) list.splice(i, 1);
        }
        g.fx.float(text, x, y, text === 'Fully upgraded' ? '#cbd5e1' : '#fca5a5', 14);
        if (Array.isArray(list) && list.length) list[list.length - 1].hint = true;
    };

    const upgrade = (g, t, sp) => {
        const d = g.data;
        d.showRange = { c: t.c, r: t.r, left: 1.6 };
        if (t.level >= 3) {
            hint(g, 'Fully upgraded', sp.x, sp.y);
            return;
        }
        const cost = upgradeCost(t);
        if (d.gold < cost) {
            hint(g, `Upgrade costs ${cost} 🪙`, sp.x, sp.y);
            return;
        }
        d.gold -= cost;
        t.level++;
        g.fx.float(`Level ${t.level}!`, sp.x, sp.y - 10, '#fde68a', 16);
        g.fx.burst(sp.x, sp.y, TOWERS[t.type].color, 18, 160);
        sound('powerup');
    };

    // ---------- drawing helpers ----------
    const rr = (ctx, x, y, w, h, r) => g_draw.roundRect(ctx, x, y, w, h, r);
    let g_draw = null;
    const text = (ctx, str, x, y, size, color, weight = 800, align = 'center') => {
        ctx.font = `${weight} ${Math.max(9, Math.round(size))}px ${FONT}`;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;
        ctx.fillText(str, x, y);
    };

    const def = {
        key: 'tower-defense',
        id: 'firewall-defense-modal',
        title: 'Firewall Defense',
        icon: '🛡️',
        color: '#f97316',
        tagline: 'Answer questions to earn gold, build defences and keep the malware away from your server.',
        howTo: [
            'Malware crawls along the cable to your <b>server</b>. Tap an empty square beside the cable to <b>build</b> the tower chosen in the bar below.',
            '<b>Answer the questions above</b> to earn gold. Three right in a row <b>overclocks</b> every tower.',
            'Tap a tower to <b>upgrade</b> it. A ransomware boss attacks every fifth wave. How many waves can you survive?'
        ],
        keys: '1-4 answer · ← → choose a tower · Space sends the next wave early · P to pause',
        touch: 'Tap an answer above, then tap the map to build',
        lives: 10,
        tapAnswers: true,
        showWhy: true,
        wrongCostsLife: false,
        nextDelay: 0.5,
        wrongDelay: 3.4,

        setup(g) {
            g_draw = g.draw;
            g.data = {
                gold: 100, wave: 0, phase: 'build', timer: 12,
                towers: [], enemies: [], shots: [], spawn: [], spawnTimer: 0,
                selected: 'firewall', overclock: 0, showRange: null, banner: null, note: null,
                killed: 0, t: 0, lastPop: 0
            };
        },

        idle(g, dt) {
            if (g.data) g.data.t = (g.data.t || 0) + dt;
        },

        onAnswer(g, q, ok) {
            const d = g.data;
            if (!ok) return;
            const pay = 20 + 5 * Math.min(4, Math.max(0, g.streak - 1));
            d.gold += pay;
            d.note = { text: `+${pay} 🪙 for a right answer`, left: 1.5 };
            if (g.streak > 0 && g.streak % 3 === 0) {
                d.overclock = 6;
                d.banner = { text: '⚡ OVERCLOCK! Towers fire twice as fast', left: 1.8 };
                sound('powerup');
            }
        },

        input(g, act, down) {
            if (!down) return;
            const d = g.data;
            if (act.startsWith('pick')) {
                if (g.q && !g.q.done) g.answer(Number(act.slice(4)));
            } else if (act === 'left' || act === 'right') {
                const i = ORDER.indexOf(d.selected);
                d.selected = ORDER[(i + (act === 'left' ? ORDER.length - 1 : 1)) % ORDER.length];
            } else if (act === 'fire') {
                startWave(g, true);
            }
        },

        tap(g, x, y) {
            const d = g.data;
            const L = layout(g);
            if (y >= L.barY) {
                const b = L.buttons.find(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h);
                if (!b) return;
                if (b.kind === 'tower') d.selected = b.type;
                else startWave(g, true);
                return;
            }
            const cell = L.cellAt(x, y);
            if (!cell) return;
            const sp = L.toScreen(cell.c + 0.5, cell.r + 0.5);
            const existing = d.towers.find(t => t.c === cell.c && t.r === cell.r);
            if (existing) { upgrade(g, existing, sp); return; }
            if (PATH_CELLS.has(`${cell.c},${cell.r}`)) {
                hint(g, 'Build beside the cable', sp.x, sp.y);
                return;
            }
            const T = TOWERS[d.selected];
            if (d.gold < T.cost) {
                hint(g, `Need ${T.cost} 🪙: answer questions!`, sp.x, sp.y);
                return;
            }
            d.gold -= T.cost;
            d.towers.push({ type: d.selected, c: cell.c, r: cell.r, level: 1, cool: 0, flash: 0 });
            d.showRange = { c: cell.c, r: cell.r, left: 1.6 };
            g.fx.burst(sp.x, sp.y, T.color, 12, 120);
            sound('pop');
        },

        update(g, dt) {
            const d = g.data;
            d.t += dt;
            d.overclock = Math.max(0, d.overclock - dt);
            for (const k of ['showRange', 'banner', 'note']) {
                if (d[k]) { d[k].left -= dt; if (d[k].left <= 0) d[k] = null; }
            }

            if (d.phase === 'build') {
                d.timer -= dt;
                if (d.timer <= 0) startWave(g);
            } else if (d.spawn.length) {
                d.spawnTimer -= dt;
                if (d.spawnTimer <= 0) {
                    const type = d.spawn.shift();
                    const base = ENEMIES[type];
                    const hp = Math.round(base.hp * hpScale(d.wave));
                    d.enemies.push({ type, hp, max: hp, d: 0, speed: base.speed * (1 + 0.025 * (d.wave - 1)), slowFor: 0, hit: 0, wob: Math.random() * 6 });
                    d.spawnTimer = Math.max(0.42, 1.0 - d.wave * 0.04) * (base.boss ? 2.2 : 1);
                }
            } else if (!d.enemies.length && !g.ending) {
                waveCleared(g);
            }

            for (const e of d.enemies) {
                const slow = e.slowFor > 0 ? 0.5 : 1;
                e.slowFor = Math.max(0, e.slowFor - dt);
                e.hit = Math.max(0, e.hit - dt);
                e.d += e.speed * slow * dt;
            }
            const leaked = d.enemies.filter(e => e.d >= PATH_LEN && e.hp > 0);
            if (leaked.length) {
                d.enemies = d.enemies.filter(e => e.d < PATH_LEN);
                const server = layout(g).toScreen(13.5, 6.5);
                leaked.forEach(e => {
                    const base = ENEMIES[e.type];
                    g.loseLives(base.breach || 1, server.x, server.y - 24, base.boss ? '💀 Ransomware got in!' : '💥 Breach!');
                });
            }

            const boost = d.overclock > 0 ? 2 : 1;
            for (const t of d.towers) {
                t.flash = Math.max(0, t.flash - dt);
                t.cool -= dt * boost;
                if (t.cool > 0) continue;
                const s = stats(t);
                const T = TOWERS[t.type];
                let best = null, bestScore = -Infinity;
                for (const e of d.enemies) {
                    if (e.hp <= 0) continue;
                    const p = pointAt(e.d);
                    if (Math.hypot(p.x - (t.c + 0.5), p.y - (t.r + 0.5)) > s.range) continue;
                    const score = T.strongest ? e.hp : e.d;
                    if (score > bestScore) { bestScore = score; best = e; }
                }
                if (!best) { t.cool = 0; continue; }
                t.cool = 1 / s.rate;
                t.flash = 0.12;
                d.shots.push({ x: t.c + 0.5, y: t.r + 0.5, target: best, type: t.type, damage: s.damage, speed: T.speed });
            }

            for (const sh of d.shots) {
                const alive = sh.target && sh.target.hp > 0;
                const p = alive ? pointAt(sh.target.d) : (sh.last || { x: sh.x, y: sh.y });
                sh.last = p;
                const dx = p.x - sh.x, dy = p.y - sh.y;
                const dist = Math.hypot(dx, dy);
                const step = sh.speed * dt;
                if (dist <= step + 0.12) {
                    impact(g, sh, p);
                    sh.done = true;
                } else {
                    sh.x += (dx / dist) * step;
                    sh.y += (dy / dist) * step;
                }
            }
            d.shots = d.shots.filter(s => !s.done);
            d.enemies = d.enemies.filter(e => e.hp > 0);
        },

        draw(g, ctx) {
            const d = g.data;
            if (!d || !d.towers) return; // set up by open() and by each new run
            g_draw = g.draw;
            const L = layout(g);
            const cell = L.cell;

            // background
            const bg = ctx.createLinearGradient(0, 0, 0, g.h);
            bg.addColorStop(0, '#070b18');
            bg.addColorStop(1, '#0b0f22');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, g.w, g.h);

            // build squares
            for (let c = 0; c < COLS; c++) {
                for (let r = 0; r < ROWS; r++) {
                    if (PATH_CELLS.has(`${c},${r}`)) continue;
                    const p = L.toScreen(c, r);
                    ctx.fillStyle = (c + r) % 2 ? 'rgba(99, 102, 241, 0.06)' : 'rgba(99, 102, 241, 0.035)';
                    rr(ctx, p.x + 2, p.y + 2, cell - 4, cell - 4, cell * 0.18);
                    ctx.fill();
                }
            }

            // the cable
            ctx.save();
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.beginPath();
            WAYPOINTS.forEach(([x, y], i) => { const p = L.toScreen(x, y); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
            ctx.strokeStyle = '#1a1438';
            ctx.lineWidth = cell * 0.7;
            ctx.stroke();
            ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
            ctx.lineWidth = cell * 0.7;
            ctx.setLineDash([]);
            ctx.globalAlpha = 0.35;
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#7c3aed';
            ctx.lineWidth = Math.max(2, cell * 0.08);
            ctx.setLineDash([cell * 0.25, cell * 0.35]);
            ctx.lineDashOffset = -d.t * cell * 1.2;
            ctx.shadowColor = '#a78bfa';
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.restore();

            // entry and server
            const entry = L.toScreen(0.1, 1.5);
            text(ctx, '🌐', entry.x, entry.y, cell * 0.55, '#fff');
            const sv = L.toScreen(13.5, 6.5);
            ctx.save();
            const danger = g.lives <= 3;
            ctx.shadowColor = danger ? '#ef4444' : '#22d3ee';
            ctx.shadowBlur = 16 + Math.sin(d.t * 4) * 6;
            ctx.fillStyle = danger ? '#3b0a0a' : '#06283a';
            rr(ctx, sv.x - cell * 0.42, sv.y - cell * 0.42, cell * 0.84, cell * 0.84, cell * 0.16);
            ctx.fill();
            ctx.restore();
            text(ctx, '🖥️', sv.x, sv.y, cell * 0.52, '#fff');

            // range ring
            if (d.showRange) {
                const t = d.towers.find(o => o.c === d.showRange.c && o.r === d.showRange.r);
                if (t) {
                    const p = L.toScreen(t.c + 0.5, t.r + 0.5);
                    ctx.save();
                    ctx.globalAlpha = Math.min(1, d.showRange.left * 1.5) * 0.9;
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                    ctx.strokeStyle = TOWERS[t.type].color;
                    ctx.setLineDash([6, 6]);
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, stats(t).range * cell, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }
            }

            // towers
            for (const t of d.towers) {
                const T = TOWERS[t.type];
                const p = L.toScreen(t.c + 0.5, t.r + 0.5);
                const s = cell * 0.78;
                ctx.save();
                if (d.overclock > 0 || t.flash > 0) {
                    ctx.shadowColor = d.overclock > 0 ? '#fde68a' : T.color;
                    ctx.shadowBlur = d.overclock > 0 ? 16 : 10;
                }
                ctx.fillStyle = '#11162b';
                ctx.strokeStyle = T.color;
                ctx.lineWidth = Math.max(2, cell * 0.06);
                rr(ctx, p.x - s / 2, p.y - s / 2, s, s, s * 0.24);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
                text(ctx, T.icon, p.x, p.y - cell * 0.02, cell * 0.42, '#fff');
                for (let k = 0; k < t.level; k++) {
                    ctx.fillStyle = '#fde68a';
                    ctx.beginPath();
                    ctx.arc(p.x - (t.level - 1) * cell * 0.08 + k * cell * 0.16, p.y + s / 2 - cell * 0.02, Math.max(2, cell * 0.05), 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // malware
            for (const e of d.enemies) {
                const base = ENEMIES[e.type];
                const q = pointAt(e.d);
                const p = L.toScreen(q.x, q.y);
                const bob = Math.sin(d.t * 8 + e.wob) * cell * 0.03;
                const rad = cell * (base.boss ? 0.42 : 0.3);
                ctx.save();
                ctx.shadowColor = e.slowFor > 0 ? '#a78bfa' : base.color;
                ctx.shadowBlur = 12;
                ctx.fillStyle = e.hit > 0 ? '#ffffff' : (e.slowFor > 0 ? 'rgba(167, 139, 250, 0.45)' : 'rgba(15, 23, 42, 0.85)');
                ctx.beginPath();
                ctx.arc(p.x, p.y + bob, rad, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                text(ctx, base.icon, p.x, p.y + bob, rad * 1.35, '#fff');
                // health bar
                const bw = cell * (base.boss ? 0.95 : 0.66), bh = Math.max(3, cell * 0.07);
                const bx = p.x - bw / 2, by = p.y - rad - bh - 4 + bob;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
                ctx.fillRect(bx, by, bw, bh);
                ctx.fillStyle = e.hp / e.max > 0.5 ? '#34d399' : e.hp / e.max > 0.25 ? '#fbbf24' : '#ef4444';
                ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.max), bh);
            }

            // shots
            for (const sh of d.shots) {
                const p = L.toScreen(sh.x, sh.y);
                ctx.save();
                ctx.fillStyle = TOWERS[sh.type].color;
                ctx.shadowColor = TOWERS[sh.type].color;
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(p.x, p.y, Math.max(2.5, cell * (sh.type === 'patch' ? 0.12 : 0.08)), 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // status (top-left)
            const fs = Math.max(13, Math.min(20, cell * 0.36));
            ctx.save();
            ctx.fillStyle = 'rgba(6, 9, 19, 0.72)';
            const status = d.phase === 'build'
                ? `Wave ${d.wave + 1} in ${Math.max(0, Math.ceil(d.timer))}s`
                : `Wave ${d.wave} · ${d.enemies.length + d.spawn.length} left`;
            ctx.font = `800 ${fs}px ${FONT}`;
            const goldText = `🪙 ${d.gold}`;
            const w1 = ctx.measureText(goldText).width;
            ctx.font = `700 ${fs * 0.8}px ${FONT}`;
            const w2 = ctx.measureText(status).width;
            rr(ctx, 6, 6, w1 + w2 + 34, fs + 14, 10);
            ctx.fill();
            ctx.restore();
            text(ctx, goldText, 16, 6 + (fs + 14) / 2, fs, '#fde68a', 800, 'left');
            text(ctx, status, 28 + w1, 6 + (fs + 14) / 2, fs * 0.8, '#cbd5e1', 700, 'left');
            if (d.overclock > 0) text(ctx, `⚡ Overclock ${Math.ceil(d.overclock)}s`, 12, 6 + fs + 26, fs * 0.8, '#fde68a', 800, 'left');
            if (d.note) {
                ctx.save();
                ctx.globalAlpha = Math.min(1, d.note.left * 2);
                text(ctx, d.note.text, 12, 6 + fs + (d.overclock > 0 ? 48 : 26), fs * 0.75, '#6ee7b7', 700, 'left');
                ctx.restore();
            }
            if (d.banner) {
                ctx.save();
                ctx.globalAlpha = Math.min(1, d.banner.left * 2);
                const bs = Math.max(18, Math.min(34, g.w * 0.045));
                ctx.font = `800 ${bs}px ${FONT}`;
                const bw = ctx.measureText(d.banner.text).width + 40;
                ctx.fillStyle = 'rgba(6, 9, 19, 0.78)';
                rr(ctx, g.w / 2 - bw / 2, L.barY / 2 - bs, bw, bs * 2, bs);
                ctx.fill();
                text(ctx, d.banner.text, g.w / 2, L.barY / 2, bs, '#fff');
                ctx.restore();
            }

            // build bar
            ctx.fillStyle = 'rgba(10, 14, 30, 0.96)';
            ctx.fillRect(0, L.barY, g.w, L.barH);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
            ctx.fillRect(0, L.barY, g.w, 1);
            for (const b of L.buttons) {
                if (b.kind === 'tower') {
                    const T = TOWERS[b.type];
                    const sel = d.selected === b.type;
                    const afford = d.gold >= T.cost;
                    ctx.save();
                    ctx.fillStyle = sel ? 'rgba(99, 102, 241, 0.25)' : 'rgba(148, 163, 184, 0.08)';
                    ctx.strokeStyle = sel ? T.color : 'rgba(148, 163, 184, 0.25)';
                    ctx.lineWidth = sel ? 2.5 : 1;
                    rr(ctx, b.x, b.y, b.w, b.h, 12);
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                    const roomy = b.w > 96;
                    const iconSize = Math.min(b.h * 0.42, 26);
                    if (roomy) {
                        text(ctx, T.icon, b.x + 8 + iconSize / 2, b.y + b.h / 2, iconSize, '#fff');
                        text(ctx, T.name, b.x + 14 + iconSize, b.y + b.h * 0.34, Math.min(14, b.h * 0.24), '#e2e8f0', 700, 'left');
                        text(ctx, `${T.cost} 🪙`, b.x + 14 + iconSize, b.y + b.h * 0.7, Math.min(13, b.h * 0.22), afford ? '#fde68a' : '#f87171', 800, 'left');
                    } else {
                        text(ctx, T.icon, b.x + b.w / 2, b.y + b.h * 0.38, iconSize, '#fff');
                        text(ctx, String(T.cost), b.x + b.w / 2, b.y + b.h * 0.78, Math.min(12, b.h * 0.22), afford ? '#fde68a' : '#f87171', 800);
                    }
                } else {
                    const ready = d.phase === 'build';
                    ctx.save();
                    ctx.fillStyle = ready ? '#ea580c' : 'rgba(148, 163, 184, 0.1)';
                    if (ready) { ctx.shadowColor = '#f97316'; ctx.shadowBlur = 12; }
                    rr(ctx, b.x, b.y, b.w, b.h, 12);
                    ctx.fill();
                    ctx.restore();
                    const label = ready ? `▶ Send wave ${d.wave + 1}` : `Wave ${d.wave}`;
                    text(ctx, label, b.x + b.w / 2, b.y + b.h * (ready ? 0.38 : 0.5), Math.min(14, b.h * 0.25), ready ? '#fff' : '#94a3b8', 800);
                    if (ready) text(ctx, `${Math.max(0, Math.ceil(d.timer))}s · bonus gold`, b.x + b.w / 2, b.y + b.h * 0.72, Math.min(11, b.h * 0.2), '#fed7aa', 700);
                }
            }
        }
    };

    const api = ArcadeKit.create(def);
    // In a live class game (LiveGame.js) it starts straight away
    const open = api.open;
    api.inClass = false;
    api.open = () => { open(); if (api.inClass) api.start(); };
    return api;
})();
