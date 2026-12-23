/**
 * GameJuice.js - the layer every game shares.
 *
 *  - Which questions games use: all exam topics, one topic, or endless
 *    calculation drills (QuestionGen). Chosen once on the Games page.
 *  - Learning from mistakes: after a wrong answer a short card shows the right
 *    answer and why; at the end of a game, a review lists every miss.
 *  - Personal records per game (best score, plays, accuracy).
 *  - Daily quests that reward XP, picked fresh each day.
 *  - Small effects: particle bursts, floating text, vibration on phones.
 *
 * A game calls:
 *   GameJuice.begin('speed-run')                    when a run starts
 *   GameJuice.answered(question, isCorrect, {...})  after each answer
 *   GameJuice.finish({ score, won })                when the run ends
 *   GameJuice.reviewHTML()                          on its results screen
 * and GameJuice.pool({ min }) to get its questions.
 */
const GameJuice = (() => {
    'use strict';

    const KEYS = { records: 'csmaster_game_records', quests: 'csmaster_game_quests', topic: 'csmaster_game_topic' };
    const EXTRA_TOPICS = ['databases', 'web-development'];
    const ARCADE = ['packet-runner', 'byte-snake', 'bug-blaster', 'tower-defense', 'data-glider', 'byte-breaker', 'cache-catcher'];
    const SKILL = ['bit-flip', 'logic-lab', 'sort-seek', 'trace-race', 'fact-or-fake', 'sort-squad', 'mystery-term', 'code-shuffle'];
    const GAME_NAMES = {
        'packet-runner': 'Packet Runner', 'byte-snake': 'Byte Snake', 'bug-blaster': 'Bug Blaster',
        'speed-run': 'Speed Run', 'battle-mode': 'Battle Mode', 'memory-match': 'Memory Match',
        'type-racer': 'Code Typer', 'millionaire': 'Million XP Challenge', 'fill-code': 'Fill in the Code',
        'boss-battle': 'Boss Battles', 'gold-quest': 'Code Miner', 'factory': 'Code Factory',
        'tower-defense': 'Firewall Defense', 'daily-challenge': 'Daily Challenge',
        'bit-flip': 'Bit Flip', 'logic-lab': 'Logic Lab', 'sort-seek': 'Sort & Seek',
        'trace-race': 'Trace Race', 'fact-or-fake': 'Fact or Fake',
        'data-glider': 'Data Glider', 'byte-breaker': 'Byte Breaker', 'cache-catcher': 'Cache Catcher',
        'sort-squad': 'Sort Squad', 'mystery-term': 'Mystery Term', 'code-shuffle': 'Code Shuffle'
    };

    // ---------- helpers ----------
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const read = (key, fallback) => {
        try {
            const v = JSON.parse(localStorage.getItem(key));
            return v === null || v === undefined ? fallback : v;
        } catch (e) { return fallback; }
    };
    const write = (key, value) => {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
    };
    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };
    const sfx = (type) => { try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play(type); } catch (e) { /* optional */ } };
    const toast = (msg, type = 'success') => { try { if (typeof Toast !== 'undefined' && Toast.show) Toast.show(msg, type); } catch (e) { /* optional */ } };
    const calm = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    // Phones only, and only after a real tap (browsers block and log it otherwise)
    const buzz = (pattern) => {
        try {
            if (calm() || !navigator.vibrate) return;
            if (!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
            if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
            navigator.vibrate(pattern);
        } catch (e) { /* not supported */ }
    };
    const today = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    // ---------- which questions ----------
    const validQ = (q) => q && !q.duplicateOf && Array.isArray(q.options) && q.options.length === 4
        && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 && String(q.question || '').trim();
    const allQuestions = () => (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) ? QUESTIONS.filter(validQ) : []);

    // In a teacher's live class game everyone gets the topic the teacher chose
    let classTopic = '';
    const setClassTopic = (t) => { classTopic = String(t || ''); };
    const topic = () => {
        if (classTopic) return classTopic;
        const t = read(KEYS.topic, 'exam');
        return typeof t === 'string' && t ? t : 'exam';
    };
    const setTopic = (t) => { write(KEYS.topic, String(t || 'exam')); };

    const topicChoices = () => {
        const counts = {};
        allQuestions().forEach(q => { counts[q.topic] = (counts[q.topic] || 0) + 1; });
        const topics = typeof TOPICS !== 'undefined' && Array.isArray(TOPICS) ? TOPICS : [];
        const list = [{ id: 'exam', label: '🎯 All exam topics (mixed)' }];
        list.push({ id: 'drills', label: '🔢 Calculation drills (endless)' });
        topics.filter(t => counts[t.id]).forEach(t => {
            const extra = EXTRA_TOPICS.includes(t.id);
            list.push({ id: t.id, label: `${t.icon || '📚'} ${t.name}${extra ? ' (extra, not in 4CP0)' : ''}` });
        });
        list.push({ id: 'all', label: '📚 Everything, extras included' });
        return list;
    };
    const topicLabel = (t = topic()) => (topicChoices().find(c => c.id === t) || topicChoices()[0]).label;

    /**
     * Questions for the current choice. opts.min tops the list up from the
     * other exam topics when one topic has too few; opts.count sets how many
     * drills to make.
     */
    const pool = (opts = {}) => {
        const t = opts.topic || topic();
        if (t === 'drills' && typeof QuestionGen !== 'undefined') {
            return QuestionGen.batch(Math.max(opts.count || 60, opts.min || 0));
        }
        const all = allQuestions();
        const exam = all.filter(q => !EXTRA_TOPICS.includes(q.topic));
        let list;
        if (t === 'all') list = all;
        else if (t === 'exam' || t === 'drills') list = exam;
        else list = all.filter(q => q.topic === t);
        if (!list.length) list = exam;
        const min = opts.min || 0;
        if (list.length < min) {
            const extra = shuffle(exam.filter(q => !list.includes(q)));
            list = list.concat(extra.slice(0, min - list.length));
        }
        return list.slice();
    };

    // ---------- effects ----------
    let fxLayer = null;
    const layer = () => {
        if (fxLayer && document.body.contains(fxLayer)) return fxLayer;
        fxLayer = document.createElement('div');
        fxLayer.className = 'gj-fx';
        fxLayer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(fxLayer);
        return fxLayer;
    };
    const centerOf = (el) => {
        if (!el || !el.getBoundingClientRect) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const burst = (el, good = true) => {
        if (calm() || typeof document === 'undefined') return;
        const { x, y } = centerOf(el);
        const host = layer();
        const colors = good ? ['#34d399', '#6ee7b7', '#fbbf24', '#a78bfa', '#22d3ee'] : ['#f87171', '#fca5a5', '#fb923c'];
        const n = good ? 16 : 8;
        for (let i = 0; i < n; i++) {
            const p = document.createElement('span');
            p.className = 'gj-p';
            p.style.left = `${x}px`;
            p.style.top = `${y}px`;
            p.style.background = colors[i % colors.length];
            host.appendChild(p);
            const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
            const d = (good ? 60 : 36) + Math.random() * 50;
            const anim = p.animate([
                { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
                { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0.2)`, opacity: 0 }
            ], { duration: 600 + Math.random() * 250, easing: 'cubic-bezier(.2,.7,.3,1)' });
            anim.onfinish = () => p.remove();
        }
    };
    const floatText = (el, text, good = true) => {
        if (calm() || !text) return;
        const { x, y } = centerOf(el);
        const t = document.createElement('span');
        t.className = `gj-float ${good ? 'good' : 'bad'}`;
        t.textContent = text;
        t.style.left = `${x}px`;
        t.style.top = `${y - 12}px`;
        layer().appendChild(t);
        const anim = t.animate([
            { transform: 'translate(-50%, 0) scale(.8)', opacity: 0 },
            { transform: 'translate(-50%, -18px) scale(1.08)', opacity: 1, offset: 0.2 },
            { transform: 'translate(-50%, -60px) scale(1)', opacity: 0 }
        ], { duration: 1100, easing: 'ease-out' });
        anim.onfinish = () => t.remove();
    };
    const confetti = () => {
        if (calm()) return;
        try { if (typeof Helpers !== 'undefined' && Helpers.confetti) Helpers.confetti({ particleCount: 120, spread: 80 }); } catch (e) { /* optional */ }
    };
    const banner = (text) => {
        if (!text) return;
        const b = document.createElement('div');
        b.className = 'gj-banner';
        b.setAttribute('role', 'status');
        b.textContent = text;
        layer().appendChild(b);
        const anim = b.animate([
            { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
            { transform: 'translate(-50%, -50%) scale(1.06)', opacity: 1, offset: 0.18 },
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.8 },
            { transform: 'translate(-50%, -50%) scale(.96)', opacity: 0 }
        ], { duration: calm() ? 1200 : 1700, easing: 'ease-out' });
        anim.onfinish = () => b.remove();
    };

    // ---------- "why" card after a wrong answer ----------
    let whyTimer = null;
    let whyWatch = null; // hides the card when the game it belongs to closes
    const correctText = (q) => {
        if (!q) return '';
        if (q.correctText) return q.correctText;
        if (Array.isArray(q.options) && Number.isInteger(q.answer)) return q.options[q.answer];
        return q.answerText || '';
    };
    const why = (q, chosen) => {
        if (!q || typeof document === 'undefined') return;
        const right = correctText(q);
        if (!right && !q.explanation) return;
        let card = document.getElementById('gj-why');
        if (!card) {
            card = document.createElement('div');
            card.id = 'gj-why';
            card.className = 'gj-why';
            card.setAttribute('role', 'status');
            card.setAttribute('aria-live', 'polite');
            document.body.appendChild(card);
        }
        card.innerHTML = `
            <div class="gj-why-q">${esc(q.question || '')}</div>
            <div class="gj-why-a"><span class="gj-why-tick">✓</span> ${esc(right)}</div>
            ${q.explanation ? `<div class="gj-why-e">💡 ${esc(q.explanation)}</div>` : ''}`;
        card.classList.remove('show');
        void card.offsetWidth; // restart the slide-in
        card.classList.add('show');
        clearTimeout(whyTimer);
        clearInterval(whyWatch);
        whyWatch = null;
        const words = `${q.question || ''} ${right} ${q.explanation || ''}`.split(/\s+/).length;
        whyTimer = setTimeout(hideWhy, Math.min(9000, Math.max(4000, words * 260)));
        // Quitting the game (or leaving Daily Challenge) hides the card at once
        const host = [...document.querySelectorAll('.game-modal')].pop() || document.getElementById('dc-question');
        if (host) whyWatch = setInterval(() => { if (!host.isConnected) hideWhy(); }, 300);
    };
    const hideWhy = () => {
        clearTimeout(whyTimer);
        clearInterval(whyWatch);
        whyWatch = null;
        const card = document.getElementById('gj-why');
        if (card) card.classList.remove('show');
    };

    // ---------- runs ----------
    let run = null;
    let last = null;

    const begin = (game) => {
        hideWhy();
        run = { game, started: Date.now(), correct: 0, wrong: 0, streak: 0, bestStreak: 0, mistakes: [] };
        questEvent('begin', { game });
        return run;
    };

    // Live class games listen to these to show the class how everyone is doing
    const tell = (what, detail) => { try { document.dispatchEvent(new CustomEvent('gamejuice:' + what, { detail })); } catch (e) { /* old browser */ } };

    /**
     * Record one answer. opts: el (element to burst from), chosen (text of the
     * option picked), points (floating "+N"), quiet (no "why" card: the game
     * explains it itself), noFx (no burst), game (id, if begin was not called).
     */
    const answered = (q, isCorrect, opts = {}) => {
        if (!run) begin(opts.game || 'game');
        tell('answer', { game: run.game, id: q && !q.generated ? q.id : undefined, correct: !!isCorrect });
        if (isCorrect) {
            run.correct++;
            run.streak++;
            run.bestStreak = Math.max(run.bestStreak, run.streak);
            questEvent('correct', { q, streak: run.streak });
            if (!opts.noFx) {
                if (opts.el) burst(opts.el, true);
                if (opts.el && opts.points) floatText(opts.el, `+${opts.points}`, true);
                buzz(12);
            }
            if (!opts.quiet && [5, 10, 15, 20].includes(run.streak)) {
                banner(run.streak >= 10 ? `👑 ${run.streak} in a row!` : `🔥 ${run.streak} in a row!`);
            }
        } else {
            run.wrong++;
            run.streak = 0;
            if (q) {
                run.mistakes.push({
                    question: String(q.question || ''),
                    right: correctText(q),
                    chosen: opts.chosen === undefined || opts.chosen === null ? '' : String(opts.chosen),
                    explanation: String(q.explanation || ''),
                    topic: q.topic || ''
                });
            }
            if (!opts.noFx) {
                if (opts.el) burst(opts.el, false);
                buzz([30, 40, 30]);
            }
            if (!opts.quiet) why(q, opts.chosen);
        }
    };

    const records = () => read(KEYS.records, {}) || {};

    /** End the run. Returns a summary ({ newBest, best, mistakes, ... }) or null if no run. */
    const finish = (opts = {}) => {
        if (!run) return null;
        const r = run;
        run = null;
        hideWhy(); // the results screen shows every mistake anyway
        const score = Math.max(0, Math.round(Number(opts.score) || 0));
        const all = records();
        const rec = all[r.game] || { best: 0, plays: 0, correct: 0, answered: 0, wins: 0 };
        const hadPlayed = (rec.plays || 0) > 0;
        const newBest = score > 0 && score > (rec.best || 0) && hadPlayed;
        rec.best = Math.max(rec.best || 0, score);
        rec.plays = (rec.plays || 0) + 1;
        rec.correct = (rec.correct || 0) + r.correct;
        rec.answered = (rec.answered || 0) + r.correct + r.wrong;
        if (opts.won) rec.wins = (rec.wins || 0) + 1;
        rec.last = Date.now();
        all[r.game] = rec;
        write(KEYS.records, all);
        changed();
        last = { ...r, score, won: !!opts.won, newBest, best: rec.best };
        questEvent('finish', last);
        tell('finish', last);
        if (newBest && !opts.quietBest) {
            setTimeout(() => { banner('🏆 New personal best!'); confetti(); sfx('victory'); }, 350);
        }
        return last;
    };

    const lastRun = () => last;

    /** Results-screen panel listing this run's mistakes with explanations. */
    const reviewHTML = (r = last) => {
        if (!r) return '';
        const answered = r.correct + r.wrong;
        if (!answered) return '';
        const items = r.mistakes || [];
        if (!items.length) {
            return `<div class="gj-review perfect"><p>💎 No mistakes: every answer right. Brilliant!</p></div>`;
        }
        const item = (m) => `
            <li class="gj-review-item">
                <p class="gj-r-q">${esc(m.question)}</p>
                ${m.chosen ? `<p class="gj-r-wrong">✗ You chose: ${esc(m.chosen)}</p>` : ''}
                <p class="gj-r-right">✓ ${esc(m.right)}</p>
                ${m.explanation ? `<p class="gj-r-e">${esc(m.explanation)}</p>` : ''}
            </li>`;
        const first = items.slice(0, 3).map(item).join('');
        const rest = items.slice(3).map(item).join('');
        return `
            <div class="gj-review">
                <h3>📖 Learn from this game <span>${items.length} to look at again</span></h3>
                <ul class="gj-review-list">${first}</ul>
                ${rest ? `<details class="gj-review-more"><summary>Show ${items.length - 3} more</summary><ul class="gj-review-list">${rest}</ul></details>` : ''}
            </div>`;
    };

    // ---------- daily quests ----------
    const QUESTS = [
        { id: 'correct15', group: 'a', icon: '✅', text: 'Get 15 answers right in any games', goal: 15, xp: 40 },
        { id: 'correct30', group: 'a', icon: '🎯', text: 'Get 30 answers right in any games', goal: 30, xp: 70 },
        { id: 'streak5', group: 'b', icon: '🔥', text: 'Get 5 right in a row in one game', goal: 5, xp: 40 },
        { id: 'streak8', group: 'b', icon: '⚡', text: 'Get 8 right in a row in one game', goal: 8, xp: 60 },
        { id: 'perfect', group: 'b', icon: '💎', text: 'Finish a game with no mistakes (5+ answers)', goal: 1, xp: 60 },
        { id: 'variety3', group: 'c', icon: '🎲', text: 'Play 3 different games', goal: 3, xp: 40 },
        { id: 'finish3', group: 'c', icon: '🏁', text: 'Finish 3 games', goal: 3, xp: 40 },
        { id: 'arcade2', group: 'c', icon: '🕹️', text: 'Finish 2 arcade games', goal: 2, xp: 40 },
        { id: 'skill2', group: 'c', icon: '🧩', text: 'Finish 2 skill games', goal: 2, xp: 40 },
        { id: 'drills8', group: 'c', icon: '🔢', text: 'Get 8 calculation drills right', goal: 8, xp: 60 },
        { id: 'net5', group: 'c', icon: '🌐', text: 'Get 5 networks questions right', goal: 5, xp: 40, topic: 'networks' },
        { id: 'data5', group: 'c', icon: '📊', text: 'Get 5 data representation questions right', goal: 5, xp: 40, topic: 'data' },
        { id: 'prog5', group: 'c', icon: '💻', text: 'Get 5 programming questions right', goal: 5, xp: 40, topic: 'programming' },
        { id: 'sys5', group: 'c', icon: '🖥️', text: 'Get 5 computer systems questions right', goal: 5, xp: 40, topic: 'computers' }
    ];
    const ALL_DONE_BONUS = 30;

    // Same three quests all day; a new set at midnight
    const seeded = (seedText) => {
        let h = 2166136261;
        for (let i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = Math.imul(h, 16777619); }
        return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
    };
    const pickToday = (date) => {
        const rnd = seeded(date);
        return ['a', 'b', 'c'].map(g => {
            const opts = QUESTS.filter(q => q.group === g);
            return opts[Math.floor(rnd() * opts.length)].id;
        });
    };
    const questState = () => {
        const date = today();
        let s = read(KEYS.quests, null);
        if (!s || s.date !== date || !Array.isArray(s.ids)) {
            s = { date, ids: pickToday(date), progress: {}, done: {}, claimed: {}, games: [], bonus: false };
            write(KEYS.quests, s);
        }
        return s;
    };
    const questList = () => {
        const s = questState();
        return s.ids.map(id => {
            const def = QUESTS.find(q => q.id === id);
            if (!def) return null;
            const progress = Math.min(def.goal, s.progress[id] || 0);
            return { ...def, progress, done: !!s.done[id], claimed: !!s.claimed[id] };
        }).filter(Boolean);
    };

    function questEvent(type, data = {}) {
        let s;
        try { s = questState(); } catch (e) { return; }
        const bump = (id, by = 1) => { s.progress[id] = (s.progress[id] || 0) + by; };
        const atLeast = (id, n) => { s.progress[id] = Math.max(s.progress[id] || 0, n); };
        s.ids.forEach(id => {
            const def = QUESTS.find(q => q.id === id);
            if (!def || s.done[id]) return;
            if (type === 'correct') {
                if (id === 'correct15' || id === 'correct30') bump(id);
                if (id === 'streak5' || id === 'streak8') atLeast(id, data.streak || 0);
                if (id === 'drills8' && data.q && data.q.generated) bump(id);
                if (def.topic && data.q && data.q.topic === def.topic) bump(id);
            } else if (type === 'begin') {
                if (id === 'variety3') {
                    if (data.game && !s.games.includes(data.game)) s.games.push(data.game);
                    atLeast(id, s.games.length);
                }
            } else if (type === 'finish') {
                if (id === 'finish3') bump(id);
                if (id === 'arcade2' && ARCADE.includes(data.game)) bump(id);
                if (id === 'skill2' && SKILL.includes(data.game)) bump(id);
                if (id === 'perfect' && data.correct >= 5 && data.wrong === 0) atLeast(id, 1);
            }
            if ((s.progress[id] || 0) >= def.goal) {
                s.done[id] = true;
                setTimeout(() => {
                    toast(`🎯 Quest complete: ${def.text}. Claim +${def.xp} XP on the Games page!`, 'success');
                    sfx('levelup');
                }, 600);
            }
        });
        write(KEYS.quests, s);
        changed();
    }

    // Tell the Games page (if it is open behind a game) to refresh quests and records
    let changeTimer = null;
    function changed() {
        clearTimeout(changeTimer);
        changeTimer = setTimeout(() => {
            try { document.dispatchEvent(new CustomEvent('gamejuice:change')); } catch (e) { /* old browser */ }
        }, 150);
    }

    /** Claim a finished quest's XP. Returns the XP given (0 if nothing to claim). */
    const claim = (id) => {
        const s = questState();
        const def = QUESTS.find(q => q.id === id);
        if (!def || !s.done[id] || s.claimed[id]) return 0;
        s.claimed[id] = true;
        let xp = def.xp;
        const allClaimed = s.ids.every(q => s.claimed[q]);
        if (allClaimed && !s.bonus) { s.bonus = true; xp += ALL_DONE_BONUS; }
        write(KEYS.quests, s);
        try { if (typeof AppState !== 'undefined' && AppState.addXP) AppState.addXP(xp); } catch (e) { console.warn('GameJuice: could not add XP', e); }
        sfx('levelup');
        confetti();
        toast(allClaimed ? `🎉 +${xp} XP, including a ${ALL_DONE_BONUS} XP bonus for finishing every quest today!` : `+${xp} XP claimed!`, 'success');
        return xp;
    };

    const timeToReset = () => {
        const now = new Date();
        const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const mins = Math.max(1, Math.round((next - now) / 60000));
        const h = Math.floor(mins / 60), m = mins % 60;
        return h ? `${h}h ${m}m` : `${m}m`;
    };

    return {
        // questions
        pool, topic, setTopic, setClassTopic, topicChoices, topicLabel, EXTRA_TOPICS,
        // runs
        begin, answered, finish, lastRun, reviewHTML, why, hideWhy,
        // records & quests
        records, questList, claim, timeToReset, ALL_DONE_BONUS,
        // effects
        burst, floatText, banner, confetti, buzz,
        GAME_NAMES, ARCADE, SKILL
    };
})();
