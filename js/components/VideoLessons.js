/**
 * VideoLessons: animated, narrated video lessons made with code, one for every notes section.
 *
 * A lesson is a script (js/data/videos-N.js, loaded when a topic is opened) of scenes built
 * from VideoScenes. Each scene is a list of beats: one sentence of narration plus one visual
 * action. The narration is spoken by the browser's own voice (speechSynthesis), so there are
 * no audio files; when no voice is available the video keeps time from the length of the text.
 * Every lesson also gets an intro, a "picture it" analogy, a pause-and-think question, common
 * mistakes and an exam question, taken from the section's NOTES_LEARN data.
 *
 * Player: captions, transcript with chapters, speed, voice choice, seeking, full screen and
 * keyboard controls (Space/K play, arrows step, C captions, M voice, F full screen, 1-4 answer).
 * Finishing a video for the first time gives +15 XP; the first right answer in it gives +5 XP.
 */
const VideoLessons = (() => {
    'use strict';

    const VERSION = (() => {
        try {
            const m = /[?&]v=([^&]+)/.exec((document.currentScript && document.currentScript.src) || '');
            return m ? m[1] : '';
        } catch (e) { return ''; }
    })();
    // Which videos-N.js holds each topic. Add a topic here once its file exists:
    // introduction/problem-solving -> 1, programming/databases/web-development -> 2,
    // computers -> 4, networks -> 5, bigger-picture/exam-tips -> 6
    const FILES = {
        data: 3, 'boolean-logic': 3
    };
    const TOPIC_ICON = {
        introduction: 'compass', 'problem-solving': 'puzzle-piece', programming: 'code', data: 'hashtag',
        'boolean-logic': 'toggle-on', computers: 'microchip', networks: 'network-wired', 'bigger-picture': 'earth-europe',
        databases: 'database', 'web-development': 'globe', 'exam-tips': 'graduation-cap'
    };
    const XP = { watch: 15, quiz: 5 };
    const WATCH_KEY = 'csmaster_video_watched';
    const PREF_KEY = 'csmaster_video_prefs';

    const LIB = {};
    const loaded = {};
    const loading = {};
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ico = (n) => `<i class="fa-solid fa-${n}" aria-hidden="true"></i>`;
    const md = (s) => VideoScenes.md(s);

    const add = (topic, map) => {
        Object.entries(map || {}).forEach(([section, def]) => { LIB[`${topic}|${section}`] = def; });
    };
    const load = (topic) => {
        const f = FILES[topic];
        if (!f) return Promise.resolve(false);
        if (loaded[f]) return Promise.resolve(true);
        if (loading[f]) return loading[f];
        loading[f] = new Promise((resolve) => {
            const s = document.createElement('script');
            s.src = `js/data/videos-${f}.js${VERSION ? `?v=${VERSION}` : ''}`;
            s.async = true;
            s.onload = () => { loaded[f] = true; resolve(true); };
            s.onerror = () => { delete loading[f]; s.remove(); resolve(false); };
            document.head.appendChild(s);
        });
        return loading[f];
    };

    // ---------- Text for the voice ----------
    const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ⁿ': 'n' };
    const speech = (s) => {
        let t = String(s == null ? '' : s).replace(/<[^>]+>/g, '');
        t = t.replace(/\{[^|{}]*\|([^{}]*)\}/g, '$1');
        t = t.replace(/`([^`]+)`/g, (m, c) => {
            const raw = c.replace(/^#/, '');
            if (/^[01]{2,}$/.test(raw) || (/^[0-9A-F]{2,}$/.test(raw) && /[A-F]/.test(raw))) return `${c[0] === '#' ? 'hash ' : ''}${raw.split('').join(' ')}`;
            return c;
        });
        t = t.replace(/\*(\S(?:[^*]*\S)?)\*/g, '$1').replace(/ \* /g, ' times ');
        t = t.replace(/([0-9A-Za-z])–([0-9A-Za-z])/g, '$1 to $2').replace(/—/g, ', ');
        t = t.replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ');
        t = t.replace(/≠/g, ' is not equal to ').replace(/≤| <= /g, ' is less than or equal to ').replace(/≥| >= /g, ' is greater than or equal to ');
        t = t.replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ');
        t = t.replace(/→/g, ' to ').replace(/←/g, ' from ');
        t = t.replace(/([0-9n])([⁰¹²³⁴-⁹ⁿ]+)/g, (m, b, e) => `${b} to the power ${e.split('').map((x) => SUP[x]).join('')}`);
        t = t.replace(/ = /g, ' equals ').replace(/ \+ /g, ' plus ');
        t = t.replace(/%/g, ' percent').replace(/&/g, ' and ');
        t = t.replace(/\be\.g\./gi, 'for example').replace(/\bi\.e\./gi, 'that is').replace(/\betc\./gi, 'and so on');
        return t.replace(/\s+/g, ' ').trim();
    };
    const estimate = (s) => 700 + speech(s).split(' ').filter(Boolean).length * 370;
    const plain = (s) => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    const fmtTime = (ms) => {
        const s = Math.max(0, Math.round(ms / 1000));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };
    const fmtMin = (ms) => `${Math.max(1, Math.round(ms / 60000))} min`;

    // ---------- Settings ----------
    const prefs = Object.assign({ speed: 1, cc: true, muted: false, voice: '' }, (() => {
        try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}') || {}; } catch (e) { return {}; }
    })());
    const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* private mode */ } };
    const SPEEDS = [0.75, 1, 1.25, 1.5];

    // ---------- The voice ----------
    const Voice = (() => {
        const ok = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
        let voices = [];
        let broken = false;
        let fails = 0;
        let unlocked = false;
        const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|junior|organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|fred|kathy|agnes|bruce|vicki|victoria|grandma|grandpa|rocko|sandy|shelley|flo|eddy|reed)\b/i;
        const score = (v) => {
            let s;
            if (/^en[-_]GB/i.test(v.lang)) s = 40;
            else if (/^en[-_]US/i.test(v.lang)) s = 24;
            else if (/^en/i.test(v.lang)) s = 18;
            else return -999;
            if (/natural|neural|premium|enhanced/i.test(v.name)) s += 30;
            if (/online/i.test(v.name)) s += 12;
            if (/google/i.test(v.name)) s += 16;
            if (/daniel|serena|kate|arthur|martha|oliver|libby|sonia|ryan|maisie|thomas|stephanie|samantha|karen|moira|tessa|rishi|aria|jenny|guy|ava|allison/i.test(v.name)) s += 10;
            if (NOVELTY.test(v.name)) s -= 200;
            return s;
        };
        const refresh = () => {
            if (!ok) return;
            try { voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)); } catch (e) { voices = []; }
        };
        if (ok) {
            refresh();
            try { speechSynthesis.addEventListener('voiceschanged', refresh); } catch (e) { speechSynthesis.onvoiceschanged = refresh; }
        }
        const list = () => voices.slice().sort((a, b) => score(b) - score(a)).filter((v) => score(v) > -100);
        const pick = () => {
            if (prefs.voice) {
                const v = voices.find((x) => x.voiceURI === prefs.voice || x.name === prefs.voice);
                if (v) return v;
            }
            return list()[0] || null;
        };
        const cancel = () => { if (ok) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } } };
        // Speak once inside a click so phones allow the voice to start later
        const unlock = () => {
            if (!ok || unlocked) return;
            unlocked = true;
            try {
                const u = new SpeechSynthesisUtterance(' ');
                u.volume = 0;
                speechSynthesis.speak(u);
            } catch (e) { /* ignore */ }
        };
        // done(why, started): why is end | cancel | error | nostart | timeout
        const speak = (text, rate, done) => {
            if (!ok || broken) return false;
            let u;
            try { u = new SpeechSynthesisUtterance(text); } catch (e) { return false; }
            const v = pick();
            if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
            u.rate = rate;
            u.pitch = 1;
            u.volume = 1;
            let started = false;
            let over = false;
            let w1 = 0;
            let w2 = 0;
            const fin = (why) => {
                if (over) return;
                over = true;
                clearTimeout(w1);
                clearTimeout(w2);
                done(why, started);
            };
            u.onstart = () => { started = true; fails = 0; };
            u.onend = () => fin('end');
            u.onerror = (e) => fin(e && (e.error === 'interrupted' || e.error === 'canceled') ? 'cancel' : 'error');
            try {
                if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
                speechSynthesis.resume();
                speechSynthesis.speak(u);
                unlocked = true;
            } catch (e) { return false; }
            w1 = setTimeout(() => {
                if (started || over) return;
                fails++;
                if (fails >= 2) broken = true;
                over = true;
                clearTimeout(w2);
                cancel();
                done('nostart', false);
            }, 3000);
            w2 = setTimeout(() => fin('timeout'), (estimate(text) / rate) * 2 + 6000);
            return true;
        };
        return { ok, speak, cancel, unlock, list, pick, usable: () => ok && !broken, broken: () => broken, reset: () => { broken = false; fails = 0; } };
    })();

    // ---------- Watched videos ----------
    const watched = () => {
        try { return JSON.parse(localStorage.getItem(WATCH_KEY) || '{}') || {}; } catch (e) { return {}; }
    };
    const saveWatched = (w) => { try { localStorage.setItem(WATCH_KEY, JSON.stringify(w)); } catch (e) { /* ignore */ } };
    const isWatched = (topic, section) => !!(watched()[`${topic}|${section}`] || {}).done;
    const addXP = (n) => { try { if (typeof AppState !== 'undefined' && AppState.addXP) AppState.addXP(n); } catch (e) { /* optional */ } };
    const banner = (text) => { try { if (typeof GameJuice !== 'undefined' && GameJuice.banner) GameJuice.banner(text); } catch (e) { /* optional */ } };
    const sound = (name) => { try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play(name); } catch (e) { /* optional */ } };

    // ---------- Script -> scenes and beats ----------
    // lower-case a chapter name for use mid-sentence, except names (Caesar, Python, Von Neumann...)
    const NAMES = /^(Vigen|Caesar|Python|Von |Boolean|Unicode|Pigpen|Turing|Moore|Ethernet|Bluetooth|Wi-Fi|Internet|English|Google|Linux|Windows|Babbage|Lovelace|Pearson|SQL|HTML|CSS|CPU|RAM|ROM|IP|TCP|DNS|AI)\b/;
    const lcFirst = (s) => {
        const x = String(s).replace(/[?!.:]+$/, '');
        return /^[A-Z][a-z]/.test(x) && !NAMES.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
    };
    const joinList = (xs, word = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${word} ${xs[xs.length - 1]}`);

    const compile = (topic, section) => {
        const d = LIB[`${topic}|${section}`];
        if (!d) return null;
        const meta = (typeof getTopicById === 'function' && getTopicById(topic)) || {};
        const learn = (typeof NOTES_LEARN !== 'undefined' && NOTES_LEARN[topic] && NOTES_LEARN[topic][section]) || null;
        const skip = new Set(d.skip || []);
        const beat = (x) => (typeof x === 'string' ? { say: x, act: {} } : Array.isArray(x) ? Object.assign({ say: x[0], act: x[1] || {} }, x[2] || {}) : x);
        const body = (d.scenes || []).map((s) => ({ t: s.t, h: s.h || '', cfg: s, beats: (s.b || []).map(beat) }));
        const q = d.quiz || (learn && learn.check && learn.check[0]);
        const ex = d.exam || (learn && learn.exam);
        const pic = d.picture || (learn && learn.picture);
        const hasQ = !!q && !skip.has('quiz');
        const hasEx = !!ex && !skip.has('exam');
        const agenda = body.map((s) => s.h).filter(Boolean).slice(0, 4);
        const extras = [];
        if (hasQ) extras.push('a quick question');
        if (hasEx) extras.push('an exam question');
        const scenes = [{
            t: 'title',
            h: section,
            cfg: { title: section, topicName: meta.name || '', paper: meta.paper || '', icon: TOPIC_ICON[topic] || 'book-open', hook: d.hook, agenda: agenda.concat(extras.length ? ['Check and exam practice'] : []) },
            beats: [
                { say: d.hook, act: { hook: 1 } },
                { say: d.intro || `In this video: ${joinList(agenda.map(lcFirst))}.${extras.length ? ` Then ${joinList(extras)}.` : ''}`, act: { agenda: 1 } }
            ]
        }];
        if (pic && !skip.has('picture')) {
            const text = plain(pic);
            scenes.push({ t: 'picture', h: 'Picture it', cfg: { text }, beats: [{ say: `Picture it. ${text}`, act: { show: 1 } }] });
        }
        scenes.push(...body);
        if (hasQ) {
            const qq = { q: plain(q.q), o: q.o.map(plain), a: q.a, why: plain(q.why) };
            const short = qq.o.every((o) => o.split(' ').length <= 4);
            scenes.push({
                t: 'quiz',
                h: 'Pause and think',
                cfg: qq,
                beats: [
                    { say: `Pause and think. ${qq.q}${short ? ` Is it ${joinList(qq.o, 'or')}?` : ''}`, act: { ask: 1 }, wait: true },
                    { say: `The answer is ${'ABCD'[qq.a]}: ${qq.o[qq.a]}. ${qq.why}`, act: { reveal: 1 }, verdict: true }
                ]
            });
        }
        const mis = (d.mistakes || (learn && learn.mistakes) || []).slice(0, 2).map(plain);
        if (mis.length && !skip.has('mistakes')) {
            scenes.push({ t: 'mistake', h: 'Watch out', cfg: { items: mis }, beats: mis.map((m, i) => ({ say: `${i ? 'Also watch out for this. ' : 'A common mistake. '}${m}`, act: { show: i } })) });
        }
        if (hasEx) {
            const e = { cmd: plain(ex.cmd), marks: ex.marks, q: plain(ex.q), points: (ex.points || []).map(plain).slice(0, 6), tip: ex.tip ? plain(ex.tip) : '' };
            const b = [{ say: `Exam practice. A ${e.marks}-mark ${e.cmd.toLowerCase()} question. ${e.q}`, act: { q: 1 } }];
            e.points.slice(0, 4).forEach((p, i) => b.push({ say: `${i ? '' : 'Marks go for this. '}${p}`, act: { pt: i } }));
            if (e.points.length > 4) b.push({ say: 'Other points like these earn marks too.', act: { pt: e.points.length - 1 } });
            if (e.tip) b.push({ say: `Exam tip. ${e.tip}`, act: { tip: 1 } });
            scenes.push({ t: 'exam', h: 'Exam practice', cfg: e, beats: b });
        }
        const recap = (d.recap || []).slice(0, 4);
        if (recap.length) scenes.push({ t: 'recap', h: 'Recap', cfg: { items: recap }, beats: recap.map((r, i) => ({ say: `${i ? '' : 'To recap. '}${r}`, act: { show: i } })) });

        const beats = [];
        const starts = [];
        let t = 0;
        scenes.forEach((s, si) => s.beats.forEach((b, k) => {
            const est = estimate(b.say);
            starts.push(t);
            beats.push(Object.assign({}, b, { s: si, k, est }));
            t += est + 450;
        }));
        return { topic, section, meta, color: meta.color || '#6366f1', scenes, beats, starts, total: t };
    };

    // ---------- The player ----------
    const createPlayer = (host, v, opts = {}) => {
        const root = document.createElement('div');
        root.className = 'vl-player';
        root.tabIndex = -1;
        root.setAttribute('role', 'region');
        root.setAttribute('aria-label', `Video lesson: ${v.section}`);
        root.style.setProperty('--c', v.color);
        const sceneDur = v.scenes.map((s, si) => v.beats.filter((b) => b.s === si).reduce((n, b) => n + b.est + 450, 0));
        const firstBeat = v.scenes.map((s, si) => v.beats.findIndex((b) => b.s === si));
        root.innerHTML = `
            <div class="vl-screen">
                <div class="vl-stage">
                    <div class="vl-stage-bar"></div>
                    <div class="vl-head"><span class="vl-head-n"></span><span class="vl-head-t"></span></div>
                    <div class="vl-body"></div>
                    <div class="vl-mark" aria-hidden="true">CS Master Pro</div>
                </div>
                <button type="button" class="vl-big" data-vl="toggle" aria-label="Play video">${ico('play')}</button>
                <div class="vl-end" hidden></div>
                <div class="vl-toast" role="status"></div>
            </div>
            <div class="vl-cc" aria-hidden="true"></div>
            <div class="vl-ctrl">
                <button type="button" class="vl-btn" data-vl="toggle" aria-label="Play">${ico('play')}</button>
                <button type="button" class="vl-btn vl-skip" data-vl="prev" aria-label="Back one step" title="Back (Left arrow)">${ico('backward-step')}</button>
                <button type="button" class="vl-btn vl-skip" data-vl="next" aria-label="Forward one step" title="Forward (Right arrow)">${ico('forward-step')}</button>
                <span class="vl-time">0:00 / ${fmtTime(v.total)}</span>
                <div class="vl-prog" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="${Math.round(v.total / 1000)}" aria-valuenow="0" aria-valuetext="0:00">
                    <div class="vl-prog-segs">${v.scenes.map((s, si) => `<span style="flex-grow:${sceneDur[si]}" title="${esc(`${si + 1}. ${s.h}`)}"></span>`).join('')}</div>
                    <div class="vl-prog-fill"></div>
                    <div class="vl-prog-knob"></div>
                    <div class="vl-prog-tip" aria-hidden="true"></div>
                </div>
                <button type="button" class="vl-btn vl-txt" data-vl="speed" aria-label="Playback speed" title="Speed"></button>
                <button type="button" class="vl-btn vl-txt" data-vl="cc" aria-label="Captions" title="Captions (C)">CC</button>
                <button type="button" class="vl-btn" data-vl="voice" aria-label="Narration" title="Narration (M)"></button>
                <button type="button" class="vl-btn vl-opt-btn" data-vl="menu" aria-label="Voice settings" aria-expanded="false" title="Voice">${ico('gear')}</button>
                <button type="button" class="vl-btn" data-vl="full" aria-label="Full screen" title="Full screen (F)">${ico('expand')}</button>
                <button type="button" class="vl-btn" data-vl="close" aria-label="Close video" title="Close">${ico('xmark')}</button>
            </div>
            <div class="vl-menu" hidden></div>
            <details class="vl-trans">
                <summary>${ico('file-lines')} Transcript and chapters</summary>
                <div class="vl-trans-b">${v.scenes.map((s, si) => `
                    <div class="vl-tr-ch">
                        <button type="button" class="vl-tr-h" data-seek="${firstBeat[si]}"><span>${si + 1}</span>${esc(s.h)}<em>${fmtTime(v.starts[firstBeat[si]] || 0)}</em></button>
                        <div class="vl-tr-p">${v.beats.map((b, i) => (b.s === si ? `<span class="vl-tr-s" data-seek="${i}">${md(b.say)}</span>` : '')).join(' ')}</div>
                    </div>`).join('')}</div>
            </details>`;
        host.appendChild(root);

        const $ = (s) => root.querySelector(s);
        const screenEl = $('.vl-screen');
        const stage = $('.vl-stage');
        const body = $('.vl-body');
        const headN = $('.vl-head-n');
        const headT = $('.vl-head-t');
        const cc = $('.vl-cc');
        const timeEl = $('.vl-time');
        const prog = $('.vl-prog');
        const fill = $('.vl-prog-fill');
        const knob = $('.vl-prog-knob');
        const tip = $('.vl-prog-tip');
        const endEl = $('.vl-end');
        const menu = $('.vl-menu');
        const toastEl = $('.vl-toast');
        const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

        let scale = 1;
        const P = { i: 0, si: -1, ctl: null, playing: false, started: false, ended: false, spoken: false, waiting: false, tok: 0, timer: 0, ticker: 0, t0: 0, acc: 0, animUntil: 0, waitLeft: 0, waitT0: 0, theatre: false, dead: false };
        const S = {
            narrow: false,
            instant: false,
            k: 1,
            uid: Math.random().toString(36).slice(2, 7),
            fx(el, kf, ms, o = {}) {
                if (S.instant || !el || typeof el.animate !== 'function') return null;
                try {
                    return el.animate(kf, { duration: ms * S.k, delay: (o.delay || 0) * S.k, easing: o.ease || 'cubic-bezier(.22,.8,.26,1)', fill: o.fill || 'backwards' });
                } catch (e) { return null; }
            },
            scale: () => scale,
            answer: (k) => answer(k)
        };
        const setK = () => {
            S.k = (1 / prefs.speed) * (reduce ? 0.45 : 1);
            stage.style.setProperty('--vl-k', S.k);
        };
        setK();

        const anims = (fn) => {
            try { stage.getAnimations({ subtree: true }).forEach(fn); } catch (e) { /* older browsers */ }
        };
        const instant = (fn) => {
            S.instant = true;
            stage.classList.add('vl-instant');
            try { fn(); } finally {
                void stage.offsetWidth;
                stage.classList.remove('vl-instant');
                S.instant = false;
            }
        };
        const safeAct = (a) => {
            try { return (P.ctl && P.ctl.act(a || {})) || 0; } catch (e) {
                console.warn('VideoLessons scene:', e);
                return 0;
            }
        };
        const renderScene = (si, upto, enter) => {
            const sc = v.scenes[si];
            body.innerHTML = '';
            const make = VideoScenes.types[sc.t] || VideoScenes.types.points;
            let ctl;
            try { ctl = make(sc.cfg, S); } catch (e) {
                console.warn('VideoLessons scene:', e);
                ctl = { el: document.createElement('div'), act() {} };
            }
            ctl.el.classList.add('vl-scene');
            body.appendChild(ctl.el);
            P.si = si;
            P.ctl = ctl;
            if (ctl.mount) { try { ctl.mount(); } catch (e) { console.warn('VideoLessons scene:', e); } }
            stage.dataset.t = sc.t;
            headN.textContent = si + 1;
            headT.textContent = sc.h;
            if (upto > 0) instant(() => { for (let k = 0; k < upto; k++) safeAct(sc.beats[k].act); });
            if (enter) S.fx(ctl.el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 450);
        };

        // ----- captions and progress -----
        const sayOf = (i) => {
            const b = v.beats[i];
            if (b.verdict && P.ctl && P.ctl.chosen != null) return `${P.ctl.chosen === v.scenes[b.s].cfg.a ? 'Correct! ' : 'Not quite. '}${b.say}`;
            return b.say;
        };
        const caption = (i) => {
            cc.innerHTML = `<span>${md(sayOf(i))}</span>`;
            root.querySelectorAll('.vl-tr-s.cur').forEach((x) => x.classList.remove('cur'));
            const tr = root.querySelector(`.vl-tr-s[data-seek="${i}"]`);
            if (tr) tr.classList.add('cur');
        };
        const now = () => {
            if (P.ended) return v.total;
            const b = v.beats[P.i];
            if (P.spoken || P.waiting) return v.starts[P.i] + b.est;
            const el = (P.acc + (P.playing ? performance.now() - P.t0 : 0)) * prefs.speed;
            return v.starts[P.i] + Math.min(el, b.est * 0.98);
        };
        const progress = () => {
            const t = now();
            const f = Math.max(0, Math.min(1, t / v.total));
            fill.style.width = `${f * 100}%`;
            knob.style.left = `${f * 100}%`;
            timeEl.textContent = `${fmtTime(t)} / ${fmtTime(v.total)}`;
            prog.setAttribute('aria-valuenow', String(Math.round(t / 1000)));
            prog.setAttribute('aria-valuetext', fmtTime(t));
        };
        const ui = () => {
            root.classList.toggle('playing', P.playing);
            root.classList.toggle('started', P.started);
            root.classList.toggle('ended', P.ended);
            root.classList.toggle('cc-off', !prefs.cc);
            const tb = root.querySelector('.vl-ctrl [data-vl="toggle"]');
            tb.innerHTML = ico(P.playing ? 'pause' : P.ended ? 'rotate-right' : 'play');
            tb.setAttribute('aria-label', P.playing ? 'Pause' : P.ended ? 'Watch again' : 'Play');
            const big = $('.vl-big');
            big.innerHTML = ico(P.ended ? 'rotate-right' : 'play');
            big.setAttribute('aria-label', P.ended ? 'Watch again' : 'Play video');
            $('[data-vl="speed"]').textContent = `${prefs.speed}×`;
            const ccb = $('[data-vl="cc"]');
            ccb.setAttribute('aria-pressed', String(!!prefs.cc));
            const vb = $('[data-vl="voice"]');
            const voiceOn = !prefs.muted && Voice.usable();
            vb.innerHTML = ico(voiceOn ? 'volume-high' : 'volume-xmark');
            vb.setAttribute('aria-pressed', String(voiceOn));
            vb.setAttribute('aria-label', voiceOn ? 'Narration on' : 'Narration off');
            progress();
        };
        const toast = (text) => {
            toastEl.textContent = text;
            toastEl.classList.add('in');
            clearTimeout(toast.t);
            toast.t = setTimeout(() => toastEl.classList.remove('in'), 2600);
        };

        // ----- playing beats -----
        const clearTimers = () => {
            clearTimeout(P.timer);
            P.timer = 0;
        };
        const narrate = () => {
            const tok = ++P.tok;
            const b = v.beats[P.i];
            P.t0 = performance.now();
            P.acc = 0;
            P.spoken = false;
            const done = () => {
                if (tok !== P.tok || !P.playing) return;
                P.spoken = true;
                progress();
                afterSpoken();
            };
            if (!prefs.muted && Voice.usable()) {
                const started = Voice.speak(speech(sayOf(P.i)), prefs.speed, (why, began) => {
                    if (tok !== P.tok) return;
                    if (why === 'cancel') return;
                    if (why === 'nostart' || (why === 'error' && !began)) {
                        if (Voice.broken()) {
                            prefs.cc = true;
                            toast('No voice on this device, so captions are on.');
                            ui();
                        }
                        P.timer = setTimeout(done, Math.max(300, b.est / prefs.speed - 3000));
                        return;
                    }
                    done();
                });
                if (started) return;
            }
            P.timer = setTimeout(done, b.est / prefs.speed);
        };
        const afterSpoken = () => {
            const b = v.beats[P.i];
            if (b.wait && P.ctl && P.ctl.chosen == null) { startWait(false); return; }
            const wait = Math.max(450 / prefs.speed, P.animUntil - performance.now());
            P.timer = setTimeout(() => {
                if (!P.playing) return;
                if (P.i + 1 < v.beats.length) run(P.i + 1);
                else finish();
            }, wait);
        };
        const run = (i) => {
            clearTimers();
            P.i = i;
            P.waiting = false;
            const b = v.beats[i];
            if (b.s !== P.si) renderScene(b.s, b.k, true);
            const need = safeAct(b.act);
            P.animUntil = performance.now() + need * S.k;
            caption(i);
            narrate();
            progress();
        };
        const startWait = (resume) => {
            P.waiting = true;
            const total = 15000;
            if (!resume) P.waitLeft = total;
            P.waitT0 = performance.now();
            if (P.ctl && P.ctl.countdown) P.ctl.countdown(P.waitLeft, total);
            clearTimers();
            P.timer = setTimeout(() => {
                if (!P.playing) return;
                P.waiting = false;
                if (P.ctl && P.ctl.countdown) P.ctl.countdown(0);
                run(P.i + 1);
            }, P.waitLeft);
        };
        const holdWait = () => {
            if (!P.waiting) return;
            P.waitLeft = Math.max(1000, P.waitLeft - (performance.now() - P.waitT0));
            if (P.ctl && P.ctl.countdown) P.ctl.countdown(null);
        };
        const answer = (k) => {
            const b = v.beats[P.i];
            if (!b || !b.wait || !P.ctl || P.ctl.chosen != null) return;
            P.ctl.chosen = k;
            const right = k === v.scenes[b.s].cfg.a;
            sound(right ? 'correct' : 'wrong');
            if (right) {
                const w = watched();
                const id = `${v.topic}|${v.section}`;
                w[id] = w[id] || {};
                if (!w[id].quiz) {
                    w[id].quiz = 1;
                    saveWatched(w);
                    addXP(XP.quiz);
                    toast(`Correct! +${XP.quiz} XP`);
                }
            }
            P.tok++;
            Voice.cancel();
            clearTimers();
            P.waiting = false;
            if (P.ctl.countdown) P.ctl.countdown(0);
            if (!P.playing) {
                P.playing = true;
                anims((a) => a.play());
                startTicker();
            }
            run(P.i + 1);
            ui();
        };
        const startTicker = () => {
            clearInterval(P.ticker);
            P.ticker = setInterval(progress, 250);
        };
        const play = () => {
            if (P.dead) return;
            Voice.unlock();
            if (P.ended) { restart(); return; }
            if (P.playing) return;
            P.playing = true;
            menu.hidden = true;
            anims((a) => a.play());
            startTicker();
            if (!P.started) {
                P.started = true;
                P.si = -1;
                run(0);
            } else if (P.waiting) startWait(true);
            else if (P.spoken) afterSpoken();
            else narrate();
            ui();
        };
        const pause = () => {
            if (!P.playing) return;
            P.playing = false;
            P.tok++;
            clearTimers();
            Voice.cancel();
            holdWait();
            if (!P.spoken) P.acc += performance.now() - P.t0;
            anims((a) => a.pause());
            clearInterval(P.ticker);
            ui();
        };
        const toggle = () => (P.playing ? pause() : play());
        const seek = (i) => {
            i = Math.max(0, Math.min(v.beats.length - 1, i));
            P.tok++;
            clearTimers();
            Voice.cancel();
            P.waiting = false;
            if (P.ended) {
                P.ended = false;
                endEl.hidden = true;
            }
            P.started = true;
            const b = v.beats[i];
            renderScene(b.s, b.k, false);
            P.i = i;
            P.acc = 0;
            P.t0 = performance.now();
            if (P.playing) run(i);
            else {
                instant(() => safeAct(b.act));
                P.spoken = false;
                caption(i);
            }
            ui();
        };
        const restart = () => {
            P.ended = false;
            endEl.hidden = true;
            P.started = true;
            P.playing = true;
            startTicker();
            P.si = -1;
            run(0);
            ui();
        };
        const nextSection = () => {
            try {
                const secs = typeof NOTES !== 'undefined' && NOTES[v.topic] ? Object.keys(NOTES[v.topic]) : [];
                const i = secs.indexOf(v.section);
                return i >= 0 && i + 1 < secs.length ? secs[i + 1] : null;
            } catch (e) { return null; }
        };
        const finish = () => {
            clearTimers();
            clearInterval(P.ticker);
            P.playing = false;
            P.ended = true;
            P.tok++;
            const w = watched();
            const id = `${v.topic}|${v.section}`;
            const first = !(w[id] && w[id].done);
            w[id] = Object.assign(w[id] || {}, { done: 1, at: Date.now() });
            saveWatched(w);
            if (first) {
                addXP(XP.watch);
                sound('levelup');
                banner(`🎬 Video watched: ${v.section} · +${XP.watch} XP`);
            }
            const nxt = nextSection();
            endEl.innerHTML = `
                <div class="vl-end-box">
                    <div class="vl-end-ic">${ico('circle-check')}</div>
                    <div class="vl-end-h">Video complete${first ? ` <span>+${XP.watch} XP</span>` : ''}</div>
                    <div class="vl-end-btns">
                        <button type="button" class="vl-end-btn" data-vl="again">${ico('rotate-right')} Watch again</button>
                        ${document.querySelector('#notes-container .ss-practice') ? `<button type="button" class="vl-end-btn" data-vl="practise">${ico('gamepad')} Practise it</button>` : ''}
                        ${nxt ? `<button type="button" class="vl-end-btn main" data-vl="nextvid">Next video: ${esc(nxt)} ${ico('arrow-right')}</button>` : ''}
                    </div>
                </div>`;
            endEl.hidden = false;
            if (opts.onFinish) opts.onFinish(first);
            ui();
        };

        // ----- full screen -----
        const fsOn = () => document.fullscreenElement === root || document.webkitFullscreenElement === root;
        const toggleFull = () => {
            if (fsOn()) {
                (document.exitFullscreen || document.webkitExitFullscreen).call(document);
                return;
            }
            if (P.theatre) { theatre(false); return; }
            const req = root.requestFullscreen || root.webkitRequestFullscreen;
            const can = document.fullscreenEnabled || document.webkitFullscreenEnabled;
            if (req && can) {
                try {
                    const r = req.call(root);
                    if (r && r.catch) r.catch(() => theatre(true));
                } catch (e) { theatre(true); }
            } else theatre(true);
        };
        const theatre = (on) => {
            P.theatre = on;
            root.classList.toggle('vl-theatre', on);
            document.documentElement.classList.toggle('vl-lock', on);
            fit();
        };
        const onFs = () => {
            root.classList.toggle('vl-full', fsOn());
            $('[data-vl="full"]').innerHTML = ico(fsOn() || P.theatre ? 'compress' : 'expand');
            fit();
        };

        // ----- sizing -----
        const fit = () => {
            if (P.dead) return;
            const full = fsOn() || P.theatre;
            root.classList.toggle('vl-big-mode', full);
            const narrow = full ? screenEl.clientWidth / Math.max(1, screenEl.clientHeight) < 0.95 : root.clientWidth < 560;
            if (narrow !== S.narrow) {
                S.narrow = narrow;
                root.classList.toggle('narrow', narrow);
                if (P.si >= 0) {
                    const b = v.beats[P.i];
                    renderScene(P.started ? b.s : 0, P.started ? b.k + 1 : 2, false);
                }
            }
            const W = narrow ? 720 : 1280;
            const H = narrow ? 900 : 720;
            const sw = screenEl.clientWidth;
            const sh = screenEl.clientHeight;
            scale = full ? Math.min(sw / W, sh / H) : sw / W;
            stage.style.width = `${W}px`;
            stage.style.height = `${H}px`;
            stage.style.transform = `scale(${scale})`;
            stage.style.left = full ? `${(sw - W * scale) / 2}px` : '0px';
            stage.style.top = full ? `${(sh - H * scale) / 2}px` : '0px';
        };

        // ----- menu (voices) -----
        const buildMenu = () => {
            const vs = Voice.list();
            const cur = Voice.pick();
            menu.innerHTML = `
                <label class="vl-menu-row"><span>Voice</span>
                    <select data-vl-voice ${vs.length ? '' : 'disabled'}>${vs.length ? vs.map((x) => `<option value="${esc(x.voiceURI)}" ${cur && cur.voiceURI === x.voiceURI ? 'selected' : ''}>${esc(x.name)} (${esc(x.lang)})</option>`).join('') : '<option>No English voice found</option>'}</select>
                </label>
                <div class="vl-menu-row"><span>Speed</span><div class="vl-menu-speeds">${SPEEDS.map((s) => `<button type="button" data-vl-speed="${s}" class="${s === prefs.speed ? 'on' : ''}">${s}×</button>`).join('')}</div></div>
                <div class="vl-menu-note">The narration uses your device's own voices. You can add better voices in your device's speech settings.</div>`;
        };
        const setSpeed = (s) => {
            prefs.speed = s;
            savePrefs();
            setK();
            if (P.playing && !P.spoken && !P.waiting) { Voice.cancel(); narrate(); }
            if (!menu.hidden) buildMenu();
            ui();
        };

        // ----- events -----
        const on = (el, ev, fn, o) => {
            el.addEventListener(ev, fn, o);
            offs.push(() => el.removeEventListener(ev, fn, o));
        };
        const offs = [];
        on(root, 'click', (e) => {
            const seekEl = e.target.closest('[data-seek]');
            if (seekEl) {
                seek(+seekEl.dataset.seek);
                return;
            }
            const sp = e.target.closest('[data-vl-speed]');
            if (sp) { setSpeed(+sp.dataset.vlSpeed); return; }
            const b = e.target.closest('[data-vl]');
            if (!b) {
                if (e.target.closest('.vl-stage')) toggle();
                return;
            }
            const act = b.dataset.vl;
            if (act === 'toggle') toggle();
            else if (act === 'prev') seek(P.started && !P.spoken && now() - v.starts[P.i] > 1500 ? P.i : P.i - 1);
            else if (act === 'next') { if (P.i + 1 < v.beats.length) seek(P.i + 1); else finish(); }
            else if (act === 'speed') setSpeed(SPEEDS[(SPEEDS.indexOf(prefs.speed) + 1) % SPEEDS.length] || 1);
            else if (act === 'cc') { prefs.cc = !prefs.cc; savePrefs(); ui(); }
            else if (act === 'voice') {
                if (!Voice.ok) { toast('This browser has no voice, so captions are on.'); prefs.cc = true; ui(); return; }
                prefs.muted = !prefs.muted;
                if (!prefs.muted) Voice.reset();
                savePrefs();
                if (P.playing && !P.spoken && !P.waiting) { P.tok++; Voice.cancel(); clearTimers(); narrate(); }
                ui();
            } else if (act === 'menu') {
                menu.hidden = !menu.hidden;
                b.setAttribute('aria-expanded', String(!menu.hidden));
                if (!menu.hidden) buildMenu();
            } else if (act === 'full') toggleFull();
            else if (act === 'close') { if (opts.onClose) opts.onClose(); }
            else if (act === 'again') restart();
            else if (act === 'practise') {
                if (fsOn()) toggleFull(); else if (P.theatre) theatre(false);
                const pr = document.querySelector('#notes-container .ss-practice');
                if (pr) pr.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else if (act === 'nextvid') { if (opts.onNext) opts.onNext(); }
        });
        on(menu, 'change', (e) => {
            if (e.target.matches('[data-vl-voice]')) {
                prefs.voice = e.target.value;
                savePrefs();
                Voice.reset();
                if (P.playing && !P.spoken && !P.waiting) { P.tok++; Voice.cancel(); clearTimers(); narrate(); }
                ui();
            }
        });
        // progress bar: click, drag and keys
        const timeAt = (clientX) => {
            const r = prog.getBoundingClientRect();
            return Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width))) * v.total;
        };
        const beatAt = (t) => {
            let i = 0;
            while (i + 1 < v.starts.length && v.starts[i + 1] <= t) i++;
            return i;
        };
        let dragging = false;
        on(prog, 'pointerdown', (e) => {
            dragging = true;
            try { prog.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            seek(beatAt(timeAt(e.clientX)));
        });
        on(prog, 'pointermove', (e) => {
            const t = timeAt(e.clientX);
            const b = v.beats[beatAt(t)];
            tip.textContent = `${fmtTime(t)} · ${v.scenes[b.s].h}`;
            tip.style.left = `${(t / v.total) * 100}%`;
            if (dragging) {
                const i = beatAt(t);
                if (i !== P.i) seek(i);
            }
        });
        on(prog, 'pointerup', () => { dragging = false; });
        on(prog, 'pointercancel', () => { dragging = false; });
        on(root, 'keydown', (e) => {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.target.matches('select, input, textarea')) return;
            const k = e.key;
            const onButton = e.target.matches('button, summary, [data-seek]');
            let used = true;
            if ((k === ' ' || k === 'Spacebar') && !onButton) { e.preventDefault(); toggle(); }
            else if (k === 'k' || k === 'K') toggle();
            else if (k === 'ArrowLeft' || k === 'j' || k === 'J') { e.preventDefault(); seek(P.i - 1); }
            else if (k === 'ArrowRight' || k === 'l' || k === 'L') { e.preventDefault(); if (P.i + 1 < v.beats.length) seek(P.i + 1); }
            else if (k === 'c' || k === 'C') { prefs.cc = !prefs.cc; savePrefs(); ui(); }
            else if (k === 'm' || k === 'M') root.querySelector('[data-vl="voice"]').click();
            else if (k === 'f' || k === 'F') toggleFull();
            else if (k === 'Escape' && P.theatre) theatre(false);
            else if (/^[1-4]$/.test(k)) answer(+k - 1);
            else used = false;
            // the site's own one-key shortcuts (C, L ...) must not also fire while the player has focus
            if (used) e.stopPropagation();
        });
        on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
        on(document, 'fullscreenchange', onFs);
        on(document, 'webkitfullscreenchange', onFs);
        let ro = null;
        if (typeof ResizeObserver === 'function') {
            ro = new ResizeObserver(() => fit());
            ro.observe(root);
            ro.observe(screenEl);
        } else on(window, 'resize', fit);

        // poster: the title card, complete
        fit();
        renderScene(0, 2, false);
        caption(0);
        ui();

        const destroy = () => {
            if (P.dead) return;
            pause();
            P.dead = true;
            Voice.cancel();
            clearTimers();
            clearInterval(P.ticker);
            offs.forEach((f) => f());
            if (ro) ro.disconnect();
            if (fsOn()) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* ignore */ } }
            document.documentElement.classList.remove('vl-lock');
            root.remove();
        };
        return {
            root, play, pause, toggle, seek, destroy, finish,
            focus: () => { try { root.focus({ preventScroll: true }); } catch (e) { /* ignore */ } },
            state: () => ({ i: P.i, scene: P.si, playing: P.playing, ended: P.ended, waiting: P.waiting, narrow: S.narrow, beats: v.beats.length, total: v.total, time: now() })
        };
    };

    // ---------- The card in each Learn section ----------
    let active = null;
    let autoNext = false;

    const cardHTML = (topic, section, v) => {
        const meta = (typeof getTopicById === 'function' && getTopicById(topic)) || {};
        return `
            <button type="button" class="vl-card-btn" aria-label="Play the video lesson: ${esc(section)}">
                <span class="vl-card-thumb" style="--c:${esc(meta.color || '#6366f1')}" aria-hidden="true">
                    <span class="vl-card-thumb-bg">${ico(TOPIC_ICON[topic] || 'book-open')}</span>
                    <span class="vl-card-thumb-k">${ico(TOPIC_ICON[topic] || 'book-open')} ${esc(meta.name || '')}</span>
                    <span class="vl-card-thumb-t">${esc(section)}</span>
                    <span class="vl-card-play">${ico('play')}</span>
                </span>
                <span class="vl-card-info">
                    <span class="vl-card-kicker">${ico('circle-play')} Video lesson${v ? ` · ${fmtMin(v.total)}` : ''}</span>
                    <span class="vl-card-title">Watch it explained</span>
                    <span class="vl-card-tags"><span>Animated</span><span>Narrated</span><span>Captions</span><span>Quiz inside</span></span>
                </span>
                ${isWatched(topic, section) ? `<span class="vl-card-done">${ico('check')} Watched</span>` : ''}
            </button>`;
    };

    const stop = () => {
        if (!active) return;
        const a = active;
        active = null;
        a.p.destroy();
        if (a.card && a.card.isConnected) {
            a.card.classList.remove('open');
            a.card.innerHTML = cardHTML(a.topic, a.section, a.v);
        }
    };

    const open = (card, topic, section, v) => {
        stop();
        card.classList.add('open');
        card.classList.remove('wait');
        card.innerHTML = '';
        const p = createPlayer(card, v, {
            onClose: () => {
                stop();
                const btn = card.querySelector('.vl-card-btn');
                if (btn) btn.focus({ preventScroll: true });
            },
            onNext: () => {
                autoNext = true;
                stop();
                if (typeof LearnView !== 'undefined' && LearnView.nextSubtopic) LearnView.nextSubtopic();
                autoNext = false;
            }
        });
        active = { p, card, topic, section, v };
        p.play();
        p.focus();
        return p;
    };

    const onSection = (container, topic, section) => {
        stop();
        if (!FILES[topic] || !container) return;
        const art = container.querySelector('.notes-content');
        if (!art) return;
        const anchor = art.querySelector('[data-ss-bar]') || art.querySelector('.notes-breadcrumb');
        const card = document.createElement('section');
        card.className = 'vl-card';
        card.setAttribute('aria-label', 'Video lesson');
        card.innerHTML = cardHTML(topic, section, null);
        if (anchor) anchor.insertAdjacentElement('afterend', card);
        else art.prepend(card);
        const want = autoNext;
        let video = null;
        let pending = false;
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.vl-card-btn')) return;
            Voice.unlock();
            if (video) open(card, topic, section, video);
            else {
                pending = true;
                card.classList.add('wait');
            }
        });
        const ready = () => {
            if (!card.isConnected) return;
            video = compile(topic, section);
            if (!video) { card.remove(); return; }
            if (!card.classList.contains('open')) card.innerHTML = cardHTML(topic, section, video);
            if (pending || want) open(card, topic, section, video);
        };
        if (loaded[FILES[topic]]) ready();
        else load(topic).then((ok) => { if (ok) ready(); else card.remove(); });
    };

    const count = () => Object.keys(LIB).length;

    return {
        add, load, compile, onSection, stop, isWatched, count, speech,
        createPlayer,
        _active: () => active && active.p,
        _voice: Voice,
        _prefs: prefs
    };
})();
