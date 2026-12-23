/**
 * AccountSync.js - keeps an account the same in every browser
 *
 * Progress is still saved in this browser first, so the site is fast and works
 * offline. This file copies it to the online database (Cloud.js) and brings
 * back what other browsers saved:
 *
 *   accounts/{uid}   only the owner can read or change it
 *     data    { item: text }     one entry per saved item (profile, review history...)
 *     stamps  { item: number }   changes whenever that item changes
 *     epoch   number             goes up when progress is reset, so old copies are dropped
 *
 * This browser remembers what each item looked like the last time both sides
 * matched (csmaster_sync). Comparing with that shows which side changed. If both
 * did (two devices used at the same time, or one was offline), the two copies
 * are merged, so nothing earned is lost.
 */
const AccountSync = (() => {
    'use strict';

    const META_KEY = 'csmaster_sync';
    const LATER_KEY = 'csmaster_connect_later::';
    const SETTLE_MS = 6000;             // save a few seconds after something changes...
    const MIN_GAP_MS = 60 * 1000;       // ...but at most once a minute (the free plan has a daily limit)
    const AWAY_MS = 45 * 1000;          // coming back to the tab after this long: look for news
    const BOOT_WAIT_MS = 3500;          // longest the loading screen waits for news
    const PAUSE_MS = 30 * 60 * 1000;    // after reaching the free limit
    const MAX_BYTES = 900000;           // one document can hold 1 MiB
    const ABOUT = ['id', 'username', 'accountType', 'createdAt', 'avatarColor', 'avatarEmoji', 'school'];
    // Items saved per username instead of per email
    const NAMED = { named_speedrun_pb: 'csmaster_speedrun_pb_', named_arcade_stats: 'csmaster_arcade_stats_', named_bytearena: 'csmaster_bytearena_' };
    // Left out first if an account ever gets too big for one document
    const SPARE = ['csmaster_my_submissions', 'csmaster_highlights', 'csmaster_typeracer_ghost', 'csmaster_leaderboard'];

    const now = () => Date.now();
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const parse = (s) => { try { return s === null || s === undefined ? null : JSON.parse(s); } catch (e) { return null; } };
    const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
    // Same content, same text: object keys in a fixed order
    const canon = (x) => JSON.stringify(x, (k, v) => (isObj(v) ? Object.keys(v).sort().reduce((o, n) => { o[n] = v[n]; return o; }, {}) : v));

    // ==================== WHO ====================

    let owner = '';     // the account this page was loaded with
    let code = 'off';   // see state()
    let syncedAt = 0;

    const me = () => {
        try {
            if (!owner || !Cloud.enabled() || UserStorage.account() !== owner) return null;
            const a = Cloud.recall(owner);
            const user = Auth.getUsers()[owner];
            return a && !a.ended && user ? { email: owner, uid: a.uid, username: user.username || '' } : null;
        } catch (e) { return null; }
    };

    /** Can this account be saved online at all? (never the demo accounts) */
    const canGoOnline = (email) => typeof Cloud !== 'undefined' && Cloud.enabled() && !UserStorage.isDemo(email);

    /**
     * off      online accounts aren't available (or this is a demo account)
     * guest    nobody is logged in
     * device   the account is only saved in this browser
     * login    an online account whose login here has ended (for example, the
     *          password was changed in another browser): log in again
     * ok / saving / offline / quota / error
     */
    const state = () => {
        const email = UserStorage.account();
        if (!email) return { code: Cloud.enabled() ? 'guest' : 'off', at: 0 };
        if (!canGoOnline(email)) return { code: 'off', at: 0 };
        const a = Cloud.recall(email);
        if (!a) return { code: (Auth.getUsers()[email] || {}).cloudUid ? 'login' : 'device', at: 0 };
        if (a.ended) return { code: 'login', at: syncedAt };
        return { code: ['ok', 'saving', 'offline', 'quota', 'error'].includes(code) ? code : 'ok', at: syncedAt };
    };
    const setCode = (c) => {
        if (c === code) return;
        code = c;
        try { if (typeof EventBus !== 'undefined') EventBus.emit('account:sync', state()); } catch (e) { /* optional */ }
    };

    // ==================== SAVED ITEMS ====================

    const itemKeys = () => ['about', 'profile', ...[...UserStorage.PER_USER].filter(k => !UserStorage.DEVICE_ONLY.has(k)), ...Object.keys(NAMED)];

    const read = (who, k) => {
        if (k === 'about' || k === 'profile') {
            const u = Auth.getUsers()[who.email];
            if (!u) return null;
            if (k === 'profile') return isObj(u.profile) ? canon(u.profile) : null;
            const o = {};
            ABOUT.forEach(f => { if (u[f] !== undefined && u[f] !== null && u[f] !== '') o[f] = u[f]; });
            return canon(o);
        }
        if (NAMED[k]) return who.username ? UserStorage.raw.get(NAMED[k] + who.username) : null;
        if (!UserStorage.PER_USER.has(k)) return null; // an item this version of the site doesn't know
        // The normal way in also picks up items saved before accounts were kept separate
        if (UserStorage.account() === who.email) return localStorage.getItem(k);
        return UserStorage.raw.get(UserStorage.scopedKey(k, who.email));
    };

    const write = (who, k, v) => {
        if (k === 'about' || k === 'profile') {
            const o = parse(v);
            const users = Auth.getUsers();
            const u = users[who.email];
            if (!u || !isObj(o)) return;
            if (k === 'profile') u.profile = o;
            else {
                if (o.username && o.username !== u.username && Auth.isValidUsername(o.username)) {
                    // The online name wins. Scores saved under the old name move with it.
                    Object.values(NAMED).forEach(prefix => {
                        const old = UserStorage.raw.get(prefix + u.username);
                        if (old !== null && UserStorage.raw.get(prefix + o.username) === null) UserStorage.raw.set(prefix + o.username, old);
                    });
                    who.username = o.username;
                    const s = parse(UserStorage.raw.get(Auth.SESSION_KEY));
                    if (s && s.email === who.email) UserStorage.raw.set(Auth.SESSION_KEY, JSON.stringify({ ...s, username: o.username }));
                }
                ABOUT.forEach(f => { if (o[f] !== undefined && (f !== 'username' || Auth.isValidUsername(o[f]))) u[f] = o[f]; });
            }
            Auth.saveUsers(users);
            return;
        }
        const key = NAMED[k] ? (who.username ? NAMED[k] + who.username : '') : UserStorage.PER_USER.has(k) ? UserStorage.scopedKey(k, who.email) : '';
        if (!key) return;
        if (v === null || v === undefined) UserStorage.raw.remove(key);
        else UserStorage.raw.set(key, String(v));
    };

    const hash = (s) => {
        if (s === null || s === undefined) return '';
        let a = 0xdeadbeef, b = 0x41c6ce57;
        for (let i = 0; i < s.length; i++) {
            const c = s.charCodeAt(i);
            a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
        }
        a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
        b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
        return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
    };
    // "Last active" changes on every visit; on its own it isn't worth saving online
    const sign = (k, v) => {
        if (k !== 'profile' || v === null || v === undefined) return hash(v);
        const p = parse(v);
        if (!isObj(p)) return hash(v);
        delete p.lastActive;
        return hash(canon(p));
    };

    const metaSlot = (who) => UserStorage.scopedKey(META_KEY, who.email);
    const freshMeta = (who) => ({ uid: who.uid, items: {}, up: '', at: 0 });
    const loadMeta = (who) => {
        const m = parse(UserStorage.raw.get(metaSlot(who)));
        return isObj(m) && m.uid === who.uid && isObj(m.items) ? m : null;
    };
    const saveMeta = (who, m) => { try { UserStorage.raw.set(metaSlot(who), JSON.stringify(m)); } catch (e) { /* storage full */ } };
    const counters = (v) => { const p = parse(v) || {}; return { xp: Number(p.xp) || 0, totalCorrect: Number(p.totalCorrect) || 0, totalAnswered: Number(p.totalAnswered) || 0 }; };

    // ==================== MERGING ====================
    // Only used when an item changed in two browsers since they last matched.

    const when = (s) => { const t = typeof s === 'number' ? s : Date.parse(s); return isNaN(t) ? 0 : t; };
    const looksLikeDate = (s) => typeof s === 'string' && /^(\d{4}-\d{2}-\d{2}|[A-Z][a-z]{2} [A-Z][a-z]{2} \d{2} \d{4})/.test(s);
    const isDay = (s) => looksLikeDate(s) && (s.length === 10 || s.length === 15);

    /** Keep the best of both: higher numbers, every list entry, later dates */
    const both = (l, r, newer) => {
        if (l === undefined || l === null) return r === undefined ? l : r;
        if (r === undefined || r === null) return l;
        if (typeof l === 'number' && typeof r === 'number') return Math.max(l, r);
        if (typeof l === 'boolean' && typeof r === 'boolean') return l || r;
        if (Array.isArray(l) && Array.isArray(r)) return lists(l, r, newer);
        if (isObj(l) && isObj(r)) {
            // Things that start again each day: keep the later day
            if (isDay(l.date) && isDay(r.date) && !l.id && l.date !== r.date) return when(l.date) > when(r.date) ? l : r;
            const o = {};
            new Set([...Object.keys(r), ...Object.keys(l)]).forEach(k => { o[k] = both(l[k], r[k], newer); });
            return o;
        }
        if (looksLikeDate(l) && looksLikeDate(r)) return when(l) >= when(r) ? l : r;
        return newer === 'r' ? r : l;
    };
    const idOf = (x) => (isObj(x) ? (x.id !== undefined ? 'id:' + x.id : x.date !== undefined && x.score !== undefined ? 'at:' + x.date : JSON.stringify(x)) : JSON.stringify(x));
    const lists = (l, r, newer) => {
        const seen = new Map();
        r.forEach(x => seen.set(idOf(x), x));
        l.forEach(x => { const k = idOf(x); seen.set(k, seen.has(k) && isObj(x) ? both(x, seen.get(k), newer) : x); });
        return [...seen.values()].slice(-1000);
    };

    const MERGE = {
        about: (l, r, newer) => (newer === 'r' ? { ...l, ...r } : { ...r, ...l }),
        profile: (l, r, newer, base) => {
            const o = both(l, r, newer);
            // XP earned here since the last match is added on top of what others earned
            ['xp', 'totalCorrect', 'totalAnswered'].forEach(k => {
                const a = Number(l[k]) || 0, b = Number(r[k]) || 0;
                o[k] = base ? Math.max(a, b, b + Math.max(0, a - (Number(base[k]) || 0))) : Math.max(a, b);
            });
            try { o.level = Math.max(Number(l.level) || 1, Number(r.level) || 1, AppState.calculateLevel(o.xp)); } catch (e) { /* keep the higher one */ }
            const n = newer === 'r' ? r : l, m = newer === 'r' ? l : r;
            ['settings', 'goals'].forEach(k => { const v = n[k] !== undefined ? n[k] : m[k]; if (v !== undefined) o[k] = v; });
            return o;
        },
        csmaster_srs: (l, r) => {
            const o = { ...r };
            Object.keys(l).forEach(id => {
                const a = l[id], b = r[id];
                o[id] = !b ? a : !a ? b
                    : when(a.lastReview) !== when(b.lastReview) ? (when(a.lastReview) > when(b.lastReview) ? a : b)
                        : ((a.totalReviews || 0) >= (b.totalReviews || 0) ? a : b);
            });
            return o;
        },
        csmaster_streaks: (l, r, newer) => {
            const o = both(l, r, newer);
            const a = when(l.lastActiveDate), b = when(r.lastActiveDate);
            const lead = a > b ? l : b > a ? r : ((l.currentStreak || 0) >= (r.currentStreak || 0) ? l : r);
            ['currentStreak', 'lastActiveDate', 'streakFreezes'].forEach(k => { if (lead[k] !== undefined) o[k] = lead[k]; });
            const n = newer === 'r' ? r : l;
            if (n.dailyGoals) o.dailyGoals = n.dailyGoals;
            const days = {};
            [...(r.history || []), ...(l.history || [])].forEach(h => { if (h && h.date) days[h.date] = both(h, days[h.date], newer); });
            o.history = Object.values(days).sort((x, y) => when(x.date) - when(y.date)).slice(-30);
            return o;
        },
        csmaster_daily: (l, r, newer) => {
            const o = both(l, r, newer);
            const a = when(l.lastCompleted), b = when(r.lastCompleted);
            if (a !== b) o.streak = (a > b ? l : r).streak;
            const q = when(l.challengeDate) >= when(r.challengeDate) ? l : r;
            if (q.challengeDate) { o.challengeDate = q.challengeDate; o.challengeQuestions = q.challengeQuestions; }
            if (Array.isArray(o.history)) o.history = o.history.sort((x, y) => when(x && x.date) - when(y && y.date)).slice(-30);
            return o;
        },
        // Here lower is better: fastest times, fewest moves
        csmaster_typeracer_ghost: (l, r) => {
            const o = { ...r };
            Object.keys(l).forEach(k => { o[k] = typeof o[k] === 'number' && typeof l[k] === 'number' ? Math.min(o[k], l[k]) : l[k]; });
            return o;
        },
        csmaster_memory_best: (l, r) => {
            const o = { ...r };
            Object.keys(l).forEach(k => {
                const a = l[k], b = r[k];
                o[k] = !b ? a : !a ? b : (a.moves < b.moves || (a.moves === b.moves && a.time < b.time)) ? a : b;
            });
            return o;
        }
    };
    // Choices rather than progress: the latest one counts
    const LATEST = new Set(['csmaster_app_settings', 'csmaster_user_preferences', 'csmaster_game_topic', 'csmaster_puzzle_modes', 'csmaster_leaderboard']);

    /** l: this browser's text, r: the online text. Returns the text to keep. */
    const merge = (k, l, r, newer, base) => {
        if (r === null || r === undefined) return l;
        if (l === null || l === undefined) return r;
        if (LATEST.has(k)) return newer === 'r' ? r : l;
        const a = parse(l), b = parse(r);
        if (a === null || b === null || typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return newer === 'r' ? r : l;
        const fn = MERGE[k] && isObj(a) ? MERGE[k] : both;
        const out = fn(a, b, newer, base);
        return k === 'about' || k === 'profile' ? canon(out) : JSON.stringify(out);
    };

    // ==================== SAVING AND LOADING ====================

    const touched = {};         // item -> when it last changed in this tab
    let running = null, again = false, timer = null, lastPush = 0, pausedUntil = 0;

    // XP is saved half a second after it changes: don't sync without the last answer
    const flushMemory = () => { try { if (typeof AppState !== 'undefined' && AppState.forceSave) AppState.forceSave(); } catch (e) { /* keep going with what is saved */ } };

    const skipped = (who) => {
        // Only if an account ever gets too big for one document
        let total = 0;
        const size = {};
        itemKeys().forEach(k => { const v = read(who, k); size[k] = v ? v.length : 0; total += size[k]; });
        const out = new Set();
        SPARE.forEach(k => { if (total > MAX_BYTES && size[k]) { out.add(k); total -= size[k]; } });
        if (out.size) console.warn('AccountSync: too much to save online, leaving out', [...out].join(', '));
        return out;
    };

    const PATH = (who) => `accounts/${who.uid}`;
    const stillMe = (who) => { const w = me(); return !!w && w.uid === who.uid; };

    /** Bring in what changed online. Returns the items that changed in this browser. */
    const pull = async (who, head, pulled) => {
        let meta = loadMeta(who) || freshMeta(who);
        const seen = (m, k) => (m.items[k] || [])[1];
        const want = Object.keys(head.stamps || {}).filter(k => head.stamps[k] !== seen(meta, k));
        let doc = head;
        if (want.length) {
            doc = await Cloud.get(PATH(who), { mask: ['uid', 'epoch', 'stamps', ...want.map(k => 'data.' + k)] });
            if (!doc || !stillMe(who)) return doc ? 'stop' : 'again';
            if ((doc.epoch || 0) !== (head.epoch || 0)) return 'again';
        }
        // From here to the end there is no waiting, so nothing can change half way
        flushMemory();
        meta = loadMeta(who) || meta;
        const wiped = meta.epoch !== undefined && (doc.epoch || 0) > meta.epoch;
        const data = doc.data || {};
        want.forEach(k => {
            const stamp = (doc.stamps || {})[k];
            if (stamp === undefined || stamp === seen(meta, k)) return; // another tab was faster
            const theirs = data[k] === undefined ? null : data[k];
            const mine = read(who, k);
            const known = meta.items[k];
            const changedHere = known ? sign(k, mine) !== known[0] : mine !== null;
            const newer = (touched[k] || 0) >= stamp || !touched[k] && known ? 'l' : 'r';
            const keep = wiped || !changedHere || sign(k, mine) === sign(k, theirs) ? theirs : merge(k, mine, theirs, newer, known ? meta.base : null);
            if (keep !== mine) {
                write(who, k, keep);
                if (sign(k, keep) !== sign(k, mine)) pulled.add(k);
            }
            meta.items[k] = [sign(k, theirs), stamp];
            if (k === 'profile') meta.base = counters(theirs);
        });
        if (wiped) {
            itemKeys().forEach(k => {
                if ((doc.stamps || {})[k] !== undefined || k === 'about' || k === 'profile' || read(who, k) === null) return;
                write(who, k, null);
                delete meta.items[k];
                pulled.add(k);
            });
        }
        meta.epoch = doc.epoch || 0;
        meta.up = doc._updated || head._updated || '';
        saveMeta(who, meta);
        // The page keeps XP in memory and would write its old numbers back
        if (pulled.has('profile') && typeof AppState !== 'undefined') AppState.initWithProfile((Auth.getUsers()[who.email] || {}).profile || {});
        if (pulled.has('csmaster_srs') && typeof SRSSystem !== 'undefined') SRSSystem.clearCache();
        return 'done';
    };

    /** Save online what changed here. Returns 'done', or 'again' if someone else saved first. */
    const push = async (who, exists, opts) => {
        flushMemory();
        const meta = loadMeta(who) || freshMeta(who);
        const skip = skipped(who);
        const values = {};
        itemKeys().forEach(k => {
            if (skip.has(k)) return;
            const v = read(who, k), known = meta.items[k];
            if (known ? sign(k, v) !== known[0] : v !== null) values[k] = v;
        });
        const keys = Object.keys(values);
        if (!keys.length && exists) return 'done';
        const at = now();
        const data = {}, stamps = {};
        keys.forEach(k => {
            stamps[k] = Math.max(at, ((meta.items[k] || [])[1] || 0) + 1);
            if (values[k] !== null) data[k] = values[k];
        });
        const body = { uid: who.uid, updatedAt: new Date(at).toISOString(), data, stamps };
        let res;
        try {
            if (exists) {
                // An item in the list but not in the data is removed online
                const mask = ['uid', 'updatedAt', ...keys.map(k => 'data.' + k), ...keys.map(k => 'stamps.' + k)];
                res = await Cloud.set(PATH(who), body, mask, { ifUpdated: meta.up, brief: true, keepalive: opts.keepalive });
            } else {
                res = await Cloud.set(PATH(who), { ...body, v: 1, epoch: meta.epoch || 0, createdAt: body.updatedAt }, null, { exists: false, brief: true });
            }
        } catch (e) {
            if (['precondition', 'exists', 'not-found'].includes(e.code)) return 'again';
            throw e;
        }
        lastPush = now();
        const m = loadMeta(who) || meta;
        keys.forEach(k => { m.items[k] = [sign(k, values[k]), stamps[k]]; });
        if (values.profile) m.base = counters(values.profile);
        if (m.epoch === undefined) m.epoch = 0;
        m.up = (res && res._updated) || '';
        m.at = now();
        saveMeta(who, m);
        return 'done';
    };

    /** Progress was reset here: replace the online copy, and tell other browsers to drop theirs */
    const overwrite = async (who) => {
        const head = await Cloud.get(PATH(who), { mask: ['uid', 'epoch'] });
        flushMemory();
        const at = now(), data = {}, stamps = {};
        itemKeys().forEach(k => { const v = read(who, k); if (v !== null) { data[k] = v; stamps[k] = at; } });
        const epoch = ((head && head.epoch) || 0) + 1;
        const iso = new Date(at).toISOString();
        const res = await Cloud.set(PATH(who), { uid: who.uid, v: 1, epoch, createdAt: iso, updatedAt: iso, data, stamps }, null, { brief: true });
        const m = { ...freshMeta(who), epoch, up: (res && res._updated) || '', at };
        Object.keys(data).forEach(k => { m.items[k] = [sign(k, data[k]), at]; });
        m.base = counters(data.profile);
        saveMeta(who, m);
        lastPush = now();
    };

    const work = async (opts) => {
        const who = me();
        if (!who) return { ok: false, code: state().code, changed: [] };
        const pulled = new Set();
        setCode('saving');
        const first = loadMeta(who);
        // First time for this account here: let items from before accounts were kept separate move in
        if (!first) itemKeys().forEach(k => read(who, k));
        if (first && first.resetPending) { await overwrite(who); }
        else {
            // Usually nobody else has saved since: try to save straight away
            let result = opts.push && first && first.up ? await push(who, true, opts) : 'again';
            for (let i = 0; i < 5 && result === 'again'; i++) {
                if (i > 1) await wait(150 * i + Math.random() * 300);
                const head = await Cloud.get(PATH(who), { mask: ['uid', 'epoch', 'stamps'] });
                if (!stillMe(who)) return { ok: false, code: 'guest', changed: [] };
                if (head) {
                    result = await pull(who, head, pulled);
                    if (result === 'stop') return { ok: false, code: 'guest', changed: [] };
                    if (result === 'again') continue;
                } else if (first && first.up) {
                    await Cloud.verify(); // it was online before: stop here if the account was deleted elsewhere
                }
                result = await push(who, !!head, {});
            }
            if (result === 'again') throw new Cloud.CloudError('server', 'Too many changes at once');
        }
        const m = loadMeta(who);
        if (m) { m.at = now(); saveMeta(who, m); }
        syncedAt = now();
        setCode('ok');
        if (pulled.size) refreshApp(pulled);
        return { ok: true, code: 'ok', changed: [...pulled] };
    };

    // One browser can have several tabs open: let them take turns
    const takeTurns = (fn) => {
        try {
            if (navigator.locks && navigator.locks.request) return navigator.locks.request('csmaster-sync', fn);
        } catch (e) { /* not available */ }
        return fn();
    };

    /** Bring this browser and the online copy together */
    const sync = (opts = {}) => {
        if (!me()) return Promise.resolve({ ok: false, code: state().code, changed: [] });
        if (now() < pausedUntil && !opts.force) return Promise.resolve({ ok: false, code: 'quota', changed: [] });
        if (running) { again = true; return running; }
        clearTimeout(timer); timer = null;
        // While the page is closing there is no time to wait for a turn
        running = (opts.keepalive ? work(opts) : takeTurns(() => work(opts))).catch(e => {
            const c = e && e.code;
            if (c === 'quota') { pausedUntil = now() + PAUSE_MS; setCode('quota'); }
            else if (c === 'offline') setCode('offline');
            else if (c === 'login' || c === 'connect' || c === 'auth') { setCode('login'); askAgain(); }
            else { console.warn('AccountSync:', c || '', e && e.message); setCode('error'); }
            return { ok: false, code: c || 'error', error: Cloud.explain(e), changed: [] };
        }).then(r => {
            running = null;
            if (again) { again = false; schedule(); }
            else if (!r.ok && ['offline', 'server', 'error', 'bad-request'].includes(r.code)) schedule(MIN_GAP_MS);
            return r;
        });
        return running;
    };

    const schedule = (ms) => {
        if (timer || !me()) return;
        timer = setTimeout(() => { timer = null; sync({ push: true }); }, ms || Math.max(SETTLE_MS, MIN_GAP_MS - (now() - lastPush)));
    };

    /** Something was saved in this browser */
    const touch = (key) => {
        const named = Object.keys(NAMED).find(k => key.startsWith(NAMED[k]));
        const k = key === 'csmaster_users' || key === 'csmaster_user' ? 'profile' : named || (UserStorage.PER_USER.has(key) ? key : '');
        if (!k) return;
        touched[k] = now();
        schedule();
    };

    /** Save now, for example before logging out. Waits at most ms. */
    const flush = async (ms = 4000) => {
        if (!me()) return false;
        if (running) await Promise.race([running, wait(ms)]);
        const r = await Promise.race([sync({ push: true, force: true }), wait(ms).then(() => ({ ok: false }))]);
        return !!r.ok;
    };

    // ==================== SHOWING WHAT CAME IN ====================

    const windowOpen = () => {
        if (typeof Ask !== 'undefined' && Ask.isOpen()) return true;
        return [...document.querySelectorAll('.modal-overlay, .auth-modal-overlay, .search-overlay, .game-modal, .demo-dialog-overlay, #byte-arena')]
            .some(m => m.getClientRects().length && getComputedStyle(m).visibility !== 'hidden');
    };

    const refreshApp = (items) => {
        try {
            const user = Auth.getCurrentUser();
            if (!user) return;
            const has = (k) => items.has(k);
            if (has('about')) {
                const s = Auth.getSession();
                if (s && s.accountType !== user.accountType) {
                    localStorage.setItem(Auth.SESSION_KEY, JSON.stringify({ ...s, accountType: user.accountType }));
                    if (typeof App !== 'undefined' && App.updateTeacherNav) App.updateTeacherNav();
                }
            }
            if (has('profile') && typeof AppState !== 'undefined') {
                AppState.updateNavStats();
                if (typeof SettingsView !== 'undefined') SettingsView.applyAllSettings();
            }
            if (has('csmaster_timer') && typeof StudyTimer !== 'undefined' && !StudyTimer.isRunning) StudyTimer.init();
            if (typeof EventBus !== 'undefined') EventBus.emit('account:loaded', [...items]);
            // Draw the page again, unless that would interrupt something
            const busy = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
            const route = Router.getCurrentRoute();
            if (!busy && !windowOpen() && ['home', 'profile', 'analytics', 'games'].includes(route)) Router.navigate(route, {}, false);
        } catch (e) {
            console.warn('AccountSync: could not refresh the page', e);
        }
    };

    // ==================== GOING ONLINE ====================

    /** First login in this browser: put the online copy in place before the page loads it */
    const adopt = (email, uid, username, doc) => {
        const who = { email, uid, username };
        const stamps = (doc && doc.stamps) || {}, data = (doc && doc.data) || {};
        const m = { ...freshMeta(who), epoch: (doc && doc.epoch) || 0, up: (doc && doc._updated) || '', at: now() };
        Object.keys(stamps).forEach(k => {
            const v = data[k] === undefined ? null : data[k];
            if (k !== 'about' && k !== 'profile') write(who, k, v);
            m.items[k] = [sign(k, v), stamps[k]];
        });
        m.base = counters(data.profile);
        saveMeta(who, m);
    };

    /** A new account: make its online copy straight away, so its username is safe */
    const createOnline = async (user, a) => {
        const who = { email: user.email, uid: a.uid, username: user.username };
        const at = now(), iso = new Date(at).toISOString();
        const data = { about: read(who, 'about'), profile: read(who, 'profile') };
        const stamps = { about: at, profile: at };
        await Cloud.set(PATH(who), { uid: a.uid, v: 1, epoch: 0, createdAt: iso, updatedAt: iso, data, stamps }, null, { as: a, exists: false, brief: true });
    };

    let asking = false;
    /**
     * Ask for the password and save the account online (or log in again).
     * Returns true once the account is online.
     */
    const connect = async (opts = {}) => {
        const user = Auth.getCurrentUser();
        if (!user) { if (typeof AuthModal !== 'undefined') AuthModal.show('login'); return false; }
        const st = state().code;
        if (st === 'off') return false;
        if (st !== 'device' && st !== 'login') return true;
        if (asking) return false;
        asking = true;
        try {
            const back = st === 'login';
            const typed = await Ask.prompt({
                title: back ? 'Log in again' : 'Log in from any browser',
                icon: back ? 'fa-key' : 'fa-cloud-arrow-up',
                message: `${opts.why ? opts.why + '\n\n' : ''}${back
                    ? `Type the password for ${user.email} to keep saving your progress online. If you changed it in another browser, use the new one.`
                    : `Right now your account is only saved in this browser. Type your password once to save it online. Then you can log in with ${user.email} on any phone or computer.`}`,
                type: 'password', user: user.email, label: 'Password', placeholder: 'Your password',
                ok: back ? 'Log in' : 'Save it online', cancel: 'Not now', busy: 'One moment…',
                check: async (pw) => { const r = await Auth.goOnline(pw); return r.success ? '' : r.error; }
            });
            if (typed === null) {
                try { UserStorage.raw.set(LATER_KEY + user.email, String(now())); } catch (e) { /* ask again next time */ }
                return false;
            }
        } finally {
            asking = false;
        }
        owner = user.email;
        setCode('saving');
        const r = await sync({ force: true });
        if (typeof Toast !== 'undefined') {
            Toast.show(r.ok ? `Saved online. You can now log in with ${user.email} in any browser.` : 'Your account is online. Your progress will be saved as soon as the connection is back.', r.ok ? 'success' : 'info', 7000);
        }
        if (typeof Classroom !== 'undefined') Classroom.refresh({ force: true }).catch(() => {});
        try { if (typeof EventBus !== 'undefined') EventBus.emit('account:sync', state()); } catch (e) { /* optional */ }
        return true;
    };

    // Offer it once the page has settled, and not again for a few days after "Not now"
    const offer = (delay) => setTimeout(() => {
        const user = Auth.getCurrentUser();
        const st = state().code;
        if (!user || (st !== 'device' && st !== 'login')) return;
        const later = Number(UserStorage.raw.get(LATER_KEY + user.email)) || 0;
        if (st === 'device' && now() - later < 3 * 86400e3) return;
        if (windowOpen()) { offer(5000); return; }
        connect();
    }, delay);
    let askedAgain = false;
    const askAgain = () => { if (!askedAgain) { askedAgain = true; offer(1500); } };

    /** Settings → "Reset my progress": the online copy must follow */
    const reset = async () => {
        const who = me();
        if (!who) return true;
        const m = loadMeta(who) || freshMeta(who);
        m.resetPending = true;
        saveMeta(who, m);
        if (running) await running;
        return (await sync({ force: true })).ok;
    };

    /** Delete everything this account has online, then the online account itself */
    const deleteOnline = async (password) => {
        const email = UserStorage.account();
        const a = await Cloud.logIn(email, password); // proves it's them
        Cloud.remember(email, a);
        const uid = a.uid;
        const quietly = (p) => p.catch(e => { if (['offline', 'server', 'quota'].includes(e.code)) throw e; });
        const taught = await Cloud.where('classrooms', 'teacherUid', uid);
        for (const c of taught) await Classroom.eraseClass(Cloud, c.code || c._id);
        const u = await Cloud.get(`users/${uid}`);
        const codes = u ? [...new Set([u.classCode, ...(Array.isArray(u.requests) ? u.requests : [])].filter(Boolean))] : [];
        const work = [];
        for (const cls of codes) {
            const list = u.classCode === cls ? await Cloud.list(`classrooms/${cls}/assignments`).catch(() => []) : [];
            list.forEach(x => work.push(`classrooms/${cls}/assignments/${x._id}/results/${uid}`));
            work.push(`classrooms/${cls}/requests/${uid}`, `classrooms/${cls}/members/${uid}`);
        }
        await Cloud.remove(`accounts/${uid}`); // first: the rules then let the rest go without a teacher
        for (const path of work) await quietly(Cloud.remove(path));
        await quietly(Cloud.remove(`users/${uid}`));
        await Cloud.deleteUser(a);
        Cloud.forget(email);
        return true;
    };

    // ==================== START ====================

    let bound = false, hiddenAt = 0;
    const bind = () => {
        if (bound) return;
        bound = true;
        UserStorage.onChange(touch);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                hiddenAt = now();
                if (timer) sync({ push: true, keepalive: true });
            } else if (hiddenAt && now() - hiddenAt > AWAY_MS) sync();
        });
        window.addEventListener('pagehide', () => { if (timer) sync({ push: true, keepalive: true }); });
        window.addEventListener('online', () => { if (code === 'offline') sync(); });
    };

    /** Called once when the page starts. Resolves when the news is in (or after a few seconds). */
    const start = () => {
        owner = UserStorage.account() || '';
        bind();
        const st = state().code;
        if (st === 'device' || st === 'login') { offer(1800); return Promise.resolve(); }
        if (!me()) return Promise.resolve();
        const m = loadMeta(me());
        syncedAt = (m && m.at) || 0;
        return Promise.race([sync(), wait(BOOT_WAIT_MS)]);
    };

    return {
        start, sync, flush, touch, state, connect, reset, deleteOnline,
        canGoOnline, adopt, createOnline,
        _merge: merge, _read: read, _keys: itemKeys, _meta: () => { const w = me(); return w && loadMeta(w); }
    };
})();
