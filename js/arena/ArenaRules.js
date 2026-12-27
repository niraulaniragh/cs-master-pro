/**
 * ArenaRules.js - how Byte Arena plays: moving, shooting, computer players,
 * gadgets, the ten modes and who wins. The rules of Outbreak are in ArenaStorm.js. Nothing here draws or makes a sound.
 *
 *   const G = ArenaRules.start({ mode, bot, mods, level, map, bugLevel });
 *   ArenaRules.step(dt);          // moves the match on by dt seconds
 *
 * Whatever happens is added to G.news ({ k: 'shot', … }), and the view and the
 * sounds read it from there. Distances are in map tiles, times in seconds and
 * angles in radians, with y pointing down the map (towards the player's side).
 *
 * Every robot that a person plays has a pad: { x, y, fire, tap, aim, drive, gadget, emote }.
 * G.me is yours, and G.input is its pad. When friends play together, the rules run
 * on one device only and the others show a copy of the match (see ArenaShare.js).
 */
const ArenaRules = (() => {
    'use strict';
    const { ROBOTS, IDS, MODES, LEVELS, PARTS, NAMES, TILE, cleanMods, buildMap, MAPS } = typeof ArenaData !== 'undefined' ? ArenaData : require('./ArenaData.js');
    const { FLOOR, WALL, GRASS, CRATE, GOAL, POP } = TILE;
    const Storm = typeof ArenaStorm !== 'undefined' ? ArenaStorm : require('./ArenaStorm.js');

    const R = 0.38, AMMO = 3;
    const KOS = 10, GOALS = 3, BITS = 10, UPLOAD = 15, ROUNDS = 2, ZONE = 2.6, SERVER = 900;       // ZONE: how far a signal zone reaches. SERVER: its health
    const TIME = { team: 150, gems: 210, ball: 150, bugs: 180, crash: 150, zones: 150 };
    const BACK = { team: 3, bugs: 7, crash: 5, zones: 5, duos: 9 };         // seconds until a robot comes back. 4 in the other modes
    const CELLS = ['clock', 'giant', 'charge'], CELL = { clock: 8, giant: 9, charge: 0.1 };        // power cells, and how long each one lasts
    const PLACE_VOLTS = { solo: [0, 10, 8, 6, 4, 2, 0, -2, -3], duos: [0, 10, 5, 0, -3] };
    // How fast each robot's shots fly, so aiming can lead a moving rival. 0 is instant
    const SHOT_SPEED = { ping: 12.5, firewall: 11, stack: 0, kernel: 17, patch: 10, router: 13.5, proxy: 10.5, glitch: 16, volt: 0, breeze: 9, popup: 9.5, fork: 12 };
    const LOB = (d) => 0.33 + d * 0.07;        // how long a thrown bomb is in the air

    // ---------- helpers ----------
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
    const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));     // the short way round
    const shuffled = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

    let G = null;           // the match being played
    const royale = () => MODES[G.mode].kind === 'free';                     // Last one standing and Dual Core
    const has = (f, part) => !!f.mods && f.mods.includes(part);             // is the robot carrying this module?

    // The numbers, words and big messages that come with something that happened. They
    // depend on who is looking, so every player's own device makes them
    const person = (q) => ({ name: q.name, id: q.id, team: q.team, kind: q.kind });
    const WORDS = {
        hit: (e) => { if (e.q === G.me && e.by) G.pain = { a: angle(e.q, e.by), t: 0 }; if (e.q === G.me || e.by === G.me) float(String(e.dmg), e.q, e.q === G.me ? 'hurt' : e.big ? 'big' : 'hit'); },
        blocked: (e) => { if (e.by === G.me) float('Blocked', e.q, 'note'); },
        heal: (e) => float(`+${e.n}`, e.q, 'heal'),
        ko: (e) => {
            if (e.by === G.me && e.q !== G.me) {        // a few in a row get a big word
                const s = G.streak; s.n = G.t - s.t < 6 ? s.n + 1 : 1; s.t = G.t;
                if (s.n > 1) banner(['Double knockout!', 'Triple knockout!'][s.n - 2] || 'Unstoppable!', '', 'gold'); else float('Knockout!', e.q, 'ko');
            }
            G.feed.unshift({ by: e.by ? person(e.by) : null, to: person(e.q), t: 0 }); G.feed.length = Math.min(G.feed.length, 4);
        },
        gone: (e) => { if (e.q.kind === 'bug' && e.by && e.by === G.me) float('Squashed!', e.q, 'note'); },
        gotBit: (e) => { if (e.by === G.me) float(`${e.n} bit${e.n === 1 ? '' : 's'}`, e.by, 'gold'); },
        gotChip: (e) => { if (e.by === G.me) float('Stronger!', e.by, 'gold'); },
        crash: (e) => float('Shell open!', e.q, 'gold'),
        goal: (e) => banner('Goal!', e.by ? (e.by.team === e.team ? `${e.by.name} scored` : 'Own goal') : '', e.team === G.me.team ? 'good' : 'bad'),
        out: (e) => { if (e.q === G.me && !G.over) banner(`${nth(e.place)} place`, 'Watch the others finish', 'bad'); },
        roundWon: (e) => { const us = e.won - 1 === G.me.team; banner(!e.won ? 'Nobody wins this one' : us ? 'Round won!' : 'Round lost', '', us ? 'good' : e.won ? 'bad' : ''); },
        alarm: (e) => { if (e.team === G.me.team) notice('Your server is under attack!', '#ff8794'); },
        zoneTake: (e) => notice(e.team === G.me.team ? 'Your team has the signal' : 'They have the signal', e.team === G.me.team ? '#6fdcff' : '#ff8794'),
        zone: () => notice('The corruption is closing in', '#e3a8ff'),
        cellSoon: (e) => notice(`${CELL_NAME[CELLS[e.n]]} cell on its way`, '#ffe680'),
        gotCell: (e) => { const us = e.by.team === G.me.team; if (e.by === G.me) banner(`${CELL_NAME[CELLS[e.n]]}!`, CELL_NOTE[CELLS[e.n]], 'gold'); else notice(us ? `${e.by.name} got the ${CELL_NAME[CELLS[e.n]]} cell` : `They got the ${CELL_NAME[CELLS[e.n]]} cell`, us ? '#8df0b4' : '#ff8794'); },
        onFire: (e) => { const us = e.q.team === G.me.team; if (e.q === G.me) banner('On fire!', 'Faster until somebody stops you', 'gold'); else notice(us ? `${e.q.name} is on fire!` : `${e.q.name} is on fire! Stop them for a full Overdrive`, us ? '#8df0b4' : '#ffb04d'); },
        bounty: (e) => { if (e.by === G.me) float('Overdrive!', e.by, 'gold'); },
        wave1: (e) => banner(`Wave ${e.n}`, e.big === 2 ? 'The giant bug is here' : e.big ? 'Ransomware! Stay out of its circle' : WAVE_NOTE[e.n] || '', 'gold'),
        waveDone: (e) => banner(`Wave ${e.n} done`, '', 'good'),
        combo: (e) => banner(`${e.n} in a row!`, '', 'gold'),
        lock: (e) => { if (e.q === G.me) float('Locked!', e.q, 'hurt'); },
        chose: (e) => { if (e.by === G.me) { const u = Storm.UPS[e.up] || Storm.FUSE[e.up]; if (u) float(`${u.name}!`, e.by, 'gold'); } },
        spawn: (e) => { if (G.mode === 'duos' && e.q !== G.me && e.q.team === G.me.team) notice('Your partner is back', '#8df0b4'); },
        freeze: (e) => { if (e.by === G.me || e.q === G.me) float('Frozen!', e.q, 'note'); },
        backup: (e) => { if (e.q.team === G.me.team) float('Backup battery!', e.q, 'note'); },
        emote: (e) => { e.q.mood = { n: e.n, t: 0 }; },
        finish: (e) => {
            if (G.mode === 'storm') banner('Overrun!', `You reached wave ${G.storm.wave}`, '');
            else if (!royale()) banner(G.mode === 'bugs' ? (e.place === 1 ? 'Bug squashed!' : 'The bug wins') : e.place === 1 ? 'Victory!' : e.place === 2 ? 'Defeat' : 'Draw', '', e.place === 1 ? 'good' : e.place === 2 ? 'bad' : '');
            else if (e.place === 1) banner(G.mode === 'duos' ? 'Last pair standing!' : 'Last one standing!', '', 'good'); else if (!G.online && G.mode === 'solo') banner('Knocked out', '', 'bad'); else banner(`${nth(e.place)} place`, '', 'bad');
        }
    };
    const CELL_NAME = { clock: 'Overclock', giant: 'Giant', charge: 'Charge' }, CELL_NOTE = { clock: 'Shots reload much faster', giant: 'Bigger, tougher and stronger', charge: 'Overdrive and gadget are ready' };
    const WAVE_NOTE = { 1: 'Viruses run at you', 2: 'Worms copy themselves when they burst', 3: 'Logic bombs go off next to you', 4: 'Spyware shoots from far away', 6: 'Trojans look like crates', 7: 'Adware puts pop-ups in your way' };
    const nth = (n) => ['', '1st', '2nd', '3rd'][n] || `${n}th`;
    const tell = (k, o) => { const e = { k, ...o }; if (G.news.length < 400) G.news.push(e); if (WORDS[k]) WORDS[k](e); return e; };
    const float = (text, q, kind = 'hit') => {
        const n = Number(text), old = n ? G.floats.find(o => o.q === q && o.n && (o.kind === 'heal') === (kind === 'heal') && o.t < 0.4) : null;
        if (old) { old.n += n; old.text = (kind === 'heal' ? '+' : '') + old.n; old.t = 0; old.x = q.x; old.y = q.y; if (kind === 'big') old.kind = kind; return; }     // quick hits add up into one number
        if (G.floats.length < 40) G.floats.push({ text, n, q, x: q.x + rand(-0.25, 0.25), y: q.y, up: q.kind === 'boss' ? 2 : 1.25, kind, t: 0 });
    };

    // ---------- the map ----------
    const tile = (x, y) => (x < 0 || y < 0 || x >= G.w || y >= G.h) ? WALL : G.tiles[Math.floor(y)][Math.floor(x)];
    const popAt = (x, y) => G.pops.get(Math.floor(y) * G.w + Math.floor(x));
    // Stops shots. A team's own pop-up windows let its shots through
    const solid = (x, y, team) => { const t = tile(x, y); return t === WALL || t === CRATE || t === GOAL || (t === POP && popAt(x, y)?.team !== team); };
    const blocked = (x, y) => { const t = tile(x, y); return t !== FLOOR && t !== GRASS; };           // stops robots
    const free = (x, y, r = R) => !blocked(x - r, y - r) && !blocked(x + r, y - r) && !blocked(x - r, y + r) && !blocked(x + r, y + r);
    const sees = (a, b, team = a.team) => {     // is the straight line between two points clear?
        const d = dist(a, b), n = Math.ceil(d / 0.25);
        for (let i = 1; i < n; i++) if (solid(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, team)) return false;
        return true;
    };
    // The closest open tile, measured properly, so it doesn't lean towards one side of the map
    const nearestOpen = (x, y) => {
        x = clamp(x, 1, G.w - 2); y = clamp(y, 1, G.h - 2);
        if (!blocked(x, y)) return [Math.floor(x) + 0.5, Math.floor(y) + 0.5];
        for (let r = 1; r < 6; r++) {
            let best = null, bd = 99;
            for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
                if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || blocked(x + dx, y + dy)) continue;
                const a = Math.floor(x + dx) + 0.5, b = Math.floor(y + dy) + 0.5, d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = [a, b]; }
            }
            if (best) return best;
        }
        return [x, y];
    };
    const setTile = (x, y, t) => { G.tiles[y][x] = t; G.changed++; };
    const breakWall = (x, y) => { if (G.tiles[y]?.[x] !== WALL || x < 1 || y < 1 || x > G.w - 2 || y > G.h - 2) return; setTile(x, y, FLOOR); tell('wall', { x: x + 0.5, y: y + 0.5, skin: G.skin[y][x] }); };

    const carries = (f) => !!(G.ball && G.ball.carrier === f);
    // Robots in the fibre are hidden until someone is close or they attack
    const canSpot = (a, b) => {
        if (b.dead) return false;
        const d = dist(a, b);
        if (b.hide > 0) return d < 1.3;                                      // Kernel's Sleep mode
        return b.kind !== 'robot' || tile(b.x, b.y) !== GRASS || d < 2.1 || b.shown > 0;
    };
    // What the corruption has left. On a tall map it comes faster from the ends, so it meets in the middle
    const safeBox = () => { const x = G.zone, y = G.zone * G.h / G.w; return { x0: x, y0: y, x1: G.w - x, y1: G.h - y }; };
    const isSafe = (x, y, pad = 0) => { const s = safeBox(); return x > s.x0 + pad && x < s.x1 - pad && y > s.y0 + pad && y < s.y1 - pad; };
    // Everyone a team can hurt: robots, turrets, copies and bugs
    // (made once a step and after every loss, because with a map full of malware it is asked for all the time)
    const foes = (team) => (G.near[team] || (G.near[team] = G.robots.concat(G.units).filter(q => !q.dead && q.team !== team)));
    const pals = (f) => G.robots.filter(q => !q.dead && q.team === f.team);

    // ---------- starting a match ----------
    const makeRobot = (id, team, name, spot, paint = 0, mods = []) => {
        const def = ROBOTS[id];
        return {
            kind: 'robot', id, def, team, name, paint, mods: cleanMods(mods), r: R, x: spot[0] + 0.5, y: spot[1] + 0.5, home: spot, vx: 0, vy: 0, mx: 0, my: 0, kx: 0, ky: 0, face: team === 1 ? Math.PI / 2 : -Math.PI / 2,
            max: def.hp, hp: def.hp, power: 1, chips: 0, ammo: AMMO, load: 0, wait: 0, queue: [], drive: 0, gadget: 0, shield: 0, slow: 0, stun: 0, dead: false, back: 0,
            fast: 0, hide: 0, ice: 0, saved: false, said: 0, mood: null, run: 0, fire: false, boost: '', boostT: 0, again: null,
            clip: AMMO, range: def.range, rush: 1, pace: 1, cool: 1, spark: 1, up: null, offer: null, locked: 0, flow: 0, guarded: false,         // what Outbreak's upgrades change
            calm: 0, shown: 0, flash: 0, fired: 9, struck: 9, kos: 0, outs: 0, dealt: 0, healed: 0, bits: 0, goals: 0, squashed: 0, dash: null, zap: 0,
            ai: { t: rand(0, 0.3), path: [], target: null, since: 0, side: pick([-1, 1]), spot: rand(0, 6.28), rest: -9, reply: null, roam: null, strafe: null, dodge: null, crate: null }
        };
    };

    const start = (o) => {
        const mode = o.mode, grade = typeof o.level === 'object' && o.level ? o.level : LEVELS[o.level] || LEVELS.normal, index = o.map ?? Math.floor(Math.random() * MAPS[mode].length), m = buildMap(mode, index);
        G = {
            mode, level: grade, map: index, mapName: m.name, theme: m.theme, w: m.w, h: m.h, tiles: m.tiles, skin: m.skin, changed: 0,
            t: 0, intro: 3.4, over: false, endIn: 0, result: null, score: [0, 0], news: [], floats: [], feed: [], banner: null,
            robots: [], units: [], shots: [], bombs: [], chips: [], bits: [], stations: [], marks: [], crates: new Map(), pops: new Map(), ball: null, boss: null,
            near: {}, cell: null, cellIn: 18, cellNo: Math.floor(Math.random() * 3), storm: null, shards: [], gates: [],
            mines: [], servers: [], zones: m.zones.map(z => ({ ...z, by: -1, last: -1, busy: false })), points: [0, 0], round: 1, from: 0,
            zone: 0, notice: null, pain: null, streak: { n: 0, t: -9 }, nextBit: 1, hold: null, restart: 0, me: null, eye: null, auto: false, online: !!o.seats,
            input: newPad()
        };
        const names = shuffled(NAMES), others = shuffled(IDS.filter(i => i !== o.bot)), kit = () => kitFor(o.level);
        if (o.seats) G.robots = o.seats.map((s, i) => { const f = makeRobot(s.bot, mode === 'solo' ? i : s.team, s.name, s.spot, s.paint, s.mods); f.key = s.key || ''; f.trail = s.trail || ''; f.burst = s.burst || ''; return f; });
        else if (mode === 'solo') {
            const spots = shuffled(m.spots);
            G.robots = spots.map((s, i) => makeRobot(i ? others[i - 1] : o.bot, i, i ? names[i] : 'You', s, i ? 0 : o.paint, i ? kit() : o.mods));
        } else if (mode === 'storm') G.robots = [makeRobot(o.bot, 0, 'You', m.spots[0], o.paint, o.mods)];
        else if (mode === 'duos') {
            const corner = shuffled([0, 1, 2, 3]);
            for (let i = 0; i < 8; i++) G.robots.push(makeRobot(i ? others[i - 1] : o.bot, i >> 1, i ? names[i] : 'You', m.spots[corner[i >> 1] * 2 + i % 2], i ? 0 : o.paint, i ? kit() : o.mods));
        } else {
            const rivals = shuffled(IDS);
            G.robots = m.spots.map((s, i) => makeRobot(i === 0 ? o.bot : i < 3 ? others[i - 1] : rivals[i], i < 3 ? 0 : 1, i ? names[i] : 'You', s, i ? 0 : o.paint, i ? kit() : o.mods));
            // a healer in the team makes a Bug Hunt fairer
            if (mode === 'bugs' && o.bot !== 'patch' && !G.robots.some(r => r.id === 'patch') && Math.random() < 0.5) G.robots[2] = makeRobot('patch', 0, names[2], m.spots[2]);
        }
        for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (G.tiles[y][x] === CRATE) G.crates.set(y * G.w + x, { hp: 60, flash: 0 });
        if (mode === 'ball') resetBall();
        if (mode === 'crash') { G.servers = m.bases.map((at, team) => ({ kind: 'server', name: 'Server', team, x: at.x, y: at.y, r: 1.15, vx: 0, vy: 0, hp: SERVER, max: SERVER, face: team === 1 ? Math.PI / 2 : -Math.PI / 2, flash: 0, slow: 0, stun: 0, fired: 9, struck: 9, rang: 0 })); G.units.push(...G.servers); G.score = [100, 100]; }
        if (mode === 'storm') { storm.begin(); G.robots.forEach(storm.tune); }
        if (mode === 'bugs') { G.bugLevel = o.bugLevel || 1; G.boss = makeBoss(G.bugLevel); G.units.push(G.boss); }
        G.me = G.robots[0]; G.me.pad = G.input; if (o.wear) Object.assign(G.me, o.wear);          // trail and knockout effect
        return G;
    };
    const newPad = () => ({ x: 0, y: 0, fire: false, tap: 0, aim: null, drive: false, gadget: false, emote: 0 });
    // Computer players carry modules too: none on Easy, one on Normal and two on Hard
    const kitFor = (level) => shuffled(PARTS).slice(0, typeof level === 'object' && level ? (level.smart > 0.8 ? 2 : level.smart > 0.35 ? 1 : 0) : { easy: 0, hard: 2 }[level] ?? 1);
    // Dual Core with friends: who plays with who. "Change team" in the lobby puts you with the others who changed
    const pairs = (people) => {
        const two = (list) => Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2));
        const apart = [0, 1].flatMap(t => two(people.filter(p => (p.team ? 1 : 0) === t)));
        return apart.length > 4 ? two(people) : apart;
    };
    // For a match with friends: who plays which robot, and where each one starts. Computer
    // players fill the empty places. people: [{ key, name, bot, paint, mods, team }], this device first
    const deal = (mode, index, people, level = 'normal') => {
        const m = buildMap(mode, index), names = shuffled(NAMES), free = shuffled(IDS), taken = (team, id) => people.some(p => (MODES[mode].kind === 'free' || p.team === team) && p.bot === id);
        const computer = (team) => { const i = free.findIndex(id => !taken(team, id)), id = free.splice(Math.max(0, i), 1)[0] || pick(IDS); return { key: '', name: names.pop(), bot: id, paint: 0, mods: kitFor(level), team }; };
        const seat = (p, team, spot) => ({ key: p.key, name: p.name, bot: p.bot, paint: p.paint || 0, mods: cleanMods(p.mods), trail: p.trail || '', burst: p.burst || '', team, spot });
        if (mode === 'solo') { const spots = shuffled(m.spots); return spots.map((s, i) => seat(people[i] || computer(i), i, s)); }
        if (mode === 'storm') return people.slice(0, 3).map((p, i) => seat(p, 0, m.spots[i]));
        if (mode === 'duos') { const list = pairs(people), corner = shuffled([0, 1, 2, 3]); return Array.from({ length: 8 }, (_, i) => { const t = i >> 1; return seat((list[t] || [])[i % 2] || computer(t), t, m.spots[corner[t] * 2 + i % 2]); }); }
        const size = 3, out = [];
        for (const team of mode === 'bugs' ? [0] : [0, 1]) {
            const mine = people.filter(p => mode === 'bugs' || p.team === team).slice(0, size);
            for (let i = 0; i < size; i++) out.push(seat(mine[i] || computer(team), team, m.spots[team * 3 + i]));
        }
        return out;
    };

    const resetBall = () => { G.ball = { x: G.w / 2, y: G.h / 2, vx: 0, vy: 0, z: 0, vz: 0, carrier: null, by: null, lock: 0, roll: 0 }; };
    const goalOf = (team) => ({ x: G.w / 2, y: team === 0 ? 0.5 : G.h - 0.5 });     // where this team scores
    const sideOf = (team) => ({ x: G.w / 2, y: team === 0 ? G.h - 4 : 4 });          // this team's own end
    const bitsOf = (team) => G.robots.reduce((n, f) => n + (f.team === team ? f.bits : 0), 0);

    // ---------- damage ----------
    const banner = (text, sub = '', tone = '') => { G.banner = { text, sub, tone, t: 0 }; };
    const notice = (text, color) => { G.notice = { text, color, t: 0 }; };            // a small line under the score
    const heal = (f, n, by) => {
        if (f.dead || f.hp >= f.max) return 0;
        n = Math.min(n, f.max - f.hp);
        f.hp += n;
        if (by) { by.healed += n; by.drive = Math.min(1, by.drive + n / 180); }
        if (n >= 4) tell('heal', { x: f.x, y: f.y, q: f, n: Math.round(n) });
        return n;
    };
    // more: this comes from one of Outbreak's upgrades, so it doesn't set off others
    const hurt = (q, dmg, by, more) => {
        if (q.dead || G.over || (G.mode === 'rounds' && G.restart > 0)) return;
        if (q.guarded && storm.blocks(q)) return;
        if (q.shield > 0) { tell('blocked', { x: q.x, y: q.y, q, by }); return; }
        if (by) {
            dmg *= by.power || 1;
            if (by.boost === 'giant') dmg *= 1.3;
            if (by.up) dmg = storm.hit(by, q, dmg, more);
            if (has(by, 'rescue') && by.hp < by.max / 3) dmg *= 1.18;
            // computer players hit people, and whoever plays with them, less hard
            if (!by.pad && by.team !== q.team && G.robots.some(f => f.pad && (royale() ? f.team === q.team : f.team !== by.team))) dmg *= G.level.dmg * (royale() ? 0.85 : 1);
            if (q.open > 0) dmg *= 2;                                      // the giant bug's weak moment
            if (q.boost === 'giant') dmg *= 0.6;
            by.dealt += Math.min(dmg, q.hp);
            if (by.kind === 'robot') by.drive = Math.min(1, by.drive + dmg / ({ boss: 200, server: 240, mal: 260 }[q.kind] || 130) * by.spark);
        }
        const big = q.open > 0 || TOOLS.crit; TOOLS.crit = false;
        dmg = Math.max(1, Math.round(dmg));
        q.hp -= dmg; q.calm = 0; q.flash = 0.12; q.struck = 0; q.hide = 0;
        tell('hit', { x: q.x, y: q.y, q, by, dmg, big });
        if (q.kind === 'server') { G.score[q.team] = Math.ceil(Math.max(0, q.hp) / q.max * 100); if (G.t > q.rang) { q.rang = G.t + 9; tell('alarm', { team: q.team }); } }
        if (q.hp <= 0) { q.hp = 0; q.dead = true; G.near = {}; if (q.kind !== 'robot') lostUnit(q, by); else if (!q.up || !storm.saved(q)) knockOut(q, by); }
        else if (!q.saved && q.hp < q.max * 0.25 && has(q, 'backup')) { q.saved = true; q.shield = 1.5; tell('backup', { x: q.x, y: q.y, q }); }
    };
    const slow = (q, t) => { if (!(q.shield > 0)) q.slow = Math.max(q.slow || 0, t); };
    const stun = (q, t) => { if (!(q.shield > 0) && q.kind !== 'server') { q.stun = Math.max(q.stun || 0, q.kind === 'boss' ? t * 0.5 : t); tell('stun', { x: q.x, y: q.y, q }); } };
    const push = (q, a, v) => { if (q.kind === 'boss' || q.kind === 'sentry' || q.kind === 'server' || q.shield > 0) return; q.kx = Math.cos(a) * v; q.ky = Math.sin(a) * v; };

    const lostUnit = (q, by) => {
        if (q.kind === 'mal') { storm.squash(q, by); return; }
        if (q.kind === 'boss' && G.mode === 'storm') { G.boss = null; storm.bossGone(q, by); return; }
        if (q.kind === 'server') { tell('serverGone', { x: q.x, y: q.y, team: q.team }); finish(q.team === G.me.team ? 2 : 1); return; }
        tell('gone', { x: q.x, y: q.y, q, by });
        if (q.fake) explode(q.x, q.y, 1.4, 22, q.by);                        // Fork's decoy bursts either way
        if (q.kind === 'bug' && by && by.kind === 'robot') by.squashed++;
        if (q.kind === 'boss') { G.units.forEach(u => { if (u !== q && !u.dead) { u.dead = true; tell('gone', { x: u.x, y: u.y, q: u }); } }); finish(1); }
    };
    // Last one standing and Dual Core: chips fall out. In Dual Core your partner can wait for you to come back
    const outOf = (f) => {
        for (let i = 0; i < 1 + Math.floor(f.chips / 2); i++) dropChip(f.x + rand(-0.5, 0.5), f.y + rand(-0.5, 0.5));
        const mates = G.robots.filter(q => q.team === f.team), left = new Set(G.robots.filter(q => !q.dead).map(q => q.team));
        if (left.has(f.team)) { f.chips = Math.floor(f.chips / 2); grow(f); f.back = BACK.duos; return; }
        mates.forEach(q => { q.place = left.size + 1; q.back = 0; if (G.online) tell('out', { q, place: q.place }); });
        // On your own it ends when you're out. With friends it goes on until one is left, or only computer players are
        if (left.size === 1) G.robots.forEach(q => { if (left.has(q.team)) q.place = 1; });
        if (G.online ? left.size < 2 || !G.robots.some(q => q.pad && left.has(q.team)) : f.team === G.me.team || left.size < 2) finish(G.me.place || 1);
    };
    const grow = (f) => { f.power = 1 + f.chips * 0.08; f.max = f.def.hp + f.chips * 12; };           // what chips do
    const knockOut = (f, by) => {
        f.queue = []; f.dash = null; f.outs++; f.stun = f.slow = f.fast = f.hide = f.ice = 0;
        if (by) by.kos = (by.kos || 0) + 1;
        tell('ko', { x: f.x, y: f.y, q: f, by });
        // three in a row without going out: on fire. Whoever stops you gets a full Overdrive
        if (f.fire && by && by.kind === 'robot') { by.drive = 1; tell('bounty', { q: f, by }); }
        Object.assign(f, { run: 0, fire: false, boost: '', boostT: 0, again: null });
        if (by && by.kind === 'robot' && !by.dead && ++by.run === 3) { by.fire = true; tell('onFire', { q: by }); }
        if (G.mode === 'storm') { if (G.robots.some(q => !q.dead)) f.back = 12; else finish(2); return; }
        if (by && by.ai && !by.pad && Math.random() < 0.16) emote(by, pick([0, 1, 5]));
        for (; f.bits > 0; f.bits--) G.bits.push({ x: f.x, y: f.y, vx: rand(-3.5, 3.5), vy: rand(-3.5, 3.5), t: 0, one: Math.random() < 0.5 });
        if (carries(f)) dropBall(f, 0, 0);
        if (royale()) { outOf(f); return; }
        if (G.mode === 'rounds') return;            // nobody comes back. stepRounds sees when a whole team is out
        f.back = BACK[G.mode] || 4;
        if (G.mode === 'bugs' && !G.robots.some(q => !q.dead)) finish(2);
        if (G.mode === 'team') {
            G.score[1 - f.team]++;
            if (G.score[1 - f.team] >= KOS || G.t >= TIME.team) finish(G.score[0] > G.score[1] ? 1 : 2);
        }
    };
    // place: 1 is a win. In team games 2 is a loss and 0 a draw; in Last one standing and Dual Core it's the finishing position
    const finish = (place) => {
        if (G.over) return;
        G.over = true; G.endIn = 2.4; G.result = place;
        G.volts = G.mode === 'storm' ? clamp(Math.floor((G.storm.wave - 1) * 0.9), 0, 15) : PLACE_VOLTS[G.mode] ? PLACE_VOLTS[G.mode][place] || 0 : place === 1 ? 8 : place === 2 ? (G.mode === 'bugs' ? -1 : -3) : 0;
        tell('finish', { place });
        G.robots.forEach(f => { if (!f.pad && !f.dead && Math.random() < 0.45) emote(f, (place === 1) === (f.team === G.me.team) ? pick([0, 1, 5]) : pick([3, 5])); });
    };
    // A little face over a robot's head. The computer players in your team sometimes answer
    const emote = (f, n) => {
        if (f.dead || f.said > 0 || !(n >= 0 && n < 12)) return false;
        f.said = 1.8; tell('emote', { q: f, n });
        if (f.pad) { const p = pick(G.robots.filter(q => q !== f && !q.dead && !q.pad && q.team === f.team)); if (p && Math.random() < 0.5) p.ai.reply = { n: n === 3 || n === 4 ? pick([3, 5]) : pick([n, 0, 5]), t: rand(0.5, 1.2) }; }
        return true;
    };

    const dropChip = (x, y) => { if (!free(x, y, 0.15)) [x, y] = nearestOpen(x, y); G.chips.push({ x, y, t: 0 }); };
    const hitCrate = (tx, ty, dmg) => {
        const c = G.crates.get(ty * G.w + tx);
        if (!c) return;
        c.hp -= dmg; c.flash = 0.15;
        if (c.hp > 0) { tell('crate', { x: tx + 0.5, y: ty + 0.5 }); return; }
        G.crates.delete(ty * G.w + tx); setTile(tx, ty, FLOOR);
        tell('crateGone', { x: tx + 0.5, y: ty + 0.5 }); dropChip(tx + 0.5, ty + 0.5);
    };
    const closePop = (key) => { const p = G.pops.get(key); if (!p) return; G.pops.delete(key); setTile(key % G.w, Math.floor(key / G.w), p.was); tell('popGone', { x: key % G.w + 0.5, y: Math.floor(key / G.w) + 0.5 }); };
    const hitPop = (x, y, dmg) => { const key = Math.floor(y) * G.w + Math.floor(x), p = G.pops.get(key); if (!p) return; p.hp -= dmg; p.flash = 0.12; tell('popHit', { x, y }); if (p.hp <= 0) closePop(key); };
    const explode = (x, y, r, dmg, by, breaks) => {
        tell('boom', { x, y, r, by });
        foes(by.team).forEach(q => { const d = dist(q, { x, y }) - (q.r - R); if (d < r + R * 0.6) { hurt(q, dmg * (d < r * 0.55 ? 1 : 0.65), by); push(q, angle({ x, y }, q), 4.5); } });
        for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) {
            if (Math.hypot(tx + 0.5 - x, ty + 0.5 - y) > r + 0.2) continue;
            const t = tile(tx, ty);
            if (t === CRATE) hitCrate(tx, ty, dmg);
            else if (t === POP && popAt(tx, ty)?.team !== by.team) hitPop(tx + 0.5, ty + 0.5, dmg);
            else if (breaks && t === WALL) breakWall(tx, ty);
        }
    };

    // ---------- shots ----------
    const shot = (f, a, o) => {
        const s = { x: f.x + Math.cos(a) * 0.45, y: f.y + Math.sin(a) * 0.45, a, by: f, team: f.team, left: o.range, v: 11, dmg: 10, far: 0, r: 0.12, bounce: 0, curve: 0, heal: 0, slow: 0, pierce: false, grow: 0, split: false, freeze: 0, look: 'pellet', color: f.def ? f.def.color : '#fff', met: new Set(), t: 0, ...o };
        if (solid(s.x, s.y, s.team)) { s.x = f.x; s.y = f.y; }
        G.shots.push(s);
        return s;
    };
    const bomb = (f, x, y, o) => {
        x = clamp(x, 1.2, G.w - 1.2); y = clamp(y, 1.2, G.h - 1.2);
        G.bombs.push({ x0: f.x, y0: f.y, x, y, t: 0, len: LOB(dist(f, { x, y })) + (o.late || 0), by: f, team: f.team, ...o });
    };
    // Volt's lightning: the rival nearest to where it points, then up to two more close by
    const zap = (f, a) => {
        const reach = f.range + 0.4, near = (q) => dist(f, q) - (q.r - R), off = (q) => Math.abs(turnTo(a, angle(f, q)));
        let last = foes(f.team).filter(q => canSpot(f, q) && near(q) < reach && off(q) < 0.45 && sees(f, q)).sort((p, q) => near(p) + off(p) * 4 - near(q) - off(q) * 4)[0];
        const line = [[f.x, f.y]], met = new Set();
        for (const dmg of [20, 13, 9]) {
            if (!last) break;
            line.push([last.x, last.y]); met.add(last); hurt(last, dmg, f);
            const from = last;
            last = foes(f.team).filter(q => !met.has(q) && dist(q, from) < 3 && sees(from, q, f.team)).sort((p, q) => dist(p, from) - dist(q, from))[0];
        }
        if (line.length === 1) {        // nobody there: it hits a crate, a window or the end of its reach
            let x = f.x, y = f.y;
            for (let d = 0.4; d < reach; d += 0.2) {
                x = f.x + Math.cos(a) * d; y = f.y + Math.sin(a) * d;
                if (solid(x, y, f.team)) { if (tile(x, y) === CRATE) hitCrate(Math.floor(x), Math.floor(y), 20); else if (tile(x, y) === POP) hitPop(x, y, 20); break; }
            }
            line.push([x, y]);
        }
        tell('zap', { line, by: f });
    };

    // Each attack does its thing and gives back how long until the next one can start
    const ATTACKS = {
        ping: (f, a) => { f.queue = [0, 0.09, 0.18].map(t => ({ t, a, o: { v: 12.5, dmg: 15, range: f.range, look: 'dart' }, wobble: 0.035 })); return 0.34; },
        firewall: (f, a) => { for (let i = -3; i <= 3; i++) shot(f, a + i * 0.1 + rand(-0.03, 0.03), { v: 11, dmg: 6.3, range: f.range * rand(0.88, 1), look: 'ember' }); return 0.45; },
        stack: (f, a, reach) => { const d = clamp(reach || f.range, 1, f.range); bomb(f, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, { r: 1.5, dmg: 43 }); return 0.5; },
        kernel: (f, a) => { shot(f, a, { v: 17, dmg: 30, far: 15, range: f.range, r: 0.15, look: 'slug' }); return 0.55; },
        patch: (f, a) => { for (let i = -2; i <= 2; i++) shot(f, a + i * 0.13, { v: 10, dmg: 8, range: f.range, r: 0.16, heal: 7, look: 'pulse' }); return 0.45; },
        router: (f, a) => { for (const s of [-0.05, 0.05]) shot(f, a + s, { v: 13.5, dmg: 17.5, range: f.range, bounce: 3, look: 'orb' }); return 0.4; },
        proxy: (f, a) => { shot(f, a, { v: 10.5, dmg: 27, range: f.range, r: 0.18, curve: 1.7, look: 'rocket' }); return 0.5; },
        glitch: (f, a) => { f.dash = { a, left: f.range, v: 16, dmg: 30, push: 0, met: new Set() }; return 0.35; },
        volt: (f, a) => { zap(f, a); return 0.45; },
        breeze: (f, a) => { const freeze = f.ice > 0 ? 1 : 0; f.ice = 0; f.queue = [-0.26, -0.13, 0, 0.13, 0.26].map((s, i) => ({ t: i * 0.05, a: a + s * f.ai.side, o: { v: 9, dmg: 8, range: f.range, r: 0.32, pierce: true, slow: 1.1, freeze, look: 'wind' }, wobble: 0 })); return 0.5; },
        popup: (f, a) => { shot(f, a, { v: 9.5, dmg: 38, range: f.range, r: 0.17, grow: 0.36, look: 'window' }); return 0.5; },
        fork: (f, a) => { shot(f, a, { v: 12, dmg: 31, range: f.range, r: 0.15, split: true, look: 'prong' }); return 0.42; }
    };
    // Overdrives, the big move each robot charges up by hitting things. Give back false to keep the charge
    const DRIVES = {
        ping: (f, a) => { for (let i = 0; i < 16; i++) shot(f, a + i * Math.PI / 8, { v: 10, dmg: 19, range: 6.5, r: 0.16, look: 'dart' }); },
        firewall: (f) => { f.shield = 2.6; tell('wave', { x: f.x, y: f.y, r: 3.2, by: f }); foes(f.team).forEach(q => { if (dist(f, q) - (q.r - R) < 3.2) { hurt(q, 24, f); push(q, angle(f, q), 13); } }); },
        stack: (f, a, reach) => { const d = clamp(reach || 5, 1.5, f.range + 1), x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d; [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].forEach(([dx, dy], i) => bomb(f, x + dx, y + dy, { r: 1.25, dmg: 26, breaks: true, late: i * 0.09 })); },
        kernel: (f, a) => {
            const L = 14, ex = f.x + Math.cos(a) * L, ey = f.y + Math.sin(a) * L;
            tell('beam', { x: f.x, y: f.y, ex, ey, by: f });
            foes(f.team).forEach(q => { const t = clamp((q.x - f.x) * Math.cos(a) + (q.y - f.y) * Math.sin(a), 0, L); if (Math.hypot(f.x + Math.cos(a) * t - q.x, f.y + Math.sin(a) * t - q.y) < 0.65 + (q.r - R)) hurt(q, 50, f); });
        },
        patch: (f) => { G.stations.push({ x: f.x, y: f.y, team: f.team, by: f, left: 6, r: 2.5 }); tell('station', { x: f.x, y: f.y, by: f }); heal(f, 25); },
        router: (f, a) => { for (let i = -4; i <= 4; i++) shot(f, a + i * 0.12, { v: 13, dmg: 15, range: 12, bounce: 4, r: 0.14, look: 'orb' }); },
        proxy: (f, a) => {
            const [x, y] = nearestOpen(f.x + Math.cos(a) * 1.2, f.y + Math.sin(a) * 1.2);
            G.units.forEach(u => { if (u.kind === 'sentry' && u.by === f && !u.dead) { u.dead = true; tell('gone', { x: u.x, y: u.y, q: u }); } });
            G.units.push({ kind: 'sentry', name: 'Sentry', team: f.team, by: f, x, y, r: 0.42, vx: 0, vy: 0, hp: 58, max: 58, left: 18, wait: 0.5, face: a, flash: 0, slow: 0, stun: 0, fired: 9 });
            tell('built', { x, y, by: f });
        },
        glitch: (f) => {
            const q = foes(f.team).filter(p => p.kind !== 'server' && canSpot(f, p) && dist(f, p) < 8).sort((p, s) => dist(f, p) - dist(f, s))[0];
            if (!q) return false;               // nobody close enough
            const a = angle(f, q), from = { x: f.x, y: f.y };
            for (const d of [q.r + 0.65, q.r + 0.4, -q.r - 0.5]) { const x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d; if (free(x, y)) { f.x = x; f.y = y; break; } }
            tell('ambush', { x: f.x, y: f.y, from, by: f });
            foes(f.team).forEach(p => { if (dist(f, p) - (p.r - R) < 1.7) hurt(p, 44, f); });
            f.face = angle(f, q); heal(f, 25);
        },
        volt: (f) => { tell('emp', { x: f.x, y: f.y, r: 3.3, by: f }); foes(f.team).forEach(q => { if (dist(f, q) - (q.r - R) < 3.3) { hurt(q, 24, f); stun(q, 1.1); } }); },
        breeze: (f, a) => {
            const inside = (q, r = R) => dist(f, q) - (r - R) < 5.4 && Math.abs(turnTo(a, angle(f, q))) < 0.75;
            tell('gale', { x: f.x, y: f.y, a, by: f });
            foes(f.team).forEach(q => { if (inside(q, q.r)) { hurt(q, 20, f); push(q, angle(f, q), 15); slow(q, 2.4); } });
            G.shots.forEach(s => { if (s.team !== f.team && inside(s)) { s.a = angle(f, s) + rand(-0.2, 0.2); s.team = f.team; s.by = f; s.met.clear(); s.left = Math.max(s.left, 3); s.curve = 0; } });
        },
        popup: (f, a) => {
            const seen = new Set();
            for (let i = -3; i <= 3; i++) {
                const x = Math.floor(f.x + Math.cos(a + i * 0.3) * 2.1), y = Math.floor(f.y + Math.sin(a + i * 0.3) * 2.1), key = y * G.w + x, t = tile(x, y);
                if (seen.has(key) || (t !== FLOOR && t !== GRASS)) continue;
                seen.add(key);
                foes(f.team).forEach(q => { if (Math.hypot(q.x - x - 0.5, q.y - y - 0.5) < 0.9 + (q.r - R)) { hurt(q, 18, f); push(q, a, 9); } });
                if (G.robots.concat(G.units).some(q => !q.dead && Math.abs(q.x - x - 0.5) < 0.5 + q.r && Math.abs(q.y - y - 0.5) < 0.5 + q.r)) continue;     // never on top of someone
                G.pops.set(key, { team: f.team, by: f, hp: 60, left: 6.5, was: t, a, t: 0, flash: 0 }); setTile(x, y, POP);
                tell('pop', { x: x + 0.5, y: y + 0.5 });
            }
            if (!seen.size) return false;
        },
        fork: (f, a) => {
            const [x, y] = nearestOpen(f.x + Math.cos(a + 1.4) * 0.9, f.y + Math.sin(a + 1.4) * 0.9);
            G.units.push({ kind: 'clone', name: 'Copy', id: 'fork', paint: f.paint, team: f.team, by: f, x, y, r: R, vx: 0, vy: 0, mx: 0, my: 0, kx: 0, ky: 0, hp: 60, max: 60, left: 9, wait: 0.4, face: a, flash: 0, slow: 0, stun: 0, fired: 9, struck: 9, path: [], think: 0 });
            tell('clone', { x, y, by: f });
        }
    };

    const attack = (f, a, reach) => {
        if (f.dead || f.wait > 0 || G.over || f.dash || f.stun > 0) return false;
        if (carries(f)) { kick(f, a); return true; }
        if (f.ammo < 1) return false;
        f.ammo--; f.face = a; f.shown = 0.9; f.calm = 0; f.fired = 0; f.hide = 0;
        f.wait = ATTACKS[f.id](f, a, reach);
        tell('shot', { x: f.x, y: f.y, a, by: f });
        if (f.up && f.up.loop && ++f.fires % (6 - f.up.loop) === 0) f.again = { t: 0.17, a, reach };
        return true;
    };
    const overdrive = (f, a, reach) => {
        if (f.dead || f.drive < 1 || G.over || carries(f) || f.stun > 0 || f.dash || f.locked > 0) return false;
        f.face = a;
        if (DRIVES[f.id](f, a, reach) === false) return false;
        f.drive = 0; if (f.up && f.up.super) f.flow = 5; f.shown = 1.4; f.calm = 0; f.fired = 0; f.hide = 0;
        tell('drive', { x: f.x, y: f.y, a, by: f });
        return true;
    };

    // ---------- gadgets ----------
    // The small move each robot can use again and again. a: where to. still: it isn't walking, so a is where it looks.
    // Straight to another place, over or through whatever is in between: the longest jump that lands on open floor
    const leap = (f, a, len, news) => {
        for (let d = len; d > 0.4; d -= 0.15) {
            const x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d;
            if (x < 1 || y < 1 || x > G.w - 1 || y > G.h - 1 || !free(x, y)) continue;
            tell(news, { x0: f.x, y0: f.y, x, y, by: f });
            f.x = x; f.y = y;
            return true;
        }
        return false;
    };
    const near = (f, r) => foes(f.team).filter(q => dist(f, q) - (q.r - R) < r);
    const GADGETS = {
        ping: (f) => { f.fast = 2.2; },
        firewall: (f, a) => { f.dash = { a, left: 3.7, v: 13, dmg: 16, push: 12, met: new Set() }; f.shown = 0.6; },
        stack: (f, a, still) => { bomb(f, f.x, f.y, { r: 1.45, dmg: 30, late: 0.2 }); leap(f, still ? a + Math.PI : a, 3.1, 'hop'); },
        kernel: (f) => { f.hide = 2.8; f.shown = 0; },
        patch: (f) => { tell('mend', { x: f.x, y: f.y, r: 3.2, by: f }); pals(f).forEach(p => { if (dist(p, f) < 3.2) heal(p, p === f ? 28 : 20, f); }); },
        router: (f, a) => leap(f, a, 3.4, 'blink'),
        proxy: (f) => {
            const old = G.mines.filter(m => m.by === f); if (old.length > 1) G.mines.splice(G.mines.indexOf(old[0]), 1);
            G.mines.push({ x: f.x, y: f.y, team: f.team, by: f, t: 0 }); tell('mine', { x: f.x, y: f.y, by: f });
        },
        glitch: (f) => { tell('lag', { x: f.x, y: f.y, r: 3.6, by: f }); near(f, 3.6).forEach(q => slow(q, 2.2)); },
        volt: (f) => { f.ammo = f.clip; f.load = 0; },
        breeze: (f) => { f.ice = 7; },
        popup: (f) => {
            tell('clear', { x: f.x, y: f.y, r: 3.2, by: f }); near(f, 3).forEach(q => { hurt(q, 8, f); push(q, angle(f, q), 13); });
            G.shots = G.shots.filter(q => { const gone = q.team !== f.team && dist(q, f) < 3.4; if (gone) tell('fizzle', { x: q.x, y: q.y, color: q.color, by: q.by }); return !gone; });
        },
        fork: (f, a) => {
            const [x, y] = nearestOpen(f.x + Math.cos(a) * 0.9, f.y + Math.sin(a) * 0.9);
            G.units.push({ kind: 'clone', fake: true, name: 'Decoy', id: 'fork', paint: f.paint, team: f.team, by: f, x, y, r: R, vx: Math.cos(a), vy: Math.sin(a), mx: 0, my: 0, kx: 0, ky: 0, hp: 45, max: 45, left: 4.5, wait: 9, face: a, flash: 0, slow: 0, stun: 0, fired: 9, struck: 9, path: [], think: 0 });
            tell('clone', { x, y, by: f });
        }
    };
    // Not with the ball, and not when it would be wasted
    const ready = (f) => !f.dead && !(f.gadget > 0) && !G.over && !carries(f) && !(f.stun > 0) && !f.dash && !(f.locked > 0) && !(f.id === 'volt' && f.ammo >= f.clip) && !(f.id === 'patch' && !pals(f).some(p => p.hp < p.max && dist(p, f) < 3.2));
    const waitOf = (f) => f.def.gadget[2] * (has(f, 'fan') ? 0.75 : 1) * f.cool;
    const used = (f, a) => { f.gadget = waitOf(f); tell('gadget', { x: f.x, y: f.y, a, by: f }); return true; };
    const gadget = (f, a, still = false) => ready(f) && GADGETS[f.id](f, a, still) !== false && used(f, a);
    // On a friend's own device: only what moves your own robot, so you don't have to wait for the host
    const foresee = (f, a, still = false) => {
        if (!ready(f) || (f.id === 'router' && !leap(f, a, 3.4, 'blink'))) return false;
        if (f.id === 'stack') leap(f, still ? a + Math.PI : a, 3.1, 'hop'); if (f.id === 'ping') f.fast = 2.2;
        return used(f, a);
    };
    // Proxy's mines wait for a rival to step on them
    const stepMines = (dt) => {
        G.mines = G.mines.filter(m => {
            if ((m.t += dt) > 30) return false;
            if (m.t < 0.6 || !foes(m.team).some(q => q.kind !== 'server' && dist(q, m) < q.r + 0.5)) return true;
            explode(m.x, m.y, 1.5, 28, m.by); if (m.by && m.by.up) storm.mined(m); foes(m.team).forEach(q => { if (dist(q, m) < 2) slow(q, 1.5); });
            return false;
        });
    };

    // ---------- the ball ----------
    const dropBall = (f, a, v) => { const b = G.ball; Object.assign(b, { carrier: null, by: f, lock: 0.35, x: f.x + Math.cos(a) * 0.3, y: f.y + Math.sin(a) * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 0.25, vz: v ? 2.4 : 1 }); if (solid(b.x, b.y)) { b.x = f.x; b.y = f.y; } };
    const kick = (f, a) => { dropBall(f, a, 14); f.wait = 0.3; f.face = a; f.shown = 0.6; f.fired = 0; tell('kick', { x: f.x, y: f.y, a, by: f }); };
    const score = (team) => {
        const who = G.ball.by;
        G.score[team]++;
        if (who && who.team === team) who.goals++;
        tell('goal', { x: G.ball.x, y: clamp(G.ball.y, 0.6, G.h - 0.6), team, by: who });
        G.ball.vx = G.ball.vy = 0; G.restart = 2;
        if (G.score[team] >= GOALS || G.t >= TIME.ball) finish(team === G.me.team ? 1 : 2);
    };
    // After a goal, and before the next round of Shutdown
    const kickoff = () => {
        if (G.mode === 'ball') resetBall();
        Object.assign(G, { shots: [], bombs: [], mines: [], stations: [], units: [], zone: 0, from: G.t }); [...G.pops.keys()].forEach(closePop);
        G.robots.forEach(f => { Object.assign(f, { ...FRESH, ammo: f.clip, hp: f.max, x: f.home[0] + 0.5, y: f.home[1] + 0.5, queue: [], face: f.team === 1 ? Math.PI / 2 : -Math.PI / 2 }); f.ai.path = []; f.ai.target = null; f.ai.rest = -9; });
        G.intro = G.mode === 'rounds' ? 2.4 : 1.6; tell('kickoff', {});
    };
    const FRESH = { dead: false, back: 0, kx: 0, ky: 0, mx: 0, my: 0, dash: null, shield: 0, slow: 0, stun: 0, fast: 0, hide: 0, ice: 0, saved: false };
    const comeBack = (f) => {
        const p = G.mode === 'duos' && G.robots.find(q => q !== f && q.team === f.team && !q.dead), [x, y] = p ? nearestOpen(p.x, p.y) : [f.home[0] + 0.5, f.home[1] + 0.5];
        Object.assign(f, { ...FRESH, ammo: f.clip, hp: f.max, x, y, shield: 2, queue: [], face: p ? p.face : f.team === 1 ? Math.PI / 2 : -Math.PI / 2 });
        f.ai.path = []; f.ai.target = null; f.ai.rest = -9; tell('spawn', { x, y, q: f });
    };
    // Full Signal: the team with the most robots in a zone gets its signal
    const stepZones = (dt) => {
        if (G.mode !== 'zones' || G.over) return;
        for (const z of G.zones) {
            const n = [0, 1].map(t => G.robots.filter(f => !f.dead && f.team === t && dist(f, z) < ZONE).length);
            z.by = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; z.busy = n[0] > 0 && n[0] === n[1];
            if (z.by < 0) continue;
            if (z.by !== z.last) { z.last = z.by; tell('zoneTake', { x: z.x, y: z.y, team: z.by }); }
            G.points[z.by] = Math.min(100, G.points[z.by] + dt * (G.zones.length > 1 ? 1.35 : 2.1));
        }
        G.score = G.points.map(Math.floor);
        const full = G.points.findIndex(n => n >= 100); if (full >= 0) finish(full === G.me.team ? 1 : 2);
    };
    // Shutdown: a round is over when a whole team is out
    const stepRounds = () => {
        if (G.mode !== 'rounds' || G.over || G.restart > 0) return;
        const up = [0, 1].map(t => G.robots.some(f => f.team === t && !f.dead)), won = up[0] ? 0 : up[1] ? 1 : -1;
        if (up[0] && up[1]) return;
        if (won >= 0) G.score[won]++;
        tell('roundWon', { won: won + 1 });
        if (won >= 0 && G.score[won] >= ROUNDS) finish(won === G.me.team ? 1 : 2); else G.restart = 2.8;
    };
    // Power cells: one every 25 seconds, half way between the teams, on the left or on the right
    const stepCells = (dt) => {
        if (!['team', 'crash', 'zones', 'ball', 'gems'].includes(G.mode) || G.over) return;
        const c = G.cell;
        if (!c) {
            if ((G.cellIn -= dt) > 0) return;
            const [x, y] = nearestOpen(Math.random() < 0.5 ? 3.5 : G.w - 3.5, G.h / 2), n = G.cellNo++ % 3; G.cell = { x, y, n, soon: 5, left: 14, t: 0 }; tell('cellSoon', { x, y, n }); return;
        }
        c.t += dt; if (c.soon > 0) { if ((c.soon -= dt) <= 0) tell('cell', { x: c.x, y: c.y, n: c.n }); return; }
        const f = G.robots.filter(q => !q.dead && dist(q, c) < 0.95).sort((p, q) => dist(p, c) - dist(q, c))[0];
        if (f) { const k = CELLS[c.n]; if (k === 'charge') { f.drive = 1; f.gadget = 0; } else { f.boost = k; f.boostT = CELL[k]; if (k === 'giant') heal(f, 40, f); } tell('gotCell', { x: c.x, y: c.y, by: f, n: c.n }); }
        if (f || (c.left -= dt) <= 0) { G.cell = null; G.cellIn = f ? 24 : 12; }
    };
    // Which team is in front: 0, 1, or -1 when nobody is
    const ahead = () => { const [a, b] = G.mode === 'crash' ? G.servers.map(q => q.hp) : G.mode === 'zones' ? G.points : G.score; return a === b ? -1 : a > b ? 0 : 1; };
    const stepBall = (dt) => {
        const b = G.ball;
        if (!b) return;
        if (G.restart > 0) { if ((G.restart -= dt) <= 0 && !G.over) kickoff(); return; }
        b.lock = Math.max(0, b.lock - dt);
        if (b.carrier) {
            const f = b.carrier;
            b.x = f.x + Math.cos(f.face) * 0.55; b.y = f.y + Math.sin(f.face) * 0.55; b.z = 0; b.vx = f.mx * 4; b.vy = f.my * 4;
            return;
        }
        const hits = (x, y) => { const t = tile(x, y); return t === WALL || t === CRATE || t === POP; };
        for (let i = 0; i < 4; i++) {
            const d = dt / 4;
            if (hits(b.x + b.vx * d, b.y)) { b.vx *= -0.75; tell('bounce', { x: b.x, y: b.y }); } else b.x += b.vx * d;
            if (hits(b.x, b.y + b.vy * d)) { b.vy *= -0.75; tell('bounce', { x: b.x, y: b.y }); } else b.y += b.vy * d;
        }
        b.vz -= 14 * dt; b.z += b.vz * dt; if (b.z < 0) { b.z = 0; b.vz = b.vz < -1.2 ? -b.vz * 0.5 : 0; }
        b.vx *= Math.max(0, 1 - 1.5 * dt); b.vy *= Math.max(0, 1 - 1.5 * dt);
        if (G.over) return;
        if (tile(b.x, b.y) === GOAL || b.y < 0.9 || b.y > G.h - 0.9) { score(b.y < G.h / 2 ? 0 : 1); return; }
        const near = G.robots.filter(f => !f.dead && !f.dash && !(f.stun > 0) && dist(f, b) < 0.78 && !(b.lock > 0 && f === b.by)).sort((p, q) => dist(p, b) - dist(q, b))[0];
        if (near) { b.carrier = near; b.by = near; near.queue = []; tell('gotBall', { x: b.x, y: b.y, by: near }); }
    };

    // ---------- bits ----------
    const stepBits = (dt) => {
        if (G.mode !== 'gems' || G.over) return;
        if ((G.nextBit -= dt) <= 0 && G.bits.length < 9) {
            G.nextBit = 5.5;
            const a = rand(0, 6.28);
            G.bits.push({ x: G.w / 2, y: G.h / 2, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, t: 0, one: Math.random() < 0.5 }); tell('bitOut', { x: G.w / 2, y: G.h / 2 });
        }
        G.bits = G.bits.filter(p => {
            p.t += dt;
            if (free(p.x + p.vx * dt, p.y, 0.15)) p.x += p.vx * dt; else p.vx *= -0.5;
            if (free(p.x, p.y + p.vy * dt, 0.15)) p.y += p.vy * dt; else p.vy *= -0.5;
            p.vx *= Math.max(0, 1 - 3 * dt); p.vy *= Math.max(0, 1 - 3 * dt);
            const f = p.t > 0.45 && G.robots.find(q => !q.dead && dist(q, p) < 0.8);
            if (!f) return true;
            f.bits++; tell('gotBit', { x: p.x, y: p.y, by: f, n: f.bits });
            return false;
        });
        const n = [bitsOf(0), bitsOf(1)], lead = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1;
        G.score = n;
        if (lead >= 0 && n[lead] >= BITS) {
            if (!G.hold || G.hold.team !== lead) { G.hold = { team: lead, left: UPLOAD, of: UPLOAD }; tell('upload', { team: lead }); }
            const was = Math.ceil(G.hold.left);
            G.hold.left -= dt;
            if (Math.ceil(G.hold.left) < was && G.hold.left < 5 && G.hold.left > 0) tell('tick', { left: G.hold.left });
            if (G.hold.left <= 0) finish(lead === G.me.team ? 1 : 2);
        } else { if (G.hold) tell('uploadLost', { team: G.hold.team }); G.hold = null; }
        if (G.t >= TIME.gems && !G.hold && lead >= 0) finish(lead === G.me.team ? 1 : 2);
    };

    // ---------- turrets, copies and small bugs ----------
    const walk = (q, speed, dt) => {
        const k = Math.min(1, 14 * dt), v = q.stun > 0 ? 0 : speed * (q.slow > 0 ? 0.6 : 1);
        q.mx += (q.vx - q.mx) * k; q.my += (q.vy - q.my) * k;
        const dx = (q.mx * v + q.kx) * dt, dy = (q.my * v + q.ky) * dt;
        if (free(q.x + dx, q.y, q.r)) q.x += dx;
        if (free(q.x, q.y + dy, q.r)) q.y += dy;
        q.kx *= Math.max(0, 1 - 7 * dt); q.ky *= Math.max(0, 1 - 7 * dt);
    };
    const follow = (q, goal, dt, wait = 0.35) => {        // sets vx, vy along a path to the goal
        if ((q.think -= dt) <= 0) { q.think = wait * rand(0.8, 1.2); const [x, y] = nearestOpen(goal.x, goal.y); q.path = findPath(q, x, y); }
        while (q.path.length && Math.hypot(q.path[0][0] - q.x, q.path[0][1] - q.y) < 0.25) q.path.shift();
        const to = q.path[0] || [goal.x, goal.y], l = Math.hypot(to[0] - q.x, to[1] - q.y) || 1;
        q.vx = (to[0] - q.x) / l; q.vy = (to[1] - q.y) / l;
    };
    const stepUnits = (dt) => {
        G.stations = G.stations.filter(s => {
            G.robots.forEach(f => { if (!f.dead && f.team === s.team && dist(f, s) < s.r && f.hp < f.max) { const n = Math.min(14 * dt, f.max - f.hp); f.hp += n; s.by.healed += n; } });
            return (s.left -= dt) > 0;
        });
        G.pops.forEach((p, key) => { p.t += dt; p.flash = Math.max(0, p.flash - dt); if ((p.left -= dt) <= 0) closePop(key); });
        for (const u of G.units) {
            if (u.dead) continue;
            u.flash = Math.max(0, u.flash - dt); u.slow = Math.max(0, u.slow - dt); u.stun = Math.max(0, u.stun - dt); u.fired += dt; u.struck = (u.struck ?? 9) + dt;
            if (u.kind === 'boss') { stepBoss(u, dt); continue; }
            if (u.kind === 'server') continue;
            if (u.kind === 'mal') { storm.mal(u, dt); continue; }
            if (u.left !== undefined && (u.left -= dt) <= 0) { u.dead = true; if (u.fake) lostUnit(u); else tell('gone', { x: u.x, y: u.y, q: u }); continue; }
            if (G.over || G.intro > 0) continue;
            const reach = u.kind === 'sentry' ? 6.5 : u.kind === 'clone' ? 9 : 30;
            const q = foes(u.team).filter(p => canSpot(u, p) && dist(p, u) < reach && (u.kind !== 'sentry' || sees(u, p))).sort((a, b) => dist(a, u) - dist(b, u))[0];
            if (u.kind === 'sentry') {
                if (q) u.face += turnTo(u.face, angle(u, q)) * Math.min(1, 12 * dt);
                if ((u.wait -= dt) <= 0 && q && !(u.stun > 0)) { u.wait = 0.55; u.fired = 0; shot(u, angle(u, q), { by: u.by, v: 12, dmg: 7, range: 6.5, color: '#ffe066' }); tell('sentryShot', { x: u.x, y: u.y, a: u.face, q: u }); }
                continue;
            }
            if (u.fake) {                   // Fork's decoy runs at somebody and bursts
                if (q) follow(u, q, dt, 0.25);
                walk(u, 5.4, dt); u.face = Math.atan2(u.vy, u.vx);
                if (q && dist(u, q) < q.r + u.r + 0.25) { u.dead = true; lostUnit(u); }
                continue;
            }
            if (u.kind === 'clone') {
                const goal = q || u.by, d = dist(u, goal);
                if (q && d < 4.6 && sees(u, q)) { u.vx = u.vy = 0; } else if (d > 1.6) follow(u, goal, dt); else u.vx = u.vy = 0;
                walk(u, 4.1, dt);
                if (q) u.face = angle(u, q); else if (u.vx || u.vy) u.face = Math.atan2(u.vy, u.vx);
                if ((u.wait -= dt) <= 0 && q && d < 6.5 && sees(u, q) && !(u.stun > 0)) { u.wait = 0.95; u.fired = 0; shot(u, u.face + rand(-0.06, 0.06), { by: u.by, v: 12, dmg: 12, range: 6.8, r: 0.14, look: 'prong', color: ROBOTS.fork.color }); tell('sentryShot', { x: u.x, y: u.y, a: u.face, q: u }); }
                continue;
            }
            // a small bug runs at someone and bites
            u.wait -= dt;
            if (!q) { u.vx = u.vy = 0; walk(u, 3.3, dt); continue; }
            const d = dist(u, q);
            if (d > 0.7) follow(u, q, dt, 0.3); else u.vx = u.vy = 0;
            walk(u, 3.3, dt); u.face = angle(u, q);
            if (d < 0.85 && u.wait <= 0 && !(u.stun > 0)) { u.wait = 0.8; u.fired = 0; hurt(q, 12, u); tell('bite', { x: q.x, y: q.y }); }
        }
        G.units = G.units.filter(u => !u.dead);
    };

    // ---------- the giant bug ----------
    // It walks at you, then warns you with a mark on the ground before each attack.
    // If its charge runs into the edge of the map its shell pops open and it takes double damage.
    const makeBoss = (level) => {
        const hp = Math.round(4600 * (1 + 0.16 * (level - 1)));
        return { kind: 'boss', name: 'The Bug', team: 1, x: G.w / 2, y: 6, r: 1.15, vx: 0, vy: 0, hp, max: hp, power: 1 + 0.07 * (level - 1), face: Math.PI / 2, state: 'walk', wait: 0, next: 2.2, open: 0, slow: 0, stun: 0, flash: 0, fired: 9, struck: 9, kos: 0, dealt: 0, healed: 0, step: 0, over: 0, rounds: 0, met: new Set() };
    };
    const layBug = (x, y) => { const [a, b] = nearestOpen(x, y); if (G.mode === 'storm') { storm.spawn('virus', a, b); tell('hatch', { x: a, y: b }); return; } G.units.push({ kind: 'bug', name: 'a small bug', team: 1, x: a, y: b, r: 0.3, vx: 0, vy: 0, mx: 0, my: 0, kx: 0, ky: 0, hp: 24, max: 24, power: G.boss.power, face: 0, wait: 0.4, flash: 0, slow: 0, stun: 0, fired: 9, struck: 9, kos: 0, dealt: 0, path: [], think: 0 }); tell('hatch', { x: a, y: b }); };
    const mark = (o) => G.marks.push({ t: 0, ...o });
    const stepBoss = (b, dt) => {
        b.open = Math.max(0, b.open - dt);
        if (G.over || G.intro > 0) return;
        if (b.stun > 0) return;
        const alive = G.robots.filter(f => !f.dead), q = alive.sort((p, s) => dist(p, b) - dist(s, b))[0];
        if (!q) return;
        const rage = b.hp < b.max * 0.35, d = dist(b, q), rest = () => { b.state = 'walk'; b.next = rage ? rand(0.6, 1) : rand(1.1, 1.7); };
        b.wait -= dt;
        const inside = (x, y) => [clamp(x, 1 + b.r, G.w - 1 - b.r), clamp(y, 1 + b.r, G.h - 1 - b.r)];
        if (b.state === 'walk') {
            b.face += turnTo(b.face, angle(b, q)) * Math.min(1, 3.5 * dt);
            const v = d > 1.8 ? (rage ? 3 : 2.5) * (b.slow > 0 ? 0.65 : 1) : 0;
            [b.x, b.y] = inside(b.x + Math.cos(b.face) * v * dt, b.y + Math.sin(b.face) * v * dt); b.step += v * dt;
            if ((b.next -= dt) <= 0) {
                const bugs = G.units.filter(u => u.kind === 'bug' && !u.dead).length, bag = [];
                if (d < 3.8) bag.push('stomp', 'stomp', 'stomp'); if (d > 2.6) bag.push('aim', 'aim'); bag.push('spit', 'spit'); if (bugs < 5) bag.push('lay');
                b.state = pick(bag); b.fired = 0;
                if (b.state === 'stomp') { b.wait = rage ? 0.7 : 0.9; mark({ shape: 'circle', x: b.x, y: b.y, r: 3.2, len: b.wait }); }
                if (b.state === 'aim') { b.wait = rage ? 0.8 : 1; b.face = angle(b, q); b.line = { shape: 'line', x: b.x, y: b.y, a: b.face, r: 11, wide: 2.2, len: b.wait }; mark(b.line); b.line = G.marks[G.marks.length - 1]; }
                if (b.state === 'spit') { b.wait = 0.5; b.rounds = rage ? 3 : 2; }
                if (b.state === 'lay') b.wait = 0.8;
                tell('bossWarn', { x: b.x, y: b.y, what: b.state });
            }
        } else if (b.state === 'stomp') {
            if (b.wait > 0) return;
            tell('stomp', { x: b.x, y: b.y, r: 3.2 }); b.fired = 0;
            alive.forEach(f => { if (dist(f, b) < 3.2 + R * 0.5) { hurt(f, 46, b); push(f, angle(b, f), 11); } });
            rest();
        } else if (b.state === 'aim') {
            if (b.wait > 0.35) { b.face += turnTo(b.face, angle(b, q)) * Math.min(1, 5 * dt); b.line.a = b.face; }
            if (b.wait <= 0) { b.state = 'charge'; b.wait = 0.95; b.met = new Set(); tell('charge', { x: b.x, y: b.y }); }
        } else if (b.state === 'charge') {
            const v = 12.5, nx = b.x + Math.cos(b.face) * v * dt, ny = b.y + Math.sin(b.face) * v * dt;
            const [x, y] = inside(nx, ny); b.x = x; b.y = y; b.step += v * dt;
            for (let ty = Math.floor(y - 0.9); ty <= y + 0.9; ty++) for (let tx = Math.floor(x - 0.9); tx <= x + 0.9; tx++) { const t = tile(tx, ty); if (t === WALL) breakWall(tx, ty); else if (t === CRATE) hitCrate(tx, ty, 99); else if (t === POP) closePop(ty * G.w + tx); }
            alive.forEach(f => { if (!b.met.has(f) && dist(f, b) < b.r + R + 0.1) { b.met.add(f); hurt(f, 52, b); const side = turnTo(b.face, angle(b, f)) > 0 ? 1 : -1; push(f, b.face + side * 0.9, 13); } });
            if (Math.abs(nx - x) + Math.abs(ny - y) > 0.01) { b.state = 'stuck'; b.wait = b.open = 2.3; tell('crash', { x: b.x + Math.cos(b.face), y: b.y + Math.sin(b.face), q: b }); }
            else if (b.wait <= 0) rest();
        } else if (b.state === 'stuck') { if (b.wait <= 0) rest(); }
        else if (b.state === 'spit') {
            b.face += turnTo(b.face, angle(b, q)) * Math.min(1, 6 * dt);
            if (b.wait > 0) return;
            const n = rage ? 11 : 9;
            for (let i = 0; i < n; i++) shot(b, b.face + (i - (n - 1) / 2) * 0.2 + (b.rounds % 2) * 0.1, { v: 8.5, dmg: 20, range: 13, r: 0.24, look: 'blob', color: '#7dff6a' });
            b.fired = 0; tell('spit', { x: b.x, y: b.y, a: b.face });
            if (--b.rounds > 0) b.wait = 0.5; else rest();
        } else if (b.state === 'lay') {
            if (b.wait > 0) return;
            for (let i = 0; i < 3; i++) { const a = b.face + Math.PI + (i - 1) * 0.9; layBug(b.x + Math.cos(a) * 1.9, b.y + Math.sin(a) * 1.9); }
            rest();
        }
    };

    // ---------- computer players ----------
    const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], TURNED = NEXT.map(([x, y]) => [-x, -y]);        // the other team looks the other way round, so both walk alike
    const findPath = (f, gx, gy) => {
        const w = G.w, h = G.h, s = Math.floor(f.y) * w + Math.floor(f.x), e = Math.floor(gy) * w + Math.floor(gx);
        if (s === e) return [];
        const from = new Int32Array(w * h).fill(-1), q = [s];
        from[s] = s;
        for (let i = 0; i < q.length; i++) {
            const c = q[i];
            if (c === e) break;
            const cx = c % w, cy = (c - cx) / w;
            for (const [dx, dy] of f.team === 1 ? TURNED : NEXT) {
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
    // What the mode asks a computer player to do. must: go there even with a rival near. stay: fight inside this circle
    const objective = (f) => {
        if (G.mode === 'gems') {
            const mine = bitsOf(f.team), home = sideOf(f.team);
            if (f.bits && mine >= BITS && mine > bitsOf(1 - f.team)) return { x: home.x + rand(-4, 4), y: home.y, must: f.bits > 2 };
            const bit = [...G.bits].sort((a, b) => dist(f, a) - dist(f, b))[0];
            if (bit && dist(f, bit) < 13) return { x: bit.x, y: bit.y, must: dist(f, bit) < 2.5 };
            const thief = G.robots.filter(q => !q.dead && q.team !== f.team && q.bits > 2).sort((a, b) => b.bits - a.bits)[0];
            if (thief && bitsOf(thief.team) >= BITS) return { x: thief.x, y: thief.y };
            return { x: G.w / 2 + rand(-4, 4), y: G.h / 2 + rand(-3, 3) + (f.team === 0 ? 2 : -2) };
        }
        if (G.mode === 'ball') {
            const b = G.ball, goal = goalOf(f.team), own = goalOf(1 - f.team);
            if (b.carrier === f) return { x: goal.x + rand(-1, 1), y: goal.y + (f.team === 0 ? 2 : -2), must: true };
            const rank = pals(f).sort((p, q) => dist(p, b) - dist(q, b)).indexOf(f);
            if (b.carrier && b.carrier.team === f.team) return { x: b.x + f.ai.side * 3, y: b.y + (f.team === 0 ? -3 : 3) };
            if (rank === 2 && dist(own, b) > 7) return { x: own.x + rand(-2, 2), y: own.y + (f.team === 0 ? -5 : 5) };
            return { x: b.x, y: b.y, must: !b.carrier && rank === 0 };
        }
        if (G.mode === 'bugs' && G.boss && !G.boss.dead) return { x: G.boss.x, y: G.boss.y };
        const spot = f.ai.spot;             // everyone has their own side to stand on, so they don't bunch up
        if (G.mode === 'crash') {           // as many go back to defend as there are rivals at our server
            const mine = G.servers[f.team], theirs = G.servers[1 - f.team], danger = foes(f.team).filter(q => q.kind === 'robot' && dist(q, mine) < 8).length;
            const rank = pals(f).sort((p, q) => dist(p, mine) - dist(q, mine)).indexOf(f), d = Math.min(f.range * 0.7, 5), up = f.team === 0 ? 1 : -1;
            if (rank < danger) return { x: mine.x + f.ai.side * 2.6, y: mine.y - up * 3 };
            return { x: theirs.x + Math.cos(spot) * d, y: theirs.y + up * Math.abs(Math.sin(spot)) * d };
        }
        if (G.mode === 'zones') {
            const worth = (z) => dist(f, z) + pals(f).filter(p => p !== f && dist(p, z) < ZONE).length * 4 + (z.by === f.team ? 3 : 0), z = [...G.zones].sort((a, b) => worth(a) - worth(b))[0], d = dist(f, z);
            return { x: z.x + Math.cos(spot) * 1.3, y: z.y + Math.sin(spot) * 1.3, must: d > ZONE * 0.85, stay: d < ZONE * 1.3 ? { x: z.x, y: z.y, r: ZONE * 0.8 } : null };
        }
        if (G.mode === 'rounds') { const k = Math.max(0, 1 - (G.t - G.from) / 20); return { x: G.w / 2 + Math.cos(spot) * 5, y: G.h / 2 + (f.team === 0 ? 1 : -1) * (1 + 7 * k) }; }      // first look for cover, then come out
        if (G.mode === 'duos') { const p = G.robots.find(q => q !== f && q.team === f.team && !q.dead); if (p && dist(p, f) > 6.5) return { x: p.x, y: p.y, must: dist(p, f) > 11 }; }
        return null;
    };
    const WANT = { firewall: 0.45, glitch: 0.6, volt: 0.68, breeze: 0.62 };         // how close each likes to fight, as a share of its reach
    // When a computer player thinks its overdrive is worth using
    const READY = {
        ping: (f, q, d) => d < 4.2, firewall: (f, q, d) => d < 2.8, stack: (f, q, d) => d < 7, kernel: (f, q, d) => d < 10,
        patch: (f, q, d) => d < 5, router: (f, q, d, clear) => d < 6 && clear, proxy: (f, q, d) => d < 7, glitch: (f, q, d) => d < 7,
        volt: (f, q, d) => d < 2.7, breeze: (f, q, d, clear) => d < 4.6 && clear, popup: (f, q, d, clear) => d < 6 && d > 2.6 && clear, fork: (f, q, d) => d < 7.5
    };
    // When it uses its gadget: which way, or null for not now. d: how far away the rival is. weak: it is running away
    const USE = {
        ping: (f, q, d, clear, weak) => ((weak && d < 5) || (f.bits > 3 && d < 6) ? angle(q, f) : d > 5.5 && d < 8.5 ? angle(f, q) : null),
        firewall: (f, q, d, clear, weak) => (weak ? (d < 3 ? angle(q, f) : null) : clear && d > 1.4 && d < 3.9 ? angle(f, q) : null),
        stack: (f, q, d) => (d < 2.5 ? angle(q, f) : null), kernel: (f, q, d, clear, weak) => ((weak && d < 7) || d < 2.6 ? angle(q, f) : null),
        patch: (f) => (pals(f).some(p => p.hp < p.max * 0.6 && dist(p, f) < 3) ? f.face : null), router: (f, q, d, clear, weak) => (weak && d < 4.5 ? angle(q, f) : null),
        proxy: (f, q, d) => (d < 6.5 ? f.face : null), glitch: (f, q, d) => (d < 3.4 ? f.face : null), volt: (f, q, d) => (f.ammo < 1 && d < 5 ? f.face : null),
        breeze: (f, q, d, clear) => (clear && d < 4.4 && f.ammo >= 1 ? f.face : null), popup: (f, q, d) => (d < 2.7 ? f.face : null), fork: (f, q, d) => (d > 1.5 && d < 7.5 ? angle(f, q) : null)
    };
    const think = (f, dt) => {
        const ai = f.ai, L = G.level, reach = f.range, gap = (q) => dist(f, q) - (q.r - R);
        ai.since += dt; ai.t -= dt;
        if (ai.reply && (ai.reply.t -= dt) <= 0) { emote(f, ai.reply.n); ai.reply = null; }
        if (ai.t <= 0) {
            ai.t = L.think * rand(0.8, 1.3);
            // who to fight: the nearest rival it can see, with a preference for weak ones
            let best = null, bestScore = 1e9; const mates = L.smart > 0.5 ? pals(f).filter(p => p !== f && !p.pad) : [];
            foes(f.team).forEach(q => {
                if (!canSpot(f, q)) return;
                const d = gap(q);
                if (d > (royale() && G.t < 13 ? 4.5 : G.mode === 'bugs' ? 14 : 8.8)) return;    // a calm start, so everyone can collect chips
                const s = d + q.hp / q.max * 3 + (q === ai.target ? -1.2 : 0) + ({ sentry: 2, server: 3.5, bug: -1 }[q.kind] || 0) + (q.shield > 0.3 ? 3 : 0) - (mates.some(p => p.ai.target === q) ? 1 : 0);
                if (s < bestScore) { bestScore = s; best = q; }
            });
            if (best !== ai.target) { ai.target = best; ai.since = 0; }
            if (Math.random() < 0.12) ai.side *= -1; if (Math.random() < 0.05) ai.spot = rand(0, 6.28);
            // step out of the way of a shot, or off a warning mark
            ai.dodge = null;
            for (const s of G.shots) {
                if (s.team === f.team) continue;
                const dx = f.x - s.x, dy = f.y - s.y, along = dx * Math.cos(s.a) + dy * Math.sin(s.a), off = -dx * Math.sin(s.a) + dy * Math.cos(s.a);
                if (along > 0.3 && along < 4.5 && Math.abs(off) < 0.75) { if (Math.random() < L.smart * 0.7) ai.dodge = { a: s.a + Math.PI / 2 * (off >= 0 ? 1 : -1), left: 0.3 }; break; }
            }
            for (const m of G.marks) {
                const dx = f.x - m.x, dy = f.y - m.y;
                if (m.shape === 'circle' && Math.hypot(dx, dy) < m.r + 0.5 && Math.random() < 0.45 + L.smart * 0.5) ai.dodge = { a: Math.atan2(dy, dx), left: 0.4 };
                if (m.shape === 'line') { const along = dx * Math.cos(m.a) + dy * Math.sin(m.a), off = -dx * Math.sin(m.a) + dy * Math.cos(m.a); if (along > -1 && along < m.r + 1 && Math.abs(off) < m.wide / 2 + 0.6 && Math.random() < 0.45 + L.smart * 0.5) ai.dodge = { a: m.a + Math.PI / 2 * (off >= 0 ? 1 : -1), left: 0.4 }; }
            }

            // nearly out: get away and heal for a while, but not for ever
            if (f.hp < f.max * 0.35 && G.t > ai.rest + 4) ai.rest = G.t + 7;
            const cell = G.cell && G.cell.soon < 2.5 && !carries(f) && dist(f, G.cell) < 10 && pals(f).filter(p => dist(p, G.cell) < dist(f, G.cell)).length < (L.smart > 0.5 ? 2 : 1) ? G.cell : null;
            const weak = f.hp < f.max * 0.35 || (L.smart > 0.4 && G.t < ai.rest && f.hp < f.max * 0.7), job = objective(f);
            let goal = null;
            ai.strafe = null;
            if (G.zone > 0 && (!isSafe(f.x, f.y, 1.6) || (!isSafe(f.x, f.y, 2.5) && Math.random() < 0.5))) goal = [G.w / 2 + rand(-2, 2), G.h / 2 + rand(-2, 2)];
            else if (cell && !weak && !(best && gap(best) < 2.2)) goal = [cell.x, cell.y];
            else if (job && job.must && !(weak && best && gap(best) < 4 && !carries(f))) goal = [job.x, job.y];
            else if (best && weak && best.kind !== 'server' && gap(best) < 7.5) {
                // run to the open spot that is furthest from the danger, or to a repair station
                const pad = G.stations.find(s => s.team === f.team && dist(s, f) < 9);
                if (pad) goal = [pad.x, pad.y];
                else {
                    let far = -1;
                    for (let i = 0; i < 10; i++) {
                        const a = i * 0.628, x = f.x + Math.cos(a) * 4.5, y = f.y + Math.sin(a) * 4.5;
                        if (blocked(x, y) || !isSafe(x, y, 1)) continue;
                        const s = dist(best, { x, y }) + (tile(x, y) === GRASS ? 1.5 : 0) + (sees(best, { x, y }) ? 0 : 2);
                        if (s > far) { far = s; goal = [x, y]; }
                    }
                }
            } else if (best) {
                const d = gap(best), want = Math.min(reach * (WANT[f.id] || 0.72), 7), clear = f.def.lobs || sees(f, best), hold = job && job.stay;
                if (hold) {                 // in a signal zone: keep moving, but don't leave it
                    const a = angle(f, best) + ai.side * Math.PI / 2;
                    ai.strafe = Math.hypot(f.x + Math.cos(a) * 0.9 - hold.x, f.y + Math.sin(a) * 0.9 - hold.y) > hold.r ? angle(f, hold) : a;
                } else if (d > want + 0.6 || !clear) goal = [best.x, best.y];
                else ai.strafe = angle(f, best) + ai.side * (Math.PI / 2 + (d < want * 0.6 ? 0.9 : 0));
            } else if (weak && L.smart > 0.4 && !f.bits) {          // nobody near: heal in the closest fibre, or right here
                let nd = 4;
                for (let y = Math.floor(f.y) - 3; y <= f.y + 3; y++) for (let x = Math.floor(f.x) - 3; x <= f.x + 3; x++) { const d = Math.hypot(x + 0.5 - f.x, y + 0.5 - f.y); if (tile(x, y) === GRASS && d < nd && isSafe(x, y, 1)) { nd = d; goal = [x + 0.5, y + 0.5]; } }
            } else if (job) goal = [job.x, job.y];
            else {
                // nothing to fight: collect chips, open crates, or go looking
                let near = null, nd = 9;
                G.chips.forEach(c => { const d = dist(f, c); if (d < nd && isSafe(c.x, c.y, 0.5)) { nd = d; near = c; } });
                ai.crate = null;
                if (near) goal = [near.x, near.y];
                else {
                    if (royale()) G.crates.forEach((c, k) => { const p = { x: k % G.w + 0.5, y: Math.floor(k / G.w) + 0.5 }, d = dist(f, p); if (d < nd && isSafe(p.x, p.y, 1)) { nd = d; ai.crate = p; } });
                    if (ai.crate) { if (nd > Math.min(reach * 0.7, 4)) goal = nearestOpen(ai.crate.x, ai.crate.y); }
                    else {
                        if (!ai.roam || dist(f, { x: ai.roam[0], y: ai.roam[1] }) < 1.5 || !isSafe(ai.roam[0], ai.roam[1], 2) || Math.random() < 0.02) {
                            const s = safeBox(), list = foes(f.team), foe = list.length ? pick(list) : null;
                            ai.roam = foe && Math.random() < (G.t < 12 ? 0 : 0.5) ? nearestOpen(foe.x + rand(-4, 4), foe.y + rand(-4, 4))
                                : nearestOpen(rand(s.x0 + 3, Math.max(s.x0 + 3.1, s.x1 - 3)), rand(s.y0 + 3, Math.max(s.y0 + 3.1, s.y1 - 3)));
                        }
                        goal = ai.roam;
                    }
                }
            }
            if (goal) { const [gx, gy] = nearestOpen(goal[0], goal[1]); ai.path = findPath(f, gx, gy); } else ai.path = [];
            if (!(f.gadget > 0) && (best || f.id === 'patch') && ai.since > L.react && Math.random() < 0.12 + L.smart * 0.45) {
                const a = best && best.kind === 'server' && !['volt', 'breeze', 'fork'].includes(f.id) ? null : USE[f.id](f, best, best ? gap(best) : 99, !!best && sees(f, best), weak);
                if (a !== null) gadget(f, a);
            }
        }
        // move
        let mx = 0, my = 0;
        if (ai.dodge && (ai.dodge.left -= dt) > 0 && free(f.x + Math.cos(ai.dodge.a) * 0.4, f.y + Math.sin(ai.dodge.a) * 0.4)) { mx = Math.cos(ai.dodge.a); my = Math.sin(ai.dodge.a); }
        else if (ai.strafe !== null) {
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
            if (mx || my) f.face = Math.atan2(my, mx);
            if (d < 7.5 && sees(f, edge) && Math.random() < dt * 4) kick(f, angle(f, aim) + rand(-1, 1) * L.error * 0.4);
            else if (ai.target && dist(f, ai.target) < 2.5 && Math.random() < dt * 1.2) kick(f, angle(f, goal) + rand(-0.4, 0.4));
            return;
        }
        // attack
        const q = ai.target;
        if (f.id === 'patch' && f.drive >= 1 && Math.random() < dt && G.robots.some(p => p.team === f.team && !p.dead && p.hp < p.max * 0.5 && dist(p, f) < 2.6)) overdrive(f, f.face);
        if (q && !q.dead && canSpot(f, q) && ai.since > L.react) {
            const d = gap(q), clear = sees(f, q), lead = f.def.lobs ? LOB(dist(f, q)) : SHOT_SPEED[f.id] ? d / SHOT_SPEED[f.id] : 0, k = L.smart * lead * speedOf(q);
            const aim = { x: q.x + (q.vx || 0) * k, y: q.y + (q.vy || 0) * k }, a = angle(f, aim) + rand(-1, 1) * L.error * (f.id === 'volt' ? 0.6 : 1);
            f.face = angle(f, q);
            if (f.drive >= 1 && READY[f.id](f, q, d, clear) && Math.random() < dt * 3) overdrive(f, a, d);
            else if (d < reach * 0.97 && (clear || f.def.lobs) && f.wait <= 0 && f.ammo >= 1 && Math.random() < dt * (f.ammo >= 2 ? 5 : 1.6) * (q.shield > 0.4 && L.smart > 0.5 ? 0.1 : 1)) attack(f, a, dist(f, aim) + rand(-1, 1) * L.error * 2);
        } else if (!q && ai.crate && f.ammo >= 2 && f.wait <= 0) {
            const d = dist(f, ai.crate);
            if (G.crates.has(Math.floor(ai.crate.y) * G.w + Math.floor(ai.crate.x)) && d < Math.min(reach, 5)) attack(f, angle(f, ai.crate), d);
        } else if (mx || my) f.face = Math.atan2(my, mx);
    };

    // ---------- people ----------
    const speedOf = (f) => (f.def ? f.def.speed : f.kind === 'boss' ? 2.1 : f.kind === 'sentry' || f.kind === 'server' ? 0 : 3.4) * (f.fast > 0 ? 1.5 : 1) * (has(f, 'frame') ? 1.07 : 1) * (f.pace || 1) * (f.fire ? 1.08 : 1) * (carries(f) ? 0.86 : 1) * (f.slow > 0 ? 0.6 : 1);
    // Space aims for you: at the nearest rival in reach
    const autoTarget = (f = G.me) => {
        const reach = f.range;
        let best = null, bd = reach + 1.5;
        foes(f.team).forEach(q => { if (!canSpot(f, q)) return; const d = dist(f, q) - (q.r - R) + (!f.def.lobs && !sees(f, q) ? 4 : 0) + (q.kind === 'sentry' ? 1 : q.kind === 'server' ? 1.5 : q.awake === false ? 5 : 0); if (d < bd) { bd = d; best = q; } });
        if (!best) G.crates.forEach((c, k) => { const p = { x: k % G.w + 0.5, y: Math.floor(k / G.w) + 0.5, r: R }, d = dist(f, p); if (d < Math.min(bd, reach)) { bd = d; best = p; } });
        return best;
    };
    // Where a shot would go right now: { a: angle, d: distance, q: who }
    const aimNow = (f = G.me) => {
        const m = f.pad && f.pad.aim;
        if (m && m.l > 0.25) return { a: m.a, d: m.l * f.range, manual: true };
        if (carries(f)) { const goal = goalOf(f.team); return dist(f, goal) < 9 ? { a: angle(f, goal), d: 9 } : { a: f.face, d: 9 }; }
        const q = autoTarget(f);
        if (!q) return { a: f.face, d: f.range * 0.8 };
        const d = dist(f, q), t = q.kind ? (f.def.lobs ? LOB(d) : SHOT_SPEED[f.id] ? d / SHOT_SPEED[f.id] : 0) * 0.75 * speedOf(q) : 0;
        const at = { x: q.x + (q.mx ?? q.vx ?? 0) * t, y: q.y + (q.my ?? q.vy ?? 0) * t };       // a little ahead of where it's going
        return { a: angle(f, at), d: dist(f, at), q };
    };
    const play = (f, dt) => {
        const i = f.pad, l = Math.hypot(i.x, i.y);
        f.vx = l > 0.1 ? i.x / l : 0; f.vy = l > 0.1 ? i.y / l : 0;
        if (i.aim && i.aim.l > 0.25) f.face = i.aim.a; else if (l > 0.1 && f.shown < 0.5) f.face = Math.atan2(i.y, i.x);
        i.tap = Math.max(0, i.tap - dt);        // a quick tap counts for a moment, so it still fires if you press just before you're ready
        if (i.fire || i.tap > 0) {
            const a = aimNow(f);
            if (f.ammo < 1 && f.wait <= 0 && !i.dry && !carries(f)) { i.dry = true; tell('empty', { to: f }); }
            if (attack(f, a.a, a.d)) i.tap = 0;
        } else i.dry = false;
        // Pressed a moment too early, in the middle of a dash or while frozen? It still counts for a third of a second
        const soon = (k, blocked) => { i.late = i.late || {}; if (blocked && (i.late[k] = (i.late[k] || 0) + dt) < 0.33) return true; i.late[k] = 0; i[k] = false; return false; }, busy = f.dash || f.stun > 0;
        if (i.drive) { const a = aimNow(f); if (overdrive(f, a.a, a.d)) i.drive = false; else if (!soon('drive', busy) && f.drive < 1) tell('notReady', { to: f }); }
        if (i.gadget) { const g = i.gadget.a !== undefined ? i.gadget : { a: l > 0.1 ? Math.atan2(i.y, i.x) : f.face, still: l <= 0.1 }; if (gadget(f, g.a, g.still)) i.gadget = false; else if (!soon('gadget', busy || (f.gadget > 0 && f.gadget < 0.3))) tell('notReady', { to: f }); }
        if (i.emote) emote(f, i.emote - 1);
        i.emote = 0;
    };

    // One axis at a time, so robots slide along walls
    const move = (f, dt) => {
        const k = Math.min(1, 16 * dt), v = speedOf(f);
        f.mx += (f.vx - f.mx) * k; f.my += (f.vy - f.my) * k;
        const dx = (f.mx * v + f.kx) * dt, dy = (f.my * v + f.ky) * dt;
        if (free(f.x + dx, f.y)) f.x += dx; else f.kx = 0;
        if (free(f.x, f.y + dy)) f.y += dy; else f.ky = 0;
        f.kx *= Math.max(0, 1 - 7 * dt); f.ky *= Math.max(0, 1 - 7 * dt);
    };

    // What ArenaStorm.js needs to run Outbreak with these rules
    const TOOLS = { get G() { return G; }, crit: false, rand, pick, clamp, dist, angle, turnTo, free, blocked, nearestOpen, sees, hurt, heal, stun, push, shot, walk, tell, boss: (level, hp) => Object.assign(makeBoss(Math.max(1, level)), { hp, max: hp }) }, storm = Storm.create(TOOLS);

    // ---------- one step of the match ----------
    const step = (dt) => {
        if (G.banner && (G.banner.t += dt) > (G.storm && !G.over ? 1.4 : 2.2)) G.banner = null;
        if (G.notice && (G.notice.t += dt) > 2.6) G.notice = null;
        G.floats = G.floats.filter(q => (q.t += dt) < 0.95);
        G.feed = G.feed.filter(q => (q.t += dt) < 5);
        if (G.intro > 0 && !G.over) {           // 3, 2, 1
            const was = Math.ceil(G.intro);
            G.intro -= dt;
            if (G.intro <= 0) tell('go', {}); else if (Math.ceil(G.intro) < was) tell('count', { n: Math.ceil(G.intro) });
            G.robots.forEach(f => { if (f.pad) { f.pad.drive = f.pad.gadget = false; f.pad.tap = f.pad.emote = 0; } });
            return;
        }
        if (G.storm && !G.over && storm.offers(dt)) { G.robots.forEach(f => { if (f.pad) { f.pad.drive = f.pad.gadget = false; f.pad.tap = 0; } }); return; }          // you're choosing an upgrade
        G.t += dt; G.near = {};
        if (G.over) G.endIn -= dt;

        // the corruption closes in
        const since = G.t - G.from, calm = royale() ? 34 : G.mode === 'rounds' ? 24 : 1e9;
        if (since > calm && !(G.restart > 0)) { if (!G.zone) tell('zone', {}); G.zone = Math.min(G.w / 2, (since - calm) * (royale() ? 0.15 : 0.34) + 0.01); }
        // time is up: whoever is in front wins. When nobody is, the next one to get in front does
        if (!G.over && !(G.restart > 0) && !['gems', 'bugs'].includes(G.mode) && G.t >= TIME[G.mode]) {
            const who = ahead(); if (who >= 0) finish(who === G.me.team ? 1 : 2); else if (G.mode !== 'team' && G.t >= TIME[G.mode] + 60) finish(0);
        }
        if (G.mode === 'bugs' && !G.over && G.t >= TIME.bugs) finish(2);
        if (G.mode === 'rounds' && !G.over && G.restart > 0 && (G.restart -= dt) <= 0) { G.round++; kickoff(); return; }
        stepZones(dt); stepMines(dt);
        stepBits(dt); stepBall(dt); if (G.intro > 0) return;
        G.marks = G.marks.filter(m => (m.t += dt) < m.len);
        stepCells(dt); stepUnits(dt); if (G.storm) storm.step(dt);

        // first to last, then last to first: nobody is always a moment ahead
        G.turn = !G.turn;
        for (const f of G.turn ? [...G.robots] : [...G.robots].reverse()) {
            f.flash = Math.max(0, f.flash - dt); f.shown = Math.max(0, f.shown - dt); f.shield = Math.max(0, f.shield - dt);
            f.slow = Math.max(0, f.slow - dt); f.stun = Math.max(0, f.stun - dt); f.fired += dt; f.struck += dt;
            f.fast = Math.max(0, f.fast - dt); f.hide = Math.max(0, f.hide - dt); f.ice = Math.max(0, f.ice - dt); f.said = Math.max(0, f.said - dt); f.gadget = Math.max(0, f.gadget - dt);
            if (f.dead) {
                if (f.pad) { f.pad.drive = f.pad.gadget = false; f.pad.emote = 0; }
                if (!G.over && f.back > 0 && (f.back -= dt) <= 0) comeBack(f);
                continue;
            }
            if (G.over) f.vx = f.vy = 0;
            else if (f.pad && !(G.auto && (f === G.me || G.auto === 'all'))) play(f, dt);          // auto is only for testing
            else think(f, dt);
            if (f.stun > 0) f.vx = f.vy = 0;

            if (f.dash) {                       // Glitch's attack and Firewall's gadget: nothing else moves it while it dashes
                const D = f.dash, d = Math.min(D.v * dt, D.left);
                D.left -= d; f.vx = f.vy = 0; f.face = D.a; f.fired = 0;
                for (let i = 0; i < 3; i++) { const x = f.x + Math.cos(D.a) * d / 3, y = f.y + Math.sin(D.a) * d / 3; if (free(x, f.y)) f.x = x; if (free(f.x, y)) f.y = y; }
                foes(f.team).forEach(q => { if (D.met.has(q) || dist(f, q) - (q.r - R) > 0.95) return; D.met.add(q); hurt(q, D.dmg, f); if (D.push) { push(q, D.a, D.push); slow(q, 0.8); tell('ram', { x: q.x, y: q.y, by: f }); } });
                G.crates.forEach((c, k) => { if (!D.met.has(c) && dist(f, { x: k % G.w + 0.5, y: Math.floor(k / G.w) + 0.5 }) < 1.15) { D.met.add(c); hitCrate(k % G.w, Math.floor(k / G.w), 30); } });
                G.pops.forEach((p, k) => { if (p.team !== f.team && !D.met.has(p) && dist(f, { x: k % G.w + 0.5, y: Math.floor(k / G.w) + 0.5 }) < 1.15) { D.met.add(p); hitPop(k % G.w + 0.5, Math.floor(k / G.w) + 0.5, 30); } });
                if (D.left <= 0) f.dash = null;
                if (f.dead) continue;           // it ran into something that burst
            }
            move(f, dt);

            // reload, cool down, heal
            f.wait = Math.max(0, f.wait - dt); f.calm += dt;
            if (f.boost && (f.boostT -= dt) <= 0) f.boost = '';
            if (f.flow > 0) f.ammo = f.clip;
            if (f.again && (f.again.t -= dt) <= 0) { const g = f.again, had = f.queue; f.again = null; if (!f.dash && !carries(f) && !(f.stun > 0)) { ATTACKS[f.id](f, g.a, g.reach); if (had.length) f.queue = had.concat(f.queue === had ? [] : f.queue); tell('shot', { x: f.x, y: f.y, a: g.a, by: f }); } }
            if (f.ammo < f.clip && (f.load += dt / f.def.reload * (has(f, 'loader') ? 1.14 : 1) * f.rush * (f.boost === 'clock' ? 2.6 : 1) * (f.fire ? 1.12 : 1)) >= 1) { f.load = 0; f.ammo++; if (f.pad) tell('ammo', { n: f.ammo, to: f }); }
            if (G.storm) { if (f.hp < f.max && f.calm > (has(f, 'repair') ? 3.5 : 5)) f.hp = Math.min(f.max, f.hp + f.max * 0.05 * dt); }
            else if (f.hp < f.max && f.calm > (has(f, 'repair') ? 2 : 3)) f.hp = Math.min(f.max, f.hp + f.max * (has(f, 'repair') ? 0.19 : 0.14) * dt);
            f.queue = f.queue.filter(q => {
                if ((q.t -= dt) > 0) return true;
                shot(f, q.a + rand(-1, 1) * q.wobble, q.o); f.fired = 0; tell('puff', { x: f.x, y: f.y, a: q.a, by: f });
                return false;
            });
            // the corruption
            if (!isSafe(f.x, f.y) && !G.over) { f.zap += dt; if (f.zap > 0.5) { f.zap = 0; hurt(f, 8 + G.t * 0.05, null); } }
            // chips
            G.chips = G.chips.filter(c => {
                if (f.dead || c.t < 0.25 || dist(c, f) > 0.78) return true;
                f.chips++; grow(f); f.hp = Math.min(f.max, f.hp + 12);
                tell('gotChip', { x: c.x, y: c.y, by: f });
                return false;
            });
        }
        // keep robots from standing inside each other, and out from under the giant bug
        const solidOnes = G.robots.concat(G.units.filter(u => u.kind !== 'boss' && u.kind !== 'server')).filter(q => !q.dead);
        for (let i = 0; i < solidOnes.length; i++) {
            const a = solidOnes[i];
            for (let j = i + 1; j < solidOnes.length; j++) {
                const b = solidOnes[j], min = (a.r + b.r) * 0.95, d = dist(a, b);
                if (d > min || d < 0.001) continue;
                const p = (min - d) / 2, nx = (b.x - a.x) / d, ny = (b.y - a.y) / d;
                if (a.kind !== 'sentry' && free(a.x - nx * p, a.y - ny * p, a.r)) { a.x -= nx * p; a.y -= ny * p; }
                if (b.kind !== 'sentry' && free(b.x + nx * p, b.y + ny * p, b.r)) { b.x += nx * p; b.y += ny * p; }
            }
            if (G.boss && !G.boss.dead && a.kind !== 'bug') { const d = dist(a, G.boss), min = G.boss.r + a.r * 0.6; if (d < min && d > 0.001) { const x = a.x + (a.x - G.boss.x) / d * (min - d), y = a.y + (a.y - G.boss.y) / d * (min - d); if (free(x, a.y, a.r)) a.x = x; if (free(a.x, y, a.r)) a.y = y; } }
        }
        stepShots(dt);
        G.bombs = G.bombs.filter(b => { if ((b.t += dt) < b.len) return true; explode(b.x, b.y, b.r, b.dmg, b.by, b.breaks); return false; });
        stepRounds();
        G.chips.forEach(c => { c.t += dt; });
        G.crates.forEach(c => { c.flash = Math.max(0, c.flash - dt); });
    };
    // Shots move in small steps so fast ones can't skip a wall
    // Adware's pop-ups stay for a moment where they land, in your way
    const leaveWindow = (px, py, by) => {
        const x = Math.floor(px), y = Math.floor(py), t = tile(x, y); if ((t !== FLOOR && t !== GRASS) || G.robots.some(q => !q.dead && Math.abs(q.x - x - 0.5) < 0.5 + q.r && Math.abs(q.y - y - 0.5) < 0.5 + q.r)) return;
        G.pops.set(y * G.w + x, { team: by.team, by, hp: 26, left: 4.5, was: t, a: 0, t: 0, flash: 0 }); setTile(x, y, POP); tell('pop', { x: x + 0.5, y: y + 0.5 });
    };
    const stepShots = (dt) => {
        const born = [];
        G.shots = G.shots.filter(s => {
            let go = s.v * dt;
            s.t += dt;
            while (go > 0) {
                const d = Math.min(go, 0.18), px = s.x, py = s.y; go -= d; s.left -= d;
                if (s.curve) {
                    const q = foes(s.team).filter(f => canSpot(s.by, f) && dist(f, s) < 4.5).sort((a, b) => dist(a, s) - dist(b, s))[0];
                    if (q) s.a += clamp(turnTo(s.a, angle(s, q)), -s.curve * d / s.v, s.curve * d / s.v);
                }
                s.x += Math.cos(s.a) * d; s.y += Math.sin(s.a) * d;
                if (s.grow) s.r = 0.17 + s.grow * clamp(1 - s.left / s.range, 0, 1);
                if (s.split && s.left < s.range * 0.55) {      // Fork's shot branches
                    for (const a of [-0.3, 0, 0.3]) born.push({ ...s, a: s.a + a, split: false, dmg: 15, left: s.range * 0.5, r: 0.12, met: new Set(s.met), t: 0 });
                    tell('split', { x: s.x, y: s.y, a: s.a, color: s.color, by: s.by });
                    return false;
                }
                if (s.left <= 0) { if (s.leaves) leaveWindow(s.x, s.y, s.by); tell('fizzle', { x: s.x, y: s.y, color: s.color, by: s.by }); return false; }
                const t = tile(s.x, s.y);
                if (s.bounce > 0 && solid(s.x, s.y, s.team) && t !== CRATE && t !== POP) {
                    const cx = solid(s.x, py, s.team), cy = solid(px, s.y, s.team);
                    s.a = Math.atan2(Math.sin(s.a) * (cy || !cx ? -1 : 1), Math.cos(s.a) * (cx || !cy ? -1 : 1));
                    s.x = px; s.y = py; s.bounce--; tell('ricochet', { x: px, y: py, color: s.color, by: s.by });
                    continue;
                }
                if (s.heal) G.robots.forEach(f => { if (f.dead || f === s.by || f.team !== s.team || s.met.has(f) || Math.hypot(f.x - s.x, f.y - s.y) > R + s.r) return; s.met.add(f); heal(f, s.heal, s.by); });
                if (t === WALL || t === GOAL) { tell('thud', { x: px, y: py, color: s.color, by: s.by }); return false; }
                if (t === CRATE) { hitCrate(Math.floor(s.x), Math.floor(s.y), s.dmg); return false; }
                if (t === POP && popAt(s.x, s.y).team !== s.team) { hitPop(s.x, s.y, s.dmg); return false; }
                const q = foes(s.team).find(f => !s.met.has(f) && Math.hypot(f.x - s.x, f.y - s.y) < f.r + s.r);
                if (q) {
                    s.met.add(q);
                    hurt(q, s.dmg + s.far * clamp(1 - s.left / s.range, 0, 1), s.by);
                    if (s.slow) slow(q, s.slow);
                    if (s.freeze && !(q.stun > 0) && q.kind !== 'server') { stun(q, s.freeze); tell('freeze', { x: q.x, y: q.y, q, by: s.by }); }
                    if (s.heal && royale()) heal(s.by, 3);
                    tell('spark', { x: s.x, y: s.y, color: s.color, a: s.a, by: s.by });
                    if (!s.pierce && !(s.by && s.by.through && !s.split)) return false;
                }
            }
            return true;
        });
        G.shots.push(...born);
    };

    // For the copy of a match that friends see (ArenaShare.js): words(e) makes what goes
    // with something that happened, move and foresee show your own robot without waiting
    const words = (e) => { if (WORDS[e.k]) WORDS[e.k](e); };
    return { start, step, deal, pairs, newPad, move, gadget, foresee, waitOf, emote, words, choose: (n, f = G.me) => storm.choose(f, n), storm, CELLS, makeBoss: (level) => makeBoss(level), dropPop: closePop, aimNow, autoTarget, tile, solid, canSpot, safeBox, speedOf, goalOf, get match() { return G; }, stop() { G = null; }, KOS, GOALS, BITS, ROUNDS, TIME, AMMO, UPLOAD, ZONE, R };
})();
if (typeof module !== 'undefined') module.exports = ArenaRules;     // so the rules can be tested without a browser
