/**
 * ByteArena.js - the way into "Byte Arena", the secret game.
 *
 * No questions here: it's a break, so it gives no XP and isn't counted with
 * the revision games. It isn't listed anywhere: see "secret way in" below.
 *
 * This file is small because every page loads it. The game itself is in
 * js/arena/ and only downloads when somebody opens it:
 *
 *   ArenaData     robots, modes, maps and colours
 *   ArenaRules    how it plays: moving, shooting, computer players, scores
 *   ArenaStorm    the rules of Outbreak: waves of malware and upgrades
 *   ArenaMalware  what the malware looks like
 *   ArenaRoad     leagues, rewards and quests
 *   ArenaMenus    the screens for those, and the upgrade cards
 *   ArenaFloor    draws the floors
 *   ArenaModels   the 3D robots and objects
 *   ArenaWorld    the 3D maps
 *   ArenaEffects  shots, explosions and sparks
 *   ArenaView     the camera, the lights and how robots move
 *   ArenaFlat     a simple flat view, for computers that can't show 3D. It uses
 *                 pictures of the 3D robots: the three flat-*.webp files
 *   ArenaWords    health bars, names and numbers on top of the picture
 *   ArenaSound    sounds and music
 *   ArenaPad      joysticks on the screen, and game controllers
 *   ArenaShare    one match on several devices
 *   ArenaOnline   lobbies, to play with friends
 *   ArenaGame     the window: menus, keys, the lobby and results
 *   three.min     the three.js 3D library (MIT licence)
 *
 * All robots, names, maps, drawings, sounds and tunes are original.
 */
const ByteArena = (() => {
    'use strict';

    // ---------- loading the game ----------
    const HERE = ((document.currentScript || {}).src || '').replace(/[^/]*\/[^/]*$/, '') + 'arena/';
    const COMMON = ['ArenaData', 'ArenaStorm', 'ArenaRules', 'ArenaRoad', 'ArenaMalware', 'ArenaFloor', 'ArenaWords', 'ArenaMenus', 'ArenaSound', 'ArenaPad', 'ArenaShare', 'ArenaOnline'], FULL = ['three.min', 'ArenaModels', 'ArenaWorld', 'ArenaEffects', 'ArenaView'], SIMPLE = ['ArenaFlat'];
    const loaded = new Set();
    let box = null;             // the loading screen, while it is showing

    const url = (name) => `${HERE}${name}.js?v=${window.APP_VERSION || 1}`;
    const add = (name) => new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = url(name); s.onload = () => { loaded.add(name); ok(); }; s.onerror = () => { s.remove(); fail(new Error(`${name} did not load`)); };
        document.head.appendChild(s);
    });
    // They all start downloading at once, but run one after another, because each one needs the ones before it
    const get = async (names, tell) => {
        const need = names.filter(n => !loaded.has(n));
        need.forEach(n => { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = url(n); l.onload = l.onerror = () => l.remove(); document.head.appendChild(l); });
        for (let i = 0; i < need.length; i++) { await add(need[i]); tell((i + 1) / need.length); }
    };
    const isOpen = () => { try { return ArenaGame.isOpen; } catch (e) { return false; } };
    // 3D needs WebGL 2 on a real graphics chip. Somebody who picked a 3D picture in Settings gets it either way
    const look = () => { try { return JSON.parse(localStorage.getItem('csmaster_arena_picture')) || 'auto'; } catch (e) { return 'auto'; } };
    const can3D = () => {
        if (look() === 'flat') return false;
        try {
            const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: look() === 'auto' });
            if (!gl) return false;
            const end = gl.getExtension('WEBGL_lose_context'); if (end) end.loseContext();
            return true;
        } catch (e) { return false; }
    };

    const wait = () => {
        box = document.createElement('div');
        box.id = 'byte-arena-loading'; box.className = 'no-icons';
        box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Byte Arena');
        box.innerHTML = `<style>#byte-arena-loading{position:fixed;inset:0;z-index:10040;display:grid;place-content:center;justify-items:center;gap:20px;padding:24px;background:#3a2f94;color:#fff;font:17px/1.4 "Hanken Grotesk",system-ui,sans-serif;text-align:center}#byte-arena-loading b{font:400 40px/1 "Russo One","Arial Black",sans-serif}#byte-arena-loading i{display:block;width:min(300px,70vw);height:22px;border:4px solid #171b38;border-radius:10px;background:#231d5a;overflow:hidden}#byte-arena-loading i::before{content:"";display:block;height:100%;width:var(--v,6%);background:#ffd23f;transition:width .25s}#byte-arena-loading p{margin:0;max-width:340px;color:#fff}#byte-arena-loading div{display:flex;gap:12px}#byte-arena-loading button{min-height:46px;padding:0 20px;border:3px solid #171b38;border-radius:12px;background:#5a50c4;color:#fff!important;font:600 16px/1 inherit;cursor:pointer}</style>
            <b>Byte Arena</b><i></i><p role="status">Loading</p><div><button type="button" data-do="close">Cancel</button></div>`;
        box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; done(); if (b.dataset.do === 'again') open(); });
        window.addEventListener('keydown', keys, true);
        document.body.appendChild(box); box.back = document.activeElement; box.querySelector('button').focus();
    };
    const keys = (e) => { if (!box) return; if (e.key === 'Escape') { e.preventDefault(); done(); } else if (e.key === 'Tab') { e.preventDefault(); const all = [...box.querySelectorAll('button')]; all[(all.indexOf(document.activeElement) + 1) % all.length].focus(); } e.stopPropagation(); };
    const done = () => { if (!box) return; const back = box.back; window.removeEventListener('keydown', keys, true); box.remove(); box = null; if (back && back.isConnected && back.focus) back.focus(); };

    // join: the code of a friend's lobby to go to
    const open = async (o = {}) => {
        if (box || isOpen()) return;
        wait();
        const mine = box, tell = (k) => { if (box) box.querySelector('i').style.setProperty('--v', `${Math.round(8 + k * 92)}%`); };
        if (!document.getElementById('byte-arena-font')) { const l = document.createElement('link'); l.id = 'byte-arena-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Russo+One&display=swap'; document.head.appendChild(l); }
        try {
            let full = can3D();
            await get([...(full ? FULL.slice(0, 1) : []), ...COMMON, ...(full ? FULL.slice(1) : SIMPLE), 'ArenaGame'], tell);
            await new Promise(ok => setTimeout(ok, 30));        // let the full bar show before the 3D work starts
            if (!full) await ArenaFlat.ready();
            if (box !== mine) return;                           // they pressed Cancel
            const back = box.back; done();
            if (full) { try { ArenaGame.open(ArenaView, back, o); return; } catch (e) { console.warn('Byte Arena: 3D did not start, using the simple view', e); full = false; await get(SIMPLE, () => {}); await ArenaFlat.ready(); } }
            ArenaGame.open(ArenaFlat, back, o);
        } catch (e) {
            console.warn('Byte Arena:', e);
            if (box !== mine) return;
            box.querySelector('i').remove(); box.querySelector('p').textContent = "Byte Arena couldn't load. Check your internet connection, then try again.";
            box.querySelector('div').innerHTML = '<button type="button" data-do="again">Try again</button><button type="button" data-do="close">Close</button>'; box.querySelector('button').focus();
        }
    };
    const close = () => { done(); if (isOpen()) ArenaGame.close(); };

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
        if (box || isOpen() || (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'))) return true;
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
    return { open, close, scramble, match: () => (isOpen() ? ArenaGame.match() : null), advance: (dt) => ArenaGame.advance(dt) };
})();
