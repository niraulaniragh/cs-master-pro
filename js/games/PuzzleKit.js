/**
 * PuzzleKit.js - shared engine for the skill games
 * (Bit Flip, Logic Lab, Sort & Seek, Trace Race and Fact or Fake).
 *
 * The arcade games draw on a canvas. These are built from ordinary buttons and
 * text, so they work with a mouse, a keyboard, a touch screen or a screen
 * reader. Each game only describes its rounds; the kit does the rest: the game
 * window, score, combo, lives, a timer for each round, levels, the start /
 * pause / results screens, XP, records and daily quests (through GameJuice)
 * and progress tracking.
 *
 * def = {
 *   id, key, title, icon, color, tagline, howTo: [html], keys, touch,
 *   modes: [{ id, label, note }]   optional choice on the start screen
 *   learn(g) -> { topic, section } optional "Revise the notes" button on the results
 *   subtitle(g) -> text            optional line under the tagline on the start screen
 *   levelName(level, g)            optional text for the level-up banner
 *   setup(g)                       a run starts
 *   round(g)                       draw the next round into g.stage
 *   onKey(g, event)                a key pressed while a round is being played
 *   timeout(g)                     the round's timer ran out
 * }
 * Inside a round the game calls g.win({...}) or g.lose({...}) once it is decided.
 */
const PuzzleKit = (() => {
    'use strict';

    const MAX_XP_PER_RUN = 400;
    const LEVEL_EVERY = 4;
    const MODES_KEY = 'csmaster_puzzle_modes';
    const STATS_KEY = 'csmaster_puzzle_stats';

    // ---------- helpers ----------
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };
    const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const sfx = (type) => { try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play(type); } catch (e) { /* sound is optional */ } };
    const calm = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const juice = (fn) => {
        try { if (typeof GameJuice !== 'undefined') return fn(GameJuice); } catch (e) { /* optional */ }
        return undefined;
    };
    const toast = (msg, type = 'success') => { try { if (typeof Toast !== 'undefined' && Toast.show) Toast.show(msg, type); } catch (e) { /* optional */ } };
    const read = (key, fallback) => {
        try {
            const v = JSON.parse(localStorage.getItem(key));
            return v === null || v === undefined ? fallback : v;
        } catch (e) { return fallback; }
    };
    const write = (key, value) => {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
    };

    /**
     * Four answer choices: the right one and three different wrong ones,
     * shuffled. more() is asked for extra wrong ones if the list runs short.
     * Returns { options: [text x4], answer: index of the right one }.
     */
    const choices = (right, wrongs = [], more = null) => {
        const r = String(right);
        const list = [];
        const add = (w) => {
            const t = String(w);
            if (t && t !== r && !list.includes(t) && list.length < 3) list.push(t);
        };
        shuffle(wrongs.slice()).forEach(add);
        for (let i = 0; i < 40 && list.length < 3 && more; i++) add(more());
        const options = shuffle([r, ...list]);
        return { options, answer: options.indexOf(r) };
    };

    const totals = () => {
        const all = read(STATS_KEY, {}) || {};
        return Object.values(all).reduce((acc, s) => {
            acc.played += Number(s && s.played) || 0;
            acc.xp += Number(s && s.xp) || 0;
            return acc;
        }, { played: 0, xp: 0 });
    };

    // ---------- one game ----------
    const create = (def) => {
        let modal = null;
        let els = {};
        let listeners = [];
        let timers = [];
        let raf = 0;
        let lastTs = 0;
        let returnFocus = null;
        const levelEvery = def.levelEvery || LEVEL_EVERY;
        const modes = def.modes || [];

        const g = {
            state: 'closed', def,
            esc, shuffle, randInt, pick, choices, calm,
            score: 0, lives: 0, maxLives: def.lives || 3, streak: 0, bestStreak: 0, correct: 0, wrong: 0,
            level: 1, round: 0, mode: modes.length ? modes[0].id : null, q: null,
            locked: false, waiting: false, finished: false, data: {},
            timer: { on: false, total: 0, left: 0 }
        };

        const on = (target, type, fn, opts) => {
            target.addEventListener(type, fn, opts);
            listeners.push([target, type, fn, opts]);
        };
        // Timers that die with the window
        const after = (ms, fn) => {
            const id = setTimeout(() => {
                timers = timers.filter(t => t !== id);
                if (modal) fn();
            }, ms);
            timers.push(id);
            return id;
        };
        const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
        g.after = after;

        const savedMode = () => {
            const m = (read(MODES_KEY, {}) || {})[def.key];
            return modes.some(x => x.id === m) ? m : (modes[0] ? modes[0].id : null);
        };
        const saveMode = (m) => {
            const all = read(MODES_KEY, {}) || {};
            all[def.key] = m;
            write(MODES_KEY, all);
        };
        const best = () => juice(J => (J.records()[def.key] || {}).best) || 0;

        // ----- window -----
        const build = () => {
            modal = document.createElement('div');
            modal.id = def.id;
            modal.className = 'game-modal pz-modal active';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-label', def.title);
            modal.style.setProperty('--pz', def.color);
            modal.innerHTML = `
                <div class="pz-window">
                    <header class="pz-top">
                        <div class="pz-title"><span class="pz-title-ico" aria-hidden="true">${def.icon}</span><span>${esc(def.title)}</span></div>
                        <div class="pz-hud">
                            <div class="pz-stat"><span>Score</span><b data-hud="score">0</b></div>
                            <div class="pz-stat pz-combo" data-hud="combo" hidden><span>Combo</span><b data-hud="mult">×2</b></div>
                            <div class="pz-stat pz-level"><span>Level</span><b data-hud="level">1</b></div>
                            <div class="pz-lives" data-hud="lives" role="img" aria-label="Lives"></div>
                        </div>
                        <div class="pz-top-btns">
                            <button type="button" class="pz-icon-btn" data-act="pause" aria-label="Pause" title="Pause (P)" disabled>❚❚</button>
                            <button type="button" class="pz-icon-btn" data-act="close" aria-label="Close game" title="Close (Esc)">✕</button>
                        </div>
                    </header>
                    <div class="pz-main">
                        <div class="pz-timer" data-hud="timerwrap" aria-hidden="true"><i data-hud="timer"></i></div>
                        <div class="pz-body">
                            <div class="pz-prompt" data-el="prompt" aria-live="polite"></div>
                            <div class="pz-stage" data-el="stage"></div>
                            <div class="pz-feedback" data-el="feedback" aria-live="polite"></div>
                        </div>
                        <div class="pz-overlay" data-el="overlay" hidden></div>
                    </div>
                </div>`;
            document.body.appendChild(modal);
            document.body.classList.add('puzzle-open');
            const $ = (sel) => modal.querySelector(sel);
            els = {
                score: $('[data-hud="score"]'), combo: $('[data-hud="combo"]'), mult: $('[data-hud="mult"]'),
                level: $('[data-hud="level"]'), lives: $('[data-hud="lives"]'),
                timerWrap: $('[data-hud="timerwrap"]'), timer: $('[data-hud="timer"]'),
                prompt: $('[data-el="prompt"]'), stage: $('[data-el="stage"]'), feedback: $('[data-el="feedback"]'),
                overlay: $('[data-el="overlay"]'), pause: $('[data-act="pause"]'), body: $('.pz-body')
            };
            g.stage = els.stage;
            g.modal = modal;
        };

        const multiplier = () => Math.min(4, 1 + Math.floor(g.streak / 4));
        g.multiplier = multiplier;

        let shownLives = -1;
        const hud = () => {
            if (!modal) return;
            els.score.textContent = g.score.toLocaleString();
            els.level.textContent = String(g.level);
            const m = multiplier();
            els.combo.hidden = m < 2;
            els.mult.textContent = `×${m}`;
            if (shownLives !== g.lives) {
                shownLives = g.lives;
                els.lives.innerHTML = Array.from({ length: g.maxLives }, (_, i) => `<i class="${i < g.lives ? 'on' : ''}">♥</i>`).join('');
                els.lives.setAttribute('aria-label', `${g.lives} of ${g.maxLives} lives left`);
            }
        };

        // ----- the round timer -----
        const drawTimer = () => {
            if (!els.timer) return;
            const f = g.timer.total ? Math.max(0, g.timer.left / g.timer.total) : 0;
            els.timer.style.transform = `scaleX(${f.toFixed(4)})`;
            const low = g.timer.on && f < 0.25;
            if (els.timerWrap.classList.contains('low') !== low) els.timerWrap.classList.toggle('low', low);
        };
        g.startTimer = (seconds) => {
            g.timer = { on: true, total: seconds, left: seconds };
            els.timerWrap.classList.add('on');
            drawTimer();
        };
        g.stopTimer = () => { g.timer.on = false; };
        g.timeFrac = () => (g.timer.total ? Math.max(0, g.timer.left / g.timer.total) : 0);

        const frame = (ts) => {
            raf = requestAnimationFrame(frame);
            const dt = Math.min(0.25, Math.max(0, (ts - lastTs) / 1000));
            lastTs = ts;
            if (g.state === 'playing' && g.timer.on && !g.locked) {
                g.timer.left -= dt;
                if (g.timer.left <= 0) {
                    g.timer.left = 0;
                    g.timer.on = false;
                    drawTimer();
                    try {
                        if (def.timeout) def.timeout(g);
                        else g.lose({ note: '⏰ Time\'s up!' });
                    } catch (e) { console.error(`${def.title}: timeout failed`, e); }
                    return;
                }
                drawTimer();
            }
        };

        // ----- text above and below the round -----
        g.prompt = (html) => { if (els.prompt) els.prompt.innerHTML = html || ''; };
        g.feedback = (html = '', kind = '') => {
            if (!els.feedback) return;
            els.feedback.className = `pz-feedback ${kind}`;
            els.feedback.innerHTML = html;
        };

        const shake = () => {
            if (calm() || !els.stage || !els.stage.animate) return;
            els.stage.animate([
                { transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' },
                { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }
            ], { duration: 320, easing: 'ease-out' });
        };

        const track = (q, ok, o, gained) => {
            juice(J => J.answered(q || null, ok, {
                el: o.el, points: ok ? gained : 0, chosen: o.chosen, quiet: true, noFx: !!o.noFx, game: def.key
            }));
            if (q && q.id !== undefined && q.id !== null && !q.generated) {
                try { if (typeof SRSSystem !== 'undefined' && SRSSystem.recordAnswer) SRSSystem.recordAnswer(q.id, ok); } catch (e) { /* optional */ }
            }
        };

        /** The round is solved. o: { points, el, note, q, delay } */
        g.win = (o = {}) => {
            if (g.state !== 'playing' || g.locked) return 0;
            g.locked = true;
            g.timer.on = false;
            const base = o.points ?? 100;
            const bonus = g.timer.total ? Math.round(base * 0.5 * g.timeFrac()) : 0;
            g.streak++;
            g.bestStreak = Math.max(g.bestStreak, g.streak);
            const m = multiplier();
            const gained = Math.round((base + bonus) * m);
            g.score += gained;
            g.correct++;
            track(o.q || g.q, true, o, gained);
            const levelUp = g.correct % levelEvery === 0;
            sfx(g.streak % 5 === 0 ? 'combo' : 'correct');
            g.feedback(`<div class="pz-fb-main"><span class="pz-fb-ico" aria-hidden="true">✓</span><span>${o.note || 'Correct!'}</span><b class="pz-fb-pts">+${gained.toLocaleString()}${m > 1 ? ` <small>×${m}</small>` : ''}</b></div>`, 'good');
            if (levelUp) {
                g.level++;
                after(300, () => {
                    sfx('levelup');
                    juice(J => J.banner(def.levelName ? def.levelName(g.level, g) : `⬆️ Level ${g.level}`));
                });
            } else if ([5, 10, 15, 20, 30].includes(g.streak)) {
                after(250, () => juice(J => J.banner(g.streak >= 10 ? `👑 ${g.streak} in a row!` : `🔥 ${g.streak} in a row!`)));
            }
            hud();
            after(o.delay ?? (levelUp ? 1500 : 950), nextRound);
            return gained;
        };

        /** The round is lost. o: { note, explain (html), el, q, chosen } - waits for "Next" */
        g.lose = (o = {}) => {
            if (g.state !== 'playing' || g.locked) return;
            g.locked = true;
            g.timer.on = false;
            g.streak = 0;
            g.wrong++;
            g.lives = Math.max(0, g.lives - 1);
            track(o.q || g.q, false, o, 0);
            sfx('wrong');
            shake();
            hud();
            const last = g.lives <= 0;
            g.waiting = true;
            g.feedback(`
                <div class="pz-fb-main"><span class="pz-fb-ico" aria-hidden="true">✗</span><span>${o.note || 'Not quite.'}</span></div>
                ${o.explain ? `<div class="pz-fb-explain">${o.explain}</div>` : ''}
                <button type="button" class="pz-btn primary pz-next" data-act="next">${last ? 'See results' : 'Next'} <span aria-hidden="true">▶</span></button>`, 'bad');
            const btn = els.feedback.querySelector('.pz-next');
            if (btn) {
                try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
                // Keep the explanation and the button in view on small screens
                try { btn.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); } catch (e) { /* ignore */ }
            }
        };

        const proceed = () => {
            if (!g.waiting || g.state !== 'playing') return;
            g.waiting = false;
            if (g.lives <= 0) gameOver();
            else nextRound();
        };
        g.next = proceed;

        const nextRound = () => {
            if (!modal || g.state !== 'playing') return;
            g.locked = false;
            g.waiting = false;
            g.round++;
            g.q = null;
            g.timer = { on: false, total: 0, left: 0 };
            els.timerWrap.classList.remove('on', 'low');
            drawTimer();
            g.feedback('');
            if (els.body) els.body.scrollTop = 0;
            try {
                def.round(g);
            } catch (e) {
                console.error(`${def.title}: could not make a round`, e);
                g.locked = true;
                g.waiting = true;
                g.feedback(`<div class="pz-fb-main"><span>That round could not be made.</span></div><button type="button" class="pz-btn primary pz-next" data-act="next">Try another <span aria-hidden="true">▶</span></button>`, 'bad');
            }
        };

        // ----- screens -----
        const overlay = (html, cls = '') => {
            if (!els.overlay) return;
            els.overlay.className = `pz-overlay ${cls}`;
            els.overlay.innerHTML = html;
            els.overlay.hidden = !html;
            if (html) {
                els.overlay.scrollTop = 0;
                const f = els.overlay.querySelector('[data-autofocus]');
                if (f) { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
            }
        };

        const setState = (s) => {
            g.state = s;
            if (modal) modal.dataset.state = s;
            if (els.pause) {
                els.pause.disabled = !(s === 'playing' || s === 'paused');
                els.pause.textContent = s === 'paused' ? '▶' : '❚❚';
                els.pause.setAttribute('aria-label', s === 'paused' ? 'Resume' : 'Pause');
            }
        };

        const showMenu = () => {
            setState('menu');
            g.timer = { on: false, total: 0, left: 0 };
            if (els.timerWrap) els.timerWrap.classList.remove('on', 'low');
            g.prompt('');
            g.feedback('');
            if (els.stage) els.stage.innerHTML = '';
            const b = best();
            const current = g.mode || savedMode();
            overlay(`
                <div class="pz-screen">
                    <div class="pz-hero-ico" aria-hidden="true">${def.icon}</div>
                    <h2>${esc(def.title)}</h2>
                    <p class="pz-tagline">${esc(def.tagline)}</p>
                    ${def.subtitle && def.subtitle(g) ? `<p class="pz-sub">${esc(def.subtitle(g))}</p>` : ''}
                    <ul class="pz-howto">${def.howTo.map(li => `<li>${li}</li>`).join('')}</ul>
                    ${modes.length ? `
                        <fieldset class="pz-modes">
                            <legend>What do you want to practise?</legend>
                            <div class="pz-mode-list">
                                ${modes.map(m => `
                                    <label class="pz-mode">
                                        <input type="radio" name="pz-mode" value="${esc(m.id)}" ${m.id === current ? 'checked' : ''}>
                                        <span><b>${esc(m.label)}</b><small>${esc(m.note)}</small></span>
                                    </label>`).join('')}
                            </div>
                        </fieldset>` : ''}
                    <div class="pz-controls">
                        <span><b>Keyboard</b>${esc(def.keys)}</span>
                        <span><b>Touch</b>${esc(def.touch)}</span>
                    </div>
                    ${b ? `<div class="pz-best">Your best: <b>${b.toLocaleString()}</b></div>` : ''}
                    <button type="button" class="pz-btn primary" data-act="start" data-autofocus>▶ Play</button>
                </div>`);
        };

        const showPause = () => {
            overlay(`
                <div class="pz-screen small">
                    <h2>Paused</h2>
                    <p class="pz-tagline">Score ${g.score.toLocaleString()} · ${g.correct} right · level ${g.level}</p>
                    <div class="pz-btns">
                        <button type="button" class="pz-btn primary" data-act="resume" data-autofocus>▶ Resume</button>
                        <button type="button" class="pz-btn" data-act="start">↻ Restart</button>
                        <button type="button" class="pz-btn" data-act="close">Quit</button>
                    </div>
                </div>`, 'dim');
        };

        const showOver = (res) => {
            const answered = g.correct + g.wrong;
            const acc = answered ? Math.round(g.correct / answered * 100) : 0;
            const learn = def.learn ? def.learn(g) : null;
            overlay(`
                <div class="pz-screen results">
                    <div class="pz-over-label">${res.isBest && g.prevBest ? '🏆 New best score!' : 'Game over'}</div>
                    <div class="pz-final">${g.score.toLocaleString()}</div>
                    <div class="pz-results">
                        <div><b>${g.correct}</b><span>Right</span></div>
                        <div><b>${acc}%</b><span>Accuracy</span></div>
                        <div><b>${g.level}</b><span>Level</span></div>
                        <div class="xp"><b>+${res.xp}</b><span>XP earned</span></div>
                    </div>
                    ${juice(J => J.reviewHTML()) || ''}
                    <div class="pz-btns">
                        <button type="button" class="pz-btn primary" data-act="start" data-autofocus>↻ Play again</button>
                        ${modes.length > 1 ? '<button type="button" class="pz-btn" data-act="menu">☰ Change mode</button>' : ''}
                        ${learn ? `<button type="button" class="pz-btn" data-act="learn">📖 Revise ${esc(learn.label || 'the notes')}</button>` : ''}
                        <button type="button" class="pz-btn" data-act="close">Close</button>
                    </div>
                </div>`, 'dim');
        };

        // ----- a run -----
        const finishRun = () => {
            if (g.finished) return g.result;
            g.finished = true;
            g.timer.on = false;
            const answered = g.correct + g.wrong;
            const xp = Math.min(MAX_XP_PER_RUN, g.correct * 10 + (g.level - 1) * 5 + (g.bestStreak >= 5 ? 20 : 0) + (g.bestStreak >= 10 ? 30 : 0));
            if (xp > 0 && typeof AppState !== 'undefined' && AppState.addXP) {
                try { AppState.addXP(xp); } catch (e) { console.warn(`${def.title}: could not add XP`, e); }
            }
            try {
                if (answered > 0 && typeof StreakSystem !== 'undefined' && StreakSystem.recordActivity) {
                    StreakSystem.recordActivity('question', answered);
                    if (g.correct > 0) StreakSystem.recordActivity('correct', g.correct);
                }
            } catch (e) { /* optional */ }
            const stats = read(STATS_KEY, {}) || {};
            const s = stats[def.key] || { played: 0, xp: 0 };
            s.played = (Number(s.played) || 0) + 1;
            s.xp = (Number(s.xp) || 0) + xp;
            stats[def.key] = s;
            write(STATS_KEY, stats);
            juice(J => J.finish({ score: g.score, quietBest: true }));
            const isBest = g.score > 0 && g.score > (g.prevBest || 0);
            g.result = { xp, isBest, best: Math.max(g.prevBest || 0, g.score) };
            return g.result;
        };

        // Leaving or restarting mid-run still saves what was earned
        const saveMidRun = () => {
            const mid = (g.state === 'playing' || g.state === 'paused') && !g.finished && (g.correct + g.wrong) > 0;
            if (!mid) return null;
            const res = finishRun();
            if (res && res.xp > 0) toast(`+${res.xp} XP saved from ${def.title}`, 'success');
            return res;
        };

        const startRun = () => {
            if (!modal) return;
            saveMidRun();
            clearTimers();
            const chosen = modal.querySelector('input[name="pz-mode"]:checked');
            if (chosen) { g.mode = chosen.value; saveMode(g.mode); }
            Object.assign(g, {
                score: 0, lives: g.maxLives, streak: 0, bestStreak: 0, correct: 0, wrong: 0, level: 1, round: 0,
                q: null, locked: false, waiting: false, finished: false, result: null, data: {}
            });
            shownLives = -1;
            g.prevBest = best();
            if (def.setup) def.setup(g);
            juice(J => J.begin(def.key));
            overlay('');
            setState('playing');
            hud();
            sfx('start');
            lastTs = performance.now();
            nextRound();
        };

        const gameOver = () => {
            if (!modal || g.state === 'over') return;
            const res = finishRun();
            setState('over');
            g.timer = { on: false, total: 0, left: 0 };
            els.timerWrap.classList.remove('on', 'low');
            sfx(res.isBest && g.prevBest ? 'victory' : 'defeat');
            if (res.isBest && g.prevBest) after(300, () => juice(J => { J.banner('🏆 New personal best!'); J.confetti(); }));
            showOver(res);
        };

        const pause = () => {
            if (g.state !== 'playing') return;
            setState('paused');
            showPause();
        };
        const resume = () => {
            if (g.state !== 'paused') return;
            overlay('');
            setState('playing');
            lastTs = performance.now();
            const next = els.feedback && els.feedback.querySelector('.pz-next');
            if (next) { try { next.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
        };

        const revise = () => {
            const learn = def.learn ? def.learn(g) : null;
            api.close();
            if (learn && typeof Router !== 'undefined' && Router.navigate) {
                Router.navigate('learn', learn.section ? { topic: learn.topic, subtopic: learn.section } : { topic: learn.topic });
            }
        };

        // ----- input -----
        const onClick = (e) => {
            const btn = e.target.closest('[data-act]');
            if (!btn || !modal || !modal.contains(btn)) return;
            const act = btn.dataset.act;
            if (act === 'start') startRun();
            else if (act === 'resume') resume();
            else if (act === 'pause') (g.state === 'paused' ? resume() : pause());
            else if (act === 'close') api.close();
            else if (act === 'next') proceed();
            else if (act === 'menu') showMenu();
            else if (act === 'learn') revise();
        };

        const onControl = (e) => !!(e.target && e.target.closest && e.target.closest('button, a, textarea, select, input[type="text"]'));

        const onKeyDown = (e) => {
            if (!modal) return;
            if (typeof Ask !== 'undefined' && Ask.isOpen()) return; // a site dialog is on top
            if (!modal.isConnected) { api.close(); return; } // never keep the keyboard after the window has gone
            // Keys belong to the game while its window is open: stop site shortcuts seeing them
            e.stopPropagation();
            const k = e.key;
            if (k === 'Escape') {
                e.preventDefault();
                if (g.state === 'playing') pause();
                else if (g.state === 'paused') resume();
                else api.close();
                return;
            }
            if ((k === 'p' || k === 'P') && (g.state === 'playing' || g.state === 'paused')) {
                e.preventDefault();
                if (g.state === 'playing') pause(); else resume();
                return;
            }
            if (g.state === 'menu') {
                if (k === 'Enter' && !onControl(e)) { e.preventDefault(); startRun(); }
                return;
            }
            if (g.state !== 'playing') return;
            if (g.waiting) {
                if (k === 'Enter' || k === ' ' || k === 'ArrowRight') { e.preventDefault(); proceed(); }
                return;
            }
            if (!g.locked && def.onKey && !e.repeat) {
                try { def.onKey(g, e); } catch (err) { console.error(`${def.title}: key failed`, err); }
            }
        };

        const bind = () => {
            on(window, 'keydown', onKeyDown, true);
            on(modal, 'click', onClick);
            on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
            on(window, 'blur', pause);
            // The browser's Back button moves to another page: close the game (what was earned is saved)
            on(window, 'popstate', () => api.close());
        };

        // ----- public -----
        const api = {
            /** opts.mode picks a mode on the start screen (from a notes page link); g.opts keeps the rest */
            open: (opts = {}) => {
                if (modal) api.close();
                returnFocus = document.activeElement;
                g.opts = opts && typeof opts === 'object' ? { ...opts } : {};
                g.mode = opts && opts.mode && modes.some(m => m.id === opts.mode) ? opts.mode : savedMode();
                if (opts && opts.mode && g.mode === opts.mode) saveMode(g.mode);
                build();
                bind();
                shownLives = -1;
                g.lives = g.maxLives;
                hud();
                showMenu();
                lastTs = performance.now();
                raf = requestAnimationFrame(frame);
            },
            close: () => {
                if (!modal) return;
                saveMidRun();
                cancelAnimationFrame(raf);
                clearTimers();
                listeners.forEach(([t, type, fn, opts]) => t.removeEventListener(type, fn, opts));
                listeners = [];
                if (def.cleanup) { try { def.cleanup(g); } catch (e) { /* ignore */ } }
                modal.remove();
                modal = null;
                els = {};
                g.stage = null;
                g.modal = null;
                g.state = 'closed';
                document.body.classList.remove('puzzle-open');
                juice(J => J.hideWhy());
                if (returnFocus && document.contains(returnFocus) && returnFocus.focus) {
                    try { returnFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
                }
                returnFocus = null;
            },
            isOpen: () => !!modal,
            // For automated tests
            _state: () => g
        };
        return api;
    };

    return { create, totals, choices, esc, shuffle, randInt, pick };
})();
