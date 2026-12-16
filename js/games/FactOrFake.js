/**
 * FactOrFake.js - quick-fire judging.
 *
 * Each card pairs a question from the question bank with an answer: half the
 * time the right one, half the time a wrong one. Is it a fact or a fake?
 * Swipe right or left (or use the buttons or arrow keys) before the timer runs
 * out. Uses the question choice on the Games page (a topic or all of them).
 */
const FactOrFake = (() => {
    'use strict';

    const esc = PuzzleKit.esc;
    // Options that point at other options ("all of the above") make no sense on their own
    const POINTS_AT_OTHERS = /\b(all|none) of the (above|following)\b|^(both|neither)\b|^[a-d] and [a-d]$/i;

    const usable = (q) => q && !q.duplicateOf && Array.isArray(q.options) && q.options.length === 4
        && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4
        && String(q.question || '').trim().length > 0 && String(q.question).length <= 220
        && q.options.every(o => String(o).trim().length > 0 && String(o).length <= 140)
        && !q.options.some(o => POINTS_AT_OTHERS.test(String(o).trim()));

    // opts.topic (from a notes page) beats the choice on the Games page
    const topicOf = (g) => (g.opts && g.opts.topic) || (typeof GameJuice !== 'undefined' ? GameJuice.topic() : null);
    const makeDeck = (topic) => {
        let all = [];
        try {
            all = typeof GameJuice !== 'undefined'
                ? GameJuice.pool({ topic: topic || undefined, min: 30, count: 80 })
                : (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) ? QUESTIONS.slice() : []);
        } catch (e) { all = []; }
        const pool = PuzzleKit.shuffle(all.filter(usable));
        let i = 0;
        return {
            size: () => pool.length,
            next: () => {
                if (!pool.length) return null;
                if (i >= pool.length) { PuzzleKit.shuffle(pool); i = 0; }
                return pool[i++];
            }
        };
    };

    const decide = (g, saysFact, fromSwipe) => {
        const r = g.data.r;
        if (!r || g.locked || r.done) return;
        r.done = true;
        const card = g.stage.querySelector('.ff-card');
        const right = String(r.q.options[r.q.answer]);
        const ok = saysFact === r.isFact;
        if (card) {
            card.classList.remove('lean-left', 'lean-right');
            if (ok) {
                card.style.transition = '';
                card.style.transform = '';
                card.classList.add(saysFact ? 'fly-right' : 'fly-left', 'good');
            } else {
                // Wrong: the card stays (so the question can be read again), stamped with the truth
                card.style.transition = 'transform 0.2s ease';
                card.style.transform = '';
                card.classList.add('judged', 'bad', r.isFact ? 'truth-fact' : 'truth-fake');
            }
        }
        g.stage.querySelectorAll('[data-say]').forEach(b => { b.disabled = true; });
        const btn = g.stage.querySelector(`[data-say="${saysFact ? 'fact' : 'fake'}"]`);
        if (ok) {
            g.win({
                points: 60 + (g.level - 1) * 5,
                el: btn,
                note: r.isFact ? 'Fact! That is the right answer.' : `Fake! The answer is <b>${esc(right)}</b>.`,
                delay: r.isFact ? 700 : 1500
            });
        } else {
            g.lose({
                el: btn,
                chosen: `${saysFact ? 'Fact' : 'Fake'}: "${r.shown}"`,
                note: r.isFact ? `It was a fact: <b>${esc(r.shown)}</b> is right.` : `That was a fake. The answer is <b>${esc(right)}</b>.`,
                explain: r.q.explanation ? esc(r.q.explanation) : ''
            });
        }
        if (fromSwipe) { try { if (typeof SoundFX !== 'undefined') SoundFX.play('whoosh'); } catch (e) { /* optional */ } }
    };

    // Drag the card left or right on a touch screen (or with a mouse)
    const bindSwipe = (g, card) => {
        let start = null;
        const reset = () => {
            card.style.transition = 'transform 0.2s ease';
            card.style.transform = '';
            card.classList.remove('lean-left', 'lean-right');
            start = null;
        };
        card.addEventListener('pointerdown', (e) => {
            if (g.locked || (e.button !== undefined && e.button !== 0)) return;
            start = { x: e.clientX, y: e.clientY, id: e.pointerId };
            card.style.transition = 'none';
            try { card.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        });
        card.addEventListener('pointermove', (e) => {
            if (!start || e.pointerId !== start.id) return;
            const dx = e.clientX - start.x;
            card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
            card.classList.toggle('lean-right', dx > 40);
            card.classList.toggle('lean-left', dx < -40);
        });
        const end = (e) => {
            if (!start || e.pointerId !== start.id) return;
            const dx = e.clientX - start.x;
            if (Math.abs(dx) > 90 && !g.locked) { start = null; decide(g, dx > 0, true); } else reset();
        };
        card.addEventListener('pointerup', end);
        card.addEventListener('pointercancel', reset);
    };

    const game = PuzzleKit.create({
        id: 'fact-or-fake-modal',
        key: 'fact-or-fake',
        title: 'Fact or Fake',
        icon: '👍',
        color: '#f472b6',
        tagline: 'A question and an answer. Is the answer a fact or a fake? Decide fast.',
        howTo: [
            'Each card shows a question with one answer. Half of them are right, half are wrong.',
            'Right answer? Swipe right or press <b>Fact</b>. Wrong answer? Swipe left or press <b>Fake</b>.',
            'The timer gets shorter every level. Spot a fake and you see the real answer.'
        ],
        keys: '→ Fact · ← Fake',
        touch: 'Swipe the card, or tap Fact / Fake',
        levelEvery: 5,
        // "Revise" goes to the notes for the topic picked on the Games page, if it has notes
        learn: (g) => {
            let t = null;
            try { t = topicOf(g); } catch (e) { t = null; }
            if (!t || typeof NOTES === 'undefined' || !NOTES[t]) return null;
            const info = typeof getTopicById === 'function' ? getTopicById(t) : null;
            return { topic: t, label: info ? info.name.toLowerCase() : 'this topic' };
        },
        levelName: (level) => `⬆️ Level ${level}: less time!`,
        subtitle: (g) => {
            const t = topicOf(g);
            if (!t || typeof GameJuice === 'undefined') return '';
            try { return `Questions from: ${GameJuice.topicLabel(t).replace(/^[^A-Za-z]+/, '')}`; } catch (e) { return ''; }
        },
        setup: (g) => { g.data.deck = makeDeck(topicOf(g)); },
        round: (g) => {
            const q = g.data.deck && g.data.deck.next();
            if (!q) {
                g.prompt('');
                g.stage.innerHTML = '<p class="ff-empty">No questions found. Pick another topic on the Games page and try again.</p>';
                g.locked = true;
                return;
            }
            // Half the cards show the right answer, half a wrong one
            const isFact = Math.random() < 0.5;
            const wrongs = q.options.map((o, i) => i).filter(i => i !== q.answer);
            const shown = String(isFact ? q.options[q.answer] : q.options[g.pick(wrongs)]);
            g.data.r = { q, isFact, shown, done: false };
            g.q = { id: q.id, topic: q.topic, generated: !!q.generated, question: String(q.question), correctText: String(q.options[q.answer]), explanation: String(q.explanation || '') };
            const topic = typeof getTopicById === 'function' ? getTopicById(q.topic) : null;
            g.prompt(`<div class="ff-ask">Fact or fake?</div>`);
            g.stage.innerHTML = `
                <div class="ff-board">
                    <div class="ff-deck">
                        <span class="ff-under" aria-hidden="true"></span>
                        <article class="ff-card" tabindex="-1">
                            ${topic ? `<span class="ff-topic">${esc(topic.name)}</span>` : ''}
                            <p class="ff-q">${esc(q.question)}</p>
                            <div class="ff-answer"><span>Answer</span><b>${esc(shown)}</b></div>
                            <span class="ff-stamp fact" aria-hidden="true">FACT</span>
                            <span class="ff-stamp fake" aria-hidden="true">FAKE</span>
                        </article>
                    </div>
                    <div class="ff-buttons">
                        <button type="button" class="ff-btn fake" data-say="fake"><span aria-hidden="true">✗</span> Fake <kbd>←</kbd></button>
                        <button type="button" class="ff-btn fact" data-say="fact"><span aria-hidden="true">✓</span> Fact <kbd>→</kbd></button>
                    </div>
                </div>`;
            const card = g.stage.querySelector('.ff-card');
            bindSwipe(g, card);
            g.stage.querySelectorAll('[data-say]').forEach(b => b.addEventListener('click', () => decide(g, b.dataset.say === 'fact')));
            g.startTimer(Math.max(5, 11 - (g.level - 1) * 0.75));
        },
        onKey: (g, e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); decide(g, true); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); decide(g, false); }
        },
        timeout: (g) => {
            const r = g.data.r;
            if (!r) { g.lose({ note: '⏰ Too slow!' }); return; }
            r.done = true;
            g.stage.querySelectorAll('[data-say]').forEach(b => { b.disabled = true; });
            const card = g.stage.querySelector('.ff-card');
            if (card) {
                card.style.transform = '';
                card.classList.remove('lean-left', 'lean-right');
                card.classList.add('judged', 'bad', r.isFact ? 'truth-fact' : 'truth-fake');
            }
            const right = String(r.q.options[r.q.answer]);
            g.lose({
                chosen: 'No answer in time',
                note: `⏰ Too slow! It was ${r.isFact ? 'a fact' : 'a fake'}. The answer is <b>${esc(right)}</b>.`,
                explain: r.q.explanation ? esc(r.q.explanation) : ''
            });
        }
    });

    return { open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state };
})();
