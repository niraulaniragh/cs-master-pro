/**
 * ByteArena.js - "Byte Arena", a top-down arena battle. The secret game.
 *
 * No questions here: it's a break, so it gives no XP and isn't counted with
 * the revision games. It isn't listed anywhere: see "secret way in" at
 * the end of this file.
 *
 * All robots, names, maps, drawings and sounds are original and made in code.
 *
 * Modes:      gems  Data Grab, 3 v 3: hold 10 bits for 15 seconds
 *             ball  Core Ball, 3 v 3: first to 3 goals
 *             team  Knockouts, 3 v 3: first to 10
 *             solo  Last one standing: 8 robots and a shrinking safe area
 * Our twists: Blink (a jump that passes through walls) and system events, which
 *             change the rules for a moment. Winning earns trophies, and trophies
 *             unlock more robots.
 * Controls:   WASD or arrows move, Space shoots, E is the Super, Q blinks.
 *             No mouse or touchpad needed. Phones use two thumb sticks.
 *
 * Distances are in map tiles and times are in seconds.
 */
const ByteArena = (() => {
    'use strict';

    // ---------- robots ----------
    const BOTS = {
        ping: {
            name: 'Ping', role: 'Quick scout', color: '#ffb703', dark: '#b87900',
            hp: 100, speed: 4.5, range: 7, reload: 1.25, stats: [2, 5, 3],
            attack: 'Three fast shots in a row', ult: 'Broadcast: shots in every direction'
        },
        firewall: {
            name: 'Firewall', role: 'Heavy tank', color: '#fb5607', dark: '#a83200',
            hp: 150, speed: 3.7, range: 3.9, reload: 1.65, stats: [5, 2, 4],
            attack: 'A wide blast, strongest up close', ult: 'Lockdown: a shield, and a shockwave that pushes robots back'
        },
        stack: {
            name: 'Stack', role: 'Bomb thrower', color: '#c77dff', dark: '#7b2cbf',
            hp: 95, speed: 4, range: 6.4, reload: 1.3, stats: [2, 3, 4],
            attack: 'Lobs a bomb over walls', ult: 'Overflow: five bombs that also break walls'
        },
        kernel: {
            name: 'Kernel', role: 'Long-range sniper', color: '#ff5d8f', dark: '#b0214f',
            hp: 88, speed: 4, range: 8.6, reload: 1.7, stats: [1, 3, 5],
            attack: 'One strong shot, better from far away', ult: 'Root access: a beam that goes through robots and walls'
        },
        patch: {
            name: 'Patch', role: 'Healer', color: '#80ed99', dark: '#2d8a4e', unlock: 20,
            hp: 118, speed: 4.05, range: 5.4, reload: 1.35, stats: [3, 3, 3],
            attack: 'A pulse that hurts enemies and repairs teammates', ult: 'Repair station: heals your side while you stand near it'
        },
        router: {
            name: 'Router', role: 'Trick shooter', color: '#e9ecef', dark: '#8d99ae', unlock: 50,
            hp: 94, speed: 4.15, range: 9.5, reload: 1.3, stats: [2, 4, 3],
            attack: 'Two shots that bounce off walls', ult: 'Flood: nine bouncing shots at once'
        },
        proxy: {
            name: 'Proxy', role: 'Builder', color: '#c69c6d', dark: '#7f5539', unlock: 90,
            hp: 108, speed: 3.95, range: 7, reload: 1.5, stats: [3, 3, 3],
            attack: 'A shot that curves towards robots', ult: 'Sentry: builds a turret that fights for you'
        },
        glitch: {
            name: 'Glitch', role: 'Assassin', color: '#00f5d4', dark: '#00917c', unlock: 140,
            hp: 112, speed: 4.7, range: 2.8, reload: 1.35, stats: [3, 5, 4],
            attack: 'Dashes forward and hits everyone in the way', ult: 'Ambush: jumps behind the nearest robot and strikes'
        }
    };
    const IDS = Object.keys(BOTS);
    const MODES = {
        gems: { name: 'Data Grab', note: '3 v 3. Hold 10 bits for 15 seconds' },
        ball: { name: 'Core Ball', note: '3 v 3. First to 3 goals' },
        team: { name: 'Knockouts', note: '3 v 3. First to 10 knockouts' },
        solo: { name: 'Last one standing', note: '8 robots, no team, one winner' }
    };
    const NAMES = ['Bitsy', 'Nibble', 'Cache', 'Modem', 'Pixel', 'Router', 'Codec', 'Vector', 'Buffer', 'Daemon', 'Syntax', 'Parity', 'Widget', 'Cobalt'];
    const LEVELS = {
        easy: { label: 'Easy', think: 0.34, error: 0.34, react: 0.6, dmg: 0.6, smart: 0.2 },
        normal: { label: 'Normal', think: 0.24, error: 0.19, react: 0.36, dmg: 0.8, smart: 0.55 },
        hard: { label: 'Hard', think: 0.16, error: 0.09, react: 0.2, dmg: 1, smart: 0.95 }
    };
    const EVENTS = [
        { id: 'overclock', name: 'Overclock', note: 'Everyone reloads twice as fast' },
        { id: 'turbo', name: 'Turbo', note: 'Everyone moves faster' },
        { id: 'blackout', name: 'Blackout', note: "You can't see far" },
        { id: 'repair', name: 'Auto-repair', note: 'Everyone heals, even in a fight' }
    ];
    const FLOOR = 0, WALL = 1, BUSH = 2, CRATE = 3, COOL = 4, GOAL = 5;
    const R = 0.38, AMMO = 3, BLINK_CD = 5, BLINK_LEN = 3.2;
    const TEAM_GOAL = 10, TIME = { team: 150, gems: 210, ball: 150 }, BITS = 10, HOLD = 15, GOALS = 3, EVENT_GAP = 20, EVENT_LEN = 8;
    const TEAM_COLORS = ['#4cc9f0', '#ff4d4d'];
    const SOLO_TROPHIES = [0, 10, 8, 6, 4, 2, 0, -2, -3];

    // ---------- helpers ----------
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const shuffled = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const user = () => { try { return (typeof Auth !== 'undefined' && Auth.getCurrentUser && Auth.getCurrentUser()?.username) || 'Guest'; } catch (e) { return 'Guest'; } };
    const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
    const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } };
    const statsKey = () => `csmaster_bytearena_${user()}`;

    // ---------- sound (made with Web Audio, follows the site's sound switch) ----------
    let audio = null;
    const beep = (f0, f1, len, type = 'square', vol = 0.05) => {
        try {
            if (typeof SoundFX !== 'undefined' && SoundFX.enabled === false) return;
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            if (audio.state === 'suspended') audio.resume();
            const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
            o.type = type;
            o.frequency.setValueAtTime(f0, t);
            o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
            g.gain.setValueAtTime(vol, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + len);
            o.connect(g); g.connect(audio.destination);
            o.start(t); o.stop(t + len);
        } catch (e) { /* sound is optional */ }
    };
    const SND = {
        shot: () => beep(620, 240, 0.08), hit: () => beep(300, 180, 0.06, 'triangle', 0.09), hurt: () => beep(170, 80, 0.12, 'sawtooth', 0.06),
        boom: () => beep(150, 40, 0.28, 'sawtooth', 0.08), ko: () => { beep(520, 780, 0.1, 'square', 0.06); setTimeout(() => beep(780, 1180, 0.14, 'square', 0.06), 90); },
        blink: () => beep(300, 1300, 0.13, 'sine', 0.09), ult: () => beep(180, 900, 0.32, 'sawtooth', 0.07), chip: () => beep(880, 1320, 0.09, 'sine', 0.08),
        event: () => { beep(440, 440, 0.12, 'square', 0.05); setTimeout(() => beep(660, 660, 0.18, 'square', 0.05), 140); }, empty: () => beep(120, 100, 0.05, 'square', 0.03), tick: () => beep(520, 520, 0.09, 'square', 0.05), go: () => beep(780, 1040, 0.25, 'square', 0.06),
        goal: () => { beep(520, 780, 0.15, 'square', 0.07); setTimeout(() => beep(780, 1560, 0.3, 'square', 0.07), 140); }, kick: () => beep(260, 90, 0.12, 'triangle', 0.12), heal: () => beep(660, 990, 0.12, 'sine', 0.05)
    };

    // ---------- map ----------
    // One quarter is random and mirrored, so no corner is better than another
    const makeMap = (w, h, crates) => {
        for (let tries = 0; tries < 60; tries++) {
            const g = Array.from({ length: h }, () => new Array(w).fill(FLOOR));
            const put = (x, y, v) => {
                if (x < 0 || y < 0 || x >= w || y >= h) return;
                [[x, y], [w - 1 - x, y], [x, h - 1 - y], [w - 1 - x, h - 1 - y]].forEach(([a, b]) => { g[b][a] = v; });
            };
            const shapes = [[[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]]];
            const area = w * h;
            const scatter = (n, v, gap) => {
                for (let i = 0; i < n; i++) {
                    const x = Math.floor(rand(1, w / 2 - 1)), y = Math.floor(rand(1, h / 2 - 1));
                    pick(shapes).forEach(([dx, dy]) => { if (!gap || g[y + dy]?.[x + dx] === FLOOR) put(x + dx, y + dy, v); });
                }
            };
            scatter(Math.round(area / 95), WALL);
            scatter(Math.round(area / 85), BUSH, true);
            if (Math.random() < 0.7) scatter(Math.round(area / 330), COOL, true);
            for (let i = 0; i < crates; i++) {
                const x = Math.floor(rand(2, w / 2)), y = Math.floor(rand(2, h / 2));
                if (g[y][x] === FLOOR) put(x, y, CRATE);
            }
            // border
            for (let x = 0; x < w; x++) { g[0][x] = WALL; g[h - 1][x] = WALL; }
            for (let y = 0; y < h; y++) { g[y][0] = WALL; g[y][w - 1] = WALL; }
            // keep the starting places and the middle clear
            spawnTiles(w, h).concat([[Math.floor(w / 2), Math.floor(h / 2)]]).forEach(([sx, sy]) => {
                for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
                    const x = sx + dx, y = sy + dy;
                    if (x > 0 && y > 0 && x < w - 1 && y < h - 1) g[y][x] = FLOOR;
                }
            });
            // every open tile must be reachable from the middle
            const seen = flood(g, Math.floor(w / 2), Math.floor(h / 2));
            let open = 0, reached = 0;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] !== WALL && g[y][x] !== COOL) { open++; if (seen[y * w + x]) reached++; }
            if (reached === open) return g;
            if (tries > 40) {
                for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (g[y][x] !== WALL && g[y][x] !== COOL && !seen[y * w + x]) g[y][x] = WALL;
                return g;
            }
        }
        return null;
    };
    const spawnTiles = (w, h) => {
        const a = 3, cx = Math.floor(w / 2), cy = Math.floor(h / 2);
        return [[a, a], [w - 1 - a, a], [a, h - 1 - a], [w - 1 - a, h - 1 - a], [cx, a], [cx, h - 1 - a], [a, cy], [w - 1 - a, cy]];
    };
    const flood = (g, sx, sy) => {
        const w = g[0].length, h = g.length, seen = new Uint8Array(w * h), q = [[sx, sy]];
        seen[sy * w + sx] = 1;
        while (q.length) {
            const [x, y] = q.pop();
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
                const a = x + dx, b = y + dy;
                if (a < 0 || b < 0 || a >= w || b >= h || seen[b * w + a] || g[b][a] === WALL || g[b][a] === COOL) return;
                seen[b * w + a] = 1; q.push([a, b]);
            });
        }
        return seen;
    };

    // ---------- game state ----------
    let G = null;           // the match being played
    let ui = null;          // the window and its parts
    let raf = 0, lastT = 0;
    const choice = { bot: 'ping', mode: 'gems', level: 'normal' };
    const input = { keys: {}, tap: 0, move: null, aim: null, touch: false };

    const tile = (x, y) => (x < 0 || y < 0 || x >= G.w || y >= G.h) ? WALL : G.map[Math.floor(y)][Math.floor(x)];
    const solidTile = (x, y) => { const t = tile(x, y); return t === WALL || t === CRATE || t === GOAL; };   // stops shots
    const blocked = (x, y) => solidTile(x, y) || tile(x, y) === COOL;                                         // stops robots
    const free = (x, y, r = R) => !blocked(x - r, y - r) && !blocked(x + r, y - r) && !blocked(x - r, y + r) && !blocked(x + r, y + r);
    const sees = (a, b) => {  // is the straight line between two points clear of walls?
        const d = dist(a, b), n = Math.ceil(d / 0.25);
        for (let i = 1; i < n; i++) if (solidTile(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
        return true;
    };
    const event = (id) => !!(G.event && G.event.id === id);
    const enemies = (a, b) => a !== b && a.team !== b.team;
    const isPlayer = (f) => f === G.me;
    const carries = (f) => !!(G.ball && G.ball.carrier === f);
    const trophies = () => load(statsKey(), {}).trophies || 0;
    const isOpen = (id) => { const s = load(statsKey(), {}); return Math.max(s.top || 0, s.trophies || 0) >= (BOTS[id].unlock || 0); };   // stays open if trophies drop later
    // Robots in a coil patch are hidden until someone is close or they attack
    const canSpot = (a, b) => {
        if (b.dead) return false;
        const d = dist(a, b);
        if (event('blackout') && d > 4.6) return false;
        return tile(b.x, b.y) !== BUSH || d < 2.1 || b.shown > 0;
    };
    const safeBox = () => G.mode === 'solo' ? { x0: G.zone, y0: G.zone, x1: G.w - G.zone, y1: G.h - G.zone } : { x0: 0, y0: 0, x1: G.w, y1: G.h };
    const isSafe = (x, y, pad = 0) => { const s = safeBox(); return x > s.x0 + pad && x < s.x1 - pad && y > s.y0 + pad && y < s.y1 - pad; };

    const makeFighter = (id, team, name, spot) => {
        const b = BOTS[id];
        return {
            id, b, team, name, x: spot[0] + 0.5, y: spot[1] + 0.5, home: spot, vx: 0, vy: 0, kx: 0, ky: 0, face: Math.PI / 2,
            max: b.hp, hp: b.hp, power: 1, chips: 0, ammo: AMMO, load: 0, wait: 0, queue: [], ult: 0, blink: 0, shield: 0, dead: false, back: 0,
            calm: 0, shown: 0, flash: 0, step: 0, kos: 0, dealt: 0, healed: 0, bits: 0, goals: 0, dash: null,
            ai: { t: rand(0, 0.3), path: [], goal: null, target: null, since: 0, side: pick([-1, 1]), roam: null }
        };
    };

    const newMatch = () => {
        const solo = choice.mode === 'solo';
        const w = solo ? 34 : 25, h = solo ? 34 : 31;
        G = {
            mode: choice.mode, level: LEVELS[choice.level], w, h, map: makeMap(w, h, solo ? 7 : 0), t: 0, over: false, endIn: 0, result: null,
            fighters: [], shots: [], bombs: [], beams: [], chips: [], crates: new Map(), parts: [], floats: [], rings: [], feed: [], shake: 0,
            zone: 0, event: null, nextEvent: EVENT_GAP, lastEvent: '', score: [0, 0], cam: { x: w / 2, y: h / 2 }, me: null, paused: false,
            intro: 3, bits: [], nextBit: 1, hold: null, ball: null, sentries: [], stations: [], banner: null, restart: 0
        };
        const names = shuffled(NAMES);
        if (solo) {
            const spots = shuffled(spawnTiles(w, h));
            G.fighters = spots.map((s, i) => makeFighter(i ? pick(IDS) : choice.bot, i, i ? names[i] : 'You', s));
        } else {
            const cx = Math.floor(w / 2);
            const mine = shuffled(IDS.filter(i => i !== choice.bot)), theirs = shuffled(IDS);
            const row = (y) => [[cx, y], [cx - 4, y], [cx + 4, y]];
            G.fighters = row(h - 3).map((s, i) => makeFighter(i ? mine[i - 1] : choice.bot, 0, i ? names[i] : 'You', s))
                .concat(row(2).map((s, i) => makeFighter(theirs[i], 1, names[5 + i], s)));
            G.fighters.forEach(f => {
                for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
                    const x = f.home[0] + dx, y = f.home[1] + dy;
                    if (x > 0 && y > 0 && x < w - 1 && y < h - 1) G.map[y][x] = FLOOR;
                }
            });
            if (G.mode === 'ball') {
                for (let x = cx - 3; x <= cx + 3; x++) for (const y of [1, 2, 3, h - 4, h - 3, h - 2]) G.map[y][x] = FLOOR;
                for (let x = cx - 2; x <= cx + 2; x++) { G.map[0][x] = GOAL; G.map[h - 1][x] = GOAL; }
                resetBall();
            }
        }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (G.map[y][x] === CRATE) G.crates.set(y * w + x, { hp: 60, flash: 0 });
        G.me = G.fighters[0];
        G.cam.x = G.me.x; G.cam.y = G.me.y;
    };

    const resetBall = () => { G.ball = { x: G.w / 2, y: G.h / 2, vx: 0, vy: 0, carrier: null, by: null, lock: 0, spin: 0 }; };
    const goalOf = (team) => ({ x: G.w / 2, y: team === 0 ? 0.5 : G.h - 0.5 });     // where this team scores
    const sideOf = (team) => ({ x: G.w / 2, y: team === 0 ? G.h - 4 : 4 });          // this team's own end
    const bitsOf = (team) => G.fighters.reduce((n, f) => n + (f.team === team ? f.bits : 0), 0);

    // ---------- effects ----------
    const burst = (x, y, color, n = 10, v = 4) => {
        if (calm()) n = Math.min(n, 4);
        for (let i = 0; i < n && G.parts.length < 260; i++) {
            const a = rand(0, 6.28), s = rand(0.3, 1) * v;
            G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(0.25, 0.6), r: rand(0.05, 0.13), color });
        }
    };
    const float = (text, x, y, color = '#fff', size = 0.42) => { if (G.floats.length < 40) G.floats.push({ text, x: x + rand(-0.2, 0.2), y, color, size, t: 0 }); };
    const ring = (x, y, r, color) => G.rings.push({ x, y, r, color, t: 0 });
    const banner = (text, sub = '') => { G.banner = { text, sub, t: 0 }; };
    const heal = (f, n) => {
        if (f.dead || f.hp >= f.max) return;
        f.hp = Math.min(f.max, f.hp + n);
        if (n >= 4) float(`+${Math.round(n)}`, f.x, f.y - 0.7, '#8dffb0', 0.36);
    };
    const shake = (v) => { if (!calm()) G.shake = Math.max(G.shake, v); };

    // ---------- damage ----------
    const hurt = (f, dmg, by) => {
        if (f.dead || G.over) return;
        if (f.shield > 0) { if (by && isPlayer(by)) float('Blocked', f.x, f.y - 0.7, '#cfe8ff', 0.34); return; }
        if (by) {
            dmg *= by.power;
            if (by.team !== G.me.team) dmg *= G.level.dmg;
            by.dealt += dmg;
            by.ult = Math.min(1, by.ult + dmg / 130);
        }
        dmg = Math.max(1, Math.round(dmg));
        f.hp -= dmg; f.calm = 0; f.flash = 0.12;
        const near = isPlayer(f) || (by && isPlayer(by));
        if (near) float(String(dmg), f.x, f.y - 0.7, isPlayer(f) ? '#ff9b9b' : '#fff');
        if (isPlayer(f)) { SND.hurt(); shake(0.12); } else if (by && isPlayer(by)) SND.hit();
        if (f.hp <= 0) knockOut(f, by);
    };
    const knockOut = (f, by) => {
        f.dead = true; f.hp = 0; f.queue = [];
        burst(f.x, f.y, f.b.color, 26, 6); ring(f.x, f.y, 1.6, f.b.color);
        if (by) { by.kos++; if (isPlayer(by)) { SND.ko(); float('Knockout!', f.x, f.y - 1.1, '#ffd166', 0.6); shake(0.2); } }
        G.feed.unshift({ text: by ? `${by.name} knocked out ${f.name}` : `${f.name} was lost to the corruption`, t: 0 });
        G.feed.length = Math.min(G.feed.length, 3);
        for (; f.bits > 0; f.bits--) G.bits.push({ x: f.x, y: f.y, vx: rand(-3, 3), vy: rand(-3, 3), t: 0 });
        if (carries(f)) dropBall(f, 0, 0);
        f.dash = null;
        if (G.mode === 'solo') {
            const n = 1 + Math.floor(f.chips / 2);
            for (let i = 0; i < n; i++) dropChip(f.x + rand(-0.5, 0.5), f.y + rand(-0.5, 0.5));
            const left = G.fighters.filter(q => !q.dead);
            if (isPlayer(f)) finish(left.length + 1);
            else if (left.length === 1 && left[0] === G.me) finish(1);
        } else {
            f.back = G.mode === 'team' ? 3 : 4;
            if (G.mode === 'team') {
                const side = 1 - f.team;
                G.score[side]++;
                if (G.score[side] >= TEAM_GOAL || G.t >= TIME.team) finish(G.score[0] > G.score[1] ? 1 : 2);
            }
        }
    };
    // place: 1 is a win. In team games 2 is a loss and 0 a draw; in solo it's the finishing position
    const finish = (place) => {
        if (G.over) return;
        G.over = true; G.endIn = 1.8; G.result = place;
        const solo = G.mode === 'solo', s = { played: 0, wins: 0, kos: 0, best: 0, trophies: 0, ...load(statsKey(), {}) };
        const was = s.trophies, change = solo ? SOLO_TROPHIES[place] || 0 : place === 1 ? 8 : place === 2 ? -3 : 0;
        s.played++; s.kos += G.me.kos; s.best = Math.max(s.best, G.me.kos); s.trophies = Math.max(0, was + change);
        if (place === 1) s.wins++;
        save(statsKey(), s);
        G.trophies = { now: s.trophies, change: s.trophies - was, opened: IDS.filter(id => BOTS[id].unlock > was && BOTS[id].unlock <= s.trophies && BOTS[id].unlock > (s.top || 0)) };
        save(statsKey(), { ...s, top: Math.max(s.top || 0, s.trophies) });
        if (!solo) banner(place === 1 ? 'Victory!' : place === 2 ? 'Defeat' : 'Draw');
        if (place === 1) SND.goal();
    };
    const dropBall = (f, a, v) => {
        const b = G.ball;
        b.carrier = null; b.by = f; b.lock = 0.35;
        b.x = f.x; b.y = f.y; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v;
    };
    const kick = (f, a) => { dropBall(f, a, 14); f.wait = 0.3; f.face = a; f.shown = 0.6; if (dist(f, G.me) < 10) SND.kick(); };
    const dropChip = (x, y) => { if (!free(x, y, 0.15)) { x = Math.floor(x) + 0.5; y = Math.floor(y) + 0.5; } G.chips.push({ x, y, t: 0 }); };
    const hitCrate = (tx, ty, dmg) => {
        const c = G.crates.get(ty * G.w + tx);
        if (!c) return;
        c.hp -= dmg; c.flash = 0.1;
        if (c.hp <= 0) {
            G.crates.delete(ty * G.w + tx); G.map[ty][tx] = FLOOR;
            burst(tx + 0.5, ty + 0.5, '#ffd166', 12); dropChip(tx + 0.5, ty + 0.5);
        }
    };
    const explode = (x, y, r, dmg, by, breaks) => {
        burst(x, y, '#ffd6a5', 14, 5); ring(x, y, r, by.b.color);
        if (dist(G.me, { x, y }) < 9) { SND.boom(); shake(0.1); }
        G.sentries.forEach(s => { if (s.team !== by.team && dist(s, { x, y }) < r + 0.4) s.hp -= dmg; });
        G.fighters.forEach(f => { if (!f.dead && enemies(by, f) && dist(f, { x, y }) < r + R * 0.6) hurt(f, dmg * (dist(f, { x, y }) < r * 0.55 ? 1 : 0.65), by); });
        for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) {
            if (Math.hypot(tx + 0.5 - x, ty + 0.5 - y) > r + 0.2) continue;
            const t = tile(tx, ty);
            if (t === CRATE) hitCrate(tx, ty, dmg);
            else if (breaks && t === WALL && tx > 0 && ty > 0 && tx < G.w - 1 && ty < G.h - 1) { G.map[ty][tx] = FLOOR; burst(tx + 0.5, ty + 0.5, '#8ea3b0', 8); }
        }
    };

    // ---------- attacks ----------
    const shot = (f, a, o) => G.shots.push({ x: f.x + Math.cos(a) * 0.45, y: f.y + Math.sin(a) * 0.45, a, by: f, left: o.range, v: o.v, dmg: o.dmg, far: o.far || 0, r: o.r || 0.12, start: o.range, bounce: o.bounce || 0, curve: o.curve || 0, heal: o.heal || 0, met: new Set() });
    const bomb = (f, x, y, o) => {
        x = clamp(x, 1.2, G.w - 1.2); y = clamp(y, 1.2, G.h - 1.2);
        G.bombs.push({ x0: f.x, y0: f.y, x, y, t: 0, len: 0.35 + dist(f, { x, y }) * 0.075 + (o.late || 0), r: o.r, dmg: o.dmg, breaks: o.breaks, by: f });
    };
    const attack = (f, a, reach) => {
        if (f.dead || f.wait > 0 || G.over || f.dash) return false;
        if (carries(f)) { kick(f, a); return true; }
        if (f.ammo < 1) return false;
        f.ammo--; f.face = a; f.shown = 0.9; f.calm = 0;
        if (f.id === 'ping') { f.queue = [0, 0.09, 0.18].map(t => ({ t, a })); f.wait = 0.34; }
        if (f.id === 'firewall') { for (let i = -3; i <= 3; i++) shot(f, a + i * 0.1 + rand(-0.03, 0.03), { v: 11, dmg: 6.5, range: f.b.range * rand(0.88, 1) }); f.wait = 0.45; }
        if (f.id === 'stack') { const d = clamp(reach || f.b.range, 1, f.b.range); bomb(f, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, { r: 1.35, dmg: 39 }); f.wait = 0.5; }
        if (f.id === 'kernel') { shot(f, a, { v: 17, dmg: 26, far: 14, range: f.b.range, r: 0.15 }); f.wait = 0.55; }
        if (f.id === 'patch') { for (let i = -2; i <= 2; i++) shot(f, a + i * 0.13, { v: 10, dmg: 8, range: f.b.range, r: 0.16, heal: 7 }); f.wait = 0.45; }
        if (f.id === 'router') { shot(f, a - 0.05, { v: 13.5, dmg: 16, range: f.b.range, bounce: 3 }); shot(f, a + 0.05, { v: 13.5, dmg: 16, range: f.b.range, bounce: 3 }); f.wait = 0.4; }
        if (f.id === 'proxy') { shot(f, a, { v: 10.5, dmg: 27, range: f.b.range, r: 0.18, curve: 1.7 }); f.wait = 0.5; }
        if (f.id === 'glitch') { f.dash = { a, left: f.b.range, met: new Set() }; f.wait = 0.35; }
        if (isPlayer(f)) SND.shot();
        return true;
    };
    const ultimate = (f, a, reach) => {
        if (f.dead || f.ult < 1 || G.over || carries(f)) return false;
        const prey = f.id === 'glitch' && G.fighters.filter(q => !q.dead && enemies(f, q) && canSpot(f, q) && dist(f, q) < 8).sort((p, q) => dist(f, p) - dist(f, q))[0];
        if (f.id === 'glitch' && !prey) return false;      // nobody close enough: keep the Super
        f.ult = 0; f.face = a; f.shown = 1.4; f.calm = 0;
        ring(f.x, f.y, 1.2, '#fff');
        if (dist(f, G.me) < 10) SND.ult();
        if (f.id === 'ping') for (let i = 0; i < 16; i++) shot(f, a + i * Math.PI / 8, { v: 10, dmg: 16, range: 6.5, r: 0.15 });
        if (f.id === 'firewall') {
            f.shield = 2.6; ring(f.x, f.y, 3.2, f.b.color); shake(0.15);
            G.fighters.forEach(q => {
                const d = dist(f, q);
                if (q.dead || !enemies(f, q) || d > 3.2) return;
                hurt(q, 24, f);
                q.kx = (q.x - f.x) / (d || 1) * 13; q.ky = (q.y - f.y) / (d || 1) * 13;
            });
        }
        if (f.id === 'stack') {
            const d = clamp(reach || 5, 1.5, f.b.range + 1), x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d;
            [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].forEach(([dx, dy], i) => bomb(f, x + dx, y + dy, { r: 1.25, dmg: 26, breaks: true, late: i * 0.09 }));
        }
        if (f.id === 'patch') { G.stations.push({ x: f.x, y: f.y, team: f.team, by: f, left: 7, r: 2.7 }); heal(f, 25); }
        if (f.id === 'router') for (let i = -4; i <= 4; i++) shot(f, a + i * 0.12, { v: 13, dmg: 15, range: 12, bounce: 4, r: 0.14 });
        if (f.id === 'proxy') {
            const s = nearestOpen(f.x + Math.cos(a) * 1.2, f.y + Math.sin(a) * 1.2);
            G.sentries = G.sentries.filter(q => q.by !== f);
            G.sentries.push({ x: s[0], y: s[1], team: f.team, by: f, hp: 65, left: 18, wait: 0.5, face: a });
        }
        if (prey) {
            const back = Math.atan2(prey.y - f.y, prey.x - f.x);
            for (const d of [1, 0.8, -0.9]) { const x = prey.x + Math.cos(back) * d, y = prey.y + Math.sin(back) * d; if (free(x, y)) { burst(f.x, f.y, f.b.color, 14, 4); f.x = x; f.y = y; break; } }
            ring(f.x, f.y, 1.5, f.b.color); shake(0.1); heal(f, 25);
            G.fighters.forEach(q => { if (!q.dead && enemies(f, q) && dist(f, q) < 1.7) hurt(q, 44, f); });
            f.face = Math.atan2(prey.y - f.y, prey.x - f.x);
        }
        if (f.id === 'kernel') {
            const L = 14, ex = f.x + Math.cos(a) * L, ey = f.y + Math.sin(a) * L;
            G.beams.push({ x: f.x, y: f.y, ex, ey, t: 0, color: f.b.color }); shake(0.15);
            G.fighters.forEach(q => {
                if (q.dead || !enemies(f, q)) return;
                const t = clamp(((q.x - f.x) * Math.cos(a) + (q.y - f.y) * Math.sin(a)), 0, L);
                if (Math.hypot(f.x + Math.cos(a) * t - q.x, f.y + Math.sin(a) * t - q.y) < 0.65) hurt(q, 50, f);
            });
        }
        return true;
    };
    const blink = (f, a) => {
        if (f.dead || f.blink > 0 || G.over || carries(f)) return false;
        for (let d = BLINK_LEN; d > 0.4; d -= 0.15) {
            const x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d;
            if (x < 1 || y < 1 || x > G.w - 1 || y > G.h - 1 || !free(x, y)) continue;
            burst(f.x, f.y, '#a8f0ff', 10, 3); ring(f.x, f.y, 0.7, '#a8f0ff');
            f.x = x; f.y = y; f.blink = BLINK_CD;
            burst(x, y, '#a8f0ff', 10, 3); ring(x, y, 0.9, '#a8f0ff');
            if (isPlayer(f)) SND.blink();
            return true;
        }
        return false;
    };

    // ---------- computer players ----------
    const findPath = (f, gx, gy) => {
        const w = G.w, h = G.h, s = Math.floor(f.y) * w + Math.floor(f.x), e = Math.floor(gy) * w + Math.floor(gx);
        if (s === e) return [];
        const from = new Int32Array(w * h).fill(-1), q = [s];
        from[s] = s;
        for (let i = 0; i < q.length; i++) {
            const c = q[i];
            if (c === e) break;
            const cx = c % w, cy = (c - cx) / w;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
                const x = cx + dx, y = cy + dy, n = y * w + x;
                if (x < 0 || y < 0 || x >= w || y >= h || from[n] >= 0 || blocked(x, y)) continue;
                if (dx && dy && (blocked(cx + dx, cy) || blocked(cx, cy + dy))) continue;
                from[n] = c; q.push(n);
            }
        }
        if (from[e] < 0) return [];
        const out = [];
        for (let c = e; c !== s; c = from[c]) out.push([c % w + 0.5, Math.floor(c / w) + 0.5]);
        return out.reverse();
    };
    const nearestOpen = (x, y) => {
        x = clamp(x, 1, G.w - 2); y = clamp(y, 1, G.h - 2);
        for (let r = 0; r < 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) === r && !blocked(x + dx, y + dy)) return [Math.floor(x + dx) + 0.5, Math.floor(y + dy) + 0.5];
        }
        return [x, y];
    };
    // What the mode asks a computer player to do. must: go there even with an enemy near
    const objective = (f) => {
        if (G.mode === 'gems') {
            const mine = bitsOf(f.team), home = sideOf(f.team);
            if (f.bits && mine >= BITS && mine > bitsOf(1 - f.team)) return { x: home.x + rand(-4, 4), y: home.y, must: f.bits > 2 };
            const bit = [...G.bits].sort((a, b) => dist(f, a) - dist(f, b))[0];
            if (bit && dist(f, bit) < 13) return { x: bit.x, y: bit.y, must: dist(f, bit) < 2.5 };
            const thief = G.fighters.filter(q => !q.dead && enemies(f, q) && q.bits > 2).sort((a, b) => b.bits - a.bits)[0];
            if (thief && bitsOf(thief.team) >= BITS) return { x: thief.x, y: thief.y };
            return { x: G.w / 2 + rand(-4, 4), y: G.h / 2 + rand(-3, 3) + (f.team === 0 ? 2 : -2) };
        }
        if (G.mode === 'ball') {
            const b = G.ball, goal = goalOf(f.team), own = goalOf(1 - f.team), pals = G.fighters.filter(q => q.team === f.team && !q.dead);
            if (b.carrier === f) return { x: goal.x + rand(-1, 1), y: goal.y + (f.team === 0 ? 2 : -2), must: true };
            const rank = pals.sort((p, q) => dist(p, b) - dist(q, b)).indexOf(f);
            if (b.carrier && b.carrier.team === f.team) return { x: b.x + f.ai.side * 3, y: b.y + (f.team === 0 ? -3 : 3) };
            if (rank === 2 && dist(own, b) > 7) return { x: own.x + rand(-2, 2), y: own.y + (f.team === 0 ? -5 : 5) };
            return { x: b.x, y: b.y, must: !b.carrier && rank === 0 };
        }
        return null;
    };
    const think = (f, dt) => {
        const ai = f.ai, L = G.level;
        ai.since += dt; ai.t -= dt;
        if (ai.t <= 0) {
            ai.t = L.think * rand(0.8, 1.3);
            // who to fight: the nearest robot it can see, with a preference for weak ones
            let best = null, bestScore = 1e9;
            G.fighters.forEach(q => {
                if (q.dead || !enemies(f, q) || !canSpot(f, q)) return;
                const d = dist(f, q);
                if (d > (G.mode === 'solo' && G.t < 9 ? 4.5 : 8.8)) return;   // a calm start, so everyone can collect chips
                const score = d + q.hp / q.max * 3 + (q === ai.target ? -1.2 : 0);
                if (score < bestScore) { bestScore = score; best = q; }
            });
            if (best !== ai.target) { ai.target = best; ai.since = 0; }
            if (Math.random() < 0.12) ai.side *= -1;

            const weak = f.hp < f.max * 0.35;
            const job = objective(f);
            let goal = null;
            ai.strafe = null;
            if (!isSafe(f.x, f.y, 1.6) || (G.mode === 'solo' && !isSafe(f.x, f.y, 2.5) && Math.random() < 0.5)) {
                goal = [G.w / 2 + rand(-2, 2), G.h / 2 + rand(-2, 2)];
            } else if (job && job.must) {
                goal = [job.x, job.y];
            } else if (best && weak && dist(f, best) < 7.5) {
                // run to the open spot that is furthest from the danger
                let far = -1;
                for (let i = 0; i < 10; i++) {
                    const a = i * 0.628, x = f.x + Math.cos(a) * 4.5, y = f.y + Math.sin(a) * 4.5;
                    if (blocked(x, y) || !isSafe(x, y, 1)) continue;
                    const s = dist(best, { x, y }) + (tile(x, y) === BUSH ? 1.5 : 0) + (sees(best, { x, y }) ? 0 : 2);
                    if (s > far) { far = s; goal = [x, y]; }
                }
                if (Math.random() < L.smart * 0.5 && dist(f, best) < 4) blink(f, Math.atan2(f.y - best.y, f.x - best.x));
            } else if (best) {
                const d = dist(f, best), want = f.b.range * (f.id === 'firewall' ? 0.45 : f.id === 'glitch' ? 0.6 : 0.72), clear = f.id === 'stack' || sees(f, best);
                if (d > want + 0.6 || !clear) goal = [best.x, best.y];
                else {
                    const a = Math.atan2(best.y - f.y, best.x - f.x), back = d < want * 0.6 ? 0.9 : 0;
                    ai.strafe = a + ai.side * (Math.PI / 2 + back);
                }
                if (f.id === 'firewall' && d > 3 && d < 6 && clear && Math.random() < L.smart * 0.25) blink(f, Math.atan2(best.y - f.y, best.x - f.x));
            } else if (job) {
                goal = [job.x, job.y];
            } else {
                // nothing to fight: collect chips, open crates, or go looking
                let near = null, nd = 9;
                G.chips.forEach(c => { const d = dist(f, c); if (d < nd && isSafe(c.x, c.y, 0.5)) { nd = d; near = c; } });
                if (near) goal = [near.x, near.y];
                else {
                    ai.crate = null;
                    if (G.mode === 'solo') G.crates.forEach((c, k) => {
                        const p = { x: k % G.w + 0.5, y: Math.floor(k / G.w) + 0.5 }, d = dist(f, p);
                        if (d < nd && isSafe(p.x, p.y, 1)) { nd = d; ai.crate = p; }
                    });
                    if (ai.crate) { if (nd > Math.min(f.b.range * 0.7, 4)) goal = nearestOpen(ai.crate.x, ai.crate.y); }
                    else {
                        if (!ai.roam || dist(f, { x: ai.roam[0], y: ai.roam[1] }) < 1.5 || !isSafe(ai.roam[0], ai.roam[1], 2) || Math.random() < 0.02) {
                            const s = safeBox(), foes = G.fighters.filter(q => !q.dead && enemies(f, q)), foe = foes.length ? pick(foes) : null;
                            ai.roam = foe && Math.random() < (G.t < 12 ? 0 : 0.5) ? nearestOpen(foe.x + rand(-4, 4), foe.y + rand(-4, 4))
                                : nearestOpen(rand(s.x0 + 3, Math.max(s.x0 + 3.1, s.x1 - 3)), rand(s.y0 + 3, Math.max(s.y0 + 3.1, s.y1 - 3)));
                        }
                        goal = ai.roam;
                    }
                }
            }
            if (goal) { const [gx, gy] = nearestOpen(goal[0], goal[1]); ai.path = findPath(f, gx, gy); } else ai.path = [];
        }
        // move
        let mx = 0, my = 0;
        if (ai.strafe !== null && ai.strafe !== undefined) {
            mx = Math.cos(ai.strafe); my = Math.sin(ai.strafe);
            if (!free(f.x + mx * 0.5, f.y + my * 0.5)) { ai.side *= -1; ai.strafe += Math.PI; }
        } else {
            while (ai.path.length && Math.hypot(ai.path[0][0] - f.x, ai.path[0][1] - f.y) < 0.22) ai.path.shift();
            if (ai.path.length) { mx = ai.path[0][0] - f.x; my = ai.path[0][1] - f.y; const l = Math.hypot(mx, my) || 1; mx /= l; my /= l; }
        }
        f.vx = mx; f.vy = my;
        // with the ball: shoot at the goal when there's a clear line, or pass when stuck
        if (carries(f)) {
            const goal = goalOf(f.team), aim = { x: goal.x + rand(-1.6, 1.6), y: goal.y }, d = dist(f, aim), edge = { x: aim.x, y: goal.y + (f.team === 0 ? 0.7 : -0.7) };
            f.face = Math.atan2(my, mx);
            if (d < 7.5 && sees(f, edge) && Math.random() < dt * 4) kick(f, Math.atan2(aim.y - f.y, aim.x - f.x) + rand(-1, 1) * G.level.error * 0.4);
            else if (ai.target && dist(f, ai.target) < 2.5 && Math.random() < dt * 1.2) kick(f, Math.atan2(goal.y - f.y, goal.x - f.x) + rand(-0.4, 0.4));
            return;
        }
        // attack
        const q = ai.target;
        if (f.id === 'patch' && f.ult >= 1 && Math.random() < dt && G.fighters.some(p => p.team === f.team && !p.dead && p.hp < p.max * 0.5 && dist(p, f) < 2.6)) ultimate(f, f.face);
        if (q && !q.dead && canSpot(f, q) && ai.since > L.react) {
            const d = dist(f, q), clear = sees(f, q), lead = f.id === 'stack' ? 0.35 + d * 0.075 : d / (f.id === 'kernel' ? 17 : 11.5);
            const k = L.smart * lead * speedOf(q);
            const ax = q.x + q.vx * k - f.x, ay = q.y + q.vy * k - f.y, a = Math.atan2(ay, ax) + rand(-1, 1) * L.error;
            f.face = Math.atan2(q.y - f.y, q.x - f.x);
            if (f.ult >= 1 && d < ({ firewall: 2.8, ping: 4, patch: 5, router: 6 }[f.id] || 7) && (clear || f.id === 'stack' || f.id === 'kernel') && Math.random() < dt * 3) ultimate(f, a, d);
            else if (d < f.b.range * 0.97 && (clear || f.id === 'stack') && f.wait <= 0 && f.ammo >= 1 && Math.random() < dt * (f.ammo >= 2 ? 5 : 1.6)) attack(f, a, Math.hypot(ax, ay) + rand(-1, 1) * L.error * 2);
        } else if (!q && ai.crate && f.ammo >= 2 && f.wait <= 0) {
            const d = dist(f, ai.crate);
            if (G.crates.has(Math.floor(ai.crate.y) * G.w + Math.floor(ai.crate.x)) && d < Math.min(f.b.range, 5)) attack(f, Math.atan2(ai.crate.y - f.y, ai.crate.x - f.x), d);
        } else if (mx || my) f.face = Math.atan2(my, mx);
    };

    // ---------- one step of the game ----------
    const speedOf = (f) => f.b.speed * (event('turbo') ? 1.35 : 1) * (carries(f) ? 0.86 : 1);
    const SHOT_SPEED = { ping: 12.5, firewall: 11, kernel: 17, patch: 10, router: 13.5, proxy: 10.5, glitch: 16 };
    // Space aims for you: at the nearest robot in reach, a little ahead of where it's going
    const autoTarget = () => {
        const f = G.me;
        let best = null, bd = f.b.range + 1.5;
        G.fighters.forEach(q => { if (!q.dead && enemies(f, q) && canSpot(f, q)) { const d = dist(f, q) + (f.id !== 'stack' && !sees(f, q) ? 4 : 0); if (d < bd) { bd = d; best = q; } } });
        G.sentries.forEach(s => { if (s.team !== f.team && sees(f, s) && dist(f, s) + 1 < bd) { bd = dist(f, s) + 1; best = s; } });
        if (!best) G.crates.forEach((c, k) => { const p = { x: k % G.w + 0.5, y: Math.floor(k / G.w) + 0.5 }, d = dist(f, p); if (d < Math.min(bd, f.b.range)) { bd = d; best = p; } });
        return best;
    };
    const autoAim = () => {
        const f = G.me;
        if (carries(f)) {        // shoot at the goal if it's in reach, otherwise kick the way you're facing
            const goal = goalOf(f.team);
            return dist(f, goal) < 9 ? { a: Math.atan2(goal.y - f.y, goal.x - f.x), d: 9 } : { a: f.face, d: 9 };
        }
        const q = autoTarget();
        if (!q) return { a: f.face, d: f.b.range * 0.8 };
        const d = dist(f, q), t = q.b ? (f.id === 'stack' ? 0.35 + d * 0.075 : d / SHOT_SPEED[f.id]) * 0.75 * speedOf(q) : 0;
        const x = q.x + (q.vx || 0) * t - f.x, y = q.y + (q.vy || 0) * t - f.y;
        return { a: Math.atan2(y, x), d: Math.hypot(x, y) };
    };
    const aimNow = () => input.aim && input.aim.l > 0.25 ? { a: input.aim.a, d: input.aim.l * G.me.b.range } : autoAim();
    const playerInput = () => {
        const f = G.me, k = input.keys;
        let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), y = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
        if (input.move && input.move.l > 0.18) { x = Math.cos(input.move.a); y = Math.sin(input.move.a); }
        const l = Math.hypot(x, y) || 1;
        f.vx = x / l; f.vy = y / l;
        if (input.aim && input.aim.l > 0.25) f.face = input.aim.a; else if ((x || y) && f.shown < 0.5) f.face = Math.atan2(y, x);
        // a quick tap counts for a moment, so it still fires if you press just before you're ready
        if (k.Space || G.t < input.tap) { const a = aimNow(); if (f.ammo < 1 && f.wait <= 0 && !f.clicked && !carries(f)) { SND.empty(); f.clicked = true; } if (attack(f, a.a, a.d)) input.tap = 0; } else f.clicked = false;
    };
    const act = (what) => {
        if (!G || G.paused || G.over || G.me.dead || G.intro > 0) return;
        const f = G.me;
        if (what === 'ult') { const a = aimNow(); ultimate(f, a.a, a.d); }
        if (what === 'blink') blink(f, f.vx || f.vy ? Math.atan2(f.vy, f.vx) : f.face);
    };

    const score = (team) => {
        const who = G.ball.by;
        G.score[team]++;
        if (who && who.team === team) who.goals++;
        banner('Goal!', who ? (who.team === team ? `${who.name} scored` : 'Own goal') : ''); SND.goal(); shake(0.3);
        burst(G.ball.x, clamp(G.ball.y, 1, G.h - 1), TEAM_COLORS[team === G.me.team ? 0 : 1], 40, 8);
        G.ball.vx = G.ball.vy = 0; G.restart = 2;
        if (G.score[team] >= GOALS || G.t >= TIME.ball) finish(team === G.me.team ? 1 : 2);
    };
    const kickoff = () => {
        resetBall(); G.shots = []; G.bombs = [];
        G.fighters.forEach(f => Object.assign(f, { dead: false, hp: f.max, x: f.home[0] + 0.5, y: f.home[1] + 0.5, ammo: AMMO, kx: 0, ky: 0, queue: [], dash: null, shield: 0 }));
        G.fighters.forEach(f => { f.ai.path = []; f.ai.target = null; });
        G.intro = 1.5;
    };
    const stepBall = (dt) => {
        const b = G.ball;
        if (!b) return;
        if (G.restart > 0) { if ((G.restart -= dt) <= 0 && !G.over) kickoff(); return; }
        b.lock = Math.max(0, b.lock - dt);
        if (b.carrier) {
            const f = b.carrier;
            b.x = f.x + Math.cos(f.face) * 0.5; b.y = f.y + Math.sin(f.face) * 0.4 + 0.1; b.spin += (f.vx || f.vy) ? dt * 8 : 0;
            return;
        }
        const hits = (x, y) => { const t = tile(x, y); return t === WALL || t === CRATE; };
        for (let i = 0; i < 4; i++) {
            const d = dt / 4;
            if (hits(b.x + b.vx * d, b.y)) b.vx *= -0.75; else b.x += b.vx * d;
            if (hits(b.x, b.y + b.vy * d)) b.vy *= -0.75; else b.y += b.vy * d;
        }
        b.spin += Math.hypot(b.vx, b.vy) * dt * 2; b.vx *= Math.max(0, 1 - 1.5 * dt); b.vy *= Math.max(0, 1 - 1.5 * dt);
        if (tile(b.x, b.y) === GOAL || b.y < 0.9 || b.y > G.h - 0.9) { score(b.y < G.h / 2 ? 0 : 1); return; }
        const near = G.fighters.filter(f => !f.dead && !f.dash && dist(f, b) < 0.75 && !(b.lock > 0 && f === b.by)).sort((p, q) => dist(p, b) - dist(q, b))[0];
        if (near && !G.over) { b.carrier = near; b.by = near; near.queue = []; if (isPlayer(near)) SND.chip(); }
    };
    const stepBits = (dt) => {
        if (G.mode !== 'gems' || G.over) return;
        if ((G.nextBit -= dt) <= 0 && G.bits.length < 9) {
            G.nextBit = 5.5;
            const a = rand(0, 6.28);
            G.bits.push({ x: G.w / 2, y: G.h / 2, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, t: 0 }); ring(G.w / 2, G.h / 2, 1, '#ffd166');
        }
        G.bits = G.bits.filter(p => {
            p.t += dt;
            if (free(p.x + p.vx * dt, p.y, 0.15)) p.x += p.vx * dt; else p.vx *= -0.5;
            if (free(p.x, p.y + p.vy * dt, 0.15)) p.y += p.vy * dt; else p.vy *= -0.5;
            p.vx *= Math.max(0, 1 - 3 * dt); p.vy *= Math.max(0, 1 - 3 * dt);
            const f = p.t > 0.45 && G.fighters.find(q => !q.dead && dist(q, p) < 0.75);
            if (!f) return true;
            f.bits++; burst(p.x, p.y, '#ffd166', 5, 2);
            if (isPlayer(f)) { SND.chip(); float(`${f.bits} bit${f.bits === 1 ? '' : 's'}`, f.x, f.y - 0.9, '#ffd166'); }
            return false;
        });
        const n = [bitsOf(0), bitsOf(1)], lead = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1;
        G.score = n;
        if (lead >= 0 && n[lead] >= BITS) {
            if (!G.hold || G.hold.team !== lead) { G.hold = { team: lead, left: HOLD }; SND.event(); }
            const was = Math.ceil(G.hold.left);
            G.hold.left -= dt;
            if (Math.ceil(G.hold.left) < was && G.hold.left < 5 && G.hold.left > 0) SND.tick();
            if (G.hold.left <= 0) finish(lead === G.me.team ? 1 : 2);
        } else G.hold = null;
        if (G.t >= TIME.gems && !G.hold && lead >= 0) finish(lead === G.me.team ? 1 : 2);
    };
    const stepHelpers = (dt) => {
        G.stations = G.stations.filter(s => {
            G.fighters.forEach(f => { if (!f.dead && f.team === s.team && dist(f, s) < s.r && f.hp < f.max) { const n = Math.min(18 * dt, f.max - f.hp); f.hp += n; s.by.healed += n; } });
            return (s.left -= dt) > 0;
        });
        G.sentries = G.sentries.filter(s => {
            const q = G.fighters.filter(f => !f.dead && f.team !== s.team && canSpot(s, f) && dist(f, s) < 6.5 && sees(s, f)).sort((a, b) => dist(a, s) - dist(b, s))[0];
            if (q) s.face = Math.atan2(q.y - s.y, q.x - s.x);
            if ((s.wait -= dt) <= 0 && q && !G.over) { s.wait = 0.55; G.shots.push({ x: s.x, y: s.y, a: s.face, by: s.by, left: 6.5, v: 12, dmg: 7, far: 0, r: 0.12, start: 6.5, bounce: 0, curve: 0, heal: 0, met: new Set() }); }
            if (s.hp > 0 && (s.left -= dt) > 0) return true;
            burst(s.x, s.y, '#c69c6d', 14, 4); return false;
        });
    };

    const step = (dt) => {
        if (G.banner && (G.banner.t += dt) > 1.8) G.banner = null;
        if (G.intro > 0 && !G.over) {        // 3, 2, 1
            const was = Math.ceil(G.intro);
            G.intro -= dt;
            if (G.intro <= 0) SND.go(); else if (Math.ceil(G.intro) < was) SND.tick();
            G.cam.x += (G.me.x - G.cam.x) * Math.min(1, dt * 9); G.cam.y += (G.me.y - G.cam.y) * Math.min(1, dt * 9);
            return;
        }
        G.t += dt;
        G.shake = Math.max(0, G.shake - dt);
        if (G.over) G.endIn -= dt;

        // system events
        if (G.event) { G.event.left -= dt; if (G.event.left <= 0) { G.event = null; G.nextEvent = EVENT_GAP * rand(0.8, 1.1); } }
        else if ((G.nextEvent -= dt) <= 0 && !G.over) {
            const e = pick(EVENTS.filter(q => q.id !== G.lastEvent));
            G.event = { ...e, left: EVENT_LEN }; G.lastEvent = e.id; SND.event();
        }
        // the corruption closes in (solo)
        if (G.mode === 'solo' && G.t > 28) G.zone = Math.min(G.w / 2, (G.t - 28) * 0.15);
        if ((G.mode === 'team' || G.mode === 'ball') && !G.over && G.restart <= 0 && G.t >= TIME[G.mode] && G.score[0] !== G.score[1]) finish(G.score[0] > G.score[1] ? 1 : 2);
        if (G.mode === 'ball' && !G.over && G.t >= TIME.ball + 60) finish(0);
        stepBits(dt); stepBall(dt); stepHelpers(dt);

        G.fighters.forEach(f => {
            f.flash = Math.max(0, f.flash - dt); f.shown = Math.max(0, f.shown - dt); f.shield = Math.max(0, f.shield - dt);
            if (f.dead) {
                if (G.mode !== 'solo' && !G.over && (f.back -= dt) <= 0) {
                    Object.assign(f, { dead: false, hp: f.max, x: f.home[0] + 0.5, y: f.home[1] + 0.5, ammo: AMMO, shield: 2, kx: 0, ky: 0, queue: [] });
                    f.ai.path = []; f.ai.target = null;
                    if (isPlayer(f)) { G.cam.x = f.x; G.cam.y = f.y; }
                }
                return;
            }
            if (isPlayer(f) && !G.auto) { if (G.over) { f.vx = f.vy = 0; } else playerInput(); }     // auto is only for testing
            else if (!G.over) think(f, dt); else { f.vx = f.vy = 0; }

            if (f.dash) {        // Glitch's attack: nothing else moves it while it dashes
                const d = Math.min(16 * dt, f.dash.left);
                f.dash.left -= d; f.vx = f.vy = 0; f.face = f.dash.a;
                for (let i = 0; i < 3; i++) { const x = f.x + Math.cos(f.dash.a) * d / 3, y = f.y + Math.sin(f.dash.a) * d / 3; if (free(x, f.y)) f.x = x; if (free(f.x, y)) f.y = y; }
                burst(f.x, f.y, f.b.color, 1, 1);
                G.fighters.forEach(q => { if (!q.dead && enemies(f, q) && !f.dash.met.has(q) && dist(f, q) < 0.95) { f.dash.met.add(q); hurt(q, 30, f); } });
                G.sentries.forEach(s => { if (s.team !== f.team && !f.dash.met.has(s) && dist(f, s) < 0.95) { f.dash.met.add(s); s.hp -= 30; } });
                G.crates.forEach((c, k) => { if (!f.dash.met.has(c) && dist(f, { x: k % G.w + 0.5, y: Math.floor(k / G.w) + 0.5 }) < 1.15) { f.dash.met.add(c); hitCrate(k % G.w, Math.floor(k / G.w), 30); } });
                if (f.dash.left <= 0) f.dash = null;
            }
            // move, one axis at a time so robots slide along walls
            const v = speedOf(f), dx = (f.vx * v + f.kx) * dt, dy = (f.vy * v + f.ky) * dt;
            if (free(f.x + dx, f.y)) f.x += dx;
            if (free(f.x, f.y + dy)) f.y += dy;
            f.kx *= Math.max(0, 1 - 7 * dt); f.ky *= Math.max(0, 1 - 7 * dt);
            if (f.vx || f.vy) f.step += dt * v * 2.4;

            // reload, cool down, heal
            f.wait = Math.max(0, f.wait - dt); f.blink = Math.max(0, f.blink - dt); f.calm += dt;
            if (f.ammo < AMMO && (f.load += dt / f.b.reload * (event('overclock') ? 2.2 : 1)) >= 1) { f.load = 0; f.ammo++; }
            if (f.hp < f.max && (f.calm > 3 || event('repair'))) f.hp = Math.min(f.max, f.hp + f.max * 0.14 * dt);
            f.queue = f.queue.filter(q => {
                if ((q.t -= dt) > 0) return true;
                shot(f, q.a + rand(-0.035, 0.035), { v: 12.5, dmg: 12.5, range: f.b.range });
                return false;
            });
            // the corruption
            if (!isSafe(f.x, f.y) && !G.over) { f.zap = (f.zap || 0) + dt; if (f.zap > 0.5) { f.zap = 0; hurt(f, 8 + G.t * 0.05, null); } }
            // chips
            G.chips = G.chips.filter(c => {
                if (f.dead || c.t < 0.25 || dist(c, f) > 0.75) return true;
                f.chips++; f.power += 0.08; f.max += 12; f.hp = Math.min(f.max, f.hp + 12);
                if (isPlayer(f)) { SND.chip(); float('Stronger!', f.x, f.y - 0.9, '#ffd166'); }
                burst(c.x, c.y, '#ffd166', 6, 2);
                return false;
            });
        });
        // keep robots from standing inside each other
        for (let i = 0; i < G.fighters.length; i++) for (let j = i + 1; j < G.fighters.length; j++) {
            const a = G.fighters[i], b = G.fighters[j];
            if (a.dead || b.dead) continue;
            const d = dist(a, b);
            if (d > 0.72 || d < 0.001) continue;
            const p = (0.72 - d) / 2, nx = (b.x - a.x) / d, ny = (b.y - a.y) / d;
            if (free(a.x - nx * p, a.y - ny * p)) { a.x -= nx * p; a.y -= ny * p; }
            if (free(b.x + nx * p, b.y + ny * p)) { b.x += nx * p; b.y += ny * p; }
        }
        // shots, in small steps so fast ones can't skip a wall
        G.shots = G.shots.filter(s => {
            let go = s.v * dt;
            while (go > 0) {
                const d = Math.min(go, 0.18), px = s.x, py = s.y; go -= d; s.left -= d;
                if (s.curve) {
                    const q = G.fighters.filter(f => !f.dead && enemies(s.by, f) && canSpot(s.by, f) && dist(f, s) < 4.5).sort((a, b) => dist(a, s) - dist(b, s))[0];
                    if (q) { let turn = Math.atan2(q.y - s.y, q.x - s.x) - s.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); s.a += clamp(turn, -s.curve * d / s.v, s.curve * d / s.v); }
                }
                s.x += Math.cos(s.a) * d; s.y += Math.sin(s.a) * d;
                if (s.left <= 0) return false;
                if (s.bounce > 0 && solidTile(s.x, s.y) && tile(s.x, s.y) !== CRATE) {
                    const cx = solidTile(s.x, py), cy = solidTile(px, s.y);
                    s.a = Math.atan2(Math.sin(s.a) * (cy || !cx ? -1 : 1), Math.cos(s.a) * (cx || !cy ? -1 : 1));
                    s.x = px; s.y = py; s.bounce--; burst(px, py, s.by.b.color, 2, 2);
                    continue;
                }
                const post = G.sentries.find(q => q.team !== s.by.team && Math.hypot(q.x - s.x, q.y - s.y) < 0.45 + s.r);
                if (post) { post.hp -= s.dmg; burst(s.x, s.y, '#c69c6d', 4, 2); return false; }
                if (s.heal) G.fighters.forEach(f => {
                    if (f.dead || f === s.by || f.team !== s.by.team || s.met.has(f) || Math.hypot(f.x - s.x, f.y - s.y) > R + s.r) return;
                    s.met.add(f);
                    if (f.hp < f.max) { heal(f, s.heal); s.by.healed += s.heal; s.by.ult = Math.min(1, s.by.ult + s.heal / 180); }
                });
                const t = tile(s.x, s.y);
                if (t === WALL || t === GOAL) { burst(s.x, s.y, s.by.b.color, 3, 2); return false; }
                if (t === CRATE) { hitCrate(Math.floor(s.x), Math.floor(s.y), s.dmg); burst(s.x, s.y, '#ffd166', 3, 2); return false; }
                const q = G.fighters.find(f => !f.dead && enemies(s.by, f) && Math.hypot(f.x - s.x, f.y - s.y) < R + s.r);
                if (q) { hurt(q, s.dmg + s.far * (1 - s.left / s.start), s.by); if (s.heal && G.mode === 'solo') heal(s.by, 3); burst(s.x, s.y, s.by.b.color, 5, 3); return false; }
            }
            return true;
        });
        G.bombs = G.bombs.filter(b => { if ((b.t += dt) < b.len) return true; explode(b.x, b.y, b.r, b.dmg, b.by, b.breaks); return false; });
        G.chips.forEach(c => { c.t += dt; });
        G.crates.forEach(c => { c.flash = Math.max(0, c.flash - dt); });
        G.beams = G.beams.filter(b => (b.t += dt) < 0.35);
        G.rings = G.rings.filter(r => (r.t += dt) < 0.4);
        G.feed = G.feed.filter(q => (q.t += dt) < 4);
        G.floats = G.floats.filter(q => (q.t += dt) < 0.9);
        G.parts = G.parts.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; return (p.t += dt) < p.life; });
        // solo: if the player is out, or two robots remain, the match is decided in knockOut()
        const c = G.cam, k = Math.min(1, dt * 9);
        c.x += (G.me.x - c.x) * k; c.y += (G.me.y - c.y) * k;
    };

    // ---------- drawing ----------
    const C = { floor: '#12474b', floor2: '#0f4044', trace: '#1c6266', wall: '#26323d', wallTop: '#52687a', pin: '#c9d3da', bush: '#7a3e9d', bush2: '#9d5cc4', zone: '#e01e5a', cool: '#1b8fc4', cool2: '#5cc8ee' };
    let S = 40, VW = 0, VH = 0;   // pixels per tile, and the size of the canvas in CSS pixels
    const origin = () => {
        const sx = VW / S, sy = VH / S;
        const x = G.w > sx ? clamp(G.cam.x - sx / 2, -0.5, G.w - sx + 0.5) : (G.w - sx) / 2;
        const y = G.h > sy ? clamp(G.cam.y - sy / 2, -1.6, G.h - sy + (input.touch ? 4 : 0.5)) : (G.h - sy) / 2;
        return { x, y };
    };
    const round = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };

    // Draws one robot at 0,0. One tile is 1 unit wide.
    const drawBot = (c, id, face, bob = 0, white = false) => {
        const b = BOTS[id], main = white ? '#fff' : b.color, dark = white ? '#fff' : b.dark, left = Math.cos(face) < 0;
        c.save();
        c.lineJoin = 'round'; c.lineCap = 'round';
        // feet
        c.fillStyle = '#17212a';
        c.beginPath(); c.ellipse(-0.17, 0.3 + Math.sin(bob) * 0.05, 0.13, 0.09, 0, 0, 7); c.ellipse(0.17, 0.3 - Math.sin(bob) * 0.05, 0.13, 0.09, 0, 0, 7); c.fill();
        c.translate(0, -0.12 + Math.abs(Math.sin(bob)) * -0.05);
        const gun = () => {
            c.save(); c.rotate(face);
            c.fillStyle = white ? '#fff' : '#dfe7ec'; c.strokeStyle = '#17212a'; c.lineWidth = 0.045;
            const [len, w] = { ping: [0.58, 0.13], firewall: [0.6, 0.3], stack: [0.46, 0.26], kernel: [0.86, 0.1], patch: [0.44, 0.34], router: [0.56, 0.24], proxy: [0.6, 0.22], glitch: [0.62, 0.09] }[id];
            round(c, 0.1, -w / 2, len, w, 0.04); c.fill(); c.stroke();
            c.fillStyle = '#17212a';
            if (id === 'router') c.fillRect(0.1, -0.02, len, 0.04); else if (id !== 'glitch') c.fillRect(0.1 + len - 0.09, -w / 2, 0.05, w);
            if (id === 'patch') { c.fillStyle = '#80ed99'; c.fillRect(0.2, -0.04, 0.2, 0.08); c.fillRect(0.26, -0.1, 0.08, 0.2); }
            c.restore();
        };
        if (Math.sin(face) < 0) gun();
        c.strokeStyle = '#17212a'; c.lineWidth = 0.055;
        if (id === 'ping') {
            c.beginPath(); c.moveTo(0, -0.3); c.lineTo(left ? 0.1 : -0.1, -0.58); c.stroke();
            c.fillStyle = main; c.beginPath(); c.arc(left ? 0.1 : -0.1, -0.6, 0.08, 0, 7); c.fill(); c.stroke();
            c.beginPath(); c.arc(0, 0, 0.36, 0, 7); c.fill(); c.stroke();
            c.fillStyle = dark; c.beginPath(); c.arc(0, 0, 0.36, 0.35, Math.PI - 0.35); c.fill();
        } else if (id === 'firewall') {
            c.fillStyle = main; round(c, -0.44, -0.4, 0.88, 0.76, 0.12); c.fill(); c.stroke();
            c.strokeStyle = dark; c.lineWidth = 0.05; c.beginPath();
            c.moveTo(-0.4, 0.1); c.lineTo(0.4, 0.1); c.moveTo(-0.15, 0.1); c.lineTo(-0.15, 0.32); c.moveTo(0.2, 0.1); c.lineTo(0.2, 0.32); c.moveTo(-0.4, -0.25); c.lineTo(0.4, -0.25); c.stroke();
        } else if (id === 'stack') {
            [0.2, 0, -0.2].forEach((y, i) => { c.fillStyle = i % 2 ? dark : main; round(c, -0.35, y - 0.13, 0.7, 0.24, 0.1); c.fill(); c.stroke(); });
            c.fillStyle = main; c.beginPath(); c.ellipse(0, -0.33, 0.35, 0.12, 0, 0, 7); c.fill(); c.stroke();
        } else if (id === 'patch') {
            c.fillStyle = main; round(c, -0.36, -0.42, 0.72, 0.78, 0.3); c.fill(); c.stroke();
            c.fillStyle = '#fff'; c.fillRect(-0.05, 0.1, 0.1, 0.22); c.fillRect(-0.11, 0.16, 0.22, 0.1);
        } else if (id === 'router') {
            [-0.2, 0, 0.2].forEach(x => { c.beginPath(); c.moveTo(x, -0.2); c.lineTo(x * 1.5, -0.62); c.stroke(); c.fillStyle = '#ff5d8f'; c.beginPath(); c.arc(x * 1.5, -0.62, 0.05, 0, 7); c.fill(); });
            c.fillStyle = main; c.beginPath(); c.ellipse(0, 0, 0.45, 0.34, 0, 0, 7); c.fill(); c.stroke();
            c.fillStyle = dark; c.beginPath(); c.ellipse(0, 0.06, 0.42, 0.27, 0, 0.3, Math.PI - 0.3); c.fill();
        } else if (id === 'proxy') {
            c.fillStyle = dark; round(c, left ? 0.08 : -0.5, -0.3, 0.42, 0.52, 0.08); c.fill(); c.stroke();
            c.fillStyle = main; round(c, -0.34, -0.36, 0.68, 0.72, 0.16); c.fill(); c.stroke();
            c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, -0.26, 0.36, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
        } else if (id === 'glitch') {
            c.fillStyle = main; c.beginPath(); c.moveTo(0, -0.52); c.lineTo(0.38, 0.1); c.lineTo(0.24, 0.36); c.lineTo(-0.24, 0.36); c.lineTo(-0.38, 0.1); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#ff5d8f'; c.fillRect(-0.36, 0.1, 0.3, 0.07); c.fillStyle = dark; c.fillRect(0.02, 0.2, 0.3, 0.07);
        } else {
            c.fillStyle = main; c.beginPath();
            for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; c.lineTo(Math.cos(a) * 0.4, Math.sin(a) * 0.42); }
            c.closePath(); c.fill(); c.stroke();
            c.fillStyle = dark; c.beginPath(); c.moveTo(-0.34, 0.08); c.lineTo(0.34, 0.08); c.lineTo(0.34, 0.2); c.lineTo(0, 0.4); c.lineTo(-0.34, 0.2); c.fill();
        }
        // visor and eyes, looking where it aims
        const ex = Math.cos(face) * 0.09, ey = -0.08 + Math.sin(face) * 0.05;
        c.fillStyle = '#17212a'; round(c, -0.25 + ex * 0.6, -0.13 + ey, 0.5, 0.2, 0.09); c.fill();
        c.fillStyle = '#eafffb'; c.beginPath(); c.arc(-0.1 + ex, -0.03 + ey, 0.052, 0, 7); c.arc(0.1 + ex, -0.03 + ey, 0.052, 0, 7); c.fill();
        if (Math.sin(face) >= 0) gun();
        c.restore();
    };

    const draw = () => {
        const c = ui.ctx, o = origin(), me = G.me;
        c.setTransform(ui.dpr, 0, 0, ui.dpr, 0, 0);
        c.fillStyle = '#0a2225'; c.fillRect(0, 0, VW, VH);
        c.save();
        if (G.shake > 0) c.translate(rand(-1, 1) * G.shake * 30, rand(-1, 1) * G.shake * 30);
        c.scale(S, S); c.translate(-o.x, -o.y);
        const x0 = Math.max(0, Math.floor(o.x)), x1 = Math.min(G.w, Math.ceil(o.x + VW / S) + 1), y0 = Math.max(0, Math.floor(o.y)), y1 = Math.min(G.h, Math.ceil(o.y + VH / S) + 2);
        // floor: a circuit board
        c.fillStyle = C.floor; c.fillRect(0, 0, G.w, G.h);
        c.fillStyle = C.floor2;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if ((x + y) % 2) c.fillRect(x, y, 1, 1);
        c.strokeStyle = C.trace; c.lineWidth = 0.06; c.beginPath();
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
            const n = (x * 7 + y * 13 + x * y) % 11;
            if (n === 0) { c.moveTo(x, y + 0.5); c.lineTo(x + 0.6, y + 0.5); c.lineTo(x + 1, y + 0.9); } else if (n === 3) { c.moveTo(x + 0.5, y); c.lineTo(x + 0.5, y + 1); }
        }
        c.stroke();
        G.chips.forEach(p => {
            const y = p.y + Math.sin(p.t * 4) * 0.06;
            c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(p.x, p.y + 0.25, 0.22, 0.08, 0, 0, 7); c.fill();
            c.fillStyle = '#ffd166'; c.strokeStyle = '#6b4a00'; c.lineWidth = 0.05; round(c, p.x - 0.2, y - 0.2, 0.4, 0.36, 0.06); c.fill(); c.stroke();
            c.fillStyle = '#6b4a00'; c.fillRect(p.x - 0.09, y - 0.1, 0.18, 0.16);
        });
        G.stations.forEach(s => {
            c.save(); c.globalAlpha = 0.22 + Math.sin(s.left * 5) * 0.05; c.fillStyle = '#80ed99'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill();
            c.globalAlpha = 1; c.strokeStyle = s.team === me.team ? '#80ed99' : TEAM_COLORS[1]; c.lineWidth = 0.07; c.stroke();
            c.fillStyle = '#fff'; c.fillRect(s.x - 0.08, s.y - 0.28, 0.16, 0.56); c.fillRect(s.x - 0.28, s.y - 0.08, 0.56, 0.16); c.restore();
        });
        if (G.mode === 'gems') { c.fillStyle = '#0a2225'; c.beginPath(); c.arc(G.w / 2, G.h / 2, 0.5, 0, 7); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 0.09; c.stroke(); }
        G.bits.forEach(b => {
            const y = b.y + Math.sin(b.t * 4) * 0.06;
            c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x, b.y + 0.26, 0.2, 0.08, 0, 0, 7); c.fill();
            c.fillStyle = '#ffd166'; c.strokeStyle = '#6b4a00'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(b.x, y - 0.28); c.lineTo(b.x + 0.22, y); c.lineTo(b.x, y + 0.24); c.lineTo(b.x - 0.22, y); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#6b4a00'; c.font = `800 0.24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', b.x, y);
        });
        // aim guide: where Space (or the thumb stick) will shoot
        if (!me.dead && !G.over && G.intro <= 0) {
            const manual = input.aim && input.aim.l > 0.25, q = manual ? null : carries(me) ? null : autoTarget();
            if (manual || carries(me)) {
                const a = aimNow();
                c.save(); c.globalAlpha = 0.22; c.fillStyle = '#fff'; c.strokeStyle = '#fff';
                if (me.id === 'stack' && !carries(me)) { const d = clamp(a.d, 1, me.b.range); c.beginPath(); c.arc(me.x + Math.cos(a.a) * d, me.y + Math.sin(a.a) * d, 1.3, 0, 7); c.fill(); }
                else if ((me.id === 'firewall' || me.id === 'patch') && !carries(me)) { c.beginPath(); c.moveTo(me.x, me.y); c.arc(me.x, me.y, me.b.range, a.a - 0.33, a.a + 0.33); c.fill(); }
                else { const L = carries(me) ? 6 : me.b.range; c.lineWidth = 0.3; c.beginPath(); c.moveTo(me.x + Math.cos(a.a) * 0.6, me.y + Math.sin(a.a) * 0.6); c.lineTo(me.x + Math.cos(a.a) * L, me.y + Math.sin(a.a) * L); c.stroke(); }
                c.restore();
            }
            if (q && dist(me, q) <= me.b.range + 0.4) {
                c.save(); c.translate(q.x, q.y + (q.b ? 0.3 : 0)); c.scale(1, 0.5); c.rotate(G.t * 1.5); c.strokeStyle = '#fff'; c.lineWidth = 0.1;
                for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 0.74, i * 1.571, i * 1.571 + 0.8); c.stroke(); }
                c.restore();
            }
        }
        // walls, coils and robots, row by row so near things cover far ones
        const rows = {};
        G.fighters.forEach(f => { if (!f.dead) (rows[Math.floor(f.y)] = rows[Math.floor(f.y)] || []).push(f); });
        for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
                const t = G.map[y][x];
                if (t === WALL) {
                    c.fillStyle = C.wall; c.fillRect(x, y - 0.35, 1, 1.35);
                    c.fillStyle = C.wallTop; c.fillRect(x, y - 0.35, 1, 0.95);
                    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 0.08, y - 0.27, 0.84, 0.1);
                    if (y + 1 < G.h && G.map[y + 1][x] !== WALL) { c.fillStyle = C.pin; for (let i = 0; i < 3; i++) c.fillRect(x + 0.16 + i * 0.27, y + 0.74, 0.12, 0.26); }
                } else if (t === COOL) {
                    c.fillStyle = C.cool; c.fillRect(x, y, 1, 1);
                    c.strokeStyle = C.cool2; c.lineWidth = 0.06; c.beginPath();
                    const w = Math.sin(G.t * 2 + x + y) * 0.06;
                    c.moveTo(x + 0.15, y + 0.32 + w); c.quadraticCurveTo(x + 0.32, y + 0.2 + w, x + 0.5, y + 0.32 + w); c.moveTo(x + 0.5, y + 0.72 - w); c.quadraticCurveTo(x + 0.68, y + 0.6 - w, x + 0.86, y + 0.72 - w); c.stroke();
                    if (G.map[y - 1] && G.map[y - 1][x] !== COOL) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, y, 1, 0.14); }
                } else if (t === GOAL) {
                    c.fillStyle = TEAM_COLORS[y === 0 ? 1 : 0]; c.fillRect(x, y, 1, 1);
                    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.05; c.beginPath();
                    for (let i = 0; i <= 3; i++) { c.moveTo(x + i / 3, y); c.lineTo(x + i / 3, y + 1); c.moveTo(x, y + i / 3); c.lineTo(x + 1, y + i / 3); } c.stroke();
                } else if (t === CRATE) {
                    const k = G.crates.get(y * G.w + x);
                    c.fillStyle = '#7a5600'; round(c, x + 0.05, y - 0.15, 0.9, 1.1, 0.08); c.fill();
                    c.fillStyle = k && k.flash > 0 ? '#fff' : '#e9a800'; round(c, x + 0.05, y - 0.2, 0.9, 0.78, 0.08); c.fill();
                    c.fillStyle = '#7a5600'; c.fillRect(x + 0.42, y - 0.2, 0.16, 0.78);
                }
            }
            G.sentries.forEach(s => {
                if (Math.floor(s.y) !== y) return;
                c.save(); c.translate(s.x, s.y); c.strokeStyle = '#17212a'; c.lineWidth = 0.055; c.lineJoin = 'round';
                c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 0.28, 0.4, 0.16, 0, 0, 7); c.fill();
                c.fillStyle = '#7f5539'; round(c, -0.3, -0.05, 0.6, 0.36, 0.08); c.fill(); c.stroke();
                c.save(); c.translate(0, -0.16); c.rotate(s.face); c.fillStyle = '#dfe7ec'; round(c, 0, -0.08, 0.5, 0.16, 0.04); c.fill(); c.stroke(); c.restore();
                c.fillStyle = s.team === me.team ? TEAM_COLORS[0] : TEAM_COLORS[1]; c.beginPath(); c.arc(0, -0.16, 0.22, 0, 7); c.fill(); c.stroke();
                c.fillStyle = '#17212a'; c.fillRect(-0.42, -0.66, 0.84, 0.14); c.fillStyle = s.team === me.team ? TEAM_COLORS[0] : TEAM_COLORS[1]; c.fillRect(-0.39, -0.63, 0.78 * clamp(s.hp / 65, 0, 1), 0.08);
                c.restore();
            });
            (rows[y] || []).sort((a, b) => a.y - b.y).forEach(f => drawFighter(c, f));
            if (G.ball && G.restart <= 0 && Math.floor(G.ball.y) === y) drawBall(c, G.ball);
            for (let x = x0; x < x1; x++) if (G.map[y][x] === BUSH) {
                const near = !me.dead && Math.hypot(me.x - x - 0.5, me.y - y - 0.5) < 2.1;
                c.save(); c.globalAlpha = near ? 0.5 : 1;
                c.fillStyle = C.bush; round(c, x - 0.03, y - 0.18, 1.06, 1.16, 0.25); c.fill();
                c.strokeStyle = C.bush2; c.lineWidth = 0.1; c.beginPath();
                for (let i = 0; i < 3; i++) { c.moveTo(x + 0.18 + i * 0.32, y + 0.86); c.quadraticCurveTo(x - 0.02 + i * 0.32, y + 0.35, x + 0.2 + i * 0.32, y - 0.06); }
                c.stroke(); c.restore();
            }
        }
        // shots, bombs and beams
        G.shots.forEach(s => {
            c.strokeStyle = s.by.b.color; c.lineWidth = s.r * 2; c.lineCap = 'round'; c.beginPath();
            c.moveTo(s.x - Math.cos(s.a) * 0.32, s.y - Math.sin(s.a) * 0.32 - 0.15); c.lineTo(s.x, s.y - 0.15); c.stroke();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x, s.y - 0.15, s.r * 0.6, 0, 7); c.fill();
        });
        G.bombs.forEach(b => {
            const k = clamp(b.t / b.len, 0, 1), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - b.y0) * k - Math.sin(k * Math.PI) * 1.8;
            c.save(); c.globalAlpha = 0.35; c.strokeStyle = enemies(me, b.by) ? '#ff4d4d' : '#fff'; c.lineWidth = 0.07; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.stroke(); c.restore();
            c.fillStyle = b.by.b.color; c.strokeStyle = '#17212a'; c.lineWidth = 0.05; c.beginPath(); c.arc(x, y, 0.2, 0, 7); c.fill(); c.stroke();
        });
        G.beams.forEach(b => {
            c.save(); c.globalAlpha = 1 - b.t / 0.35; c.lineCap = 'round';
            c.strokeStyle = b.color; c.lineWidth = 0.7; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.ex, b.ey); c.stroke();
            c.strokeStyle = '#fff'; c.lineWidth = 0.25; c.stroke(); c.restore();
        });
        G.rings.forEach(r => { c.save(); c.globalAlpha = 1 - r.t / 0.4; c.strokeStyle = r.color; c.lineWidth = 0.12; c.beginPath(); c.arc(r.x, r.y, r.r * (0.3 + 0.7 * r.t / 0.4), 0, 7); c.stroke(); c.restore(); });
        G.parts.forEach(p => { c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); });
        c.globalAlpha = 1;
        // the corruption
        if (G.mode === 'solo' && G.zone > 0) {
            const s = safeBox();
            c.save(); c.globalAlpha = 0.4; c.fillStyle = C.zone; c.beginPath(); c.rect(-2, -2, G.w + 4, G.h + 4); c.rect(s.x0, s.y0, Math.max(0, s.x1 - s.x0), Math.max(0, s.y1 - s.y0)); c.fill('evenodd');
            c.globalAlpha = 1; c.strokeStyle = '#ff7aa2'; c.lineWidth = 0.08; c.strokeRect(s.x0, s.y0, Math.max(0, s.x1 - s.x0), Math.max(0, s.y1 - s.y0)); c.restore();
        }
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        G.floats.forEach(q => { c.globalAlpha = Math.min(1, (0.9 - q.t) * 3); c.font = `800 ${q.size}px ${FONT}`; c.lineWidth = 0.09; c.strokeStyle = '#17212a'; c.strokeText(q.text, q.x, q.y - q.t * 0.9); c.fillStyle = q.color; c.fillText(q.text, q.x, q.y - q.t * 0.9); });
        c.globalAlpha = 1;
        c.restore();
        // blackout: only a circle around the player stays lit
        if (event('blackout') && !me.dead) {
            const x = (me.x - o.x) * S, y = (me.y - o.y) * S, g = c.createRadialGradient(x, y, S * 3, x, y, S * 5);
            g.addColorStop(0, 'rgba(4,10,14,0)'); g.addColorStop(1, 'rgba(4,10,14,.93)');
            c.fillStyle = g; c.fillRect(0, 0, VW, VH);
        }
        drawSticks(c);
        // big words in the middle: the countdown, goals and the result
        const big = G.intro > 0 && !G.over ? { text: String(Math.ceil(G.intro)), sub: G.t < 0.1 ? MODES[G.mode].note : '', k: G.intro % 1 } : G.banner ? { ...G.banner, k: Math.max(0, 1 - G.banner.t * 4) } : null;
        if (big) {
            c.save(); c.translate(VW / 2, VH * 0.3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#17212a';
            const size = Math.min(92, VW / 5) * (1 + big.k * 0.25);
            c.font = `800 ${size}px ${FONT}`; c.lineWidth = size / 6; c.strokeText(big.text, 0, 0); c.fillStyle = big.text === 'Defeat' ? '#ff8080' : '#ffd166'; c.fillText(big.text, 0, 0);
            if (big.sub) { c.font = `700 ${Math.min(22, VW / 18)}px ${FONT}`; c.lineWidth = 6; c.strokeText(big.sub, 0, Math.min(92, VW / 5) * 0.85); c.fillStyle = '#fff'; c.fillText(big.sub, 0, Math.min(92, VW / 5) * 0.85); }
            c.restore();
        }
    };
    const FONT = '"Hanken Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif';
    const drawBall = (c, b) => {
        c.save(); c.translate(b.x, b.y);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0.24, 0.3, 0.11, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.strokeStyle = '#17212a'; c.lineWidth = 0.06; c.beginPath(); c.arc(0, 0, 0.29, 0, 7); c.fill(); c.stroke();
        c.rotate(b.spin); c.fillStyle = '#0fa3b1'; c.fillRect(-0.12, -0.12, 0.24, 0.24);
        c.strokeStyle = '#0fa3b1'; c.lineWidth = 0.05; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(Math.cos(i * 1.571 + 0.785) * 0.16, Math.sin(i * 1.571 + 0.785) * 0.16); c.lineTo(Math.cos(i * 1.571 + 0.785) * 0.27, Math.sin(i * 1.571 + 0.785) * 0.27); } c.stroke();
        c.restore();
    };
    const drawFighter = (c, f) => {
        const me = G.me, mine = f === me, friend = f.team === me.team;
        if (!friend && !G.over && !canSpot(me, f)) return;
        const hid = tile(f.x, f.y) === BUSH;
        c.save(); c.translate(f.x, f.y);
        c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 0.3, 0.46, 0.2, 0, 0, 7); c.fill();
        c.strokeStyle = mine ? '#fff' : friend ? TEAM_COLORS[0] : TEAM_COLORS[1]; c.lineWidth = 0.07;
        c.beginPath(); c.ellipse(0, 0.3, 0.5, 0.24, 0, 0, 7); c.stroke();
        if (f.ult >= 1 && (mine || friend)) { c.strokeStyle = '#ffb703'; c.globalAlpha = 0.6 + Math.sin(G.t * 7) * 0.35; c.beginPath(); c.ellipse(0, 0.3, 0.62, 0.31, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
        if (hid) c.globalAlpha = 0.75;
        drawBot(c, f.id, f.face, f.vx || f.vy ? f.step : 0, f.flash > 0.05);
        if (f.shield > 0) { c.globalAlpha = 0.55; c.strokeStyle = '#cfe8ff'; c.lineWidth = 0.1; c.beginPath(); c.arc(0, -0.1, 0.68, 0, 7); c.stroke(); }
        c.globalAlpha = 1;
        // name, health and ammo
        const w = 1.3, y = -1.14;
        c.fillStyle = '#17212a'; round(c, -w / 2 - 0.05, y - 0.05, w + 0.1, 0.32, 0.08); c.fill();
        c.fillStyle = mine ? '#7ae582' : friend ? TEAM_COLORS[0] : TEAM_COLORS[1]; c.fillRect(-w / 2, y, w * clamp(f.hp / f.max, 0, 1), 0.22);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w / 2, y, w * clamp(f.hp / f.max, 0, 1), 0.07);
        if (mine) for (let i = 0; i < AMMO; i++) {
            const bw = (w - 0.1) / AMMO, k = i < f.ammo ? 1 : i === f.ammo ? f.load : 0;
            c.fillStyle = '#17212a'; c.fillRect(-w / 2 + i * (bw + 0.05), y + 0.31, bw, 0.11);
            c.fillStyle = i < f.ammo ? '#ffb703' : '#8a6a1c'; c.fillRect(-w / 2 + i * (bw + 0.05), y + 0.31, bw * k, 0.11);
        }
        c.font = `700 0.27px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = 0.07; c.strokeStyle = '#17212a'; c.lineJoin = 'round';
        c.textBaseline = 'middle'; c.font = `800 0.22px ${FONT}`; c.lineWidth = 0.055; const hp = String(Math.max(1, Math.ceil(f.hp)));
        c.strokeText(hp, 0, y + 0.12); c.fillStyle = '#fff'; c.fillText(hp, 0, y + 0.12);
        c.font = `700 0.27px ${FONT}`; c.lineWidth = 0.07; c.textBaseline = 'alphabetic';
        if (f.bits) { c.fillStyle = '#ffd166'; c.strokeStyle = '#17212a'; c.beginPath(); c.moveTo(0.92, y - 0.12); c.lineTo(1.12, y + 0.12); c.lineTo(0.92, y + 0.36); c.lineTo(0.72, y + 0.12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#4a3200'; c.fillText(f.bits, 0.92, y + 0.21); }
        const tag = f.name + (f.chips ? ` +${f.chips}` : '');
        c.strokeText(tag, 0, y - 0.12); c.fillStyle = '#fff'; c.fillText(tag, 0, y - 0.12);
        c.restore();
    };
    const drawSticks = (c) => {
        if (!input.touch || G.over) return;
        [[input.move, 86, VH - 96], [input.aim, VW - 92, VH - 96]].forEach(([s, hx, hy], i) => {
            const x = s ? s.x : hx, y = s ? s.y : hy;
            c.save(); c.globalAlpha = s ? 0.55 : 0.3; c.fillStyle = '#0a2225'; c.strokeStyle = '#fff'; c.lineWidth = 2.5;
            c.beginPath(); c.arc(x, y, 50, 0, 7); c.fill(); c.stroke();
            c.globalAlpha = s ? 0.95 : 0.55; c.fillStyle = i ? '#ffb703' : '#fff';
            c.beginPath(); c.arc(x + (s ? Math.cos(s.a) * s.l * 50 : 0), y + (s ? Math.sin(s.a) * s.l * 50 : 0), 22, 0, 7); c.fill(); c.restore();
        });
    };

    // ---------- the window ----------
    const CSS = `
.ba{position:fixed;inset:0;z-index:3000;background:#0a2225;color:#f4fbfa;font:16px/1.45 ${FONT};overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.ba *{box-sizing:border-box}.ba canvas.ba-view{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.ba button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}.ba button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.ba-screen{position:absolute;inset:0;overflow-y:auto;display:grid;place-items:center;padding:20px 16px calc(20px + env(safe-area-inset-bottom,0px));background:#0f4044;user-select:none}
.ba-screen.over{background:rgba(8,28,31,.86)}
.ba-box{width:100%;max-width:900px;display:grid;gap:14px}
.ba h2{margin:0;font-size:clamp(32px,6vw,50px);line-height:1.05;font-weight:800;color:#fff;letter-spacing:-.02em}
.ba p{margin:0;color:#c4e0de}.ba-head{display:flex;justify-content:space-between;align-items:start;gap:12px}
.ba-x{flex:none;min-width:44px;height:44px;padding:0 14px;border:2px solid #3b7f80;border-radius:10px;background:none;font-weight:700}
.ba-cup{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:10px;background:#0a2f33;font-weight:800;font-size:19px;color:#ffd166}
.ba-cup svg{width:20px;height:20px}
.ba-stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:20px;align-items:center;border-radius:16px;background:#175e61;padding:6px 22px 6px 6px;overflow:hidden}
.ba-stage canvas{width:100%;max-width:280px;height:auto;aspect-ratio:1;justify-self:center;display:block}
.ba-stage h3{margin:0;font-size:30px;line-height:1.1;color:#fff}.ba-stage p{margin:0 0 6px}.ba-stage p b{color:#fff}
.ba-bots{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}
.ba-bot{display:grid;justify-items:center;padding:4px 2px 8px;text-align:center;border:3px solid transparent;border-radius:12px;background:#0a2f33}
.ba-bot[aria-pressed=true]{border-color:#ffb703;background:#175e61}.ba-bot canvas{width:62px;height:62px}
.ba-bot b{font-size:15px;color:#fff}.ba-bot span{font-size:13px;color:#ffd166}.ba-bot[aria-disabled=true] canvas{opacity:.35;filter:grayscale(1)}
.ba-modes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.ba-mode{padding:10px 12px;text-align:left;border:3px solid transparent;border-radius:12px;background:#0a2f33}.ba-mode[aria-pressed=true]{border-color:#ffb703;background:#175e61}
.ba-mode b{display:block;font-size:16px;line-height:1.2;color:#fff}.ba-mode span{display:block;font-size:13.5px;line-height:1.3;color:#c4e0de;margin-top:3px}
.ba-stat{display:grid;grid-template-columns:64px 1fr;gap:10px;align-items:center;font-size:14px;max-width:300px}
.ba-stat i{display:block;height:9px;border-radius:3px;background:#0a2f33}.ba-stat i::before{content:"";display:block;height:100%;width:var(--v);border-radius:3px;background:#ffb703}
.ba-row{display:flex;flex-wrap:wrap;gap:12px;align-items:end}.ba-set{border:0;margin:0;padding:0;min-width:0}.ba-set legend{padding:0;font-size:14px;color:#c4e0de;margin-bottom:6px}
.ba-seg{display:flex;border-radius:10px;overflow:hidden;background:#0a2f33}.ba-seg button{min-height:46px;padding:0 15px;border:0;background:none;font-weight:600}
.ba-seg button[aria-pressed=true]{background:#e6f3f2!important;color:#0a2f33!important}
.ba-go{min-height:52px;padding:0 34px;border:0;border-radius:10px;background:#ffb703;color:#2b1d00!important;font-size:19px!important;font-weight:800!important;margin-left:auto}
.ba-second{min-height:52px;padding:0 20px;border:2px solid #3b7f80;border-radius:10px;background:none;font-weight:700!important}
.ba-help{font-size:14.5px}.ba-help b{color:#fff}
.ba-keys{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:14.5px;color:#c4e0de}.ba-keys kbd{display:inline-block;min-width:30px;padding:3px 9px;margin-right:6px;border-radius:7px;background:#e6f3f2;color:#0a2f33;font:700 14px/1.4 inherit;text-align:center;box-shadow:0 2px 0 #7fb3b3}
.ba-new{padding:12px 16px;border-radius:12px;background:#ffb703;color:#2b1d00!important}.ba .ba-new b{color:#2b1d00}
.ba-up{color:#7ae582}.ba-down{color:#ff9b9b}
.ba-hud{position:absolute;inset:0;pointer-events:none}.ba-hud[hidden],.ba-screen[hidden],.ba-event[hidden],.ba-count[hidden]{display:none}
.ba-top{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);padding:7px 18px;border-radius:10px;background:#0a2225;font-weight:800;font-size:18px;white-space:nowrap;font-variant-numeric:tabular-nums}
.ba-top .us{color:${TEAM_COLORS[0]}}.ba-top .them{color:#ff8080}
.ba-event{position:absolute;top:calc(62px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);width:max-content;max-width:88vw;padding:8px 18px;border-radius:10px;background:#ffb703;color:#2b1d00;text-align:center;font-size:14.5px}
.ba .ba-event b{color:#2b1d00;display:block;font-size:18px;line-height:1.2}
.ba-feed{position:absolute;top:calc(66px + env(safe-area-inset-top,0px));left:14px;display:grid;gap:4px;font-size:13.5px;color:#fff;text-shadow:0 1px 2px #000}
.ba-pause{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;pointer-events:auto;min-width:44px;height:44px;padding:0 14px;border:0;border-radius:10px;background:#0a2225;font-weight:700!important}
.ba-acts{position:absolute;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;gap:12px;pointer-events:auto}
.ba.touch .ba-acts{bottom:calc(164px + env(safe-area-inset-bottom,0px));right:10px;gap:10px;flex-direction:column}.ba.touch .ba-act{width:72px;height:56px}
.ba-act{position:relative;width:78px;height:64px;border:0;border-radius:14px;background:#0a2225;font-weight:700!important;font-size:15px!important;overflow:hidden;touch-action:none!important}
.ba-act::before{content:"";position:absolute;left:0;right:0;bottom:0;height:var(--v,0%);background:#2a7a7c}.ba-act.ready::before{background:#0b7f9e}.ba-act.ult.ready::before{background:#ffb703}
.ba .ba-act.ult.ready,.ba .ba-act.ult.ready span,.ba .ba-act.ult.ready small{color:#2b1d00}.ba .ba-act span,.ba .ba-act small{color:#fff}.ba-act span{position:relative;display:block;line-height:1.2}.ba-act small{display:block;font-size:13px;font-weight:600;opacity:.9}.ba.touch .ba-act small{display:none}
.ba-count{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-size:24px;font-weight:800;text-shadow:0 2px 6px #000;text-align:center}
.ba-nums{display:flex;flex-wrap:wrap;gap:10px 34px}.ba-nums div b{display:block;font-size:36px;line-height:1.1;color:#fff}.ba-nums div{color:#c4e0de}
@media(max-width:640px){.ba-bots{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.ba-bot canvas{width:52px;height:52px}.ba-bot b{font-size:14px}.ba-modes{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.ba-mode{padding:8px 10px}.ba-stage{grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:8px;padding:4px 12px 4px 0;font-size:14.5px;line-height:1.35}.ba-stage h3{font-size:23px}.ba-stage p{margin-bottom:4px}.ba-stat{font-size:13px;gap:6px}.ba-stat i{height:7px}.ba-go{flex:1 1 100%;margin:0}.ba-last{display:contents}.ba-last .ba-go{position:sticky;bottom:0;order:9;box-shadow:0 0 0 8px #0f4044}.ba-second{flex:1}.ba-seg button{padding:0 13px}.ba-box{gap:10px}.ba h2{font-size:30px}.ba-screen{padding-top:12px}.ba-feed{top:calc(120px + env(safe-area-inset-top,0px))}}
@media(max-width:640px){.ba-head>div:first-child p{display:none}}`;
    const addStyles = () => {
        if (document.getElementById('ba-styles')) return;
        const s = document.createElement('style');
        s.id = 'ba-styles'; s.textContent = CSS;
        document.head.appendChild(s);
    };

    const open = () => {
        if (ui) return;
        addStyles();
        const el = document.createElement('div');
        el.className = 'ba no-icons'; el.id = 'byte-arena';
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Byte Arena');
        el.innerHTML = `
            <canvas class="ba-view" aria-label="The arena"></canvas>
            <div class="ba-hud" hidden>
                <div class="ba-top"></div><div class="ba-event" role="status" hidden></div><div class="ba-feed"></div><div class="ba-count" hidden></div>
                <button type="button" class="ba-pause">Pause</button>
                <div class="ba-acts">
                    <button type="button" class="ba-act" data-act="blink"><span>Blink<small>Q</small></span></button>
                    <button type="button" class="ba-act ult" data-act="ult"><span>Super<small>E</small></span></button>
                </div>
            </div>
            <div class="ba-screen"></div>`;
        document.body.appendChild(el);
        const q = (s) => el.querySelector(s), view = q('.ba-view');
        ui = { el, view, ctx: view.getContext('2d'), hud: q('.ba-hud'), top: q('.ba-top'), event: q('.ba-event'), feed: q('.ba-feed'), count: q('.ba-count'), screen: q('.ba-screen'), blink: q('[data-act=blink]'), ult: q('[data-act=ult]'), dpr: 1, hold: 0, off: [], focus: document.activeElement, overflow: document.body.style.overflow };
        document.body.style.overflow = 'hidden';
        const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); ui.off.push(() => t.removeEventListener(type, fn, o)); };
        on(window, 'resize', resize);
        on(window, 'keydown', keyDown, true);
        on(window, 'keyup', (e) => { input.keys[e.code] = false; if (e.code === 'Space' && (performance.now() < ui.hold || (G && !G.paused && !G.over))) e.preventDefault(); }, true);
        on(window, 'blur', () => { resetInput(); pause(); });
        on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
        on(view, 'pointerdown', pointerDown); on(view, 'pointermove', pointerMove);
        on(view, 'pointerup', pointerUp); on(view, 'pointercancel', pointerUp);
        on(view, 'contextmenu', (e) => e.preventDefault());
        on(q('.ba-pause'), 'click', pause);
        [ui.blink, ui.ult].forEach(b => on(b, 'pointerdown', (e) => { e.preventDefault(); act(b.dataset.act); }));
        on(ui.screen, 'click', screenClick);
        const old = load(statsKey(), {}).choice;
        if (old && BOTS[old.bot] && LEVELS[old.level]) Object.assign(choice, old, { mode: MODES[old.mode] ? old.mode : 'gems' });
        try { input.touch = matchMedia('(pointer: coarse)').matches; } catch (e) { /* keep mouse */ }
        el.classList.toggle('touch', input.touch);
        resize(); menu();
    };
    const close = () => {
        if (!ui) return;
        cancelAnimationFrame(raf); raf = 0;
        ui.off.forEach(f => f());
        document.body.style.overflow = ui.overflow;
        ui.el.remove();
        const back = ui.focus;
        ui = null; G = null; resetInput();
        if (back && back.isConnected && back.focus) back.focus();
    };
    const resetInput = () => { input.keys = {}; input.tap = 0; input.move = null; input.aim = null; };
    const resize = () => {
        if (!ui) return;
        VW = ui.el.clientWidth; VH = ui.el.clientHeight; ui.dpr = Math.min(2, window.devicePixelRatio || 1);
        ui.view.width = Math.round(VW * ui.dpr); ui.view.height = Math.round(VH * ui.dpr);
        S = clamp(Math.min(VH / 13, VW / 11.5), 26, 78);
        if (VW / S > 24) S = VW / 24;
        if (G) draw();
    };

    // ---------- input ----------
    const GAME_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyE', 'KeyQ'];
    const keyDown = (e) => {
        if (!ui) return;
        if (e.key === 'Tab') {   // keep keyboard focus inside the window
            const all = [...ui.el.querySelectorAll('button')].filter(b => b.offsetParent);
            if (!all.length) return;
            const i = all.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : (i + 1) % all.length;
            e.preventDefault(); e.stopPropagation(); all[n].focus();
            return;
        }
        e.stopPropagation();     // the site's own shortcuts stay quiet while playing
        // still holding Space from the match? Don't let that press a button on the results screen
        if ((e.code === 'Space' || e.code === 'Enter') && (performance.now() < ui.hold || (G && G.over))) { e.preventDefault(); return; }
        if (e.key === 'Escape') { e.preventDefault(); if (G && !G.over && !G.paused) pause(); else if (G && G.paused) resume(); else close(); return; }
        if (!G || G.paused || G.over || !GAME_KEYS.includes(e.code)) return;
        e.preventDefault();
        setTouch(false);
        if (!e.repeat && e.code === 'Space') input.tap = G.t + 0.2;
        if (!e.repeat && e.code === 'KeyE') act('ult');
        if (!e.repeat && e.code === 'KeyQ') act('blink');
        input.keys[e.code] = true;
    };
    const setTouch = (v) => { if (input.touch !== v) { input.touch = v; ui.el.classList.toggle('touch', v); } };
    const stick = (s, x, y) => { const dx = x - s.x, dy = y - s.y; s.a = Math.atan2(dy, dx); s.l = Math.min(1, Math.hypot(dx, dy) / 50); };
    const at = (e) => { const r = ui.view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const pointerDown = (e) => {
        if (!G || G.paused) return;
        const [x, y] = at(e);
        e.preventDefault();
        try { ui.view.setPointerCapture(e.pointerId); } catch (err) { /* not needed */ }
        if (e.pointerType === 'mouse') { setTouch(false); return; }     // a mouse or touchpad doesn't shoot: Space does
        setTouch(true);
        const s = { id: e.pointerId, x, y, a: 0, l: 0, max: 0 };
        if (x < VW / 2 && !input.move) input.move = s; else if (!input.aim) input.aim = s;
    };
    const pointerMove = (e) => {
        const [x, y] = at(e);
        if (e.pointerType === 'mouse') return;
        [input.move, input.aim].forEach(s => { if (s && s.id === e.pointerId) { stick(s, x, y); s.max = Math.max(s.max, s.l); } });
    };
    const pointerUp = (e) => {
        if (e.pointerType === 'mouse') return;
        if (input.move && input.move.id === e.pointerId) input.move = null;
        if (input.aim && input.aim.id === e.pointerId) {
            const s = input.aim;
            // let go to fire; a quick tap aims for you; back to the middle cancels
            if (G && !G.paused && G.intro <= 0 && e.type === 'pointerup') {
                if (s.l > 0.25) attack(G.me, s.a, s.l * G.me.b.range);
                else if (s.max < 0.25) { input.aim = null; const a = autoAim(); attack(G.me, a.a, a.d); }
            }
            input.aim = null;
        }
    };

    // ---------- screens ----------
    const show = (html, over) => { ui.screen.className = `ba-screen${over ? ' over' : ''}`; ui.screen.innerHTML = html; ui.screen.hidden = false; ui.screen.scrollTop = 0; };
    const seg = (name, list) => `<div class="ba-seg">${list.map(([id, label]) => `<button type="button" data-set="${name}" data-v="${id}" aria-pressed="${choice[name] === id}">${label}</button>`).join('')}</div>`;
    const CUP = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="#ffd166" d="M5 2h10v2h3v2a4 4 0 0 1-4 4h-.4A4.500 4.500 0 0 1 11 12v3h3v3H6v-3h3v-3a4.500 4.500 0 0 1-2.600-2H6a4 4 0 0 1-4-4V4h3z"/></svg>';
    const portrait = (cv, id, zoom) => {
        const c = cv.getContext('2d'), n = cv.width;
        c.translate(n / 2, n * 0.58); c.scale(n * zoom, n * zoom);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0.32, 0.46, 0.13, 0, 0, 7); c.fill();
        drawBot(c, id, 0.45);
    };
    const menu = () => {
        G = null; cancelAnimationFrame(raf); raf = 0; ui.hud.hidden = true;
        if (!isOpen(choice.bot)) choice.bot = 'ping';
        const b = BOTS[choice.bot], s = load(statsKey(), {});
        show(`<div class="ba-box">
            <div class="ba-head"><div><h2>Byte Arena</h2><p>${s.played ? `${s.wins} win${s.wins === 1 ? '' : 's'} from ${s.played} match${s.played === 1 ? '' : 'es'}` : 'Win matches to earn trophies and unlock robots'}</p></div>
                <div class="ba-row"><span class="ba-cup" aria-label="${s.trophies || 0} trophies">${CUP}${s.trophies || 0}</span><button type="button" class="ba-x" data-do="close">Close</button></div></div>
            <div class="ba-stage"><canvas width="420" height="420" data-bot="${choice.bot}" data-zoom="0.72" aria-hidden="true"></canvas>
                <div><h3>${b.name}</h3><p>${b.role}</p><p><b>Attack:</b> ${b.attack}.</p><p><b>Super:</b> ${b.ult}.</p>
                ${['Health', 'Speed', 'Damage'].map((n, i) => `<div class="ba-stat"><span>${n}</span><i style="--v:${b.stats[i] * 20}%"></i></div>`).join('')}</div></div>
            <div class="ba-bots">${IDS.map(id => { const ok = isOpen(id); return `<button type="button" class="ba-bot" data-set="bot" data-v="${id}" aria-pressed="${choice.bot === id}" ${ok ? '' : 'aria-disabled="true"'}><canvas width="140" height="140" data-bot="${id}" data-zoom="0.66" aria-hidden="true"></canvas><b>${BOTS[id].name}</b>${ok ? '' : `<span>${BOTS[id].unlock} trophies</span>`}</button>`; }).join('')}</div>
            <div class="ba-modes">${Object.entries(MODES).map(([id, m]) => `<button type="button" class="ba-mode" data-set="mode" data-v="${id}" aria-pressed="${choice.mode === id}"><b>${m.name}</b><span>${m.note}</span></button>`).join('')}</div>
            <div class="ba-row ba-last">
                <fieldset class="ba-set"><legend>Opponents</legend>${seg('level', Object.entries(LEVELS).map(([k, v]) => [k, v.label]))}</fieldset>
                <button type="button" class="ba-go" data-do="play">Play</button></div>
            ${input.touch
                ? '<p class="ba-help"><b>Left thumb</b> moves. <b>Right thumb</b> aims: drag and let go to shoot, or tap to aim automatically. Hide in the purple coils.</p>'
                : '<div class="ba-keys"><span><kbd>WASD</kbd>or arrows to move</span><span><kbd>Space</kbd>shoot (aims for you)</span><span><kbd>E</kbd>Super</span><span><kbd>Q</kbd>Blink through walls</span></div>'}
        </div>`);
        ui.screen.querySelectorAll('canvas[data-bot]').forEach(cv => portrait(cv, cv.dataset.bot, +cv.dataset.zoom));
    };
    const screenClick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.getAttribute('aria-disabled') === 'true') return;
        if (b.dataset.set) {
            choice[b.dataset.set] = b.dataset.v;
            save(statsKey(), { ...load(statsKey(), {}), choice: { ...choice } });
            menu();
            const again = ui.screen.querySelector(`[data-set="${b.dataset.set}"][data-v="${b.dataset.v}"]`);
            if (again) again.focus({ preventScroll: true });
        }
        const what = { close, play: start, menu, resume }[b.dataset.do];
        if (what) what();
    };
    const start = () => {
        newMatch(); resetInput();
        ui.screen.hidden = true; ui.hud.hidden = false; hudWas = {};
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        lastT = performance.now();
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    };
    const pause = () => {
        if (!G || G.paused || G.over) return;
        G.paused = true; resetInput(); cancelAnimationFrame(raf); raf = 0;
        show(`<div class="ba-box" style="max-width:480px"><h2>Paused</h2>${input.touch ? '' : '<div class="ba-keys"><span><kbd>WASD</kbd>move</span><span><kbd>Space</kbd>shoot</span><span><kbd>E</kbd>Super</span><span><kbd>Q</kbd>Blink</span></div>'}<div class="ba-row"><button type="button" class="ba-go" style="margin:0" data-do="resume">Keep playing</button><button type="button" class="ba-second" data-do="menu">Leave match</button></div></div>`, true);
        ui.screen.querySelector('button').focus();
    };
    const resume = () => { if (!G || !G.paused) return; G.paused = false; ui.screen.hidden = true; lastT = performance.now(); raf = requestAnimationFrame(frame); };
    const results = () => {
        const me = G.me, solo = G.mode === 'solo', tr = G.trophies;
        const nth = ['', '1st', '2nd', '3rd'][G.result] || `${G.result}th`;
        const worth = (f) => f.dealt + f.healed + f.kos * 40 + f.goals * 150 + f.bits * 15, star = [...G.fighters].sort((a, b) => worth(b) - worth(a))[0];
        const title = solo ? (G.result === 1 ? 'Last one standing!' : `You came ${nth}`) : ['Draw', 'Victory!', 'Defeat'][G.result];
        ui.hud.hidden = true;
        show(`<div class="ba-box" style="max-width:620px"><h2>${title}</h2>
            <div class="ba-row" style="align-items:center"><span class="ba-cup">${CUP}${tr.now}</span><b class="${tr.change < 0 ? 'ba-down' : 'ba-up'}" style="font-size:20px">${tr.change > 0 ? '+' : ''}${tr.change} trophies</b></div>
            ${tr.opened.map(id => `<p class="ba-new"><b>New robot unlocked: ${BOTS[id].name}!</b> ${BOTS[id].role}.</p>`).join('')}
            <div class="ba-nums">${solo ? `<div><b>${nth}</b>of 8</div>` : `<div><b>${G.score[0]}–${G.score[1]}</b>score</div>`}<div><b>${me.kos}</b>knockout${me.kos === 1 ? '' : 's'}</div><div><b>${Math.round(me.dealt)}</b>damage</div>${me.healed >= 1 ? `<div><b>${Math.round(me.healed)}</b>repaired</div>` : ''}${me.goals ? `<div><b>${me.goals}</b>goal${me.goals === 1 ? '' : 's'}</div>` : ''}</div>
            ${solo ? '' : `<div class="ba-row" style="align-items:center"><canvas width="140" height="140" style="width:70px;height:70px" data-bot="${star.id}" data-zoom="0.66" aria-hidden="true"></canvas><p><b style="color:#fff">Best robot: ${star.name}</b><br>${star.team === me.team ? 'Your team' : 'The other team'}, playing ${star.b.name}</p></div>`}
            <div class="ba-row"><button type="button" class="ba-go" style="margin:0" data-do="play">Play again</button><button type="button" class="ba-second" data-do="menu">Robots and modes</button><button type="button" class="ba-second" data-do="close">Close</button></div></div>`, true);
        ui.screen.querySelectorAll('canvas[data-bot]').forEach(cv => portrait(cv, cv.dataset.bot, +cv.dataset.zoom));
        ui.hold = performance.now() + 900; resetInput();
        ui.screen.querySelector('button').focus();
    };
    let hudWas = {};
    const setHud = (key, el, html) => { if (hudWas[key] !== html) { hudWas[key] = html; el.innerHTML = html; } };
    const hud = () => {
        const me = G.me, left = Math.max(0, Math.ceil((TIME[G.mode] || 0) - G.t)), clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        setHud('top', ui.top, G.mode === 'solo' ? `${G.fighters.filter(f => !f.dead).length} left`
            : `<span class="us">${G.score[0]}</span> – <span class="them">${G.score[1]}</span> &nbsp; ${G.hold ? `${G.hold.team === me.team ? 'You win' : 'They win'} in ${Math.ceil(G.hold.left)}` : left ? clock : { team: 'Next knockout wins', ball: 'Next goal wins', gems: 'Next lead wins' }[G.mode]}`);
        ui.event.hidden = !G.event;
        if (G.event) setHud('event', ui.event, `<b>${G.event.name}</b>${G.event.left > EVENT_LEN - 3.5 ? G.event.note : ''}`);
        setHud('feed', ui.feed, G.feed.map(q => `<div>${q.text}</div>`).join(''));
        const wait = me.dead && G.mode !== 'solo' && !G.over && G.restart <= 0;
        ui.count.hidden = !wait;
        if (wait) setHud('count', ui.count, `Back in ${Math.ceil(me.back)}`);
        const b = Math.round((1 - me.blink / BLINK_CD) * 50) * 2, u = Math.round(me.ult * 50) * 2;
        if (hudWas.b !== b) { hudWas.b = b; ui.blink.style.setProperty('--v', `${b}%`); ui.blink.classList.toggle('ready', b >= 100); }
        if (hudWas.u !== u) { hudWas.u = u; ui.ult.style.setProperty('--v', `${u}%`); ui.ult.classList.toggle('ready', me.ult >= 1); }
    };
    const frame = (now) => {
        if (!ui || !G || G.paused) return;
        const dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;
        step(dt); draw(); hud();
        if (G.over && G.endIn <= 0) { raf = 0; results(); return; }
        raf = requestAnimationFrame(frame);
    };

    // ---------- secret way in ----------
    // Type the secret word on any page, or tap the logo 7 times (for phones).
    // Only scrambled numbers are stored, so the word can't be read here. STEPS
    // holds each beginning of the word (2 letters or more), so the site's one-key
    // shortcuts stay quiet while it is being typed.
    // To change it: on the site press F12, run ByteArena.scramble('NEW WORD') in
    // the console, then paste the two values it prints below.
    const LENGTH = 9;
    const STEPS = [5448027865216618, 3725444445140070, 1460383743098206, 142253191139237, 2760588755063795, 6146167174854008, 4627312662457445, 5059895208159533];
    const hash = (text) => {
        let a = 0xdeadbeef, b = 0x41c6ce57;
        for (const ch of text) {
            const c = ch.charCodeAt(0);
            a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
        }
        a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
        b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
        return 4294967296 * (2097151 & b) + (a >>> 0);
    };
    const scramble = (text) => {
        const t = String(text).toUpperCase().replace(/[^A-Z0-9]/g, '');
        return { LENGTH: t.length, STEPS: Array.from({ length: t.length - 1 }, (_, i) => hash(t.slice(0, i + 2))) };
    };
    // Something else is using the keyboard: a text box, a window or another game
    const busy = (e) => {
        const t = e.target;
        if (ui || (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'))) return true;
        if (typeof Ask !== 'undefined' && Ask.isOpen()) return true;
        return [...document.querySelectorAll('.modal-overlay, .auth-modal-overlay, .search-overlay, .game-modal')]
            .some(m => m.getClientRects().length && getComputedStyle(m).visibility !== 'hidden');
    };
    let typed = '', typedAt = 0;
    window.addEventListener('keydown', (e) => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1) return;
        if (busy(e)) { typed = ''; return; }
        if (e.timeStamp - typedAt > 3000) typed = '';
        typedAt = e.timeStamp;
        const space = e.key === ' ';
        if (space && typed.length < 2) return;
        if (!space) typed = (typed + e.key.toUpperCase()).slice(-LENGTH);
        // the longest ending of what was typed that could be the start of the word
        let n = typed.length;
        while (n >= 2 && hash(typed.slice(-n)) !== STEPS[n - 2]) n--;
        if (n < 2) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (n === LENGTH) { typed = ''; open(); }
    }, true);
    let taps = [];
    document.addEventListener('click', (e) => {
        if (!e.target.closest || !e.target.closest('.nav-brand')) { taps = []; return; }
        taps = [...taps.filter(t => e.timeStamp - t < 4000), e.timeStamp];
        if (taps.length >= 7) { taps = []; open(); }
    }, true);

    // match and advance are only used for testing
    return { open, close, scramble, match: () => G, advance: (dt) => step(dt) };
})();
