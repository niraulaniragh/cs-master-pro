/**
 * ArenaGame.js - the Byte Arena window: the workshop where you pick a robot,
 * the keys and touch controls, what you see during a match, and the results.
 *
 *   ArenaGame.open(View);   // View is ArenaView (3D), or ArenaFlat without WebGL
 *   ArenaGame.close();
 *
 * Keys:   WASD or arrows move, Space shoots (it aims for you), E is Overdrive,
 *         Q blinks, Escape pauses. A mouse or touchpad never shoots.
 * Phones: the left thumb moves, the right thumb aims.
 * Winning earns volts, which switch on more robots. Nothing here gives XP.
 */
const ArenaGame = (() => {
    'use strict';
    const { ROBOTS, IDS, MODES, LEVELS, EVENTS, MAPS } = ArenaData, R = ArenaRules, S = ArenaSound, { FONT } = ArenaWords;
    const PAINT_WINS = [0, 5, 15];          // wins with a robot that open its paints
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), esc = (s) => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    let ui = null, V = null, G = null, raf = 0, lastT = 0, was = {}, lastMap = '';
    const choice = { bot: 'ping', mode: 'gems', level: 'normal' }, input = { keys: {}, move: null, aim: null, touch: false };

    // ---------- what is saved ----------
    const user = () => { try { return (typeof Auth !== 'undefined' && Auth.getCurrentUser && Auth.getCurrentUser()?.username) || 'Guest'; } catch (e) { return 'Guest'; } };
    const KEY = () => `csmaster_bytearena_${user()}`;
    const load = () => { let s = {}; try { s = JSON.parse(localStorage.getItem(KEY())) || {}; } catch (e) { /* nothing saved yet */ } return { played: 0, wins: 0, kos: 0, best: 0, trophies: 0, top: 0, bug: 1, ...s, with: { ...s.with }, paint: { ...s.paint }, set: { ...s.set } }; };
    const save = (s) => { try { localStorage.setItem(KEY(), JSON.stringify(s)); } catch (e) { /* storage full or blocked */ } };
    // Volts are saved as "trophies", their old name, so nobody loses any
    const isOn = (id, s = load()) => Math.max(s.top || 0, s.trophies || 0) >= ROBOTS[id].unlock;       // stays open if volts drop later
    const winsWith = (id, s = load()) => s.with[id] || 0;
    const paintOf = (id, s = load()) => { const p = s.paint[id] || 0; return winsWith(id, s) >= PAINT_WINS[p] ? p : 0; };
    const setting = (k, s = load()) => { const site = typeof SoundFX === 'undefined' || SoundFX.enabled !== false; return s.set[k] ?? { sound: site, music: site, shake: true }[k]; };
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
        blink: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M4 5.500 10.500 12 4 18.500M12.500 5.500 19 12l-6.500 6.500"/>'),
        drive: svg('<path fill="currentColor" d="M13.600 1.500 4 13.400h6.100L8.800 22.500 20 9.800h-6.700z"/>'),
        cog: svg('<path fill="currentColor" d="M10.300 2h3.400l.5 2.600 1.900.8 2.200-1.500 2.400 2.400-1.500 2.200.8 1.900 2.600.5v3.400l-2.600.5-.8 1.900 1.500 2.200-2.400 2.400-2.200-1.500-1.900.8-.5 2.600h-3.400l-.5-2.600-1.900-.8-2.200 1.500-2.400-2.400 1.500-2.200-.8-1.900-2.600-.5v-3.400l2.600-.5.8-1.900-1.500-2.200 2.400-2.400 2.200 1.500 1.900-.8zM12 8.400a3.600 3.600 0 1 0 0 7.200 3.600 3.600 0 0 0 0-7.200z"/>'),
        lock: svg('<path fill="none" stroke="#fff" stroke-width="2.400" d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3"/><rect x="4.500" y="10.500" width="15" height="11" rx="2.500" fill="#fff"/>')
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
.ba-modes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.ba .ba-mode{display:flex;flex-direction:column;gap:4px;padding:11px 12px 13px;text-align:left;border:3px solid var(--ink);border-radius:16px;background:var(--panel);box-shadow:0 4px 0 var(--ink);transition:transform .1s}
.ba .ba-mode:hover{transform:translateY(-3px)}
.ba .ba-mode canvas{display:block;width:calc(100% + 24px);margin:-11px -12px 7px;border-radius:12px 12px 0 0;border-bottom:3px solid var(--ink);height:clamp(0px,10vh,112px);object-fit:cover}
.ba-mode .top{display:flex;align-items:center;gap:8px;margin-bottom:3px;min-height:38px}.ba-mode .top svg{width:32px;height:32px}.ba-mode .top b{font:400 16px/1.12 ${FONT};color:#fff}
.ba-mode small{font-size:13.500px;line-height:1.3;color:var(--soft)}
.ba .ba-mode[aria-pressed=true]{background:var(--c);border-color:#fff;box-shadow:0 0 0 4px var(--gold),0 5px 0 4px var(--ink)}
.ba .ba-mode[aria-pressed=true] b,.ba .ba-mode[aria-pressed=true] small{color:var(--ink)}
.ba-end{flex:none;display:flex;align-items:center;gap:16px;padding:2px 4px 5px 3px}
.ba-level{display:grid;gap:6px;font-size:14px;color:var(--soft)}
.ba-seg{display:flex;padding:4px;gap:3px;border-radius:14px;background:var(--deep);border:3px solid var(--ink)}
.ba .ba-seg button{min-height:42px;padding:0 15px;border:0;border-radius:9px;background:none;font:400 15px/1 ${FONT};color:var(--soft)}
.ba .ba-seg button[aria-pressed=true]{background:#fff!important;color:var(--ink)!important}
.ba-end .go{margin-left:auto}
.ba-keys{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:14.5px;color:#e4e0ff;align-items:center}.ba-keys span{display:inline-flex;align-items:center;gap:7px}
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
.ba-event{position:absolute;top:calc(122px + var(--safe-t));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:92vw;padding:8px 16px;border:3px solid var(--ink);border-radius:13px;background:var(--c);color:var(--ink);font-size:18px;line-height:1.15;animation:ba-drop .3s}.ba-event span{font:600 15px/1.2 "Hanken Grotesk",system-ui,sans-serif}
.ba-feed{position:absolute;top:calc(14px + var(--safe-t));left:calc(14px + var(--safe-l));display:grid;gap:5px;justify-items:start;font-size:14.5px;line-height:1}
.ba-feed div{display:flex;align-items:center;gap:7px;padding:5px 10px 5px 5px;border-radius:10px;background:rgba(23,27,56,.82);animation:ba-side .2s}.ba-feed canvas{width:26px;height:26px;border-radius:7px;background:var(--c)}.ba-feed .us{color:#8fe0ff}.ba-feed .them{color:#ff9aa6}.ba-feed .me{color:#a6ffc2}
.ba .ba-pause{position:absolute;top:calc(12px + var(--safe-t));right:calc(14px + var(--safe-r));pointer-events:auto}
.ba-acts{position:absolute;right:calc(26px + var(--safe-r));bottom:calc(24px + var(--safe-b));display:flex;align-items:flex-end;gap:16px;pointer-events:auto}
.ba .ba-act{position:relative;width:86px;height:86px;padding:0;border:4px solid var(--ink);border-radius:50%;background:#4d4689;touch-action:none;box-shadow:0 5px 0 var(--ink);font-family:${FONT}}
.ba-act::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--c) var(--v,0%),transparent 0)}
.ba-act::after{content:"";position:absolute;inset:9px;border-radius:50%;background:#2f2870}
.ba-act.ready::after{background:var(--c)}
.ba-act svg{position:absolute;left:50%;top:50%;width:38px;height:38px;transform:translate(-50%,-50%);z-index:1;color:#8d84d8}.ba-act.ready svg{color:var(--ink)}
.ba-act kbd{position:absolute;right:-7px;top:-7px;z-index:2}.ba-act span{position:absolute;left:50%;bottom:-24px;transform:translateX(-50%);font-size:14px;color:#fff;text-shadow:0 0 4px var(--ink),0 2px 0 var(--ink);z-index:2}
.ba-hud.early .ba-acts{visibility:hidden}
.ba-act.drive.ready{animation:ba-glow 1s infinite alternate}
.ba.touch .ba-act kbd{display:none}.ba.touch .ba-acts{right:calc(18px + var(--safe-r));bottom:calc(196px + var(--safe-b))}.ba.touch .ba-act{width:74px;height:74px}
.ba-big{position:absolute;left:0;right:0;top:27%;display:grid;justify-items:center;gap:4px;text-align:center;padding:0 14px}
.ba-big b{font-weight:400;font-size:clamp(50px,9.500vw,118px);line-height:1;color:#fff;-webkit-text-stroke:.14em var(--ink);paint-order:stroke fill;animation:ba-pop .3s}.ba-big.gold b{color:var(--gold)}.ba-big.bad b{color:#ff7d8a}.ba-big.good b{color:#7cf0a0}
.ba-big span{margin-top:8px;padding:7px 18px 8px;border-radius:12px;background:rgba(23,27,56,.88);font-size:clamp(16px,1.700vw,21px);line-height:1.25;max-width:min(92vw,680px)}
.ba-wait{position:absolute;left:50%;bottom:20%;transform:translateX(-50%);text-align:center;font-size:23px;line-height:1.25;padding:12px 24px;border-radius:16px;background:rgba(23,27,56,.86);white-space:nowrap}.ba-wait small{display:block;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;color:var(--soft)}
.ba-hint{position:absolute;left:50%;bottom:calc(30px + var(--safe-b));transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:11px 18px;border:3px solid var(--ink);border-radius:14px;background:#fff;color:var(--ink);font-size:18px;white-space:nowrap;animation:ba-drop .3s}.ba-hint kbd{background:var(--ink);color:#fff;box-shadow:none}.ba.touch .ba-hint{bottom:calc(330px + var(--safe-b));white-space:normal;width:min(300px,84vw);justify-content:center;text-align:center;font-size:16px}
/* both teams, before the match */
.ba-meet{position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center;padding:0 calc(20px + var(--safe-r)) 0 calc(20px + var(--safe-l));transition:opacity .25s}.ba-meet.gone{opacity:0}
.ba-side{display:grid;gap:10px}.ba-side>div{display:flex;align-items:center;gap:12px;width:min(300px,42vw);padding:0 14px 0 0;border:3px solid var(--ink);border-radius:16px;background:var(--b);overflow:hidden;animation:ba-side .35s backwards}.ba-side.r{justify-items:end}.ba-side.r>div{flex-direction:row-reverse;text-align:right;padding:0 0 0 14px;animation-name:ba-side-r}
.ba-side canvas{width:78px;height:78px;background:var(--c);flex:none}.ba-side b{display:block;font-weight:400;font-size:20px;line-height:1.1}.ba-side small{font:600 14px/1.2 "Hanken Grotesk",system-ui,sans-serif;color:#fff}
.ba-side.many{gap:6px}.ba-side.many canvas{width:50px;height:50px}.ba-side.many b{font-size:16px}
/* the results */
.ba-done{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:center;gap:26px;padding:calc(18px + var(--safe-t)) calc(30px + var(--safe-r)) calc(18px + var(--safe-b)) calc(30px + var(--safe-l))}
.ba-done .head{align-self:start;text-align:center}.ba-done .head h2{font:400 clamp(44px,6.400vw,88px)/1 ${FONT};color:var(--c);-webkit-text-stroke:.13em var(--ink);paint-order:stroke fill;animation:ba-pop .4s}.ba-done .head p{font-size:18px;color:#fff;margin-top:8px}
.ba-card{display:grid;gap:15px;background:var(--panel);border:4px solid var(--ink);border-radius:24px;padding:20px 22px;box-shadow:0 7px 0 var(--ink);max-height:100%;overflow-y:auto}
.ba-gain{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;font:400 20px/1 ${FONT}}.ba-gain svg{width:34px;height:34px}.ba-gain i{display:block;height:20px;border:3px solid var(--ink);border-radius:9px;background:var(--deep);overflow:hidden}.ba-gain i::before{content:"";display:block;height:100%;width:var(--v);background:var(--gold);transition:width 1s cubic-bezier(.2,.8,.2,1) .35s}
.ba-gain em{font-style:normal;color:#7cf0a0}.ba-gain em.down{color:#ff9aa6}.ba-gain small{grid-column:2/4;font:600 14px/1.25 "Hanken Grotesk",system-ui,sans-serif;color:var(--soft)}
.ba-new{display:flex;align-items:center;gap:14px;padding:8px 16px 8px 8px;border:3px solid var(--ink);border-radius:16px;background:var(--gold);color:var(--ink);animation:ba-pop .4s .5s backwards}.ba-new canvas{width:66px;height:66px;border-radius:11px;background:var(--c)}.ba-new b{display:block;font:400 20px/1.15 ${FONT}}
.ba-nums{display:flex;flex-wrap:wrap;gap:12px 30px}.ba-nums div{font-size:14px;color:var(--soft)}.ba-nums b{display:block;font:400 30px/1.05 ${FONT};color:#fff}
.ba-star{display:flex;align-items:center;gap:12px;font-size:15px;color:var(--soft)}.ba-star canvas{width:52px;height:52px;border-radius:12px;background:var(--c)}.ba-star b{display:block;font:400 17px/1.2 ${FONT};color:#fff}
@keyframes ba-bump{40%{transform:scale(1.35)}}@keyframes ba-pop{0%{transform:scale(.3);opacity:0}65%{transform:scale(1.12);opacity:1}}@keyframes ba-drop{0%{margin-top:-18px;opacity:0}}@keyframes ba-side{0%{transform:translateX(-46px);opacity:0}}@keyframes ba-side-r{0%{transform:translateX(46px);opacity:0}}@keyframes ba-glow{to{box-shadow:0 5px 0 var(--ink),0 0 22px 7px var(--c)}}
@media(min-height:840px) and (min-width:1180px){.ba .ba-bot{aspect-ratio:.77}.ba .ba-mode canvas{height:clamp(100px,calc(33vh - 178px),150px)}}
@media(max-width:1400px) and (min-width:761px){.ba-mode .top{gap:6px}.ba-mode .top svg{width:27px;height:27px}.ba-mode .top b{font-size:15px}}
@media(max-width:1080px) and (min-width:761px){.ba-modes{grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.ba .ba-mode{padding:9px 9px 10px}.ba-mode .top{flex-direction:column;align-items:flex-start;gap:5px}.ba-mode .top b{font-size:15px}.ba-shop{gap:0 18px;grid-template-columns:minmax(290px,.72fr) minmax(0,1.28fr);padding-left:calc(16px + var(--safe-l));padding-right:calc(16px + var(--safe-r))}.ba-tell{grid-template-columns:minmax(0,1fr)}.ba-bots{gap:8px}}
/* short, wide screens: small laptops and phones held sideways */
@media(max-height:760px) and (min-width:761px){.ba .ba-bot{aspect-ratio:1.14}.ba-pick{gap:11px}.ba-right{gap:8px}.ba .ba-mode canvas{height:48px;margin-bottom:5px}.ba .ba-mode{padding-bottom:9px}.ba-logo{font-size:34px}.ba-tell{padding:11px 15px 13px}.ba-stats{gap:4px;margin-top:7px!important}.ba-moves p{font-size:14px}.ba .ba-btn.go{min-height:58px;font-size:22px}.ba-mode .top{min-height:32px}.ba-keys{font-size:14px}}
@media(max-height:560px) and (min-width:600px){.ba-shop{grid-template-columns:minmax(220px,.62fr) minmax(0,1.38fr);gap:0 14px;padding-top:calc(8px + var(--safe-t));padding-bottom:calc(8px + var(--safe-b))}.ba-bar{padding-bottom:6px}.ba-logo{font-size:23px}.ba-volts{min-height:42px}.ba .ba-btn.icon{width:44px;min-height:44px}.ba-tell{grid-template-columns:1fr;padding:8px 12px 10px;border-radius:14px}.ba-tell h2{font-size:22px}.ba-tell .role{font-size:14px}.ba-moves,.ba-keys,.ba-mode small{display:none}.ba-modes{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.ba .ba-mode{padding:7px 8px}.ba-mode .top{flex-direction:row;align-items:center;gap:5px;min-height:0;margin:0}.ba-mode .top svg{width:19px;height:19px}.ba-mode .top b{font-size:13px}.ba .ba-btn.go{min-height:50px;font-size:20px;padding:0 34px 3px}.ba-end{padding:0 4px 4px}.ba-level{display:block}.ba .ba-mode canvas{height:34px}.ba-level>span{display:none}.ba-top{font-size:18px}.ba-top .n{font-size:22px;padding:6px 10px;min-width:46px}.ba-hold{top:calc(62px + var(--safe-t))}.ba-event{top:calc(100px + var(--safe-t));font-size:15px;padding:5px 12px}.ba.touch .ba-acts{bottom:calc(150px + var(--safe-b));right:calc(12px + var(--safe-r));gap:12px}.ba.touch .ba-act{width:62px;height:62px}.ba-act svg{width:28px;height:28px}.ba-side canvas{width:52px;height:52px}.ba-side b{font-size:16px}.ba-side.many canvas{width:34px;height:34px}.ba-side.many b{font-size:14px}.ba-side.many small{display:none}.ba.touch .ba-hint{bottom:calc(16px + var(--safe-b));width:auto;max-width:46vw}.ba-side>div{width:min(236px,29vw)}.ba-big{top:20%}.ba-big span{max-width:36vw}.ba-done{gap:18px;padding-top:calc(10px + var(--safe-t));padding-bottom:calc(12px + var(--safe-b))}.ba-card{padding:10px 14px 13px;gap:7px;border-radius:18px;border-width:3px}.ba-gain svg{width:26px;height:26px}.ba-gain i{height:17px}.ba-new{padding:5px 12px 5px 5px;gap:10px}.ba-new canvas{width:44px;height:44px}.ba-new b{font-size:17px}.ba-nums{gap:4px 22px}.ba-nums b{font-size:21px}.ba-star canvas{width:38px;height:38px}.ba-card .ba-row{gap:8px;flex-wrap:nowrap}.ba-card .ba-row .ba-btn{padding:0 14px;min-height:46px;font-size:15px}.ba-card .ba-row .go{font-size:18px;padding:0 20px 3px;min-height:48px}}
/* phones held upright */
@media(max-width:760px) and (min-aspect-ratio:1/3) and (max-aspect-ratio:1/1){.ba-shop{display:flex;flex-direction:column;gap:10px;padding:calc(10px + var(--safe-t)) 14px 0;overflow-y:auto;pointer-events:auto}.ba-bar{padding:0;gap:8px;flex:none}.ba-logo{font-size:22px}.ba-volts{padding:0 10px 0 6px;min-height:44px}.ba-volts i,.ba-volts small{display:none}.ba .ba-btn.icon{width:44px;min-height:44px}.ba-show{flex:none;height:27vh;min-height:170px}.ba-tell{flex:none;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 14px;padding:11px 14px 13px;border-radius:16px}.ba-tell h2{font-size:25px}.ba-moves{grid-column:1/3;gap:5px}.ba-moves b{display:inline;font-size:15px}.ba-moves p{font-size:14px}.ba-stats{margin-top:2px!important;gap:5px}.ba-right{display:contents}.ba-pick{overflow:visible;flex:none;gap:12px;margin:0 -14px;padding:14px 14px 12px;background:#3a2f94;border-top:3px solid var(--ink)}.ba .ba-mode canvas{float:none;height:52px}.ba-bots{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.ba-modes{grid-template-columns:1fr;gap:8px}.ba-mode .top{margin:0;min-height:0}.ba .ba-mode{padding:9px 12px 11px}.ba-end{position:sticky;bottom:0;margin:0 -14px;padding:10px 14px calc(12px + var(--safe-b));background:#2b2370;border-top:3px solid var(--ink);gap:10px;z-index:3}.ba-level{flex:none}.ba-level>span{display:none}.ba .ba-seg button{padding:0 9px;font-size:14px}.ba-end .go{flex:1;padding:0 10px 4px;min-height:56px}.ba-keys{padding-bottom:4px}
.ba-done{display:flex;flex-direction:column;justify-content:flex-end;gap:12px;padding:calc(20px + var(--safe-t)) 14px calc(14px + var(--safe-b))}.ba-done .head{align-self:center;margin-bottom:auto}.ba-card{width:100%;max-height:58%;padding:16px;border-radius:18px;gap:12px;flex:none}.ba-card .ba-row .ba-btn{flex:1 1 auto}
.ba-feed{top:calc(132px + var(--safe-t));font-size:13.500px}.ba-top{font-size:20px}.ba-top .n{min-width:50px;font-size:25px;padding:7px 9px}.ba-top .c{min-width:86px;padding:5px 9px}.ba .ba-pause{top:calc(10px + var(--safe-t));right:10px}.ba-top,.ba-bossbar{top:calc(10px + var(--safe-t));left:14px;transform:none}.ba-bossbar{width:calc(100% - 84px)}.ba-hold{top:calc(76px + var(--safe-t))}.ba-side canvas{width:56px;height:56px}.ba-side b{font-size:16px}.ba-side small{font-size:14px}.ba-side>div{gap:8px}.ba-side.many canvas{width:36px;height:36px}.ba-side.many b{font-size:14px}.ba-side.many small{display:none}.ba-meet{padding:0 10px}.ba-wait{bottom:44%}.ba-big{top:15%}.ba-meet{padding-top:9vh}}
@media(prefers-reduced-motion:reduce){.ba *,.ba *::before,.ba *::after{animation:none!important;transition:none!important}}`;
    // The wiring on the wall behind the workshop
    const wall = () => {
        const p = [], d = []; let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 46; i++) { let x = Math.floor(r() * 40) * 40, y = Math.floor(r() * 16) * 40, s = `M${x} ${y}`; d.push([x, y]); const way = r() < 0.5 ? 1 : -1; for (let k = 0; k < 3; k++) { const a = 40 * (1 + Math.floor(r() * 5)), b = 40 * (1 + Math.floor(r() * 2)) * (r() < 0.5 ? 1 : -1); x += a * way; s += `H${x}`; x += Math.abs(b) * way; y += b; s += `L${x} ${y}`; } d.push([x, y]); p.push(s); }
        return `<svg viewBox="0 0 1600 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="none" stroke="#4a3eb0" stroke-width="6" stroke-linejoin="round" d="${p.join('')}"/>${d.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#3a2f94" stroke="#5a4dc6" stroke-width="5"/>`).join('')}</svg>`;
    };

    // ---------- opening and closing ----------
    const open = (view, from = document.activeElement) => {
        if (ui) return;
        V = view;
        // A shadow root keeps the site's styles out of the game, and the game's styles out of the site
        const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), el = document.createElement('div');
        host.id = 'byte-arena'; host.className = 'no-icons'; el.className = 'ba'; el.tabIndex = -1;
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Byte Arena');
        const look1 = document.createElement('style'); look1.textContent = CSS; root.append(look1, el); document.body.appendChild(host);
        el.innerHTML = `<div class="ba-wall">${wall()}</div><canvas class="ba-view" aria-hidden="true"></canvas><canvas class="ba-paper" aria-hidden="true"></canvas>
            <div class="ba-hud" hidden>
                <div class="ba-meet" hidden></div><div class="ba-feed"></div><div class="ba-top"></div><div class="ba-bossbar" hidden></div><div class="ba-hold" hidden></div><div class="ba-event" role="status" hidden></div>
                <div class="ba-big" role="status"></div><div class="ba-wait" hidden></div><div class="ba-hint" hidden></div>
                <button type="button" class="ba-btn small ba-pause" data-do="pause">Pause</button>
                <div class="ba-acts"><button type="button" class="ba-act blink" data-act="blink" style="--c:#6fdcff" aria-label="Blink">${ICON.blink}<kbd>Q</kbd><span>Blink</span></button><button type="button" class="ba-act drive" data-act="drive" style="--c:#ffd23f" aria-label="Overdrive">${ICON.drive}<kbd>E</kbd><span>Overdrive</span></button></div>
            </div>
            <div class="ba-screen"></div><div class="ba-over" hidden></div>`;
        const q = (s) => el.querySelector(s);
        ui = { host, root, el, wall: q('.ba-wall'), view: q('.ba-view'), paper: q('.ba-paper'), hud: q('.ba-hud'), meet: q('.ba-meet'), feed: q('.ba-feed'), top: q('.ba-top'), boss: q('.ba-bossbar'), hold: q('.ba-hold'), event: q('.ba-event'), big: q('.ba-big'), wait: q('.ba-wait'), hint: q('.ba-hint'), blink: q('.blink'), drive: q('.drive'), screen: q('.ba-screen'), over: q('.ba-over'), guard: 0, off: [], focus: from, overflow: document.body.style.overflow, at: '' };
        document.body.style.overflow = 'hidden';
        const s = load(), old = s.choice || {};
        if (ROBOTS[old.bot]) choice.bot = old.bot; if (MODES[old.mode]) choice.mode = old.mode; if (LEVELS[old.level]) choice.level = old.level;
        try { V.open(ui.view, ui.paper, { quality: look(), calm: calm(), shakes: setting('shake', s) }); } catch (e) { const back = ui; ui = null; document.body.style.overflow = back.overflow; host.remove(); throw e; }
        S.set({ sound: setting('sound', s), music: setting('music', s) }); S.wake();
        const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); ui.off.push(() => t.removeEventListener(type, fn, o)); };
        on(window, 'resize', resize); on(window, 'keydown', keyDown, true); on(window, 'keyup', keyUp, true);
        on(window, 'blur', () => { quiet(); pause(); });
        on(document, 'visibilitychange', () => { if (document.hidden) { pause(); S.tune(null); stopLoop(); } else if (ui) { if (!G) S.tune('shop'); loop(); } });
        on(el, 'click', click); on(el, 'pointerdown', () => S.wake(), true);
        on(ui.view, 'pointerdown', pointerDown); on(ui.view, 'pointermove', pointerMove); on(ui.view, 'pointerup', pointerUp); on(ui.view, 'pointercancel', pointerUp); on(el, 'contextmenu', (e) => e.preventDefault());
        [ui.blink, ui.drive].forEach(b => on(b, 'pointerdown', (e) => { e.preventDefault(); act(b.dataset.act); }));
        on(ui.view, 'webglcontextlost', (e) => { e.preventDefault(); if (ui && !ui.closing) { ui.lost = true; pause(); } }); on(ui.view, 'webglcontextrestored', () => { if (ui) ui.lost = false; });
        try { input.touch = matchMedia('(pointer: coarse)').matches; } catch (e) { /* keep mouse */ }
        el.classList.toggle('touch', input.touch);
        shop();
    };
    const close = () => {
        if (!ui) return;
        stopLoop(); ui.closing = true; ui.off.forEach(f => f()); S.close(); R.stop(); V.close();
        document.body.style.overflow = ui.overflow; ui.host.remove();
        const back = ui.focus; ui = null; G = null; V = null; quiet();
        if (back && back.isConnected && back.focus) back.focus();
    };
    const resize = () => { if (!ui) return; V.resize(); aimStage(); if (G && G.paused) V.frame(G, 0, [], sticks); };
    const quiet = () => { input.keys = {}; input.move = input.aim = null; if (G) Object.assign(G.input, { x: 0, y: 0, fire: false, tap: 0, aim: null }); };

    // ---------- keys and touch ----------
    const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
    const playing = () => !!G && !G.paused && !G.over && ui.over.hidden;
    const keyDown = (e) => {
        if (!ui) return;
        S.wake();
        if (e.key === 'Tab') {                 // keep keyboard focus inside the window
            const from = ui.over.hidden ? ui.el : ui.over, all = [...from.querySelectorAll('button')].filter(b => b.offsetParent);
            if (!all.length) return;
            const i = all.indexOf(ui.root.activeElement), n = e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : (i + 1) % all.length;
            e.preventDefault(); e.stopPropagation(); all[n].focus(); return;
        }
        e.stopPropagation();                   // the site's own shortcuts stay quiet while playing
        // Still holding Space from the match? Don't let that press a button on the results screen
        if ((e.code === 'Space' || e.code === 'Enter') && (performance.now() < ui.guard || (G && G.over))) { e.preventDefault(); return; }
        if (e.key === 'Escape') { e.preventDefault(); if (!ui.over.hidden) back(); else if (playing()) pause(); else if (ui.at === 'done') shop(); else if (ui.at === 'shop') close(); return; }
        if (!playing() || !(MOVE[e.code] || ['Space', 'KeyE', 'KeyQ'].includes(e.code)) || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault(); touch(false);
        if (!e.repeat && e.code === 'Space') G.input.tap = 0.2;
        if (!e.repeat && e.code === 'KeyE') act('drive'); if (!e.repeat && e.code === 'KeyQ') act('blink');
        input.keys[e.code] = true;
    };
    const keyUp = (e) => { input.keys[e.code] = false; if (e.code === 'Space' && ui && (performance.now() < ui.guard || playing())) e.preventDefault(); };
    const act = (what) => { if (playing()) G.input[what] = true; };
    const touch = (v) => { if (input.touch !== v) { input.touch = v; ui.el.classList.toggle('touch', v); } };
    const at = (e) => { const r = ui.view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const LEAN = 52;                           // how far a thumb stick moves, in pixels
    const pointerDown = (e) => {
        if (!playing()) return;
        e.preventDefault();
        if (e.pointerType === 'mouse') { touch(false); return; }       // a mouse or touchpad doesn't shoot: Space does
        touch(true);
        try { ui.view.setPointerCapture(e.pointerId); } catch (err) { /* not needed */ }
        const [x, y] = at(e), s = { id: e.pointerId, x, y, a: 0, l: 0, max: 0 };
        if (x < ui.view.clientWidth / 2 && !input.move) input.move = s; else if (!input.aim) input.aim = s;
    };
    const pointerMove = (e) => { const [x, y] = at(e); [input.move, input.aim].forEach(s => { if (s && s.id === e.pointerId) { const dx = x - s.x, dy = y - s.y; s.a = Math.atan2(dy, dx); s.l = Math.min(1, Math.hypot(dx, dy) / LEAN); s.max = Math.max(s.max, s.l); } }); };
    const pointerUp = (e) => {
        if (input.move && input.move.id === e.pointerId) input.move = null;
        const s = input.aim;
        if (!s || s.id !== e.pointerId) return;
        input.aim = null;
        if (!playing() || e.type !== 'pointerup') return;
        // Let go to fire. A quick tap aims for you, and sliding back to the middle cancels
        if (s.l > 0.25) input.shot = { a: s.a, l: s.l }; else if (s.max < 0.25) G.input.tap = 0.2;
    };
    const feed = () => {
        const q = G.input; let x = 0, y = 0;
        for (const k in MOVE) if (input.keys[k]) { x += MOVE[k][0]; y += MOVE[k][1]; }
        if (input.move && input.move.l > 0.14) { x = Math.cos(input.move.a) * input.move.l; y = Math.sin(input.move.a) * input.move.l; }
        q.x = clamp(x, -1, 1); q.y = clamp(y, -1, 1); q.fire = !!input.keys.Space;
        q.aim = input.aim && input.aim.l > 0.25 ? { a: input.aim.a, l: input.aim.l } : null;
        if (input.shot) { q.aim = input.shot; q.tap = 0.2; input.shot = null; q.keep = q.aim; } else if (q.keep) { if (q.tap > 0) q.aim = q.keep; else q.keep = null; }
    };
    const sticks = (c, W, H) => {
        if (!input.touch || !G || G.over || G.intro > 1.2) return;
        const low = H < 560; [[input.move, 92, H - (low ? 84 : 112), '#ffffff'], [input.aim, W - 92, H - (low ? 80 : 104), '#ffb52e']].forEach(([s, hx, hy, color]) => {
            const x = s ? s.x : hx, y = s ? s.y : hy;
            c.globalAlpha = s ? 0.5 : 0.28; c.fillStyle = '#171b38'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, LEAN, 0, 7); c.fill(); c.stroke();
            c.globalAlpha = s ? 1 : 0.6; c.fillStyle = color; c.strokeStyle = '#171b38'; c.lineWidth = 4; c.beginPath(); c.arc(x + (s ? Math.cos(s.a) * s.l * LEAN : 0), y + (s ? Math.sin(s.a) * s.l * LEAN : 0), 25, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1;
        });
    };

    // ---------- the loop ----------
    const loop = () => { if (!raf && ui) { lastT = performance.now(); raf = requestAnimationFrame(tick); } };
    const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };
    const advance = (dt) => { if (!G) return; if (!G.auto) feed(); R.step(dt); };
    const tick = (now) => {
        raf = 0;
        if (!ui) return;
        const dt = clamp((now - lastT) / 1000, 0, 0.05), real = clamp((now - lastT) / 1000, 0, 1); lastT = now;
        if (ui.lost) { raf = requestAnimationFrame(tick); return; }
        if (ui.at === 'match' && G && !G.paused) {
            advance(dt);
            const news = G.news.splice(0);
            S.play(G, news); V.frame(G, dt, news, sticks, real); hud(news, dt);
            if (G.over && G.endIn <= 0) done();
        } else if (ui.at !== 'match') V.stageFrame(dt);
        if (!raf && ui && !(G && G.paused)) raf = requestAnimationFrame(tick);
    };

    // ---------- the workshop ----------
    const face = (id, paint = 0) => `<canvas width="168" height="168" data-face="${id}" data-paint="${paint}" aria-hidden="true"></canvas>`;
    const faces = (root) => root.querySelectorAll('canvas[data-face]').forEach(c => { const p = V.portrait(c.dataset.face, Number(c.dataset.paint)); if (p) c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); });
    const next = (s) => IDS.map(id => ROBOTS[id].unlock).filter(n => n > Math.max(s.top, s.trophies))[0];
    const meter = (s, v = s.trophies) => { const to = next(s), from = IDS.map(id => ROBOTS[id].unlock).filter(n => n <= Math.max(s.top, s.trophies)).pop(); return to ? { to, k: clamp((v - from) / (to - from), 0, 1) * 100 } : { to: 0, k: 100 }; };
    const shop = () => {
        const s = load(), m = meter(s);
        G = null; R.stop(); stopLoop(); quiet(); ui.at = 'shop'; ui.over.hidden = true; ui.hud.hidden = true; ui.wall.hidden = false; ui.screen.hidden = false;
        if (!isOn(choice.bot, s)) choice.bot = 'ping';
        ui.screen.innerHTML = `<div class="ba-shop">
            <div class="ba-bar"><h2 class="ba-logo"><b>Byte</b> Arena</h2>
                <div class="ba-volts" title="Win matches to earn volts">${VOLT}<strong>${s.trophies}</strong><i style="--v:${m.k}%"></i><small>${m.to ? `Next robot<br>at ${m.to} volts` : 'Every robot<br>is switched on'}</small></div>
                <button type="button" class="ba-btn small icon" data-do="settings" aria-label="Settings">${ICON.cog}</button><button type="button" class="ba-btn small" data-do="close">Close</button></div>
            <div class="ba-show" aria-hidden="true"><div class="ba-paints"></div></div>
            <div class="ba-tell"></div>
            <div class="ba-right"><div class="ba-pick">
                <div class="ba-bots" role="group" aria-label="Robots">${IDS.map(id => { const ok = isOn(id, s), r = ROBOTS[id]; return `<button type="button" class="ba-bot" data-set="bot" data-v="${id}" style="--c:${r.color}" ${ok ? '' : `aria-disabled="true" aria-label="${r.name}, needs ${r.unlock} volts"`}>${face(id, ok ? paintOf(id, s) : 0)}${ok ? '' : `<span class="cost">${VOLT}${r.unlock}</span>`}<b>${r.name}</b></button>`; }).join('')}</div>
                <div class="ba-modes" role="group" aria-label="Modes">${Object.entries(MODES).map(([id, k]) => `<button type="button" class="ba-mode" data-set="mode" data-v="${id}" style="--c:${k.color}"><canvas width="230" height="120" data-map="${id}" aria-hidden="true"></canvas><span class="top">${ICON[id]}<b>${k.name}</b></span><small>${k.goal}</small></button>`).join('')}</div>
                <div class="ba-keys"></div></div>
                <div class="ba-end"><div class="ba-level"><span>Rivals</span><div class="ba-seg" role="group" aria-label="How hard the rivals are">${Object.entries(LEVELS).map(([id, k]) => `<button type="button" data-set="level" data-v="${id}">${k.label}</button>`).join('')}</div></div>
                    <button type="button" class="ba-btn go" data-do="play">Play</button></div>
            </div></div>`;
        ui.maps = {}; for (const id in MODES) { const n = MAPS[id].length; let i = Math.floor(Math.random() * n); if (n > 1 && `${id}${i}` === lastMap) i = (i + 1) % n; ui.maps[id] = i; }
        ui.screen.querySelectorAll('canvas[data-map]').forEach(c => smallMap(c, c.dataset.map, ui.maps[c.dataset.map]));
        faces(ui.screen); picked(); turning(); turntable(); S.tune('shop'); loop();
        ui.screen.querySelector('.go').focus({ preventScroll: true });
    };
    // The middle of a map, seen from above
    const smallMap = (c, mode, index) => {
        const m = ArenaData.buildMap(mode, index), t = ArenaData.THEMES[m.theme], K = ArenaData.TILE, g = c.getContext('2d'), z = 13, cols = c.width / z, rows = c.height / z, x0 = (m.w - cols) / 2, y0 = Math.floor((m.h - rows) / 2) - 3;
        const at = (x, y) => (m.tiles[y] || [])[x], box = (x, y, color, h, top) => { g.fillStyle = 'rgba(20,12,50,.28)'; g.fillRect(x + 2, y + 2, z + 2, z); g.fillStyle = color; g.fillRect(x, y - h, z + 0.5, z + h); g.fillStyle = top; g.fillRect(x, y - h, z + 0.5, z - 2); };
        for (let y = -1; y <= rows + 1; y++) for (let x = 0; x <= cols + 1; x++) { const tx = Math.floor(x0) + x, ty = y0 + y, X = (tx - x0) * z, Y = y * z, k = at(tx, ty); g.fillStyle = (tx + ty) % 2 ? t.floor : t.floor2; g.fillRect(X, Y, z + 0.5, z + 0.5); if (k === K.COOL) { g.fillStyle = t.fluid[1]; g.fillRect(X, Y, z + 0.5, z + 0.5); } }
        for (let y = -1; y <= rows + 1; y++) for (let x = 0; x <= cols + 1; x++) { const tx = Math.floor(x0) + x, ty = y0 + y, X = (tx - x0) * z, Y = y * z, k = at(tx, ty), s = (m.skin[ty] || [])[tx]; if (k === K.WALL) box(X, Y, s === 1 ? '#8b93ab' : s === 2 ? ArenaWords.shade(t.cap, -0.3) : t.chip, 4, s === 1 ? t.sink : s === 2 ? t.cap : t.chipTop); else if (k === K.CRATE) box(X, Y, '#b87a12', 4, '#ffc93d'); else if (k === K.GRASS) { g.fillStyle = t.grass[0]; g.fillRect(X - 0.5, Y - 1, z + 1.5, z + 1); g.fillStyle = t.grass[1]; for (let i = 0; i < 5; i++) g.fillRect(X + (i * 5) % z, Y - 4 + (i * 7) % z, 3, 6); g.fillStyle = t.grass[2]; for (let i = 0; i < 3; i++) g.fillRect(X + 1 + (i * 6) % z, Y - 4 + (i * 9) % z, 2.5, 2.5); } }
    };
    // What changes when you pick something, without building the whole screen again
    const picked = () => {
        const s = load(), r = ROBOTS[choice.bot], q = (sel) => ui.screen.querySelector(sel), wins = winsWith(choice.bot, s), paints = V.paints ? V.paints(choice.bot) : [];
        ui.screen.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(choice[b.dataset.set] === b.dataset.v)));
        q('.ba-tell').style.setProperty('--c', r.color);
        q('.ba-tell').innerHTML = `<div><h2>${r.name}</h2><p class="role">${r.role}${wins ? `, ${many(wins, 'win')}` : ''}</p><dl class="ba-stats">${['Health', 'Speed', 'Power', 'Reach'].map((n, i) => `<div><dt>${n}</dt><dd aria-label="${r.stats[i]} out of 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= r.stats[i] ? 'on' : ''}"></i>`).join('')}</dd></div>`).join('')}</dl></div>
            <div class="ba-moves"><p><b>${r.attack[0]}</b> ${r.attack[1]}</p><p><b>Overdrive: ${r.drive[0]}</b> ${r.drive[1]}</p></div>`;
        q('.ba-paints').innerHTML = paints.map(([a, b], i) => { const ok = wins >= PAINT_WINS[i]; return `<button type="button" class="ba-paint" data-set-paint="${i}" style="--a:${a};--b:${b}" aria-pressed="${paintOf(choice.bot, s) === i}" ${ok ? `aria-label="Paint ${i + 1}"` : `aria-disabled="true" aria-label="Paint ${i + 1}, needs ${PAINT_WINS[i]} wins with ${r.name}"`}>${ok ? '' : `<span>${ICON.lock}${PAINT_WINS[i]} wins</span>`}</button>`; }).join('');
        q('.ba-keys').innerHTML = input.touch ? '<span>Left thumb moves. Right thumb aims: drag and let go to shoot, or tap to aim by itself.</span>' : `<span>${kbd('WASD')} move</span><span>${kbd('Space')} shoot, it aims for you</span><span>${kbd('E')} Overdrive</span><span>${kbd('Q')} Blink through walls</span>`;
    };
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
    const options = () => `${flip('sound', 'Sound effects')}${flip('music', 'Music')}${V.flat ? '' : flip('shake', 'Screen shake')}
        <div class="ba-opt ba-tall"><span>Picture<small>${V.flat ? '3D needs a fast enough computer' : 'Pick Low or Simple if the game feels slow'}</small></span><div class="ba-seg" role="group" aria-label="Picture">${[['auto', 'Auto'], ['high', 'High'], ['low', 'Low'], ['flat', 'Simple']].map(([k, n]) => `<button type="button" data-look="${k}" aria-pressed="${look() === k}">${n}</button>`).join('')}</div></div>`;
    // Changing between 3D and the simple view opens the game again
    const setLook = (k) => {
        try { localStorage.setItem(LOOK, JSON.stringify(k)); } catch (e) { /* storage blocked */ }
        if ((k === 'flat') === !!V.flat && !V.flat) { V.setQuality(k); if (G) V.frame(G, 0, [], sticks); return; }
        close(); if (typeof ByteArena !== 'undefined') ByteArena.open();
    };
    const over = (html) => { ui.over.innerHTML = html; ui.over.hidden = false; ui.over.scrollTop = 0; ui.over.querySelector('button').focus({ preventScroll: true }); };
    const settings = () => over(`<div class="ba-box"><h2>Settings</h2><div>${options()}</div><div class="ba-row end"><button type="button" class="ba-btn" data-do="back">Done</button></div></div>`);
    const pause = () => {
        if (!ui || !playing()) return;
        G.paused = true; quiet(); stopLoop(); S.tune(null);
        over(`<div class="ba-box"><h2>Paused</h2>${input.touch ? '' : `<div class="ba-keys"><span>${kbd('WASD')} move</span><span>${kbd('Space')} shoot</span><span>${kbd('E')} Overdrive</span><span>${kbd('Q')} Blink</span></div>`}<div>${options()}</div><div class="ba-row"><button type="button" class="ba-btn go" data-do="back">Keep playing</button><button type="button" class="ba-btn" data-do="shop">Leave match</button></div></div>`);
        ui.over.querySelector('[data-do=back]').focus({ preventScroll: true });
    };
    const back = () => { ui.over.hidden = true; if (G && G.paused) { G.paused = false; S.tune(was.song || 'fight'); loop(); ui.el.focus({ preventScroll: true }); } else { const b = ui.screen.querySelector('[data-do=settings]'); if (b) b.focus(); } };

    const click = (e) => {
        const b = e.target.closest('button');
        if (!b || !ui.el.contains(b) || b.dataset.act) { if (!b && e.target.closest('.ba-show') && !ui.dragged) V.poke(); return; }
        const d = b.dataset;
        if (b.getAttribute('aria-disabled') === 'true') { S.ui('no'); return; }
        if (d.set) {
            if (choice[d.set] === d.v) { if (d.set === 'bot') V.poke(); return; }
            choice[d.set] = d.v; remember(); S.ui('pick'); picked(); if (d.set === 'bot') turntable();
        } else if (d.setPaint) { const s = load(); s.paint[choice.bot] = Number(d.setPaint); save(s); S.ui('pick'); picked(); turntable(); const c = ui.screen.querySelector(`[data-face="${choice.bot}"]`); c.dataset.paint = d.setPaint; c.getContext('2d').clearRect(0, 0, c.width, c.height); faces(c.parentNode); const again = ui.screen.querySelector(`[data-set-paint="${d.setPaint}"]`); if (again) again.focus({ preventScroll: true }); }
        else if (d.flip) { const s = load(), v = !setting(d.flip, s); s.set[d.flip] = v; save(s); b.setAttribute('aria-checked', String(v)); if (d.flip === 'shake') V.shakes = v; else S.set({ [d.flip]: v }); S.ui('tap'); }
        else if (d.look) { S.ui('tap'); b.parentNode.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); setLook(d.look); }
        else if (d.do) { S.ui(d.do === 'play' ? 'start' : 'tap'); ({ close, play, shop, settings, pause, back })[d.do](); }
    };
    // Drag the robot in the workshop to turn it round
    const turning = () => { const box = ui.screen.querySelector('.ba-show'); if (!box || box.dataset.on) return; box.dataset.on = 1; let x = null; box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x = e.clientX; ui.dragged = false; box.setPointerCapture(e.pointerId); }); box.addEventListener('pointermove', (e) => { if (x === null) return; const dx = e.clientX - x; if (Math.abs(dx) > 2) ui.dragged = true; V.drag(dx); x = e.clientX; }); ['pointerup', 'pointercancel'].forEach(k => box.addEventListener(k, () => { x = null; })); };

    // ---------- a match ----------
    const play = () => {
        const s = load(), many_ = MAPS[choice.mode].length; let n = ui.maps[choice.mode] % many_;
        if (many_ > 1 && `${choice.mode}${n}` === lastMap) n = (n + 1) % many_;          // "Play again" gives you a different map
        lastMap = `${choice.mode}${n}`;
        stopLoop(); quiet(); ui.at = 'match'; ui.screen.hidden = true; ui.screen.innerHTML = ''; ui.over.hidden = true; ui.wall.hidden = true;
        G = R.start({ mode: choice.mode, bot: choice.bot, level: choice.level, map: n, bugLevel: s.bug, paint: paintOf(choice.bot, s) });
        G.first = s.played < 2; was = { song: 'fight', hint: 0, moved: 0 };
        V.level(G);
        meet(); ui.hud.hidden = false; ui.boss.hidden = G.mode !== 'bugs'; ui.top.hidden = G.mode === 'bugs'; [ui.wait, ui.hint, ui.event, ui.hold].forEach(q => { q.hidden = true; }); ui.feed.textContent = ui.big.textContent = '';
        ui.el.focus({ preventScroll: true }); S.tune('fight'); loop();
    };
    const card = (f) => `<div style="--c:${ROBOTS[f.id].color}">${face(f.id, f.paint)}<span><b>${esc(f.name)}</b><small>${ROBOTS[f.id].name}</small></span></div>`;
    const meet = () => {
        const mine = G.robots.filter(f => f.team === G.me.team), them = G.robots.filter(f => f.team !== G.me.team), solo = G.mode === 'solo', first = [G.me, ...mine.filter(f => f !== G.me)];
        const side = (list, cls, b) => `<div class="ba-side ${cls}" style="--b:${b}">${list.map(card).join('')}</div>`;
        ui.meet.innerHTML = solo ? side([G.me, ...them.slice(0, 3)], 'many', '#3b338a') + side(them.slice(3), 'many r', '#3b338a') : G.mode === 'bugs' ? side(first, '', '#1c6fae') : side(first, '', '#1c6fae') + side(them, 'r', '#a92a46');
        ui.meet.querySelectorAll('.ba-side>div').forEach((q, i) => { q.style.animationDelay = `${i * 0.07}s`; });
        faces(ui.meet); ui.meet.hidden = false; ui.meet.className = 'ba-meet';
    };

    // ---------- what you see on top of a match ----------
    const put = (key, el, html) => { if (was[key] !== html) { was[key] = html; el.innerHTML = html; return true; } return false; };
    const clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const show = (text, sub = '', tone = '') => { const html = `<b>${text}</b>${sub ? `<span>${sub}</span>` : ''}`; if (put('big', ui.big, html)) ui.big.className = `ba-big ${tone}`; };
    const hud = (news, dt) => {
        const me = G.me, left = Math.max(0, Math.ceil((R.TIME[G.mode] || 0) - G.t)), before = G.t === 0 && G.intro > 0;
        if (was.early !== before) { was.early = before; ui.hud.classList.toggle('early', before); }
        // the score
        if (G.mode === 'bugs') { const b = G.boss, k = clamp(b.hp / b.max, 0, 1), html = `<b>Giant bug, level ${G.bugLevel}</b><i></i><b>${clock(left)}</b>`; put('top', ui.boss, html); const v = `${Math.round(k * 200) / 2}%`; if (was.bk !== v) { was.bk = v; ui.boss.style.setProperty('--v', v); } ui.boss.classList.toggle('open', b.open > 0); }
        else if (G.mode === 'solo') { const n = G.robots.filter(f => !f.dead).length; put('top', ui.top, `<div class="c">${n} left<small>${me.chips ? `${many(me.chips, 'chip')}` : 'Break crates for chips'}</small></div><div class="n us">${me.kos}</div>`); }
        else {
            const [a, b] = G.score, note = left ? { gems: `First to ${R.BITS}`, ball: `First to ${R.GOALS}`, team: `First to ${R.KOS}` }[G.mode] : 'Next one wins', bump = (i, v) => { const up = was[`s${i}`] !== undefined && was[`s${i}`] < v; was[`s${i}`] = v; return up; }, up = [bump(0, a), bump(1, b)];
            if (put('top', ui.top, `<div class="n us">${a}</div><div class="c"><span class="${left && left <= 15 ? 'hurry' : ''}">${left ? clock(left) : 'Overtime'}</span><small>${note}</small></div><div class="n them">${b}</div>`)) up.forEach((q, i) => { if (q) ui.top.querySelectorAll('.n')[i].classList.add('bump'); });
        }
        // uploading, in Data Grab
        const h = G.hold; if (!!h === ui.hold.hidden) ui.hold.hidden = !h;
        if (h) { const us = h.team === me.team; put('hold', ui.hold, `<span>${us ? 'Uploading' : 'They are uploading'}: ${Math.ceil(h.left)}</span>`); ui.hold.style.setProperty('--v', `${100 - h.left / h.of * 100}%`); ui.hold.style.setProperty('--c', us ? '#1b93d6' : '#d93550'); }
        // system events
        const ev = G.event && EVENTS.find(q => q.id === G.event.id); if (!!ev === ui.event.hidden) ui.event.hidden = !ev;
        if (ev && put('event', ui.event, `${ev.name}<span>${ev.note}</span>`)) ui.event.style.setProperty('--c', ev.color); if (!ev) was.event = '';
        // who knocked out who
        const line = (p) => p ? `<span class="${p === me || p.name === me.name ? 'me' : p.team === me.team ? 'us' : 'them'}">${esc(p.name)}</span>` : '', rows = G.feed.slice(-4);
        if (put('feed', ui.feed, rows.map(q => `<div>${q.by && ROBOTS[q.by.id] ? `<canvas width="60" height="60" data-face="${q.by.id}" data-paint="0" style="--c:${ROBOTS[q.by.id].color}"></canvas>` : ''}${q.by ? line(q.by) : 'The corruption'} knocked out ${line(q.to)}</div>`).join(''))) faces(ui.feed);
        // the big words in the middle
        if (before) { const n = Math.ceil(G.intro); if (n > 3) show(MODES[G.mode].name, MODES[G.mode].goal, 'gold'); else show(String(n), MODES[G.mode].goal, 'gold'); if (G.intro < 0.75 && !ui.meet.hidden) ui.meet.classList.add('gone'); }
        else if (G.banner) show(esc(G.banner.text), esc(G.banner.sub || ''), G.banner.tone); else if (was.big) { was.big = ''; ui.big.innerHTML = ''; }
        if (!before && !ui.meet.hidden) ui.meet.hidden = true;
        // waiting to come back
        const wait = me.dead && !G.over && G.mode !== 'solo' && G.restart <= 0; if (wait === ui.wait.hidden) ui.wait.hidden = !wait;
        if (wait) { const by = [...G.feed].reverse().find(q => q.to && q.to.name === me.name); put('wait', ui.wait, `Back in ${Math.max(1, Math.ceil(me.back))}${by && by.by ? `<small>${esc(by.by.name)} got you${ROBOTS[by.by.id] ? `, playing ${ROBOTS[by.by.id].name}` : ''}</small>` : ''}`); }
        // Blink and Overdrive
        for (const [key, el, k] of [['b', ui.blink, 1 - me.blink / R.BLINK_WAIT], ['u', ui.drive, me.drive]]) { const v = Math.round(clamp(k, 0, 1) * 100); if (was[key] !== v) { was[key] = v; el.style.setProperty('--v', `${v}%`); el.classList.toggle('ready', v >= 100); } }
        // the music speeds up near the end
        const song = G.over ? null : (G.mode !== 'solo' && left <= 30) || (G.mode === 'solo' && G.robots.filter(f => !f.dead).length <= 3) || (G.boss && G.boss.hp < G.boss.max * 0.25) ? 'rush' : 'fight';
        if (song !== was.song) { was.song = song; S.tune(song); if (!song) S.ending(G.result === 1); }
        // help, for your first two matches
        if (G.first && !before) { was.moved += Math.hypot(me.mx, me.my) * dt; if (news.some(e => e.k === 'shot' && e.by === me)) was.shot = 1; if (news.some(e => e.k === 'drive' && e.by === me)) was.drove = 1; }
        const t = input.touch, tip = !G.first || before || G.over || me.dead ? '' : was.moved < 1.2 ? (t ? 'Move with your left thumb' : `${kbd('WASD')} or arrows to move`) : !was.shot ? (t ? 'Tap on the right to shoot' : `${kbd('Space')} to shoot. It aims for you`) : me.drive >= 1 && !was.drove ? (t ? 'Overdrive is ready: tap the bolt' : `Overdrive is ready: press ${kbd('E')}`) : '';
        if (!!tip === ui.hint.hidden) ui.hint.hidden = !tip; if (tip) put('hint', ui.hint, `<span>${tip}</span>`);
    };

    // ---------- the end ----------
    const nth = (n) => ['', '1st', '2nd', '3rd'][n] || `${n}th`;
    const done = () => {
        const me = G.me, solo = G.mode === 'solo', bugs = G.mode === 'bugs', won = G.result === 1, s = load(), from = s.trophies, ready = IDS.filter(id => isOn(id, s)), paints = PAINT_WINS.filter(n => winsWith(me.id, s) >= n).length;
        s.played++; s.kos += me.kos; s.best = Math.max(s.best, me.kos); s.trophies = Math.max(0, from + G.volts); s.top = Math.max(s.top, s.trophies);
        if (won) { s.wins++; s.with[me.id] = (s.with[me.id] || 0) + 1; if (bugs) s.bug = Math.min(20, s.bug + 1); }
        s.choice = { bot: choice.bot, mode: choice.mode, level: choice.level }; save(s);
        const fresh = IDS.filter(id => isOn(id, s) && !ready.includes(id)), paint = PAINT_WINS.filter(n => winsWith(me.id, s) >= n).length > paints, change = s.trophies - from, m = meter(s), m0 = meter(s, from);
        const worth = (f) => f.dealt + f.healed + f.kos * 40 + f.goals * 150 + f.bits * 15, star = [...G.robots].filter(f => !bugs || f.team === me.team).sort((a, b) => worth(b) - worth(a))[0];
        const title = solo ? (won ? 'Last one standing!' : `${nth(G.result)} place`) : bugs ? (won ? 'Bug squashed!' : 'It got away') : ['Draw', 'Victory!', 'Defeat'][G.result], good = won || (solo && G.result <= 3);
        const sub = bugs ? (won ? `Next time it will be level ${s.bug}` : 'Hit it while its shell is open') : solo ? `${many(me.kos, 'knockout')} against ${G.robots.length - 1} robots` : `${G.score[0]} to ${G.score[1]} on ${G.mapName}`;
        const eye = V.info, slow = look() === 'auto' && !!eye && eye.tier === 3 && eye.slow > 0.036;        // 3D is too much for this computer, even at its lowest
        const num = (n, w) => `<div><b>${n}</b>${w}</div>`, mates = solo ? [] : G.robots.filter(f => f.team === me.team && f !== me);
        const draw = !solo && !bugs && G.result === 0; G = null; R.stop(); quiet(); ui.at = 'done'; ui.hud.hidden = true; ui.wall.hidden = false; ui.screen.hidden = false;
        ui.screen.innerHTML = `<div class="ba-done"><div class="head" style="--c:${good ? '#ffd23f' : draw ? '#cfc9ff' : '#ff8d99'}"><h2>${title}</h2><p>${sub}</p></div>
            <div class="ba-card"><div class="ba-gain">${VOLT}<i style="--v:${m0.k}%"></i><span>${s.trophies} <em class="${change < 0 ? 'down' : ''}">${change > 0 ? '+' : ''}${change || ''}</em></span><small>${m.to ? `${many(m.to - s.trophies, 'volt')} until the next robot` : 'Every robot is switched on'}</small></div>
                ${fresh.map(id => `<div class="ba-new" style="--c:${ROBOTS[id].color}">${face(id)}<span><b>${ROBOTS[id].name} is switched on!</b>${ROBOTS[id].role}</span></div>`).join('')}${paint ? `<div class="ba-new" style="--c:${ROBOTS[me.id].color}">${face(me.id, PAINT_WINS.filter(n => winsWith(me.id, s) >= n).length - 1)}<span><b>New paint for ${ROBOTS[me.id].name}!</b>Pick it in the workshop</span></div>` : ''}
                <div class="ba-nums">${num(me.kos, me.kos === 1 ? 'knockout' : 'knockouts')}${num(Math.round(me.dealt), 'damage')}${me.healed >= 1 ? num(Math.round(me.healed), 'repaired') : ''}${me.goals ? num(me.goals, me.goals === 1 ? 'goal' : 'goals') : ''}${bugs ? num(me.squashed || 0, 'bugs squashed') : ''}${solo ? '' : num(me.outs, me.outs === 1 ? 'time out' : 'times out')}</div>
                ${solo ? '' : `<div class="ba-star" style="--c:${ROBOTS[star.id].color}">${face(star.id, star.paint)}<span><b>Best robot: ${esc(star.name)}</b>${star === me ? `Well played, ${ROBOTS[star.id].name}` : `${star.team === me.team ? 'Your team' : 'The other team'}, playing ${ROBOTS[star.id].name}`}</span></div>`}
                ${slow ? '<div class="ba-opt"><span>3D is slow on this computer</span><button type="button" class="ba-btn small" data-look="flat">Use the simple picture</button></div>' : ''}
                <div class="ba-row"><button type="button" class="ba-btn go" data-do="play">Play again</button><button type="button" class="ba-btn" data-do="shop">Workshop</button><button type="button" class="ba-btn" data-do="close">Close</button></div></div></div>`;
        faces(ui.screen);
        V.podium([{ id: me.id, paint: me.paint, mood: good ? 'cheer' : 'sad' }, ...mates.map(f => ({ id: f.id, paint: f.paint, mood: good ? 'cheer' : 'sad' }))], good); aimStage();
        requestAnimationFrame(() => { const i = ui && ui.screen.querySelector('.ba-gain i'); if (i) i.style.setProperty('--v', `${fresh.length ? 100 : m.k}%`); });
        if (fresh.length) setTimeout(() => { const i = ui && ui.at === 'done' && ui.screen.querySelector('.ba-gain i'); if (i) i.style.setProperty('--v', `${m.k}%`); }, 2300);
        if (fresh.length || paint) setTimeout(() => { if (ui && ui.at === 'done') S.ui('unlock'); }, 1500);
        ui.guard = performance.now() + 900;
        ui.screen.querySelector('.go').focus({ preventScroll: true });
    };

    return { open, close, get isOpen() { return !!ui; }, match: () => G, advance, _test: { get ui() { return ui; }, get input() { return input; } } };
})();
