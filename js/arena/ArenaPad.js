/**
 * ArenaPad.js - playing Byte Arena without a keyboard: joysticks on the screen for
 * phones and tablets, and game controllers.
 *
 * Joysticks: the left one moves. The right one aims: drag and let go to shoot, tap
 * to let it aim for you, slide back to the middle to change your mind. Overdrive is
 * a small joystick of its own: tap it, or drag it to choose where it goes. The gadget
 * goes where you walk, and the smiling button opens the little faces. The ring
 * round the right stick shows how many shots you have.
 *
 * Controllers: left stick moves, right stick aims, R2 (or A) shoots, R1 or Y is
 * Overdrive, L1 or B is the gadget, the arrows show a face and Start pauses.
 *
 *   ArenaPad.open(el, { playing, act, pause, sound });
 *   ArenaPad.feed(G, keys);     // each frame: fills in G.input
 *   ArenaPad.show(G);           // each frame: the shots and Overdrive on the sticks
 *   ArenaPad.feel(G, news);     // vibrates
 */
const ArenaPad = (() => {
    'use strict';
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), DEAD = 0.25, SIZES = { s: 0.84, m: 1, l: 1.2 };
    const SVG = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`, ink = 'stroke="#171b38" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    const ARROWS = SVG(`<path fill="currentColor" d="M24 5l6 8H18zM24 43l-6-8h12zM5 24l8-6v12zM43 24l-8 6V18z"/>`);
    const CROSS = SVG(`<g fill="none" ${ink}><circle cx="24" cy="24" r="9"/><path d="M24 8v8M24 32v8M8 24h8M32 24h8"/></g>`);
    // Three arcs round the right stick, one for each shot
    const RING = `<svg class="ammo" viewBox="0 0 100 100" aria-hidden="true">${[0, 1, 2].map(i => `<circle class="back" cx="50" cy="50" r="46" pathLength="300" stroke-dasharray="84 216" stroke-dashoffset="${-(i * 100 + 8)}"/><circle class="shot" cx="50" cy="50" r="46" pathLength="300" stroke-dasharray="84 216" stroke-dashoffset="${-(i * 100 + 8)}"/>`).join('')}</svg>`;
    const HTML = `<div class="ba-stick move"><i></i><b>${ARROWS}</b></div><div class="ba-stick aim">${RING}<b>${CROSS}</b></div>`;
    const CSS = `
.ba-stick{display:none;position:absolute;width:calc(var(--s)*2);height:calc(var(--s)*2);border-radius:50%;background:rgba(23,27,56,.42);border:3px solid rgba(255,255,255,.5);transition:opacity .15s;opacity:.86}
.ba.touch .ba-stick{display:block}
.ba-stick.held{opacity:1;border-color:#fff;background:rgba(23,27,56,.55)}
.ba-stick i{position:absolute;inset:15%;border-radius:50%;border:2px dashed rgba(255,255,255,.28)}
.ba-stick b{position:absolute;left:50%;top:50%;width:calc(var(--s)*.98);height:calc(var(--s)*.98);margin:calc(var(--s)*-.49) 0 0 calc(var(--s)*-.49);border-radius:50%;border:4px solid var(--ink);background:#fff;color:#7b83b5;display:grid;place-items:center;box-shadow:inset 0 calc(var(--s)*-.12) 0 rgba(23,27,56,.16),0 4px 0 rgba(23,27,56,.55);transform:translate(var(--x,0px),var(--y,0px));will-change:transform}
.ba-stick b svg{width:58%;height:58%}
.ba-stick.aim b{background:#ffb52e}.ba-stick.aim.off b{background:#c9c3d8}.ba-stick.aim.no b{background:#fff}
.ba-stick .ammo{position:absolute;inset:-9px;width:calc(100% + 18px);height:calc(100% + 18px);transform:rotate(-90deg)}
.ba-stick .ammo circle{fill:none;stroke-width:6;stroke-linecap:round}.ba-stick .back{stroke:rgba(23,27,56,.6)}.ba-stick .shot{stroke:#ffb52e;opacity:var(--o,1)}
.ba.touch .ba-acts{inset:0;display:block;pointer-events:none}.ba-hud.out .ba-stick,.ba-hud.out .ba-acts{visibility:hidden}
.ba.touch .ba-acts .ba-act{position:absolute;pointer-events:auto;width:calc(var(--r)*2);height:calc(var(--r)*2)}
.ba.touch .ba-act svg{width:46%;height:46%;transform:translate(-50%,-50%) translate(var(--x,0px),var(--y,0px))}
.ba.touch .ba-act.held{transform:scale(1.12)}.ba.touch .ba-act span{bottom:-19px;font-size:13px;white-space:nowrap}
.ba-turn{position:absolute;left:50%;bottom:36%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:12px 18px;border:3px solid var(--ink);border-radius:16px;background:#fff;color:var(--ink);font-size:16px;line-height:1.2;width:min(310px,82vw);pointer-events:none}
.ba-turn svg{width:40px;height:40px}`;

    let el = null, box = null, api = null, on = false, set = {}, s = {}, shot = null, burst = null, pads = {}, seen = {}, used = 0, lock = null;
    const q = (c) => box && box.querySelector(c);

    // ---------- where the sticks and buttons go: big enough for thumbs on any screen ----------
    const layout = () => {
        if (!el) return;
        const W = el.clientWidth, H = el.clientHeight, m = Math.min(W, H), R = clamp(m * 0.145, 50, 88) * SIZES[set.size || 'm'], edge = clamp(m * 0.055, 14, 56), side = set.lefty ? ['right', 'left'] : ['left', 'right'];
        s.R = R; el.style.setProperty('--s', `${R}px`);
        const at = (e, way, x, y, r) => { if (!e) return; const other = way === 'left' ? 'right' : 'left'; e.style[other] = 'auto'; e.style.top = 'auto'; e.style[way] = `calc(${x - r}px + var(--safe-${way[0]}))`; e.style.bottom = `calc(${y - r}px + var(--safe-b))`; };
        const cx = edge + R, cy = edge + R + (H > W ? 14 : 0);
        at(q('.move'), side[0], cx, cy, R); at(q('.aim'), side[1], cx, cy, R);
        // Overdrive and the gadget sit round the right thumb, not in the middle of the arena
        let far = cx + R;
        for (const [name, angle, size, least] of [['drive', 104, 0.7, 36], ['gadget', 176, 0.64, 33]]) {
            const b = q(`.${name}`), r = Math.max(least, R * size), d = R + r + 17, a = angle * Math.PI / 180;
            if (!b) continue;
            far = Math.max(far, cx - Math.cos(a) * d + r);
            if (on) { b.style.setProperty('--r', `${r}px`); at(b, side[1], cx - Math.cos(a) * d, cy + Math.sin(a) * d, r); } else ['left', 'right', 'top', 'bottom'].forEach(k => { b.style[k] = ''; });
        }
        // what is free between the thumbs: on a phone held sideways, help is shown there
        [cx + R, far].forEach((v, i) => el.style.setProperty(`--free-${side[i][0]}`, `${Math.round(v + 10)}px`));
    };
    const touch = (v) => { if (on === v || !el) return; on = v; el.classList.toggle('touch', v); if (!v) let_go(); layout(); };

    // ---------- thumbs ----------
    const middle = (e) => { const r = e.getBoundingClientRect(), o = el.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; };
    const spot = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const knob = (e, t) => { if (!e) return; const far = t ? (t.show || t.reach) : 0; e.style.setProperty('--x', `${t ? Math.cos(t.a) * t.l * far : 0}px`); e.style.setProperty('--y', `${t ? Math.sin(t.a) * t.l * far : 0}px`); e.classList.toggle('held', !!t); };
    const take = (name, e, node, reach) => {
        const [x, y] = spot(e), [hx, hy] = middle(node), stay = set.stick === 'stay' || name === 'drive', t = s[name] = { id: e.pointerId, hx, hy, x: stay ? hx : x, y: stay ? hy : y, a: 0, l: 0, max: 0, reach: reach || s.R, stay, from: performance.now() };
        if (!stay) node.style.transform = `translate(${x - hx}px,${y - hy}px)`;
        if (stay && name !== 'drive') lead(t, x, y);
        knob(node, t); return t;
    };
    const lead = (t, x, y) => {
        const dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy);
        t.a = Math.atan2(dy, dx); t.l = Math.min(1, d / t.reach); t.max = Math.max(t.max, t.l);
        if (!t.stay && d > t.reach * 1.15) { const k = (d - t.reach * 1.15) / d; t.x += dx * k; t.y += dy * k; }        // the stick follows a thumb that slides away
    };
    const down = (e) => {
        if (!api.playing()) return;
        e.preventDefault();
        if (e.pointerType === 'mouse') { touch(false); return; }             // a mouse or touchpad doesn't shoot: Space does
        touch(true); used = performance.now();
        try { e.target.setPointerCapture(e.pointerId); } catch (err) { /* not needed */ }
        const left = spot(e)[0] < el.clientWidth / 2, name = left === !set.lefty ? 'move' : 'aim';
        if (!s[name]) take(name, e, q(`.${name}`));
    };
    const drag = (e) => {
        for (const name of ['move', 'aim', 'drive']) {
            const t = s[name]; if (!t || t.id !== e.pointerId) continue;
            const node = q(name === 'drive' ? '.drive' : `.${name}`); lead(t, ...spot(e)); if (!t.stay) node.style.transform = `translate(${t.x - t.hx}px,${t.y - t.hy}px)`; knob(node, t);
            if (name === 'aim') node.classList.toggle('no', t.max > DEAD && t.l < DEAD);
        }
    };
    const drop = (name) => { const node = q(`.${name}`); s[name] = null; if (node) { if (name !== 'drive') node.style.transform = ''; node.classList.remove('no'); knob(node, null); } };
    const up = (e) => {
        for (const name of ['move', 'aim', 'drive']) {
            const t = s[name]; if (!t || t.id !== e.pointerId) continue;
            drop(name);
            if (!api.playing() || e.type !== 'pointerup' || name === 'move') continue;
            // Let go to fire. A quick tap aims for you, and sliding back to the middle cancels
            if (name === 'aim') { if (t.l > DEAD) { if (!set.hold) shot = { a: t.a, l: t.l }; } else if (t.max < DEAD) shot = { tap: true }; }
            else if (t.l > DEAD) burst = { a: t.a, l: t.l }; else if (t.max < DEAD) burst = { tap: true };
        }
    };
    const press = (e) => {
        const b = e.currentTarget; e.preventDefault(); e.stopPropagation();
        if (!api.playing()) return;
        if (e.pointerType === 'mouse' || b.dataset.act !== 'drive') { if (e.pointerType !== 'mouse') touch(true); api.act(b.dataset.act); return; }
        touch(true); if (s.drive) return;
        try { b.setPointerCapture(e.pointerId); } catch (err) { /* not needed */ }
        take('drive', e, b, s.R * 0.9).show = b.clientWidth * 0.24;
    };
    const let_go = () => { ['move', 'aim', 'drive'].forEach(drop); shot = burst = null; };

    // ---------- game controllers ----------
    const controller = () => { try { return [...navigator.getGamepads()].find(p => p && p.connected && p.buttons.length > 5) || null; } catch (e) { return null; } };
    const hit = (p, i) => { const v = !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4)), was = pads[i]; pads[i] = v; return v && !was; };
    // Before a match, the stick or the arrows walk through the buttons and A presses one
    const menu = () => {
        const p = controller(); if (!p || !el) return;
        const x = Math.abs(p.axes[0] || 0) > 0.6 ? Math.sign(p.axes[0]) : hit(p, 15) ? 1 : hit(p, 14) ? -1 : 0, y = Math.abs(p.axes[1] || 0) > 0.6 ? Math.sign(p.axes[1]) : hit(p, 13) ? 1 : hit(p, 12) ? -1 : 0, go = x || y, now = performance.now();
        if (go && now - (seen.menu || 0) > 210) { seen.menu = now; api.walk(x, y); } if (!go) seen.menu = 0;
        if (hit(p, 0)) api.enter(); if (hit(p, 1)) api.back();
    };

    // ---------- each frame ----------
    const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
    const feed = (G, keys) => {
        const i = G.input; let x = 0, y = 0, aim = null, fire = !!keys.Space;
        for (const k in MOVE) if (keys[k]) { x += MOVE[k][0]; y += MOVE[k][1]; }
        if (s.move && s.move.l > 0.14) { x = Math.cos(s.move.a) * s.move.l; y = Math.sin(s.move.a) * s.move.l; }
        if (s.aim && s.aim.l > DEAD) { aim = { a: s.aim.a, l: s.aim.l }; if (set.hold) fire = true; }
        if (s.drive && s.drive.l > DEAD) aim = { a: s.drive.a, l: s.drive.l };
        const p = controller();
        if (p) {
            const [lx = 0, ly = 0, rx = 0, ry = 0] = p.axes, l = Math.hypot(lx, ly), r = Math.hypot(rx, ry);
            if (l > 0.22) { x = lx; y = ly; } if (r > 0.35) aim = { a: Math.atan2(ry, rx), l: Math.min(1, r) };
            if (l > 0.22 || r > 0.35 || p.buttons.some(b => b.pressed)) touch(false);
            if ((p.buttons[7] && p.buttons[7].value > 0.4) || (p.buttons[0] && p.buttons[0].pressed)) fire = true;
            if (hit(p, 5) || hit(p, 3)) i.drive = true; if (hit(p, 4) || hit(p, 1)) i.gadget = true; if (G.me.offer) [14, 12, 15].forEach((b, n) => { if (hit(p, b)) api.take(n); }); else [12, 13, 14, 15].forEach((b, n) => { if (hit(p, b)) i.emote = n + 1; }); if (hit(p, 9)) api.pause();
        }
        i.x = clamp(x, -1, 1); i.y = clamp(y, -1, 1); i.fire = fire; i.aim = aim;
        // A shot keeps its aim until it has been fired
        if (shot) { i.tap = 0.2; i.keep = shot.tap ? null : shot; i.kept = true; shot = null; }
        if (i.kept) { if (i.tap > 0) i.aim = i.keep || i.aim; else { i.kept = false; i.keep = null; } }
        if (burst) { i.drive = true; if (!burst.tap) i.aim = burst; burst = null; }
    };
    const show = (G) => {
        if (!on) return;
        const f = G.me, ammo = f.dead ? 0 : f.ammo + Math.min(0.99, f.load || 0), key = `${Math.round(ammo * 8)}`, live = !f.dead && !G.over && G.intro <= 0;
        if (seen.ammo !== key) { seen.ammo = key; box.querySelectorAll('.shot').forEach((c, n) => { const k = clamp(ammo - n, 0, 1); c.style.strokeDasharray = `${84 * k} 300`; c.style.setProperty('--o', k >= 1 ? 1 : k > 0.02 ? 0.55 : 0); }); q('.aim').classList.toggle('off', ammo < 1); }
        if (seen.live !== live) { seen.live = live; if (!live) let_go(); }
    };
    const quiet = () => { let_go(); pads = {}; seen = {}; };

    // ---------- what you feel, and the whole screen ----------
    const buzz = (p) => { try { if (set.buzz !== false && on && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(p); } catch (e) { /* not on this device */ } };
    const feel = (G, news) => { for (const e of news) { if (e.k === 'hit' && e.q === G.me) buzz(18); else if (e.k === 'ko' && e.q === G.me) buzz([45, 40, 90]); else if (e.k === 'ko' && e.by === G.me) buzz([14, 30, 14, 30, 30]); else if (e.k === 'drive' && e.by === G.me) buzz(35); else if (e.k === 'gadget' && e.by === G.me) buzz(16); } };
    const phone = () => Math.min(screen.width, screen.height) < 600;
    // Called when you press Play: browsers only allow it then. iPhones don't have it, but the installed game fills the screen anyway
    const big = async () => {
        if (!on || set.full === false) return;
        try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (phone() && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) { /* not on this device */ }
    };
    const small = () => { try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* nothing to undo */ } try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* closed already */ } };
    const awake = async (v) => { try { if (v && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!v && lock) { lock.release(); lock = null; } } catch (e) { lock = null; } };

    const open = (root, o) => {
        el = root; api = o; box = root.querySelector('.ba-hud'); on = false; s = {}; set = { ...o.set }; quiet();
        const view = root.querySelector('.ba-view'); view.addEventListener('pointerdown', down); view.addEventListener('pointermove', drag); view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
        root.querySelectorAll('.ba-act').forEach(b => { b.addEventListener('pointerdown', press); b.addEventListener('pointermove', drag); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); });
        let coarse = false; try { coarse = matchMedia('(pointer: coarse)').matches; } catch (e) { /* keep mouse */ }
        touch(coarse); layout();
    };
    const close = () => { let_go(); awake(false); small(); el = box = api = null; on = false; };
    const change = (o) => { set = { ...set, ...o }; let_go(); layout(); };

    return { HTML, CSS, open, close, layout, touch, feed, show, feel, quiet, menu, big, small, awake, change, phone, get on() { return on; }, get controller() { return !!controller(); }, get used() { return used; }, get tall() { return !!el && el.clientHeight > el.clientWidth; }, _test: { get s() { return s; } } };
})();
