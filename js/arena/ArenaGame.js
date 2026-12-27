/**
 * ArenaGame.js - the Byte Arena window: the workshop where you pick a robot,
 * the keys and touch controls, what you see during a match, and the results.
 *
 *   ArenaGame.open(View);   // View is ArenaView (3D), or ArenaFlat without WebGL
 *   ArenaGame.close();
 *
 * Keys:   WASD or arrows move, Space shoots (it aims for you), E is Overdrive, Q is
 *         the robot's gadget, 1 to 6 show a little face, Escape pauses. A mouse or touchpad never shoots.
 * Phones, tablets and game controllers: see ArenaPad.js.
 * Friends: ArenaOnline.js runs the lobby. In a match the lobby's maker plays the
 *         real one and everybody else a copy of it, see ArenaShare.js.
 * Winning earns volts, which switch on more robots. Playing with a robot earns points
 * for that robot, and its levels open modules. Nothing here gives XP.
 */
const ArenaGame = (() => {
    'use strict';
    const { ROBOTS, IDS, MODES, LEVELS, MODULES, PARTS, STEPS, EMOTES, MAPS, levelOf, slotsAt, cleanMods } = ArenaData, R = ArenaRules, S = ArenaSound, P = ArenaPad, N = ArenaOnline, L = N.L, A = ArenaRoad, M = ArenaMenus, { FONT } = ArenaWords;
    const PAINT_WINS = [0, 5, 15];          // wins with a robot that open its paints
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), esc = (s) => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    let ui = null, V = null, G = null, raf = 0, lastT = 0, was = {}, lastMap = '', keys = {};
    let net = null;             // a match with friends: { round, host or copy, going, next, … }
    const choice = { bot: 'ping', mode: 'gems', level: 'auto' }, GRADES = [['auto', 'Auto'], ...Object.entries(LEVELS).map(([id, k]) => [id, k.label])];
    const PAGE = typeof window !== 'undefined' && !!window.ARENA_PAGE;                 // the game's own page (arena/index.html)
    const installed = () => { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches && PAGE && !document.fullscreenElement || navigator.standalone === true; } catch (e) { return false; } };

    // ---------- what is saved ----------
    const user = () => { try { return (typeof Auth !== 'undefined' && Auth.getCurrentUser && Auth.getCurrentUser()?.username) || 'Guest'; } catch (e) { return 'Guest'; } };
    const KEY = () => `csmaster_bytearena_${user()}`;
    const load = () => { let s = {}; try { s = JSON.parse(localStorage.getItem(KEY())) || {}; } catch (e) { /* nothing saved yet */ } return { played: 0, wins: 0, kos: 0, best: 0, trophies: 0, top: 0, bug: 1, ...s, with: { ...s.with }, paint: { ...s.paint }, set: { ...s.set }, points: { ...s.points }, mods: { ...s.mods } }; };
    const save = (s) => { try { localStorage.setItem(KEY(), JSON.stringify(s)); } catch (e) { /* storage full or blocked */ } };
    // Volts are saved as "trophies", their old name, so nobody loses any
    const isOn = (id, s = load()) => Math.max(s.top || 0, s.trophies || 0) >= ROBOTS[id].unlock;       // stays open if volts drop later
    const winsWith = (id, s = load()) => s.with[id] || 0;
    const paintOf = (id, s = load()) => { const p = s.paint[id] || 0; return paintOpen(id, p, s) ? p : 0; };
    // Two more paints come with wins. The black and gold one is for a robot at the highest level
    const paintOpen = (id, i, s) => (i < PAINT_WINS.length ? winsWith(id, s) >= PAINT_WINS[i] : levelOf(pointsOf(id, s)) >= STEPS.length);
    // A robot's own level, and the modules it carries: only ones its level has opened
    const pointsOf = (id, s = load()) => Math.max(0, Number(s.points[id]) || 0), rank = (id, s) => levelOf(pointsOf(id, s));
    const modsOf = (id, s = load()) => { const l = rank(id, s); return cleanMods(s.mods[id]).filter(m => PARTS.indexOf(m) + 2 <= l).slice(0, slotsAt(l)); };
    const progress = (points) => { const l = levelOf(points), from = STEPS[l - 1], to = STEPS[l]; return to ? { l, to, k: (points - from) / (to - from) * 100 } : { l, to: 0, k: 100 }; };
    const setting = (k, s = load()) => { const site = typeof SoundFX === 'undefined' || SoundFX.enabled !== false; return s.set[k] ?? { sound: site, music: site, shake: true, stick: 'follow', size: 'm', lefty: false, hold: false, buzz: true, full: true }[k]; };
    const pads = (s = load()) => Object.fromEntries(['stick', 'size', 'lefty', 'hold', 'buzz', 'full'].map(k => [k, setting(k, s)]));
    const LOOK = 'csmaster_arena_picture';            // for this device only. The loader reads it too, to choose 3D or the simple view
    const look = () => { try { return JSON.parse(localStorage.getItem(LOOK)) || (V && V.flat ? 'flat' : 'auto'); } catch (e) { return 'auto'; } };
    const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

    // ---------- pictures drawn in code ----------
    const svg = (d, box = 24) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">${d}</svg>`;
    const VOLT = svg('<path fill="#ffd23f" stroke="#171b38" stroke-width="1.6" stroke-linejoin="round" d="M13.600 1.500 4 13.400h6.100L8.800 22.500 20 9.800h-6.700z"/>');
    const ICON = {
        gems: svg('<path fill="#ffc928" stroke="#171b38" stroke-width="1.6" stroke-linejoin="round" d="M4 4h7v16H4z"/><path fill="#fff3c4" stroke="#171b38" stroke-width="1.6" stroke-linejoin="round" d="M15 4h4v13h2v3h-7v-3h2V8h-2z"/><path fill="#171b38" d="M6.400 7h2.200v10H6.400z"/>'),
        ball: svg('<circle cx="12" cy="12" r="9.500" fill="#e9fbff" stroke="#171b38" stroke-width="1.600"/><path fill="#25c3d6" stroke="#171b38" stroke-width="1.400" stroke-linejoin="round" d="M8.500 8.500h7v7h-7z"/><path stroke="#171b38" stroke-width="1.600" d="M12 2.500v6M12 15.500v6M2.500 12h6M15.500 12h6"/>'),
        team: svg('<path fill="#ff6b57" stroke="#171b38" stroke-width="1.600" stroke-linejoin="round" d="m12 1.800 2.700 5.300 5.800-1.300-1.600 5.700 3.300 4.900-5.900 1.100L12 22.200l-4.300-4.700-5.900-1.100 3.300-4.900L3.500 5.800l5.800 1.300z"/><path fill="#fff" d="m8.300 8.800 1.400-1.400 2.300 2.300 2.300-2.300 1.400 1.400-2.300 2.300 2.300 2.300-1.400 1.400-2.300-2.300-2.300 2.300-1.400-1.400 2.300-2.300z"/>'),
        solo: svg('<rect x="2.200" y="2.200" width="19.600" height="19.600" rx="4" fill="#7a3fd1" stroke="#171b38" stroke-width="1.600"/><rect x="6.600" y="6.600" width="10.800" height="10.800" rx="2" fill="#f1e6ff" stroke="#171b38" stroke-width="1.600"/><circle cx="12" cy="12" r="2.500" fill="#171b38"/>'),
        bugs: svg('<path stroke="#171b38" stroke-width="2.200" stroke-linecap="round" d="M5 8 2 6M5 13H1.500M5.500 17 2.500 20M19 8l3-2M19 13h3.500M18.500 17l3 3M9 4 7.500 1.500M15 4l1.500-2.500"/><ellipse cx="12" cy="13.500" rx="7.200" ry="8" fill="#6fdc5a" stroke="#171b38" stroke-width="1.600"/><path fill="#4b2a8c" stroke="#171b38" stroke-width="1.600" d="M6.600 8.400C7.500 5.600 9.500 3.600 12 3.600s4.500 2 5.400 4.800z"/><path stroke="#171b38" stroke-width="1.600" d="M12 8.400v13"/>'),
        crash: svg('<g fill="#ff9a3d" stroke="#171b38" stroke-width="1.600" stroke-linejoin="round"><rect x="3" y="2" width="18" height="6" rx="1.600"/><rect x="3" y="9" width="18" height="6" rx="1.600"/><rect x="3" y="16" width="18" height="6" rx="1.600"/></g><path stroke="#171b38" stroke-width="2" stroke-linecap="round" d="M6.500 5h.1M6.500 12h.1M6.500 19h.1"/><path fill="#fff" stroke="#171b38" stroke-width="1.300" stroke-linejoin="round" d="m15.500 1.500-5 10h3.500l-2.500 11 7.500-13h-4l3.500-8z"/>'),
        zones: svg('<circle cx="12" cy="12" r="10.300" fill="#5b9dff" stroke="#171b38" stroke-width="1.600"/><g fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"><path d="M5.600 10.500a9 9 0 0 1 12.800 0M8.200 13.600a5.400 5.400 0 0 1 7.600 0"/></g><circle cx="12" cy="17" r="1.700" fill="#fff"/>'),
        rounds: svg('<circle cx="12" cy="12" r="10.300" fill="#ff7ab8" stroke="#171b38" stroke-width="1.600"/><g fill="none" stroke="#171b38" stroke-width="2.600" stroke-linecap="round"><path d="M12 5.500v6.500M8.200 8.300a5.600 5.600 0 1 0 7.600 0"/></g>'),
        storm: svg('<path fill="#d3f53b" stroke="#171b38" stroke-width="1.600" stroke-linejoin="round" d="M12 1.500 14.500 6l4.800-1.900-.9 5 4.600 2.300-4 3.300 1.700 4.800-5.100-.4L12 22.500l-3.600-3.400-5.100.4L5 14.700l-4-3.300 4.600-2.300-.9-5L9.500 6z"/><circle cx="9.300" cy="11.500" r="1.500" fill="#171b38"/><circle cx="14.700" cy="11.500" r="1.500" fill="#171b38"/><path fill="none" stroke="#171b38" stroke-width="1.700" stroke-linecap="round" d="M9.300 15.800c1.700-1.300 3.700-1.300 5.400 0"/>'),
        duos: svg('<rect x="1.800" y="4" width="12" height="12" rx="3" fill="#3fd9ae" stroke="#171b38" stroke-width="1.600"/><rect x="10.200" y="8" width="12" height="12" rx="3" fill="#d9fff3" stroke="#171b38" stroke-width="1.600"/><rect x="5.500" y="7.700" width="4" height="4" rx="1" fill="#171b38"/><rect x="14.600" y="12.200" width="4" height="4" rx="1" fill="#171b38"/>'),
        smile: svg('<rect x="2" y="4" width="20" height="16" rx="5" fill="#fff"/><g fill="none" stroke="#171b38" stroke-width="2.200" stroke-linecap="round"><path d="M7.500 10v1M16.500 10v1M8 14.500c2.500 2 5.500 2 8 0"/></g>'),
        drive: svg('<path fill="currentColor" d="M13.600 1.500 4 13.400h6.100L8.800 22.500 20 9.800h-6.700z"/>'),
        cog: svg('<path fill="currentColor" d="M10.300 2h3.400l.5 2.600 1.900.8 2.200-1.500 2.400 2.400-1.500 2.200.8 1.900 2.600.5v3.400l-2.600.5-.8 1.900 1.500 2.200-2.400 2.400-2.200-1.500-1.900.8-.5 2.600h-3.400l-.5-2.600-1.900-.8-2.200 1.500-2.400-2.400 1.500-2.200-.8-1.900-2.600-.5v-3.400l2.600-.5.8-1.900-1.500-2.200 2.400-2.400 2.200 1.500 1.900-.8zM12 8.400a3.600 3.600 0 1 0 0 7.200 3.600 3.600 0 0 0 0-7.200z"/>'),
        friends: svg('<path fill="currentColor" d="M8.500 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16.500 11.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600zM1.500 19.500c0-3.600 3-6 7-6s7 2.400 7 6v1h-14zM17.200 20.500h5.300v-.8c0-3-2.500-5.200-5.800-5.200-.5 0-1 .1-1.400.2 1.200 1.300 1.900 3 1.900 5z"/>'),
        link: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" d="M10 14a4.500 4.500 0 0 0 6.400 0l3-3A4.500 4.500 0 0 0 13 4.600l-1.200 1.200M14 10a4.500 4.500 0 0 0-6.400 0l-3 3A4.500 4.500 0 0 0 11 19.400l1.200-1.200"/>'),
        turn: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="15" width="38" height="20" rx="4" fill="#6fdcff" stroke="#171b38" stroke-width="3"/><path fill="none" stroke="#171b38" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M17 8c5-4 11-4 15 0M32 3v6h-6"/></svg>',
        lock: svg('<path fill="none" stroke="#fff" stroke-width="2.400" d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3"/><rect x="4.500" y="10.500" width="15" height="11" rx="2.500" fill="#fff"/>')
    };
    const draw = (d, w = 2.5) => svg(`<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`), blob = (d) => svg(`<path fill="currentColor" d="${d}"/>`);
    // One picture for each robot's gadget
    const GADGET = {
        ping: draw('M2.500 7h6M1.500 12h7M2.500 17h6M12 5l8 7-8 7'), firewall: draw('M4 4v16M8 5v14M12.500 12H21M17 7.500l4.500 4.500-4.500 4.500'), stack: draw('M4 21h16M6 17h12M12 13V3M7 7.500 12 3l5 4.500'), kernel: blob('M20 14.800A8.600 8.600 0 1 1 9.900 3.600a7 7 0 0 0 10.100 11.200z'),
        patch: blob('M9 2.500h6V9h6.500v6H15v6.500H9V15H2.500V9H9z'), router: draw('M4 5.500 10.500 12 4 18.500M12.500 5.500 19 12l-6.500 6.500', 2.8), proxy: svg('<circle cx="12" cy="13.500" r="5" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" d="M12 5.500V3M5.800 8 4 6.200M18.200 8 20 6.200M3 20.500h18"/>'),
        glitch: draw('M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9', 2.2), volt: svg('<path fill="none" stroke="currentColor" stroke-width="2.300" stroke-linejoin="round" stroke-linecap="round" d="M3 7.500h15v9.500H3zM21.200 10.500V14"/><path fill="currentColor" d="M11.800 8.500 7 13h3.200l-1 3.500 5-4.700h-3.300z"/>'),
        breeze: draw('M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9 4.500l3 2.800 3-2.800M9 19.500l3-2.800 3 2.800', 2.1), popup: draw('M3 4.500h18v15H3zM3 9h18M9.500 12l5 5M14.500 12l-5 5', 2.2),
        fork: svg('<path fill="currentColor" d="M15 3.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM8 21c0-4.500 3-7.500 7-7.500s7 3 7 7.500z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.500 3" d="M8.500 4.500a3.500 3.500 0 0 0-.5 6.800M2 19.500c0-3 1.400-5 3.700-5.800"/>')
    };
    const PART = {
        frame: draw('M20.500 3.500C11 3.500 5.500 9 4.500 20M5 19.500l8.500-2.200M7 13.500l8-2.300'), loader: draw('M20 12a8 8 0 1 1-2.500-5.800M20.500 2.800v4.700h-4.700'), repair: blob('M12 21 4 13a5.300 5.300 0 0 1 7.500-7.500l.5.500.5-.5A5.300 5.300 0 0 1 20 13z'),
        backup: blob('M12 2 4 5v6.500c0 5 3.400 8.700 8 10.500 4.600-1.800 8-5.500 8-10.500V5z'), fan: svg('<g fill="currentColor"><path d="M12 11.500c-1.500-5 0-9 3.500-9s4 4.500-1.500 8.500z"/><path d="M12.500 12c5-1.500 9 0 9 3.500s-4.500 4-8.500-1.500z"/><path d="M12 12.500c1.500 5 0 9-3.500 9s-4-4.500 1.500-8.500z"/><path d="M11.500 12c-5 1.500-9 0-9-3.500s4.500-4 8.500 1.500z"/></g>'), rescue: draw('M12 3 2.500 20h19zM12 9.500v4.800M12 17v.1', 2.4)
    };
    const kbd = (k) => `<kbd>${k}</kbd>`;

    // ---------- the window's look ----------
    const CSS = `
:host{all:initial;display:block;position:fixed;inset:0;z-index:10040}
.ba{position:absolute;inset:0;outline:0;background:#241d5c;color:#fff;font:16px/1.4 "Hanken Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--ink:#171b38;--panel:#312a75;--deep:#231d5a;--line:#4a41a0;--soft:#cfc9ff;--gold:#ffd23f;--us:#3fc8ff;--them:#ff4f64;--safe-t:env(safe-area-inset-top,0px);--safe-b:env(safe-area-inset-bottom,0px);--safe-l:env(safe-area-inset-left,0px);--safe-r:env(safe-area-inset-right,0px)}
.ba *,.ba *::before,.ba *::after{box-sizing:border-box}
.ba [hidden]{display:none!important}
.ba canvas.ba-view,.ba canvas.ba-paper{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.ba canvas.ba-paper{pointer-events:none}
.ba h2,.ba h3,.ba p,.ba dl,.ba dd{margin:0}
.ba button{font:inherit;color:#fff;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.ba button:focus-visible{outline:3px solid #fff!important;outline-offset:2px}
.ba svg{display:block;width:1.5em;height:1.5em;flex:none}
.ba .ba-t{font-family:${FONT};font-weight:400;letter-spacing:.01em}
.ba kbd{display:inline-block;min-width:28px;padding:3px 8px 4px;border-radius:7px;background:#fff;color:var(--ink);font:400 14px/1.35 ${FONT};text-align:center;box-shadow:0 3px 0 #9d95e0}
/* the wall behind the workshop: a big circuit board */
.ba-wall{position:absolute;inset:0;background:#3a2f94;overflow:hidden}
.ba-wall svg{position:absolute;inset:0;width:100%;height:100%}
.ba-wall::after{content:"";position:absolute;left:0;right:0;bottom:0;height:34%;background:#2b2370;border-top:5px solid #211a59}
/* buttons */
.ba .ba-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:50px;padding:0 22px;border:3px solid var(--ink);border-radius:14px;background:#5a50c4;color:#fff!important;font:400 17px/1 ${FONT};white-space:nowrap;box-shadow:inset 0 -5px 0 rgba(23,27,56,.34),0 4px 0 var(--ink);transition:transform .07s,box-shadow .07s,filter .12s}
.ba .ba-btn:hover{filter:brightness(1.1)}
.ba .ba-btn:active{transform:translateY(4px);box-shadow:inset 0 -2px 0 rgba(23,27,56,.34),0 0 0 var(--ink)}
.ba .ba-btn.go{background:var(--gold);color:var(--ink)!important;box-shadow:inset 0 -6px 0 #e29a12,0 5px 0 var(--ink);font-size:25px;min-height:68px;padding:0 46px 4px}
.ba .ba-btn.small{min-height:44px;padding:0 14px;font-size:15px;border-radius:12px}
.ba .ba-btn.icon{width:48px;padding:0}
/* the workshop */
.ba-screen{position:absolute;inset:0;overflow:hidden}
.ba-shop{position:absolute;inset:0;display:grid;grid-template:auto minmax(0,1fr) auto/minmax(330px,.8fr) minmax(0,1.2fr);grid-template-areas:"bar bar" "show pick" "tell pick";gap:0 26px;padding:calc(16px + var(--safe-t)) calc(26px + var(--safe-r)) calc(18px + var(--safe-b)) calc(26px + var(--safe-l));pointer-events:none}
.ba-shop>*,.ba-right>*{pointer-events:auto}
.ba-right{grid-area:pick;display:flex;flex-direction:column;gap:12px;min-height:0}
.ba-bar{grid-area:bar;display:flex;align-items:center;gap:12px;padding-bottom:12px}
.ba-logo{font:400 40px/1 ${FONT};color:#fff;margin-right:auto!important;letter-spacing:.01em;text-shadow:0 3px 0 var(--ink),2px 0 0 var(--ink),-2px 0 0 var(--ink),0 -2px 0 var(--ink),2px 3px 0 var(--ink),-2px 3px 0 var(--ink)}
.ba-logo b{font-weight:400;color:var(--gold)}
.ba-volts{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 16px 0 10px;border-radius:14px;background:var(--deep);border:3px solid var(--ink)}
.ba-volts strong{font:400 21px/1 ${FONT};color:#fff}
.ba-volts i{display:block;width:104px;height:12px;border-radius:5px;background:#413a91;overflow:hidden}.ba-volts i::before{content:"";display:block;height:100%;width:var(--v);background:var(--gold)}
.ba-volts small{font-size:13.5px;color:var(--soft);line-height:1.15}
.ba-show{grid-area:show;min-height:120px;cursor:grab;position:relative;touch-action:pan-y}.ba-show:active{cursor:grabbing}
.ba-paints{position:absolute;right:0;top:50%;transform:translateY(-50%);display:grid;gap:10px}
.ba .ba-paint{position:relative;width:50px;height:50px;padding:0;border:3px solid var(--ink);border-radius:14px;background:var(--a);overflow:hidden;box-shadow:0 3px 0 var(--ink)}
.ba-paint::before{content:"";position:absolute;inset:50% 0 0 0;background:var(--b)}
.ba .ba-paint[aria-pressed=true]{box-shadow:0 0 0 4px var(--gold),0 3px 0 4px var(--ink)}
.ba-paint span{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;background:rgba(23,27,56,.72);font:400 12px/1.1 ${FONT};color:#fff}.ba-paint span svg{width:17px;height:17px}
.ba-tell{grid-area:tell;background:var(--panel);border:3px solid var(--ink);border-radius:20px;padding:14px 18px 16px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.18fr);gap:8px 20px;align-items:start}
.ba-tell h2{font:400 31px/1 ${FONT};color:#fff}.ba-tell .role{color:var(--soft);font-size:15px;margin-top:3px}
.ba-stats{display:grid;gap:6px;margin-top:10px!important}.ba-stats div{display:grid;grid-template-columns:58px 1fr;align-items:center;gap:8px;font-size:14px;color:var(--soft)}
.ba-stats dd{display:grid;grid-template-columns:repeat(5,1fr);gap:3px}.ba-stats dd i{height:10px;border-radius:3px;background:#4a41a0}.ba-stats dd i.on{background:var(--c)}
.ba-moves{display:grid;gap:9px}.ba-moves p{font-size:14.5px;line-height:1.32;color:#e4e0ff}.ba-moves b{display:block;font:400 16px/1.25 ${FONT};color:#fff}
.ba-pick{flex:1;display:flex;flex-direction:column;gap:14px;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:3px 4px 6px 3px;scrollbar-width:thin;scrollbar-color:#6d62d6 transparent}
.ba-bots{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.ba .ba-bot{position:relative;padding:0 0 25px;border:3px solid var(--ink);border-radius:16px;background:var(--c);overflow:hidden;aspect-ratio:.86;box-shadow:0 4px 0 var(--ink);transition:transform .1s}
.ba-bot::before{content:"";position:absolute;inset:0 0 25px;background:repeating-linear-gradient(135deg,rgba(255,255,255,.13) 0 9px,transparent 9px 18px)}
.ba-bot canvas{position:absolute;left:0;right:0;top:0;width:100%;height:auto;aspect-ratio:1}
.ba-bot b{position:absolute;left:0;right:0;bottom:0;height:25px;display:grid;place-items:center;background:var(--ink);font:400 14px/1 ${FONT};color:#fff;letter-spacing:.01em}
.ba .ba-bot:hover{transform:translateY(-3px)}
.ba .ba-bot[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 4px var(--gold),0 5px 0 4px var(--ink)}
.ba .ba-bot[aria-disabled=true]{background:#473e98}.ba-bot[aria-disabled=true] canvas{filter:brightness(0) opacity(.5)}
.ba-bot .cost{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:3px;padding:4px 9px 4px 5px;border-radius:9px;background:var(--ink);font:400 15px/1 ${FONT};color:var(--gold)}.ba-bot .cost svg{width:16px;height:16px}
.ba-end{flex:none;display:flex;align-items:center;gap:16px;padding:2px 4px 5px 3px}
.ba-level{display:grid;gap:6px;font-size:14px;color:var(--soft)}
.ba-seg{display:flex;padding:4px;gap:3px;border-radius:14px;background:var(--deep);border:3px solid var(--ink)}
.ba .ba-seg button{min-height:42px;padding:0 15px;border:0;border-radius:9px;background:none;font:400 15px/1 ${FONT};color:var(--soft)}
.ba .ba-seg button[aria-pressed=true]{background:#fff!important;color:var(--ink)!important}
.ba-end .go{margin-left:auto}
.ba-keys{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:14.5px;color:#e4e0ff;align-items:center}.ba-keys span{display:inline-flex;align-items:center;gap:7px}
/* the game you're about to play, and the list of all nine */
.ba .ba-now{position:relative;flex:1 1 150px;min-height:112px;max-height:min(42vh,430px);display:flex;align-items:flex-end;padding:0;text-align:left;border:3px solid var(--ink);border-radius:18px;background:var(--panel);overflow:hidden;box-shadow:0 4px 0 var(--ink);transition:transform .1s}
.ba .ba-now:hover{transform:translateY(-2px)}
.ba-now canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ba-now .what{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:11px 14px 12px;background:var(--c);border-top:3px solid var(--ink);color:var(--ink)}
.ba-now .what>svg{width:38px;height:38px}.ba-now .what>span{flex:1;min-width:0}.ba-now b{display:block;font:400 21px/1.1 ${FONT};color:var(--ink)}.ba-now small{display:block;margin-top:2px;font-size:14.5px;line-height:1.25;color:var(--ink)}
.ba-now em{flex:none;padding:9px 13px 10px;border-radius:11px;background:var(--ink);font:400 14px/1 ${FONT};color:#fff;white-space:nowrap}
.ba-box.wide{width:min(100%,960px)}
.ba-games{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ba .ba-game{display:flex;flex-direction:column;padding:0;text-align:left;border:3px solid var(--ink);border-radius:16px;background:#3f378f;overflow:hidden;box-shadow:0 4px 0 var(--ink);transition:transform .1s}
.ba .ba-game:hover{transform:translateY(-3px)}
.ba-game canvas{width:100%;height:84px;object-fit:cover;border-bottom:3px solid var(--ink)}
.ba-game span{display:flex;align-items:center;gap:10px;padding:9px 11px 3px}.ba-game svg{width:30px;height:30px}.ba-game b{font:400 17px/1.1 ${FONT};color:#fff}.ba-game small{padding:0 11px 11px;font-size:13.5px;line-height:1.3;color:#dcd7ff}
.ba .ba-game[aria-pressed=true]{background:var(--c);border-color:#fff;box-shadow:0 0 0 4px var(--gold),0 5px 0 4px var(--ink)}.ba-game[aria-pressed=true] b,.ba-game[aria-pressed=true] small{color:var(--ink)}
/* robot levels and modules */
.ba .ba-lvl{grid-column:1/-1;display:flex;align-items:center;gap:10px;width:100%;min-height:46px;margin-top:3px;padding:5px 10px 6px 6px;border:3px solid var(--ink);border-radius:13px;background:#473e98;text-align:left}
.ba .ba-lvl:hover{filter:brightness(1.1)}
.ba-badge{display:grid;place-items:center;flex:none;min-width:34px;height:32px;padding:0 6px;border-radius:9px;background:var(--gold);color:var(--ink);font:400 17px/1 ${FONT}}
.ba-lvl i,.ba-up i{flex:1;display:block;height:13px;min-width:30px;border-radius:6px;background:var(--deep);overflow:hidden}.ba-lvl i::before,.ba-up i::before{content:"";display:block;height:100%;width:var(--v);background:var(--gold)}
.ba-lvl b{font:400 15px/1 ${FONT};color:#fff;white-space:nowrap}
.ba-slot{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:9px;background:var(--c,#2b2465);color:var(--ink)}.ba-slot svg{width:19px;height:19px}.ba-slot.none{border:2px dashed #7a70cf;background:none;color:#b5aef0;font:400 16px/1 ${FONT}}
.ba-up{display:flex;align-items:center;gap:16px}.ba-up canvas{width:84px;height:84px;flex:none;border:3px solid var(--ink);border-radius:18px;background:var(--c)}.ba-up>div{flex:1;display:grid;gap:7px}.ba-up h2{font-size:28px}.ba-up p{font-size:15px;color:var(--soft)}
.ba-parts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}
.ba .ba-part{position:relative;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:3px 11px;min-height:84px;padding:11px 13px 12px 11px;text-align:left;border:3px solid var(--ink);border-radius:15px;background:#3f378f;box-shadow:0 4px 0 var(--ink)}
.ba-part .ba-slot{grid-row:1/3;width:42px;height:42px;border-radius:12px}.ba-part .ba-slot svg{width:26px;height:26px}.ba-part b{font:400 16px/1.15 ${FONT};color:#fff}.ba-part small{font-size:13.5px;line-height:1.28;color:#dcd7ff}
.ba .ba-part[aria-pressed=true]{background:#1f7f56;border-color:#fff;box-shadow:0 0 0 4px var(--gold),0 5px 0 4px var(--ink)}.ba .ba-part[aria-disabled=true]{background:#2f2870;cursor:default}.ba-part[aria-disabled=true] b,.ba-part[aria-disabled=true] small{color:#a9a2e6}.ba-part[aria-disabled=true] .ba-slot{background:#1f1953;color:#7f77cc}
/* the little faces */
.ba-moods{position:absolute;top:calc(70px + var(--safe-t));right:calc(14px + var(--safe-r));display:flex;flex-direction:row-reverse;align-items:center;gap:8px;pointer-events:auto}
.ba .ba-moods>button{width:46px;height:46px;padding:0;border:3px solid var(--ink);border-radius:14px;background:#5a50c4;display:grid;place-items:center;box-shadow:0 3px 0 var(--ink)}.ba-moods>button svg{width:28px;height:28px}
.ba-moods div{display:flex;gap:6px;padding:6px;border:3px solid var(--ink);border-radius:18px;background:rgba(23,27,56,.9)}.ba .ba-moods div button{position:relative;width:58px;height:50px;padding:0;border:0;border-radius:12px;background:#fff}.ba-moods canvas{width:52px;height:41px;display:block;margin:auto}.ba-moods kbd{position:absolute;left:50%;bottom:-19px;transform:translateX(-50%);font-size:12px;min-width:20px;padding:1px 5px 2px}.ba.touch .ba-moods kbd{display:none}
.ba-hud.early .ba-moods{visibility:hidden}
/* panels on top of the match: pause, settings */
.ba-over{position:absolute;inset:0;display:grid;place-items:center;overflow-y:auto;padding:calc(18px + var(--safe-t)) 16px calc(18px + var(--safe-b));background:rgba(20,15,58,.78);z-index:5}
.ba-box{width:min(100%,520px);display:grid;gap:18px;background:var(--panel);border:4px solid var(--ink);border-radius:24px;padding:24px;box-shadow:0 8px 0 var(--ink)}
.ba-box h2{font:400 34px/1 ${FONT};color:#fff}
.ba-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px}.ba-row.end{justify-content:flex-end}
.ba-opt{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:48px;font-size:17px}.ba-opt small{display:block;font-size:14px;color:var(--soft)}.ba-tall{flex-wrap:wrap;gap:8px 16px;padding-top:6px}
.ba .ba-flip{position:relative;width:74px;height:40px;flex:none;border:3px solid var(--ink);border-radius:20px;background:#5d5699;padding:0}
.ba-flip::before{content:"";position:absolute;left:3px;top:3px;width:28px;height:28px;border-radius:50%;background:#fff;transition:transform .14s}
.ba .ba-flip[aria-checked=true]{background:#35c46c!important}.ba-flip[aria-checked=true]::before{transform:translateX(34px)}
/* during a match */
.ba-hud{position:absolute;inset:0;pointer-events:none;font-family:${FONT}}
.ba-top{position:absolute;top:calc(12px + var(--safe-t));left:50%;transform:translateX(-50%);display:flex;align-items:stretch;border:3px solid var(--ink);border-radius:16px;background:var(--ink);overflow:hidden;font-size:23px;line-height:1;white-space:nowrap}
.ba-top .n{display:grid;place-items:center;min-width:62px;padding:9px 14px 10px;color:#fff;font-size:29px}.ba-top .us{background:#1b93d6}.ba-top .them{background:#d93550}.ba-top .n.bump{animation:ba-bump .35s}
.ba-top .c{display:grid;place-items:center;align-content:center;gap:3px;min-width:104px;padding:6px 14px;background:var(--ink);font-variant-numeric:tabular-nums}.ba-top .c small{font:600 13px/1.1 "Hanken Grotesk",system-ui,sans-serif;color:var(--soft)}.ba-top .hurry{color:#ff9d6b}
.ba-bossbar b{font-weight:400}.ba-bossbar{position:absolute;top:calc(12px + var(--safe-t));left:50%;transform:translateX(-50%);width:min(56vw,600px);display:grid;grid-template-columns:1fr auto;gap:5px 12px;padding:9px 14px 12px;border-radius:16px;background:rgba(23,27,56,.88);font-size:17px;line-height:1.1}.ba-bossbar i{grid-column:1/3;grid-row:2}
.ba-bossbar i{display:block;position:relative;height:22px;border-radius:7px;background:#3b2f63;overflow:hidden}.ba-bossbar i::before{content:"";position:absolute;inset:0;width:var(--v);background:linear-gradient(#a6ff8f 0 24%,#5fdc4a 24% 70%,#3fae35 70%);transition:width .16s linear}
.ba-bossbar.open i::before{background:linear-gradient(#fff3b0 0 24%,#ffd23f 24% 70%,#e8a81c 70%)}
.ba-hold{position:absolute;top:calc(80px + var(--safe-t));left:50%;transform:translateX(-50%);width:min(320px,74vw);height:32px;border:3px solid var(--ink);border-radius:12px;background:var(--ink);overflow:hidden;font-size:15px;line-height:26px;text-align:center}.ba-hold::before{content:"";position:absolute;inset:0;width:var(--v);background:var(--c);transition:width .2s linear}.ba-hold span{position:relative;text-shadow:0 1px 2px var(--ink)}
.ba-event{position:absolute;top:calc(122px + var(--safe-t));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:92vw;padding:8px 16px;border:3px solid var(--ink);border-radius:13px;background:var(--c);color:var(--ink);font-size:18px;line-height:1.15;animation:ba-drop .3s}
.ba-feed{position:absolute;top:calc(14px + var(--safe-t));left:calc(14px + var(--safe-l));display:grid;gap:5px;justify-items:start;font-size:14.5px;line-height:1}
.ba-feed div{display:flex;align-items:center;gap:7px;padding:5px 10px 5px 5px;border-radius:10px;background:rgba(23,27,56,.82);animation:ba-side .2s}.ba-feed canvas{width:26px;height:26px;border-radius:7px;background:var(--c)}.ba-feed .us{color:#8fe0ff}.ba-feed .them{color:#ff9aa6}.ba-feed .me{color:#a6ffc2}
.ba .ba-pause{position:absolute;top:calc(12px + var(--safe-t));right:calc(14px + var(--safe-r));pointer-events:auto}
.ba-acts{position:absolute;right:calc(26px + var(--safe-r));bottom:calc(24px + var(--safe-b));display:flex;align-items:flex-end;gap:16px;pointer-events:auto}
.ba .ba-act{position:relative;width:86px;height:86px;padding:0;border:4px solid var(--ink);border-radius:50%;background:#4d4689;touch-action:none;box-shadow:0 5px 0 var(--ink);font-family:${FONT}}
.ba-act::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--c) var(--v,0%),transparent 0)}
.ba-act::after{content:"";position:absolute;inset:9px;border-radius:50%;background:#2f2870}
.ba-act.ready::after{background:var(--c)}
.ba-act svg{position:absolute;left:50%;top:50%;width:38px;height:38px;transform:translate(-50%,-50%);z-index:1;color:#8d84d8}.ba-act.ready svg{color:var(--ink)}
.ba-act kbd{position:absolute;right:-7px;top:-7px;z-index:2}.ba-act span{position:absolute;left:50%;bottom:-24px;white-space:nowrap;transform:translateX(-50%);font-size:14px;color:#fff;text-shadow:0 0 4px var(--ink),0 2px 0 var(--ink);z-index:2}
.ba-hud.early .ba-acts{visibility:hidden}
.ba-act.drive.ready{animation:ba-glow 1s infinite alternate}
.ba.touch .ba-act kbd{display:none}.ba-hud.early .ba-stick{visibility:hidden}
.ba-big{position:absolute;left:0;right:0;top:27%;display:grid;justify-items:center;gap:4px;text-align:center;padding:0 14px}
.ba-big b{font-weight:400;font-size:clamp(50px,9.500vw,118px);line-height:1;color:#fff;-webkit-text-stroke:.14em var(--ink);paint-order:stroke fill;animation:ba-pop .3s}.ba-big.gold b{color:var(--gold)}.ba-big.bad b{color:#ff7d8a}.ba-big.good b{color:#7cf0a0}
.ba-big span{margin-top:8px;padding:7px 18px 8px;border-radius:12px;background:rgba(23,27,56,.88);font-size:clamp(16px,1.700vw,21px);line-height:1.25;max-width:min(92vw,680px)}
.ba-wait{position:absolute;left:50%;bottom:20%;transform:translateX(-50%);text-align:center;font-size:23px;line-height:1.25;padding:12px 24px;border-radius:16px;background:rgba(23,27,56,.86);white-space:nowrap}.ba-wait small{display:block;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;color:var(--soft)}
.ba-hint{position:absolute;left:50%;bottom:calc(30px + var(--safe-b));transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:11px 18px;border:3px solid var(--ink);border-radius:14px;background:#fff;color:var(--ink);font-size:18px;white-space:nowrap;animation:ba-drop .3s}.ba-hint kbd{background:var(--ink);color:#fff;box-shadow:none}.ba.touch .ba-hint{bottom:auto;top:calc(86px + var(--safe-t));white-space:normal;width:min(300px,56vw);justify-content:center;text-align:center;font-size:16px}
/* both teams, before the match */
.ba-meet{position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center;padding:0 calc(20px + var(--safe-r)) 0 calc(20px + var(--safe-l));transition:opacity .25s}.ba-meet.gone{opacity:0}
.ba-side{display:grid;gap:10px}.ba-side>div{display:flex;align-items:center;gap:12px;width:min(300px,42vw);padding:0 14px 0 0;border:3px solid var(--ink);border-radius:16px;background:var(--b);overflow:hidden;animation:ba-side .35s backwards}.ba-side.r{justify-items:end}.ba-side.r>div{flex-direction:row-reverse;text-align:right;padding:0 0 0 14px;animation-name:ba-side-r}
.ba-side canvas{width:78px;height:78px;background:var(--c);flex:none}.ba-side b{display:block;font-weight:400;font-size:20px;line-height:1.1}.ba-side small{font:600 14px/1.2 "Hanken Grotesk",system-ui,sans-serif;color:#fff}
.ba-side.many{gap:6px}.ba-side.many canvas{width:50px;height:50px}.ba-side.many b{font-size:16px}
/* the results */
.ba-done{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:center;gap:26px;padding:calc(18px + var(--safe-t)) calc(30px + var(--safe-r)) calc(18px + var(--safe-b)) calc(30px + var(--safe-l))}
.ba-done .head{align-self:start;text-align:center}.ba-done .head h2{font:400 clamp(44px,6.400vw,88px)/1 ${FONT};color:var(--c);-webkit-text-stroke:.13em var(--ink);paint-order:stroke fill;animation:ba-pop .4s}.ba-done .head p{font-size:18px;color:#fff;margin-top:8px}
.ba-card{display:grid;grid-template-columns:minmax(0,1fr);gap:15px;background:var(--panel);border:4px solid var(--ink);border-radius:24px;padding:20px 22px;box-shadow:0 7px 0 var(--ink);max-height:100%;overflow-y:auto}
.ba-gain{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;font:400 20px/1 ${FONT}}.ba-gain svg{width:34px;height:34px}.ba-gain i{display:block;height:20px;border:3px solid var(--ink);border-radius:9px;background:var(--deep);overflow:hidden}.ba-gain i::before{content:"";display:block;height:100%;width:var(--v);background:var(--gold);transition:width 1s cubic-bezier(.2,.8,.2,1) .35s}
.ba-gain em{font-style:normal;color:#7cf0a0}.ba-gain em.down{color:#ff9aa6}.ba-gain small{grid-column:2/4;font:600 14px/1.25 "Hanken Grotesk",system-ui,sans-serif;color:var(--soft)}
.ba-new{display:flex;align-items:center;gap:14px;padding:8px 16px 8px 8px;border:3px solid var(--ink);border-radius:16px;background:var(--gold);color:var(--ink);animation:ba-pop .4s .5s backwards}.ba-new canvas{width:66px;height:66px;border-radius:11px;background:var(--c)}.ba-new b{display:block;font:400 20px/1.15 ${FONT}}
.ba-nums{display:flex;flex-wrap:wrap;gap:12px 30px}.ba-nums div{font-size:14px;color:var(--soft)}.ba-nums b{display:block;font:400 30px/1.05 ${FONT};color:#fff}
.ba-star{display:flex;align-items:center;gap:12px;font-size:15px;color:var(--soft)}.ba-star canvas{width:52px;height:52px;border-radius:12px;background:var(--c)}.ba-star b{display:block;font:400 17px/1.2 ${FONT};color:#fff}
@keyframes ba-bump{40%{transform:scale(1.35)}}@keyframes ba-pop{0%{transform:scale(.3);opacity:0}65%{transform:scale(1.12);opacity:1}}@keyframes ba-drop{0%{margin-top:-18px;opacity:0}}@keyframes ba-side{0%{transform:translateX(-46px);opacity:0}}@keyframes ba-side-r{0%{transform:translateX(46px);opacity:0}}@keyframes ba-glow{to{box-shadow:0 5px 0 var(--ink),0 0 22px 7px var(--c)}}
@media(min-height:840px) and (min-width:1180px){.ba .ba-bot{aspect-ratio:.77}}
@media(max-width:1080px) and (min-width:761px){.ba-shop{gap:0 18px;grid-template-columns:minmax(290px,.72fr) minmax(0,1.28fr);padding-left:calc(16px + var(--safe-l));padding-right:calc(16px + var(--safe-r))}.ba-tell{grid-template-columns:minmax(0,1fr)}.ba-bots{gap:8px}}
/* short, wide screens: small laptops and phones held sideways */
@media(max-height:760px) and (min-width:761px){.ba .ba-bot{aspect-ratio:1.14}.ba-pick{gap:11px}.ba-right{gap:8px}.ba-logo{font-size:34px}.ba-tell{padding:11px 15px 13px}.ba-stats{gap:4px;margin-top:7px!important}.ba-moves p{font-size:14px}.ba .ba-btn.go{min-height:58px;font-size:22px}.ba-keys{font-size:14px}}
@media(max-height:560px) and (min-aspect-ratio:1/1){.ba-shop{grid-template-columns:minmax(220px,.62fr) minmax(0,1.38fr);gap:0 14px;padding-top:calc(8px + var(--safe-t));padding-bottom:calc(8px + var(--safe-b))}.ba-bar{padding-bottom:6px}.ba-logo{font-size:23px}.ba-volts{min-height:42px}.ba .ba-btn.icon{width:44px;min-height:44px}.ba-tell{grid-template-columns:1fr;padding:8px 12px 10px;border-radius:14px}.ba-tell h2{font-size:22px}.ba-tell .role{font-size:14px}.ba-moves,.ba-keys{display:none}.ba .ba-btn.go{min-height:50px;font-size:20px;padding:0 34px 3px}.ba-end{padding:0 4px 4px}.ba-level{display:block}.ba-level>span{display:none}.ba-top{font-size:18px}.ba-top .n{font-size:22px;padding:6px 10px;min-width:46px}.ba-hold{top:calc(62px + var(--safe-t))}.ba-event{top:calc(100px + var(--safe-t));font-size:15px;padding:5px 12px}.ba-side canvas{width:52px;height:52px}.ba-side b{font-size:16px}.ba-side.many canvas{width:34px;height:34px}.ba-side.many b{font-size:14px}.ba-side.many small{display:none}.ba-side>div{width:min(236px,29vw)}.ba-big{top:20%}.ba-big span{max-width:36vw}.ba-done{gap:18px;padding-top:calc(10px + var(--safe-t));padding-bottom:calc(12px + var(--safe-b))}.ba-card{padding:10px 14px 13px;gap:7px;border-radius:18px;border-width:3px}.ba-gain svg{width:26px;height:26px}.ba-gain i{height:17px}.ba-new{padding:5px 12px 5px 5px;gap:10px}.ba-new canvas{width:44px;height:44px}.ba-new b{font-size:17px}.ba-nums{gap:4px 22px}.ba-nums b{font-size:21px}.ba-star canvas{width:38px;height:38px}.ba-card .ba-row{gap:8px;flex-wrap:nowrap}.ba-card .ba-row .ba-btn{padding:0 14px;min-height:46px;font-size:15px}.ba-card .ba-row .go{font-size:18px;padding:0 20px 3px;min-height:48px}}
/* phones held upright */
@media(max-width:760px) and (min-aspect-ratio:1/3) and (max-aspect-ratio:1/1){.ba-shop{display:flex;flex-direction:column;gap:10px;padding:calc(10px + var(--safe-t)) 14px 0;overflow-y:auto;pointer-events:auto}.ba-bar{padding:0;gap:8px;flex:none}.ba-logo{font-size:22px}.ba-volts{padding:0 10px 0 6px;min-height:44px}.ba-volts i,.ba-volts small{display:none}.ba .ba-btn.icon{width:44px;min-height:44px}.ba-show{flex:none;height:27vh;min-height:170px}.ba-tell{flex:none;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 14px;padding:11px 14px 13px;border-radius:16px}.ba-tell h2{font-size:25px}.ba-moves{grid-column:1/3;gap:5px}.ba-moves b{display:inline;font-size:15px}.ba-moves p{font-size:14px}.ba-stats{margin-top:2px!important;gap:5px}.ba-right{display:contents}.ba-pick{overflow:visible;flex:none;gap:12px;margin:0 -14px;padding:14px 14px 12px;background:#3a2f94;border-top:3px solid var(--ink)}.ba-bots{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.ba-end{position:sticky;bottom:0;margin:0 -14px;padding:10px 14px calc(12px + var(--safe-b));background:#2b2370;border-top:3px solid var(--ink);gap:10px;z-index:3}.ba-level{flex:none}.ba-level>span{display:none}.ba .ba-seg button{padding:0 9px;font-size:14px}.ba-end .go{flex:1;padding:0 10px 4px;min-height:56px}.ba-keys{padding-bottom:4px}
.ba-done{display:flex;flex-direction:column;justify-content:flex-end;gap:12px;padding:calc(20px + var(--safe-t)) 14px calc(14px + var(--safe-b))}.ba-done .head{align-self:center;margin-bottom:auto}.ba-card{width:100%;max-height:58%;padding:16px;border-radius:18px;gap:12px;flex:none}.ba-card .ba-row .ba-btn{flex:1 1 auto}
.ba-feed{top:calc(132px + var(--safe-t));font-size:13.500px}.ba-top{font-size:20px}.ba-top .n{min-width:50px;font-size:25px;padding:7px 9px}.ba-top .c{min-width:86px;padding:5px 9px}.ba .ba-pause{top:calc(10px + var(--safe-t));right:10px}.ba-top,.ba-bossbar{top:calc(10px + var(--safe-t));left:14px;transform:none}.ba-bossbar{width:calc(100% - 84px)}.ba-hold{top:calc(76px + var(--safe-t))}.ba-side canvas{width:56px;height:56px}.ba-side b{font-size:16px}.ba-side small{font-size:14px}.ba-side>div{gap:8px}.ba-side.many canvas{width:36px;height:36px}.ba-side.many b{font-size:14px}.ba-side.many small{display:none}.ba-meet{padding:0 10px}.ba-wait{bottom:44%}.ba-big{top:15%}.ba-meet{padding-top:9vh}}
@media(max-width:760px),(max-width:1000px) and (max-aspect-ratio:1/1){.ba .friends span{display:none}.ba .friends{padding:0 12px}}
@media(max-width:760px) and (max-aspect-ratio:1/1){.ba .ba-end .ba-btn.go{padding:0 6px 4px;font-size:22px;min-width:0}.ba .ba-end .ba-seg button{padding:0 8px;font-size:13px}.ba .ba-end{gap:8px}}
@media(max-height:560px) and (min-aspect-ratio:1/1){.ba .ba-bot b{font-size:12.500px}.ba .friends{min-height:50px}}
/* the lobby */
.ba-lob{position:absolute;inset:0;display:grid;grid-template:auto auto minmax(0,1fr) auto/minmax(290px,.92fr) minmax(0,1.2fr);grid-template-areas:"bar bar" "code pick" "teams pick" "teams end";gap:12px 24px;padding:calc(16px + var(--safe-t)) calc(26px + var(--safe-r)) calc(18px + var(--safe-b)) calc(26px + var(--safe-l))}
.ba-lob .ba-bar{padding-bottom:0}.ba-lob .ba-pick{grid-area:pick}.ba-lob .ba-end{grid-area:end;flex-wrap:wrap}
.ba-code{grid-area:code;display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:12px 16px 14px;border:3px solid var(--ink);border-radius:18px;background:var(--panel)}
.ba-code p{flex:1 1 100%;font-size:14.500px;color:var(--soft)}.ba-code strong{font:400 40px/1 ${FONT};letter-spacing:.14em;color:var(--gold);margin-right:auto;user-select:text;-webkit-user-select:text}
.ba-teams{grid-area:teams;display:grid;align-content:start;gap:14px;overflow-y:auto;min-height:0;scrollbar-width:thin;scrollbar-color:#6d62d6 transparent}
.ba-team{display:grid;gap:7px}.ba-team h3{display:flex;align-items:center;gap:10px;font:400 17px/1.2 ${FONT};color:#fff}.ba-team h3::before{content:"";width:14px;height:14px;border-radius:5px;border:2px solid var(--ink);background:var(--c)}
.ba-seats{display:grid;gap:7px}.ba-seats.wide{grid-template-columns:repeat(2,minmax(0,1fr))}
.ba-seat{display:flex;align-items:center;gap:11px;min-height:56px;padding:0 10px 0 0;border:3px solid var(--ink);border-radius:14px;background:var(--b);overflow:hidden}
.ba-seat canvas{width:52px;height:52px;flex:none;background:var(--c)}.ba-seat span{flex:1;min-width:0}.ba-seat b,.ba-seat small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ba-seat b{font:400 17px/1.2 ${FONT}}.ba-seat small{font-size:13px;color:#e4e0ff}
.ba-seat.empty{background:#2b2465;border-style:dashed;border-color:#5a50b0;color:var(--soft);padding-left:14px}.ba-seat.empty b{font-size:15px}
.ba .ba-out{width:34px;height:34px;min-height:0;flex:none;padding:0;border:0;border-radius:10px;background:rgba(23,27,56,.35);font:600 17px/1 system-ui}
.ba-lob .ba-bots{grid-template-columns:repeat(6,minmax(0,1fr))}
.ba-say{flex:1;min-width:170px;font-size:15px;line-height:1.3;color:#e4e0ff}.ba-lob h4{margin:0;font:400 16px/1.2 ${FONT};color:#fff}
.ba-ask{display:grid;gap:14px}.ba-ask p{font-size:16px;color:#e4e0ff}.ba-ask input{width:100%;min-height:62px;padding:0 14px;border:4px solid var(--ink);border-radius:16px;background:#fff;color:var(--ink);font:400 34px/1 ${FONT};letter-spacing:.18em;text-align:center;text-transform:uppercase;user-select:text;-webkit-user-select:text}.ba-ask input:focus{outline:4px solid var(--gold)}
.ba-box .oops{color:#ffb3bb;min-height:1.3em}.ba-box .oops:empty{display:none}.ba-or{display:flex;align-items:center;gap:12px;color:var(--soft);font-size:14px}.ba-or::before,.ba-or::after{content:"";flex:1;height:2px;background:var(--line)}
.ba-name{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:15px;color:var(--soft)}.ba-name b{color:#fff;font:400 18px/1 ${FONT}}
.ba-net{position:absolute;left:50%;top:calc(82px + var(--safe-t));transform:translateX(-50%);padding:8px 16px;border-radius:12px;background:#ffd23f;color:var(--ink);border:3px solid var(--ink);font-size:15px;white-space:nowrap}
.ba-ends{display:grid;gap:6px}
@media(max-height:560px) and (min-aspect-ratio:1/1){.ba-lob{gap:7px 14px;padding-top:calc(8px + var(--safe-t));padding-bottom:calc(8px + var(--safe-b))}.ba-code{padding:7px 12px 9px}.ba-code p{display:none}.ba-code strong{font-size:27px}.ba-code .ba-btn.small{padding:0 11px;font-size:13px;gap:6px}.ba-code .ba-btn svg{display:none}.ba-teams.two{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ba-seat{min-height:42px;gap:7px}.ba-seat canvas{width:36px;height:36px}.ba-seat b{font-size:13px}.ba-seat small{font-size:11.500px}.ba-seat.empty{padding-left:9px}.ba-seat.empty b{font-size:12px}.ba .ba-out{width:28px;height:28px}.ba-lob h4{display:none}.ba-team h3{font-size:14px}.ba-say{font-size:13px}}
@media(max-width:760px) and (max-aspect-ratio:1/1){.ba-lob{display:flex;flex-direction:column;overflow-y:auto;padding:calc(10px + var(--safe-t)) 14px 0;gap:12px}.ba-lob>*{flex:none}.ba-teams{overflow:visible}.ba-lob .ba-pick{margin:0;padding:0;border:0;background:none}.ba-lob .ba-bots{grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.ba-lob .ba-bot b{font-size:10.500px;height:20px}.ba-lob .ba-bot{padding-bottom:20px}.ba-lob .ba-end{margin-top:auto}.ba-code strong{font-size:32px;letter-spacing:.1em}.ba-code .ba-btn.small{padding:0 11px;font-size:14px}.ba-code .ba-btn svg{display:none}}
.ba-lob .ba-say{flex:1 1 calc(100% - 290px)}
@media(max-width:1080px) and (min-width:761px){.ba .ba-end .ba-btn.go{flex:0 1 auto;min-width:0;padding:0 18px 4px}.ba .ba-bot b{font-size:13px}}
/* tablets held upright */
@media(max-aspect-ratio:1/1) and (min-width:761px){.ba-lob{grid-template:auto auto minmax(0,1fr) auto/minmax(0,.9fr) minmax(0,1.1fr);grid-template-areas:"bar bar" "code code" "teams pick" "end end"}.ba-lob .ba-say{flex:1}.ba .ba-bot b{font-size:12px;letter-spacing:-.01em}}
/* phones held upright */
@media(max-width:760px) and (max-aspect-ratio:1/1){.ba-code.can-share [data-do=copyLink]{display:none}.ba-lob .ba-say{flex:1 1 50%;min-width:130px;font-size:14px}}
@media(max-width:380px) and (max-aspect-ratio:1/1){.ba-lob .ba-bot b{font-size:9.500px!important;letter-spacing:-.03em}}
/* phones held sideways, where a browser's own bars take even more of the height */
@media(max-height:560px) and (min-aspect-ratio:1/1){
.ba .ba-end{gap:9px}.ba .ba-end .ba-seg button{padding:0 11px;font-size:13.500px}.ba .ba-end .ba-btn.go{flex:1 1 96px;min-width:0;max-width:230px;padding:0 10px 3px}.ba .friends{padding:0 13px;font-size:15px}
.ba-shop .ba-pick{gap:9px}.ba-shop .ba-bots{gap:7px}.ba .ba-shop .ba-bot{aspect-ratio:auto;height:clamp(46px,16.500vh,80px)}.ba-shop .ba-show{min-height:0}.ba .ba-shop,.ba .ba-lob{padding-bottom:max(8px,var(--safe-b))}
.ba-lob{grid-template:auto auto minmax(0,1fr) auto/minmax(0,.86fr) minmax(0,1.14fr);grid-template-areas:"bar bar" "code pick" "teams pick" "end end";gap:7px 14px}
.ba-lob .ba-end{flex-wrap:nowrap}.ba .ba-lob .ba-end .ba-btn.go{max-width:180px}.ba-lob .ba-say{position:absolute;left:calc(176px + var(--safe-l));right:calc(182px + var(--safe-r));top:calc(8px + var(--safe-t));height:46px;display:flex;align-items:center;font-size:14px;line-height:1.2}.ba .ba-lob .ba-end .ba-btn{min-height:46px}.ba-lob .ba-end .ba-btn:not(.go){padding:0 13px;font-size:15px}.ba-lob .ba-seg button{min-height:36px!important}
.ba-code{flex-wrap:nowrap;padding:5px 7px 7px 12px;border-radius:14px}.ba-code.can-share [data-do=copyLink]{display:none}.ba-team{gap:5px}.ba-seats{gap:5px}.ba-seat{min-height:clamp(30px,11vh,42px)}.ba-seat canvas{width:clamp(28px,10vh,38px);height:clamp(28px,10vh,38px)}
.ba-lob .ba-pick{gap:9px}.ba-lob .ba-bots{gap:6px}.ba .ba-lob .ba-bot{aspect-ratio:auto;height:clamp(44px,16vh,70px)}
}
@media(max-height:560px) and (min-aspect-ratio:1/1) and (max-width:760px){
.ba-volts small{display:none}.ba-shop{grid-template-columns:minmax(0,.56fr) minmax(0,1.44fr)}.ba .ba-end .ba-seg button{padding:0 8px;font-size:12.500px}.ba .ba-bot b{font-size:10.500px;letter-spacing:-.02em}.ba .ba-bot .cost{font-size:13px;padding:3px 6px 3px 3px;gap:1px}.ba-lob .ba-say{font-size:12.500px}
}
/* results: the buttons stay in sight when there is a lot of news */
.ba-card .ba-row{position:sticky;bottom:-20px;margin:0 -22px -20px;padding:6px 22px 20px;background:var(--panel)}
@media(max-aspect-ratio:1/1) and (min-width:761px){.ba-done{display:flex;flex-direction:column;justify-content:flex-end;gap:18px;padding:calc(44px + var(--safe-t)) 30px calc(48px + var(--safe-b))}.ba-done .head{align-self:center;margin-bottom:auto}.ba-card{width:min(100%,580px);max-height:52%;flex:none}}
@media(max-width:760px) and (max-aspect-ratio:1/1){.ba-card{max-height:64%}.ba-card .ba-row{bottom:-16px;margin:0 -16px -16px;padding:4px 16px 16px}}
@media(max-width:760px) and (max-aspect-ratio:1/1) and (max-height:620px){.ba-done{padding-top:calc(10px + var(--safe-t))}.ba-done .head h2{font-size:38px}.ba-done .head p{font-size:15px;margin-top:2px}.ba-card{max-height:70%;gap:8px}.ba-nums b{font-size:22px}.ba-star canvas{width:38px;height:38px}.ba-card .ba-row{gap:8px;flex-wrap:nowrap}.ba-card .ba-row .ba-btn{min-height:50px;padding:0 10px 3px;font-size:16px}.ba-card .ba-row .go{font-size:19px}}
@media(max-height:560px) and (min-aspect-ratio:1/1){.ba.touch .ba-hint{top:auto;bottom:calc(10px + var(--safe-b));left:calc((100% + var(--free-l) + var(--safe-l) - var(--free-r) - var(--safe-r))/2);width:min(300px,calc(100% - var(--free-l) - var(--safe-l) - var(--free-r) - var(--safe-r)));padding:7px 12px;font-size:14px;line-height:1.2}}
@media(min-height:561px),(max-aspect-ratio:1/1){.ba.touch .ba-hud.storm .ba-hint{top:calc(112px + var(--safe-t))}}
@media(max-width:360px) and (max-aspect-ratio:1/1){.ba.touch .ba-hint{width:min(300px,64vw);padding:8px 12px;font-size:14px;line-height:1.25}}
@media(max-height:560px) and (min-aspect-ratio:1/1){.ba-card .ba-row{bottom:-13px;margin:0 -14px -13px;padding:3px 14px 13px}.ba-nums{gap:2px 18px}.ba-nums div{display:flex;align-items:baseline;gap:5px;font-size:13px}.ba-nums b{font-size:19px}.ba-new{padding:4px 10px 4px 4px;font-size:13.5px;line-height:1.18}.ba-new b{font-size:16px}.ba-new~.ba-star{display:none}}
@media(max-height:560px) and (min-aspect-ratio:1/1) and (max-width:700px){.ba-done{grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr);gap:10px;padding-left:calc(14px + var(--safe-l));padding-right:calc(14px + var(--safe-r))}.ba-done .head h2{font-size:38px}.ba-done .head p{font-size:15px}.ba-nums{gap:4px 16px}}
/* the same on phones with a notch, which takes some of the width */
@media(max-height:560px) and (min-aspect-ratio:1/1) and (max-width:880px){.ba .ba-bot b{font-size:11px;letter-spacing:-.02em}}
@media(max-height:560px) and (min-aspect-ratio:1/1) and (max-width:760px){.ba .ba-bot b{font-size:10.500px}}
@media(max-height:560px) and (min-aspect-ratio:1/1) and (max-width:600px){.ba .ba-lob .ba-bot b{font-size:9.500px}.ba-lob .ba-say{font-size:12px}}
@media(max-height:360px) and (min-aspect-ratio:1/1){.ba .ba-shop .ba-bot{height:50px}.ba .ba-lob .ba-bot{height:45px}.ba .ba-bot b{height:19px}.ba-bot::before{bottom:19px}.ba .ba-bot .cost{top:28%;padding:2px 6px 2px 3px;gap:1px;font-size:12px}.ba-bot .cost svg{width:12px;height:12px}.ba-code{padding:3px 6px 5px 11px}.ba-code strong{font-size:24px}.ba .ba-code .ba-btn.small{min-height:38px}.ba-team h3{font-size:13px}.ba .ba-seat{min-height:30px}.ba-seat canvas{width:28px;height:28px}.ba-seat small{display:none!important}}
@media(prefers-reduced-motion:reduce){.ba *,.ba *::before,.ba *::after{animation:none!important;transition:none!important}}
@media(max-width:1080px) and (min-width:761px){.ba-now b{font-size:18px}.ba-now small{font-size:13.5px}.ba-parts{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* phones held sideways */
@media(max-height:560px) and (min-aspect-ratio:1/1){.ba .ba-now{flex:1 1 60px;min-height:54px;border-radius:14px}.ba-now .what{padding:6px 10px 7px;gap:9px}.ba-now .what>svg{width:26px;height:26px}.ba-now b{font-size:16px}.ba-now small{font-size:12.5px;line-height:1.2}.ba-now em{padding:7px 10px 8px;font-size:12.5px}
.ba-tell{grid-template-columns:minmax(0,1fr)!important;gap:4px!important}.ba-stats{gap:2px!important;margin-top:4px!important}.ba-stats div{grid-template-columns:48px 1fr!important;font-size:12.5px!important;line-height:1.25}.ba-stats dd i{height:8px}.ba-paints{gap:6px}.ba .ba-paint{width:36px;height:36px;border-radius:11px}.ba-paint span{font-size:9.5px}.ba-paint span svg{width:12px;height:12px}
.ba .ba-lvl{min-height:36px;margin-top:2px;padding:2px 7px 3px 4px;gap:7px;border-width:2px;border-radius:11px}.ba-badge{min-width:28px;height:27px;font-size:15px}.ba-lvl b{font-size:13px}.ba-lvl .ba-slot{width:25px;height:25px}.ba-lvl .ba-slot svg{width:16px;height:16px}
.ba-over{padding-top:calc(10px + var(--safe-t));padding-bottom:calc(10px + var(--safe-b))}.ba-box.wide{gap:10px;padding:13px 15px 15px;border-radius:19px}.ba-box.wide h2{font-size:24px}.ba-games{gap:8px}.ba-game canvas{display:none}.ba-game span{padding:7px 10px 2px;gap:8px}.ba-game svg{width:22px;height:22px}.ba-game b{font-size:14.5px}.ba-game small{font-size:12px;padding:0 10px 8px;line-height:1.22}
.ba-up canvas{width:54px;height:54px;border-radius:14px}.ba-up{gap:12px}.ba-up>div{gap:4px}.ba-up p{font-size:13.5px}.ba-parts{gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}.ba .ba-part{min-height:58px;padding:7px 9px 8px 8px;gap:1px 9px}.ba-part .ba-slot{width:32px;height:32px}.ba-part .ba-slot svg{width:20px;height:20px}.ba-part b{font-size:14px}.ba-part small{font-size:12px;line-height:1.2}
.ba-moods{top:calc(62px + var(--safe-t))}.ba .ba-moods>button{width:42px;height:42px}.ba .ba-moods div button{width:50px;height:44px}.ba-moods canvas{width:44px;height:35px}}
@media(max-height:560px) and (min-aspect-ratio:1/1) and (max-width:760px){.ba-lvl i{display:none}.ba-lvl b{margin-left:auto;font-size:11.5px}.ba-tell .role{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12.5px!important}.ba-now em{padding:6px 8px 7px;font-size:11.5px}.ba-now small{font-size:11.5px}}
@media(max-height:360px) and (min-aspect-ratio:1/1){.ba-now small{display:none}.ba-now .what{padding:9px 10px 10px}.ba .ba-paint{width:29px;height:29px;border-radius:9px}.ba-paint span{font-size:8px}.ba-paint span svg{display:none}.ba-paints{gap:4px}}
@media(max-height:560px) and (min-aspect-ratio:1/1) and (max-width:600px){.ba-lvl b{display:none}.ba-lvl{justify-content:center}}
/* phones held upright */
@media(max-width:760px) and (max-aspect-ratio:1/1){.ba-box.wide h2{font-size:25px}.ba .ba-now{flex:none;height:168px}.ba-games{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.ba-game canvas{height:54px}.ba-game span{padding:8px 9px 2px;gap:7px}.ba-game svg{width:23px;height:23px}.ba-game b{font-size:14.5px}.ba-game small{font-size:12.5px;padding:0 9px 9px}.ba-parts{grid-template-columns:1fr;gap:9px}.ba .ba-part{min-height:62px}.ba-box.wide{padding:16px 14px}.ba-moods{flex-direction:column;align-items:flex-end}.ba-moods div{flex-wrap:wrap;width:190px;justify-content:center}}
.ba .ba-lob .ba-now{flex:1 1 90px;min-height:84px;max-height:240px}.ba div.ba-now:hover{transform:none}
@media(max-height:560px) and (min-aspect-ratio:1/1){.ba .ba-lob .ba-now{min-height:50px;flex:1 1 50px}.ba-lob .ba-now .what{padding:5px 9px 6px}}
@media(max-height:330px) and (min-aspect-ratio:1/1){.ba .ba-now{min-height:46px}.ba-now .what{padding:6px 9px 7px}}
@media(max-width:760px) and (max-aspect-ratio:1/1){.ba .ba-lob .ba-now{height:118px}}
/* short screens: the results leave out the best robot, so your own news fits */
@media(max-height:400px) and (min-aspect-ratio:1/1),(max-height:700px) and (max-aspect-ratio:1/1){.ba-card .ba-star{display:none}}
${P.CSS}${M.CSS}`;
    // The wiring on the wall behind the workshop
    const wall = () => {
        const p = [], d = []; let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 46; i++) { let x = Math.floor(r() * 40) * 40, y = Math.floor(r() * 16) * 40, s = `M${x} ${y}`; d.push([x, y]); const way = r() < 0.5 ? 1 : -1; for (let k = 0; k < 3; k++) { const a = 40 * (1 + Math.floor(r() * 5)), b = 40 * (1 + Math.floor(r() * 2)) * (r() < 0.5 ? 1 : -1); x += a * way; s += `H${x}`; x += Math.abs(b) * way; y += b; s += `L${x} ${y}`; } d.push([x, y]); p.push(s); }
        return `<svg viewBox="0 0 1600 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="none" stroke="#4a3eb0" stroke-width="6" stroke-linejoin="round" d="${p.join('')}"/>${d.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#3a2f94" stroke="#5a4dc6" stroke-width="5"/>`).join('')}</svg>`;
    };

    // ---------- opening and closing ----------
    const open = (view, from = document.activeElement, o = {}) => {
        if (ui) return;
        V = view;
        // A shadow root keeps the site's styles out of the game, and the game's styles out of the site
        const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), el = document.createElement('div');
        host.id = 'byte-arena'; host.className = 'no-icons'; el.className = 'ba'; el.tabIndex = -1;
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Byte Arena');
        const look1 = document.createElement('style'); look1.textContent = CSS; root.append(look1, el); document.body.appendChild(host);
        el.innerHTML = `<div class="ba-wall">${wall()}</div><canvas class="ba-view" aria-hidden="true"></canvas><canvas class="ba-paper" aria-hidden="true"></canvas>
            <div class="ba-hud" hidden>
                <div class="ba-meet" hidden></div><div class="ba-feed"></div><div class="ba-top"></div><div class="ba-bossbar" hidden></div><div class="ba-hold" hidden></div><div class="ba-xp" hidden><span></span></div><div class="ba-build"></div><div class="ba-combo" hidden></div><div class="ba-event" role="status" hidden></div>
                <div class="ba-big" role="status"></div><div class="ba-wait" hidden></div><div class="ba-hint" hidden></div>
                <button type="button" class="ba-btn small ba-pause" data-do="pause">Pause</button>
                ${P.HTML}<div class="ba-net" role="status" hidden></div><div class="ba-turn" hidden>${ICON.turn}<span>Turn your device sideways to see more of the arena</span></div>
                <div class="ba-moods"><button type="button" data-do="moods" aria-label="Show a face" aria-expanded="false">${ICON.smile}</button><div hidden role="group" aria-label="Faces"></div></div>
                <div class="ba-acts"><button type="button" class="ba-act gadget" data-act="gadget" style="--c:#6fdcff" aria-label="Gadget"></button><button type="button" class="ba-act drive" data-act="drive" style="--c:#ffd23f" aria-label="Overdrive">${ICON.drive}<kbd>E</kbd><span>Overdrive</span></button></div>
            </div>
            <div class="ba-pickup"></div><div class="ba-screen"></div><div class="ba-over" hidden></div>`;
        const q = (s) => el.querySelector(s);
        ui = { host, root, el, wall: q('.ba-wall'), view: q('.ba-view'), paper: q('.ba-paper'), hud: q('.ba-hud'), meet: q('.ba-meet'), feed: q('.ba-feed'), top: q('.ba-top'), boss: q('.ba-bossbar'), hold: q('.ba-hold'), xp: q('.ba-xp'), build: q('.ba-build'), combo: q('.ba-combo'), cards: q('.ba-pickup'), slow: 0, event: q('.ba-event'), big: q('.ba-big'), wait: q('.ba-wait'), hint: q('.ba-hint'), gadget: q('.gadget'), moods: q('.ba-moods'), drive: q('.drive'), screen: q('.ba-screen'), over: q('.ba-over'), net: q('.ba-net'), turn: q('.ba-turn'), guard: 0, off: [], focus: from, overflow: document.body.style.overflow, at: '' };
        moodFaces(el);
        document.body.style.overflow = 'hidden';
        const s = load(), old = s.choice || {};
        if (ROBOTS[old.bot]) choice.bot = old.bot; if (MODES[old.mode]) choice.mode = old.mode; if (LEVELS[old.level] || old.level === 'auto') choice.level = old.level;
        try { V.open(ui.view, ui.paper, { quality: look(), calm: calm(), shakes: setting('shake', s) }); } catch (e) { const back = ui; ui = null; document.body.style.overflow = back.overflow; host.remove(); throw e; }
        S.set({ sound: setting('sound', s), music: setting('music', s) }); S.wake();
        const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); ui.off.push(() => t.removeEventListener(type, fn, o)); };
        on(window, 'resize', resize); on(window, 'keydown', keyDown, true); on(window, 'keyup', keyUp, true);
        on(window, 'blur', () => { quiet(); if (!net) pause(); });
        on(document, 'visibilitychange', () => { if (document.hidden) { if (net) hidden(true); else pause(); S.tune(null); stopLoop(); } else if (ui) { hidden(false); if (ui.at === 'match' || ui.at === 'lobby') P.awake(true); S.tune(G ? was.song || 'fight' : 'shop'); loop(); } });
        on(el, 'click', click); on(el, 'pointerdown', () => S.wake(), true); on(el, 'contextmenu', (e) => e.preventDefault());
        P.open(el, { set: pads(s), playing, act, pause, walk, enter, take: (n) => take(n), back: () => { if (!ui.over.hidden) back(); else if (ui.at === 'done') leaveDone(); } });
        on(window, 'pagehide', () => { if (net || L.code) N.leave(); });
        N.watch(friendsNews);
        on(ui.view, 'webglcontextlost', (e) => { e.preventDefault(); if (ui && !ui.closing) { ui.lost = true; pause(); } }); on(ui.view, 'webglcontextrestored', () => { if (ui) ui.lost = false; });
        shop();
        if (o.join) friends(o.join); else if (N.left()) stillOpen(); else N.tidy();
    };
    const close = () => {
        if (!ui) return;
        hidden(false); N.leave(); N.watch(null); net = null;
        stopLoop(); ui.closing = true; ui.off.forEach(f => f()); S.close(); R.stop(); P.close(); V.close();
        document.body.style.overflow = ui.overflow; ui.host.remove();
        const back = ui.focus; ui = null; G = null; V = null; keys = {};
        if (back && back.isConnected && back.focus) back.focus();
    };
    const resize = () => { if (!ui) return; V.resize(); P.layout(); aimStage(); if (G && G.paused) V.frame(G, 0, []); };
    const quiet = () => { keys = {}; P.quiet(); if (G) Object.assign(G.input, { x: 0, y: 0, fire: false, tap: 0, aim: null }); moods(false); };
    const moodFaces = (root) => root.querySelectorAll('canvas[data-mood]').forEach(c => ArenaWords.screen(c.getContext('2d'), Number(c.dataset.mood), 52, 41, 96));
    // The faces you have: six from the start, more from the reward road
    const FACE_NAMES = ['Happy', 'Laughing', 'Surprised', 'Oops', 'Angry', 'Good game', 'Cool', 'In love', 'Sleepy', 'Party', 'Dizzy', 'Crown'], KEYS10 = '1234567890';
    const myFaces = () => { const s = load(); return EMOTES.map((id, i) => i).filter(i => i < 6 || A.has(s, 'face', EMOTES[i])); };
    const wheel = () => { const box = ui.moods.children[1]; box.innerHTML = myFaces().map((i, n) => `<button type="button" data-emote="${i + 1}" aria-label="${FACE_NAMES[i]}"><canvas width="104" height="82" data-mood="${i}" aria-hidden="true"></canvas>${KEYS10[n] ? `<kbd>${KEYS10[n]}</kbd>` : ''}</button>`).join(''); moodFaces(box); };
    const moods = (v) => { if (!ui) return; const [b, box] = ui.moods.children, on = v ?? box.hidden; box.hidden = !on; b.setAttribute('aria-expanded', String(on)); };
    const mood = (n) => { if (playing()) G.input.emote = n; moods(false); };
    // Outbreak: three cards, pick one
    const take = (n) => { if (!G || !G.me.offer || performance.now() < (ui.cardGuard || 0)) return; if (net && net.copy) net.copy.choose(n); else R.choose(n); cardsNow(); ui.el.focus({ preventScroll: true }); };
    const cardsNow = () => {
        const f = G && G.me, solo = !!G && G.robots.length === 1, key = f && f.offer && !G.over ? `${f.offer.join()}/${f.offerNo}` : ''; if (key && !solo) { const n = Math.ceil(f.offerT), q = ui.cards.querySelector('h3 u'); if (q && q.textContent !== String(n)) q.textContent = n; } if (was.cards === key) return;
        was.cards = key; ui.el.classList.toggle('picking', !!key && solo); ui.el.classList.toggle('choosing', !!key && !solo); ui.cards.innerHTML = key ? M.cards(f, G.storm.level, !solo) : ''; if (key) { ui.cardGuard = performance.now() + 380; if (solo) { Object.assign(G.input, { fire: false, tap: 0 }); P.quiet(); if (P.controller) ui.cards.querySelectorAll('button')[1]?.focus({ preventScroll: true }); } }
    };

    // ---------- keys and touch ----------
    const PLAY = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyE', 'KeyQ', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0']);
    const playing = () => !!G && !G.paused && !G.over && ui.over.hidden;
    const keyDown = (e) => {
        if (!ui) return;
        S.wake();
        const writing = ui.root.activeElement && ui.root.activeElement.tagName === 'INPUT';
        if (e.key === 'Tab') {                 // keep keyboard focus inside the window
            const from = ui.over.hidden ? ui.el : ui.over, all = [...from.querySelectorAll('button, input')].filter(b => b.offsetParent);
            if (!all.length) return;
            const i = all.indexOf(ui.root.activeElement), n = e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : (i + 1) % all.length;
            e.preventDefault(); e.stopPropagation(); all[n].focus(); return;
        }
        e.stopPropagation();                   // the site's own shortcuts stay quiet while playing
        // Still holding Space from the match? Don't let that press a button on the results screen
        if ((e.code === 'Space' || e.code === 'Enter') && (performance.now() < ui.guard || (G && G.over))) { e.preventDefault(); return; }
        if (e.key === 'Escape') { e.preventDefault(); if (!ui.over.hidden) back(); else if (playing()) pause(); else if (ui.at === 'done') leaveDone(); else if (ui.at === 'lobby') askLeave(); else if (ui.at === 'shop' && !PAGE) close(); return; }
        if (writing) { if (e.key === 'Enter') { e.preventDefault(); const go = ui.over.querySelector('[data-do=joinGo]'); if (go) go.click(); } return; }
        if (!playing() || !PLAY.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault(); P.touch(false);
        if (G.me.offer && /^Digit[123]$/.test(e.code)) { if (!e.repeat) take(Number(e.code.slice(5)) - 1); return; }
        if (!e.repeat && e.code === 'Space') G.input.tap = 0.2;
        if (!e.repeat && e.code === 'KeyE') act('drive'); if (!e.repeat && e.code === 'KeyQ') act('gadget'); if (!e.repeat && e.code.startsWith('Digit')) { const f = myFaces()[(Number(e.code.slice(5)) + 9) % 10]; if (f !== undefined) mood(f + 1); }
        keys[e.code] = true;
    };
    const keyUp = (e) => { keys[e.code] = false; if (e.code === 'Space' && ui && (performance.now() < ui.guard || playing())) e.preventDefault(); };
    const act = (what) => { if (playing()) G.input[what] = true; };
    // A game controller walks through the buttons before a match
    const walk = (x, y) => {
        const from = !ui.over.hidden ? ui.over : ui.cards.firstChild ? ui.cards : ui.screen, all = [...from.querySelectorAll('button')].filter(b => b.offsetParent && b.getAttribute('aria-disabled') !== 'true'), now = ui.root.activeElement; if (!all.length) return;
        if (!all.includes(now)) { (from.querySelector('.go') || all[from === ui.cards ? 1 : 0] || all[0]).focus(); return; }
        const a = now.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, score = 1e9;
        all.forEach(b => { const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - ax, dy = q.top + q.height / 2 - ay, on = x ? dx * x : dy * y, off = Math.abs(x ? dy : dx); if (on > 4 && on + off * 2.2 < score) { score = on + off * 2.2; best = b; } });
        if (best) { best.focus(); S.ui('pick'); }
    };
    const enter = () => { const b = ui.root.activeElement; if (b && b.tagName === 'BUTTON' && !(performance.now() < ui.guard)) b.click(); };

    // ---------- the loop ----------
    const loop = () => { if (!raf && ui) { lastT = performance.now(); raf = requestAnimationFrame(tick); } };
    const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };
    const clockNow = () => performance.now();
    const advance = (dt) => {
        if (!G) return;
        if (!G.auto) { if (playing()) { if (!(G.me.offer && G.robots.length === 1 && P.controller)) P.feed(G, keys); } else Object.assign(G.input, { x: 0, y: 0, fire: false, tap: 0, aim: null }); }
        const now = clockNow();
        if (!net) R.step(dt);
        else if (net.host) { if (net.going) { net.host.before(now); R.step(dt); net.host.hear(G.news); if (now >= net.next) { net.next = now + ArenaShare.STEP; N.share(net.host.pack(now)); } } else ready(); }
        else { net.copy.step(dt, now); if (now >= net.next) { const t = net.copy.pressed(now); if (t) { net.next = now + 60; N.press(t); } } }
        // Out, and the match goes on: watch somebody from your team, or with friends anybody who is still playing
        const me = G.me, watch = me.dead && !G.over && (MODES[G.mode].kind === 'free' || G.mode === 'rounds');
        if (!watch) G.eye = null; else if (!G.eye || G.eye.dead) G.eye = G.robots.find(f => !f.dead && f.team === me.team) || (net && (G.robots.find(f => !f.dead && f.key) || G.robots.find(f => !f.dead))) || null;
    };
    // When the host looks at something else, browsers stop drawing. A small timer keeps the match going for the friends
    const hidden = (v) => {
        if (v && net && net.host && !net.timer) { try { net.timer = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)'], { type: 'text/javascript' }))); let last = clockNow(); net.timer.onmessage = () => { if (!ui || !G || !net) return; const now = clockNow(); advance(clamp((now - last) / 1000, 0, 0.1)); last = now; G.news.length = 0; if (G.over && G.endIn <= 0) { hidden(false); done(); } }; } catch (e) { /* the match waits for you */ } }
        else if (!v && net && net.timer) { net.timer.terminate(); net.timer = null; }
    };
    const tick = (now) => {
        raf = 0;
        if (!ui) return;
        const dt = clamp((now - lastT) / 1000, 0, 0.05), real = clamp((now - lastT) / 1000, 0, 1); lastT = now;
        if (ui.lost) { raf = requestAnimationFrame(tick); return; }
        if (ui.at === 'match' && G && !G.paused) {
            // A tiny stop on your knockouts, and a slow ending. Only when you play alone
            if (ui.stop > 0) ui.stop -= dt; else if (ui.slow > 0) ui.slow -= dt;
            advance(ui.stop > 0 ? dt * 0.08 : ui.slow > 0 ? dt * 0.32 : dt); if (!ui || !G) return;
            const news = G.news.splice(0).filter(e => !e.to || e.to === G.me); tally(news);
            if (!net) for (const e of news) { if (e.k === 'ko' && e.by === G.me && e.q !== G.me) ui.stop = 0.075; else if (e.k === 'finish' && !G.storm) { ui.stop = 0; ui.slow = 0.9; } }
            if (G.storm) { cardsNow(); if (G.me.offer && G.robots.length === 1 && P.controller) P.menu(); }
            // The score bar first: the little portraits in it are drawn on the same canvas as the match
            S.play(G, news); hud(news, dt); if (!ui || !G) return; V.frame(G, dt, news, null, real); P.show(G); P.feel(G, news);
            if (G.over && G.endIn <= 0) done();
        } else if (ui.at !== 'match') { V.stageFrame(dt); P.menu(); }
        if (!raf && ui && !(G && G.paused)) raf = requestAnimationFrame(tick);
    };

    // What you did in this match, for your quests and records
    const tally = (news) => {
        const me = G.me, c = was.count; if (!c) return;
        for (const e of news) {
            if (e.k === 'ko' && e.by === me && e.q !== me) { c.run = G.t - c.last < 6 ? c.run + 1 : 1; c.last = G.t; if (c.run === 2) c.doubles++; }
            else if (e.k === 'onFire' && e.q === me) c.fires++;
            else if (e.by === me) { if (e.k === 'drive') c.drives++; else if (e.k === 'gadget') c.gadgets++; else if (e.k === 'gotCell') c.cells++; else if (e.k === 'gotBit') c.bits++; else if (e.k === 'squash') c.squashed++; }
        }
    };

    // ---------- the workshop ----------
    const face = (id, paint = 0) => `<canvas width="168" height="168" data-face="${id}" data-paint="${paint}" aria-hidden="true"></canvas>`;
    const faces = (root) => root.querySelectorAll('canvas[data-face]').forEach(c => { const p = V.portrait(c.dataset.face, Number(c.dataset.paint)); if (p) c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); });
    const shop = () => {
        const s = load(); A.quests(s); save(s);
        if (net || L.code) { hidden(false); net = null; N.leave(); }
        P.awake(false); G = null; R.stop(); stopLoop(); quiet(); ui.at = 'shop'; ui.over.hidden = true; ui.hud.hidden = true; ui.wall.hidden = false; ui.screen.hidden = false;
        if (!isOn(choice.bot, s)) choice.bot = 'ping';
        ui.screen.innerHTML = `<div class="ba-shop">
            <div class="ba-bar"><h2 class="ba-logo"><b>Byte</b> Arena</h2>
                ${M.league(s, face)}
                <button type="button" class="ba-btn small icon" data-do="settings" aria-label="Settings">${ICON.cog}</button>${closer()}</div>
            <div class="ba-show" aria-hidden="true"><div class="ba-paints"></div></div>
            <div class="ba-tell"></div>
            <div class="ba-right"><div class="ba-pick">
                <div class="ba-bots" role="group" aria-label="Robots">${IDS.map(id => { const ok = isOn(id, s), r = ROBOTS[id]; return `<button type="button" class="ba-bot" data-set="bot" data-v="${id}" style="--c:${r.color}" ${ok ? '' : `aria-disabled="true" aria-label="${r.name}, needs ${r.unlock} volts"`}>${face(id, ok ? paintOf(id, s) : 0)}${ok ? '' : `<span class="cost">${VOLT}${r.unlock}</span>`}<b>${r.name}</b></button>`; }).join('')}</div>
                <button type="button" class="ba-now" data-do="games" aria-label="Choose a game"></button>
                ${M.questRow(s)}<div class="ba-keys" ${s.played > 3 ? 'hidden' : ''}></div></div>
                <div class="ba-end"><div class="ba-level"><span>Rivals</span><div class="ba-seg" role="group" aria-label="How hard the rivals are">${GRADES.map(([id, n]) => `<button type="button" data-set="level" data-v="${id}">${n}</button>`).join('')}</div></div>
                    <button type="button" class="ba-btn friends" data-do="friends" aria-label="Play with friends">${ICON.friends}<span>With friends</span></button><button type="button" class="ba-btn go" data-do="play">Play</button></div>
            </div></div>`;
        ui.maps = {}; for (const id in MODES) { const n = MAPS[id].length; let i = Math.floor(Math.random() * n); if (n > 1 && `${id}${i}` === lastMap) i = (i + 1) % n; ui.maps[id] = i; }
        ui.cards.innerHTML = ''; ui.slow = ui.stop = 0; faces(ui.screen); moodFaces(ui.screen); picked(); turning(); turntable(); S.tune('shop'); loop();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(aimStage);         // the letters can change how tall the panels are
        ui.screen.querySelector('.go').focus({ preventScroll: true });
    };
    // The middle of a map, seen from above. big: how many times larger
    const smallMap = (c, mode, index, big = 1) => {
        const m = ArenaData.buildMap(mode, index), t = ArenaData.THEMES[m.theme], K = ArenaData.TILE, g = c.getContext('2d'), z = 13, cols = c.width / z / big, rows = c.height / z / big, x0 = (m.w - cols) / 2, y0 = Math.floor((m.h - rows) / 2) - 3;
        const at = (x, y) => (m.tiles[y] || [])[x], box = (x, y, color, h, top) => { g.fillStyle = 'rgba(20,12,50,.28)'; g.fillRect(x + 2, y + 2, z + 2, z); g.fillStyle = color; g.fillRect(x, y - h, z + 0.5, z + h); g.fillStyle = top; g.fillRect(x, y - h, z + 0.5, z - 2); };
        g.setTransform(big, 0, 0, big, 0, 0);
        for (let y = -1; y <= rows + 1; y++) for (let x = 0; x <= cols + 1; x++) { const tx = Math.floor(x0) + x, ty = y0 + y, X = (tx - x0) * z, Y = y * z, k = at(tx, ty); g.fillStyle = (tx + ty) % 2 ? t.floor : t.floor2; g.fillRect(X, Y, z + 0.5, z + 0.5); if (k === K.COOL) { g.fillStyle = t.fluid[1]; g.fillRect(X, Y, z + 0.5, z + 0.5); } }
        m.zones.forEach(q => { g.beginPath(); g.arc((q.x - x0) * z, (q.y - y0) * z, 2.6 * z, 0, 7); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); });
        for (let y = -1; y <= rows + 1; y++) for (let x = 0; x <= cols + 1; x++) { const tx = Math.floor(x0) + x, ty = y0 + y, X = (tx - x0) * z, Y = y * z, k = at(tx, ty), s = (m.skin[ty] || [])[tx]; if (k === K.WALL) box(X, Y, s === 1 ? '#8b93ab' : s === 2 ? ArenaWords.shade(t.cap, -0.3) : t.chip, 4, s === 1 ? t.sink : s === 2 ? t.cap : t.chipTop); else if (k === K.CRATE) box(X, Y, '#b87a12', 4, '#ffc93d'); else if (k === K.GRASS) { g.fillStyle = t.grass[0]; g.fillRect(X - 0.5, Y - 1, z + 1.5, z + 1); g.fillStyle = t.grass[1]; for (let i = 0; i < 5; i++) g.fillRect(X + (i * 5) % z, Y - 4 + (i * 7) % z, 3, 6); g.fillStyle = t.grass[2]; for (let i = 0; i < 3; i++) g.fillRect(X + 1 + (i * 6) % z, Y - 4 + (i * 9) % z, 2.5, 2.5); } }
    };
    // What changes when you pick something, without building the whole screen again
    const picked = () => {
        const s = load(), r = ROBOTS[choice.bot], q = (sel) => ui.screen.querySelector(sel), wins = winsWith(choice.bot, s), paints = V.paints ? V.paints(choice.bot) : [];
        ui.screen.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(choice[b.dataset.set] === b.dataset.v)));
        q('.ba-tell').style.setProperty('--c', r.color);
        const p = progress(pointsOf(choice.bot, s)), slots = slotsAt(p.l), mods = modsOf(choice.bot, s), now = q('.ba-now');
        q('.ba-tell').innerHTML = `<div><h2>${r.name}</h2><p class="role">${r.role}${wins ? `, ${many(wins, 'win')}` : ''}</p><dl class="ba-stats">${['Health', 'Speed', 'Power', 'Reach'].map((n, i) => `<div><dt>${n}</dt><dd aria-label="${r.stats[i]} out of 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= r.stats[i] ? 'on' : ''}"></i>`).join('')}</dd></div>`).join('')}</dl></div>
            <div class="ba-moves"><p><b>${r.attack[0]}</b> ${r.attack[1]}</p><p><b>Gadget: ${r.gadget[0]}</b> ${r.gadget[1]}</p><p><b>Overdrive: ${r.drive[0]}</b> ${r.drive[1]}</p></div>
            <button type="button" class="ba-lvl" data-do="upgrades" aria-label="${r.name} is level ${p.l}. Upgrades">
                <span class="ba-badge">${p.l}</span><i style="--v:${p.k}%"></i>${Array.from({ length: slots }, (_, i) => (mods[i] ? `<span class="ba-slot" style="--c:${MODULES[mods[i]].color}">${PART[mods[i]]}</span>` : '<span class="ba-slot none">+</span>')).join('')}<b>Upgrades</b></button>`;
        gameCard(now, choice.mode, true);
        q('.ba-paints').innerHTML = paints.map(([a, b], i) => { const ok = paintOpen(choice.bot, i, s), top = i >= PAINT_WINS.length; return `<button type="button" class="ba-paint" data-set-paint="${i}" style="--a:${a};--b:${b}" aria-pressed="${paintOf(choice.bot, s) === i}" ${ok ? `aria-label="Paint ${i + 1}"` : `aria-disabled="true" aria-label="${top ? `Black and gold, needs ${r.name} at level ${STEPS.length}` : `Paint ${i + 1}, needs ${PAINT_WINS[i]} wins with ${r.name}`}"`}>${ok ? '' : `<span>${ICON.lock}${top ? `level ${STEPS.length}` : `${PAINT_WINS[i]} wins`}</span>`}</button>`; }).join('');
        q('.ba-keys').innerHTML = P.controller ? `<span>Left stick moves, right stick aims, R2 or A shoots, R1 is Overdrive, L1 is ${r.gadget[0]}.</span>` : P.on ? `<span>${setting('lefty', s) ? 'Right' : 'Left'} thumb moves. The other one aims: ${setting('hold', s) ? 'it shoots while you hold it' : 'drag and let go to shoot'}, or tap to aim by itself.</span>` : `<span>${kbd('WASD')} move</span><span>${kbd('Space')} shoot, it aims for you</span><span>${kbd('Q')} ${r.gadget[0]}</span><span>${kbd('E')} Overdrive</span><span>${kbd('1')} to ${kbd(KEYS10[Math.min(10, myFaces().length) - 1])} faces</span>`;
    };
    // The game you're about to play. mine: you can choose another one
    const gameCard = (box, id, mine) => {
        const m = MODES[id], s = load(), top = (s.records || {}).wave, own = (s.waves || {})[choice.bot]; box.style.setProperty('--c', m.color);
        box.innerHTML = `<canvas width="760" height="300" aria-hidden="true"></canvas><span class="what">${ICON[id]}<span><b>${m.name}</b><small>${id === 'storm' && top ? `Your record is wave ${top}. ${own ? `With ${ROBOTS[choice.bot].name}: wave ${own}` : `You haven't tried it with ${ROBOTS[choice.bot].name} yet`}` : m.goal}</small></span>${mine ? '<em>Change game</em>' : ''}</span>`;
        smallMap(box.querySelector('canvas'), id, ui.maps[id], 2.35);
    };
    // All nine games
    const games = () => {
        const now = ui.at === 'lobby' && L.info ? L.info.mode : choice.mode;
        const fresh = !(load().records || {}).wave;
        over(`<div class="ba-box wide games"><div class="ba-row"><h2 style="margin-right:auto">Choose a game</h2><button type="button" class="ba-btn small" data-do="back">Back</button></div><div class="ba-games" role="group" aria-label="Games">${Object.entries(MODES).map(([id, k]) => `<button type="button" class="ba-game" data-mode="${id}" style="--c:${k.color}" aria-pressed="${now === id}"><canvas width="312" height="92" aria-hidden="true"></canvas>${id === 'storm' && fresh ? '<em>New</em>' : ''}<span>${ICON[id]}<b>${k.name}</b></span><small>${k.goal}</small></button>`).join('')}</div></div>`);
        ui.over.querySelectorAll('.ba-game').forEach(b => smallMap(b.querySelector('canvas'), b.dataset.mode, ui.maps[b.dataset.mode], 1.1));
        ui.over.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    };
    // Quests and the reward road
    const goals = () => { const s = load(), top = ui.over.hidden ? 0 : ui.over.scrollTop; A.quests(s); save(s); over(M.goals(s, face)); faces(ui.over); moodFaces(ui.over); ui.over.scrollTop = top; };
    const putOn = (kind, id) => { const s = load(); s.wear = { ...s.wear, [kind]: A.wear(s)[kind] === id ? '' : id }; save(s); goals(); const b = ui.over.querySelector(`[data-wear="${kind}/${id}"]`); if (b) b.focus({ preventScroll: true }); };
    // A robot's level, and the modules it can carry
    const upgrades = () => {
        const s = load(), id = choice.bot, r = ROBOTS[id], points = pointsOf(id, s), p = progress(points), slots = slotsAt(p.l), mods = modsOf(id, s), top = ui.over.hidden ? 0 : ui.over.scrollTop;
        over(`<div class="ba-box wide"><div class="ba-up" style="--c:${r.color}">${face(id, paintOf(id, s))}<div><h2>${r.name}, level ${p.l}</h2><i style="--v:${p.k}%"></i><p>${p.to ? `${points} of ${p.to} points. A match earns 4, a win 10, and every knockout 1 more. Level ${STEPS.length} brings a black and gold paint` : 'The highest level. Every module is open'}</p></div></div>
            <p>${slots === 2 ? 'It can carry two modules.' : slots ? 'It can carry one module, and two from level 5.' : 'The first module opens at level 2.'}</p>
            <div class="ba-parts" role="group" aria-label="Modules">${PARTS.map((k, i) => { const on = mods.includes(k), ok = p.l >= i + 2; return `<button type="button" class="ba-part" data-part="${k}" ${ok ? `aria-pressed="${on}"` : 'aria-disabled="true"'}><span class="ba-slot" style="--c:${MODULES[k].color}">${ok ? PART[k] : ICON.lock}</span><b>${MODULES[k].name}</b><small>${ok ? MODULES[k].note : `${MODULES[k].note}. Opens at level ${i + 2}`}</small></button>`; }).join('')}</div>
            <div class="ba-row end"><button type="button" class="ba-btn" data-do="back">Done</button></div></div>`);
        faces(ui.over); ui.over.scrollTop = top;
    };
    // Tap a module to put it in or take it out. When there's no room, the oldest one makes way
    const fit = (k) => {
        const s = load(), id = choice.bot, mods = modsOf(id, s), slots = slotsAt(rank(id, s));
        s.mods[id] = mods.includes(k) ? mods.filter(m => m !== k) : [...mods, k].slice(-slots); save(s);
        upgrades(); if (ui.at === 'shop') picked(); const b = ui.over.querySelector(`[data-part="${k}"]`); if (b) b.focus({ preventScroll: true });
    };
    const closer = () => (PAGE ? (installed() ? '' : `<button type="button" class="ba-btn small" data-do="site">Website</button>`) : '<button type="button" class="ba-btn small" data-do="close">Close</button>');
    const turntable = () => { V.shop(choice.bot, paintOf(choice.bot)); aimStage(); };
    // Put the 3D robot in the space the page leaves for it
    const aimStage = () => {
        if (!ui || !V) return;
        const W = ui.el.clientWidth, H = ui.el.clientHeight, box = ui.screen.querySelector('.ba-show');
        if (ui.at === 'shop' && box) { const b = box.getBoundingClientRect(), o = ui.el.getBoundingClientRect(), paints = 60; V.focus((b.left - o.left + (b.width - (b.width > 420 ? 0 : paints)) / 2) / W, (b.top - o.top + b.height * 0.5) / H, Math.min(b.height / H, (b.width - paints) / H * 0.86)); }
        if (ui.at === 'done') { const tall = W < H, head = ui.screen.querySelector('.head'), card = ui.screen.querySelector('.ba-card'); if (!head || !card) return; const a = head.getBoundingClientRect(), b = card.getBoundingClientRect(); if (tall) V.focus(0.5, (a.bottom + b.top) / 2 / H, clamp((b.top - a.bottom) / H, 0.18, 0.5)); else V.focus((a.left + a.width / 2) / W, (a.bottom + H) / 2 / H, clamp(Math.min((H - a.bottom) / H * 0.95, a.width / H * 0.72), 0.3, 0.8)); }
    };
    const remember = () => { const s = load(); s.choice = { bot: choice.bot, mode: choice.mode, level: choice.level }; save(s); };

    // ---------- settings and pause ----------
    const flip = (k, label, note) => `<div class="ba-opt"><span id="ba-${k}">${label}${note ? `<small>${note}</small>` : ''}</span><button type="button" class="ba-flip" role="switch" data-flip="${k}" aria-checked="${setting(k)}" aria-labelledby="ba-${k}"></button></div>`;
    const seg = (k, label, list, note) => `<div class="ba-opt ba-tall"><span>${label}${note ? `<small>${note}</small>` : ''}</span><div class="ba-seg" role="group" aria-label="${label}">${list.map(([v, n]) => `<button type="button" data-pad="${k}" data-v="${v}" aria-pressed="${String(setting(k)) === v}">${n}</button>`).join('')}</div></div>`;
    const thumbs = () => (P.on ? `${seg('size', 'Joystick size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']])}${seg('stick', 'Joysticks', [['follow', 'Follow my thumb'], ['stay', 'Stay in place']])}${seg('hold', 'Shoot', [['false', 'When I let go'], ['true', 'While I hold']])}${seg('lefty', 'Move with', [['false', 'Left thumb'], ['true', 'Right thumb']])}${navigator.vibrate ? flip('buzz', 'Vibration') : ''}` : '');
    const options = () => `${thumbs()}${flip('sound', 'Sound effects')}${flip('music', 'Music')}${V.flat ? '' : flip('shake', 'Screen shake')}
        <div class="ba-opt ba-tall"><span>Picture<small>${V.flat ? '3D needs a fast enough computer' : 'Pick Low or Simple if the game feels slow'}</small></span><div class="ba-seg" role="group" aria-label="Picture">${[['auto', 'Auto'], ['high', 'High'], ['low', 'Low'], ['flat', 'Simple']].map(([k, n]) => `<button type="button" data-look="${k}" aria-pressed="${look() === k}">${n}</button>`).join('')}</div></div>`;
    // Changing between 3D and the simple view opens the game again
    const setLook = (k) => {
        try { localStorage.setItem(LOOK, JSON.stringify(k)); } catch (e) { /* storage blocked */ }
        if ((k === 'flat') === !!V.flat && !V.flat) { V.setQuality(k); if (G) V.frame(G, 0, []); return; }
        if (net) return;            // not in the middle of a match with friends
        close(); if (typeof ByteArena !== 'undefined') ByteArena.open();
    };
    const over = (html) => { ui.over.innerHTML = html; ui.over.hidden = false; ui.over.scrollTop = 0; ui.over.querySelector('button').focus({ preventScroll: true }); };
    const settings = () => over(`<div class="ba-box"><h2>Settings</h2><div>${options()}${app()}</div><div class="ba-row end"><button type="button" class="ba-btn" data-do="back">Done</button></div></div>`);
    // The game can live on the home screen, where it opens on its own and works without internet
    const app = () => (installed() ? '' : `<div class="ba-opt"><span>Get the app<small>${PAGE ? 'Put it on your home screen. It also works without internet' : 'Open the game on its own page, ready to install. It also works without internet'}</small></span><button type="button" class="ba-btn small" data-do="app">${PAGE ? 'Install' : 'Open'}</button></div>`);
    const install = async () => {
        if (!PAGE) { location.href = `${location.origin}/arena/`; return; }
        const ask = window.ARENA_INSTALL; if (ask) { ask.prompt(); window.ARENA_INSTALL = null; return; }
        const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
        over(`<div class="ba-box"><h2>Get the app</h2><p>${apple ? 'In Safari, press the Share button (a square with an arrow), then <b>Add to Home Screen</b>.' : 'Open your browser\'s menu and press <b>Install app</b> or <b>Add to Home screen</b>.'}</p><p>Byte Arena then opens like any other app, and you can play against the computer without internet.</p><div class="ba-row end"><button type="button" class="ba-btn" data-do="back">OK</button></div></div>`);
    };
    const pause = () => {
        if (!ui || !playing()) return;
        // With friends the match goes on: this is only a menu
        if (net) { quiet(); over(`<div class="ba-box"><h2>Menu</h2><p>The match goes on while this is open.</p><div>${options()}</div><div class="ba-row"><button type="button" class="ba-btn go" data-do="back">Keep playing</button><button type="button" class="ba-btn" data-do="quit">${net.host ? 'Close the lobby' : 'Leave the match'}</button></div></div>`); return; }
        G.paused = true; quiet(); stopLoop(); S.tune(null);
        over(`<div class="ba-box"><h2>Paused</h2>${P.on ? '' : `<div class="ba-keys"><span>${kbd('WASD')} move</span><span>${kbd('Space')} shoot</span><span>${kbd('Q')} ${G.me.def.gadget[0]}</span><span>${kbd('E')} Overdrive</span><span>${kbd('1')} to ${kbd(KEYS10[Math.min(10, myFaces().length) - 1])} faces</span></div>`}<div>${options()}</div><div class="ba-row"><button type="button" class="ba-btn go" data-do="back">Keep playing</button><button type="button" class="ba-btn" data-do="shop">Leave match</button></div></div>`);
        ui.over.querySelector('[data-do=back]').focus({ preventScroll: true });
    };
    const back = () => { ui.over.hidden = true; const row = ui.at === 'shop' && ui.screen.querySelector('.ba-quests'); if (row) row.outerHTML = M.questRow(load()); if (ui.asking) { ui.asking = false; N.leave(); } if (G && G.paused) { G.paused = false; S.tune(was.song || 'fight'); loop(); ui.el.focus({ preventScroll: true }); } else if (G) ui.el.focus({ preventScroll: true }); else { const b = ui.screen.querySelector('.go, [data-do=settings]'); if (b) b.focus({ preventScroll: true }); } };

    const click = (e) => {
        const b = e.target.closest('button');
        if (!b || !ui.el.contains(b) || b.dataset.act) { if (!b && e.target.closest('.ba-show') && !ui.dragged) V.poke(); return; }
        const d = b.dataset;
        if (b.getAttribute('aria-disabled') === 'true') { S.ui('no'); return; }
        if (d.set && ui.at === 'lobby') { lobbyPick(d.set, d.v); return; }
        if (d.out) { N.remove(d.out); S.ui('tap'); return; }
        if (d.emote) { mood(Number(d.emote)); ui.el.focus({ preventScroll: true }); return; }
        if (d.mode) { ui.over.hidden = true; if (ui.at === 'lobby') { lobbyPick('mode', d.mode); return; } choice.mode = d.mode; remember(); S.ui('pick'); picked(); ui.screen.querySelector('.go').focus({ preventScroll: true }); return; }
        if (d.part) { S.ui('pick'); fit(d.part); return; }
        if (d.up !== undefined) { take(Number(d.up)); return; }
        if (d.wear) { S.ui('pick'); putOn(...d.wear.split('/')); return; }
        if (d.swap !== undefined) { const s = load(); if (A.swap(s, Number(d.swap))) { save(s); S.ui('pick'); goals(); } else S.ui('no'); return; }
        if (d.pad) { const s = load(); s.set[d.pad] = d.v === 'true' ? true : d.v === 'false' ? false : d.v; save(s); P.change(pads(s)); S.ui('tap'); b.parentNode.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); if (ui.at === 'shop') picked(); return; }
        if (d.set) {
            if (choice[d.set] === d.v) { if (d.set === 'bot') V.poke(); return; }
            choice[d.set] = d.v; remember(); S.ui('pick'); picked(); if (d.set === 'bot') turntable();
        } else if (d.setPaint) { const s = load(); s.paint[choice.bot] = Number(d.setPaint); save(s); S.ui('pick'); picked(); turntable(); const c = ui.screen.querySelector(`[data-face="${choice.bot}"]`); c.dataset.paint = d.setPaint; c.getContext('2d').clearRect(0, 0, c.width, c.height); faces(c.parentNode); const again = ui.screen.querySelector(`[data-set-paint="${d.setPaint}"]`); if (again) again.focus({ preventScroll: true }); }
        else if (d.flip) { const s = load(), v = !setting(d.flip, s); s.set[d.flip] = v; save(s); b.setAttribute('aria-checked', String(v)); if (d.flip === 'shake') V.shakes = v; else if (d.flip === 'buzz') P.change(pads(s)); else S.set({ [d.flip]: v }); S.ui('tap'); }
        else if (d.look) { S.ui('tap'); b.parentNode.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); setLook(d.look); }
        else if (d.do) { S.ui(d.do === 'play' ? 'start' : 'tap'); ({ close, play, shop, settings, pause, back, games, goals, upgrades, moods: () => { moods(); ui.el.focus({ preventScroll: true }); }, friends: () => friends(), makeGo, joinGo, goBack, tidyUp, retry: () => (N.left() ? goBack() : friends(N.last)), rename, copyLink, shareLink, swap, go, leaveLobby, quit, toLobby, app: install, site: () => { location.href = '/'; } })[d.do](); }
    };
    // Drag the robot in the workshop to turn it round
    const turning = () => { const box = ui.screen.querySelector('.ba-show'); if (!box || box.dataset.on) return; box.dataset.on = 1; let x = null; box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x = e.clientX; ui.dragged = false; box.setPointerCapture(e.pointerId); }); box.addEventListener('pointermove', (e) => { if (x === null) return; const dx = e.clientX - x; if (Math.abs(dx) > 2) ui.dragged = true; V.drag(dx); x = e.clientX; }); ['pointerup', 'pointercancel'].forEach(k => box.addEventListener(k, () => { x = null; })); };

    // ---------- a match ----------
    const play = () => {
        const s = load(), many_ = MAPS[choice.mode].length; let n = ui.maps[choice.mode] % many_;
        if (many_ > 1 && `${choice.mode}${n}` === lastMap) n = (n + 1) % many_;          // "Play again" gives you a different map
        lastMap = `${choice.mode}${n}`;
        G = R.start({ mode: choice.mode, bot: choice.bot, mods: modsOf(choice.bot, s), wear: A.wear(s), level: choice.level === 'auto' ? A.autoLevel(s.skill) : choice.level, map: n, bugLevel: s.bug, paint: paintOf(choice.bot, s) });
        G.first = s.played < 2; if (s.played > 3) G.intro = 2.5; P.big(); stagedMatch();
    };
    const stagedMatch = () => {
        stopLoop(); quiet(); ui.at = 'match'; ui.screen.hidden = true; ui.screen.innerHTML = ''; ui.over.hidden = true; ui.wall.hidden = true;
        was = { song: 'fight', hint: 0, moved: 0, count: { run: 0, last: -9, doubles: 0, fires: 0, drives: 0, gadgets: 0, cells: 0, bits: 0, squashed: 0 } }; ui.stop = ui.slow = 0; ui.cards.innerHTML = ''; ui.build.textContent = ''; ui.combo.hidden = ui.xp.hidden = true; ui.el.classList.remove('picking', 'choosing'); ui.hud.classList.toggle('storm', !!G.storm); wheel();
        V.level(G);
        meet(); ui.hud.hidden = false; ui.boss.hidden = G.mode !== 'bugs'; ui.top.hidden = G.mode === 'bugs'; [ui.wait, ui.hint, ui.event, ui.hold, ui.net].forEach(q => { q.hidden = true; }); ui.feed.textContent = ui.big.textContent = '';
        ui.hud.querySelector('.ba-pause').textContent = net ? 'Menu' : 'Pause';
        ui.gadget.innerHTML = `${GADGET[G.me.id]}<kbd>Q</kbd><span>${G.me.def.gadget[0]}</span>`; ui.gadget.setAttribute('aria-label', `Gadget: ${G.me.def.gadget[0]}`);
        // On a phone held upright you see less of the arena
        ui.turn.hidden = !(P.on && P.phone() && P.tall && !ui.turned); if (!ui.turn.hidden) { ui.turned = true; setTimeout(() => { if (ui) ui.turn.hidden = true; }, 4500); }
        P.layout(); P.awake(true); ui.el.focus({ preventScroll: true }); S.tune('fight'); loop();
    };
    const card = (f) => `<div style="--c:${ROBOTS[f.id].color}">${face(f.id, f.paint)}<span><b>${esc(f.name)}</b><small>${ROBOTS[f.id].name}${net && !f.key ? ', computer' : ''}</small></span></div>`;
    const meet = () => {
        const mine = G.robots.filter(f => f.team === G.me.team), them = G.robots.filter(f => f.team !== G.me.team), solo = G.mode === 'solo', first = [G.me, ...mine.filter(f => f !== G.me)];
        const side = (list, cls, b) => `<div class="ba-side ${cls}" style="--b:${b}">${list.map(card).join('')}</div>`;
        ui.meet.innerHTML = solo ? side([G.me, ...them.slice(0, 3)], 'many', '#3b338a') + side(them.slice(3), 'many r', '#3b338a') : G.mode === 'bugs' || G.storm ? side(first, '', '#1c6fae') : side(first, '', '#1c6fae') + side(them, G.mode === 'duos' ? 'many r' : 'r', '#a92a46');
        ui.meet.querySelectorAll('.ba-side>div').forEach((q, i) => { q.style.animationDelay = `${i * 0.07}s`; });
        faces(ui.meet); ui.meet.hidden = G.robots.length < 2; ui.meet.className = 'ba-meet';
    };

    // ---------- what you see on top of a match ----------
    const put = (key, el, html) => { if (was[key] !== html) { was[key] = html; el.innerHTML = html; return true; } return false; };
    const clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const show = (text, sub = '', tone = '') => { const html = `<b>${text}</b>${sub ? `<span>${sub}</span>` : ''}`; if (put('big', ui.big, html)) ui.big.className = `ba-big ${tone}`; };
    // Outbreak: the wave, your level, what you have built and how many in a row
    const stormHud = (me) => {
        const q = G.storm, b = G.boss; put('top', ui.top, `<div class="c">Wave ${Math.max(1, q.wave)}<small>${q.rest > 0 ? 'Get ready' : `${q.left} left`}</small></div><div class="n us">${q.score}</div>`);
        put('xp', ui.xp, `<span>Level ${q.level}</span>`); const v = `${Math.round(Math.min(1, q.have / q.need) * 200) / 2}%`; if (was.xv !== v) { was.xv = v; ui.xp.style.setProperty('--v', v); }
        put('build', ui.build, M.build(me)); if (!!b === ui.boss.hidden) ui.boss.hidden = !b; if (ui.xp.hidden !== !!b) ui.xp.hidden = !!b;
        if (b) { put('bossbar', ui.boss, '<b>Giant bug</b><i></i>'); const k = `${Math.round(clamp(b.hp / b.max, 0, 1) * 200) / 2}%`; if (was.bk !== k) { was.bk = k; ui.boss.style.setProperty('--v', k); } ui.boss.classList.toggle('open', b.open > 0); }
        const many5 = q.combo > 4; if (many5 === ui.combo.hidden) ui.combo.hidden = !many5; if (many5 && was.combo !== q.combo) { was.combo = q.combo; ui.combo.innerHTML = `x${q.combo}<small>in a row</small>`; ui.combo.style.setProperty('--s', `${Math.min(76, 32 + q.combo * 0.7)}px`); ui.combo.classList.remove('bump'); void ui.combo.offsetWidth; ui.combo.classList.add('bump'); }
    };
    const hud = (news, dt) => {
        const me = G.me, left = Math.max(0, Math.ceil((R.TIME[G.mode] || 0) - G.t)), before = G.t === 0 && G.intro > 0, free = MODES[G.mode].kind === 'free', still = new Set(G.robots.filter(f => !f.dead).map(f => f.team)).size;
        if (was.early !== before) { was.early = before; ui.hud.classList.toggle('early', before); }
        // the score
        if (G.storm) stormHud(me); else if (G.mode === 'bugs') { const b = G.boss, k = clamp(b.hp / b.max, 0, 1), html = `<b>Giant bug, level ${G.bugLevel}</b><i></i><b>${clock(left)}</b>`; put('top', ui.boss, html); const v = `${Math.round(k * 200) / 2}%`; if (was.bk !== v) { was.bk = v; ui.boss.style.setProperty('--v', v); } ui.boss.classList.toggle('open', b.open > 0); }
        else if (free) put('top', ui.top, `<div class="c">${G.mode === 'duos' ? `${still} pair${still === 1 ? '' : 's'}` : still} left<small>${me.chips ? `${many(me.chips, 'chip')}` : 'Break crates for chips'}</small></div><div class="n us">${me.kos}</div>`);
        else if (G.mode === 'rounds') { const up = (t) => G.robots.filter(f => f.team === t && !f.dead).length; put('top', ui.top, `<div class="n us">${G.score[0]}</div><div class="c">Round ${G.round}<small>${up(0)} against ${up(1)}</small></div><div class="n them">${G.score[1]}</div>`); }
        else {
            const [a, b] = G.score, part = G.mode === 'crash' || G.mode === 'zones' ? '%' : '', note = left ? { gems: `First to ${R.BITS}`, ball: `First to ${R.GOALS}`, team: `First to ${R.KOS}`, crash: 'Servers', zones: 'First to 100%' }[G.mode] : 'Next one wins', bump = (i, v) => { const up = was[`s${i}`] !== undefined && was[`s${i}`] < v; was[`s${i}`] = v; return up; }, up = [bump(0, a), bump(1, b)];
            if (put('top', ui.top, `<div class="n us">${a}${part}</div><div class="c"><span class="${left && left <= 15 ? 'hurry' : ''}">${left ? clock(left) : 'Overtime'}</span><small>${note}</small></div><div class="n them">${b}${part}</div>`) && !part) up.forEach((q, i) => { if (q) ui.top.querySelectorAll('.n')[i].classList.add('bump'); });
        }
        // uploading, in Data Grab
        const h = G.hold; if (!!h === ui.hold.hidden) ui.hold.hidden = !h;
        if (h) { const us = h.team === me.team; put('hold', ui.hold, `<span>${us ? 'Uploading' : 'They are uploading'}: ${Math.ceil(h.left)}</span>`); ui.hold.style.setProperty('--v', `${100 - h.left / h.of * 100}%`); ui.hold.style.setProperty('--c', us ? '#1b93d6' : '#d93550'); }
        // a short line about what just happened
        const n1 = G.notice; if (!!n1 === ui.event.hidden) ui.event.hidden = !n1;
        if (n1 && put('event', ui.event, esc(n1.text))) ui.event.style.setProperty('--c', n1.color); if (!n1) was.event = '';
        // who knocked out who
        const line = (p) => p ? `<span class="${p === me || p.name === me.name ? 'me' : p.team === me.team ? 'us' : 'them'}">${esc(p.name)}</span>` : '', rows = G.feed.slice(-4);
        if (put('feed', ui.feed, rows.map(q => `<div>${q.by && ROBOTS[q.by.id] ? `<canvas width="60" height="60" data-face="${q.by.id}" data-paint="0" style="--c:${ROBOTS[q.by.id].color}"></canvas>` : ''}${q.by ? line(q.by) : G.storm ? 'Malware' : 'The corruption'} knocked out ${line(q.to)}</div>`).join(''))) faces(ui.feed);
        // the big words in the middle
        if (net && !net.going) show('Get ready', net.host ? waitingFor() : `Waiting for ${esc(hostName())}`, 'gold');
        else if (before) { const n = Math.ceil(G.intro); if (n > 3) show(MODES[G.mode].name, MODES[G.mode].goal, 'gold'); else show(String(n), MODES[G.mode].goal, 'gold'); if (G.intro < 0.75 && !ui.meet.hidden) ui.meet.classList.add('gone'); }
        else if (G.mode === 'rounds' && G.intro > 0) show(`Round ${G.round}`, G.score[0] === G.score[1] ? 'This one decides it' : G.score[0] > G.score[1] ? 'Win this one and it\'s yours' : 'You need this one', 'gold');
        else if (G.banner) show(esc(G.banner.text), esc(G.banner.sub || ''), G.banner.tone); else if (was.big) { was.big = ''; ui.big.innerHTML = ''; }
        if (!before && !ui.meet.hidden) ui.meet.hidden = true;
        // waiting to come back
        const out = !!G.eye && !(me.back > 0); if (was.out !== out) { was.out = out; ui.hud.classList.toggle('out', out); }
        const wait = out || (me.dead && !G.over && me.back > 0 && G.restart <= 0); if (wait === ui.wait.hidden) ui.wait.hidden = !wait;
        if (out) put('wait', ui.wait, `${G.mode === 'rounds' ? 'Out until the next round' : `You came ${nth(me.place || 2)}`}<small>Watching ${esc(G.eye.name)}</small>`);
        netNote();
        if (wait && !out) { const by = [...G.feed].reverse().find(q => q.to && q.to.name === me.name); put('wait', ui.wait, `Back in ${Math.max(1, Math.ceil(me.back))}${by && by.by ? `<small>${esc(by.by.name)} got you${ROBOTS[by.by.id] ? `, playing ${ROBOTS[by.by.id].name}` : ''}</small>` : ''}`); }
        // the gadget and Overdrive
        for (const [key, el, k] of [['b', ui.gadget, 1 - me.gadget / R.waitOf(me)], ['u', ui.drive, me.drive]]) { const v = Math.round(clamp(k, 0, 1) * 100); if (was[key] !== v) { was[key] = v; el.style.setProperty('--v', `${v}%`); el.classList.toggle('ready', v >= 100); } }
        // the music speeds up near the end
        for (const b of [ui.gadget, ui.drive]) b.classList.toggle('locked', me.locked > 0);
        const song = G.over ? null : (G.storm && (G.boss || G.storm.wave > 7)) || (R.TIME[G.mode] && left <= 30) || (free && still <= (G.mode === 'solo' ? 3 : 2)) || (G.mode === 'rounds' && G.score[0] && G.score[1]) || (G.mode === 'crash' && Math.min(...G.score) < 30) || (G.mode === 'zones' && Math.max(...G.score) > 75) || (G.boss && G.boss.hp < G.boss.max * 0.25) ? 'rush' : 'fight';
        if (song !== was.song) { was.song = song; S.tune(song); if (!song) S.ending(G.result === 1 || (!!G.storm && G.storm.wave > 7)); }
        // help, for your first two matches
        if (G.first && !before) { was.moved += Math.hypot(me.mx, me.my) * dt; if (news.some(e => e.k === 'shot' && e.by === me)) was.shot = 1; if (news.some(e => e.k === 'drive' && e.by === me)) was.drove = 1; if (news.some(e => e.k === 'gadget' && e.by === me)) was.used = 1; }
        const t = P.on, pad = P.controller, lefty = t && setting('lefty'), tip = !G.first || before || G.over || me.dead || !ui.turn.hidden ? '' : was.moved < 1.2 ? (t ? `Move with your ${lefty ? 'right' : 'left'} thumb` : pad ? 'Move with the left stick' : `${kbd('WASD')} or arrows to move`) : !was.shot ? (t ? `Tap the ${lefty ? 'left' : 'right'} stick to shoot, or drag it to aim` : pad ? 'R2 or A to shoot. It aims for you' : `${kbd('Space')} to shoot. It aims for you`) : me.drive >= 1 && !was.drove ? (t ? 'Overdrive is ready: tap the bolt' : pad ? 'Overdrive is ready: press R1' : `Overdrive is ready: press ${kbd('E')}`) : was.shot && !was.used && !(me.gadget > 0) && G.t > 7 ? (t ? `The small button is ${me.def.gadget[0]}: ${me.def.gadget[1]}` : `${pad ? 'L1' : kbd('Q')} is ${me.def.gadget[0]}: ${me.def.gadget[1]}`) : '';
        if (!!tip === ui.hint.hidden) ui.hint.hidden = !tip; if (tip) put('hint', ui.hint, `<span>${tip}</span>`);
    };

    // ---------- the end ----------
    const nth = (n) => ['', '1st', '2nd', '3rd'][n] || `${n}th`;
    const done = () => {
        hidden(false); P.awake(false);
        const me = G.me, solo = MODES[G.mode].kind === 'free', duo = G.mode === 'duos', bugs = G.mode === 'bugs', won = G.result === 1, s = load(), friendly = !!net;
        const c = was.count || {}, q = G.storm, paints = PAINT_WINS.filter(n => winsWith(me.id, s) >= n).length, level = net ? 'normal' : choice.level, topWave = (s.records || {}).wave || 0;
        const old = pointsOf(me.id, s), earned = q ? 3 + Math.min(17, q.wave) : (won ? 10 : 4) + Math.min(6, me.kos), p0 = progress(old), p1 = progress(old + earned); s.points[me.id] = old + earned;
        s.played++; s.kos += me.kos; s.best = Math.max(s.best, me.kos);
        if (won) { s.wins++; s.with[me.id] = (s.with[me.id] || 0) + 1; if (bugs && !friendly) s.bug = Math.min(20, s.bug + 1); }
        const r = A.finish(s, { mode: G.mode, bot: me.id, level, won, draw: G.result === 0, place: G.result, friendly, base: G.volts, kos: me.kos, dealt: me.dealt, drives: c.drives || 0, gadgets: c.gadgets || 0, doubles: c.doubles || 0, fires: c.fires || 0, cells: c.cells || 0, goals: me.goals, bits: c.bits || 0, squashed: (c.squashed || 0) + (bugs ? me.squashed || 0 : 0), wave: q ? q.wave : 0, combo: q ? q.best : 0, score: q ? q.score : 0 });
        if (!friendly) s.choice = { bot: choice.bot, mode: choice.mode, level: choice.level }; save(s);
        const paint = PAINT_WINS.filter(n => winsWith(me.id, s) >= n).length > paints;
        const worth = (f) => f.dealt + f.healed + f.kos * 40 + f.goals * 150 + f.bits * 15, star = [...G.robots].filter(f => !bugs || f.team === me.team).sort((a, b) => worth(b) - worth(a))[0];
        const title = q ? `Wave ${q.wave}` : solo ? (won ? (duo ? 'Last pair standing!' : 'Last one standing!') : `${nth(G.result)} place`) : bugs ? (won ? 'Bug squashed!' : 'It got away') : ['Draw', 'Victory!', 'Defeat'][G.result], good = won || (solo && G.result <= (duo ? 2 : 3)) || (!!q && q.wave >= Math.max(5, topWave)), part = G.mode === 'crash' || G.mode === 'zones' ? '%' : '', mate = duo && G.robots.find(f => f.team === me.team && f !== me);
        const sub = q ? (q.wave > topWave && topWave ? `New record! Before it was wave ${topWave}` : topWave > q.wave ? `Your record is wave ${topWave}. You were ${topWave - q.wave} away` : `${many(q.squashed, 'piece')} of malware squashed`) : bugs ? (won ? (friendly ? 'What a team' : `Next time it will be level ${s.bug}`) : 'Hit it while its shell is open') : duo ? `${many(me.kos + mate.kos, 'knockout')} together with ${esc(mate.name)}` : solo ? `${many(me.kos, 'knockout')} against ${G.robots.length - 1} robots` : `${!won && !part && G.score[1] - G.score[0] === 1 && G.score[1] > 2 ? 'So close! ' : ''}${G.score[0]}${part} to ${G.score[1]}${part} on ${G.mapName}`;
        const eye = V.info, slow = look() === 'auto' && !!eye && eye.tier === 3 && eye.slow > 0.036;        // 3D is too much for this computer, even at its lowest
        const num = (n, w) => `<div><b>${n}</b>${w}</div>`, mates = solo && !duo ? [] : G.robots.filter(f => f.team === me.team && f !== me);
        const draw = !solo && !bugs && !q && G.result === 0, built = q ? M.build(me) : '', minutes = clock(Math.floor(G.t)); if (friendly) { if (net.host) N.finish(); net = null; } G = null; R.stop(); quiet(); ui.at = 'done'; ui.hud.hidden = true; ui.wall.hidden = false; ui.screen.hidden = false;
        ui.screen.innerHTML = `<div class="ba-done"><div class="head" style="--c:${good ? '#ffd23f' : draw ? '#cfc9ff' : '#ff8d99'}"><h2>${title}</h2><p>${sub}</p></div>
            <div class="ba-card">${M.report(r, face)}
                <div class="ba-gain level"><span class="ba-badge">${p0.l}</span><i style="--v:${p0.k}%"></i><span>${ROBOTS[me.id].name} <em>+${earned}</em></span><small>${p1.l > p0.l ? `Level ${p1.l}!` : p1.to ? `${many(p1.to - old - earned, 'point')} until level ${p1.l + 1}` : 'The highest level'}</small></div>
                ${p1.l > p0.l ? `<div class="ba-new" style="--c:${ROBOTS[me.id].color}">${face(me.id, me.paint)}<span><b>${ROBOTS[me.id].name} is level ${p1.l}!</b>${MODULES[PARTS[p1.l - 2]] ? `${MODULES[PARTS[p1.l - 2]].name} is open: ${MODULES[PARTS[p1.l - 2]].note.toLowerCase()}` : ''}</span><button type="button" class="ba-btn small" data-do="upgrades">Upgrades</button></div>` : ''}
                ${paint ? `<div class="ba-new" style="--c:${ROBOTS[me.id].color}">${face(me.id, PAINT_WINS.filter(n => winsWith(me.id, s) >= n).length - 1)}<span><b>New paint for ${ROBOTS[me.id].name}!</b>Pick it in the workshop</span></div>` : ''}
                ${p0.l < STEPS.length && p1.l === STEPS.length ? `<div class="ba-new" style="--c:#ffc21f">${face(me.id, PAINT_WINS.length)}<span><b>Black and gold!</b>${ROBOTS[me.id].name} is at the highest level. The special paint is yours</span></div>` : ''}
                ${built ? `<div class="ba-build in">${built}</div>` : ''}<div class="ba-nums">${q ? num(q.score, 'points') + num(q.squashed, 'squashed') + num(`x${q.best}`, 'longest combo') + num(minutes, 'minutes') : `${num(me.kos, me.kos === 1 ? 'knockout' : 'knockouts')}${num(Math.round(me.dealt), 'damage')}${me.healed >= 1 ? num(Math.round(me.healed), 'repaired') : ''}${me.goals ? num(me.goals, me.goals === 1 ? 'goal' : 'goals') : ''}${bugs ? num(me.squashed || 0, 'bugs squashed') : ''}${solo ? '' : num(me.outs, me.outs === 1 ? 'time out' : 'times out')}`}</div>
                ${solo || q ? '' : `<div class="ba-star" style="--c:${ROBOTS[star.id].color}">${face(star.id, star.paint)}<span><b>Best robot: ${esc(star.name)}</b>${star === me ? `Well played, ${ROBOTS[star.id].name}` : `${star.team === me.team ? 'Your team' : 'The other team'}, playing ${ROBOTS[star.id].name}`}</span></div>`}
                ${slow ? '<div class="ba-opt"><span>3D is slow on this computer</span><button type="button" class="ba-btn small" data-look="flat">Use the simple picture</button></div>' : ''}
                <div class="ba-row">${friendly ? '<button type="button" class="ba-btn go" data-do="toLobby">Back to the lobby</button><button type="button" class="ba-btn" data-do="leaveLobby">Leave</button>' : `<button type="button" class="ba-btn go" data-do="play">Play again</button><button type="button" class="ba-btn" data-do="shop">Workshop</button>${PAGE ? '' : '<button type="button" class="ba-btn" data-do="close">Close</button>'}`}</div></div></div>`;
        faces(ui.screen); moodFaces(ui.screen);
        ui.friendly = friendly;
        V.podium([{ id: me.id, paint: me.paint, mood: good ? 'cheer' : 'sad' }, ...mates.map(f => ({ id: f.id, paint: f.paint, mood: good ? 'cheer' : 'sad' }))], good); aimStage();
        // the bars fill, a new league or level starts again from the left, and quests tick over
        const bars = () => (ui && ui.at === 'done' ? ui.screen : null), vol = () => bars() && bars().querySelector('.volts'), lev = () => bars() && bars().querySelector('.level');
        requestAnimationFrame(() => { const v = vol(), l = lev(); if (!v) return; v.querySelector('.bar').style.setProperty('--v', `${v.dataset.to}%`); if (l) l.querySelector('i').style.setProperty('--v', `${p1.l > p0.l ? 100 : p1.k}%`); bars().querySelectorAll('.done i[data-to]').forEach(i => i.style.setProperty('--v', `${i.dataset.to}%`)); });
        const up = r.now.rank > r.league.rank; for (let n = 1; n <= 12 && r.change; n++) setTimeout(() => { const v = vol(); if (v) { v.querySelector('q').textContent = Math.round(r.from + r.change * n / 12); if (r.change > 0) S.ui('count'); } }, 350 + n * 55);
        setTimeout(() => { const v = vol(), l = lev(); if (v && r.now.rank !== r.league.rank) { v.querySelector('.ba-lg').outerHTML = M.badge(r.now); v.querySelector('.bar').style.setProperty('--v', `${v.dataset.then}%`); } if (l && p1.l > p0.l) { l.querySelector('.ba-badge').textContent = p1.l; l.querySelector('i').style.setProperty('--v', `${p1.k}%`); } if (up && v) S.ui(r.up ? 'league' : 'unlock'); }, 1700);
        if (r.quests.some(x => x.done)) setTimeout(() => { if (bars()) S.ui('quest'); }, 1100); if (r.steps.length || paint || p1.l > p0.l || r.records.length) setTimeout(() => { if (bars()) S.ui('unlock'); }, up ? 2900 : 1500);
        ui.guard = performance.now() + 900;
        ui.screen.querySelector('.go').focus({ preventScroll: true });
    };

    const leaveDone = () => (ui.friendly && L.code ? toLobby() : shop());

    // ==================== PLAYING WITH FRIENDS ====================
    const hostName = () => (L.people.find(p => p.id === (L.info && L.info.host)) || { name: 'your friend' }).name;
    const mine = () => { const s = load(); return { bot: choice.bot, paint: paintOf(choice.bot, s), mods: modsOf(choice.bot, s), ...A.wear(s) }; };          // your robot, as your friends get it

    // Make a lobby, or join one with its code
    const friends = (code = '') => {
        if (!code && N.left()) { stillOpen(); return; }
        if (!N.possible()) { over(`<div class="ba-box"><h2>Play with friends</h2><p>${N.explain('off')}</p><div class="ba-row end"><button type="button" class="ba-btn" data-do="back">OK</button></div></div>`); return; }
        over(`<div class="ba-box"><h2>Play with friends</h2><div class="ba-ask"><p>Make a lobby and send your friends the code, or type theirs. Friends don't need an account.</p>
            <button type="button" class="ba-btn go" data-do="makeGo">Make a lobby</button><div class="ba-or">or join one</div>
            <input type="text" id="ba-code" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="K7MP2" aria-label="Lobby code"><button type="button" class="ba-btn" data-do="joinGo">Join</button>
            <p class="oops" role="alert"></p><div class="ba-name">${myName()}</div></div><div class="ba-row end"><button type="button" class="ba-btn small" data-do="back">Back</button></div></div>`);
        const i = ui.over.querySelector('input'); if (code) { i.value = N.tidyCode(code); joinGo(); } else if (!P.on) i.focus();
    };
    const myName = () => `Your friends see you as <b>${esc(N.name())}</b>${N.username() ? '' : '<button type="button" class="ba-btn small" data-do="rename">Another name</button>'}`;
    const rename = () => { N.nickname(true); const q = ui.over.querySelector('.ba-name'); if (q) q.innerHTML = myName(); };
    const busy = (text) => { ui.asking = !!text; const q = ui.over.querySelector('.oops'); ui.over.querySelectorAll('[data-do=makeGo], [data-do=joinGo], [data-do=goBack], [data-do=tidyUp], [data-do=retry]').forEach(b => { b.disabled = !!text; b.style.opacity = text ? 0.5 : ''; }); if (q) { q.style.color = text ? '#e4e0ff' : ''; q.textContent = text || ''; } };
    const oops = (e) => { if (!ui || ui.over.hidden || (e && e.code === 'old')) return; busy(''); const q = ui.over.querySelector('.oops'); if (q) q.textContent = N.explain(e); S.ui('no'); if (e && e.code === undefined) console.warn('Byte Arena:', e); };
    const makeGo = async () => { busy('Making your lobby…'); try { await N.make({ ...choice, ...mine() }); if (ui) lobby(); } catch (e) { oops(e); } };
    const joinGo = async () => { const i = ui.over.querySelector('input'), code = i ? i.value : ''; busy('Looking for the lobby…'); try { await N.join(code, mine()); if (ui) { ui.asking = false; if (ui.at !== 'match') lobby(); } } catch (e) { oops(e); } };

    // Phones sometimes close a page in the background. The lobby you made is still there when you come back
    const stillOpen = () => over(`<div class="ba-box"><h2>Your lobby is still open</h2><p>You made the lobby <b>${esc(N.left())}</b> a moment ago, and your friends can still join it.</p><p class="oops" role="alert"></p><div class="ba-row end"><button type="button" class="ba-btn go" data-do="goBack">Go back to it</button><button type="button" class="ba-btn" data-do="tidyUp">Close it</button></div></div>`);
    const goBack = async () => { busy('Opening your lobby…'); try { await N.make({ ...choice, ...mine() }, N.left()); if (ui) lobby(); } catch (e) { oops(e); } };
    const tidyUp = () => { N.tidy(); back(); };

    const lobby = () => {
        if (!L.code) { shop(); return; }
        ui.asking = false; P.awake(true); hidden(false); net = null; G = null; R.stop(); stopLoop(); quiet(); ui.at = 'lobby'; ui.over.hidden = true; ui.hud.hidden = true; ui.wall.hidden = false; ui.screen.hidden = false; ui.friendly = false;
        ui.screen.innerHTML = `<div class="ba-lob">
            <div class="ba-bar"><h2 class="ba-logo"><b>Byte</b> Arena</h2><button type="button" class="ba-btn small icon" data-do="settings" aria-label="Settings">${ICON.cog}</button><button type="button" class="ba-btn small" data-do="leaveLobby">Leave</button></div>
            <div class="ba-code ${navigator.share ? 'can-share' : ''}"><p>Friends open <b>csmasterpro.lol/arena</b> and type this code, or open your link</p><strong aria-label="Lobby code ${[...L.code].join(' ')}">${L.code}</strong><button type="button" class="ba-btn small" data-do="copyLink">${ICON.link}<span>Copy link</span></button>${navigator.share ? '<button type="button" class="ba-btn small" data-do="shareLink">Share</button>' : ''}</div>
            <div class="ba-teams"></div>
            <div class="ba-pick"><h4>Your robot</h4><div class="ba-bots" role="group" aria-label="Robots">${IDS.map(id => `<button type="button" class="ba-bot" data-set="bot" data-v="${id}" style="--c:${ROBOTS[id].color}">${face(id, paintOf(id))}<b>${ROBOTS[id].name}</b></button>`).join('')}</div>
                <h4>Game</h4>${L.host ? '<button type="button" class="ba-now" data-do="games" aria-label="Choose a game"></button>' : '<div class="ba-now"></div>'}</div>
            <div class="ba-end"></div></div>`;
        was = {}; faces(ui.screen); lobbyNow(); V.shop(choice.bot, paintOf(choice.bot)); V.focus(-2, 0.5, 0.2); S.tune('shop'); loop();
    };
    // What changes in the lobby
    const lobbyNow = () => {
        if (!ui || ui.at !== 'lobby' || !L.info) return;
        const me = L.people.find(p => p.id === L.me), info = L.info, size = N.SIZE[info.mode], teams = MODES[info.mode].kind === 'teams', duo = info.mode === 'duos', my = me ? me.team : 0, q = (c) => ui.screen.querySelector(c);
        const seat = (p, i, b) => (p ? `<div class="ba-seat" style="--b:${b}"><canvas width="104" height="104" data-face="${p.bot}" data-paint="${p.paint}" style="--c:${ROBOTS[p.bot].color}" aria-hidden="true"></canvas><span><b>${esc(p.name)}</b><small>${[p.id === L.me ? 'You' : '', p.id === info.host ? 'made the lobby' : '', ROBOTS[p.bot].name].filter(Boolean).join(', ')}</small></span>${L.host && p.id !== L.me ? `<button type="button" class="ba-out" data-out="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">✕</button>` : ''}</div>` : `<div class="ba-seat empty"><b>${info.mode === 'storm' ? 'Free place' : 'Computer player'}</b></div>`);
        const team = (title, list, n, c, b, wide) => `<section class="ba-team" style="--c:${c}"><h3>${title}</h3><div class="ba-seats ${wide ? 'wide' : ''}">${Array.from({ length: Math.max(n, list.length) }, (_, i) => seat(list[i], i, b)).join('')}</div></section>`;
        const html = teams ? team('Your team', L.people.filter(p => p.team === my), 3, '#3fc8ff', '#1c6fae') + team('Other team', L.people.filter(p => p.team !== my), 3, '#ff4f64', '#a92a46') : duo ? (() => { const list = R.pairs(L.people); return Array.from({ length: Math.max(4, list.length) }, (_, i) => { const us = (list[i] || []).some(p => p.id === L.me); return team(us ? 'Your pair' : `Pair ${i + 1}`, list[i] || [], 2, us ? '#3fc8ff' : '#ff4f64', us ? '#1c6fae' : '#a92a46', true); }).join(''); })() : team(info.mode === 'bugs' || info.mode === 'storm' ? 'All together' : 'Everyone for themselves', L.people, size, '#b06bff', '#4a3f9c', info.mode === 'solo');
        q('.ba-teams').classList.toggle('two', teams); if (put('teams', q('.ba-teams'), html)) faces(q('.ba-teams'));
        ui.screen.querySelectorAll('[data-set=bot]').forEach(b => b.setAttribute('aria-pressed', String(!!me && me.bot === b.dataset.v)));
        if (was.mode !== info.mode) { was.mode = info.mode; gameCard(q('.ba-now'), info.mode, L.host); }
        const n = L.people.length, over_ = teams && [0, 1].some(t => L.people.filter(p => p.team === t).length > 3), many_ = n > size, going = info.stage === 'play';
        const say = !N.up ? 'Reconnecting…' : L.gone ? `${esc(hostName())} isn't here right now. The lobby waits until they open the game again.` : going ? 'A match is on. You can join the next one.' : many_ ? `${MODES[info.mode].name} is for ${size} players at most.` : over_ ? 'A team can have 3 people at most.' : !L.host ? `Waiting for ${esc(hostName())} to start.` : n < 2 ? (matchMedia('(pointer: coarse)').matches ? 'Send the code to your friends. The lobby waits while you\'re in another app.' : 'Send the code to your friends and wait for them here.') : 'Everyone ready?';
        const ends = `${L.host ? `<div class="ba-level"><span>${info.mode === 'storm' ? 'Malware' : 'Computer players'}</span><div class="ba-seg" role="group" aria-label="${info.mode === 'storm' ? 'How hard the malware is' : 'How good the computer players are'}">${Object.entries(LEVELS).map(([id, k]) => `<button type="button" data-set="level" data-v="${id}" aria-pressed="${info.level === id}">${k.label}</button>`).join('')}</div></div>` : ''}<p class="ba-say" role="status">${say}</p>${teams || (duo && n > 1) ? `<button type="button" class="ba-btn" data-do="swap">${duo ? 'Change partner' : 'Change team'}</button>` : ''}${L.host ? `<button type="button" class="ba-btn go" data-do="go" ${many_ || over_ || going || !N.up ? 'disabled style="opacity:.5"' : ''}>Start</button>` : ''}`;
        const had = ui.root.activeElement && ui.root.activeElement.dataset ? ui.root.activeElement.dataset : {}; if (put('ends', q('.ba-end'), ends) && had.do) { const b = q(`.ba-end [data-do=${had.do}]`); if (b) b.focus({ preventScroll: true }); }
    };
    const lobbyPick = (what, v) => {
        S.ui('pick');
        if (what === 'bot') { choice.bot = v; N.me(mine()); }
        else if (L.host) N.set({ [what]: v });
    };
    const swap = () => { const me = L.people.find(p => p.id === L.me); if (!me) return; const to = 1 - me.team; if (L.info.mode !== 'duos' && L.people.filter(p => p.team === to).length >= 3) { S.ui('no'); return; } N.me({ team: to }); };
    const copied = (b, text) => { if (!b) return; const q = b.querySelector('span') || b, old = q.textContent; q.textContent = text; setTimeout(() => { if (q.isConnected) q.textContent = old; }, 1600); };
    const copyLink = async () => { const b = ui.screen.querySelector('[data-do=copyLink]'); try { await navigator.clipboard.writeText(N.link()); copied(b, 'Copied!'); } catch (e) { copied(b, 'Read out the code'); } };
    const shareLink = () => { navigator.share({ title: 'Byte Arena', text: `Play Byte Arena with me! The code is ${L.code}`, url: N.link() }).catch(() => { /* they changed their mind */ }); };
    const askLeave = () => over(`<div class="ba-box"><h2>${L.host ? 'Close the lobby?' : 'Leave the lobby?'}</h2><p>${L.host && L.people.length > 1 ? 'It closes for your friends too.' : 'You can join again with the code.'}</p><div class="ba-row end"><button type="button" class="ba-btn" data-do="back">Stay</button><button type="button" class="ba-btn" data-do="quit">${L.host ? 'Close it' : 'Leave'}</button></div></div>`);
    const leaveLobby = () => { if (L.host && L.people.length > 1) askLeave(); else quit(); };
    const quit = () => { P.small(); shop(); };
    const toLobby = () => { P.small(); if (L.code) lobby(); else shop(); };

    // Start: the host decides who plays what, and everybody builds the same match
    const go = async () => {
        if (!L.host || !L.info || L.info.stage === 'play') return;
        const info = L.info, my = (L.people.find(p => p.id === L.me) || {}).team || 0, n = MAPS[info.mode].length; let map = Math.floor(Math.random() * n); if (n > 1 && `${info.mode}${map}` === lastMap) map = (map + 1) % n; lastMap = `${info.mode}${map}`;
        const people = L.people.map(p => ({ key: p.id, name: p.name, bot: p.bot, paint: p.paint, mods: p.mods, trail: p.trail, burst: p.burst, team: ['coop', 'storm'].includes(MODES[info.mode].kind) ? 0 : p.team ^ my })).sort((a, b) => (b.key === L.me) - (a.key === L.me));
        const deal = { round: info.round + 1, mode: info.mode, level: info.level, map, bug: load().bug, seats: R.deal(info.mode, map, people, info.level) };
        P.big();
        try { await N.start(deal); } catch (e) { S.ui('no'); lobbyNow(); return; }
        if (!ui || !L.code) return;
        G = R.start({ ...deal, bugLevel: deal.bug }); net = { round: deal.round, host: ArenaShare.host(G), going: false, next: 0, from: clockNow(), keys: people.map(p => p.key) };
        stagedMatch(); N.me({ ready: deal.round });
    };
    // The host waits until everybody's arena is built, but not for ever
    const late = () => net.keys.filter(k => k !== L.me).map(k => L.people.find(p => p.id === k)).filter(p => p && p.ready < net.round);
    const waitingFor = () => { const l = late(); return l.length ? `Waiting for ${esc(l.map(p => p.name).join(', '))}` : 'Here we go'; };
    const ready = () => { if (!late().length || clockNow() - net.from > 12000) net.going = true; };
    const follow = (deal) => {
        if (!deal.seats.some(s => s.key === L.me)) return;        // joined too late for this one
        P.big(); const c = ArenaShare.copy(deal, L.me); G = c.G; net = { round: deal.round, copy: c, going: false, next: 0, from: clockNow() };
        stagedMatch(); N.me({ ready: deal.round });
    };
    const friendsNews = (what, x) => {
        if (!ui) return;
        if (what === 'lobby') { lobbyNow(); }
        else if (what === 'net') { if (ui.at === 'lobby') lobbyNow(); }
        else if (what === 'press') { if (net && net.host) net.host.press(x.key, x.text, clockNow()); }
        else if (what === 'text') { if (net && net.copy) { net.copy.take(x, clockNow()); net.going = true; } }
        else if (what === 'deal') { if (!L.host && ui.at !== 'match') follow(x); }
        else if (what === 'over') { const now = net; if (now && now.copy) setTimeout(() => { if (ui && net === now && G && !G.over) toLobby(); }, 2500); }       // the host stopped in the middle
        else if (what === 'lost') {
            net = null; const again = x === 'offline'; P.small(); shop();
            over(`<div class="ba-box"><h2>${again ? 'Connection lost' : 'Back to the workshop'}</h2><p>${again ? 'Your internet stopped working for a moment. You can go back to the lobby, or play against the computer.' : N.explain(x)}</p><p class="oops" role="alert"></p><div class="ba-row end">${again ? '<button type="button" class="ba-btn go" data-do="retry">Try again</button>' : ''}<button type="button" class="ba-btn" data-do="back">OK</button></div></div>`);
        }
    };
    // A short note when the connection isn't good
    const netNote = () => {
        let note = '';
        if (net && !G.over) { const quietFor = net.copy && net.going ? clockNow() - net.copy.quiet : 0; note = !N.up ? 'Reconnecting…' : L.gone || quietFor > 1500 ? `Waiting for ${esc(hostName())}…` : ''; if (quietFor > 25000) { friendsNews('lost', 'gone'); return; } }
        if (was.net !== note) { was.net = note; ui.net.hidden = !note; ui.net.innerHTML = note; }
    };

    return { open, close, get isOpen() { return !!ui; }, match: () => G, advance, _test: { get ui() { return ui; }, get net() { return net; }, get choice() { return choice; }, lobby, friends } };
})();
