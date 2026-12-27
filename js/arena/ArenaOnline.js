/**
 * ArenaOnline.js - Byte Arena lobbies, to play with friends.
 *
 * Somebody makes a lobby and shares its code (or a link). Friends join as guests:
 * Firebase gives each device an anonymous ID, so nobody needs an account or an
 * email. Everything goes through the project's free Realtime Database:
 *
 *   arena/{CODE}/info        host, mode, level, stage (lobby | play), round, at
 *   arena/{CODE}/who/{id}    n: name, b: robot, p: paint and modules, t: team, r: round it is ready for, at
 *   arena/{CODE}/deal        who plays which robot in this match (from ArenaRules.deal)
 *   arena/{CODE}/s/{a to j}  where everything is, from the host (ArenaShare.js)
 *   arena/{CODE}/i/{id}      what a friend presses
 *   arena/{CODE}/gone        when the host's connection dropped
 *
 * The host's device deletes all of it when the lobby closes. database.rules.json
 * says who may change what: only the host runs the lobby, and friends can only
 * write their own lines. There is no chat, and names are usernames or robot names.
 *
 * Phones put a page to sleep while its owner is in another app, for example to send
 * the code. So a lobby waits 10 minutes for its host, and a match 20 seconds. After
 * that a friend's device may delete it. If nobody was there to do that, the host's
 * device does it the next time the game opens (tidy).
 *
 * This speaks the database's own WebSocket language directly, so the page doesn't
 * have to download Google's library.
 */
const ArenaOnline = (() => {
    'use strict';
    const { ROBOTS, MODES, LEVELS, MAPS, NAMES, PARTS, cleanMods } = ArenaData;
    const SIZE = Object.fromEntries(Object.entries(MODES).map(([id, m]) => [id, { teams: 6, free: 8, coop: 3, storm: 3 }[m.kind]])), VERSION = 3, SLOTS = 'abcdefghij', LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const GUEST = 'guest_player', NAME = 'guest_nickname';     // for this device only: not part of anyone's account
    const pick = (a) => a[Math.floor(Math.random() * a.length)], wait = (ms) => new Promise(r => setTimeout(r, ms));
    const cfg = () => (typeof CLOUD_CONFIG !== 'undefined' && CLOUD_CONFIG) || {}, hosts = () => cfg().hosts || {};
    const possible = () => !!(cfg().apiKey && cfg().databaseURL && typeof WebSocket === 'function');
    class Trouble extends Error { constructor(code) { super(code); this.code = code; } }

    // ---------- a guest ID for this device ----------
    const keep = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } return v === undefined ? null : v; };
    let guest = keep(GUEST);
    const post = async (url, body, form) => {
        let r, j;
        try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(body).toString() : JSON.stringify(body) }); j = await r.json(); } catch (e) { throw new Trouble('offline'); }
        if (!r.ok) throw new Trouble(/ADMIN_ONLY|OPERATION_NOT_ALLOWED|CONFIGURATION/.test((j.error && j.error.message) || '') ? 'off' : r.status === 429 ? 'full' : 'login');
        return j;
    };
    const login = async () => {
        const key = encodeURIComponent(cfg().apiKey), soon = Date.now() + 5 * 60000;
        if (guest && guest.id && guest.until > soon) return guest;
        if (guest && guest.again) {
            try { const r = await post(`${hosts().token || 'https://securetoken.googleapis.com/v1'}/token?key=${key}`, { grant_type: 'refresh_token', refresh_token: guest.again }, true); return (guest = keep(GUEST, { ...(r.user_id === guest.id && guest), id: r.user_id, token: r.id_token, again: r.refresh_token, until: Date.now() + Number(r.expires_in) * 1000 })); }
            catch (e) { if (e.code === 'offline') throw e; }
        }
        const r = await post(`${hosts().identity || 'https://identitytoolkit.googleapis.com/v1'}/accounts:signUp?key=${key}`, { returnSecureToken: true });
        return (guest = keep(GUEST, { id: r.localId, token: r.idToken, again: r.refreshToken, until: Date.now() + Number(r.expiresIn) * 1000 }));
    };
    // Which lobby this device made, until it is closed properly
    const note = (code, when = Date.now()) => { if (guest) { const { lobby, seen, ...rest } = guest; guest = keep(GUEST, code ? { ...rest, lobby: code, seen: when } : rest); } };
    // The name friends see: your username, or a robot name you can change for another one
    const username = () => { try { const u = typeof Auth !== 'undefined' && Auth.getCurrentUser && Auth.getCurrentUser(); return u && /^[A-Za-z0-9_ ]{2,20}$/.test(u.username || '') ? u.username : ''; } catch (e) { return ''; } };
    const nickname = (fresh) => { let n = keep(NAME); if (fresh || !/^[A-Za-z]{3,10} \d{2}$/.test(n || '')) n = keep(NAME, `${pick(NAMES)} ${10 + Math.floor(Math.random() * 90)}`); return n; };
    const name = () => username() || nickname();

    // ---------- the connection ----------
    let ws = null, asked = 0, answers = new Map(), ears = new Map(), beat = 0, wanted = false, up = false, retry = 0, skew = 0, turn = 0, trying = false, soon = 0, stop = null;
    const address = () => { const u = new URL(cfg().databaseURL); return hosts().live || `wss://${u.host}/.ws?v=5&ns=${u.host.split('.')[0]}`; };
    const raw = (o) => {
        const t = JSON.stringify(o);
        if (t.length <= 16384) { ws.send(t); return; }
        const n = Math.ceil(t.length / 16384); ws.send(String(n)); for (let i = 0; i < n; i++) ws.send(t.slice(i * 16384, (i + 1) * 16384));      // long messages go in pieces
    };
    const ask = (a, b) => new Promise((ok, fail) => { if (!ws || ws.readyState !== 1) { fail(new Trouble('offline')); return; } const r = ++asked; answers.set(r, { ok, fail }); raw({ t: 'd', d: { r, a, b } }); });
    const quietly = (p) => p.catch(() => {});
    const put = (p, d) => ask('p', { p: `/${p}`, d }), change = (p, d) => ask('m', { p: `/${p}`, d }), later = (p, d) => ask('o', { p: `/${p}`, d }), NOW = { '.sv': 'timestamp' }, serverNow = () => Date.now() + skew;
    const listen = async (p, fn) => { ears.set(p, { fn, value: null }); await ask('q', { p: `/${p}`, h: '' }); };
    const unlisten = (p) => { if (ears.delete(p)) quietly(ask('n', { p: `/${p}` })); };
    const hear = (p, d, part) => {
        if (part) { Object.entries(d || {}).forEach(([k, v]) => hear(`${p}/${k}`, v)); return; }       // several places at once: one by one
        ears.forEach((ear, at) => {
            if (p !== at && !p.startsWith(`${at}/`)) return;
            const way = p === at ? [] : p.slice(at.length + 1).split('/');
            if (!way.length) ear.value = d;
            else {
                if (!ear.value || typeof ear.value !== 'object') ear.value = {};
                let o = ear.value; for (const k of way.slice(0, -1)) o = o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {};
                const k = way[way.length - 1]; if (d === null) delete o[k]; else o[k] = d;
                if (!Object.keys(ear.value).length) ear.value = null;
            }
            ear.fn(ear.value, way, d);
        });
    };
    const mute = (s) => { s.onclose = s.onerror = s.onmessage = null; try { s.close(); } catch (e) { /* closed already */ } };
    const connect = async () => {
        const my = turn, who = await login(); if (my !== turn) throw new Trouble('old');
        await new Promise((ok, fail) => {
            let pieces = 0, text = '', done = false; const s = new WebSocket(address()), end = (code) => { if (!done) { done = true; clearTimeout(slow); fail(new Trouble(code)); } }, slow = setTimeout(() => { end('offline'); s.close(); }, 12000);
            ws = s; stop = end;
            s.onmessage = async (m) => {
                let t = m.data;
                if (pieces) { text += t; if (--pieces) return; t = text; text = ''; } else if (/^\d{1,6}$/.test(t)) { pieces = Number(t); return; }
                let o; try { o = JSON.parse(t); } catch (e) { return; }
                if (o.t === 'c') {
                    if (o.d.t === 'h') { skew = o.d.d.ts - Date.now(); try { await ask('auth', { cred: who.token }); clearTimeout(slow); if (guest.bad) { delete guest.bad; keep(GUEST, guest); } if (!done) { done = true; ok(); } }
                        catch (e) {         // refused: ask for a new pass for the same ID, and if that is refused too, start with a new ID. A dropped connection changes nothing
                            const no = e.code !== 'offline' && e.code !== 'old'; if (no) guest = keep(GUEST, guest && !guest.bad ? { ...guest, until: 0, bad: 1 } : null);
                            end(no ? 'login' : e.code); s.close();
                        } }
                    else if (o.d.t === 'r' || o.d.t === 's' || o.d.t === 'e') s.close();
                } else if (o.t === 'd') {
                    const d = o.d;
                    if (d.r) { const a = answers.get(d.r); answers.delete(d.r); if (a) { if (d.b.s === 'ok') a.ok(d.b.d); else a.fail(new Trouble(d.b.s === 'permission_denied' ? 'no' : d.b.s)); } }
                    else if (d.a === 'd' || d.a === 'm') hear(d.b.p, d.b.d, d.a === 'm');
                }
            };
            s.onclose = s.onerror = () => { clearTimeout(slow); end('offline'); if (ws === s) dropped(); };
        });
        clearInterval(beat); beat = setInterval(() => { if (ws && ws.readyState === 1) ws.send('0'); }, 30000);
    };
    const dropped = () => {
        ws = null; up = false; clearInterval(beat); answers.forEach(a => a.fail(new Trouble('offline'))); answers.clear();
        if (!wanted || trying) return;              // while it is trying already, go() decides what is next
        tell('net'); clearTimeout(soon); soon = setTimeout(go, 400);
    };
    // Try again for about half a minute, or for as long as the page is in the background
    const go = async () => {
        if (!wanted || up || trying) return;
        const my = turn; trying = true; clearTimeout(soon);
        try { await connect(); await again(); if (my !== turn) return; up = true; retry = 0; }
        catch (e) {
            if (my !== turn) return;
            const s = ws; ws = null; if (s) mute(s);
            if (e.code === 'closed' || e.code === 'no') { trying = false; lost(e.code === 'closed' || L.host ? 'closed' : 'removed'); return; }
            if (++retry > 9 && !document.hidden) { trying = false; lost('offline'); return; }
            soon = setTimeout(go, Math.min(5000, 500 * 1.6 ** Math.min(retry, 9)));
        } finally { if (my === turn) trying = false; }
        tell('net');
    };
    // The page was in the background, or the internet came back: does the other side still answer?
    const wake = async () => {
        if (!wanted) return;
        if (L.host && mine) note(L.code); retry = 0;
        if (!up) { go(); return; }
        const s = ws; try { await Promise.race([leaveWord(), wait(4000).then(() => { throw new Trouble('offline'); })]); } catch (e) { if (s && ws === s) { mute(s); dropped(); } }
    };
    const shut = () => { wanted = false; up = false; trying = false; turn++; clearTimeout(soon); clearInterval(beat); ears.clear(); answers.forEach(a => a.fail(new Trouble('old'))); answers.clear(); const s = ws, e = stop; ws = stop = null; if (s) mute(s); if (e) e('old'); };

    // ==================== THE LOBBY ====================
    const L = { code: '', host: false, me: '', info: null, people: [], deal: null, gone: 0 };
    let fn = () => {}, mine = null, slot = 0, waitGone = 0, last = '';
    const tell = (what, x) => { try { fn(what, x); } catch (e) { console.error('Byte Arena lobby:', e); } };
    const at = (p = '') => `arena/${L.code}${p ? `/${p}` : ''}`;
    // Paint, modules, trail and knockout effect share one number: 1.3642 is paint 1 with modules 3 and 6, trail 4 and effect 2
    const TRAILS = ArenaRoad.TRAIL_IDS, BURSTS = ArenaRoad.BURST_IDS;
    const look1 = (o) => { const [a = 0, b = 0] = cleanMods(o.mods).map(m => PARTS.indexOf(m) + 1); return ((Number(o.paint) || 0) * 10000 + (a * 10 + b) * 100 + (TRAILS.indexOf(o.trail) + 1) * 10 + BURSTS.indexOf(o.burst) + 1) / 10000; };
    const read1 = (p) => { const n = Math.round((Number(p) || 0) * 10000), paint = Math.floor(n / 10000), m = Math.floor(n / 100) % 100; return { paint: [0, 1, 2, 3].includes(paint) ? paint : 0, mods: cleanMods([PARTS[Math.floor(m / 10) - 1], PARTS[m % 10 - 1]]), trail: TRAILS[Math.floor(n / 10) % 10 - 1] || '', burst: BURSTS[n % 10 - 1] || '' }; };
    const profile = (o) => ({ n: name(), b: ROBOTS[o.bot] ? o.bot : 'ping', p: look1(o) });

    // Other people's devices wrote this, so only what is expected gets through
    const cleanInfo = (i) => (i && typeof i === 'object' && typeof i.host === 'string' ? { host: i.host, mode: MODES[i.mode] ? i.mode : 'gems', level: LEVELS[i.level] ? i.level : 'normal', stage: i.stage === 'play' ? 'play' : 'lobby', round: Number(i.round) || 0, v: Number(i.v) || 1 } : null);
    const cleanPeople = (w) => Object.entries(w && typeof w === 'object' ? w : {}).filter(([, p]) => p && typeof p === 'object').map(([id, p]) => ({ id, name: /^[A-Za-z0-9_ ]{2,20}$/.test(p.n) ? p.n : 'Friend', bot: ROBOTS[p.b] ? p.b : 'ping', ...read1(p.p), team: p.t === 1 ? 1 : 0, ready: Number(p.r) || 0, at: Number(p.at) || 0 }))
        .sort((a, b) => (b.id === L.info?.host) - (a.id === L.info?.host) || a.at - b.at || (a.id < b.id ? -1 : 1)).slice(0, 12);
    const cleanDeal = (t) => {
        try {
            const d = JSON.parse(t); if (!MODES[d.mode] || !Array.isArray(d.seats) || (d.mode === 'storm' ? !d.seats.length || d.seats.length > SIZE.storm : d.seats.length !== SIZE[d.mode])) return null;
            return { round: Number(d.round) || 0, mode: d.mode, level: LEVELS[d.level] ? d.level : 'normal', map: Math.abs(Math.floor(Number(d.map) || 0)) % MAPS[d.mode].length, bug: Math.max(1, Math.min(20, Number(d.bug) || 1)), seats: d.seats.map(s => ({ key: String(s.key || ''), name: /^[A-Za-z0-9_ ]{2,20}$/.test(s.name) ? s.name : 'Friend', bot: ROBOTS[s.bot] ? s.bot : 'ping', paint: [0, 1, 2, 3].includes(s.paint) ? s.paint : 0, mods: cleanMods(s.mods), trail: TRAILS.includes(s.trail) ? s.trail : '', burst: BURSTS.includes(s.burst) ? s.burst : '', team: s.team | 0, spot: [Number(s.spot?.[0]) || 3, Number(s.spot?.[1]) || 3] })) };
        } catch (e) { return null; }
    };

    // How long friends wait for a host who dropped out: a little longer than in database.rules.json, so that then
    // their device may delete what is left
    const patience = (info) => (info && info.stage === 'play' ? 21000 : 605000), tooLate = () => !!L.gone && serverNow() - L.gone > patience(L.info) - 1500;
    const away = () => {
        clearTimeout(waitGone); if (!L.gone || L.host) return;
        waitGone = setTimeout(async () => { if (!L.gone) return; if (up) await Promise.race([quietly(put(at(), null)), wait(1500)]); lost('gone'); }, Math.max(0, L.gone + patience(L.info) - serverNow()));
    };
    const listenAll = async () => {
        await listen(at('info'), (v) => {
            const was = L.info; L.info = cleanInfo(v);
            if (!L.info && was) { if (!L.host) lost(tooLate() ? 'gone' : 'closed'); else L.info = was; return; }
            away();
            L.people = cleanPeople(ears.get(at('who'))?.value); tell('lobby');
        });
        await listen(at('who'), (v) => {
            L.people = cleanPeople(v);
            if (mine && !L.host && L.info && up && !L.people.some(p => p.id === L.me) && ears.get(at('who'))?.sure) { lost('removed'); return; }
            const e = ears.get(at('who')); if (e && L.people.some(p => p.id === L.me)) e.sure = true;
            tell('lobby');
        });
        if (L.host) await listen(at('i'), (v, way, d) => { if (way.length === 1 && typeof d === 'string') tell('press', { key: way[0], text: d }); });
        else {
            await listen(at('gone'), (v) => { L.gone = Number(v) || 0; away(); tell('net'); });
            await listen(at('deal'), (v) => { L.deal = v ? cleanDeal(v) : null; tell(L.deal ? 'deal' : 'over', L.deal); });
            await listen(at('s'), (v, way, d) => { if (way.length === 1 && typeof d === 'string') tell('text', d); });
        }
    };
    // What the server does if we vanish. The host's positions and everybody's keys are no use to anyone after that
    const leaveWord = () => (L.host ? ask('om', { p: `/${at()}`, d: { gone: NOW, s: null, i: null } }) : Promise.all([later(at(`who/${L.me}`), null), later(at(`i/${L.me}`), null)]));
    const look = async (code) => { let v = null; const p = `arena/${code}/info`; await listen(p, (x) => { v = cleanInfo(x); }); unlisten(p); return v; };
    const fresh = (o, more) => ({ info: { host: L.me, mode: MODES[o.mode] ? o.mode : 'gems', level: LEVELS[o.level] ? o.level : 'normal', stage: o.stage || 'lobby', round: o.round || 0, at: NOW, v: VERSION }, who: { [L.me]: { ...mine, at: NOW } }, ...more });
    // After the connection came back: say who we are again, then carry on listening
    const again = async () => {
        const list = [...ears]; ears.clear(); const info = await look(L.code);
        if (!L.host) { if (!info) throw new Trouble('closed'); await put(at(`who/${L.me}`), { ...mine, at: NOW }); }
        else if (info && info.host === L.me) await put(at('gone'), null);
        else if (info) throw new Trouble('closed');
        else await put(at(), fresh(L.info, L.deal && { deal: JSON.stringify(L.deal) }));        // deleted while this device slept: open it again with the same code
        await leaveWord();
        for (const [p, e] of list) await listen(p, e.fn);
    };
    const lost = (why) => { if (!L.code) return; last = L.code; if (L.host) note(why === 'closed' ? '' : L.code); forget(); tell('lost', why); };
    const forget = () => { clearTimeout(waitGone); shut(); Object.assign(L, { code: '', host: false, info: null, people: [], deal: null, gone: 0 }); mine = null; };

    // Every time somebody makes or joins a lobby. If they change their mind meanwhile, "turn" has moved on and the old one stops
    const begin = async (code, work) => {
        if (!possible()) throw new Trouble('off');
        forget(); const my = turn; wanted = trying = true; retry = 0;
        try {
            await connect(); up = true; trying = false; L.me = guest.id;
            const old = guest.lobby; if (old && old !== code) { try { await put(`arena/${old}`, null); } catch (e) { if (e.code !== 'no') throw e; } note(''); }        // the last one wasn't closed properly
            const r = await work(); if (my !== turn) throw new Trouble('old'); return r;
        } catch (e) { if (my !== turn) throw new Trouble('old'); forget(); throw e; }
    };
    // Your own lobby, after the page was loaded again (phones do that to pages in the background)
    const resume = async (code, o) => {
        L.code = code; L.host = true; mine = { ...profile(o), t: 0 };
        await change(at(), { 'info/stage': 'lobby', deal: null, s: null, i: null, gone: null, [`who/${L.me}`]: { ...mine, at: NOW } });
        note(code); await leaveWord(); await listenAll(); return code;
    };
    const make = (o, old = '') => begin(old, async () => {
        if (old) { const info = await look(old); if (info && info.host === L.me) return resume(old, o); }
        for (let i = 0; i < 6; i++) {
            L.code = old && !i ? old : Array.from({ length: 5 }, () => pick([...LETTERS])).join(''); L.host = true; mine = { ...profile(o), t: 0 };
            try { await put(at(), fresh(o)); } catch (e) { if (e.code === 'no') continue; throw e; }        // that code is taken: try another
            note(L.code); await leaveWord(); await listenAll(); return L.code;
        }
        throw new Trouble('busy');
    });
    // A lobby this device made and didn't close: its code, if friends may still be waiting there
    const left = () => (possible() && !wanted && guest && guest.lobby && Date.now() - guest.seen < 600000 ? guest.lobby : '');
    const tidy = () => (possible() && !wanted && guest && guest.lobby ? quietly(begin('', async () => { forget(); })) : Promise.resolve());
    const tidyCode = (t) => { const s = String(t || ''), m = s.match(/[?&#]join=([^&#\s]+)/i); return (m ? m[1] : s).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[01IO]/g, (c) => ({ 0: 'O', 1: 'I' }[c] || c)); };
    const join = (typed, o) => {
        const code = tidyCode(typed);
        if (code.length !== 5 || [...code].some(c => !LETTERS.includes(c))) return Promise.reject(new Trouble('code'));
        return begin(code, async () => {
            const info = await look(code); if (!info) throw new Trouble('none');
            if (info.host === L.me) return resume(code, o);
            if (info.v !== VERSION) throw new Trouble('version');
            L.code = code; L.host = false; L.info = info; let who = null;
            await listen(at('gone'), (v) => { L.gone = Number(v) || 0; }); if (tooLate()) { await quietly(put(at(), null)); throw new Trouble('none'); }
            await listen(at('who'), (v) => { who = v; }); const now = cleanPeople(who).filter(p => p.id !== L.me);
            if (now.length >= 8 || (now.length >= SIZE[info.mode] && info.mode !== 'bugs') || (info.mode === 'bugs' && now.length >= 6)) throw new Trouble('fullLobby');
            const n = [0, 1].map(t => now.filter(p => p.team === t).length);
            mine = { ...profile(o), t: n[1] < n[0] ? 1 : 0 };
            ['gone', 'who'].forEach(p => unlisten(at(p)));
            try { await put(at(`who/${L.me}`), { ...mine, at: NOW }); } catch (e) { throw e.code === 'no' ? new Trouble('banned') : e; }
            await leaveWord(); await listenAll(); return code;
        });
    };
    const leave = async () => {
        if (!L.code) { forget(); return; }
        const my = turn, drop = (p) => quietly(ask('oc', { p: `/${at(p)}`, d: null }));        // what the server would have done if we had just vanished
        wanted = false; mine = null;            // from here on, nothing brings the lobby back
        if (L.host) note(up ? '' : L.code, 0);          // without a connection it can't be deleted now: the next time the game opens
        try { if (up) { if (L.host) { drop(); await Promise.race([put(at(), null), wait(2500)]); } else await Promise.race([Promise.all([put(at(`who/${L.me}`), null), put(at(`i/${L.me}`), null)]), wait(2500)]); } } catch (e) { /* the connection is gone, and the server tidies up */ }
        if (my === turn) forget();
    };
    // Your own line: { bot, paint } or { team }, and "ready" once this round's map is built
    const me = (o) => {
        if (!mine || !L.code) return Promise.resolve();
        const d = {}; if (o.bot !== undefined) Object.assign(d, profile(o)); if (o.team !== undefined) d.t = o.team ? 1 : 0; if (o.ready !== undefined) d.r = o.ready;
        Object.assign(mine, d); return quietly(change(at(`who/${L.me}`), d));
    };
    // The host's buttons
    const set = (o) => (L.host ? quietly(change(at('info'), o)) : Promise.resolve());
    const start = (deal) => { L.deal = deal; slot = 0; return change(at(), { deal: JSON.stringify(deal), s: null, i: null, 'info/stage': 'play', 'info/round': deal.round }); };
    const finish = () => { L.deal = null; return quietly(change(at(), { deal: null, s: null, i: null, 'info/stage': 'lobby' })); };
    const remove = (id) => (L.host && id !== L.me ? quietly(change(at(), { [`ban/${id}`]: true, [`who/${id}`]: null, [`i/${id}`]: null })) : Promise.resolve());
    const share = (text) => { if (up) quietly(put(at(`s/${SLOTS[slot++ % 10]}`), text)); };
    const press = (text) => { if (up) quietly(put(at(`i/${L.me}`), text)); };

    const WHY = {
        old: '', off: 'Playing with friends isn\'t switched on yet.', offline: 'You\'re offline. Playing with friends needs the internet, but you can still play against the computer.', login: 'Something went wrong. Please try again.', full: 'Lots of people are playing right now. Try again in a few minutes.',
        code: 'Codes have 5 letters and numbers, like K7MP2.', none: 'There\'s no lobby with that code. Check it with your friend.', fullLobby: 'That lobby is full.', version: 'One of you has an older version of the game. Reload the page on both devices, then try again.', banned: 'You can\'t join this lobby.', busy: 'Something went wrong. Please try again.', closed: 'The lobby was closed.', gone: 'The friend who made the lobby lost their connection.', removed: 'You\'re no longer in the lobby.'
    };
    const explain = (e) => WHY[typeof e === 'string' ? e : e && e.code] || WHY.login;
    const link = () => `${typeof location !== 'undefined' && /^https?:$/.test(location.protocol) ? location.origin : 'https://csmasterpro.lol'}/arena/?join=${L.code}`;

    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); else if (L.host && mine) note(L.code); });
        window.addEventListener('online', wake);
    }
    return { L, SIZE, possible, make, join, leave, left, tidy, me, set, start, finish, remove, share, press, explain, link, tidyCode, name, username, nickname, watch: (f) => { fn = f || (() => {}); }, get up() { return up; }, get last() { return last; }, _test: { put, drop: () => { if (ws) ws.close(); }, forgetGuest: () => { guest = keep(GUEST, null); }, get guest() { return guest; } } };
})();
