/**
 * ArenaView.js - shows Byte Arena on the screen: the camera, the lights, how
 * robots move, health bars, the workshop where you pick a robot, and the podium.
 *
 *   ArenaView.open(canvas, paper, { quality: 'auto', calm: false });
 *   ArenaView.level(match);          // builds the map for a match
 *   ArenaView.frame(match, dt);      // draws one frame of it
 *   ArenaView.shop(robot, paint);    // or: the workshop
 *   ArenaView.close();
 *
 * "canvas" is the 3D picture. "paper" is a clear 2D canvas on top of it, for
 * names, health bars and numbers.
 */
const ArenaView = (() => {
    'use strict';
    const T = THREE, M = ArenaModels, { THEMES, ROBOTS, TILE } = ArenaData, { US, THEM } = ArenaWorld;
    const FOV = 32, TILT = 0.995, TAU = Math.PI * 2, MINE = '#5df08a', GOLD = '#ffd23f';
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const ease = (k) => k * k * (3 - 2 * k);
    let V = null;

    // ---------- opening and closing ----------
    const open = (canvas, paper, o = {}) => {
        const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        if (!gl.capabilities.isWebGL2) { gl.dispose(); throw new Error('3D needs WebGL 2'); }      // the loader then opens the simple view
        gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.setClearColor('#000000', 0);
        const cam = new T.PerspectiveCamera(FOV, 1, 1, 140);
        V = {
            gl, canvas, paper, ink: paper.getContext('2d'), cam, W: 1, H: 1, dpr: 1, ratio: 1, quality: o.quality || 'auto', calm: !!o.calm, shakes: o.shakes !== false, t: 0,
            slow: 0, time: 0, count: 0, late: 0, log: [], held: false, tier: 0, eye: { right: new T.Vector3(), up: new T.Vector3(), ahead: new T.Vector3(), shake: (n, x, y) => { if (V.shakes && !V.calm) { const d = Math.hypot(x - V.at.x, y - V.at.y); V.trauma = Math.min(1, V.trauma + n * clamp(1.25 - d / 13, 0, 1)); } } },
            at: { x: 0, y: 0, d: 20, tilt: TILT }, trauma: 0, punch: 0, scene: null, world: null, fx: null, actors: new Map(), faces: new Map(), stage: null, lit: null
        };
        if (V.quality === 'low') V.tier = 3;
        resize();
        return V;
    };
    const lights = (scene, theme, size) => {
        const sun = new T.DirectionalLight(theme.sun, 2.5), sky = new T.HemisphereLight(theme.sky, theme.ground, 1.35);
        sun.castShadow = V.tier < 2; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004;
        Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 90 });
        scene.add(sun, sun.target, sky);
        return { sun, sky, aim(x, z) { sun.target.position.set(x, 0, z); sun.position.set(x - 14, 36, z + 17); }, free() { sun.shadow.map && sun.shadow.map.dispose(); sun.dispose(); sky.dispose(); } };
    };
    const dropLevel = () => {
        if (!V) return;
        V.actors.forEach(a => a.rig.free()); V.actors.clear();
        if (V.fx) V.fx.free(); if (V.world) V.world.free(); if (V.lit) V.lit.free();
        V.fx = V.world = V.lit = V.scene = null; ArenaWords.reset();
        V.ink.setTransform(1, 0, 0, 1, 0, 0); V.ink.clearRect(0, 0, V.paper.width, V.paper.height);
    };
    const dropStage = () => { if (!V || !V.stage) return; const s = V.stage; s.cast.forEach(a => a.rig.free()); s.fx.free(); s.lit.free(); s.junk.forEach(q => q.dispose()); V.stage = null; };
    const close = () => {
        if (!V) return;
        dropLevel(); dropStage(); M.clear(); ArenaWorld.clear(); M.steps.dispose();
        V.gl.dispose(); V.gl.forceContextLoss(); V = null;
    };

    // ---------- size and speed ----------
    const resize = () => {
        if (!V) return;
        V.W = Math.max(1, V.canvas.clientWidth); V.H = Math.max(1, V.canvas.clientHeight); V.dpr = Math.min(2, window.devicePixelRatio || 1);
        const best = V.quality === 'high' ? V.dpr : Math.min(V.dpr, V.W * V.H * V.dpr * V.dpr > 4.6e6 ? 1.5 : 2);
        V.ratio = V.quality === 'low' ? Math.min(1, best) : Math.max(0.6, best * [1, 0.8, 0.7, 0.6][V.tier]);
        V.gl.setPixelRatio(V.ratio); V.gl.setSize(V.W, V.H, false);
        V.paper.width = Math.round(V.W * V.dpr); V.paper.height = Math.round(V.H * V.dpr);
        V.cam.aspect = V.W / V.H; V.cam.updateProjectionMatrix();
    };
    // On a slow computer, draw fewer pixels first, then switch the shadows off. It looks at 1.5 seconds at a time
    const lit = () => { if (V.lit) V.lit.sun.castShadow = V.tier < 2; if (V.stage) V.stage.lit.sun.castShadow = V.tier < 2; };
    const pace = (dt) => {
        if (V.quality !== 'auto' || dt <= 0 || dt > 1) return;      // longer than that: the tab was hidden
        V.time += dt; V.count++; if (dt > 0.0235) V.late++;
        if (V.time < 1.5) return;
        const often = V.late > V.count * 0.3;                       // one long pause doesn't count
        V.slow = V.time / V.count; V.time = V.count = V.late = 0;
        if (V.held) { if (V.slow < 0.04) return; V.held = false; V.tier = 3; }
        else if (V.slow < 0.0235 || !often || V.tier === 3) return;
        else {
            V.log.push(V.slow);
            // Still exactly 30 frames a second after two steps down? Then it's the browser saving battery, not a slow computer
            V.held = V.tier === 2 && V.log.every(s => Math.abs(s - 1 / 30) < 0.0012); V.tier = V.held ? 0 : V.tier + 1;
        }
        resize(); lit();
    };
    const setQuality = (q) => { if (!V) return; V.quality = q; V.tier = q === 'low' ? 3 : 0; V.held = false; V.log = []; V.slow = V.time = V.count = V.late = 0; resize(); lit(); };

    // ---------- robots that move ----------
    const actor = (f, scene) => {
        const rig = f.kind === 'sentry' ? M.sentry(f.team === 0 ? US : THEM) : f.kind === 'server' ? M.server(f.team === 0 ? US : THEM) : f.kind === 'bug' || f.kind === 'boss' ? M.bug(f.kind === 'boss') : M.robot(f.id, f.paint || 0);
        scene.add(rig.group);
        return { rig, yaw: Math.atan2(Math.cos(f.face), Math.sin(f.face)), step: rand(0, 6), show: 1, drop: 0, t: rand(0, 9), hand: 1, was: 9, amp: 0, tint: new T.Color('#ffffff') };
    };
    const at = (b, x, y, z) => { const r = b.userData.rest; b.position.set(r.x + x, r.y + y, r.z + z); };
    const turn = (b, x, y, z) => b.rotation.set(x, y, z);
    const WHITE = new T.Color('#ffffff'), COLD = new T.Color('#8fcbff'), RAGE = new T.Color('#ffb0b8');
    // The small extra movements that make each robot different
    const QUIRKS = {
        ping: (a, B, m) => turn(B.ext1, -m.lz * 0.35 + Math.sin(a.t * 3) * 0.06, 0, m.lx * 0.3 + Math.sin(a.t * 2.3) * 0.08),
        firewall: (a, B, m) => { const k = 1 + Math.sin(a.t * 13) * 0.07 + Math.sin(a.t * 21) * 0.05 + m.kick * 0.5; B.ext1.scale.set(1 + (k - 1) * 0.4, k, 1 + (k - 1) * 0.4); turn(B.ext1, -m.lz * 0.4, 0, m.lx * 0.3); },
        stack: (a, B, m) => { at(B.ext1, 0, Math.max(0, Math.sin(a.t * 2.4)) * 0.018 + m.kick * 0.06, 0); at(B.ext2, 0, Math.max(0, Math.sin(a.t * 2.4 - 0.5)) * 0.03 + m.kick * 0.14, 0); turn(B.ext1, 0, Math.sin(a.step) * 0.12 * m.amp, 0); turn(B.ext2, 0, -Math.sin(a.step) * 0.12 * m.amp, 0); },
        kernel: (a, B, m) => turn(B.ext1, 0.12 + m.amp * 0.75 + Math.sin(a.t * 9) * 0.1 * m.amp + Math.sin(a.t * 2) * 0.04, 0, m.lx * 0.35),
        patch: (a, B, m) => at(B.ext1, 0, Math.sin(a.t * 2.6) * 0.012 + Math.abs(Math.cos(a.step)) * 0.03 * m.amp, 0),
        router: (a, B, m) => turn(B.ext1, -m.lz * 0.28 + Math.sin(a.t * 2.7) * 0.05, 0, m.lx * 0.28 + Math.sin(a.t * 1.9) * 0.05),
        proxy: (a, B, m) => at(B.ext1, 0, Math.abs(Math.cos(a.step)) * 0.04 * m.amp, 0),
        glitch: (a, B, m) => { const j = Math.random() < 0.05 ? rand(-0.12, 0.12) : 0; a.j = (a.j || 0) * 0.8 + j; at(B.ext1, a.j + Math.sin(a.t * 3.1) * 0.03, 0, 0); at(B.ext2, -a.j + Math.sin(a.t * 2.7 + 2) * 0.035, 0, 0); },
        volt: (a, B, m) => at(B.ext1, 0, (m.full ? 0.05 + Math.abs(Math.sin(a.t * 9)) * 0.05 : 0) + m.kick * 0.06, 0),
        breeze: (a, B, m, dt) => { a.fan = (a.fan || 0) + dt * (7 + m.amp * 7 + m.kick * 26); turn(B.ext1, 0, 0, a.fan); turn(B.ext2, -0.2 - m.amp * 0.7 + Math.sin(a.t * 8) * 0.12, Math.sin(a.t * 6) * 0.14, 0); },
        popup: (a, B, m) => { at(B.ext1, Math.sin(a.t * 1.7) * 0.03, Math.sin(a.t * 2.3) * 0.05 + m.kick * 0.08, 0); turn(B.ext1, 0, Math.sin(a.t * 1.3) * 0.2, Math.sin(a.t * 1.9) * 0.08); },
        fork: (a, B, m) => turn(B.ext1, -m.lz * 0.3, Math.sin(a.t * 2.1) * 0.2, m.lx * 0.3 + Math.sin(a.t * 2.8) * 0.07)
    };
    const poseRobot = (a, f, dt, mood) => {
        const B = a.rig.bones, mx = f.mx || 0, my = f.my || 0, amp = Math.min(1, Math.hypot(mx, my)), c = Math.cos(f.face), s = Math.sin(f.face);
        a.t += dt; a.amp = amp;
        const m = { lz: mx * c + my * s, lx: mx * s - my * c, amp, kick: Math.max(0, 1 - (f.fired ?? 9) / 0.2), full: f.drive >= 1 }, hit = Math.max(0, 1 - (f.struck ?? 9) / 0.16);
        if ((f.fired ?? 9) < a.was) a.hand *= -1;               // robots with two weapons take turns
        a.was = f.fired ?? 9;
        a.step += amp * dt * (f.def ? f.def.speed : 4.1) * 4.1 * (f.slow > 0 ? 0.6 : 1);
        const w = Math.sin(a.step), dir = m.lz >= -0.2 ? 1 : -1, pair = f.id === 'volt' || f.id === 'glitch', cheer = mood === 'cheer', sad = mood === 'sad';
        const idle = Math.sin(a.t * 2.5), hop = cheer ? Math.max(0, Math.sin(a.t * 7.5)) * 0.32 : 0;
        for (const [leg, q] of [[B.legL, w], [B.legR, -w]]) { turn(leg, -q * 0.95 * amp * dir * Math.min(1, Math.abs(m.lz) + 0.35), 0, q * 0.5 * m.lx); at(leg, 0, Math.max(0, Math.cos(a.step) * (q === w ? 1 : -1)) * 0.07 * amp + hop, 0); }
        at(B.body, 0, Math.abs(Math.cos(a.step)) * 0.075 * amp + idle * 0.012 + hop - (sad ? 0.05 : 0), 0);
        turn(B.body, m.lz * 0.2 - m.kick * 0.13 + (sad ? 0.22 : 0) + (f.dash ? 0.55 : 0), w * 0.1 * amp + (cheer ? Math.sin(a.t * 3.7) * 0.3 : 0), -m.lx * 0.17 + (f.stun > 0 ? Math.sin(a.t * 34) * 0.09 : 0));
        turn(B.head, -m.lz * 0.07 + (sad ? 0.4 : 0) + idle * 0.015 - m.kick * 0.05, Math.sin(a.t * 0.9) * 0.1 * (1 - amp), sad ? Math.sin(a.t * 1.4) * 0.06 : 0);
        at(B.head, 0, idle * 0.008 - hit * 0.03, 0);
        const kR = m.kick * (pair && a.hand > 0 ? 0.15 : 1), kL = pair ? m.kick * (a.hand > 0 ? 1 : 0.15) : m.kick * 0.25, swing = f.dash ? 1 : 0;
        turn(B.armR, w * 0.12 * amp - kR * 0.5 - (cheer ? 2.3 + Math.sin(a.t * 15) * 0.3 : 0) + (sad ? 0.5 : 0) + idle * 0.03, (f.id === 'glitch' ? kR * 1.2 : 0) + swing * 0.9, cheer ? 0.25 : 0); at(B.armR, 0, 0, -kR * 0.1);
        turn(B.armL, (pair ? w * 0.12 : -w * 0.5 * dir) * amp - kL * 0.5 - (cheer ? 2.3 + Math.sin(a.t * 15 + 1.5) * 0.3 : 0) + (sad ? 0.5 : 0) - idle * 0.03, (f.id === 'glitch' ? -kL * 1.2 : 0) - swing * 0.9, cheer ? -0.25 : 0); at(B.armL, 0, 0, pair ? -kL * 0.1 : 0);
        if (QUIRKS[f.id]) QUIRKS[f.id](a, B, m, dt);
        const u = a.rig.mat.userData.u, sq = hit * 0.14 + (a.land || 0) * 0.32;
        a.land = Math.max(0, (a.land || 0) - dt * 5);
        let big = 1 + Math.min(0.24, (f.chips || 0) * 0.035); const want = f.boost === 'giant' ? 1.42 : 1; a.big = (a.big ?? 1) + (want - (a.big ?? 1)) * Math.min(1, dt * 7); big *= a.big;
        a.rig.group.scale.set(big * (1 + sq * 0.7), big * (1 - sq), big * (1 + sq * 0.7) * (f.dash ? 1.25 : 1));
        a.tint.lerp(f.slow > 0 ? COLD : WHITE, Math.min(1, dt * 9)); u.tint.value.copy(a.tint);
        u.flash.value = Math.min(1, (f.flash || 0) / 0.12) * 0.8;
    };
    const poseBug = (a, f, dt) => {
        const B = a.rig.bones, boss = f.kind === 'boss', amp = boss ? (f.state === 'walk' || f.state === 'charge' ? 1 : 0.15) : Math.min(1, Math.hypot(f.mx, f.my)), u = a.rig.mat.userData.u, kick = Math.max(0, 1 - f.fired / 0.3);
        a.t += dt; a.step += dt * (boss ? (f.state === 'charge' ? 26 : 9) : 24) * amp;
        const w = Math.sin(a.step), z = Math.cos(a.step);
        turn(B.legsA, 0, w * 0.24, 0); turn(B.legsB, 0, -w * 0.24, 0); at(B.legsA, 0, Math.max(0, z) * (boss ? 0.16 : 0.05), 0); at(B.legsB, 0, Math.max(0, -z) * (boss ? 0.16 : 0.05), 0);
        let lift = 0, lean = 0;
        if (boss) {
            const open = f.open > 0 ? Math.min(1, f.open * 3) * Math.min(1, (2.4 - f.open) * 6 + 0.2) : 0;
            a.open = (a.open || 0) + (open - (a.open || 0)) * Math.min(1, dt * 12);
            if (f.state === 'stomp') { const k = clamp(1 - f.wait / 0.85, 0, 1); lift = k < 0.75 ? Math.sin(k / 0.75 * Math.PI * 0.62) * 1.5 : (1 - (k - 0.75) * 4) * 1.4; lean = -0.2; }
            if (f.state === 'aim') { lift = -0.16; lean = 0.12; } if (f.state === 'charge') lean = 0.2; if (f.state === 'spit') lean = -0.1 + kick * 0.25;
            turn(B.shellL, -a.open * 0.55, a.open * 0.42, a.open * 0.34 + Math.sin(a.t * 30) * 0.03 * a.open); turn(B.shellR, -a.open * 0.55, -a.open * 0.42, -a.open * 0.34 - Math.sin(a.t * 30) * 0.03 * a.open);
            const bite = f.state === 'spit' ? 0.5 : f.state === 'aim' ? 0.35 + Math.sin(a.t * 24) * 0.2 : Math.sin(a.t * 2.2) * 0.12 + 0.1;
            turn(B.jawL, 0, bite, 0); turn(B.jawR, 0, -bite, 0); turn(B.head, Math.sin(a.t * 1.8) * 0.05 + (f.open > 0 ? 0.25 : 0), Math.sin(a.t * 1.1) * 0.1, 0);
            a.tint.lerp(f.state === 'aim' || f.state === 'stomp' ? RAGE : f.slow > 0 ? COLD : WHITE, Math.min(1, dt * 8));
            a.rig.group.position.x += f.state === 'aim' ? Math.sin(a.t * 60) * 0.03 : 0;
        } else { lift = Math.abs(w) * 0.03 + kick * 0.2; lean = kick * 0.4; turn(B.head, Math.sin(a.t * 7) * 0.08, Math.sin(a.t * 5) * 0.15, 0); a.tint.lerp(f.slow > 0 ? COLD : WHITE, Math.min(1, dt * 8)); }
        at(B.body, 0, lift + Math.sin(a.step * 2) * (boss ? 0.04 : 0.015), 0); turn(B.body, lean, 0, f.stun > 0 ? Math.sin(a.t * 30) * 0.06 : 0);
        u.tint.value.copy(a.tint); u.flash.value = Math.min(1, (f.flash || 0) / 0.12) * (boss ? 0.2 : 0.85);
    };
    const poseSentry = (a, f, dt) => { const k = Math.max(0, 1 - f.fired / 0.2); a.t += dt; turn(a.rig.bones.head, -k * 0.16, 0, 0); at(a.rig.bones.head, 0, Math.sin(a.t * 3) * 0.015, -k * 0.1); a.rig.mat.userData.u.flash.value = Math.min(1, f.flash / 0.12) * 0.85; };

    const poseServer = (a, f, dt) => {
        const hit = Math.max(0, 1 - f.struck / 0.14), low = f.hp / f.max; a.t += dt * (low < 0.35 ? 2.4 : 1); turn(a.rig.bones.top, 0, a.t * 0.9, 0);
        a.rig.group.position.x += Math.sin(a.t * 90) * hit * 0.04; a.rig.mat.userData.u.flash.value = Math.min(1, f.flash / 0.12) * 0.35;
        if (Math.random() < dt * (low < 0.35 ? 16 : low < 0.65 ? 6 : 0)) V.fx.add({ cell: 'puff', x: f.x + rand(-0.6, 0.6), y: f.y + rand(-0.5, 0.5), h: rand(1.4, 2.5), vh: 1.5, size: 0.3, end: 0.95, color: low < 0.35 ? '#3b3450' : '#6b6480', alpha: 0.7, life: 0.9 });
        if (low < 0.35 && Math.random() < dt * 5) V.fx.sparks(f.x + rand(-0.6, 0.6), f.y + 0.7, rand(0.6, 2), 4, '#ffd23f', { speed: 5 });
    };

    // ---------- a match ----------
    const level = (G) => {
        dropLevel(); dropStage();
        const scene = V.scene = new T.Scene(), theme = THEMES[G.theme], low = V.tier >= 3;
        V.world = ArenaWorld.build(scene, G, { low, maxTexture: Math.min(4096, V.gl.capabilities.maxTextureSize) });
        V.lit = lights(scene, theme, Math.hypot(G.w, G.h) / 2 + 1); V.lit.aim(G.w / 2, G.h / 2);
        V.fx = ArenaEffects.create(scene, V.eye, { theme, me: G.me, low, calm: V.calm, sees: (f) => seen(G, f), storm: G.mode === 'storm', all: () => G.robots.filter(f => !f.dead) });
        V.t = 0; V.trauma = 0; V.punch = 0; Object.assign(V.at, { x: G.w / 2, y: G.h / 2 });
        G.robots.forEach((f, i) => { const a = actor(f, scene); a.drop = 0.5 + i * 0.16; V.actors.set(f, a); });
        G.units.forEach(u => V.actors.set(u, actor(u, scene)));              // the giant bug, or the servers
        aimShape(G.me);
        camera(G, 0);
        V.gl.compile(scene, V.cam);
    };
    // When you're out and watching somebody, you see what they see
    const seen = (G, f) => { const me = G.eye || G.me; return f.dead ? false : f.team === me.team || G.over || (me.dead && G.mode !== 'solo') ? true : ArenaRules.canSpot(me, f); };
    // How far away the camera sits, so the same amount of map fits on any screen
    const reach = () => { const a = V.W / V.H, wide = a > 2 ? 21.5 : a > 1.2 ? 20 : a > 0.8 ? 15.5 : 11.6; return { wide, d: wide / a / (2 * Math.tan(FOV * Math.PI / 360)), rows: wide / a / Math.sin(TILT) }; };
    const camera = (G, dt) => {
        const me = G.eye || G.me, r = reach(), A = V.at, hw = r.wide / 2, hr = r.rows / 2, edge = 2.4;
        let x = me.x + Math.cos(me.face) * 0.5 + (me.mx || 0) * 0.5, y = me.y + Math.sin(me.face) * 0.5 + (me.my || 0) * 0.4;
        x = G.w + edge * 2 > r.wide ? clamp(x, hw - edge, G.w - hw + edge) : G.w / 2; y = G.h + edge * 2 > r.rows ? clamp(y, hr - edge - 1, G.h - hr + edge) : G.h / 2;
        const k = Math.min(1, dt * (me.dead ? 2.5 : 7)); A.x += (x - A.x) * k; A.y += (y - A.y) * k;
        let d = r.d, tilt = TILT, cx = A.x, cy = A.y;
        if (G.t === 0 && G.intro > 0) {         // fly in from above during 3, 2, 1
            const q = V.calm ? 1 : ease(clamp((3.4 - G.intro) / 2.3, 0, 1)); A.x = x; A.y = y;
            cx = G.w / 2 + (x - G.w / 2) * q; cy = G.h / 2 + (y - G.h / 2) * q; d = r.d * (1.75 - 0.75 * q); tilt = 1.32 + (TILT - 1.32) * q;
        } else if (G.over) d *= 1 - 0.16 * ease(clamp(1 - G.endIn / 2.4, 0, 1));
        V.punch = Math.max(0, V.punch - dt * 3.2); d *= 1 - V.punch * 0.05;
        V.trauma = Math.max(0, V.trauma - dt * 1.7);
        const s = V.trauma * V.trauma * 0.5, t = V.t, sx = Math.sin(t * 61) * s, sy = Math.sin(t * 73 + 2) * s;
        const c = V.cam; c.position.set(cx + sx, Math.sin(tilt) * d, cy + Math.cos(tilt) * d + sy); c.lookAt(cx + sx, 0, cy + sy); c.rotation.z += Math.sin(t * 47) * s * 0.03; c.updateMatrixWorld();
        const e = c.matrixWorld.elements; V.eye.right.set(e[0], e[1], e[2]); V.eye.up.set(e[4], e[5], e[6]); V.eye.ahead.set(-e[8], -e[9], -e[10]);
        if (V.scene.fog) { V.scene.fog.near = d + 9; V.scene.fog.far = d + 30; }
        V.unit = V.H / (2 * d * Math.tan(FOV * Math.PI / 360));       // pixels in one tile, for the health bars
    };

    // Where your attack will go, drawn on the ground
    let fan = null;
    const WIDE = { firewall: 0.36, patch: 0.34, breeze: 0.36, volt: 0.4 };
    const aimShape = (f) => { if (fan) { fan.geometry.dispose(); fan.material.dispose(); fan = null; } if (WIDE[f.id]) { const w = WIDE[f.id]; fan = new T.Mesh(new T.RingGeometry(0.55, f.def.range, 24, 1, -w, w * 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide })); fan.rotation.order = 'YXZ'; fan.renderOrder = 4; V.scene.add(fan); } };
    const aim = (G) => {
        const f = G.me, low = V.fx.low, on = !f.dead && !G.over && G.intro <= 0, a = on ? ArenaRules.aimNow() : null;
        if (fan) fan.visible = false;
        if (!on) return;
        const ball = G.ball && G.ball.carrier === f, strong = a.manual ? 1 : ball ? 0.8 : a.q ? 0.5 : 0.22, x = f.x, y = f.y, c = Math.cos(a.a), s = Math.sin(a.a);
        if (ball || !(f.def.lobs || WIDE[f.id])) {
            const L = ball ? 7 : f.def.range, wide = ball ? 0.5 : { popup: 0.62, glitch: 0.9, kernel: 0.34 }[f.id] || 0.42;
            low.flat('strip', x + c * (L / 2 + 0.55), y + s * (L / 2 + 0.55), 0.028, L, a.a, '#ffffff', 0.2 * strong, 0, wide); low.flat('arrow', x + c * (L + 0.55), y + s * (L + 0.55), 0.03, 0.7, a.a, '#ffffff', 0.55 * strong);
        } else if (f.def.lobs) { const d = clamp(a.d, 1, f.def.range), n = 7; low.flat('ring', x + c * d, y + s * d, 0.03, 3.1, 0, '#ffffff', 0.55 * strong); low.flat('disc', x + c * d, y + s * d, 0.028, 3, 0, '#ffffff', 0.16 * strong); for (let i = 1; i < n; i++) low.flat('disc', x + c * d * i / n, y + s * d * i / n, 0.028, 0.16, 0, '#ffffff', 0.6 * strong); }
        else if (fan) { fan.visible = true; fan.position.set(x, 0.03, y); fan.rotation.set(-Math.PI / 2, -a.a, 0, 'YXZ'); fan.material.opacity = 0.24 * strong; }
        if (a.q && !a.manual && !ball) { const q = a.q, big = (q.r || 0.38) / 0.38; low.flat('target', q.x, q.y, 0.05, 1.55 * big + Math.sin(V.t * 6) * 0.08, V.t * 1.8, '#ffffff', 0.95); }
    };

    const people = (G, dt) => {
        const heads = [], { low, high } = V.fx, me = G.me;
        for (const f of G.robots.concat(G.units)) {
            if (f.kind === 'mal') { if (Math.hypot(f.x - me.x, f.y - me.y) < 9) heads.push({ x: f.x, y: f.y, r: 0.7, down: 0.35 }); continue; }           // ArenaEffects draws malware
            let a = V.actors.get(f);
            if (!a) { a = actor(f, V.scene); a.land = 1; V.actors.set(f, a); }
            a.live = V.t;
            const vis = seen(G, f), g = a.rig.group, robot = f.kind === 'robot' || f.kind === 'clone';
            a.show = clamp(a.show + (vis ? dt * 9 : -dt * 7), 0, 1); if (f.dead) a.show = 0; if (f.hide > 0) a.show = Math.min(a.show, f.team === me.team ? 0.5 : 1);          // Sleep mode: your own team still sees a shadow
            const hidden = a.show <= 0.01; g.visible = !hidden;
            a.yaw += wrap(Math.atan2(Math.cos(f.face), Math.sin(f.face)) - a.yaw) * Math.min(1, dt * 17);
            g.position.set(f.x, 0, f.y); g.rotation.y = a.yaw;
            if (a.drop > 0) {               // falling in at the start, or when it comes back
                const was = a.drop; a.drop -= dt; const k = clamp(a.drop / 0.32, 0, 1); g.position.y = k * k * 9 + (a.drop > 0.32 ? 60 : 0);
                if (was > 0.32 && a.drop <= 0.32 && a.drop > 0) V.fx.news([{ k: 'spawn', x: f.x, y: f.y, q: f }]);
                if (a.drop <= 0) { a.land = 1; a.drop = 0; V.fx.puffs(f.x, f.y, 5, '#ffffff', { size: 0.45, h: 0.1, speed: 3 }); }
            }
            if (hidden) continue;
            if (robot) poseRobot(a, f, dt, G.over && G.mode !== 'solo' && G.result !== 0 ? ((G.result === 1) === (f.team === me.team) ? 'cheer' : 'sad') : G.over && f === me && G.result === 1 ? 'cheer' : '');
            else if (f.kind === 'sentry') poseSentry(a, f, dt); else if (f.kind === 'server') poseServer(a, f, dt); else poseBug(a, f, dt);
            a.rig.mat.userData.u.fade.value = a.rig.line.userData.u.fade.value = a.show > 0.99 ? 0 : 1 - a.show;
            if (vis && f.kind !== 'boss') heads.push({ x: f.x, y: f.y, r: f === me ? 1.35 : 0.95, down: f === me ? 0.62 : 0.4 }); else if (f.kind === 'boss') heads.push({ x: f.x, y: f.y, r: 2.2, down: 0.8 });
            // the ring round its feet
            const mine = f === me, color = mine ? MINE : f.team === me.team ? US : THEM, r = f.r / 0.38, al = a.show;
            if (a.drop <= 0) { low.flat('disc', f.x, f.y, 0.03, 1.12 * r, 0, V.lit.sun.castShadow ? color : '#120c30', V.lit.sun.castShadow ? 0.26 * al : 0.4 * al); low.flat('ring', f.x, f.y, 0.036, 1.3 * r, 0, color, 0.95 * al); if (mine) low.flat('arrow', f.x + Math.cos(f.face) * 0.83, f.y + Math.sin(f.face) * 0.83, 0.036, 0.34, f.face, color, 0.95); }
            if (f.drive >= 1 && f.team === me.team) { low.flat('dashes', f.x, f.y, 0.04, 1.75 + Math.sin(V.t * 7) * 0.06, V.t * 1.6, GOLD, 0.95); low.flat('glow', f.x, f.y, 0.032, 2.4, 0, GOLD, 0.35, 0.5); }
            if (f.shield > 0) high.face('bubble', f.x, f.y, 0.78, 2.15 + Math.sin(V.t * 11) * 0.05, 0, f.id === 'firewall' && f.shield < 2.7 ? '#ffb46a' : '#9fe0ff', Math.min(1, f.shield * 3) * 0.85, 0.35);
            if (robot && f.trail && !hidden && a.amp > 0.5 && a.drop <= 0 && V.fx.TRAIL[f.trail]) { a.trail = (a.trail || 0) + dt; if (a.trail > 0.045) { a.trail = 0; V.fx.TRAIL[f.trail](f); } }
            if (f.fire) {       // flames behind it and at its sides, so you still see who it is
                a.burn = (a.burn || 0) + dt; while (a.burn > 0.016) { a.burn -= 0.016; const q = rand(-1, 1), k = a.big || 1; V.fx.add({ cell: 'puff', x: f.x + q * 0.52 * k, y: f.y - (0.42 - Math.abs(q) * 0.34) * k, h: rand(0.2, 1.1) * k, vh: rand(2, 4.2), vx: -f.mx * 1.2, vy: -f.my * 1.2, size: rand(0.36, 0.62) * k, end: 0.04, color: ['#ff5a2b', '#ff8a2e', '#ffc23d', '#ffe58a'][Math.floor(rand(0, 4))], life: rand(0.35, 0.6), hold: 1, glow: 0.35 }); }
                if (Math.random() < dt * 9) V.fx.rise(f.x, f.y, 1, 'spark', '#ffd84a', { size: 0.24, wide: 0.7 });
                low.flat('glow', f.x, f.y, 0.033, 3.3 + Math.sin(V.t * 14) * 0.25, 0, '#ff7a1e', 0.95, 0.6); low.flat('ring', f.x, f.y, 0.041, 1.62 * r + Math.sin(V.t * 11) * 0.06, 0, '#ff8a2e', 0.95 * al);
            }
            if (f.boost === 'clock') { low.flat('dashes', f.x, f.y, 0.043, 1.9, V.t * 8, '#ffc93d', 0.95); if (Math.random() < dt * 16) V.fx.rise(f.x, f.y, 1, 'spark', '#ffe680', { size: 0.3, wide: 0.6 }); } if (f.boost === 'giant') low.flat('ring', f.x, f.y, 0.042, 2.6 + Math.sin(V.t * 9) * 0.1, 0, '#ff6b57', 0.9);
            if (f.fast > 0) { if (Math.random() < dt * 34) V.fx.add({ cell: 'strip', x: f.x - f.mx * 0.4 + rand(-0.25, 0.25), y: f.y - f.my * 0.4, h: rand(0.2, 1.1), flat: false, vx: -f.mx * 3, vy: -f.my * 3, size: rand(0.5, 1), tall: 0.06, end: 0.1, color: '#fff2a8', life: 0.22, glow: 0.6 }); low.flat('glow', f.x, f.y, 0.034, 2.1, 0, '#fff2a8', 0.5, 0.6); }
            if (f.ice > 0) { low.flat('dashes', f.x, f.y, 0.042, 1.6, -V.t * 2.4, '#d9f4ff', 0.95); if (Math.random() < dt * 14) V.fx.rise(f.x, f.y, 1, 'spark', '#d9f4ff', { size: 0.26, wide: 0.6 }); }
            if (a.cold > 0) { a.cold -= dt; high.face('bubble', f.x, f.y, 0.78, 2.1 * r, 0, '#9fe6ff', Math.min(1, a.cold * 4), 0.15); a.tint.lerp(COLD, 0.6); }
            if (f.stun > 0 && !(a.cold > 0)) for (let i = 0; i < 3; i++) { const q = V.t * 6 + i * 2.09; high.face('spark', f.x + Math.cos(q) * 0.5 * r, f.y + Math.sin(q) * 0.3 * r, 1.65 * (f.kind === 'boss' ? 1.4 : 1), 0.36, q, '#fff27a'); }
            if (f.slow > 0 && Math.random() < dt * 9) V.fx.rise(f.x, f.y, 1, 'spark', '#d9f4ff', { size: 0.2, wide: 0.5 });
            if (robot && a.amp > 0.7 && a.drop <= 0 && Math.random() < dt * 9) V.fx.add({ cell: 'puff', x: f.x - f.mx * 0.3, y: f.y - f.my * 0.3, h: 0.1, vh: 0.3, size: rand(0.16, 0.28), end: 0.02, color: '#ffffff', alpha: 0.75, life: 0.35, hold: 1 });
            if (f.kind === 'robot' && f.hp < f.max * 0.3 && Math.random() < dt * 7) V.fx.add({ cell: 'puff', x: f.x + rand(-0.15, 0.15), y: f.y, h: 1.2, vh: 1.3, size: 0.14, end: 0.42, color: '#4d4763', alpha: 0.65, life: 0.6 });
        }
        V.actors.forEach((a, f) => { if (a.live !== V.t) { a.rig.group.removeFromParent(); a.rig.free(); V.actors.delete(f); } });
        return heads.sort((p, q) => Math.hypot(p.x - me.x, p.y - me.y) - Math.hypot(q.x - me.x, q.y - me.y));
    };
    const frame = (G, dt, news, extra, real = dt) => {
        if (!V || !V.scene) return;
        pace(real); V.t += dt;
        news.forEach(e => {
            const a = e.q && V.actors.get(e.q);
            if (e.k === 'spawn' && a) { a.drop = 0.32; a.show = 1; } if (e.k === 'kickoff') V.actors.forEach((q, f) => { if (f.kind === 'robot') { q.drop = 0.32; q.show = 1; } }); if (e.k === 'hop' && V.actors.get(e.by)) V.actors.get(e.by).drop = 0.26; if (e.k === 'freeze' && a) a.cold = 1;
            if (e.k === 'drive' && e.by === G.me) V.punch = 1; if (e.k === 'bossWarn' && e.what === 'stomp') V.fx.ring(e.x, e.y, 1.6, '#c69bff');
        });
        camera(G, dt); V.fx.begin();
        const heads = people(G, dt);
        V.fx.news(news); aim(G); V.fx.match(G, dt); V.fx.step(dt); V.fx.end();
        V.world.update(V.t, heads);
        V.gl.render(V.scene, V.cam);
        words(G, dt, extra);
    };

    // Names, health bars and numbers go on the clear canvas on top
    const P = new T.Vector3();
    const spot = (x, y, h) => { P.set(x, h, y).project(V.cam); return [(P.x + 1) / 2 * V.W, (1 - P.y) / 2 * V.H]; };
    const shown = (f) => { const a = V.actors.get(f); return !!a && a.show >= 0.5 && a.drop <= 0; };
    const words = (G, dt, extra) => ArenaWords.draw(V.ink, G, dt, { W: V.W, H: V.H, dpr: V.dpr, unit: V.unit, t: V.t, spot, shown }, extra);

    // ---------- the workshop and the podium ----------
    // A turntable with one robot on it, or your team after a match. The background is see-through
    const stage = () => {
        if (V.stage) return V.stage;
        dropLevel();
        const scene = new T.Scene(), lit = lights(scene, { ...THEMES.mint, ground: '#6b6fa8' }, 6), junk = [], keep = (q) => { junk.push(q); return q; };
        lit.aim(0, 0); lit.sun.position.set(-3.5, 9, 6.5);
        const m = new M.Shape(), gear = new M.Shape(), mat = keep(M.toon()), line = keep(M.outline(0.028)), glow = keep(M.toon({ rim: 0 }));
        m.cyl('#343c6b', 1.62, 0.24, 0, -0.12, 0, { b: 0.05, seg: 48 }); m.cyl('#4a5490', 1.4, 0.05, 0, 0.005, 0, { b: 0.02, seg: 44 });
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; m.box('#c6d0e2', 0.09, 0.03, 0.24, Math.sin(a) * 1.2, 0.035, Math.cos(a) * 1.2, { ry: a, r: 0, s: 0 }); }
        gear.cyl('#232a52', 1.95, 0.3, 0, -0.42, 0, { b: 0.05, seg: 40 }); for (let i = 0; i < 20; i++) { const a = i * TAU / 20; gear.box('#2d3566', 0.34, 0.26, 0.34, Math.sin(a) * 2.03, -0.42, Math.cos(a) * 2.03, { ry: a, r: 0.05, s: 1 }); }
        const top = keep(m.geometry()), low = keep(gear.geometry()), rimS = new M.Shape(); rimS.tor('#ffffff', 1.63, 0.05, 0, -0.06, 0, { rx: Math.PI / 2, seg: 60, glow: 1 });
        const disc = new T.Group(), cog = new T.Group(), rim = new T.Mesh(keep(rimS.geometry()), glow);
        for (const [g, to] of [[top, disc], [low, cog]]) { const a = new T.Mesh(g, mat); a.castShadow = a.receiveShadow = true; to.add(a, new T.Mesh(g, line)); }
        disc.add(rim); scene.add(disc, cog);
        const fx = ArenaEffects.create(scene, V.eye, { theme: THEMES.mint, me: { x: 0, y: 0, team: 0 }, sees: () => true, calm: V.calm });
        return (V.stage = { scene, lit, junk, disc, cog, rim, glow, fx, cast: [], spin: 0, drag: 0, t: 0, focus: { x: 0.5, y: 0.5, size: 1 } });
    };
    const put = (id, paint, x, z, scale, mood) => { const f = { kind: 'robot', id, paint, face: Math.PI / 2, mx: 0, my: 0, fired: 9, struck: 9, def: ROBOTS[id], drive: 0 }, a = actor(f, V.stage.scene); Object.assign(a, { f, x, z, scale, mood, drop: 0.3 }); return a; };
    const shop = (id, paint = 0) => { const s = stage(), was = s.cast[0]; if (was && s.kind === 'shop' && was.f.id === id && was.f.paint === paint) return; s.cast.forEach(a => { a.rig.group.removeFromParent(); a.rig.free(); }); s.kind = 'shop'; s.cast = [put(id, paint, 0, 0, 1.25, '')]; s.glow.userData.u.tint.value.set(ROBOTS[id].color); s.spin = 0; };
    // list: [{ id, paint, mood }], with you first
    const podium = (list, won) => { const s = stage(); s.cast.forEach(a => { a.rig.group.removeFromParent(); a.rig.free(); }); s.kind = 'podium'; s.won = won; s.cast = list.map((r, i) => put(r.id, r.paint || 0, [0, -1.02, 1.02][i], [0.28, -0.5, -0.5][i], i ? 0.95 : 1.15, r.mood)); s.glow.userData.u.tint.value.set(won ? GOLD : '#7d86b8'); s.spin = 0; };
    const poke = () => {            // it fires, then cheers
        const s = V && V.stage, a = s && s.cast[0];
        if (!a || a.drop > 0) return;
        a.f.fired = 0; a.after = 0.35;
        s.poked = [{ k: 'shot', x: a.x, y: a.z, a: Math.PI / 2 - s.spin, by: a.f }];
    };
    const drag = (dx) => { if (V && V.stage) { V.stage.drag += dx * 0.012; V.stage.held = 1.2; } };
    // x, y: where on the screen (0 to 1) the middle of the robot should be. size: how much of the height it fills
    const focus = (x, y, size) => { if (V && V.stage) Object.assign(V.stage.focus, { x, y, size }); };
    const stageFrame = (dt) => {
        const s = V && V.stage;
        if (!s) return;
        s.t += dt; V.t = s.t; s.held = Math.max(0, (s.held || 0) - dt);
        if (s.kind === 'shop') { if (!s.held && !V.calm) s.drag += (Math.round(s.drag / TAU) * TAU - s.drag) * Math.min(1, dt * 1.4); s.spin = s.drag + (V.calm ? 0.25 : 0.32 * Math.sin(s.t * 0.55)); } else s.spin = 0;
        s.disc.rotation.y = s.spin; s.cog.rotation.y = -s.t * 0.22 * (V.calm ? 0 : 1);
        const F = s.focus, d = (s.kind === 'shop' ? 2.75 : 3.1) / (F.size * 2 * Math.tan(FOV * Math.PI / 360)), c = V.cam, h = s.kind === 'shop' ? 0.86 : 0.78, tilt = 0.24;
        c.position.set(0, h + Math.sin(tilt) * d, Math.cos(tilt) * d); c.lookAt(0, h, 0); c.setViewOffset(V.W, V.H, (0.5 - F.x) * V.W, (0.5 - F.y) * V.H, V.W, V.H); c.updateMatrixWorld();
        const e = c.matrixWorld.elements; V.eye.right.set(e[0], e[1], e[2]); V.eye.up.set(e[4], e[5], e[6]); V.eye.ahead.set(-e[8], -e[9], -e[10]);
        s.fx.begin();
        if (s.poked) { s.fx.news(s.poked); s.poked = null; }
        const size = s.kind === 'shop' ? 0.78 : 1; s.disc.scale.set(size, 1, size); s.cog.scale.set(size, 1, size);
        for (const a of s.cast) {
            a.f.fired += dt; a.cheer = Math.max(0, (a.cheer || 0) - dt); if (a.after > 0 && (a.after -= dt) <= 0) a.cheer = 1;
            poseRobot(a, a.f, dt, a.cheer > 0 ? 'cheer' : a.mood);
            const g = a.rig.group; g.scale.multiplyScalar(a.scale); g.rotation.y = s.kind === 'shop' ? s.spin : -a.x * 0.25;
            if (a.drop > 0) { a.drop -= dt; if (a.drop <= 0) { a.land = 1; s.fx.puffs(a.x, a.z, 7, '#ffffff', { size: 0.4, h: 0.1, speed: 3 }); s.fx.ring(a.x, a.z, 1.2, ROBOTS[a.f.id].color); } }
            const k = clamp(a.drop / 0.3, 0, 1); g.position.set(a.x, 0.03 + k * k * 5, a.z);
        }
        if (s.kind === 'podium' && s.won && !V.calm && Math.random() < dt * 34) s.fx.add({ cube: true, x: rand(-4, 4), y: rand(-1.6, 1), h: 4.4, vx: rand(-0.6, 0.6), vy: rand(-0.3, 0.3), vh: -0.4, g: 1.5, drag: 0.4, size: rand(0.09, 0.15), end: 0.1, sx: 1.6, sz: 0.25, spin: rand(-6, 6), turn: rand(0, 6), tilt: rand(0, 6), color: ['#ffd23f', '#3fc8ff', '#ff5f93', '#5df08a', '#ffffff'][Math.floor(rand(0, 5))], life: 3.4 });
        s.fx.step(dt); s.fx.end();
        V.gl.render(s.scene, c);
        c.clearViewOffset();
    };
    // A small picture of a robot, for its card. It has its own little scene, so it works during a match too
    const portrait = (id, paint = 0, size = 168) => {
        const key = `${id}/${paint}`;
        if (!V || V.faces.has(key)) return V && V.faces.get(key);
        if (!V.studio) { const scene = new T.Scene(), sun = new T.DirectionalLight('#fff0d2', 2.6), sky = new T.HemisphereLight('#e8fbff', '#6b6fa8', 1.5), c = new T.PerspectiveCamera(24, 1, 0.5, 30); sun.position.set(-3, 6, 5); scene.add(sun, sky); c.position.set(0, 1.7, 4.4); c.lookAt(0, 0.82, 0); V.studio = { scene, c }; }
        const { scene, c } = V.studio, [out, g] = ArenaWorld.paper(size, size), f = { id, paint, face: Math.PI / 2, mx: 0, my: 0, fired: 9, struck: 9, def: ROBOTS[id], drive: 0 }, a = actor(f, scene), px = Math.min(size * 1.5, V.canvas.width, V.canvas.height), r = V.gl.getPixelRatio();
        a.t = 0.4; poseRobot(a, f, 0.01, ''); a.rig.group.rotation.y = 0.42;
        V.gl.setViewport(0, 0, px / r, px / r); V.gl.setScissor(0, 0, px / r, px / r); V.gl.setScissorTest(true); V.gl.clear(); V.gl.render(scene, c);
        g.drawImage(V.canvas, 0, V.canvas.height - px, px, px, 0, 0, size, size);
        V.gl.setScissorTest(false); V.gl.setViewport(0, 0, V.W, V.H); a.rig.group.removeFromParent(); a.rig.free();
        V.faces.set(key, out);
        return out;
    };
    // The two main colours of each paint, for its button
    const paints = (id) => M.ROBOTS[id].paints.map(p => [p.main, p.pop]);

    return { open, close, resize, level, frame, shop, podium, poke, drag, focus, stageFrame, portrait, paints, setQuality, set shakes(on) { if (V) V.shakes = on; }, set calm(on) { if (V) V.calm = on; }, get info() { return V && { ...V.gl.info.render, ...V.gl.info.memory, tier: V.tier, ratio: V.ratio, slow: V.slow }; } };
})();
