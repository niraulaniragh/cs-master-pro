/**
 * ArcadeKit.js - Shared engine for the arcade games (Packet Runner, Byte Snake, Bug Blaster)
 *
 * Each game only describes its world: setup, update, draw and how it reacts to
 * input. The kit does the rest: the game window, the question panel, canvas
 * sizing, the game loop, keyboard and touch input, lives / score / streaks,
 * particles, the start / pause / results screens, XP, best scores and
 * progress tracking (spaced repetition and daily goals).
 *
 * Every question is answered by playing: the four options are labelled A-D and
 * colour-coded the same way in the panel and in the game world.
 */
const ArcadeKit = (() => {
    'use strict';

    const LETTERS = ['A', 'B', 'C', 'D'];
    const COLORS = ['#22d3ee', '#a78bfa', '#fbbf24', '#f472b6'];
    const FONT = '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif';
    const MAX_XP_PER_RUN = 400;

    // ---------- small helpers ----------
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const rand = (lo, hi) => lo + Math.random() * (hi - lo);
    const sfx = (type) => {
        try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play(type); } catch (e) { /* sound is optional */ }
    };
    const username = () => {
        try { return (typeof Auth !== 'undefined' && Auth.getCurrentUser && Auth.getCurrentUser()?.username) || 'Guest'; } catch (e) { return 'Guest'; }
    };
    const statsKey = () => `csmaster_arcade_stats_${username()}`;
    const readStats = () => {
        try { return JSON.parse(localStorage.getItem(statsKey()) || '{}') || {}; } catch (e) { return {}; }
    };
    const writeStats = (stats) => {
        try { localStorage.setItem(statsKey(), JSON.stringify(stats)); } catch (e) { /* storage full or blocked */ }
    };

    // ---------- questions ----------
    // Options that point at other options ("all of the above") stop making sense once shuffled
    const POINTS_AT_OTHERS = /\b(all|none) of the (above|following)\b|^(both|neither)\b|^[a-d] and [a-d]$/i;
    const questionPool = () => {
        // The question choice on the Games page (a topic, or endless calculation drills)
        const all = typeof GameJuice !== 'undefined'
            ? GameJuice.pool({ min: 20, count: 80 })
            : (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) ? QUESTIONS : []);
        return all.filter(q => q && !q.duplicateOf && Array.isArray(q.options) && q.options.length === 4
            && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4
            && String(q.question || '').trim().length > 0 && String(q.question).length <= 160
            && q.options.every(o => String(o).trim().length > 0 && String(o).length <= 70)
            && !q.options.some(o => POINTS_AT_OTHERS.test(String(o).trim())));
    };
    const makeDeck = () => {
        const pool = shuffle(questionPool());
        let i = 0;
        return {
            size: () => pool.length,
            next: () => {
                if (!pool.length) return null;
                if (i >= pool.length) { shuffle(pool); i = 0; }
                const q = pool[i++];
                const order = shuffle([0, 1, 2, 3]);
                return {
                    id: q.id,
                    topic: q.topic,
                    question: String(q.question),
                    options: order.map(k => String(q.options[k])),
                    answer: order.indexOf(q.answer),
                    explanation: String(q.explanation || ''),
                    generated: !!q.generated
                };
            }
        };
    };

    // ---------- particles and floating text ----------
    const makeFx = () => ({
        parts: [],
        floats: [],
        shake: 0,
        flash: 0,
        flashColor: '#ef4444',
        burst(x, y, color, n = 18, speed = 220) {
            for (let i = 0; i < n && this.parts.length < 500; i++) {
                const a = Math.random() * Math.PI * 2;
                const v = speed * rand(0.3, 1);
                this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.45, 0.95), age: 0, size: rand(1.5, 4), color });
            }
        },
        float(text, x, y, color = '#fff', size = 20) {
            this.floats.push({ text, x, y, color, size, age: 0, life: 1.1 });
        },
        update(dt) {
            this.shake = Math.max(0, this.shake - dt);
            this.flash = Math.max(0, this.flash - dt * 2.5);
            for (const p of this.parts) {
                p.age += dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vx *= 1 - 2.2 * dt;
                p.vy *= 1 - 2.2 * dt;
            }
            this.parts = this.parts.filter(p => p.age < p.life);
            for (const f of this.floats) { f.age += dt; f.y -= 42 * dt; }
            this.floats = this.floats.filter(f => f.age < f.life);
        },
        draw(ctx, w, h) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const p of this.parts) {
                ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            for (const f of this.floats) {
                const k = f.age / f.life;
                ctx.globalAlpha = k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3);
                ctx.font = `800 ${f.size}px ${FONT}`;
                ctx.lineWidth = 4;
                ctx.strokeStyle = 'rgba(6, 9, 19, 0.85)';
                ctx.strokeText(f.text, f.x, f.y);
                ctx.fillStyle = f.color;
                ctx.fillText(f.text, f.x, f.y);
            }
            ctx.restore();
            if (this.flash > 0) {
                ctx.save();
                ctx.globalAlpha = this.flash * 0.35;
                ctx.fillStyle = this.flashColor;
                ctx.fillRect(0, 0, w, h);
                ctx.restore();
            }
        }
    });

    // ---------- canvas drawing helpers shared by the games ----------
    const draw = {
        roundRect(ctx, x, y, w, h, r) {
            const rr = Math.max(0, Math.min(r, w / 2, h / 2));
            ctx.beginPath();
            ctx.moveTo(x + rr, y);
            ctx.arcTo(x + w, y, x + w, y + h, rr);
            ctx.arcTo(x + w, y + h, x, y + h, rr);
            ctx.arcTo(x, y + h, x, y, rr);
            ctx.arcTo(x, y, x + w, y, rr);
            ctx.closePath();
        },
        glow(ctx, color, blur) {
            ctx.shadowColor = color;
            ctx.shadowBlur = blur;
        },
        letter(ctx, text, x, y, size, color = '#fff') {
            ctx.save();
            ctx.font = `800 ${Math.max(8, size)}px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = color;
            ctx.fillText(text, x, y + size * 0.04);
            ctx.restore();
        }
    };

    // ---------- the game controller ----------
    const create = (def) => {
        const maxLives = def.lives || 3;
        let modal = null;
        let els = {};
        let rafId = 0;
        let lastTs = 0;
        let resizeObs = null;
        let listeners = [];
        let returnFocus = null;
        let pointer = null;

        const g = {
            state: 'closed', // closed | menu | countdown | playing | paused | over
            w: 0, h: 0, dpr: 1, ctx: null, t: 0, time: 0,
            score: 0, lives: maxLives, maxLives, streak: 0, bestStreak: 0, correct: 0, wrong: 0,
            q: null, missed: [], invuln: 0, ending: false, finished: false, result: null,
            fx: makeFx(), deck: null, timers: [], data: {},
            letters: LETTERS, colors: COLORS, font: FONT, draw, rand, clamp,
            isTouch: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
        };

        const on = (target, type, fn, opts) => {
            target.addEventListener(type, fn, opts);
            listeners.push([target, type, fn, opts]);
        };

        // ----- window -----
        const build = () => {
            modal = document.createElement('div');
            modal.id = def.id;
            modal.className = 'game-modal arcade-modal active';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-label', def.title);
            modal.style.setProperty('--arc', def.color);
            modal.innerHTML = `
                <div class="arc-window">
                    <header class="arc-top">
                        <div class="arc-title"><span class="arc-title-ico" aria-hidden="true">${def.icon}</span><span>${esc(def.title)}</span></div>
                        <div class="arc-hud">
                            <div class="arc-stat"><span>Score</span><b data-hud="score">0</b></div>
                            <div class="arc-stat"><span>Streak</span><b data-hud="streak">0</b></div>
                            <div class="arc-lives" data-hud="lives" role="img" aria-label="Lives"></div>
                        </div>
                        <div class="arc-top-btns">
                            <button class="arc-icon-btn" data-act="pause" aria-label="Pause" title="Pause (P)">❚❚</button>
                            <button class="arc-icon-btn arc-close" data-act="close" aria-label="Close game" title="Close">✕</button>
                        </div>
                    </header>
                    <div class="arc-body">
                        <section class="arc-question" aria-live="polite">
                            <div class="arc-q-text" data-q="text"></div>
                            <div class="arc-options" data-q="options"></div>
                        </section>
                        <div class="arc-stage">
                            <div class="arc-canvas-wrap"><canvas class="arc-canvas" aria-label="${esc(def.title)} game area"></canvas></div>
                            ${def.pad ? `<div class="arc-pad arc-pad-${def.padLayout || 'row'}">${def.pad.map(p => `<button class="arc-pad-btn" data-pad="${p.act}" aria-label="${esc(p.label)}">${p.icon}</button>`).join('')}</div>` : ''}
                        </div>
                        <div class="arc-overlay" data-overlay></div>
                    </div>
                </div>`;
            document.body.appendChild(modal);
            document.body.classList.add('arcade-open');
            els = {
                score: modal.querySelector('[data-hud="score"]'),
                streak: modal.querySelector('[data-hud="streak"]'),
                lives: modal.querySelector('[data-hud="lives"]'),
                question: modal.querySelector('.arc-question'),
                qText: modal.querySelector('[data-q="text"]'),
                qOpts: modal.querySelector('[data-q="options"]'),
                stage: modal.querySelector('.arc-canvas-wrap'),
                canvas: modal.querySelector('.arc-canvas'),
                overlay: modal.querySelector('[data-overlay]'),
                pause: modal.querySelector('[data-act="pause"]')
            };
            g.ctx = els.canvas.getContext('2d');
        };

        const resize = () => {
            if (!els.stage) return;
            const r = els.stage.getBoundingClientRect();
            const w = Math.max(200, Math.floor(r.width));
            const h = Math.max(160, Math.floor(r.height));
            g.dpr = Math.min(2, window.devicePixelRatio || 1);
            els.canvas.width = Math.round(w * g.dpr);
            els.canvas.height = Math.round(h * g.dpr);
            els.canvas.style.width = w + 'px';
            els.canvas.style.height = h + 'px';
            const changed = w !== g.w || h !== g.h;
            g.w = w;
            g.h = h;
            if (changed && def.resize) def.resize(g);
        };

        // ----- HUD and question panel -----
        const hud = () => {
            if (!els.score) return;
            els.score.textContent = g.score.toLocaleString();
            els.streak.textContent = g.streak >= 3 ? `${g.streak} 🔥` : String(g.streak);
            els.lives.innerHTML = maxLives > 5
                ? `<i class="on">♥</i><b class="arc-lives-num">${g.lives}</b>`
                : Array.from({ length: maxLives }, (_, i) => `<i class="${i < g.lives ? 'on' : ''}">♥</i>`).join('');
            els.lives.setAttribute('aria-label', `${g.lives} of ${maxLives} lives left`);
        };

        const renderQuestion = (q) => {
            if (!els.qText) return;
            els.question.classList.remove('is-locked');
            els.question.classList.toggle('is-empty', !q);
            els.qText.textContent = q ? q.question : '';
            els.qOpts.innerHTML = q
                ? q.options.map((o, i) => def.tapAnswers
                    ? `<button type="button" class="arc-opt arc-opt-tap" style="--c:${COLORS[i]}" data-i="${i}" data-answer="${i}"><b>${LETTERS[i]}</b><span>${esc(o)}</span></button>`
                    : `<div class="arc-opt" style="--c:${COLORS[i]}" data-i="${i}"><b>${LETTERS[i]}</b><span>${esc(o)}</span></div>`).join('')
                : '';
            const why = els.question.querySelector('.arc-why');
            if (why) why.remove();
        };

        const revealAnswer = (q, chosen, ok) => {
            if (!els.qOpts) return;
            els.question.classList.add('is-locked');
            els.qOpts.querySelectorAll('.arc-opt').forEach(el => {
                const i = Number(el.dataset.i);
                el.classList.toggle('is-correct', i === q.answer);
                el.classList.toggle('is-wrong', i === chosen && !ok);
                if (el.tagName === 'BUTTON') el.disabled = true;
            });
            if (def.showWhy && !ok && q.explanation) {
                const p = document.createElement('p');
                p.className = 'arc-why';
                p.textContent = `💡 ${q.explanation}`;
                els.question.appendChild(p);
            }
        };

        // ----- timers that run on game time (they stop while paused) -----
        g.after = (seconds, fn) => { g.timers.push({ at: g.time + seconds, fn }); };
        const runTimers = () => {
            if (!g.timers.length) return;
            const due = g.timers.filter(t => t.at <= g.time);
            if (!due.length) return;
            g.timers = g.timers.filter(t => t.at > g.time);
            due.forEach(t => t.fn());
        };

        // ----- scoring -----
        g.multiplier = () => 1 + Math.min(2, Math.floor(g.streak / 3) * 0.5);

        g.addScore = (n, x, y, color = '#fde68a') => {
            g.score += n;
            if (x !== undefined) g.fx.float(`+${n}`, x, y, color, 16);
            hud();
        };

        // Each answer feeds spaced repetition straight away. Daily goals are updated
        // when the run ends, because finishing a goal opens a celebration pop-up
        // that would interrupt the game.
        const record = (q, ok) => {
            try { if (typeof SRSSystem !== 'undefined' && SRSSystem.recordAnswer && q.id !== undefined) SRSSystem.recordAnswer(q.id, ok); } catch (e) { /* optional */ }
        };

        g.loseLives = (n = 1, x, y, label) => {
            if (g.ending) return;
            g.lives = Math.max(0, g.lives - n);
            g.fx.shake = 0.35;
            g.fx.flash = 0.9;
            g.fx.flashColor = '#ef4444';
            if (x !== undefined && label) g.fx.float(label, x, y, '#fca5a5', 18);
            sfx('damage');
            hud();
            if (g.lives <= 0) {
                g.ending = true;
                g.after(1.1, gameOver);
            }
        };

        const loseLife = () => {
            g.lives = Math.max(0, g.lives - 1);
            g.invuln = def.invuln ?? 1.5;
            g.fx.shake = 0.4;
            g.fx.flash = 1;
            g.fx.flashColor = '#ef4444';
            sfx('damage');
            hud();
            if (g.lives <= 0 && !g.ending) {
                g.ending = true;
                g.after(1.1, gameOver);
            }
        };

        g.ask = () => {
            if (g.ending) return;
            const q = g.deck ? g.deck.next() : null;
            g.q = q ? Object.assign(q, { done: false, at: g.time }) : null;
            renderQuestion(g.q);
            if (def.onQuestion) def.onQuestion(g, g.q);
        };

        // Answer the current question with option i (-1 = ran out of time)
        g.answer = (i, x, y) => {
            const q = g.q;
            if (!q || q.done || g.ending) return null;
            q.done = true;
            const ok = i === q.answer;
            record(q, ok);
            if (typeof GameJuice !== 'undefined') {
                // the arcade games show the answer themselves and review mistakes at the end
                GameJuice.answered(q, ok, { quiet: true, noFx: true, chosen: i >= 0 ? q.options[i] : 'No answer: too slow', game: def.key });
            }
            const fx = x !== undefined ? x : g.w / 2;
            const fy = y !== undefined ? y : g.h / 2;
            if (ok) {
                g.streak++;
                g.bestStreak = Math.max(g.bestStreak, g.streak);
                g.correct++;
                const pts = Math.round(100 * g.multiplier());
                g.score += pts;
                g.fx.float(g.streak >= 3 ? `+${pts}  ×${g.multiplier()}` : `+${pts}`, fx, fy - 10, '#6ee7b7', 22);
                g.fx.flash = 0.6;
                g.fx.flashColor = '#10b981';
                sfx(g.streak % 5 === 0 ? 'streak' : 'correct');
            } else {
                g.streak = 0;
                g.wrong++;
                g.missed.push({ q, chosen: i });
                g.fx.float(i < 0 ? `Too slow! It was ${LETTERS[q.answer]}` : `It was ${LETTERS[q.answer]}`, fx, fy - 10, '#fca5a5', 20);
                sfx('wrong');
                if (def.wrongCostsLife !== false) loseLife();
            }
            revealAnswer(q, i, ok);
            if (def.onAnswer) def.onAnswer(g, q, ok, i);
            hud();
            if (!g.ending) g.after(ok ? (def.nextDelay ?? 0.9) : (def.wrongDelay ?? 1.8), () => { if (!g.ending) g.ask(); });
            return ok;
        };

        // Damage that isn't about a question (crashes, enemy shots)
        g.hurt = (x, y, label = 'Ouch!') => {
            if (g.invuln > 0 || g.ending) return false;
            g.streak = 0;
            if (x !== undefined) g.fx.float(label, x, y, '#fca5a5', 18);
            loseLife();
            return true;
        };

        // ----- screens -----
        const overlay = (html, cls = '') => {
            els.overlay.className = `arc-overlay ${cls}`;
            els.overlay.innerHTML = html;
            els.overlay.hidden = !html;
            const first = els.overlay.querySelector('[data-autofocus]');
            if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }, 30);
        };

        const best = () => (readStats()[def.key] || {}).best || 0;

        const showMenu = () => {
            setState('menu');
            renderQuestion(null);
            const b = best();
            overlay(`
                <div class="arc-screen">
                    <div class="arc-hero-ico" aria-hidden="true">${def.icon}</div>
                    <h2>${esc(def.title)}</h2>
                    <p class="arc-tagline">${esc(def.tagline)}</p>
                    <ul class="arc-howto">${def.howTo.map(li => `<li>${li}</li>`).join('')}</ul>
                    <div class="arc-controls">
                        <span><b>Keyboard</b>${esc(def.keys)}</span>
                        <span><b>Touch</b>${esc(def.touch)}</span>
                    </div>
                    ${b ? `<div class="arc-best">Your best: <b>${b.toLocaleString()}</b></div>` : ''}
                    <button class="arc-btn primary" data-act="start" data-autofocus>▶ Play</button>
                </div>`);
        };

        const showPause = () => {
            overlay(`
                <div class="arc-screen small">
                    <h2>Paused</h2>
                    <p class="arc-tagline">Score ${g.score.toLocaleString()} · ${g.correct} correct</p>
                    <div class="arc-btns">
                        <button class="arc-btn primary" data-act="resume" data-autofocus>▶ Resume</button>
                        <button class="arc-btn" data-act="start">↻ Restart</button>
                        <button class="arc-btn" data-act="close">Quit</button>
                    </div>
                </div>`, 'dim');
        };

        const showOver = (res) => {
            const answered = g.correct + g.wrong;
            const acc = answered ? Math.round(g.correct / answered * 100) : 0;
            const review = g.missed.slice(-4).reverse();
            overlay(`
                <div class="arc-screen results">
                    <div class="arc-over-label">${res.isBest && g.score > 0 ? '🏆 New best score!' : 'Game over'}</div>
                    <div class="arc-final">${g.score.toLocaleString()}</div>
                    <div class="arc-results">
                        <div><b>${g.correct}</b><span>Correct</span></div>
                        <div><b>${acc}%</b><span>Accuracy</span></div>
                        <div><b>${g.bestStreak}</b><span>Best streak</span></div>
                        <div class="xp"><b>+${res.xp}</b><span>XP earned</span></div>
                    </div>
                    ${review.length ? `
                        <div class="arc-review">
                            <h3>Worth another look</h3>
                            ${review.map(m => `
                                <div class="arc-review-item">
                                    <p class="q">${esc(m.q.question)}</p>
                                    <p class="a">✓ ${esc(m.q.options[m.q.answer])}</p>
                                    ${m.q.explanation ? `<p class="e">${esc(m.q.explanation)}</p>` : ''}
                                </div>`).join('')}
                        </div>` : (answered ? '<p class="arc-perfect">No mistakes - brilliant! 🎉</p>' : '')}
                    <div class="arc-btns">
                        <button class="arc-btn primary" data-act="start" data-autofocus>↻ Play again</button>
                        <button class="arc-btn" data-act="close">Back to games</button>
                    </div>
                </div>`, 'dim');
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

        // ----- run lifecycle -----
        const startRun = () => {
            g.deck = makeDeck();
            if (!g.deck.size()) {
                overlay(`<div class="arc-screen small"><h2>No questions found</h2><p class="arc-tagline">Please refresh the page and try again.</p><button class="arc-btn" data-act="close" data-autofocus>Close</button></div>`);
                return;
            }
            Object.assign(g, {
                score: 0, lives: maxLives, streak: 0, bestStreak: 0, correct: 0, wrong: 0,
                q: null, missed: [], invuln: 0, ending: false, finished: false, result: null,
                time: 0, timers: [], data: {}, fx: makeFx(), countdown: 2.4
            });
            def.setup(g);
            if (typeof GameJuice !== 'undefined') GameJuice.begin(def.key);
            hud();
            overlay('');
            setState('countdown');
            g.ask(); // first question appears during the countdown, so there is time to read it
            sfx('start');
        };

        const finishRun = () => {
            if (g.finished) return g.result;
            g.finished = true;
            const xp = Math.min(MAX_XP_PER_RUN, g.correct * 10 + (g.bestStreak >= 5 ? 20 : 0) + (g.bestStreak >= 10 ? 30 : 0));
            const stats = readStats();
            const s = stats[def.key] || { played: 0, best: 0, xp: 0, correct: 0 };
            const isBest = g.score > (s.best || 0);
            s.played = (s.played || 0) + 1;
            s.best = Math.max(s.best || 0, g.score);
            s.xp = (s.xp || 0) + xp;
            s.correct = (s.correct || 0) + g.correct;
            s.last = Date.now();
            stats[def.key] = s;
            writeStats(stats);
            if (xp > 0 && typeof AppState !== 'undefined' && AppState.addXP) {
                try { AppState.addXP(xp); } catch (e) { console.warn('ArcadeKit: could not add XP', e); }
            }
            try {
                const answered = g.correct + g.wrong;
                if (answered > 0 && typeof StreakSystem !== 'undefined' && StreakSystem.recordActivity) {
                    StreakSystem.recordActivity('question', answered);
                    if (g.correct > 0) StreakSystem.recordActivity('correct', g.correct);
                }
            } catch (e) { /* optional */ }
            g.result = { xp, isBest, best: s.best };
            if (typeof GameJuice !== 'undefined') GameJuice.finish({ score: g.score, quietBest: true });
            return g.result;
        };

        const gameOver = () => {
            if (g.state === 'over' || !modal) return;
            const res = finishRun();
            setState('over');
            sfx(res.isBest && g.score > 0 ? 'victory' : 'defeat');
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
        };

        // ----- loop -----
        const frame = (ts) => {
            if (!modal) return;
            if (!modal.isConnected) { api.close(); return; } // window removed without close(): tidy up
            const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
            lastTs = ts;
            g.t += dt;
            if (g.state === 'playing') {
                g.time += dt;
                g.invuln = Math.max(0, g.invuln - dt);
                runTimers();
                def.update(g, dt);
                g.fx.update(dt);
            } else if (g.state === 'countdown') {
                g.countdown -= dt;
                g.fx.update(dt);
                if (g.countdown <= 0) setState('playing');
            } else if (g.state === 'over' || g.state === 'menu') {
                g.fx.update(dt);
                if (def.idle) def.idle(g, dt);
            }
            render();
            rafId = requestAnimationFrame(frame);
        };

        const render = () => {
            const ctx = g.ctx;
            if (!ctx || !g.w) return;
            ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
            ctx.clearRect(0, 0, g.w, g.h);
            ctx.save();
            if (g.fx.shake > 0) {
                const m = g.fx.shake * 16;
                ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
            }
            def.draw(g, ctx);
            g.fx.draw(ctx, g.w, g.h);
            ctx.restore();
            if (g.state === 'countdown') {
                const n = Math.ceil(g.countdown / 0.8);
                const k = 1 - ((g.countdown % 0.8) / 0.8);
                ctx.save();
                ctx.fillStyle = 'rgba(6, 9, 19, 0.35)';
                ctx.fillRect(0, 0, g.w, g.h);
                ctx.globalAlpha = 1 - k * 0.6;
                ctx.font = `800 ${Math.round(Math.min(g.w, g.h) * (0.22 + k * 0.08))}px ${FONT}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#fff';
                ctx.shadowColor = def.color;
                ctx.shadowBlur = 30;
                ctx.fillText(n > 0 ? String(n) : 'Go!', g.w / 2, g.h / 2);
                ctx.font = `700 ${Math.max(13, Math.round(g.w * 0.018))}px ${FONT}`;
                ctx.shadowBlur = 0;
                ctx.globalAlpha = 0.85;
                ctx.fillText('Read the question above ↑', g.w / 2, g.h / 2 + Math.min(g.w, g.h) * 0.2);
                ctx.restore();
            }
        };

        // ----- input -----
        const KEYMAP = {
            ArrowLeft: 'left', a: 'left', A: 'left',
            ArrowRight: 'right', d: 'right', D: 'right',
            ArrowUp: 'up', w: 'up', W: 'up',
            ArrowDown: 'down', s: 'down', S: 'down',
            ' ': 'fire', '1': 'pick0', '2': 'pick1', '3': 'pick2', '4': 'pick3'
        };

        const onKeyDown = (e) => {
            if (!modal) return;
            if (typeof Ask !== 'undefined' && Ask.isOpen()) return; // a site dialog is on top
            if (!modal.isConnected) { api.close(); return; } // never keep the keyboard after the window has gone
            // Keys belong to the game while its window is open: stop site shortcuts seeing them
            e.stopPropagation();
            const key = e.key;
            if (key === 'Escape') {
                e.preventDefault();
                if (g.state === 'playing') pause();
                else if (g.state === 'paused') resume();
                else api.close();
                return;
            }
            if ((key === 'p' || key === 'P') && (g.state === 'playing' || g.state === 'paused')) {
                e.preventDefault();
                g.state === 'playing' ? pause() : resume();
                return;
            }
            const act = KEYMAP[key];
            if (g.state === 'playing' && act) {
                e.preventDefault();
                if (!e.repeat || act === 'fire' || def.repeatKeys) def.input(g, act, true);
                return;
            }
            if (g.state === 'countdown' && act) e.preventDefault();
            if (g.state === 'menu' && key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button'))) {
                e.preventDefault();
                startRun();
            }
        };
        const onKeyUp = (e) => {
            if (!modal) return;
            if (typeof Ask !== 'undefined' && Ask.isOpen()) return;
            if (!modal.isConnected) { api.close(); return; }
            e.stopPropagation();
            const act = KEYMAP[e.key];
            if (g.state === 'playing' && act && def.input) def.input(g, act, false);
        };

        const stagePoint = (e) => {
            const r = els.canvas.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top };
        };
        const onPointerDown = (e) => {
            if (g.state !== 'playing') return;
            const p = stagePoint(e);
            pointer = { id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, t0: performance.now(), swiped: false };
            try { els.canvas.setPointerCapture(e.pointerId); } catch (err) { /* not supported */ }
            if (def.pointer) def.pointer(g, 'down', p.x, p.y);
            e.preventDefault();
        };
        const onPointerMove = (e) => {
            if (!pointer || e.pointerId !== pointer.id || g.state !== 'playing') return;
            const p = stagePoint(e);
            pointer.x = p.x;
            pointer.y = p.y;
            if (def.pointer) def.pointer(g, 'move', p.x, p.y);
            // Swipes act as soon as the finger has moved far enough
            const dx = p.x - pointer.x0;
            const dy = p.y - pointer.y0;
            if (def.swipe !== false && Math.hypot(dx, dy) > 28) {
                const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
                def.input(g, dir, true);
                pointer.x0 = p.x;
                pointer.y0 = p.y;
                pointer.swiped = true;
            }
        };
        const onPointerUp = (e) => {
            if (!pointer || e.pointerId !== pointer.id) return;
            const p = stagePoint(e);
            const tap = !pointer.swiped && Math.hypot(p.x - pointer.x0, p.y - pointer.y0) < 12 && performance.now() - pointer.t0 < 350;
            if (g.state === 'playing') {
                if (def.pointer) def.pointer(g, 'up', p.x, p.y);
                if (tap && def.tap) def.tap(g, p.x, p.y);
            }
            pointer = null;
        };

        const onClick = (e) => {
            const pickBtn = def.tapAnswers ? e.target.closest('[data-answer]') : null;
            if (pickBtn && modal && modal.contains(pickBtn)) {
                if (g.state === 'playing' && g.q && !g.q.done) g.answer(Number(pickBtn.dataset.answer));
                return;
            }
            const btn = e.target.closest('[data-act]');
            if (!btn || !modal || !modal.contains(btn)) return;
            const act = btn.dataset.act;
            if (act === 'start') startRun();
            else if (act === 'resume') resume();
            else if (act === 'pause') (g.state === 'paused' ? resume() : pause());
            else if (act === 'close') api.close();
        };
        const onPad = (e) => {
            const btn = e.target.closest('[data-pad]');
            if (!btn) return;
            e.preventDefault();
            if (g.state !== 'playing') return;
            const act = btn.dataset.pad;
            if (e.type === 'pointerdown') { btn.classList.add('down'); def.input(g, act, true); }
            else { btn.classList.remove('down'); def.input(g, act, false); }
        };

        const bind = () => {
            on(window, 'keydown', onKeyDown, true);
            on(window, 'keyup', onKeyUp, true);
            on(modal, 'click', onClick);
            on(els.canvas, 'pointerdown', onPointerDown);
            on(els.canvas, 'pointermove', onPointerMove);
            on(els.canvas, 'pointerup', onPointerUp);
            on(els.canvas, 'pointercancel', onPointerUp);
            const pad = modal.querySelector('.arc-pad');
            if (pad) {
                on(pad, 'pointerdown', onPad);
                on(pad, 'pointerup', onPad);
                on(pad, 'pointercancel', onPad);
                on(pad, 'pointerleave', onPad);
                on(pad, 'contextmenu', (e) => e.preventDefault());
            }
            on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
            on(window, 'blur', pause);
            if (typeof ResizeObserver !== 'undefined') {
                resizeObs = new ResizeObserver(() => resize());
                resizeObs.observe(els.stage);
            } else {
                on(window, 'resize', resize);
            }
        };

        // ----- public API -----
        const api = {
            open: () => {
                if (modal) api.close();
                returnFocus = document.activeElement;
                build();
                bind();
                resize();
                g.fx = makeFx();
                g.data = {};
                if (def.setup) def.setup(g); // draws the world behind the start screen
                hud();
                showMenu();
                lastTs = performance.now();
                rafId = requestAnimationFrame(frame);
            },
            close: () => {
                if (!modal) return;
                // Leaving mid-run still saves the XP already earned
                const midRun = ['playing', 'paused', 'countdown'].includes(g.state) && !g.finished && (g.correct + g.wrong) > 0;
                if (midRun) {
                    const res = finishRun();
                    if (res.xp > 0 && typeof Toast !== 'undefined' && Toast.show) {
                        Toast.show(`+${res.xp} XP saved from ${def.title}`, 'success');
                    }
                }
                cancelAnimationFrame(rafId);
                if (resizeObs) { resizeObs.disconnect(); resizeObs = null; }
                listeners.forEach(([t, type, fn, opts]) => t.removeEventListener(type, fn, opts));
                listeners = [];
                pointer = null;
                modal.remove();
                modal = null;
                els = {};
                g.ctx = null;
                g.state = 'closed';
                g.timers = [];
                document.body.classList.remove('arcade-open');
                if (returnFocus && document.contains(returnFocus) && returnFocus.focus) {
                    try { returnFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
                }
                returnFocus = null;
            },
            isOpen: () => !!modal,
            /** Skip the start screen (live class games) */
            start: () => { if (modal && ['menu', 'over'].includes(g.state)) startRun(); },
            // For automated tests
            _state: () => g
        };
        return api;
    };

    const totals = () => {
        const stats = readStats();
        return Object.values(stats).reduce((acc, s) => {
            acc.played += Number(s.played) || 0;
            acc.xp += Number(s.xp) || 0;
            return acc;
        }, { played: 0, xp: 0 });
    };

    return { create, totals, LETTERS, COLORS, FONT, questionPool };
})();
