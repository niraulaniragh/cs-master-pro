/**
 * LiveGame.js - games a teacher hosts, played by the class on their own devices
 *
 * The teacher picks a game and gets a game code. Students type it (or press Join
 * on their home page), wait together, and start when the teacher presses Start.
 * There is one document per game, which everyone's browser reads every few seconds:
 *
 *   classrooms/{class code}/games/{game code}
 *     gameType, status (waiting | playing | finished), ending, round, settings,
 *     hostUid, hostName, classroomCode, classroomName, createdAt, startedAt, endedAt,
 *     players: { uid: { username, round, position, score, correct, wrong, missed, ms, done, final } }
 *
 * A student only ever changes their own entry in `players` (firestore.rules checks
 * that), and at most every few seconds; the teacher's browser changes the rest.
 *
 * Car Race and Vault Breaker draw inside this window (CarRace.js, CryptoHack.js).
 * The other games are the normal solo games: everyone plays their own copy, as
 * often as they like until the teacher ends the game, and the best score counts.
 */
const LiveGame = (() => {
    'use strict';

    // How often each screen looks for news. Slower means fewer database reads.
    const PACE = { hostLobby: 2500, hostPlay: 3000, lobby: 4000, play: 6000, after: 8000, ending: 1500 };
    // A student saves at most this often while playing, and less often in a big class:
    // everyone writes to the same document, which only takes a few changes a second
    const sendGap = () => Math.max(4000, (game ? game.players.length : 0) * 300);
    const LAST_SCORES_MS = 9000;       // how long the teacher's screen waits for the last scores
    const HOUR = 60 * 60 * 1000;
    const SHOWN_MS = 3 * HOUR;         // students aren't shown games older than this
    const KEPT_MS = 24 * HOUR;         // and the teacher's dashboard clears away older ones than this
    const MAX_XP = 300;

    const TYPES = {
        race: {
            name: 'Car Race', icon: 'fa-flag-checkered', hint: 'First to the finish wins', quiz: true, run: 'car-race',
            how: ['Every right answer moves your car forward.', 'A wrong answer stops you for 3 seconds.', 'Three right in a row earns a power-up.']
        },
        crypto: {
            name: 'Vault Breaker', icon: 'fa-vault', hint: 'Crack vaults for coins', quiz: true, run: 'vault-breaker', word: 'coins',
            how: ['Every right answer cracks a vault full of coins.', 'Watch out for traps: a shield keeps your coins safe.', 'Most coins at the end wins.']
        },
        speedrun: {
            name: 'Speed Run', icon: 'fa-bolt', hint: '60 seconds against the clock', word: 'points', run: 'speed-run', win: 'speed-run-modal',
            how: ['You have 60 seconds. Answer fast and build a combo.', 'Play as often as you like: your best score counts.'],
            mod: () => SpeedRun, busy: (m) => m.isPlaying, score: (m) => m.score, end: (m) => m.endGame()
        },
        tower: {
            name: 'Firewall Defense', icon: 'fa-shield-halved', hint: 'Keep the malware out', word: 'points', run: 'tower-defense', win: 'firewall-defense-modal',
            how: ['Right answers earn gold to build defences.', 'Keep the malware away from your server for as long as you can.', 'Your best score counts.'],
            mod: () => TowerDefense, busy: (m) => ['countdown', 'playing', 'paused'].includes(m._state().state), score: (m) => m._state().score, end: () => {}
        },
        factory: {
            name: 'Code Factory', icon: 'fa-industry', hint: 'Make the most products', word: 'products', run: 'factory', win: 'factory-modal',
            how: ['Right answers make products and earn money.', 'Spend the money on workers and machines.', 'Everyone starts with an empty factory. Your best shift counts.'],
            mod: () => Factory, busy: (m) => m.isPlaying, score: (m) => m.products, end: (m) => m.endShift()
        },
        gold: {
            name: 'Code Miner', icon: 'fa-gem', hint: 'Dig up the most gold', word: 'gold', run: 'gold-quest', win: 'goldquest-modal',
            how: ['Right answers dig up gold, gems and treasure.', 'Buy better tools to dig up more.', 'Everyone starts with the same tools. Your best run counts.'],
            mod: () => GoldQuest, busy: (m) => m.isPlaying, score: (m) => m.gold, end: (m) => m.endMining()
        }
    };

    // ---------- the game that is open ----------
    let path = '';          // '' = no game open
    let game = null;        // the newest copy, cleaned
    let host = false;
    let uid = '';
    let mine = null;        // this student's own entry in players
    let box = null;         // the window
    let screen = '';        // lobby | play | ending | results
    let timer = null, misses = 0, looksAfter = 0;
    let dirty = false, sending = false, sendTimer = null, lastSent = 0;
    let playing = false, began = 0, quiz = null, solo = null;
    let answers = { right: 0, all: 0 }; // since XP was last given
    let gathering = false, placePaid = 0, feed = [], keys = null;

    // ---------- small helpers ----------
    const esc = (s) => Helpers.escapeHtml(String(s == null ? '' : s));
    const el = (id) => document.getElementById(id);
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const toast = (msg, kind = 'info', ms) => { try { Toast.show(msg, kind, ms); } catch (e) { /* optional */ } };
    const sound = (name) => { try { SoundFX.play(name); } catch (e) { /* optional */ } };
    const plain = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    const shuffle = (list) => {
        for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
        return list;
    };
    const ordinal = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
    const ok = (extra) => ({ success: true, ...extra });
    const fail = (error, extra) => ({ success: false, error, ...extra });

    // ---------- reading a game ----------
    // It comes from other people's browsers, so only what is expected gets through
    const cleanPlayer = (id, p, count) => {
        const C = Classroom;
        return {
            uid: C.key(id), username: C.str(p.username, 30) || 'Player', round: C.num(p.round, 999),
            position: C.num(p.position, count), score: C.num(p.score, 1e7), correct: C.num(p.correct, 9999), wrong: C.num(p.wrong, 9999),
            missed: (Array.isArray(p.missed) ? p.missed : []).filter(x => typeof x === 'number' || typeof x === 'string').slice(0, 15),
            ms: C.num(p.ms, 1e8), done: p.done === true, final: p.final === true
        };
    };
    const clean = (d) => {
        if (!d) return null;
        const C = Classroom, s = plain(d.settings);
        const count = Math.max(1, C.num(s.questionCount, 50) || 10);
        const round = Math.max(1, C.num(d.round, 999));
        return {
            id: C.key(d._id || d.id).slice(0, 12), type: Object.prototype.hasOwnProperty.call(TYPES, d.gameType) ? d.gameType : 'race',
            code: C.key(d.classroomCode).slice(0, 12), className: C.str(d.classroomName) || 'Class',
            hostUid: C.key(d.hostUid), hostName: C.str(d.hostName, 30) || 'Your teacher',
            status: ['waiting', 'playing', 'finished'].includes(d.status) ? d.status : 'finished', ending: d.ending === true, round, count,
            topic: C.str(s.topic, 40).replace(/[^a-z0-9-]/gi, '') || 'exam', createdAt: C.date(d.createdAt),
            // People from an earlier round are only in this one once their browser says so
            players: Object.entries(plain(d.players)).slice(0, 150).map(([id, p]) => cleanPlayer(id, plain(p), count)).filter(p => p.round === round)
        };
    };
    const old = (g, ms = SHOWN_MS) => !(Date.now() - Date.parse(g.createdAt) < ms);
    const T = () => TYPES[game.type];
    const gamePath = (code, id) => `classrooms/${code}/games/${id}`;

    const ranked = (g = game) => [...g.players].sort((a, b) => (g.type === 'race' ? b.position - a.position : b.score - a.score)
        || a.ms - b.ms || a.username.localeCompare(b.username));
    const resultText = (g, p) => (g.type === 'race' ? (p.position >= g.count ? 'Finished' : `${p.position} of ${g.count}`) : `${p.score.toLocaleString()} ${TYPES[g.type].word}`);

    // ==================== STARTING, JOINING, LEAVING ====================

    const freshPlayer = (round) => ({ username: Classroom.username(), round, position: 0, score: 0, correct: 0, wrong: 0, missed: [], ms: 0, done: false, final: false });

    const attach = (g, asHost) => {
        detach();
        path = gamePath(g.code, g.id);
        host = asHost;
        misses = 0; looksAfter = 0; feed = []; placePaid = 0;
        openWindow();
        if (!host) {
            const { uid: me, ...entry } = g.players.find(p => p.uid === uid) || {};
            mine = me ? { ...entry, username: Classroom.username(), final: false } : freshPlayer(g.round);
            dirty = true;
        }
        game = null;
        update(g);
        if (!host) send(true);
        schedule(pace());
    };

    const detach = () => {
        clearTimeout(timer); clearTimeout(sendTimer);
        stopPlay();
        path = ''; game = null; mine = null; screen = ''; dirty = false; keys = null; gathering = false;
        if (box) { box.remove(); box = null; }
        document.body.classList.remove('lg-open');
    };

    /** Teacher: make a game for a class and open its waiting room */
    const create = async (code, type, settings = {}) => {
        if (!Classroom.isTeacher()) return fail('Only teachers can host games.');
        if (!(await Classroom.ready('Live games need an online account, so your students can join from their own devices.'))) return fail('');
        const cls = Classroom.get(code);
        if (!cls || !Classroom.teaches(cls)) return fail('That class could not be found. Press Refresh and try again.');
        try {
            const s = Classroom.store();
            uid = await ClassStore.ensureUid();
            const doc = {
                gameType: TYPES[type] ? type : 'race', status: 'waiting', ending: false, round: 1,
                classroomCode: cls.code, classroomName: cls.name, hostUid: uid, hostName: Classroom.username(), createdAt: Classroom.now(),
                settings: { topic: String(settings.topic || 'exam'), questionCount: Number(settings.questionCount) || 10 }, players: {}
            };
            for (let i = 0; i < 5; i++) {
                const id = Classroom.generateCode({ [cls.code]: true });
                if (await s.create(gamePath(cls.code, id), doc)) {
                    attach(clean({ ...doc, _id: id }), true);
                    return ok({ id });
                }
            }
            return fail('Something went wrong. Please try again.');
        } catch (e) {
            return Classroom.failFrom(e);
        }
    };

    /** Teacher: open a game that is already on (after closing the window or the browser) */
    const open = async (code, id) => {
        try {
            uid = await ClassStore.ensureUid();
            const g = clean(await Classroom.store().get(gamePath(Classroom.key(code), Classroom.key(id))));
            if (!g || g.hostUid !== uid) { await loadHosted(); return fail('That game is no longer there.'); }
            attach(g, true);
            return ok();
        } catch (e) {
            return Classroom.failFrom(e);
        }
    };

    /** Student: join with the code on the teacher's screen */
    const join = async (typed) => {
        if (!Classroom.isStudent()) return fail('Log in with a student account to join a game.');
        const id = Classroom.normalizeCode(typed);
        if (id.length !== Classroom.CODE_LENGTH || !/^[A-Z0-9]+$/.test(id)) return fail('Game codes have 6 letters and numbers, like K7MP2Q.');
        if (!(await Classroom.ready('Live games need an online account, so your class can see how you are doing.'))) return fail('');
        try {
            if (!Classroom.myClass()) await Classroom.refreshStudent({ force: true });
            const cls = Classroom.myClass();
            if (!cls) return fail('Join your teacher\'s class first. Then you can join its games.', { needsClass: true });
            if (id === cls.code) return fail(`That's the code of your class. The game code is on ${cls.teacherName}'s screen.`);
            uid = await ClassStore.ensureUid();
            const g = clean(await Classroom.store().get(gamePath(cls.code, id)));
            if (!g) return fail(`There's no game with the code ${id} in ${cls.name}. Check the code on ${cls.teacherName}'s screen.`);
            if (g.status === 'finished') return fail('That game has already finished.');
            attach(g, false);
            return ok();
        } catch (e) {
            return Classroom.failFrom(e);
        }
    };

    /** The ✕ button and Escape */
    const leave = async () => {
        if (!game) { detach(); return; }
        const p = path, s = Classroom.store();
        if (host) {
            if (screen === 'lobby') return cancel();
            if (screen !== 'results' && !(await Ask.confirm({ title: 'Close this window?', message: 'The game carries on without it. You can open it again under Live games on your dashboard.', ok: 'Close window', icon: 'fa-window-minimize' }))) return;
            if (p !== path) return;
            const over = screen === 'results';
            detach();
            if (over) await s.remove(p).catch(() => {});
            await loadHosted();
            return;
        }
        if (screen === 'play' && !(await Ask.confirm({ title: 'Leave the game?', message: 'Your score is kept, and you can join again until the game ends.', ok: 'Leave', icon: 'fa-door-open' }))) return;
        if (p !== path) return;
        const me = uid, entry = mine, waiting = screen === 'lobby', over = screen === 'results';
        stopPlay();
        detach();
        try {
            if (waiting) await s.set(p, {}, [`players.${me}`], { exists: true });
            else if (!over) await s.set(p, { players: { [me]: { ...entry, final: true } } }, [`players.${me}`], { exists: true });
        } catch (e) { /* the game may have just ended */ }
        look();
    };

    // ==================== THE TEACHER'S BUTTONS ====================

    const change = async (fields) => {
        const p = path;
        try {
            const d = await Classroom.store().set(p, fields, Object.keys(fields), { exists: true });
            if (p === path) { fine(); update(clean(d)); schedule(pace()); }
            return true;
        } catch (e) {
            toast(ClassStore.explain(e), 'error');
            return false;
        }
    };
    const start = async () => {
        if (!host || !game || !game.players.length) return;
        feed = [];
        if (await change({ status: 'playing', ending: false, startedAt: Classroom.now() })) sound('start');
    };
    const cancel = async () => {
        if (!host || !game) return;
        if (game.players.length && !(await Ask.confirm({ title: 'Cancel this game?', message: `${game.players.length === 1 ? 'One player is' : game.players.length + ' players are'} waiting to start.`, ok: 'Cancel game', cancel: 'Keep waiting', danger: true }))) return;
        const p = path;
        detach();
        try { await Classroom.store().remove(p); } catch (e) { toast(ClassStore.explain(e), 'error'); }
        loadHosted();
    };
    const end = async () => {
        if (!host || !game || game.status !== 'playing' || game.ending) return;
        const left = game.players.filter(p => !p.done).length;
        if (left && !(await Ask.confirm({ title: 'End the game?', message: `${left === 1 ? 'One player is' : left + ' players are'} still playing. Everyone keeps their score so far.`, ok: 'End game', icon: 'fa-flag-checkered' }))) return;
        if (game && game.status === 'playing') await change({ ending: true });
    };
    /** Give everyone's browser a moment to send its last score, then show the results */
    const gather = async () => {
        if (gathering) return;
        gathering = true;
        const p = path, until = Date.now() + LAST_SCORES_MS;
        while (path === p && Date.now() < until && !game.players.every(x => x.final || x.done)) await wait(400);
        if (path === p && game.status === 'playing') await change({ status: 'finished', ending: false, endedAt: Classroom.now() });
        gathering = false;
    };
    /** Another round with the same people, and the same or another game */
    const again = async (type, settings) => {
        if (!host || !game) return false;
        feed = [];
        return change({
            status: 'waiting', ending: false, round: game.round + 1, gameType: TYPES[type] ? type : game.type,
            settings: { topic: (settings && settings.topic) || game.topic, questionCount: Number(settings && settings.questionCount) || game.count }
        });
    };

    // ==================== KEEPING UP TO DATE ====================

    const pace = () => {
        if (!game) return 0;
        if (game.status === 'finished') return host || ++looksAfter > 75 ? 0 : PACE.after; // students wait about 10 minutes for another round
        looksAfter = 0;
        if (game.ending) return PACE.ending;
        if (game.status === 'waiting') return host ? PACE.hostLobby : PACE.lobby;
        return host ? PACE.hostPlay : PACE.play;
    };
    const schedule = (ms) => { clearTimeout(timer); timer = path && ms ? setTimeout(tick, ms) : null; };

    const tick = async () => {
        const p = path;
        if (!p) return;
        if (document.hidden) { schedule(2000); return; } // nobody is looking: carry on when they come back
        try {
            const s = Classroom.store();
            if (host && ClassStore.demo()) await pretend(s, p);
            const d = await s.get(p);
            if (p !== path) return;
            fine();
            update(clean(d));
        } catch (e) {
            if (p === path) trouble(e);
        }
        if (p === path) schedule(misses > 3 ? 10000 : pace());
    };

    const fine = () => { misses = 0; const n = el('lg-net'); if (n) n.hidden = true; };
    const trouble = (e) => {
        misses++;
        console.warn('LiveGame:', e && e.code, e && e.message);
        const n = el('lg-net');
        if (!n || misses < 2) return;
        n.hidden = false;
        n.querySelector('span').textContent = e && e.code === 'quota' ? 'Online limit reached for today' : 'Reconnecting…';
    };

    // Students: save my own entry, never more often than sendGap() unless it matters now
    const send = (now) => {
        clearTimeout(sendTimer);
        if (!dirty || !path || host) return;
        sendTimer = setTimeout(push, now ? 0 : Math.max(0, sendGap() - (Date.now() - lastSent)));
    };
    const push = async () => {
        if (sending || !path || !mine) return; // when the save that is running ends, it calls send() again
        const p = path;
        let again = 0;
        sending = true; dirty = false; lastSent = Date.now();
        try {
            const d = await Classroom.store().set(p, { players: { [uid]: { ...mine } } }, [`players.${uid}`], { exists: true });
            if (p === path) { fine(); update(clean(d)); schedule(pace()); }
        } catch (e) {
            if (p === path) {
                if (e && (e.code === 'denied' || e.code === 'not-found')) schedule(1); // it ended or was closed a moment ago
                else {
                    // Many saves at the same moment, or offline: try again soon, but not all at once
                    const clash = e && e.code === 'precondition';
                    dirty = true;
                    again = (clash || mine.final ? 300 : 1500 + Math.min(misses, 5) * 1500) + Math.random() * 1200;
                    if (!clash) trouble(e);
                }
            }
        } finally {
            sending = false;
            if (again && path) { clearTimeout(sendTimer); sendTimer = setTimeout(push, again); }
            else if (dirty) send(!!(mine && mine.final));
        }
    };

    const update = (g) => {
        if (!g) { closed(); return; }
        const before = game;
        game = g;
        if (host) {
            watch(before, g);
        } else if (g.round !== mine.round) {
            // The teacher started another round: everyone still here joins in
            stopPlay();
            mine = freshPlayer(g.round);
            dirty = true;
            send(true);
            screen = '';
        }
        if (!host) {
            // My own numbers here are always newer than the ones that come back
            const me = { ...mine, uid }, i = g.players.findIndex(p => p.uid === uid);
            if (i < 0) g.players.push(me); else g.players[i] = me;
        }
        const want = g.status === 'waiting' ? 'lobby' : g.status === 'finished' ? 'results' : g.ending ? 'ending' : 'play';
        if (want !== screen || (before && before.type !== g.type)) show(want); else refresh();
        if (host && g.ending && g.status === 'playing') gather();
    };

    const closed = () => {
        if (host) { detach(); toast('That game was closed.', 'info'); loadHosted(); return; }
        schedule(0);
        if (screen === 'results') { const n = el('lg-next'); if (n) n.remove(); path = ''; return; }
        stopPlay();
        const name = game ? game.hostName : 'Your teacher';
        path = ''; game = null; screen = '';
        const body = el('lg-body');
        if (body) body.innerHTML = `<div class="lg-lobby"><span class="lg-big-ico"><i class="fas fa-door-closed"></i></span><h2>${esc(name)} closed the game</h2><div class="lg-btns"><button class="btn btn-primary" data-lg="close">Close</button></div></div>`;
    };

    // ==================== THE WINDOW ====================

    const openWindow = () => {
        box = document.createElement('div');
        box.id = 'live-game';
        box.className = `game-modal lg-window active${host ? ' lg-host' : ''}`;
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-label', 'Live class game');
        box.tabIndex = -1;
        box.innerHTML = '<div class="lg-frame"><header class="lg-top" id="lg-top"></header><main class="lg-body" id="lg-body"></main></div>';
        box.addEventListener('click', (e) => {
            const b = e.target.closest('[data-lg]');
            if (!b || b.disabled) return;
            const act = { leave, start, cancel, end, close: detach, again: () => again(), other: () => TeacherView.hostGameForClassroom(game.code, true), play: playAgain }[b.dataset.lg];
            if (act) act();
        });
        document.body.appendChild(box);
        document.body.classList.add('lg-open');
        box.focus({ preventScroll: true });
    };

    const soloOpen = () => !!(solo && el(solo.type.win));

    const people = () => {
        const ps = game.players;
        return `
            <p class="lg-count"><b>${ps.length}</b> ${ps.length === 1 ? 'player is' : 'players are'} in</p>
            <div class="lg-chips">${ps.map(p => `<span class="lg-chip ${p.uid === uid ? 'me' : ''}">${esc(p.username)}</span>`).join('')}</div>`;
    };
    const standings = (limit = 100) => {
        const list = ranked(), at = list.findIndex(p => p.uid === uid);
        const row = (p, i) => `
            <li class="${p.uid === uid ? 'me' : ''}"><span class="lg-rank">${i + 1}</span><span class="lg-who">${esc(p.username)}${p.uid === uid ? ' (you)' : ''}</span>${p.done ? '<i class="fas fa-circle-check" title="Finished"></i>' : ''}<span class="lg-score">${resultText(game, p)}</span></li>`;
        const shown = list.slice(0, limit).map(row).join('') + (at >= limit ? row(list[at], at) : '');
        return `<ol class="lg-standings">${shown}</ol>`;
    };

    const screens = {
        host: {
            lobby: () => `
                <div class="lg-lobby">
                    <p class="lg-step">Open <b>csmasterpro.lol</b> on your own device and log in.<br>Press <b>Join</b> on your home page, or type this game code:</p>
                    <div class="tv-present-code" aria-label="Game code ${game.id.split('').join(' ')}">${[...game.id].map(c => `<span>${c}</span>`).join('')}</div>
                    <div id="lg-people"></div>
                    <div class="lg-btns">
                        <button class="btn btn-secondary" data-lg="cancel">Cancel game</button>
                        <button class="btn btn-primary btn-large" data-lg="start" id="lg-start" disabled><i class="fas fa-play"></i> Start game</button>
                    </div>
                </div>`,
            play: () => `
                <div class="lg-live">
                    ${game.type === 'race' ? '<section class="lg-track" id="lg-track" aria-label="Race track"></section>' : ''}
                    <div class="lg-btns" id="lg-all-done" hidden><button class="btn btn-primary btn-large" data-lg="end"><i class="fas fa-trophy"></i> Everyone has finished: show the results</button></div>
                    <div class="lg-cols">
                        <section class="lg-panel"><h3><i class="fas fa-ranking-star"></i> Standings</h3><div id="lg-standings"></div></section>
                        <section class="lg-panel"><h3><i class="fas fa-bolt"></i> Just now</h3><ol class="lg-feed" id="lg-feed"></ol></section>
                    </div>
                </div>`,
            ending: () => '<div class="lg-lobby"><span class="lg-big-ico"><i class="fas fa-stopwatch"></i></span><h2>Time\'s up!</h2><p class="lg-step">Collecting the last scores <span class="lg-dots"><i></i><i></i><i></i></span></p></div>',
            results: () => `
                <div class="lg-results">
                    ${podium()}
                    ${talkAbout()}
                    ${table()}
                    <div class="lg-btns">
                        <button class="btn btn-secondary" data-lg="leave">Close game</button>
                        <button class="btn btn-secondary" data-lg="other"><i class="fas fa-gamepad"></i> Another game</button>
                        <button class="btn btn-primary" data-lg="again"><i class="fas fa-rotate-right"></i> Play again</button>
                    </div>
                    <p class="lg-note">Everyone who still has the game open joins the next round by themselves.</p>
                </div>`
        },
        student: {
            lobby: () => `
                <div class="lg-lobby">
                    <span class="lg-big-ico"><i class="fas ${T().icon}"></i></span>
                    <h2>You're in, ${esc(mine.username)}!</h2>
                    <p class="lg-step">Waiting for ${esc(game.hostName)} to start <span class="lg-dots"><i></i><i></i><i></i></span></p>
                    <ul class="lg-how">${T().how.map(h => `<li>${h}</li>`).join('')}</ul>
                    <div id="lg-people"></div>
                </div>`,
            play: () => (T().quiz ? `
                <div class="lg-live">
                    ${game.type === 'race' ? '<section class="lg-track" id="lg-track" aria-label="Race track"></section>' : ''}
                    <div class="lg-cols wide">
                        <section class="lg-panel" id="lg-main"></section>
                        <section class="lg-panel"><h3><i class="fas fa-ranking-star"></i> Standings</h3><div id="lg-standings"></div></section>
                    </div>
                </div>` : `
                <div class="lg-live">
                    <div class="lg-solo">
                        <p>Your best so far</p>
                        <b class="lg-best" id="lg-best">0</b>
                        <button class="btn btn-primary btn-large" data-lg="play"><i class="fas fa-rotate-right"></i> Play again</button>
                        <p class="lg-note">Your best score counts. Keep going until ${esc(game.hostName)} ends the game.</p>
                    </div>
                    <section class="lg-panel"><h3><i class="fas fa-ranking-star"></i> Standings</h3><div id="lg-standings"></div></section>
                </div>`),
            ending: () => '<div class="lg-lobby"><span class="lg-big-ico"><i class="fas fa-stopwatch"></i></span><h2>Time\'s up!</h2><p class="lg-step">Collecting the scores <span class="lg-dots"><i></i><i></i><i></i></span></p></div>',
            results: () => {
                const list = ranked(), place = list.findIndex(p => p.uid === uid) + 1;
                let review = '';
                try {
                    // (after a reload it only knows the last part, so it can't say "no mistakes")
                    const run = GameJuice.lastRun();
                    if (run && run.game === T().run && (run.wrong || !mine.wrong)) review = GameJuice.reviewHTML();
                } catch (e) { /* optional */ }
                return `
                <div class="lg-results">
                    <h2>${place === 1 && list.length > 1 ? 'You won!' : `You came ${ordinal(place)} of ${list.length}`}</h2>
                    ${podium()}
                    ${table()}
                    <p class="lg-note" id="lg-next">Keep this open: if ${esc(game.hostName)} starts another round, you're in it.</p>
                    ${review}
                    <div class="lg-btns"><button class="btn btn-primary" data-lg="leave">Back to my class</button></div>
                </div>`;
            }
        }
    };

    const podium = () => {
        const list = ranked();
        if (!list.length) return '<p class="lg-step">Nobody played this round.</p>';
        return `<div class="lg-podium">${[1, 0, 2].filter(i => list[i]).map(i => `
            <div class="lg-pod p${i + 1}"><i class="fas ${i ? 'fa-medal' : 'fa-trophy'}"></i><b>${esc(list[i].username)}</b><span>${resultText(game, list[i])}</span><div class="lg-pod-base">${i + 1}</div></div>`).join('')}</div>`;
    };
    const table = () => `
        <div class="tv-table-wrap"><table class="tv-table lg-table">
            <thead><tr><th>Place</th><th>Player</th><th>Result</th><th>Right</th><th>Wrong</th></tr></thead>
            <tbody>${ranked().map((p, i) => `<tr class="${p.uid === uid ? 'me' : ''}"><td>${i + 1}</td><td class="tv-name">${esc(p.username)}</td><td>${resultText(game, p)}</td><td>${p.correct}</td><td>${p.wrong}</td></tr>`).join('')}</tbody>
        </table></div>`;
    /** For the teacher: the questions most people got wrong, to go through together */
    const talkAbout = () => {
        const count = {};
        game.players.forEach(p => new Set(p.missed.map(String)).forEach(id => { count[id] = (count[id] || 0) + 1; }));
        const list = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5)
            .map(([id, n]) => ({ n, q: QUESTIONS.find(q => String(q.id) === id) })).filter(x => x.q);
        if (!list.length) return '';
        return `
            <section class="lg-panel lg-talk"><h3><i class="fas fa-comments"></i> Worth going through together</h3>
                <ol>${list.map(({ n, q }) => `<li><span class="question-text">${esc(q.question)}</span><b><i class="fas fa-check"></i> ${esc(q.options[q.answer])}</b><small>${n} ${n === 1 ? 'player' : 'players'} got it wrong</small></li>`).join('')}</ol>
            </section>`;
    };

    const drawTop = () => {
        const over = game.status === 'finished';
        el('lg-top').innerHTML = `
            <span class="lg-ico"><i class="fas ${T().icon}"></i></span>
            <div class="lg-name"><b>${T().name}</b><small>${esc(game.className)}${host ? '' : ' · ' + esc(game.hostName)}</small></div>
            <span class="lg-net" id="lg-net" ${misses < 2 ? 'hidden' : ''}><i class="fas fa-wifi"></i> <span>Reconnecting…</span></span>
            ${host && game.status === 'playing' && !game.ending ? `<span class="lg-mini-code">Game code <b>${game.id}</b></span><button class="btn btn-small btn-danger" data-lg="end">End game</button>` : ''}
            <button class="lg-x" data-lg="leave" aria-label="${over ? 'Close' : host ? 'Close window' : 'Leave game'}"><i class="fas fa-xmark"></i></button>`;
    };

    const show = (want) => {
        const body = el('lg-body');
        if (!body) return;
        if (want !== 'play') stopPlay();
        screen = want;
        keys = null;
        drawTop();
        body.innerHTML = screens[host ? 'host' : 'student'][want]();
        body.scrollTop = 0;
        if (want === 'play' && !host) startPlay();
        if (want === 'ending') {
            if (!host) { mine.final = true; dirty = true; send(true); }
        }
        if (want === 'results') celebrate();
        refresh();
    };

    const drawn = new WeakMap(); // what each part shows now, so it is only redrawn when it changes
    /** Update the parts of the screen that change, without touching what the student is doing */
    const refresh = () => {
        if (!game || !box) return;
        const set = (id, html) => { const e = el(id); if (e && drawn.get(e) !== html) { drawn.set(e, html); e.innerHTML = html; } };
        set('lg-people', people());
        set('lg-standings', standings(host ? 100 : 6));
        set('lg-feed', feed.map(f => `<li>${f}</li>`).join('') || '<li class="tv-muted">Waiting for the first answers…</li>');
        const go = el('lg-start');
        if (go) go.disabled = !game.players.length;
        const all = el('lg-all-done');
        if (all) all.hidden = !(game.players.length && game.players.every(p => p.done));
        const best = el('lg-best');
        if (best) best.textContent = `${mine.score.toLocaleString()} ${T().word}`;
        const road = el('lg-track');
        if (road) CarRace.track(road, game.players, game.count, { me: host ? '' : uid, max: host ? 40 : 6, order: ranked() });
    };

    const watch = (before, g) => {
        if (!before || before.round !== g.round || g.status !== 'playing') return;
        const news = [];
        g.players.forEach(p => {
            const o = before.players.find(x => x.uid === p.uid), who = `<b>${esc(p.username)}</b>`;
            if (!o) news.push(`${who} joined`);
            else if (g.type === 'race') {
                if (p.position > o.position) news.push(p.position >= g.count ? `${who} crossed the finish line!` : `${who} is at ${p.position} of ${g.count}`);
            } else if (p.score > o.score) news.push(`${who} +${(p.score - o.score).toLocaleString()} ${TYPES[g.type].word}`);
        });
        if (news.length) feed = [...news, ...feed].slice(0, 8);
    };

    const celebrate = () => {
        const list = ranked(), place = host ? 0 : list.findIndex(p => p.uid === uid) + 1;
        if (host || place === 1) { sound('victory'); try { GameJuice.confetti(); } catch (e) { /* optional */ } }
        if (host || placePaid === game.round) return;
        placePaid = game.round;
        // A little extra for the podium, when there was someone to beat
        const bonus = list.length > 1 && (mine.correct || mine.score) ? [0, 30, 20, 10][place] || 0 : 0;
        if (bonus) { try { AppState.addXP(bonus); toast(`+${bonus} XP for coming ${ordinal(place)}!`, 'success'); } catch (e) { /* optional */ } }
    };

    // ==================== PLAYING (students) ====================

    const report = (fields, now) => {
        if (!mine || host || !path) return;
        const before = JSON.stringify(mine);
        if ((fields.position || 0) > mine.position || (fields.score || 0) > mine.score) mine.ms = Math.max(0, Date.now() - began);
        Object.assign(mine, fields);
        if (JSON.stringify(mine) === before) return;
        dirty = true;
        send(now);
        const me = game && game.players.find(p => p.uid === uid);
        if (me) Object.assign(me, mine);
        refresh();
    };

    const startPlay = () => {
        playing = true;
        began = Date.now() - mine.ms;
        answers = { right: 0, all: 0 };
        sound('start');
        if (T().quiz) {
            GameJuice.begin(T().run);
            quiz = game.type === 'race' ? CarRace : CryptoHack;
            quiz.start(el('lg-main'), { count: game.count, me: mine, deck, ask, report });
        } else {
            const type = T(), m = type.mod();
            GameJuice.setClassTopic(game.topic);
            m.inClass = true;
            solo = { type, m, played: false, timer: setInterval(soloTick, 1000) };
            m.open();
        }
    };

    const stopPlay = () => {
        if (!playing) return;
        playing = false;
        keys = null;
        if (quiz) {
            const q = quiz;
            quiz = null;
            q.stop();
            GameJuice.finish({ score: game.type === 'race' ? mine.position : mine.score, quietBest: true });
        }
        if (solo) {
            const { type, m, timer: t } = solo;
            clearInterval(t);
            try {
                if (el(type.win) && type.busy(m)) { mine.score = Math.max(mine.score, Classroom.num(type.score(m))); type.end(m); }
                m.close();
                Modal.close(); // the game's shop or upgrades window
            } catch (e) { console.warn('LiveGame: could not close the game', e); }
            solo = null;
            m.inClass = false;
            GameJuice.setClassTopic('');
        }
        payOut();
    };

    // XP and today's goals, after the game, because reaching a goal opens a window
    const payOut = () => {
        const { right, all } = answers;
        answers = { right: 0, all: 0 };
        if (!all) return;
        try {
            if (right) AppState.addXP(Math.min(MAX_XP, right * 10));
            StreakSystem.recordActivity('question', all);
            if (right) StreakSystem.recordActivity('correct', right);
        } catch (e) { console.warn('LiveGame: could not add XP', e); }
    };

    const soloTick = () => {
        if (!solo || !mine) return;
        const isOpen = soloOpen(), busy = isOpen && solo.type.busy(solo.m);
        if (!busy) solo.played = true;
        report({ score: Math.max(mine.score, busy ? Classroom.num(solo.type.score(solo.m)) : 0), done: !busy && solo.played }, !busy && !mine.done);
    };
    const playAgain = () => {
        if (!solo || soloOpen()) return;
        solo.m.open();
        report({ done: false });
    };

    document.addEventListener('gamejuice:answer', (e) => {
        if (!playing || !mine || e.detail.game !== T().run) return;
        const { id, correct } = e.detail;
        const missed = !correct && id !== undefined && !mine.missed.includes(id) ? [...mine.missed, id].slice(-15) : mine.missed;
        report(correct ? { correct: mine.correct + 1 } : { wrong: mine.wrong + 1, missed });
    });
    document.addEventListener('gamejuice:finish', (e) => {
        if (!playing || !solo || !mine || e.detail.game !== T().run) return;
        solo.played = true;
        report({ score: Math.max(mine.score, Classroom.num(e.detail.score)), done: true }, true);
    });

    // ---------- questions for Car Race and Vault Breaker ----------
    // "All of the above" and similar answers only make sense in their own order
    const FIXED = /\b(all|none|both|neither) of (the|these|them|those)\b|^(both|neither)\b|^[a-d],? (and|or|&) [a-d]$/i;
    const deck = () => {
        let list = [];
        return {
            next: () => {
                if (!list.length) list = shuffle(GameJuice.pool({ topic: game ? game.topic : 'exam', min: 30, count: 60 }));
                const q = list.shift();
                return q ? { ...(q.options.some(o => FIXED.test(String(o))) ? q : Helpers.shuffleOptions(q)), src: q } : null;
            },
            /** Bring a missed question back a little later */
            later: (q) => { if (q && q.src) list.splice(Math.min(4, list.length), 0, q.src); }
        };
    };

    /**
     * Show one question. top: html above it. hide: answers that are crossed out.
     * onAnswer(right) returns { note, wait, auto }: a line to show, seconds before
     * "Carry on" works, or milliseconds before moving on by itself. Then onNext().
     * Answers: click, 1-4 or A-D; Enter for "Carry on".
     */
    const ask = (root, q, { top = '', hide = [], onAnswer, onNext }) => {
        root.innerHTML = `
            <div class="lg-q">
                ${top}
                <h2 class="lg-q-text question-text">${esc(q.question)}</h2>
                <div class="lg-opts">${q.options.map((o, i) => `
                    <button class="lg-opt" data-i="${i}" ${hide.includes(i) ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span class="option-text">${esc(o)}</span></button>`).join('')}
                </div>
                <div class="lg-q-foot" aria-live="polite"></div>
            </div>`;
        const view = root.firstElementChild, btns = [...view.querySelectorAll('.lg-opt')], foot = view.querySelector('.lg-q-foot');
        let answered = false, moved = false;
        const next = () => { if (moved || !playing || !view.isConnected) return; moved = true; keys = null; onNext(); };
        const pick = (i) => {
            if (answered || !playing || !btns[i] || btns[i].disabled) return;
            answered = true;
            const right = i === q.answer;
            btns.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === q.answer); b.classList.toggle('wrong', k === i && !right); });
            sound(right ? 'correct' : 'wrong');
            answers.all++;
            if (right) answers.right++;
            GameJuice.answered(q, right, { el: btns[i], chosen: q.options[i], quiet: true });
            try { if (q.id !== undefined && !q.generated) SRSSystem.recordAnswer(q.id, right); } catch (e) { /* optional */ }
            const r = onAnswer(right) || {};
            if (r.auto) { foot.innerHTML = r.note ? `<p class="lg-good">${r.note}</p>` : ''; setTimeout(next, r.auto); return; }
            let left = r.wait || 0;
            foot.innerHTML = `
                ${r.note ? `<p class="${right ? 'lg-good' : 'lg-bad'}">${r.note}</p>` : ''}
                ${!right && q.explanation ? `<p class="lg-why"><b>Why:</b> ${esc(q.explanation)}</p>` : ''}
                <button class="btn btn-primary lg-next-q"></button>`;
            const go = foot.querySelector('.lg-next-q');
            const label = () => { go.disabled = left > 0; go.textContent = left > 0 ? `Carry on in ${left}` : 'Carry on'; };
            label();
            const count = setInterval(() => { left--; if (left <= 0 || !go.isConnected) clearInterval(count); label(); }, 1000);
            if (!left) clearInterval(count);
            go.addEventListener('click', next);
            keys = (k) => { if (k === 'enter' && !go.disabled) next(); };
        };
        btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
        keys = (k) => { const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k); if (k.length === 1 && i >= 0) pick(i); };
    };

    window.addEventListener('keydown', (e) => {
        if (!box || soloOpen() || Ask.isOpen() || document.querySelector('.modal-overlay.show') || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Escape') { e.preventDefault(); leave(); return; }
        if (!keys || (e.target.closest && e.target.closest('input, textarea, select'))) return;
        if (e.key === 'Enter' && e.target.closest && e.target.closest('button')) return; // the button does it
        keys(e.key.toLowerCase());
    }, true);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (dirty) send(true); }
        else if (path) schedule(1);
        else if (el('cl-home') && Date.now() - lookedAt > 5000) look();
    });
    window.addEventListener('pagehide', () => {
        if (!path || host || !dirty || !mine) return;
        try { Classroom.store().set(path, { players: { [uid]: { ...mine } } }, [`players.${uid}`], { exists: true, keepalive: true }).catch(() => {}); } catch (e) { /* closing anyway */ }
    });

    // ==================== GAMES THAT ARE ON ====================

    // Students: is there a game in my class right now?
    let found = [], lookedAt = 0, looks = 0, watchTimer = null;
    const forStudent = () => {
        const cls = Classroom.myClass();
        return cls ? found.filter(g => g.code === cls.code && g.status !== 'finished' && !old(g)) : [];
    };
    const look = async () => {
        const cls = Classroom.myClass();
        if (!cls || !ClassStore.uid() || Classroom.needsAccount()) return;
        lookedAt = Date.now();
        try {
            const list = (await Classroom.store().list(`classrooms/${cls.code}/games`)).map(clean).filter(g => g.status !== 'finished' && !old(g));
            const sig = (l) => JSON.stringify(l.map(g => [g.id, g.type, g.status, g.hostName]));
            const changed = sig(list) !== sig(found);
            found = list;
            if (changed) Classroom.emit({ role: 'student', games: true });
        } catch (e) { /* the next look may work */ }
    };
    /** While the home page is open: look now and then, but not for ever */
    const watchHome = () => {
        clearInterval(watchTimer);
        looks = 0;
        const go = () => {
            if (!el('cl-home') || ++looks > 40) { clearInterval(watchTimer); return; }
            if (!document.hidden && !path && Date.now() - lookedAt > 5000) look();
        };
        watchTimer = setInterval(go, 25000);
        go();
    };

    // Teachers: the games I am hosting
    let hostedList = [];
    const hosted = () => hostedList;
    const loadHosted = async () => {
        const me = ClassStore.uid();
        if (!Classroom.isTeacher() || !me) return;
        try {
            const s = Classroom.store(), out = [];
            await Promise.all(Classroom.getTeacherClassrooms().map(async (c) => {
                for (const g of (await s.list(`classrooms/${c.code}/games`)).map(clean)) {
                    if (g.hostUid !== me) continue;
                    if (old(g, KEPT_MS)) await s.remove(gamePath(c.code, g.id)); else out.push(g);
                }
            }));
            hostedList = out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        } catch (e) { console.warn('LiveGame:', e && e.message); }
        Classroom.emit({ role: 'teacher', games: true });
    };
    const removeHosted = async (code, id) => {
        try { await Classroom.store().remove(gamePath(Classroom.key(code), Classroom.key(id))); } catch (e) { toast(ClassStore.explain(e), 'error'); }
        await loadHosted();
    };

    // ==================== DEMO ====================

    // The demo teacher has nobody to play with, so the sample students join in by themselves
    const pretend = async (s, p) => {
        const d = await s.get(p);
        const g = clean(d);
        if (!g || g.status === 'finished') return;
        const all = plain(d.players), names = ((Classroom.get(g.code) || {}).students || []).slice(0, 8);
        if (g.status === 'waiting') {
            const next = names.find(n => !(all[n.uid] && all[n.uid].round === g.round));
            if (next) all[next.uid] = { ...freshPlayer(g.round), username: next.username };
        } else {
            const race = g.type === 'race', since = Date.now() - Date.parse(d.startedAt || d.createdAt);
            Object.values(all).filter(x => x.round === g.round && !x.done).forEach((x, i) => {
                if (g.ending) { x.final = true; return; }
                if (Math.random() < 0.2) { x.wrong++; x.missed = [...x.missed, 1 + Math.floor(Math.random() * 40)].slice(-15); return; }
                if (Math.random() > 0.5 + (i % 3) * 0.08) return;
                x.correct++;
                x.ms = since;
                if (race) x.position++; else x.score += 40 + Math.floor(Math.random() * 120);
                x.done = race ? x.position >= g.count : since > 75000 + i * 4000;
            });
        }
        await s.set(p, { players: all }, ['players']);
    };

    return {
        TYPES, create, open, join, leave, close: detach, again,
        forStudent, look, watchHome, hosted, loadHosted, removeHosted,
        isOpen: () => !!box, current: () => game,
        // for tests
        _me: () => mine, _tick: tick
    };
})();
