/**
 * ArenaRoad.js - everything you work towards in Byte Arena: leagues, the reward
 * road, quests, and rivals that follow how good you are. Only rules, no pictures.
 *
 *   ArenaRoad.league(volts)          // { name, step, next, … }
 *   ArenaRoad.ROAD                   // what you get, and at how many volts
 *   ArenaRoad.quests(save)           // fills up to three quests
 *   ArenaRoad.finish(save, match)    // after a match: adds it all up and says what's new
 *
 * There is no luck in any of it, nothing to buy, and nothing that punishes a break:
 * quests have no deadline, and a league or a reward you have reached stays yours.
 */
const ArenaRoad = (() => {
    'use strict';
    const { ROBOTS, IDS, MODES, LEVELS } = typeof ArenaData !== 'undefined' ? ArenaData : require('./ArenaData.js');
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.floor(Math.random() * a.length)];

    // ---------- leagues: the units of data, from small to big ----------
    const LEAGUES = [
        { name: 'Bit', at: 0, color: '#a9b4d6', fact: 'A bit is one 0 or 1, the smallest unit of data' }, { name: 'Nibble', at: 40, color: '#7fe0a8', fact: 'A nibble is 4 bits, half a byte' }, { name: 'Byte', at: 100, color: '#6fdcff', fact: 'A byte is 8 bits, enough for one letter' },
        { name: 'Kibibyte', at: 180, color: '#93a0ff', fact: 'A kibibyte is 1,024 bytes' }, { name: 'Mebibyte', at: 290, color: '#c78fff', fact: 'A mebibyte is 1,024 kibibytes' }, { name: 'Gibibyte', at: 430, color: '#ff93cf', fact: 'A gibibyte is 1,024 mebibytes' }, { name: 'Tebibyte', at: 600, color: '#ffd23f', fact: 'A tebibyte is 1,024 gibibytes' }
    ];
    const league = (volts) => {
        const v = Math.max(0, volts || 0); let i = LEAGUES.length - 1; while (LEAGUES[i].at > v) i--;
        const L = LEAGUES[i], end = LEAGUES[i + 1] ? LEAGUES[i + 1].at : L.at + 450, edge = [0, 1, 2, 3].map(q => Math.round(L.at + (end - L.at) * q / 3)), step = v >= edge[2] ? 3 : v >= edge[1] ? 2 : 1, from = edge[step - 1], to = edge[step], last = i === LEAGUES.length - 1 && step === 3;
        return { i, name: L.name, color: L.color, fact: L.fact, step, label: `${L.name} ${['I', 'II', 'III'][step - 1]}`, floor: L.at, from, to, next: last ? 0 : to, k: last ? 1 : clamp((v - from) / (to - from), 0, 1), rank: i * 3 + step };
    };

    // ---------- the reward road ----------
    const FACES = { cool: 'Sunglasses', love: 'In love', sleepy: 'Sleepy', party: 'Party', dizzy: 'Dizzy', king: 'Crown' };           // on top of the six everybody has
    const TRAILS = { bits: 'Ones and zeros', sparks: 'Sparks', rainbow: 'Ribbon cable', bubbles: 'Bubbles', pixels: 'Pixels', gold: 'Gold dust' };
    const BURSTS = { confetti: 'Confetti', windows: 'Error messages', lightning: 'Lightning', deleted: 'Deleted', fireworks: 'Fireworks', hole: 'Black hole' };
    const ROAD = [
        ...IDS.filter(id => ROBOTS[id].unlock).map(id => ({ at: ROBOTS[id].unlock, kind: 'bot', id })),
        ...[[10, 'face', 'cool'], [34, 'trail', 'bits'], [70, 'burst', 'confetti'], [115, 'face', 'love'], [165, 'trail', 'sparks'], [230, 'burst', 'windows'], [250, 'face', 'sleepy'], [300, 'trail', 'rainbow'], [325, 'burst', 'lightning'], [380, 'face', 'party'], [415, 'trail', 'bubbles'], [485, 'burst', 'deleted'], [530, 'face', 'dizzy'], [580, 'trail', 'pixels'], [640, 'burst', 'fireworks'], [720, 'face', 'king'], [820, 'burst', 'hole'], [950, 'trail', 'gold']].map(([at, kind, id]) => ({ at, kind, id }))
    ].sort((a, b) => a.at - b.at);
    const NAMES = { face: FACES, trail: TRAILS, burst: BURSTS }, WHAT = { bot: 'Robot', face: 'Face', trail: 'Trail', burst: 'Knockout effect' };
    const nameOf = (r) => (r.kind === 'bot' ? ROBOTS[r.id].name : NAMES[r.kind][r.id]);
    const best = (s) => Math.max(s.top || 0, s.trophies || 0), has = (s, kind, id) => { const r = ROAD.find(q => q.kind === kind && q.id === id); return !r || best(s) >= r.at; };
    const nextStep = (s) => ROAD.find(r => r.at > best(s)) || null;
    // Numbers instead of names, for sending to friends: 0 is nothing
    const TRAIL_IDS = Object.keys(TRAILS), BURST_IDS = Object.keys(BURSTS), wear = (s) => { const w = s.wear || {}; return { trail: TRAILS[w.trail] && has(s, 'trail', w.trail) ? w.trail : '', burst: BURSTS[w.burst] && has(s, 'burst', w.burst) ? w.burst : '' }; };

    // ---------- quests ----------
    // n: how many (the harder ones come later), v: volts, of(match, quest): what this match adds
    const team = Object.keys(MODES).filter(m => MODES[m].kind === 'teams' || MODES[m].kind === 'free');
    const QUESTS = {
        kos: { n: [8, 12, 16], v: [6, 8, 10], text: (q) => `Knock out ${q.n} rivals`, of: (m) => m.kos },
        wins: { n: [2, 3], v: [8, 11], text: (q) => `Win ${q.n} matches`, of: (m) => (m.won ? 1 : 0) },
        mode: { n: [1], v: [8], more: () => ({ mode: pick(team) }), text: (q) => `Win a match of ${MODES[q.mode].name}`, of: (m, q) => (m.won && m.mode === q.mode ? 1 : 0) },
        bot: { n: [2], v: [7], more: (s) => ({ bot: pick(IDS.filter(id => best(s) >= ROBOTS[id].unlock)) }), text: (q) => `Play ${q.n} matches with ${ROBOTS[q.bot].name}`, of: (m, q) => (m.bot === q.bot ? 1 : 0) },
        drive: { n: [4, 6], v: [6, 8], text: (q) => `Use Overdrive ${q.n} times`, of: (m) => m.drives },
        gadget: { n: [10, 15], v: [5, 7], text: (q) => `Use your gadget ${q.n} times`, of: (m) => m.gadgets },
        damage: { n: [700, 1100], v: [7, 9], text: (q) => `Do ${q.n} damage to rivals`, of: (m) => (m.mode === 'storm' || m.mode === 'bugs' ? 0 : Math.round(m.dealt)) },
        doubles: { n: [1, 2], v: [7, 10], text: (q) => (q.n === 1 ? 'Get a double knockout' : `Get ${q.n} double knockouts`), of: (m) => m.doubles },
        fire: { n: [1, 2], v: [7, 10], text: (q) => (q.n === 1 ? 'Catch fire: 3 knockouts without going out' : `Catch fire ${q.n} times`), of: (m) => m.fires },
        cells: { n: [2, 3], v: [6, 8], text: (q) => `Pick up ${q.n} power cells`, of: (m) => m.cells },
        squash: { n: [60, 110], v: [6, 9], text: (q) => `Squash ${q.n} pieces of malware`, of: (m) => m.squashed },
        wave: { n: [6, 8, 11], v: [7, 9, 12], top: true, text: (q) => `Reach wave ${q.n} in Outbreak`, of: (m) => m.wave },
        combo: { n: [20, 35], v: [6, 9], top: true, text: (q) => `Squash ${q.n} in a row in Outbreak`, of: (m) => m.combo },
        games: { n: [3], v: [8], set: true, text: (q) => `Play ${q.n} different games`, of: (m) => m.mode },
        goals: { n: [2, 4], v: [7, 10], text: (q) => `Score ${q.n} goals in Core Ball`, of: (m) => m.goals },
        bits: { n: [12, 18], v: [6, 8], text: (q) => `Collect ${q.n} bits in Data Grab`, of: (m) => m.bits }
    };
    const FIRST = ['kos', 'gadget', 'squash'];                  // what a new player starts with
    const good = (q) => q && QUESTS[q.id] && q.n > 0 && (q.id !== 'bot' || ROBOTS[q.bot]) && (q.id !== 'mode' || MODES[q.mode]);
    const newQuest = (s, not = []) => {
        const done = s.questsDone || 0, now = (s.quests || []).map(q => q.id).concat(not), id = done + (s.quests || []).length < 3 && FIRST.find(k => !now.includes(k)) || pick(Object.keys(QUESTS).filter(k => !now.includes(k))), Q = QUESTS[id];
        const hard = Math.min(Q.n.length - 1, Math.floor(Math.random() * (1 + Math.min(Q.n.length - 1, done / 5)))); return { id, n: Q.n[hard], v: Q.v[hard], have: Q.set ? [] : 0, ...(Q.more ? Q.more(s) : {}) };
    };
    const quests = (s) => { s.quests = (Array.isArray(s.quests) ? s.quests : []).filter(good).slice(0, 3); while (s.quests.length < 3) s.quests.push(newQuest(s)); if (s.swaps === undefined) s.swaps = 1; return s.quests; };
    const amount = (q) => (Array.isArray(q.have) ? q.have.length : Number(q.have) || 0), questText = (q) => QUESTS[q.id].text(q);
    const swap = (s, i) => { quests(s); if (!(s.swaps > 0) || !s.quests[i]) return false; const old = s.quests[i].id; s.quests.splice(i, 1, newQuest(s, [old])); s.swaps--; return true; };

    // ---------- rivals that follow you ----------
    const mixUp = (a, b, k) => Object.fromEntries(['think', 'error', 'react', 'dmg', 'smart'].map(q => [q, a[q] + (b[q] - a[q]) * k]));
    const START = 36, autoLevel = (skill = START) => { const k = clamp(skill, 0, 100); return { label: 'Auto', ...(k < 45 ? mixUp(LEVELS.easy, LEVELS.normal, k / 45) : k < 88 ? mixUp(LEVELS.normal, LEVELS.hard, (k - 45) / 43) : mixUp(LEVELS.hard, { think: 0.13, error: 0.06, react: 0.16, dmg: 1.12, smart: 1 }, (k - 88) / 12)) }; };
    const learn = (s, m) => { const k = MODES[m.mode].kind, now = s.skill ?? START; if (k === 'storm' || k === 'coop') return now; const d = k === 'free' ? (m.mode === 'duos' ? 2.4 - m.place : (4.2 - m.place) * 0.7) * 3 : m.won ? 5 : m.draw ? 0 : -6; return clamp(now + d, 4, 100); };
    // Harder rivals are worth more
    const winVolts = (level, skill) => (level === 'easy' ? 6 : level === 'hard' ? 12 : level === 'auto' ? 7 + Math.round(clamp(skill ?? START, 0, 100) / 20) : 8);

    // ---------- after a match ----------
    // m: { mode, bot, level, won, draw, place, friendly, base, kos, dealt, drives, gadgets, doubles, fires, cells, goals, bits, squashed, wave, combo, score }
    const finish = (s, m) => {
        const from = s.trophies || 0, was = best(s), old = league(from), parts = [], kind = MODES[m.mode].kind, add = (text, v) => { if (v) parts.push({ text, v }); };
        let v = kind === 'storm' ? clamp(Math.floor((m.wave - 1) * 0.9), 0, 15) : m.friendly ? (m.won ? 5 : 2) : kind === 'teams' && m.won ? winVolts(m.level, s.skill) : m.base; if (kind === 'free' && v > 0 && !m.friendly) v = Math.round(v * (winVolts(m.level, s.skill) / 8));
        if (v < 0) v = -Math.min(-v, old.i, 3);                    // losing costs nothing in the first league, and little in the next ones
        add(kind === 'storm' ? `Wave ${m.wave}` : m.won ? 'Win' : kind === 'free' ? `Place ${m.place}` : m.draw ? 'Draw' : v < 0 ? 'Defeat' : 'Match', v);
        if (kind !== 'storm' && kind !== 'coop') { s.streak = m.won ? (s.streak || 0) + 1 : m.draw ? s.streak || 0 : 0; s.bestStreak = Math.max(s.bestStreak || 0, s.streak); if (m.won && s.streak > 1) add(`${s.streak} wins in a row`, Math.min(5, s.streak - 1)); }
        const report = { from, parts, quests: [], records: [], league: old };
        // quests
        quests(s).forEach(q => {
            const Q = QUESTS[q.id], before = amount(q), more = Q.of(m, q) || 0;
            if (Q.set) { if (!q.have.includes(more)) q.have.push(more); } else q.have = Q.top ? Math.max(q.have, more) : q.have + more;
            const after = Math.min(q.n, amount(q)), done = after >= q.n; if (after !== before || done) report.quests.push({ text: questText(q), n: q.n, before, after, done, v: q.v }); if (done) { add('Quest', q.v); q.over = true; s.questsDone = (s.questsDone || 0) + 1; }
        });
        s.quests = s.quests.filter(q => !q.over); quests(s); s.swaps = 1;
        const total = parts.reduce((n, p) => n + p.v, 0); s.trophies = Math.max(total < 0 ? Math.min(from, old.floor) : 0, from + total); s.top = Math.max(s.top || 0, s.trophies); s.skill = learn(s, m);
        // records
        const R = s.records = { ...s.records }, beat = (k, n, text) => { if (n > (R[k] || 0)) { if (R[k]) report.records.push({ text, n, was: R[k] }); R[k] = n; } };
        if (kind === 'storm') { beat('wave', m.wave, 'Highest wave'); beat('score', m.score, 'Best score'); beat('combo', m.combo, 'Longest combo'); s.waves = { ...s.waves, [m.bot]: Math.max((s.waves || {})[m.bot] || 0, m.wave) }; } else { beat('kos', m.kos, 'Most knockouts in a match'); beat('dealt', Math.round(m.dealt), 'Most damage in a match'); if (m.won) beat('streak', s.streak, 'Most wins in a row'); }
        const now = league(s.trophies); Object.assign(report, { to: s.trophies, change: s.trophies - from, now, up: now.i > old.i && now.at !== 0 && now.floor > (s.topLeague ?? -1) ? now : null, steps: ROAD.filter(r => r.at > was && r.at <= best(s)), next: nextStep(s), best: best(s) }); if (now.i > old.i) s.topLeague = Math.max(s.topLeague || 0, now.floor);
        return report;
    };

    return { LEAGUES, league, ROAD, FACES, TRAILS, BURSTS, TRAIL_IDS, BURST_IDS, WHAT, nameOf, best, has, nextStep, wear, QUESTS, quests, questText, amount, swap, autoLevel, winVolts, START, finish };
})();
if (typeof module !== 'undefined') module.exports = ArenaRoad;      // so it can be tested without a browser
