/**
 * ArenaSound.js - every sound and tune in Byte Arena, made on the spot by the
 * browser. There are no sound files, and the tunes were written for this game.
 *
 *   ArenaSound.wake();                 // browsers only allow sound after a key press or tap
 *   ArenaSound.set({ sound, music });  // true or false
 *   ArenaSound.play(match, news);      // the sounds for what just happened
 *   ArenaSound.tune('fight');          // 'shop', 'fight', 'rush' (faster) or null
 *   ArenaSound.ui('tap');              // buttons: tap, pick, no, unlock, start
 *   ArenaSound.close();
 */
const ArenaSound = (() => {
    'use strict';
    let ctx = null, out = null, fx = null, band = null, hiss = null, want = { sound: true, music: true }, live = 0, song = null, step = 0, due = 0, timer = 0;
    const LOUD = { fx: 1.7, band: 0.32 };       // so the music never covers up the shots
    const last = {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);

    const build = (c) => {
        ctx = c; out = c.createGain(); fx = c.createGain(); band = c.createGain();
        const squash = c.createDynamicsCompressor(); squash.threshold.value = -9; squash.knee.value = 6; squash.ratio.value = 12; squash.attack.value = 0.002; squash.release.value = 0.12;
        out.gain.value = 0.75; fx.gain.value = want.sound ? LOUD.fx : 0; band.gain.value = want.music ? LOUD.band : 0;
        fx.connect(out); band.connect(out); out.connect(squash); squash.connect(c.destination);
        hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    };
    const wake = () => {
        try {
            if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; build(new A()); }
            if (ctx.state === 'suspended') ctx.resume().catch(() => { /* needs a tap first */ });
        } catch (e) { ctx = null; }
    };
    const set = (o) => { want = { ...want, ...o }; if (ctx) { fx.gain.setTargetAtTime(want.sound ? LOUD.fx : 0, ctx.currentTime, 0.02); band.gain.setTargetAtTime(want.music ? LOUD.band : 0, ctx.currentTime, 0.05); } };
    const close = () => { clearInterval(timer); timer = 0; song = null; if (ctx) { const c = ctx; ctx = null; try { c.close(); } catch (e) { /* already closed */ } } };

    // ---------- the two things every sound is made from: a note and a hiss ----------
    // to: slides to this pitch. a: fade-in time. lp: cuts off anything above this. at: seconds from now
    const place = (g, pan, bus) => { let q = g; if (pan && ctx.createStereoPanner) { q = ctx.createStereoPanner(); q.pan.value = pan; g.connect(q); } q.connect(bus); };
    const shape = (v, d, a, t) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0004, t + Math.max(d, a + 0.02)); return g; };
    const count = (n) => { live++; n.onended = () => { live--; }; };
    const tone = (f, { to, d = 0.12, v = 0.2, type = 'square', at = 0, a = 0.004, pan = 0, lp, cents = 0, wob, bus = fx } = {}) => {
        const t = ctx.currentTime + Math.max(0, at), o = ctx.createOscillator(), g = shape(v, d, a, t);
        o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(18, to), t + d); if (cents) o.detune.value = cents;
        if (wob) { const w = ctx.createOscillator(), k = ctx.createGain(); w.frequency.value = wob[0]; k.gain.value = wob[1]; w.connect(k); k.connect(o.frequency); w.start(t); w.stop(t + d + 0.03); }
        if (lp) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(lp, t); o.connect(q); q.connect(g); } else o.connect(g);
        place(g, pan, bus); count(o); o.start(t); o.stop(t + d + 0.03);
    };
    const wash = (f, { to, d = 0.15, v = 0.2, type = 'bandpass', q = 0.8, at = 0, a = 0.003, pan = 0, bus = fx } = {}) => {
        const t = ctx.currentTime + Math.max(0, at), n = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = shape(v, d, a, t);
        n.buffer = hiss; n.loop = true; k.type = type; k.Q.value = q; k.frequency.setValueAtTime(f, t); if (to) k.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d);
        n.connect(k); k.connect(g); place(g, pan, bus); count(n); n.start(t, Math.random() * 0.9); n.stop(t + d + 0.03);
    };
    const chime = (notes, { gap = 0.07, d = 0.22, v = 0.12, type = 'triangle', pan = 0, at = 0 } = {}) => notes.forEach((n, i) => { tone(hz(n), { d, v, type, pan, at: at + i * gap }); tone(hz(n) * 2, { d: d * 0.6, v: v * 0.35, type: 'sine', pan, at: at + i * gap }); });
    const thump = (f, v, d, pan, at = 0) => { tone(f, { to: f * 0.3, d, v, type: 'sine', pan, at }); wash(f * 7, { to: f, d: d * 0.8, v: v * 0.75, type: 'lowpass', pan, at }); };

    // ---------- what each robot sounds like when it fires ----------
    const FIRE = {
        ping: (v, p) => { tone(rand(960, 1040), { to: 420, d: 0.08, v: v * 0.16, pan: p }); wash(3200, { d: 0.03, v: v * 0.14, pan: p }); },
        firewall: (v, p) => { wash(1500, { to: 160, d: 0.26, v: v * 0.42, type: 'lowpass', pan: p }); tone(170, { to: 52, d: 0.2, v: v * 0.26, type: 'sawtooth', lp: 700, pan: p }); },
        stack: (v, p) => { tone(210, { to: 520, d: 0.14, v: v * 0.22, type: 'sine', pan: p }); wash(700, { to: 1500, d: 0.12, v: v * 0.1, pan: p }); },
        kernel: (v, p) => { tone(2300, { to: 170, d: 0.22, v: v * 0.15, type: 'sawtooth', lp: 5200, pan: p }); wash(4200, { to: 900, d: 0.13, v: v * 0.22, pan: p }); tone(120, { to: 45, d: 0.14, v: v * 0.25, type: 'sine', pan: p }); },
        patch: (v, p) => { tone(520, { to: 980, d: 0.12, v: v * 0.16, type: 'sine', pan: p }); tone(780, { to: 1470, d: 0.1, v: v * 0.07, type: 'triangle', at: 0.03, pan: p }); wash(2400, { d: 0.12, v: v * 0.07, pan: p }); },
        router: (v, p) => { tone(620, { to: 1100, d: 0.07, v: v * 0.17, type: 'triangle', pan: p }); tone(1240, { to: 1700, d: 0.05, v: v * 0.06, at: 0.02, pan: p }); },
        proxy: (v, p) => { tone(330, { to: 250, d: 0.17, v: v * 0.18, type: 'sawtooth', lp: 1500, wob: [34, 60], pan: p }); wash(900, { d: 0.06, v: v * 0.12, pan: p }); },
        glitch: (v, p) => { wash(5200, { to: 1400, d: 0.13, v: v * 0.26, q: 1.4, pan: p }); tone(1500, { to: 210, d: 0.09, v: v * 0.09, pan: p }); },
        volt: (v, p) => { for (let i = 0; i < 4; i++) wash(rand(2500, 6500), { d: 0.035, v: v * 0.24, q: 2, at: i * 0.028, pan: p }); tone(110, { d: 0.15, v: v * 0.17, type: 'sawtooth', wob: [58, 70], lp: 2600, pan: p }); },
        breeze: (v, p) => { wash(650, { to: 1700, d: 0.34, v: v * 0.24, a: 0.05, q: 1.6, pan: p }); wash(4200, { d: 0.2, v: v * 0.05, a: 0.04, pan: p }); },
        popup: (v, p) => { tone(660, { d: 0.1, v: v * 0.15, type: 'triangle', pan: p }); tone(990, { d: 0.16, v: v * 0.13, type: 'triangle', at: 0.055, pan: p }); wash(1800, { d: 0.03, v: v * 0.15, pan: p }); },
        fork: (v, p) => { tone(500, { to: 760, d: 0.08, v: v * 0.14, pan: p, lp: 3200 }); tone(1000, { to: 1500, d: 0.06, v: v * 0.05, at: 0.03, pan: p }); }
    };

    // ---------- what everything else sounds like. v: how loud (0 to 1), p: left or right, me: is it about you ----------
    const bang = (v, p) => { wash(1700, { to: 70, d: 0.5, v: v * 0.6, type: 'lowpass', pan: p }); tone(125, { to: 32, d: 0.42, v: v * 0.45, type: 'sine', pan: p }); wash(3600, { d: 0.05, v: v * 0.22, pan: p }); };
    const FX = {
        count: () => { tone(440, { d: 0.16, v: 0.2, type: 'triangle' }); tone(880, { d: 0.08, v: 0.06 }); },
        go: () => { chime([74, 81], { gap: 0.001, d: 0.5, v: 0.18 }); wash(1500, { to: 6000, d: 0.3, v: 0.08 }); },
        shot: (v, p, me, e) => (FIRE[e.by.id] || FIRE.ping)(v * (me ? 1 : 0.6), p), puff: (v, p, me, e) => (FIRE[e.by.id] || FIRE.ping)(v * (me ? 0.75 : 0.45), p),
        sentryShot: (v, p) => tone(740, { to: 380, d: 0.06, v: v * 0.08, pan: p }), split: (v, p) => tone(900, { to: 1400, d: 0.06, v: v * 0.1, type: 'triangle', pan: p }),
        hit: (v, p, me, e) => {
            const you = e.q && e.q === match.me, big = clamp((e.dmg || 10) / 34, 0.4, 1.3) * (e.q && e.q.kind === 'server' ? 0.6 : 1);
            if (you) { tone(190, { to: 75, d: 0.13, v: 0.3 * big, type: 'sawtooth', lp: 1100 }); wash(900, { d: 0.07, v: 0.22 * big }); }
            else { wash(2100, { d: 0.045, v: v * 0.2 * big, pan: p }); tone(me ? 640 : 330, { to: 200, d: 0.07, v: v * (me ? 0.17 : 0.09) * big, type: 'triangle', pan: p }); }
        },
        blocked: (v, p) => { tone(1900, { d: 0.12, v: v * 0.09, type: 'triangle', pan: p }); tone(2850, { d: 0.09, v: v * 0.06, type: 'sine', pan: p }); },
        thud: (v, p) => wash(700, { to: 250, d: 0.06, v: v * 0.12, pan: p }), spark: (v, p) => wash(3800, { d: 0.03, v: v * 0.07, pan: p }), ricochet: (v, p) => tone(rand(1150, 1500), { to: 2300, d: 0.07, v: v * 0.1, type: 'triangle', pan: p }),
        ko: (v, p, me, e) => {
            const you = e.q === match.me;
            bang(v * 0.75, p); tone(620, { to: 90, d: 0.4, v: v * 0.12, type: 'square', lp: 2200, pan: p });
            if (me) { chime([81, 85, 88, 93], { gap: 0.055, d: 0.3, v: 0.15 }); wash(5200, { d: 0.25, v: 0.05 }); }
            if (you) [57, 53, 50, 45].forEach((n, i) => tone(hz(n), { d: 0.24, v: 0.18, type: 'sawtooth', lp: 1300, at: 0.05 + i * 0.13 }));
        },
        gone: (v, p) => { tone(500, { to: 110, d: 0.18, v: v * 0.12, pan: p }); wash(1500, { to: 300, d: 0.16, v: v * 0.16, pan: p }); },
        spawn: (v, p) => { tone(230, { to: 920, d: 0.24, v: v * 0.13, type: 'triangle', pan: p }); thump(150, v * 0.2, 0.16, p, 0.3); }, heal: (v, p) => tone(rand(840, 920), { to: 1330, d: 0.13, v: v * 0.055, type: 'sine', pan: p }),
        stun: (v, p) => tone(150, { d: 0.3, v: v * 0.14, type: 'sawtooth', wob: [30, 60], lp: 1600, pan: p }),
        drive: (v, p, me) => { const k = me ? 1 : v * 0.6; [57, 64, 69, 76].forEach((n, i) => tone(hz(n), { to: hz(n + 12), d: 0.42, v: 0.09 * k, type: 'sawtooth', lp: 3400, at: i * 0.012, pan: p })); wash(500, { to: 5200, d: 0.38, v: 0.16 * k, pan: p }); thump(105, 0.34 * k, 0.4, p); },
        blink: (v, p, me) => { const k = v * (me ? 1 : 0.5); tone(280, { to: 1700, d: 0.14, v: k * 0.15, type: 'sine', pan: p }); wash(900, { to: 6500, d: 0.16, v: k * 0.16, q: 2, pan: p }); tone(1700, { to: 700, d: 0.1, v: k * 0.07, at: 0.12, pan: p }); },
        ambush: (v, p) => { wash(6000, { to: 1200, d: 0.2, v: v * 0.3, q: 1.2, pan: p }); tone(1900, { to: 160, d: 0.2, v: v * 0.12, pan: p }); },
        beam: (v, p) => { tone(95, { to: 60, d: 0.7, v: v * 0.3, type: 'sawtooth', lp: 1500, wob: [48, 26], pan: p }); tone(1500, { to: 380, d: 0.6, v: v * 0.12, type: 'sawtooth', lp: 4800, pan: p }); wash(2600, { to: 700, d: 0.55, v: v * 0.24, pan: p }); },
        zap: (v, p) => { for (let i = 0; i < 5; i++) wash(rand(2200, 7000), { d: 0.04, v: v * 0.22, q: 3, at: i * 0.03, pan: p }); }, emp: (v, p) => { FX.zap(v * 1.4, p); tone(1300, { to: 55, d: 0.55, v: v * 0.22, type: 'sawtooth', lp: 3000, pan: p }); thump(90, v * 0.45, 0.5, p); },
        gale: (v, p) => { wash(420, { to: 2100, d: 0.75, v: v * 0.42, a: 0.1, q: 1.3, pan: p }); wash(1500, { to: 500, d: 0.8, v: v * 0.2, a: 0.16, q: 2.4, at: 0.1, pan: p }); }, wave: (v, p) => { thump(82, v * 0.55, 0.5, p); wash(500, { to: 1800, d: 0.3, v: v * 0.24, pan: p }); },
        station: (v, p) => chime([72, 76, 79], { v: v * 0.13, pan: p }), built: (v, p) => { [0, 0.07, 0.14].forEach((t, i) => { wash(2400 + i * 500, { d: 0.03, v: v * 0.22, at: t, pan: p }); tone(340 + i * 120, { d: 0.05, v: v * 0.09, at: t, pan: p }); }); chime([79, 84], { v: v * 0.1, at: 0.22, pan: p }); },
        clone: (v, p) => { tone(420, { to: 840, d: 0.2, v: v * 0.11, pan: p, lp: 2600 }); tone(423, { to: 1260, d: 0.24, v: v * 0.09, pan: p, lp: 2600, at: 0.06 }); }, pop: (v, p) => { tone(620, { to: 1200, d: 0.07, v: v * 0.12, type: 'triangle', pan: p }); }, popHit: (v, p) => tone(1100, { to: 700, d: 0.05, v: v * 0.09, type: 'triangle', pan: p }), popGone: (v, p) => { tone(900, { to: 220, d: 0.12, v: v * 0.12, pan: p }); wash(2600, { d: 0.07, v: v * 0.12, pan: p }); },
        bite: (v, p) => { wash(3000, { d: 0.03, v: v * 0.2, pan: p }); tone(260, { to: 130, d: 0.06, v: v * 0.12, pan: p }); }, hatch: (v, p) => { tone(300, { to: 700, d: 0.12, v: v * 0.12, type: 'triangle', wob: [40, 90], pan: p }); wash(900, { d: 0.09, v: v * 0.16, pan: p }); },
        bossWarn: (v, p) => { tone(74, { to: 58, d: 0.62, v: 0.32, type: 'sawtooth', lp: 620, wob: [23, 14], pan: p }); tone(148, { to: 112, d: 0.5, v: 0.1, type: 'square', lp: 900, wob: [23, 20], pan: p }); },
        stomp: (v, p) => { thump(70, 0.7, 0.65, p); wash(420, { to: 60, d: 0.6, v: 0.45, type: 'lowpass', pan: p }); }, charge: (v, p) => { tone(60, { to: 190, d: 0.8, v: 0.26, type: 'sawtooth', lp: 1000, wob: [18, 16], pan: p }); }, crash: (v, p) => { bang(1, p); [523, 1180, 1730, 2470].forEach((f, i) => tone(f, { d: 0.35 - i * 0.05, v: 0.06, type: 'triangle', pan: p })); }, spit: (v, p) => { tone(240, { to: 90, d: 0.15, v: v * 0.24, type: 'sine', pan: p }); wash(1100, { to: 400, d: 0.13, v: v * 0.2, pan: p }); },
        boom: (v, p) => bang(v * 0.75, p), wall: (v, p) => { bang(v * 0.5, p); wash(1200, { to: 300, d: 0.4, v: v * 0.2, at: 0.06, pan: p }); }, crate: (v, p) => { tone(270, { to: 170, d: 0.07, v: v * 0.2, type: 'triangle', pan: p }); wash(1300, { d: 0.04, v: v * 0.14, pan: p }); }, crateGone: (v, p) => { thump(150, v * 0.36, 0.25, p); wash(1900, { to: 500, d: 0.2, v: v * 0.2, pan: p }); },
        gotChip: (v, p, me) => chime(me ? [76, 81, 88] : [76, 81], { gap: 0.05, d: 0.16, v: v * (me ? 0.14 : 0.06), pan: p }), bitOut: (v, p) => tone(540, { to: 880, d: 0.1, v: v * 0.09, type: 'triangle', pan: p }), gotBit: (v, p, me) => chime([me ? 83 : 78, me ? 90 : 83], { gap: 0.045, d: 0.15, v: v * (me ? 0.15 : 0.07), pan: p }),
        upload: (v, p, me, e) => (e.team === match.me.team ? chime([69, 74, 78, 81], { gap: 0.08, v: 0.13 }) : chime([69, 68, 64], { gap: 0.12, v: 0.13, type: 'square' })), uploadLost: (v, p, me, e) => (e.team === match.me.team ? chime([69, 65, 60], { gap: 0.09, v: 0.13 }) : chime([72, 79], { gap: 0.07, v: 0.11 })), tick: (v, p, me, e) => tone(e.left <= 5 ? 1046 : 784, { d: 0.06, v: e.left <= 5 ? 0.14 : 0.06, type: 'triangle' }),
        kick: (v, p) => { thump(180, v * 0.5, 0.14, p); wash(1500, { d: 0.05, v: v * 0.2, pan: p }); }, bounce: (v, p) => tone(320, { to: 210, d: 0.06, v: v * 0.14, type: 'triangle', pan: p }), gotBall: (v, p, me) => tone(me ? 620 : 440, { to: me ? 930 : 520, d: 0.08, v: v * 0.12, type: 'triangle', pan: p }),
        goal: (v, p, me, e) => { const us = e.team === match.me.team; wash(900, { to: 1700, d: 1.5, v: us ? 0.22 : 0.1, a: 0.2, q: 0.5 }); (us ? [62, 66, 69, 74] : [57, 60, 63]).forEach((n, i) => tone(hz(n), { d: 0.9, v: 0.1, type: 'sawtooth', lp: 2400, a: 0.02, at: i * 0.03 })); thump(75, 0.5, 0.5, 0); }, kickoff: () => { tone(2050, { d: 0.28, v: 0.07, type: 'sine', wob: [38, 130] }); },
        zone: () => { [0, 0.24].forEach(t => tone(330, { to: 262, d: 0.2, v: 0.12, type: 'sawtooth', lp: 1400, at: t })); }, 
        // Outbreak. Squashing in a row climbs up a scale, and so do the bits you collect
        squash: (v, p, me, e) => { const run = match.storm ? match.storm.combo : 0, n = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84][Math.min(9, Math.floor(run / 3))]; tone(hz(n), { to: hz(n) * 0.6, d: 0.1, v: v * 0.13, type: 'triangle', pan: p }); wash(1500, { to: 500, d: 0.09, v: v * 0.2, pan: p }); }, gotShard: (v, p, me, e) => { const n = 76 + Math.round((e.n || 0) / 100 * 14); tone(hz(n), { d: 0.07, v: 0.06, type: 'triangle' }); tone(hz(n + 12), { d: 0.05, v: 0.02, type: 'sine' }); },
        levelUp: () => { chime([69, 73, 76, 81, 85], { gap: 0.055, d: 0.35, v: 0.14 }); wash(900, { to: 7000, d: 0.5, v: 0.1 }); }, chose: (v, p, me) => { if (me) { chime([81, 88, 93], { gap: 0.05, d: 0.25, v: 0.13 }); thump(120, 0.3, 0.2, 0); } }, kit: (v, p) => chime([72, 76, 79, 84], { gap: 0.05, d: 0.25, v: 0.12, pan: p }),
        wave1: (v, p, me, e) => { [0, 0.16].forEach((at, i) => tone(e.big ? 196 : 262, { to: e.big ? 147 : 392, d: 0.24, v: 0.13, type: 'sawtooth', lp: 1600, at: at + i * 0.02 })); thump(70, 0.4, 0.4, 0); }, waveDone: () => chime([74, 78, 81, 86], { gap: 0.07, d: 0.26, v: 0.13 }), combo: () => chime([81, 85, 88, 93, 97], { gap: 0.045, d: 0.2, v: 0.13 }),
        trap: (v, p) => { tone(620, { to: 180, d: 0.25, v: v * 0.2, type: 'square', lp: 1800, pan: p }); wash(1800, { d: 0.08, v: v * 0.25, pan: p }); }, fuse: (v, p) => [0, 0.11, 0.21, 0.3, 0.37, 0.43].forEach(at => tone(1500, { d: 0.04, v: v * 0.12, at, pan: p })), lock: (v, p) => { [0, 0.08].forEach((at, i) => { tone(320 - i * 90, { d: 0.09, v: 0.18, type: 'square', lp: 1500, at }); wash(3200, { d: 0.03, v: 0.2, at }); }); },
        // power cells and being on fire
        cellSoon: () => { [0, 0.12, 0.24].forEach((at, i) => tone(hz(72 + i * 4), { d: 0.12, v: 0.07, type: 'triangle', at })); }, cell: (v, p) => { tone(180, { to: 1400, d: 0.35, v: v * 0.2, type: 'sawtooth', lp: 3200, pan: p }); wash(600, { to: 5200, d: 0.35, v: v * 0.2, pan: p }); }, gotCell: (v, p, me) => { chime(me ? [69, 76, 81, 88, 93] : [69, 76], { gap: 0.05, d: 0.28, v: me ? 0.16 : v * 0.09, pan: p }); if (me) thump(90, 0.45, 0.4, 0); },
        onFire: (v, p, me, e) => { const k = e.q && e.q === match.me ? 1 : 0.45; wash(400, { to: 2600, d: 0.6, v: 0.32 * k, a: 0.05 }); [57, 64, 69, 73].forEach((n, i) => tone(hz(n), { d: 0.5, v: 0.08 * k, type: 'sawtooth', lp: 2600, at: i * 0.05 })); }, bounty: (v, p, me) => { if (me) chime([76, 83, 88], { gap: 0.06, d: 0.3, v: 0.15 }); },
        // gadgets. "gadget" plays for every one, the others are what it does
        gadget: (v, p, me, e) => { const k = v * (me ? 1 : 0.5); (GADGET[e.by.id] || (() => tone(700, { to: 1200, d: 0.1, v: k * 0.12, type: 'triangle', pan: p })))(k, p); },
        hop: (v, p) => { tone(260, { to: 620, d: 0.2, v: v * 0.2, type: 'sine', pan: p }); wash(900, { to: 2400, d: 0.2, v: v * 0.12, pan: p }); thump(140, v * 0.25, 0.14, p, 0.24); }, mend: (v, p) => chime([76, 81, 85, 88], { gap: 0.045, d: 0.24, v: v * 0.12, pan: p }),
        lag: (v, p) => { [0, 0.09, 0.2, 0.34].forEach((at, i) => { wash(3800 - i * 800, { d: 0.05, v: v * 0.22, q: 2, at, pan: p }); tone(620 - i * 130, { d: 0.07, v: v * 0.1, at, pan: p }); }); }, clear: (v, p) => { wash(700, { to: 5200, d: 0.22, v: v * 0.3, pan: p }); tone(500, { to: 1500, d: 0.16, v: v * 0.13, type: 'triangle', pan: p }); },
        mine: (v, p) => { wash(1500, { d: 0.04, v: v * 0.2, pan: p }); tone(1250, { d: 0.05, v: v * 0.09, at: 0.09, pan: p }); tone(1250, { d: 0.05, v: v * 0.09, at: 0.18, pan: p }); }, freeze: (v, p) => { [2400, 3100, 3900].forEach((f, i) => tone(f, { d: 0.25, v: v * 0.06, type: 'sine', at: i * 0.03, pan: p })); wash(6500, { to: 2500, d: 0.2, v: v * 0.16, q: 2, pan: p }); },
        backup: (v, p) => chime([69, 76, 81], { gap: 0.05, d: 0.25, v: v * 0.13, pan: p }), ram: (v, p) => { thump(110, v * 0.6, 0.25, p); wash(1500, { to: 300, d: 0.14, v: v * 0.3, pan: p }); }, emote: (v, p, me, e) => { const k = v * 0.1; [[[79, 84]], [[84, 81, 84, 81]], [[72, 84]], [[74, 71]], [[62, 61]], [[79, 79, 86]]][e.n]?.forEach(list => chime(list, { gap: 0.07, d: 0.1, v: k, pan: p, type: e.n === 4 ? 'square' : 'triangle' })); },
        // the new modes
        zoneTake: (v, p, me, e) => (e.team === match.me.team ? chime([74, 81, 86], { gap: 0.06, d: 0.24, v: 0.13 }) : chime([74, 69], { gap: 0.1, d: 0.2, v: 0.11, type: 'square' })), alarm: (v, p, me, e) => { if (e.team === match.me.team) [0, 0.2, 0.4].forEach(at => tone(880, { to: 660, d: 0.16, v: 0.11, type: 'square', lp: 2600, at })); },
        serverGone: (v, p) => { bang(1, p); [0.12, 0.3, 0.5].forEach(at => thump(80, 0.5, 0.4, p, at)); tone(900, { to: 40, d: 1.1, v: 0.16, type: 'sawtooth', lp: 2400, pan: p }); }, roundWon: (v, p, me, e) => (e.won && e.won - 1 === match.me.team ? chime([69, 74, 78, 81, 86], { gap: 0.07, d: 0.3, v: 0.15 }) : chime([69, 65, 62], { gap: 0.13, d: 0.3, v: 0.13 })),
        empty: () => tone(180, { to: 120, d: 0.06, v: 0.14, type: 'square', lp: 900 }), notReady: () => tone(150, { d: 0.1, v: 0.13, type: 'square', lp: 700 }), ammo: () => tone(1250, { d: 0.035, v: 0.045, type: 'triangle' })
    };
    const GADGET = {
        ping: (v, p) => { tone(420, { to: 1500, d: 0.2, v: v * 0.14, type: 'triangle', pan: p }); wash(1200, { to: 5200, d: 0.26, v: v * 0.2, pan: p }); }, firewall: (v, p) => { wash(300, { to: 1500, d: 0.3, v: v * 0.34, type: 'lowpass', pan: p }); tone(90, { to: 210, d: 0.26, v: v * 0.26, type: 'sawtooth', lp: 900, pan: p }); },
        kernel: (v, p) => { tone(900, { to: 110, d: 0.36, v: v * 0.12, type: 'sine', pan: p }); wash(3000, { to: 300, d: 0.4, v: v * 0.16, pan: p }); }, volt: (v, p) => { for (let i = 0; i < 6; i++) wash(rand(2500, 7000), { d: 0.03, v: v * 0.22, q: 3, at: i * 0.03, pan: p }); chime([72, 79, 84], { gap: 0.05, d: 0.14, v: v * 0.13, pan: p }); },
        breeze: (v, p) => { wash(900, { to: 4200, d: 0.4, v: v * 0.2, q: 2, a: 0.08, pan: p }); [2093, 2637].forEach((f, i) => tone(f, { d: 0.3, v: v * 0.05, type: 'sine', at: 0.12 + i * 0.07, pan: p })); }, stack: () => {}, patch: () => {}, router: () => {}, proxy: () => {}, glitch: () => {}, popup: () => {}, fork: () => {}
    };
    // The least time between two sounds of one kind, so a big fight doesn't turn into noise
    const GAP = { squash: 0.035, gotShard: 0.045, hit: 0.035, heal: 0.16, spark: 0.06, thud: 0.05, puff: 0.03, shot: 0.02, boom: 0.05, sentryShot: 0.05, ricochet: 0.05, bite: 0.07, pop: 0.03, wall: 0.06, gone: 0.05, crate: 0.04 };
    let match = null;
    const play = (G, news) => {
        if (!ctx || !want.sound || ctx.state !== 'running') return;
        match = G;
        for (const e of news) {
            const make = FX[e.k], now = ctx.currentTime;
            if (!make || live > 70 || (last[e.k] && now - last[e.k] < (GAP[e.k] ?? 0.012))) continue;
            const far = e.x === undefined ? 0 : Math.hypot(e.x - G.me.x, e.y - G.me.y), v = clamp(1.15 - far / 14, 0, 1);
            if (v <= 0.03) continue;
            last[e.k] = now;
            make(v, e.x === undefined ? 0 : clamp((e.x - G.me.x) / 11, -0.75, 0.75), !!e.by && e.by === G.me, e);
        }
    };
    const UI = {
        quest: () => { chime([74, 81, 86], { gap: 0.07, d: 0.3, v: 0.14 }); }, league: () => { chime([62, 69, 74, 78, 81, 86], { gap: 0.09, d: 0.5, v: 0.15 }); wash(700, { to: 8000, d: 0.9, v: 0.1 }); }, count: () => tone(1150, { d: 0.03, v: 0.06, type: 'triangle' }),
        tap: () => { tone(680, { to: 900, d: 0.05, v: 0.1, type: 'triangle' }); }, pick: () => chime([74, 81], { gap: 0.04, d: 0.12, v: 0.1 }), no: () => tone(170, { d: 0.12, v: 0.13, type: 'square', lp: 700 }),
        start: () => { chime([62, 69, 74, 78], { gap: 0.05, d: 0.3, v: 0.14 }); wash(500, { to: 5000, d: 0.35, v: 0.12 }); }, unlock: () => { chime([74, 78, 81, 86, 90, 93], { gap: 0.075, d: 0.4, v: 0.13 }); wash(4000, { to: 9000, d: 0.6, v: 0.05, at: 0.1 }); }
    };
    const ui = (k) => { wake(); if (ctx && want.sound && UI[k]) UI[k](); };

    // ---------- music ----------
    // One bar is 16 steps. In a tune, "." is silence and "-" holds the note before it.
    const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const note = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12; };
    const line = (text) => { const s = text.trim().split(/\s+/), r = []; s.forEach((q, i) => { if (q === '.' || q === '-') return; let n = 1; while (s[i + n] === '-') n++; r[i] = [note(q), n]; }); return r; };
    const notes = (text) => text.split(' ').map(note);
    const bar = (chord, bass, tune) => ({ chord: notes(chord), bass: note(bass), tune: line(tune) });
    const A = [
        bar('D4 F4 A4', 'D2', 'D5 . . D5 . . F5 - A5 - . G5 . F5 . E5'), bar('D4 F4 Bb4', 'Bb1', 'D5 . . F5 . . Bb5 - A5 - G5 . F5 - - .'),
        bar('C4 F4 A4', 'F2', 'C5 . . F5 . . A5 - C6 - . A5 . G5 . A5'), bar('C4 E4 G4', 'C2', 'G5 . . E5 . . G5 - E5 - - . C5 . E5 .'),
        bar('D4 F4 A4', 'D2', 'D5 . . D5 . . F5 - A5 - . D6 . C6 . A5'), bar('D4 F4 Bb4', 'Bb1', 'Bb5 . . A5 . . F5 - D5 - - . F5 . G5 .'),
        bar('C4 F4 A4', 'F2', 'A5 . . A5 . G5 . F5 - . G5 . A5 - - .'), bar('C4 E4 G4', 'C2', 'G5 - - . E5 - - . C5 . E5 . G5 . E5 .')
    ], B = [
        bar('D4 G4 Bb4', 'G1', 'G5 - - - - - Bb5 - A5 - G5 - - - - .'), bar('D4 F4 A4', 'D2', 'F5 - - - - - A5 - D5 - - - - - - .'),
        bar('D4 F4 Bb4', 'Bb1', 'F5 - - - - - D5 - F5 - G5 - - - - .'), bar('C#4 E4 A4', 'A1', 'E5 - - - - - C#5 - A4 - - - - - - .'),
        bar('D4 G4 Bb4', 'G1', 'G5 - - - - - Bb5 - D6 - C6 - - - - .'), bar('D4 F4 A4', 'D2', 'A5 - - - - - F5 - D5 - - - - - - .'),
        bar('D4 F4 Bb4', 'Bb1', 'Bb5 - A5 - G5 - F5 - G5 - F5 - E5 - D5 -'), bar('C#4 E4 A4', 'A1', 'C#5 - - - E5 - - - A5 . A5 . A5 A5 A5 A5')
    ], S = [
        bar('G3 B3 D4 F#4', 'G2', 'D5 . . B4 . . D5 . . G5 . . D5 . . .'), bar('G3 B3 D4 E4', 'E2', 'E5 . . B4 . . E5 . . D5 . . B4 . . .'),
        bar('G3 C4 E4 B4', 'C2', 'C5 . . E5 . . G5 . . E5 . . D5 . . .'), bar('F#3 A3 D4 E4', 'D2', 'A4 . . D5 . . F#5 . . E5 . D5 . . . .'),
        bar('G3 B3 D4 F#4', 'G2', 'D5 . . B4 . . D5 . . G5 . . B5 . . .'), bar('G3 B3 D4 E4', 'E2', 'A5 . . G5 . . E5 . . D5 . . B4 . . .'),
        bar('G3 C4 E4 A4', 'A1', 'C5 . . . E5 . . . G5 . . E5 . . C5 .'), bar('F#3 A3 C4 D4', 'D2', 'D5 . . . F#5 . . . A5 . . . . . . .'),
        bar('G3 C4 E4 B4', 'C2', '. . E5 . . G5 . . B5 . . A5 . G5 . .'), bar('F#3 A3 D4', 'D2', '. . F#5 . . A5 . . G5 . . F#5 . D5 . .'),
        bar('G3 B3 D4 E4', 'E2', '. . B4 . . E5 . . G5 . . F#5 . E5 . .'), bar('G3 B3 D4', 'G2', 'D5 . . . . . . . B4 . . D5 . . . .'),
        bar('G3 C4 E4 B4', 'C2', '. . E5 . . G5 . . B5 . . C6 . B5 . .'), bar('F#3 A3 D4', 'D2', '. . A5 . . F#5 . . D5 . . E5 . F#5 . .'),
        bar('G3 C4 E4 A4', 'A1', 'G5 . . . E5 . . . C5 . . . A4 . . .'), bar('F#3 A3 C4 D4', 'D2', 'A4 . . . C5 . . . D5 . . F#5 . . A5 .')
    ];
    const drum = {
        kick: (at, v = 1) => { tone(150, { to: 42, d: 0.17, v: 0.5 * v, type: 'sine', at, bus: band }); }, snare: (at, v = 1) => { wash(1900, { d: 0.13, v: 0.26 * v, q: 0.6, at, bus: band }); tone(205, { to: 140, d: 0.08, v: 0.15 * v, type: 'triangle', at, bus: band }); },
        hat: (at, v = 1) => wash(8500, { d: 0.04, v: 0.085 * v, type: 'highpass', at, bus: band }), snap: (at, v = 1) => wash(2500, { d: 0.07, v: 0.16 * v, q: 1.6, at, bus: band }), shake: (at, v = 1) => wash(6200, { d: 0.05, v: 0.045 * v, a: 0.015, type: 'highpass', at, bus: band })
    };
    const lead = (n, len, at, v = 1) => { for (const c of [-7, 7]) tone(hz(n), { d: len * 0.95 + 0.05, v: 0.06 * v, type: 'square', lp: 2900, cents: c, a: 0.008, at, bus: band }); };
    const wood = (n, at, v = 1) => { tone(hz(n), { d: 0.42, v: 0.17 * v, type: 'sine', at, bus: band }); tone(hz(n + 24), { d: 0.09, v: 0.045 * v, type: 'sine', at, bus: band }); };
    const low = (n, len, at, v = 1) => { tone(hz(n), { d: len, v: 0.2 * v, type: 'sawtooth', lp: 480, at, bus: band }); tone(hz(n), { d: len, v: 0.17 * v, type: 'sine', at, bus: band }); };
    const stab = (list, len, at, v = 1) => list.forEach(n => tone(hz(n), { d: len, v: 0.035 * v, type: 'sawtooth', lp: 1500, at, a: 0.01, bus: band }));
    const BASS = [0, null, 0, 12, null, 0, null, 12, 0, null, 0, 12, null, 0, 12, 7];
    const fight = (b, s, at, one, i, rush) => {
        const q = i % 8, last8 = q === 7;
        if (s % 4 === 0 || (s === 14 && q % 2) || (rush && s === 10)) drum.kick(at);
        if (s % 8 === 4 || (last8 && s > 11)) drum.snare(at, last8 && s > 11 ? 0.55 + (s - 11) * 0.1 : 1);
        if (s % 4 === 2) drum.hat(at, 1.25); else if (rush || s % 2) drum.hat(at, 0.45);
        const root = b.bass + (b.bass < 34 ? 12 : 0), hop = BASS[s]; if (hop !== null) low(root + hop, one * 1.5, at);
        if (s === 0 || s === 6 || s === 11) stab(b.chord, one * 2.2, at);
        if (rush || i % 16 > 7) { const c = [...b.chord, b.chord[0] + 12]; tone(hz(c[[0, 1, 2, 3, 2, 1, 2, 3][s % 8]] + 12), { d: one * 1.6, v: rush ? 0.05 : 0.04, type: 'triangle', at, bus: band }); }
        const n = b.tune[s]; if (n) lead(n[0], n[1] * one, at);
    };
    const SONGS = {
        fight: { bpm: 128, bars: [...A, ...A, ...B], play: (b, s, at, one, i) => fight(b, s, at, one, i, false) },
        rush: { bpm: 148, bars: A, play: (b, s, at, one, i) => fight(b, s, at, one, i, true) },
        shop: {
            bpm: 98, bars: S, swing: 0.16, play(b, s, at, one, i) {
                if (s === 0 || s === 7 || s === 10) drum.kick(at, 0.62); if (s === 4 || s === 12) drum.snap(at); if (s % 2 === 0) drum.shake(at, s % 4 === 2 ? 1.4 : 0.8);
                if (s === 0) low(b.bass, one * 5, at, 0.75); if (s === 7) low(b.bass + 12, one * 2, at, 0.6); if (s === 10) low(b.bass + 7, one * 4, at, 0.6);
                if (s === 2 || s === 6 || s === 13) stab(b.chord, one * 1.6, at, s === 13 ? 0.6 : 0.9);
                const n = b.tune[s]; if (n) { wood(n[0], at); wood(n[0] - 12, at, 0.35); if (i > 7) tone(hz(n[0] + 12), { d: 0.25, v: 0.025, type: 'triangle', at: at + one * 3, bus: band }); }
            }
        }
    };
    const run = () => {
        if (!ctx || !song || ctx.state !== 'running') return;
        const s = SONGS[song], one = 60 / s.bpm / 4, now = ctx.currentTime;
        if (due < now - 0.3) due = now + 0.05;                  // the page was asleep: carry on from here
        while (due < now + 0.2) {
            if (want.music) { const i = Math.floor(step / 16) % s.bars.length, k = step % 16; s.play(s.bars[i], k, due - now + (k % 2 ? one * (s.swing || 0) : 0), one, i); }
            step++; due += one;
        }
    };
    const tune = (name) => {
        if (song === name) return;
        song = name; step = 0; due = ctx ? ctx.currentTime + 0.08 : 0;
        if (name && !timer) timer = setInterval(run, 45); else if (!name) { clearInterval(timer); timer = 0; }
    };
    // The end of a match: a short tune instead of the music
    const ending = (won) => {
        tune(null);
        if (!ctx || !want.music) return;
        const put = (list, one, how) => list.forEach(([n, at, len]) => how(note(n), len * one, 0.05 + at * one));
        if (won) {
            put([['D5', 0, 1], ['F#5', 1, 1], ['A5', 2, 1], ['D6', 3, 2.5], ['B5', 5.5, 1], ['D6', 6.5, 1], ['E6', 7.5, 1], ['F#6', 8.5, 5]], 0.11, lead);
            [[['D4', 'F#4', 'A4'], 0, 'D2'], [['G4', 'B4', 'D5'], 5.5, 'G2'], [['A4', 'D5', 'F#5'], 8.5, 'D2']].forEach(([c, at, b]) => { stab(c.map(note), 0.6, 0.05 + at * 0.11, 1.5); low(note(b), 0.55, 0.05 + at * 0.11); drum.kick(0.05 + at * 0.11); });
            [3, 5.5, 8.5].forEach(t => drum.snare(0.05 + t * 0.11, 0.8)); wash(6500, { d: 1.2, v: 0.05, a: 0.02, type: 'highpass', at: 0.98, bus: band });
        } else {
            put([['A4', 0, 2], ['G4', 2, 2], ['F4', 4, 2], ['D4', 6, 5]], 0.16, (n, l, at) => lead(n, l, at, 0.8));
            [[['D4', 'F4', 'A4'], 0, 'D2'], [['Bb3', 'D4', 'F4'], 4, 'Bb1'], [['A3', 'D4', 'F4'], 6, 'D2']].forEach(([c, at, b]) => { stab(c.map(note), 0.7, 0.05 + at * 0.16, 1.2); low(note(b), 0.6, 0.05 + at * 0.16, 0.8); });
        }
    };

    return { wake, set, close, play, ui, tune, ending, get state() { return { on: !!ctx && ctx.state, song, live, ...want }; }, _test: { build, run, SONGS, FX, FIRE, get ctx() { return ctx; }, use: (G) => { match = G; }, quiet: () => { live = 0; }, at: (name, i, k, t, one) => SONGS[name].play(SONGS[name].bars[i], k, t, one, i) } };
})();
