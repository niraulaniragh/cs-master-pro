/**
 * ArenaShare.js - one Byte Arena match on several devices.
 *
 * The device that made the lobby (the host) plays the real match with ArenaRules.
 * About 12 times a second it writes down where everything is as a short text. The
 * friends' devices draw a copy of the match from those texts, a tenth of a second
 * later so it looks smooth, and send back only what their player presses.
 *
 *   host    const h = ArenaShare.host(G);
 *           h.press(key, text);            // what a friend pressed
 *           h.before(now);                 // each frame, before ArenaRules.step
 *           h.pack(now)                    // the text for everyone
 *   friend  const c = ArenaShare.copy(deal, key);
 *           c.take(text, now);             // a text from the host
 *           c.step(dt, now);               // each frame. c.G is a match like any other
 *           c.pressed(now)                 // the text for the host
 *
 * Everybody sees their own team in blue at the bottom of the screen. For the other
 * team the whole map is turned half way round, which works because every team map
 * is the same both ways.
 *
 * Numbers are sent whole and in base 36, and zeros are left out, to keep it short.
 */
const ArenaShare = (() => {
    'use strict';
    const { ROBOTS, IDS, EVENTS, TILE, buildMap } = typeof ArenaData !== 'undefined' ? ArenaData : require('./ArenaData.js');
    const R = typeof ArenaRules !== 'undefined' ? ArenaRules : require('./ArenaRules.js');
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

    // ---------- numbers as text ----------
    const put = (v) => { const n = Math.round(v); return n ? n.toString(36) : ''; };
    const get = (s) => { const n = s ? parseInt(s, 36) : 0; return n >= -1e9 && n <= 1e12 ? n : 0; };
    const line = (list) => list.join(',').replace(/,+$/, '');
    const parts = (s, by) => (s ? s.split(by) : []);

    const LOOKS = ['pellet', 'dart', 'ember', 'slug', 'pulse', 'orb', 'rocket', 'wind', 'window', 'prong', 'blob'];
    const COLORS = [...IDS.map(id => ROBOTS[id].color), '#ffe066', '#7dff6a', '#ffffff'];
    const UNITS = ['boss', 'bug', 'sentry', 'clone'], STATES = ['walk', 'stomp', 'aim', 'charge', 'stuck', 'spit', 'lay'];

    // What each kind of news carries. x y: a place. a: an angle. q by: who. The rest are plain
    const NEWS = {
        go: '', count: 'n', shot: 'x y a by', puff: 'x y a by', sentryShot: 'x y a q', hit: 'x y q by dmg big', blocked: 'x y q by', heal: 'x y q n', ko: 'x y q by', gone: 'x y q by', stun: 'x y q', spawn: 'x y q',
        drive: 'x y a by', blink: 'x0 y0 x y by', zap: 'line by', wave: 'x y r by', station: 'x y by', beam: 'x y x1 y1 by', built: 'x y by', ambush: 'x y x0 y0 by', emp: 'x y r by', gale: 'x y a by', pop: 'x y', popGone: 'x y', popHit: 'x y', clone: 'x y by',
        wall: 'x y skin', crate: 'x y', crateGone: 'x y', boom: 'x y r by', kick: 'x y a by', goal: 'x y team by', kickoff: '', bounce: 'x y', gotBall: 'x y by', bitOut: 'x y', gotBit: 'x y by n', gotChip: 'x y by', upload: 'team', uploadLost: 'team', tick: 'left',
        bite: 'x y', hatch: 'x y', bossWarn: 'x y what', stomp: 'x y r', charge: 'x y', crash: 'x y q', spit: 'x y a', event: 'id', eventEnd: 'id', zone: '', out: 'q place', finish: 'place',
        spark: 'x y a color by', thud: 'x y color by', fizzle: 'x y color by', ricochet: 'x y color by', split: 'x y a color by'
    };
    const KINDS = Object.keys(NEWS), FIELDS = KINDS.map(k => (NEWS[k] ? NEWS[k].split(' ') : [])), SMALL = new Set(['spark', 'thud', 'fizzle', 'ricochet', 'crate', 'popHit', 'bounce']);

    // ==================== THE HOST ====================
    const host = (G) => {
        const first = G.tiles.map(r => [...r]), hands = new Map(G.robots.filter(f => f.key && f !== G.me).map(f => [f.key, { f, pad: R.newPad(), seq: 0, at: 0, tap: 0, drive: 0, blink: 0, keep: null, held: null, seen: 0 }]));
        let seq = 0, ids = 0, seenTiles = -1, sinceTiles = 0, tiles = '', news = [], clock = 0, last = 0;
        hands.forEach(h => { h.f.pad = h.pad; });
        const id = (o) => (o.n ? o.n : (o.n = ++ids)), who = (q) => { if (!q) return 0; const i = G.robots.indexOf(q); return i >= 0 ? i + 1 : id(q) + 9; };

        // What a friend pressed. The counters say how often they shot, used their Overdrive or blinked
        const press = (key, text, now) => {
            const h = hands.get(key), [visit, said] = String(text).slice(0, 200).split('.'), v = parts(said, ',').map(get);
            if (!h || !v[0]) return;
            if (visit !== h.visit) Object.assign(h, { visit, seq: 0, tap: 0, drive: 0, blink: 0 });      // they opened the page again
            if (v[0] <= h.seq) return;
            const p = h.pad, [n, x, y, hold, a, l, tap, ta, tl, drive, da, dl, blink] = v, hand = (q, k) => (k > 25 ? { a: turn(q / 100), l: clamp(k / 100, 0, 1) } : null);
            if (!h.f.pad) h.f.pad = p;                       // back after being away
            h.seq = n; h.at = h.seen = now; p.x = clamp((x || 0) / 100, -1, 1); p.y = clamp((y || 0) / 100, -1, 1); p.fire = !!hold; h.held = p.aim = hand(a || 0, l || 0);
            if ((tap || 0) > h.tap) { h.tap = tap; p.tap = 0.2; h.keep = hand(ta || 0, tl || 0); }
            if ((drive || 0) > h.drive) { h.drive = drive; p.drive = true; h.burst = hand(da || 0, dl || 0); }
            if ((blink || 0) > h.blink) { h.blink = blink; p.blink = true; }
        };
        const leave = (key) => { const h = hands.get(key); if (h) { hands.delete(key); h.f.pad = null; h.f.key = ''; } };
        const before = (now) => {
            clock += last ? Math.min(250, now - last) : 0; last = now;
            hands.forEach(h => {
                const p = h.pad, quiet = h.seen ? now - h.seen : 0;
                if (quiet > 1200) { p.x = p.y = 0; p.fire = false; h.held = null; }
                if (quiet > 6000 && h.f.pad) h.f.pad = null;  // gone for a while: the computer plays until they are back
                p.aim = p.drive && h.burst ? h.burst : p.tap > 0 && h.keep ? h.keep : h.held; if (p.tap <= 0) h.keep = null; if (!p.drive) h.burst = null;
            });
        };
        const hear = (list) => { for (const e of list) if (!e.to && NEWS[e.k] !== undefined && news.length < 90 && !(SMALL.has(e.k) && news.length > 40)) news.push(e); };

        const FIELD = {
            x: (e) => e.x * 100, y: (e) => e.y * 100, x0: (e) => (e.x0 ?? e.from?.x ?? 0) * 100, y0: (e) => (e.y0 ?? e.from?.y ?? 0) * 100, x1: (e) => e.ex * 100, y1: (e) => e.ey * 100, a: (e) => turn(e.a || 0) * 100, r: (e) => e.r * 100, left: (e) => e.left * 10,
            q: (e) => who(e.q), by: (e) => who(e.by), n: (e) => e.n, dmg: (e) => e.dmg, big: (e) => (e.big ? 1 : 0), team: (e) => e.team, skin: (e) => e.skin, place: (e) => e.place, what: (e) => STATES.indexOf(e.what), id: (e) => EVENTS.findIndex(q => q.id === e.id), color: (e) => COLORS.indexOf(e.color) + 1
        };
        const say = (e) => line([put(KINDS.indexOf(e.k) + 1), ...FIELDS[KINDS.indexOf(e.k)].map(k => (k === 'line' ? e.line.map(p => `${put(p[0] * 100)}/${put(p[1] * 100)}`).join('/') : put(FIELD[k](e))))]);

        const pack = (now) => {
            const h = G.hold, ev = G.event, all = G.over, b = G.ball;
            const top = line([put(++seq), put(clock), put(G.intro * 100), put(G.t * 100), put((G.over ? 1 : 0) + (G.t === 0 ? 2 : 0)), put(G.endIn * 100), put(G.result === null ? 0 : G.result + 1), put(G.score[0]), put(G.score[1]), put(G.restart * 100), put(G.zone * 100), put(h ? h.team + 1 : 0), put(h ? h.left * 100 : 0), put(ev ? EVENTS.findIndex(q => q.id === ev.id) + 1 : 0), put(ev ? ev.left * 10 : 0)]);
            const robots = G.robots.map(f => line([put(f.x * 100), put(f.y * 100), put(turn(f.face) * 100), put(f.mx * 10), put(f.my * 10), put(Math.ceil(f.hp)), put(f.max), put(f.drive * 100), put(f.ammo * 10 + Math.min(9, f.load * 10)), put(f.blink * 10),
                put((f.dead ? 1 : 0) + (f.slow > 0 ? 2 : 0) + (f.stun > 0 ? 4 : 0) + (f.shown > 0 ? 8 : 0) + (f.dash ? 16 : 0) + (f.pad ? 32 : 0)), put(f.shield * 10), put(f.dead ? f.back * 10 : 0), put(f.bits), put(f.chips), put(f.place || 0)])).join(';');
            const units = G.units.map(u => line([put(id(u)), put(UNITS.indexOf(u.kind)), put(u.x * 100), put(u.y * 100), put(turn(u.face) * 100), put(Math.ceil(u.hp)), put(u.max), put(u.team), put(who(u.by)), put((u.mx || 0) * 10), put((u.my || 0) * 10), put((u.slow > 0 ? 1 : 0) + (u.stun > 0 ? 2 : 0)), put(u.paint || 0), ...(u.kind === 'boss' ? [put(STATES.indexOf(u.state)), put(u.wait * 100), put(u.open * 10)] : [])])).join(';');
            const shots = G.shots.map(s => line([put(id(s)), put(who(s.by)), put(s.x * 100), put(s.y * 100), put(turn(s.a) * 100), put(Math.max(0, LOOKS.indexOf(s.look))), put(s.v * 10), put(s.left * 10), put((s.range || 8) * 10), put(s.r * 100), put(Math.max(0, COLORS.indexOf(s.color))), put(s.team), put(s.split ? 1 : 0)])).join(';');
            const bombs = G.bombs.map(q => line([put(id(q)), put(who(q.by)), put(q.x0 * 100), put(q.y0 * 100), put(q.x * 100), put(q.y * 100), put(q.t * 100), put(q.len * 100), put(q.r * 100), put(q.team)])).join(';');
            const things = G.bits.map(p => line([put(id(p)), p.one ? '1' : '', put(p.x * 100), put(p.y * 100), put(Math.min(9, p.t) * 10)])).concat(G.chips.map(p => line([put(id(p)), '2', put(p.x * 100), put(p.y * 100), put(Math.min(9, p.t) * 10)]))).join(';');
            const ball = b ? line([put(b.x * 100), put(b.y * 100), put(b.z * 100), put(who(b.carrier)), put(b.vx * 10), put(b.vy * 10)]) : '';
            const marks = G.marks.map(m => line([put(id(m)), m.shape === 'line' ? '1' : '', put(m.x * 100), put(m.y * 100), put((m.a || 0) * 100), put(m.r * 100), put((m.wide || 0) * 100), put(m.t * 100), put(m.len * 100)])).join(';');
            const pads = G.stations.map(s => line([put(id(s)), put(who(s.by)), put(s.x * 100), put(s.y * 100), put(s.team), put(s.left * 10), put(s.r * 100)])).join(';');
            const pops = [...G.pops].map(([k, p]) => line([put(k), put(p.team), put(p.left * 10), put(turn(p.a) * 100)])).join(';');
            // Which map tiles are different now. It is only sent when that changes, and once in a while
            if (seenTiles !== G.changed) { seenTiles = G.changed; sinceTiles = 0; const d = []; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (G.tiles[y][x] !== first[y][x]) d.push(put(y * G.w + x) + ':' + G.tiles[y][x]); tiles = `${put(seenTiles)}.${d.join('.')}`; }
            const map = sinceTiles++ % 14 < 2 ? tiles : '';
            const done = news.map(say).join(';'); news = [];
            const acks = [...hands.values()].filter(q => q.seq).map(q => line([put(G.robots.indexOf(q.f) + 1), put(q.seq), put(now - q.at)])).join(';');
            const totals = all ? G.robots.map(f => line([put(f.kos), put(f.outs), put(f.dealt), put(f.healed), put(f.goals), put(f.squashed || 0)])).join(';') : '';
            return [top, robots, units, shots, bombs, things, ball, marks, pads, pops, map, done, acks, totals].join('|').replace(/\|+$/, '');
        };
        return { press, leave, before, hear, pack, get clock() { return clock; }, has: (key) => hands.has(key) };
    };

    // ==================== A FRIEND'S COPY ====================
    const STEP = 80;            // the host sends one text about every 80 ms
    const copy = (deal, key) => {
        const at = deal.seats.findIndex(s => s.key === key), my = deal.seats[at], solo = deal.mode === 'solo', { w, h } = buildMap(deal.mode, deal.map);
        const flip = !solo && deal.mode !== 'bugs' && my.team === 1;
        // Your own robot is always first, then your team
        const order = [at, ...deal.seats.map((s, i) => i).filter(i => i !== at).sort((a, b) => (deal.seats[a].team === my.team ? 0 : 1) - (deal.seats[b].team === my.team ? 0 : 1))];
        const seats = order.map(i => { const s = deal.seats[i]; return { ...s, team: flip ? 1 - s.team : s.team, spot: flip ? [w - 1 - s.spot[0], h - 1 - s.spot[1]] : s.spot }; });
        const G = R.start({ mode: deal.mode, level: deal.level, map: deal.map, bugLevel: deal.bug, seats }), first = G.tiles.map(r => [...r]);
        const place = []; order.forEach((from, to) => { place[from] = to; });
        const team = (t) => (solo ? place[t] ?? t : flip ? 1 - t : t), X = (v) => (flip ? w - v / 100 : v / 100), Y = (v) => (flip ? h - v / 100 : v / 100), A = (v) => (flip ? turn(v / 100 + Math.PI) : v / 100), V = (v) => (flip ? -v : v) / 10;
        const spot = (k) => (flip ? w * h - 1 - k : k);
        const units = new Map(), me = G.me, robots = order.map((from, to) => G.robots[to]);
        if (G.boss) { G.units = []; units.set('boss', G.boss); }
        const who = (n) => (!n ? null : n < 9 ? G.robots[place[n - 1]] || null : units.get(n - 9) || null);

        // ---------- reading ----------
        const read = (text) => {
            const s = String(text).slice(0, 16000).split('|'), rows = (i) => parts(s[i], ';').map(q => q.split(',').map(get)), t = parts(s[0], ',').map(get), n = (i) => t[i] || 0;
            if (!n(0)) return null;
            return {
                n: n(0), at: n(1), intro: n(2) / 100, t: n(3) / 100, over: !!(n(4) & 1), before: !!(n(4) & 2), endIn: n(5) / 100, result: n(6) - 1, score: flip ? [n(8), n(7)] : [n(7), n(8)], restart: n(9) / 100, zone: n(10) / 100,
                hold: n(11) ? { team: team(n(11) - 1), left: n(12) / 100, of: R.UPLOAD } : null, event: EVENTS[n(13) - 1] ? { ...EVENTS[n(13) - 1], left: n(14) / 10, of: 8 } : null,
                robots: rows(1).slice(0, 8).map(v => ({ x: X(v[0]), y: Y(v[1]), face: A(v[2] || 0), mx: V(v[3] || 0), my: V(v[4] || 0), hp: v[5] || 0, max: v[6] || 1, drive: (v[7] || 0) / 100, ammo: Math.floor((v[8] || 0) / 10), load: (v[8] || 0) % 10 / 10, blink: (v[9] || 0) / 10, is: v[10] || 0, shield: (v[11] || 0) / 10, back: (v[12] || 0) / 10, bits: v[13] || 0, chips: v[14] || 0, place: v[15] || 0 })),
                units: rows(2).slice(0, 40).map(v => ({ n: v[0], kind: UNITS[v[1] || 0], x: X(v[2]), y: Y(v[3]), face: A(v[4] || 0), hp: v[5] || 0, max: v[6] || 1, team: team(v[7] || 0), by: v[8] || 0, mx: V(v[9] || 0), my: V(v[10] || 0), is: v[11] || 0, paint: v[12] || 0, state: STATES[v[13] || 0], wait: (v[14] || 0) / 100, open: (v[15] || 0) / 10 })),
                shots: rows(3).slice(0, 160).map(v => ({ n: v[0], by: v[1] || 0, x: X(v[2]), y: Y(v[3]), a: A(v[4] || 0), look: LOOKS[v[5] || 0], v: (v[6] || 0) / 10, left: (v[7] || 0) / 10, range: (v[8] || 1) / 10, r: (v[9] || 0) / 100, color: COLORS[v[10] || 0] || '#ffffff', team: team(v[11] || 0), split: !!v[12] })),
                bombs: rows(4).slice(0, 40).map(v => ({ n: v[0], by: v[1] || 0, x0: X(v[2]), y0: Y(v[3]), x: X(v[4]), y: Y(v[5]), t: (v[6] || 0) / 100, len: (v[7] || 1) / 100, r: (v[8] || 0) / 100, team: team(v[9] || 0) })),
                things: rows(5).slice(0, 80).map(v => ({ n: v[0], kind: v[1] || 0, x: X(v[2]), y: Y(v[3]), t: (v[4] || 0) / 10 })),
                ball: s[6] ? ((v) => ({ x: X(v[0]), y: Y(v[1]), z: (v[2] || 0) / 100, by: v[3] || 0, vx: V(v[4] || 0), vy: V(v[5] || 0) }))(s[6].split(',').map(get)) : null,
                marks: rows(7).slice(0, 12).map(v => ({ n: v[0], shape: v[1] ? 'line' : 'circle', x: X(v[2]), y: Y(v[3]), a: A(v[4] || 0), r: (v[5] || 0) / 100, wide: (v[6] || 0) / 100, t: (v[7] || 0) / 100, len: (v[8] || 1) / 100 })),
                stations: rows(8).slice(0, 12).map(v => ({ n: v[0], by: v[1] || 0, x: X(v[2]), y: Y(v[3]), team: team(v[4] || 0), left: (v[5] || 0) / 10, r: (v[6] || 0) / 100 })),
                pops: rows(9).slice(0, 60).map(v => ({ k: spot(v[0] || 0), team: team(v[1] || 0), left: (v[2] || 0) / 10, a: A(v[3] || 0) })),
                map: s[10] || '', news: parts(s[11], ';').slice(0, 90).map(q => q.split(',')), acks: rows(12), totals: rows(13)
            };
        };
        const FIELD = { x: X, y: Y, x0: X, y0: Y, x1: X, y1: Y, a: A, r: (v) => v / 100, left: (v) => v / 10, q: who, by: who, team: (v) => team(v), what: (v) => STATES[v], id: (v) => (EVENTS[v] || EVENTS[0]).id, color: (v) => COLORS[v - 1] || '#ffffff', big: (v) => !!v };
        const open = (q) => {
            const i = get(q[0]) - 1, k = KINDS[i], e = { k };
            if (!k) return null;
            FIELDS[i].forEach((f, j) => { const v = q[j + 1]; e[f] = f === 'line' ? (v || '').split('/').map(get).reduce((o, n, m, all) => (m % 2 ? o : [...o, [X(n), Y(all[m + 1] || 0)]]), []) : (FIELD[f] || ((n) => n))(get(v)); });
            if (k === 'beam') { e.ex = e.x1; e.ey = e.y1; } if (k === 'ambush') e.from = { x: e.x0, y: e.y0 };
            if (k === 'finish') e.place = solo ? me.place || 1 : flip && deal.mode !== 'bugs' ? [0, 2, 1][e.place] || 0 : e.place;
            if (['shot', 'puff', 'zap', 'boom', 'drive', 'ko', 'gone', 'hit'].includes(k) && !(k === 'ko' || k === 'gone' || k === 'hit' ? e.q : e.by || k === 'boom')) return null;       // about somebody who isn't here any more
            return e;
        };

        // ---------- time: the copy runs a little behind, so there is always a next text to move towards ----------
        let texts = [], lastN = 0, ahead = null, lates = [], jitter = 25, clock = null, heard = 0, mapSeen = '', lag = 0;
        const behind = () => clamp(STEP + jitter + 20, 100, 300);
        const take = (text, now) => {
            const p = read(text);
            if (!p || p.n <= lastN) return;
            lastN = p.n; heard = now; p.events = p.news.map(open).filter(Boolean); p.news = null;
            const gap = p.at - now;
            ahead = ahead === null ? gap : Math.max(gap, ahead - 0.4);          // the quickest delivery lately
            lates.push(ahead - gap); if (lates.length > 40) lates.shift();
            jitter = [...lates].sort((a, b) => a - b)[Math.floor(lates.length * 0.9)];         // a rare slow one doesn't count: robots just carry on for a moment
            texts.push(p); if (texts.length > 40) texts.shift();
            const ack = p.acks.find(q => place[q[0] - 1] === 0); if (ack) correct(p, ack, now);
            // What is about you is shown at once
            p.events = p.events.filter(e => { if (e.by === me || e.q === me) { tell(e); return false; } return true; });
        };

        // ---------- news ----------
        const SHOWN = { shot: 0, blink: 0 };        // already shown when you pressed the button
        const tell = (e) => {
            if (e.by === me && SHOWN[e.k] > 0) { SHOWN[e.k]--; return; }
            G.news.push(e); if (e.k !== 'finish' || !solo || me.place) R.words(e);
            if (e.by && ['shot', 'puff', 'drive', 'kick'].includes(e.k)) e.by.fired = 0;
            if (e.k === 'hit') { e.q.flash = 0.12; e.q.struck = 0; }
            if (e.k === 'sentryShot' && e.q) e.q.fired = 0;
            if (['bossWarn', 'stomp', 'spit'].includes(e.k) && G.boss) G.boss.fired = 0;
            if (e.k === 'crate') { const c = G.crates.get(Math.floor(e.y) * w + Math.floor(e.x)); if (c) c.flash = 0.15; }
            if (e.k === 'popHit') { const c = G.pops.get(Math.floor(e.y) * w + Math.floor(e.x)); if (c) c.flash = 0.12; }
            if (e.k === 'out' && e.q) e.q.place = e.place;
        };

        // ---------- your own robot moves straight away, and is put right when the host's answer comes ----------
        const mine = { x: me.x, y: me.y, ox: 0, oy: 0, past: [], sent: new Map(), wait: 0 };
        const correct = (p, [, seq, age], now) => {
            const f = p.robots[at], sent = mine.sent.get(seq);
            if (!f) return;
            if (sent) { lag += (now - sent - (age || 0) - lag) * 0.1; for (const k of mine.sent.keys()) if (k < seq) mine.sent.delete(k); }
            const free = !(f.is & 21), then = sent ? sent + (age || 0) : now, was = free && mine.past.find(q => q.t >= then) || mine;
            const ex = f.x - was.x, ey = f.y - was.y, far = Math.hypot(ex, ey);
            if (far < 0.05) return;
            mine.x += ex; mine.y += ey; mine.past.forEach(q => { q.x += ex; q.y += ey; });
            if (far < 2.2) { mine.ox -= ex; mine.oy -= ey; } else mine.ox = mine.oy = 0;        // further than that it jumped
        };
        const play = (dt, now) => {
            const q = G.input, l = Math.hypot(q.x, q.y), can = !me.dead && !G.over && G.intro <= 0 && !(me.stun > 0) && !me.dash;
            me.vx = can && l > 0.1 ? q.x / l : 0; me.vy = can && l > 0.1 ? q.y / l : 0; mine.wait = Math.max(0, mine.wait - dt);
            if (can) {
                me.x = mine.x; me.y = mine.y;
                if (q.blink && R.blink(me, l > 0.1 ? Math.atan2(q.y, q.x) : me.face)) SHOWN.blink = 1;
                R.move(me, dt); mine.x = me.x; mine.y = me.y;
                if (q.aim && q.aim.l > 0.25) me.face = q.aim.a; else if (l > 0.1 && !(me.shown > 0.4)) me.face = Math.atan2(q.y, q.x);
                // The flash and the sound of your shot don't wait for the host either
                const carries = G.ball && G.ball.carrier === me;
                if (q.tap > 0 && !q.told && mine.wait <= 0 && !carries) {
                    q.told = true;
                    if (me.ammo >= 1) { const a = R.aimNow(); mine.wait = 0.5; me.ammo--; me.shown = 0.9; me.face = a.a; me.fired = 0; SHOWN.shot = 1; G.news.push({ k: 'shot', x: me.x, y: me.y, a: a.a, by: me }); } else G.news.push({ k: 'empty', to: me });
                }
                if (q.tap <= 0) q.told = false;
                if (q.drive && me.drive < 1) G.news.push({ k: 'notReady', to: me });
            }
            q.tap = Math.max(0, q.tap - dt);
            const k = Math.exp(-dt * 14); mine.ox *= k; mine.oy *= k; me.x = mine.x + mine.ox; me.y = mine.y + mine.oy;
            mine.past.push({ t: now, x: mine.x, y: mine.y }); if (mine.past.length > 90) mine.past.shift();
        };

        // ---------- what your player presses ----------
        const count = { n: 0, tap: 0, drive: 0, blink: 0, ta: 0, tl: 0, da: 0, dl: 0 }, visit = put(1 + Math.random() * 1e6); let lastSaid = '', saidAt = 0;
        const press = () => {           // called each frame, before the pad is cleared
            const q = G.input, live = !G.over && G.intro <= 0;
            if (q.tap >= 0.2 && live) { count.tap++; count.ta = q.aim ? q.aim.a : 0; count.tl = q.aim ? q.aim.l : 0; }
            if (q.drive && live) { count.drive++; count.da = q.aim ? q.aim.a : 0; count.dl = q.aim ? q.aim.l : 0; }
            if (q.blink && live) count.blink++;
        };
        const back = (a) => turn(flip ? a + Math.PI : a) * 100;
        // The text for the host, or '' when there is nothing new to say
        const pressed = (now) => {
            const q = G.input, s = flip ? -1 : 1, held = q.aim && !(q.tap > 0), v = [q.x * 100 * s, q.y * 100 * s, q.fire ? 1 : 0, held ? back(q.aim.a) : 0, held ? q.aim.l * 100 : 0, count.tap, count.tl ? back(count.ta) : 0, count.tl * 100, count.drive, count.dl ? back(count.da) : 0, count.dl * 100, count.blink].map(put).join(',');
            if (v === lastSaid && now - saidAt < 400) return '';
            lastSaid = v; saidAt = now; mine.sent.set(++count.n, now); if (mine.sent.size > 80) mine.sent.delete(mine.sent.keys().next().value);
            return `${visit}.${put(count.n)},${v}`.replace(/,+$/, '');
        };

        // ---------- each frame ----------
        const mix = (a, b, k) => a + (b - a) * k, mixA = (a, b, k) => a + turn(b - a) * k;
        const match = (list, from, make, set) => {      // keep the same objects, so the picture stays smooth
            const old = new Map(list.map(o => [o.n, o])); return from.map(q => { const o = old.get(q.n) || make(q); set(o, q); return o; });
        };
        const seeMap = (s) => {
            if (!s || s === mapSeen) return;
            mapSeen = s; const now = new Map(s.split('.').slice(1).filter(Boolean).map(q => { const [k, t] = q.split(':'); return [spot(get(k)), Number(t)]; })); let any = false;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, t = now.has(k) ? now.get(k) : first[y][x]; if (t >= 0 && t <= TILE.POP && G.tiles[y][x] !== t) { G.tiles[y][x] = t; any = true; if (t !== TILE.CRATE) G.crates.delete(k); if (t !== TILE.POP) G.pops.delete(k); } }
            if (any) G.changed++;
        };
        const step = (dt, now) => {
            G.floats = G.floats.filter(q => (q.t += dt) < 0.95); G.feed = G.feed.filter(q => (q.t += dt) < 5); if (G.banner && (G.banner.t += dt) > 2.2) G.banner = null;
            if (!texts.length) { press(); G.input.drive = G.input.blink = false; return; }
            // Move the clock on, a little faster or slower to stay the right distance behind
            const want = now + ahead - behind();
            if (clock === null || Math.abs(want - clock) > 700) clock = want; else clock += dt * 1000 * clamp(1 + (want - clock) / 400, 0.8, 1.25);
            while (texts.length > 2 && texts[1].at <= clock) show(texts.shift());
            const a = texts[0], b = texts[1] || a; if (a.at <= clock && !a.done) show(a, true);
            const k = b === a ? 1 : clamp((clock - a.at) / Math.max(1, b.at - a.at), 0, 1), over = clamp((clock - b.at) / 1000, 0, 0.12), near = k < 0.5 ? a : b;

            Object.assign(G, { t: near.before ? 0 : mix(a.t, b.t, k), intro: Math.max(0, a.intro - Math.max(0, clock - a.at) / 1000), score: near.score, restart: near.restart, zone: mix(a.zone, b.zone, k), hold: near.hold, event: near.event, endIn: Math.max(0, a.endIn - Math.max(0, clock - a.at) / 1000) });
            if (a.over && !G.over) { G.over = true; G.result = solo ? me.place || 1 : a.result === 0 || a.result < 0 ? 0 : flip && deal.mode !== 'bugs' ? 3 - a.result : a.result; }
            for (let i = 0; i < b.robots.length && i < deal.seats.length; i++) {
                const f = G.robots[place[i]], p = a.robots[i] || b.robots[i], q = b.robots[i], jump = Math.hypot(q.x - p.x, q.y - p.y) > 2.2, n = k < 0.5 ? p : q;
                Object.assign(f, { hp: n.hp, max: n.max, drive: n.drive, dead: !!(n.is & 1), slow: n.is & 2 ? 0.3 : 0, stun: n.is & 4 ? 0.3 : 0, dash: n.is & 16 ? {} : null, shield: n.shield, back: n.back, bits: n.bits, chips: n.chips, human: !!(n.is & 32) }); if (n.place) f.place = n.place;
                f.flash = Math.max(0, f.flash - dt); f.fired += dt; f.struck += dt; f.shown = n.is & 8 ? 0.3 : Math.max(0, f.shown - dt);
                if (f === me) { const l = texts[texts.length - 1].robots[i]; if (mine.wait <= 0) f.ammo = l.ammo; f.load = l.load; f.blink = SHOWN.blink ? f.blink : l.blink; if (!(SHOWN.blink > 0)) f.blink = l.blink; continue; }
                f.ammo = n.ammo; f.load = n.load; f.x = jump ? n.x : mix(p.x, q.x, k) + q.mx * f.def.speed * over; f.y = jump ? n.y : mix(p.y, q.y, k) + q.my * f.def.speed * over; f.mx = mix(p.mx, q.mx, k); f.my = mix(p.my, q.my, k); f.face = mixA(p.face, q.face, k);
            }
            // turrets, copies and bugs
            const seen = new Set();
            for (const q of near.units) {
                const id = q.kind === 'boss' ? 'boss' : q.n, p = a.units.find(u => u.n === q.n) || q, r = b.units.find(u => u.n === q.n) || q;
                let u = units.get(id);
                if (!u) { u = { kind: q.kind, n: q.n, name: q.kind === 'sentry' ? 'Sentry' : q.kind === 'clone' ? 'Copy' : 'a small bug', id: q.kind === 'clone' ? 'fork' : undefined, r: { sentry: 0.42, clone: R.R, bug: 0.3 }[q.kind], fired: 9, struck: 9, flash: 0, kx: 0, ky: 0 }; units.set(id, u); }
                if (q.kind === 'boss') units.set(q.n, u);
                Object.assign(u, { team: q.team, by: who(q.by), paint: q.paint, hp: q.hp, max: q.max, slow: q.is & 1 ? 0.3 : 0, stun: q.is & 2 ? 0.3 : 0, state: q.state, wait: q.wait, open: q.open, dead: false, x: mix(p.x, r.x, k), y: mix(p.y, r.y, k), mx: q.mx, my: q.my, face: mixA(p.face, r.face, k), gone: 0 });
                u.flash = Math.max(0, u.flash - dt); u.fired += dt; u.struck += dt; seen.add(u);
            }
            units.forEach((u, n) => { if (!seen.has(u)) { u.dead = true; if (u !== G.boss && (u.gone = (u.gone || 0) + dt) > 2) units.delete(n); } });
            G.units = [...seen];
            // shots and bombs fly on by themselves between two texts
            const since = Math.max(0, clock - near.at) / 1000;
            G.shots = match(G.shots, near.shots, (q) => ({ ...q, by: who(q.by) || G.robots[0], t: 0, met: null }), (o, q) => { const d = q.v * clamp((clock - near.at) / 1000, -0.1, 0.12); Object.assign(o, { x: q.x + Math.cos(q.a) * d, y: q.y + Math.sin(q.a) * d, a: q.a, left: q.left - d, r: q.r, team: q.team, split: q.split }); });
            G.bombs = match(G.bombs, near.bombs, (q) => ({ ...q, by: who(q.by) || G.robots[0] }), (o, q) => { o.t = clamp(q.t + since, 0, q.len); });
            const things = match([...G.bits, ...G.chips], near.things, (q) => ({ ...q, one: q.kind === 1 }), (o, q) => { const p = a.things.find(v => v.n === q.n) || q, r = b.things.find(v => v.n === q.n) || q; o.x = mix(p.x, r.x, k); o.y = mix(p.y, r.y, k); o.t = Math.max(o.t + dt, q.t); });
            G.bits = things.filter(p => p.kind < 2); G.chips = things.filter(p => p.kind === 2);
            G.marks = match(G.marks, near.marks, (q) => ({ ...q }), (o, q) => { o.t = clamp(q.t + since, 0, q.len); o.a = q.a; }); G.stations = match(G.stations, near.stations, (q) => ({ ...q, by: who(q.by) }), (o, q) => { o.left = q.left; });
            for (const q of near.pops) { const was = G.pops.get(q.k); if (was) { was.left = q.left; was.t += dt; was.flash = Math.max(0, was.flash - dt); } else if ((G.tiles[Math.floor(q.k / w)] || [])[q.k % w] === TILE.POP) G.pops.set(q.k, { team: q.team, left: q.left, a: q.a, t: 0, flash: 0, hp: 60 }); }
            G.crates.forEach(c => { c.flash = Math.max(0, c.flash - dt); });
            if (G.ball && b.ball) { const p = a.ball || b.ball, q = b.ball, c = who(near.ball ? near.ball.by : 0); Object.assign(G.ball, { x: mix(p.x, q.x, k), y: mix(p.y, q.y, k), z: mix(p.z, q.z, k), vx: q.vx, vy: q.vy, carrier: c }); if (c === me) { G.ball.x = me.x + Math.cos(me.face) * 0.5; G.ball.y = me.y + Math.sin(me.face) * 0.5; } }
            press(); play(dt, now); G.input.drive = G.input.blink = false;
        };
        // A text's moment has come: its news happens now
        const show = (p) => {
            if (p.done) return;
            p.done = true; seeMap(p.map); p.events.forEach(tell);
            if (p.totals.length) p.totals.forEach((v, i) => { const f = G.robots[place[i]]; if (f) Object.assign(f, { kos: v[0] || 0, outs: v[1] || 0, dealt: v[2] || 0, healed: v[3] || 0, goals: v[4] || 0, squashed: v[5] || 0 }); });
        };
        return { G, take, step, pressed, get quiet() { return heard; }, get lag() { return lag; }, get delay() { return behind(); }, started: () => !!lastN, robots };
    };

    return { host, copy, STEP, NEWS };
})();
if (typeof module !== 'undefined') module.exports = ArenaShare;     // so it can be tested without a browser
