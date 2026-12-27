/**
 * ArenaStorm.js - the rules of Outbreak: malware attacks in waves, and every level
 * you pick one of three upgrades, so your robot turns out different each time.
 *
 * ArenaRules makes one with ArenaStorm.create(tools) and calls it while a match runs:
 *   begin()            sets up G.storm
 *   step(dt)           waves, malware, shards and what the upgrades do by themselves
 *   squash(u, by)      a piece of malware is gone
 *   hit(f, q, dmg)     somebody hit something (gives back the damage it does now)
 *   choose(f, n)       somebody picked upgrade 0, 1 or 2
 * Nothing here draws. The malware behaves like the real thing does:
 *   worm    copies itself                 trojan   looks harmless until you open it
 *   spy     watches from far away         adware   puts pop-ups in your way
 *   bomb    waits, then goes off          ransom   locks your things
 */
const ArenaStorm = (() => {
    'use strict';
    // hp, speed, r: size, bite: damage, every: seconds between attacks, worth: shards, score
    const MALWARE = {
        virus: { name: 'Virus', hp: 15, speed: 2.75, r: 0.3, bite: 7, every: 0.9, worth: 1, score: 10, color: '#7dff6a', from: 1, cost: 0.7 },
        worm: { name: 'Worm', hp: 34, speed: 2.35, r: 0.36, bite: 9, every: 0.9, worth: 2, score: 20, color: '#ff8fd0', from: 2, cost: 2 },
        baby: { name: 'Worm', hp: 11, speed: 3.3, r: 0.24, bite: 5, every: 0.8, worth: 1, score: 8, color: '#ff8fd0', from: 99, cost: 0 },
        bomb: { name: 'Logic bomb', hp: 15, speed: 3.9, r: 0.32, bite: 26, every: 1, worth: 1, score: 15, color: '#ff6b57', from: 3, cost: 2 },
        spy: { name: 'Spyware', hp: 27, speed: 2.5, r: 0.34, bite: 10, every: 2.3, worth: 2, score: 25, color: '#6fdcff', from: 4, cost: 3 },
        trojan: { name: 'Trojan', hp: 62, speed: 0, r: 0.42, bite: 0, every: 1, worth: 3, score: 35, color: '#ffc93d', from: 6, cost: 5 },
        adware: { name: 'Adware', hp: 74, speed: 2.05, r: 0.44, bite: 9, every: 3.4, worth: 4, score: 45, color: '#8fa2ff', from: 7, cost: 6 },
        ransom: { name: 'Ransomware', hp: 260, speed: 1.75, r: 0.62, bite: 22, every: 3, worth: 9, score: 120, color: '#ff4f64', from: 5, cost: 14 }
    };
    const KINDS = Object.keys(MALWARE);
    // The first waves are planned. After that they are bought from a budget that grows
    const WAVES = [null, { virus: 11 }, { virus: 15, worm: 2 }, { virus: 16, bomb: 4 }, { virus: 16, worm: 4, spy: 2 }, { virus: 14, bomb: 5, ransom: 1 }, { virus: 18, spy: 3, worm: 4, trojan: 1 }, { virus: 24, bomb: 7, adware: 1 }, { virus: 20, spy: 4, adware: 2, trojan: 2 }, { virus: 22, worm: 6, bomb: 6, ransom: 1 }, { virus: 16, bomb: 4, boss: 1 }];

    // max: how many times you can take it. note: what one more does
    const UPS = {
        power: { name: 'More cores', note: '15% more damage', max: 5, color: '#ff8a5c' },
        clock: { name: 'Overclock', note: 'Shots reload 20% faster', max: 4, color: '#ffc93d' },
        buffer: { name: 'Bigger buffer', note: 'One more shot before you have to wait', max: 3, color: '#ffb52e' },
        loop: { name: 'Loop', note: 'Every few attacks, one fires twice', max: 3, color: '#8fe3ff' },
        reach: { name: 'Better signal', note: 'Everything reaches 15% farther', max: 2, color: '#6fdcff' },
        crit: { name: 'Sharp code', note: 'Every few hits, one does triple damage', max: 3, color: '#ff6b8f' },
        short: { name: 'Short circuit', note: 'Every few hits, lightning jumps to others', max: 3, color: '#d8ff4d' },
        frag: { name: 'Fragmentation', note: 'Squashed malware bursts into shots', max: 3, color: '#ff9a3d' },
        cold: { name: 'Coolant', note: 'Hits slow malware down, and some freeze it', max: 3, color: '#9fe6ff' },
        ring: { name: 'Firewall', note: 'A ring of fire burns what comes close', max: 3, color: '#ff6233' },
        disks: { name: 'Disk drive', note: 'Sharp disks spin round you', max: 3, color: '#dfe6f7' },
        drone: { name: 'Helper bot', note: 'A little drone shoots for you', max: 3, color: '#7dff9a' },
        honey: { name: 'Honeypot', note: 'You leave mines behind you', max: 3, color: '#e0a868' },
        hp: { name: 'More memory', note: '25 more health, and repairs you now', max: 4, color: '#62f08a' },
        repair: { name: 'Self-repair', note: 'Repairs you a little, all the time', max: 3, color: '#58e68d' },
        cycle: { name: 'Recycle bin', note: 'Every squash repairs you a bit', max: 3, color: '#8df0b4' },
        guard: { name: 'Antivirus', note: 'Blocks one hit every few seconds', max: 3, color: '#b3a4ff' },
        turbo: { name: 'Fast bus', note: 'You move 8% faster', max: 3, color: '#fff2a8' },
        magnet: { name: 'Magnetic disk', note: 'Bits fly to you from farther away', max: 2, color: '#ff8fd0' },
        fan: { name: 'Cool fan', note: 'Your gadget is back 22% sooner', max: 2, color: '#7fe3e0' },
        charge: { name: 'Power supply', note: 'Overdrive charges 30% faster', max: 3, color: '#ffd23f' },
        back: { name: 'Backup', note: 'Come back once with half your health', max: 1, color: '#c9a6ff' }
    };
    // Two upgrades that know each other make something bigger
    const FUSE = {
        swarm: { name: 'Swarm', note: 'Your helper bots shoot lightning', of: ['drone', 'short'], color: '#ffd23f' },
        chain: { name: 'Chain reaction', note: 'Fragments burst again, and hit harder', of: ['frag', 'crit'], color: '#ffd23f' },
        zero: { name: 'Absolute zero', note: 'The ring round you freezes instead of burning', of: ['ring', 'cold'], color: '#ffd23f' },
        super: { name: 'Supercomputer', note: 'After Overdrive your shots never run out for 5 seconds', of: ['clock', 'buffer'], color: '#ffd23f' },
        forkbomb: { name: 'Fork bomb', note: 'Every mine that goes off leaves three more', of: ['honey', 'loop'], color: '#ffd23f' }
    };
    const TOP = 42, SAFE = 6.2;             // the most malware at once, and how far from you it starts
    const need = (level) => Math.round(4 + level * 3.2);        // shards for the next level
    // Some robots are made for crowds and others aren't. This evens it out: [damage, do its shots go through?]
    const START = { ping: [1.08], firewall: [1.12], stack: [0.86], kernel: [1.3, true], patch: [0.92], router: [1.04], proxy: [1.02], glitch: [1.15], volt: [1.02], breeze: [1], popup: [1.16, true], fork: [1.16] };

    const create = (K) => {
        const { rand, pick, clamp, dist, angle, turnTo } = K, TAU = Math.PI * 2;
        const lv = (f, id) => (f.up && f.up[id]) || 0, has = (f, id) => lv(f, id) > 0;
        const alive = () => K.G.robots.filter(f => !f.dead), pests = () => K.G.units.filter(u => !u.dead && u.team === 1);
        let field = null, fieldAt = -9;

        const begin = () => {
            const G = K.G;
            G.storm = { wave: 0, rest: 1, queue: [], next: 0, left: 0, long: 0, level: 1, have: 0, need: need(1), score: 0, combo: 0, last: -9, best: 0, squashed: 0, kits: 0, wait: false };
            G.shards = []; G.gates = []; field = null; fieldAt = -9;
            G.robots.forEach(f => { f.up = {}; f.offer = null; f.offers = 1; f.locked = 0; f.hits = 0; f.fires = 0; f.spin = rand(0, 6); f.ringT = 0; f.honeyT = 0; f.guardT = 0; f.dronesT = 0; f.flow = 0; });
        };
        // What the upgrades come to, in numbers the rules use
        const tune = (f) => {
            const was = f.max, [base, through] = START[f.id] || [1]; f.through = !!through; f.power = base * (1 + 0.15 * lv(f, 'power')); f.rush = 1 + 0.2 * lv(f, 'clock'); f.clip = 3 + lv(f, 'buffer'); f.range = f.def.range * (1 + 0.15 * lv(f, 'reach')); f.pace = 1 + 0.08 * lv(f, 'turbo');
            f.cool = Math.pow(0.78, lv(f, 'fan')); f.spark = 1 + 0.3 * lv(f, 'charge'); f.max = f.def.hp + 25 * lv(f, 'hp'); f.hp = Math.min(f.max, f.hp + Math.max(0, f.max - was));
        };

        // ---------- waves ----------
        const plan = (n) => {
            if (n < WAVES.length) return { ...WAVES[n] };
            const o = {}, add = (k, c) => { o[k] = (o[k] || 0) + c; }; let money = 34 + (n - 10) * 9;
            if (n % 10 === 0) { add('boss', Math.floor(n / 10)); money *= 0.55; } else if (n % 5 === 0) { add('ransom', Math.floor(n / 5) - 1); money *= 0.7; }
            for (let i = 0; i < 200 && money > 0; i++) { const k = pick(['virus', 'virus', 'virus', 'worm', 'worm', 'bomb', 'bomb', 'spy', 'spy', 'trojan', 'adware', n > 12 ? 'ransom' : 'virus']); if (MALWARE[k].cost > money + 2) continue; add(k, 1); money -= MALWARE[k].cost; }
            return o;
        };
        const nextWave = () => {
            const G = K.G, S = G.storm, crowd = G.robots.length; S.wave++; S.long = 0; const p = plan(S.wave), list = [];
            Object.entries(p).forEach(([k, n]) => { const many = k === 'boss' ? n : Math.round(n * (1 + (crowd - 1) * 0.65)); for (let i = 0; i < many; i++) list.push(k); });
            // big ones come when the fight has started
            const small = list.filter(k => k !== 'boss' && k !== 'ransom'), big = list.filter(k => k === 'boss' || k === 'ransom'); for (let i = small.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [small[i], small[j]] = [small[j], small[i]]; }
            S.queue = [...small.slice(0, 4), ...big, ...small.slice(4)]; S.next = 0.3; K.tell('wave1', { n: S.wave, big: big.includes('boss') ? 2 : big.length ? 1 : 0 });
        };
        const door = () => {                // an open place far enough from everybody, mostly near the edge
            const G = K.G; let best = null, far = -1;
            for (let i = 0; i < 14; i++) {
                const side = Math.floor(Math.random() * 4), a = rand(1.6, (side % 2 ? G.h : G.w) - 1.6), e = rand(1.5, 4), x = side === 1 ? G.w - e : side === 3 ? e : a, y = side === 0 ? e : side === 2 ? G.h - e : a, [ox, oy] = K.nearestOpen(x, y), d = Math.min(...alive().map(f => Math.hypot(f.x - ox, f.y - oy)), 99);
                if (d > SAFE && d < 15 && Math.random() < 0.5) return [ox, oy]; if (d > far) { far = d; best = [ox, oy]; }
            }
            return best;
        };
        const harder = (n) => (1 + 0.1 * (n - 1)) * Math.pow(1.07, Math.max(0, n - 10)) * Math.pow(1.1, Math.max(0, n - 16)) * (K.G.level.dmg < 0.7 ? 0.85 : K.G.level.dmg > 0.95 ? 1.12 : 1);
        const spawn = (type, x, y, o = {}) => {
            const G = K.G, m = MALWARE[type], hp = Math.round(m.hp * harder(G.storm.wave));
            const u = { kind: 'mal', type, name: m.name, team: 1, x, y, r: m.r, vx: 0, vy: 0, mx: 0, my: 0, kx: 0, ky: 0, hp, max: hp, power: (1 + 0.045 * (G.storm.wave - 1)) * Math.pow(1.055, Math.max(0, G.storm.wave - 12)), face: rand(0, 6), wait: rand(0.3, 0.9), flash: 0, slow: 0, stun: 0, fired: 9, struck: 9, kos: 0, dealt: 0, t: rand(0, 6), step: rand(0, 6), side: pick([-1, 1]), fuse: 0, awake: type !== 'trojan', ...o };
            G.units.push(u); return u;
        };
        const open = (type, x, y) => { K.G.gates.push({ x, y, type, t: 0, len: type === 'boss' ? 1.5 : 0.8 }); };
        const waves = (dt) => {
            const G = K.G, S = G.storm;
            G.gates = G.gates.filter(q => {
                if ((q.t += dt) < q.len) return true;
                if (q.type === 'boss') { const b = K.boss(1 + (S.wave - 10) / 5, Math.round(1150 * (0.6 + S.wave * 0.07) * (1 + (G.robots.length - 1) * 0.6))); Object.assign(b, { x: q.x, y: q.y, power: 0.55 + S.wave * 0.012 }); G.boss = b; G.units.push(b); } else spawn(q.type, q.x, q.y);
                K.tell('hatch', { x: q.x, y: q.y }); return false;
            });
            const now = pests().length + G.gates.length; S.left = now + S.queue.length;
            if (S.rest > 0) { if ((S.rest -= dt) <= 0) nextWave(); return; }
            S.long += dt;
            // a few stragglers don't hold up the next wave
            if (!S.queue.length && !G.boss && now <= (S.wave > 2 ? 3 : S.wave > 1 ? 1 : 0)) { S.rest = 1.5; K.tell('waveDone', { n: S.wave }); alive().forEach(f => K.heal(f, f.max * 0.12, f)); G.shards.forEach(q => { q.pull = true; }); return; }
            // too slow? the next wave doesn't wait for ever
            if (!S.queue.length && S.long > 26 + S.wave * 0.8) { nextWave(); return; }
            if (S.queue.length && (S.next -= dt) <= 0 && now < TOP) {
                const n = Math.min(S.queue.length, TOP - now, 3 + Math.floor(Math.random() * (2 + Math.min(4, S.wave / 2)))), [x, y] = door();
                for (let i = 0; i < n; i++) { const type = S.queue.shift(), [a, b] = i || type === 'trojan' ? K.nearestOpen(clamp(x + rand(-1.8, 1.8), 1.5, G.w - 1.5), clamp(y + rand(-1.8, 1.8), 1.5, G.h - 1.5)) : [x, y]; open(type, a, b); if (type === 'boss') break; }
                S.next = Math.max(0.6, 1.7 - S.wave * 0.07);
            }
        };

        // ---------- how malware moves ----------
        // How far every tile is from the nearest robot, so everybody can walk downhill
        const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        const spread = () => {
            const G = K.G; if (field && G.t - fieldAt < 0.22) return; fieldAt = G.t;
            const w = G.w, h = G.h; if (!field || field.length !== w * h) field = new Int16Array(w * h); field.fill(9999); const q = [];
            alive().forEach(f => { const k = Math.floor(f.y) * w + Math.floor(f.x); field[k] = 0; q.push(k); });
            for (let i = 0; i < q.length; i++) { const c = q[i], x = c % w, y = (c - x) / w; for (let k = 0; k < 4; k++) { const a = x + NEXT[k][0], b = y + NEXT[k][1], n = b * w + a; if (a < 0 || b < 0 || a >= w || b >= h || field[n] !== 9999 || K.blocked(a, b)) continue; field[n] = field[c] + 1; q.push(n); } }
        };
        const chase = (u, q, d) => {        // sets vx, vy towards the robot q
            if (!field) spread();
            if (d < 3.4 && K.sees(u, q)) { u.vx = (q.x - u.x) / (d || 1); u.vy = (q.y - u.y) / (d || 1); return; }
            const G = K.G, w = G.w, x = Math.floor(u.x), y = Math.floor(u.y); let best = field[y * w + x], to = null;
            for (const [a, b] of NEXT) { const n = field[(y + b) * w + x + a]; if (n === undefined || n >= best + (a && b ? 0.5 : 0) || K.blocked(x + a, y + b) || (a && b && (K.blocked(x + a, y) || K.blocked(x, y + b)))) continue; best = n; to = [x + a + 0.5, y + b + 0.5]; }
            const tx = to ? to[0] : q.x, ty = to ? to[1] : q.y, l = Math.hypot(tx - u.x, ty - u.y) || 1; u.vx = (tx - u.x) / l; u.vy = (ty - u.y) / l;
        };
        // An explosion that doesn't care whose side you're on
        const blast = (x, y, r, dmg, u, by) => {
            K.tell('boom', { x, y, r, by: null });
            alive().forEach(f => { const d = Math.hypot(f.x - x, f.y - y); if (d < r + 0.25) { K.hurt(f, dmg, u); K.push(f, Math.atan2(f.y - y, f.x - x), 7); } });
            pests().forEach(q => { if (Math.hypot(q.x - x, q.y - y) - q.r < r) { K.hurt(q, 34 + K.G.storm.wave * 4, by || alive()[0]); K.push(q, Math.atan2(q.y - y, q.x - x), 9); } });
        };
        const mal = (u, dt) => {
            const G = K.G, m = MALWARE[u.type], list = alive(); u.t += dt; u.wait -= dt;
            if (!list.length || G.over) { u.vx = u.vy = 0; K.walk(u, m.speed, dt); return; }
            const q = list.reduce((a, b) => (dist(a, u) < dist(b, u) ? a : b)), d = dist(u, q), near = d < q.r + u.r + 0.22;
            if (u.type === 'trojan') {          // a crate, until somebody comes too close
                if (!u.awake && (d < 2.4 || u.hp < u.max)) { u.awake = true; u.fuse = 0.5; K.tell('trap', { x: u.x, y: u.y }); }
                if (u.awake && (u.fuse -= dt) <= 0) { u.dead = true; squash(u, null); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.5, [x, y] = K.nearestOpen(u.x + Math.cos(a) * 0.8, u.y + Math.sin(a) * 0.8); spawn('virus', x, y, { kx: Math.cos(a) * 6, ky: Math.sin(a) * 6 }); } K.tell('hatch', { x: u.x, y: u.y }); }
                return;
            }
            if (u.fuse > 0) {                   // a logic bomb that has started to count
                u.vx = u.vy = 0; if (!(u.stun > 0) && (u.fuse -= dt) <= 0) { u.dead = true; squash(u, null); } K.walk(u, 0, dt); return;
            }
            const far = u.type === 'spy' ? 5.2 : u.type === 'adware' ? 4 : 0;
            if (far && d < far - 1 && K.sees(u, q)) { const a = angle(q, u) + u.side * 0.7; u.vx = Math.cos(a); u.vy = Math.sin(a); if (!K.free(u.x + u.vx * 0.5, u.y + u.vy * 0.5, u.r)) u.side *= -1; }
            else if (far && d < far + 0.8 && K.sees(u, q)) { const a = angle(u, q) + u.side * TAU / 4; u.vx = Math.cos(a) * 0.55; u.vy = Math.sin(a) * 0.55; if (Math.random() < dt * 0.4) u.side *= -1; }
            else if (near && u.type !== 'bomb') u.vx = u.vy = 0;
            else chase(u, q, d);
            K.walk(u, m.speed * (u.type === 'bomb' && d < 4 ? 1.2 : 1), dt); u.step += Math.hypot(u.mx, u.my) * m.speed * dt; u.face += turnTo(u.face, far && d < 9 ? angle(u, q) : Math.atan2(u.my, u.mx)) * Math.min(1, 9 * dt);
            if (u.stun > 0) return;
            if (u.type === 'bomb') { if (near || d < 1.15) { u.fuse = 0.5; K.tell('fuse', { x: u.x, y: u.y }); } return; }
            if (u.type === 'spy') { if (u.wait <= 0 && d < 7.5 && K.sees(u, q)) { u.wait = m.every; u.fired = 0; K.shot(u, angle(u, q), { v: 7.4, dmg: m.bite, range: 9, r: 0.17, look: 'blob', color: '#6fdcff' }); K.tell('spit', { x: u.x, y: u.y, a: angle(u, q) }); } return; }
            if (u.type === 'adware') { if (u.wait <= 0 && d < 7 && K.sees(u, q)) { u.wait = m.every; u.fired = 0; for (const s of [-0.32, 0, 0.32]) K.shot(u, angle(u, q) + s, { v: 6.2, dmg: m.bite, range: 5.5, r: 0.17, grow: 0.3, look: 'window', color: '#5570ff', leaves: true }); K.tell('spit', { x: u.x, y: u.y, a: angle(u, q) }); } if (!near) return; }
            if (u.type === 'ransom') {          // a slam you can walk out of. If it gets you, your things are locked
                if (u.slam > 0) { u.vx = u.vy = 0; if ((u.slam -= dt) <= 0) { u.wait = m.every; u.fired = 0; K.tell('stomp', { x: u.x, y: u.y, r: 2.3 }); list.forEach(f => { if (dist(f, u) < 2.45) { K.hurt(f, m.bite, u); K.push(f, angle(u, f), 9); if (!(f.shield > 0)) { f.locked = 4.5; K.tell('lock', { x: f.x, y: f.y, q: f }); } } }); } return; }
                if (u.wait <= 0 && d < 1.9) { u.slam = 0.85; G.marks.push({ shape: 'circle', x: u.x, y: u.y, r: 2.3, len: 0.85, t: 0 }); } return;
            }
            if (near && u.wait <= 0) { u.wait = m.every; u.fired = 0; K.hurt(q, m.bite, u); K.tell('bite', { x: q.x, y: q.y }); }
        };
        const squash = (u, by) => {
            const G = K.G, S = G.storm, m = MALWARE[u.type]; K.tell('squash', { x: u.x, y: u.y, type: u.type, by });
            S.squashed++; S.combo = G.t - S.last < 2.6 ? S.combo + 1 : 1; S.last = G.t; S.best = Math.max(S.best, S.combo); S.score += Math.round(m.score * (1 + Math.min(1.5, Math.floor(S.combo / 10) * 0.1)));
            if (S.combo % 25 === 0) K.tell('combo', { n: S.combo });
            if (by && by.kind === 'robot') { by.squashed++; if (has(by, 'cycle')) K.heal(by, 1.2 * lv(by, 'cycle'), by); }
            for (let i = 0, v = m.worth; v > 0; i++) { const big = v >= 5 ? 5 : 1, a = rand(0, TAU); G.shards.push({ x: u.x, y: u.y, vx: Math.cos(a) * rand(1, 3), vy: Math.sin(a) * rand(1, 3), v: big, t: 0, one: Math.random() < 0.5 }); v -= big; }
            if (S.squashed % 32 === 0) G.shards.push({ x: u.x, y: u.y, vx: 0, vy: 0, v: 0, kit: true, t: 0 });
            if (u.type === 'worm') for (const s of [-1, 1]) { const [x, y] = K.nearestOpen(u.x + s * 0.3, u.y); spawn('baby', x, y, { kx: s * 5, ky: rand(-3, 3) }); }
            if (u.type === 'bomb') blast(u.x, u.y, 1.7, m.bite, u, by);
            const f = by && by.kind === 'robot' ? by : null, n = f ? lv(f, 'frag') : 0;
            if (n && G.shots.length < 130) for (let i = 0; i < 4 + n * 2; i++) K.shot({ x: u.x, y: u.y, team: 0, def: f.def, kind: 'robot' }, i * TAU / (4 + n * 2) + u.t, { by: f, v: 10, dmg: (5 + n * 2.5) * (has(f, 'chain') ? 1.8 : 1), range: has(f, 'chain') ? 3.6 : 2.5, r: 0.11, look: 'dart', color: '#ff9a3d', met: new Set([u]), small: true });
        };

        const bossGone = (b, by) => {
            const G = K.G, S = G.storm; K.tell('gone', { x: b.x, y: b.y, q: b, by }); S.score += 1500; S.squashed++; if (by && by.kind === 'robot') by.squashed++;
            for (let i = 0; i < 9; i++) { const a = i * TAU / 9; G.shards.push({ x: b.x, y: b.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, v: 5, t: 0, one: i % 2 === 0 }); } G.shards.push({ x: b.x, y: b.y, vx: 0, vy: 0, v: 0, kit: true, t: 0 });
        };

        // ---------- shards and levels ----------
        const shards = (dt) => {
            const G = K.G, S = G.storm, list = alive();
            G.shards = G.shards.filter(p => {
                p.t += dt; let q = null, bd = 99; for (const f of list) { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < bd) { bd = d; q = f; } }
                if (q && p.t > 0.3 && (p.pull || bd < 1.7 + 1.5 * lv(q, 'magnet') || p.t > 24)) { p.pull = true; const v = 7 + p.t * 2; p.vx = (q.x - p.x) / (bd || 1) * v; p.vy = (q.y - p.y) / (bd || 1) * v; p.x += p.vx * dt; p.y += p.vy * dt; }
                else { const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt; if (!K.blocked(nx, p.y)) p.x = nx; else p.vx *= -0.5; if (!K.blocked(p.x, ny)) p.y = ny; else p.vy *= -0.5; p.vx *= Math.max(0, 1 - 4 * dt); p.vy *= Math.max(0, 1 - 4 * dt); }
                if (!q || p.t < 0.3 || bd > 0.55) return true;
                if (p.kit) { K.heal(q, q.max * 0.35, q); K.tell('kit', { x: p.x, y: p.y, by: q }); return false; }
                S.have += p.v; K.tell('gotShard', { x: p.x, y: p.y, by: q, n: S.have / S.need * 100 }); return false;
            });
            if (S.have >= S.need && !G.over) { S.have -= S.need; S.level++; S.need = need(S.level); K.tell('levelUp', { n: S.level }); G.robots.forEach(f => { f.offers++; }); }
        };
        const options = (f) => {
            const out = [], gold = Object.keys(FUSE).filter(k => !has(f, k) && FUSE[k].of.every(q => lv(f, q) >= 2)); if (gold.length) out.push(pick(gold));
            // things you already have come a bit more often, so a build comes together
            const bag = Object.keys(UPS).filter(k => lv(f, k) < UPS[k].max && !(k === 'back' && K.G.storm.level < 5)).flatMap(k => (has(f, k) ? [k, k] : [k]));
            while (out.length < 3 && bag.length) { const k = pick(bag); if (!out.includes(k)) out.push(k); for (let i = bag.length - 1; i >= 0; i--) if (bag[i] === k) bag.splice(i, 1); }
            return out;
        };
        const choose = (f, n) => {
            const k = f.offer && f.offer[n]; if (!k) return false;
            f.up[k] = lv(f, k) + 1; f.offer = null; tune(f); f.shield = Math.max(f.shield, 1.1); if (k === 'hp') K.heal(f, 25, f); K.tell('chose', { x: f.x, y: f.y, by: f, up: k }); return true;
        };
        // Alone, the match waits while you choose. With friends you have 9 seconds
        const offers = (dt) => {
            const G = K.G, S = G.storm, solo = G.robots.length === 1; S.wait = false;
            for (const f of G.robots) {
                if (!f.offer && f.offers > 0 && !G.over) { f.offers--; f.offer = options(f); f.offerNo = (f.offerNo || 0) + 1; f.offerT = 9; if (!f.offer.length) { f.offer = null; K.heal(f, 40, f); } else K.tell('offer', { to: f }); }
                if (!f.offer) continue; if (solo && f.pad && !G.auto) S.wait = true; else if ((f.offerT -= dt) <= 0 || !f.pad || (G.auto && f === G.me)) choose(f, Math.floor(Math.random() * f.offer.length));
            }
            return S.wait;
        };

        // ---------- what upgrades do ----------
        const nearest = (at, r, not) => { let best = null, bd = r; for (const q of pests()) { if (q === not || (q.kind === 'mal' && q.type === 'trojan' && !q.awake)) continue; const d = Math.hypot(q.x - at.x, q.y - at.y) - q.r; if (d < bd) { bd = d; best = q; } } return best; };
        const lightning = (f, from, n, dmg, line = []) => { const met = new Set(from.kind ? [from] : []); let at = from; line.push([at.x, at.y]); for (let i = 0; i < n; i++) { let best = null, bd = 3.6; for (const q of pests()) { if (met.has(q)) continue; const d = dist(q, at); if (d < bd) { bd = d; best = q; } } if (!best) break; met.add(best); line.push([best.x, best.y]); at = best; K.hurt(best, dmg, f, true); } if (line.length > 1) K.tell('zap', { line, by: f }); };
        // Called for every hit by a robot. more: this hit came from an upgrade, so it doesn't start new ones
        const hit = (f, q, dmg, more) => {
            if (more || !f.up) return dmg;
            f.hits++;
            const c = lv(f, 'crit'), s = lv(f, 'short'), cold = lv(f, 'cold');
            if (c && f.hits % (8 - c) === 0) { dmg *= 3; K.crit = true; }
            if (cold && q.kind !== 'boss') { q.slow = Math.max(q.slow || 0, 0.7 + 0.4 * cold); if (f.hits % (11 - 2 * cold) === 0) { K.stun(q, 1); K.tell('freeze', { x: q.x, y: q.y, q, by: f }); } }
            if (s && f.hits % (7 - s) === 0) later.push(() => lightning(f, q, 1 + s, 9 + 4 * s));
            return dmg;
        };
        let later = [];             // lightning strikes after the hit that started it, not in the middle of it
        const passives = (f, dt) => {
            const G = K.G, ring = lv(f, 'ring'), disks = lv(f, 'disks'), drones = lv(f, 'drone'), honey = lv(f, 'honey'), guard = lv(f, 'guard'), rep = lv(f, 'repair'); f.spin += dt; f.locked = Math.max(0, (f.locked || 0) - dt); f.flow = Math.max(0, f.flow - dt);
            if (rep) f.hp = Math.min(f.max, f.hp + 1.4 * rep * dt);
            if (ring && (f.ringT -= dt) <= 0) { f.ringT = 0.5; const r = 1.75 + 0.3 * ring; for (const q of pests()) if (dist(q, f) - q.r < r) { K.hurt(q, 5 + 3 * ring, f, true); if (has(f, 'zero') && q.kind !== 'boss') { q.slow = 1.5; if (!(q.stun > 0) && Math.random() < 0.35) K.stun(q, 0.9); } } }
            if (disks) { const n = 1 + disks; for (const q of pests()) { if ((q.cut || 0) > G.t) continue; for (let i = 0; i < n; i++) { const a = f.spin * 3.4 + i * TAU / n; if (Math.hypot(f.x + Math.cos(a) * 1.5 - q.x, f.y + Math.sin(a) * 1.5 - q.y) < q.r + 0.34) { q.cut = G.t + 0.45; K.hurt(q, 9 + 4 * disks, f, true); K.push(q, angle(f, q), 5); break; } } } }
            if (drones && (f.dronesT -= dt) <= 0) { f.dronesT = 1.15 / drones; const i = Math.floor(f.spin * 7) % drones, a = f.spin * 1.3 + i * TAU / drones, at = { x: f.x + Math.cos(a) * 1.15, y: f.y + Math.sin(a) * 1.15 }, q = nearest(at, 6); if (q) { if (has(f, 'swarm')) lightning(f, at, 3, 13); else { K.shot({ ...at, team: 0, def: f.def, kind: 'robot' }, Math.atan2(q.y - at.y, q.x - at.x), { by: f, v: 12, dmg: 8 + 2 * drones, range: 6.5, r: 0.12, look: 'dart', color: '#7dff9a', small: true }); K.tell('sentryShot', { x: at.x, y: at.y, a: Math.atan2(q.y - at.y, q.x - at.x), q: f }); } } }
            if (honey && Math.hypot(f.mx, f.my) > 0.4 && (f.honeyT -= dt) <= 0) { f.honeyT = 7 - 1.6 * honey; if (G.mines.filter(m => m.by === f).length < 4 + honey * 2) { G.mines.push({ x: f.x, y: f.y, team: 0, by: f, t: 0 }); K.tell('mine', { x: f.x, y: f.y, by: f }); } }
            if (guard) { if (f.guarded) f.guardT = 0; else if ((f.guardT += dt) > 15 - 3 * guard) { f.guarded = true; f.guardT = 0; } }
        };
        // A mine went off
        const mined = (m) => { const f = m.by; if (m.child || !f || !has(f, 'forkbomb')) return; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + rand(0, 1), [x, y] = K.nearestOpen(m.x + Math.cos(a) * 1.6, m.y + Math.sin(a) * 1.6); K.G.mines.push({ x, y, team: 0, by: f, t: 0.2, child: true }); } };
        // Nearly every hit on you comes past here. true: it was blocked
        const blocks = (q) => { if (!q.guarded) return false; q.guarded = false; q.guardT = 0; K.tell('blocked', { x: q.x, y: q.y, q, by: null }); return true; };
        // Knocked out. true: a backup brings you back
        const saved = (f) => { if (!has(f, 'back')) return false; f.up.back = 0; Object.assign(f, { dead: false, hp: Math.round(f.max / 2), shield: 2.5, stun: 0, slow: 0 }); pests().forEach(q => { if (dist(q, f) < 4) K.push(q, angle(f, q), 14); }); K.tell('backup', { x: f.x, y: f.y, q: f }); return true; };

        const step = (dt) => {
            const S = K.G.storm; if (K.G.over) return; spread(); waves(dt); shards(dt);
            for (const f of K.G.robots) if (!f.dead) passives(f, dt);
            const go = later; later = []; go.forEach(q => q());
            if (S.combo && K.G.t - S.last > 2.6) S.combo = 0;
        };
        return { begin, tune, step, mal, squash, bossGone, hit, choose, offers, options, mined, blocks, saved, spawn, lv, nextWave };
    };

    return { MALWARE, KINDS, WAVES, UPS, FUSE, need, create };
})();
if (typeof module !== 'undefined') module.exports = ArenaStorm;     // so it can be tested without a browser
