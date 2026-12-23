/**
 * NotesLearn.js - turns each notes section into something you can learn from,
 * using the data in js/data/learn-*.js (NOTES_LEARN):
 *
 *   top()    "In simple words" box, shown before the full notes
 *   bottom() common mistakes, two quick checks and one exam question
 *   bind()   makes the quick checks and the self-marking exam question work
 *
 * Quick checks give +5 XP the first time each one is answered correctly.
 * The exam question has an optional answer box (saved on this device), the
 * command word explained, and a mark scheme you tick to see what you'd score.
 */
const NotesLearn = (() => {
    const CHECKS_KEY = 'csmaster_notes_checks';
    const EXAM_KEY = 'csmaster_notes_exam';

    // The specification's command words, in plain words (paraphrased from its glossary)
    const HINTS = {
        'State': 'recall a fact. A short answer is fine and no explanation is needed.',
        'Give': 'recall one or more facts. Keep it brief.',
        'Name': 'recall one piece of information, often from a diagram or algorithm.',
        'Identify': 'pick out the key information, usually from what the question gives you.',
        'Describe': 'give an account in developed, linked statements. You don\'t need to justify them.',
        'Explain': 'make a point, then justify it with "because", "so" or "which means". At least one mark is for the reasoning.',
        'Compare': 'give similarities and/or differences. Every point must mention both things. No conclusion is needed.',
        'Discuss': 'identify the issue, explore all sides of it and reason through it.',
        'Evaluate': 'weigh up strengths and weaknesses using evidence, then reach a supported judgement.',
        'Assess': 'consider all the factors, decide which matter most, and come to a conclusion.',
        'Analyse': 'examine each part in detail.',
        'Calculate': 'work out a number. Show your working and include the unit.',
        'Convert': 'change the value from one representation to another (e.g. binary to hex).',
        'Complete': 'fill in the table, diagram or algorithm you are given.',
        'Write': 'produce code, pseudocode or a logic statement in a correct notation.',
        'Draw': 'produce a diagram, labelled so its meaning is clear.',
        'Perform': 'carry out the process step by step, showing each stage.',
        'Construct': 'build something (e.g. code) using the correct notation and rules.',
        'Create': 'produce something new using the correct notation.',
        'Amend': 'change, add, remove or rearrange parts of code or a diagram.',
        'Deduce': 'reach a conclusion from the information given.',
        'Predict': 'give the result you expect.',
        'Devise': 'plan a method using ideas you already know.',
        'Identify and justify': 'make a choice, then give reasons for that choice.',
        'State what is meant by': 'give the meaning of the term. Usually worth 1 or 2 marks.'
    };
    const LEVELLED = ['Discuss', 'Evaluate', 'Assess'];

    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const load = (k) => {
        try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; }
    };
    const save = (k, v) => {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ }
    };
    const entry = (topic, section) => {
        const all = typeof NOTES_LEARN !== 'undefined' ? NOTES_LEARN : (typeof window !== 'undefined' ? window.NOTES_LEARN : null);
        return (all && all[topic] && all[topic][section]) || null;
    };
    const keyOf = (topic, section) => `${topic}|${section}`;
    // Tell the page (StudyStars) that a quick check or exam mark changed
    const progress = (topic, section, el) => {
        try { document.dispatchEvent(new CustomEvent('notes:progress', { detail: { topic, section, el } })); } catch (e) { /* optional */ }
    };
    const sound = (type) => {
        try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play(type); } catch (e) { /* optional */ }
    };
    const xp = (n, el) => {
        try { if (typeof AppState !== 'undefined' && AppState.addXP) AppState.addXP(n); } catch (e) { /* optional */ }
        try { if (typeof GameJuice !== 'undefined') GameJuice.floatText(el, `+${n} XP`, true); } catch (e) { /* optional */ }
    };

    // Each question's options get a fixed shuffled order, so the right answer moves around
    const order = (text) => {
        let h = 2166136261;
        for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
        const idx = [0, 1, 2, 3];
        for (let i = 3; i > 0; i--) {
            h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
            const j = h % (i + 1);
            [idx[i], idx[j]] = [idx[j], idx[i]];
        }
        return idx;
    };

    const withCommand = (question, cmd) => {
        const text = esc(question);
        if (!cmd) return text;
        const at = text.indexOf(cmd);
        if (at >= 0) return `${text.slice(0, at)}<strong class="nl-cmd">${cmd}</strong>${text.slice(at + cmd.length)}`;
        const lower = cmd.toLowerCase();
        const at2 = text.indexOf(lower);
        if (at2 >= 0) return `${text.slice(0, at2)}<strong class="nl-cmd">${lower}</strong>${text.slice(at2 + lower.length)}`;
        // e.g. "Identify and justify" split across the question: highlight its first word
        const first = cmd.split(' ')[0];
        const at3 = first !== cmd ? text.indexOf(first) : -1;
        return at3 >= 0 ? `${text.slice(0, at3)}<strong class="nl-cmd">${first}</strong>${text.slice(at3 + first.length)}` : text;
    };

    const top = (topic, section) => {
        const e = entry(topic, section);
        if (!e || !e.simple) return '';
        return `
            <section class="nl-simple" aria-label="In simple words">
                <div class="nl-label">🧠 In simple words</div>
                <p>${e.simple}</p>
                ${e.picture ? `<p class="nl-picture"><span>🖼️ Picture it:</span> ${e.picture}</p>` : ''}
            </section>`;
    };

    const checkHTML = (c, i) => `
        <div class="nl-q" data-q="${i}">
            <p class="nl-q-text"><b>${i + 1}.</b> ${esc(c.q)}</p>
            <div class="nl-opts">
                ${order(c.q).map(o => `<button type="button" class="nl-opt" data-o="${o}">${esc(c.o[o])}</button>`).join('')}
            </div>
            <p class="nl-why" hidden></p>
        </div>`;

    const bottom = (topic, section) => {
        const e = entry(topic, section);
        if (!e) return '';
        const saved = load(EXAM_KEY)[keyOf(topic, section)] || {};
        let html = '';
        if (Array.isArray(e.mistakes) && e.mistakes.length) {
            html += `
                <section class="nl-box nl-mistakes">
                    <h3>⚠️ Common mistakes</h3>
                    <ul>${e.mistakes.map(m => `<li>${m}</li>`).join('')}</ul>
                </section>`;
        }
        if (Array.isArray(e.check) && e.check.length) {
            html += `
                <section class="nl-box nl-check">
                    <h3>⚡ Quick check</h3>
                    <p class="nl-sub">Tap an answer. You get +5 XP the first time you answer each one correctly.</p>
                    ${e.check.map(checkHTML).join('')}
                    <button type="button" class="btn btn-secondary btn-small nl-retry" hidden>↻ Try again</button>
                </section>`;
        }
        if (e.exam) {
            const x = e.exam;
            const hint = HINTS[x.cmd];
            const levelled = LEVELLED.includes(x.cmd) && x.marks >= 6;
            const intro = levelled
                ? `Long answers like this are marked as a whole, by level. Use these points as a guide: tick the ones you covered <i>and explained</i>.`
                : x.points.length > x.marks
                    ? `Tick each point your answer makes. Any ${x.marks} of them score, up to ${x.marks} marks.`
                    : `Tick each point your answer makes: one mark each.`;
            html += `
                <section class="nl-box nl-exam">
                    <div class="nl-exam-head">
                        <h3>🎯 Exam practice</h3>
                        <span class="nl-marks">${x.marks} mark${x.marks === 1 ? '' : 's'}</span>
                    </div>
                    <p class="nl-exam-q">${withCommand(x.q, x.cmd)}</p>
                    ${x.qcode ? `<pre class="nl-code">${esc(x.qcode)}</pre>` : ''}
                    ${hint ? `<p class="nl-cmd-hint"><b>${esc(x.cmd)}</b> means: ${esc(hint)}</p>` : ''}
                    <label class="nl-answer-label" for="nl-answer">Your answer <span>(optional: saved on this device)</span></label>
                    <textarea id="nl-answer" class="nl-answer" rows="4" placeholder="Write your answer here, then check it against the mark scheme.">${esc(saved.answer || '')}</textarea>
                    <button type="button" class="btn btn-primary nl-reveal" aria-expanded="false">📝 Show the mark scheme</button>
                    <div class="nl-scheme" hidden>
                        <p class="nl-scheme-intro">${intro}</p>
                        <div class="nl-points">
                            ${x.points.map((p, i) => `<label class="nl-point"><input type="checkbox" data-p="${i}"><span>${esc(p)}</span></label>`).join('')}
                        </div>
                        <p class="nl-score" aria-live="polite">${levelled ? 'Roughly' : 'You\'d score'} <b>0</b> / ${x.marks}</p>
                        <div class="nl-model">
                            <div class="nl-label">✅ Model answer</div>
                            <p>${esc(x.model)}</p>
                            ${x.code ? `<pre class="nl-code">${esc(x.code)}</pre>` : ''}
                        </div>
                        <p class="nl-tip"><span>💡 Examiner tip:</span> ${esc(x.tip)}</p>
                    </div>
                </section>`;
        }
        return html;
    };

    const bind = (container, topic, section) => {
        const e = entry(topic, section);
        if (!e || !container) return;
        const key = keyOf(topic, section);

        // ---- quick checks ----
        const checkBox = container.querySelector('.nl-check');
        const retry = checkBox ? checkBox.querySelector('.nl-retry') : null;
        const wireCheck = (qEl) => {
            const i = Number(qEl.dataset.q);
            const c = e.check[i];
            qEl.querySelectorAll('.nl-opt').forEach(btn => btn.addEventListener('click', () => {
                if (qEl.classList.contains('answered')) return;
                qEl.classList.add('answered');
                const ok = Number(btn.dataset.o) === c.a;
                qEl.querySelectorAll('.nl-opt').forEach(b => {
                    b.disabled = true;
                    if (Number(b.dataset.o) === c.a) b.classList.add('correct');
                    else if (b === btn) b.classList.add('wrong');
                });
                const why = qEl.querySelector('.nl-why');
                why.innerHTML = `${ok ? '✅ <b>Correct!</b>' : '❌ <b>Not quite.</b>'} ${esc(c.why)}`;
                why.classList.toggle('good', ok);
                why.hidden = false;
                sound(ok ? 'correct' : 'wrong');
                try { if (typeof GameJuice !== 'undefined') GameJuice.burst(btn, ok); } catch (err) { /* optional */ }
                const done = load(CHECKS_KEY);
                const qk = `${key}|${i}`;
                if (ok && !done[qk]) {
                    done[qk] = 1;
                    save(CHECKS_KEY, done);
                    xp(5, btn);
                } else if (!ok && done[qk] === undefined) {
                    done[qk] = 0;
                    save(CHECKS_KEY, done);
                }
                if (retry && checkBox.querySelectorAll('.nl-q.answered').length === e.check.length) retry.hidden = false;
                progress(topic, section, btn);
            }));
        };
        if (checkBox) {
            checkBox.querySelectorAll('.nl-q').forEach(wireCheck);
            if (retry) {
                retry.addEventListener('click', () => {
                    checkBox.querySelectorAll('.nl-q').forEach(qEl => {
                        const fresh = document.createElement('div');
                        fresh.innerHTML = checkHTML(e.check[Number(qEl.dataset.q)], Number(qEl.dataset.q)).trim();
                        const node = fresh.firstElementChild;
                        qEl.replaceWith(node);
                        wireCheck(node);
                    });
                    retry.hidden = true;
                });
            }
        }

        // ---- exam practice ----
        const exam = container.querySelector('.nl-exam');
        if (!exam || !e.exam) return;
        const x = e.exam;
        const answer = exam.querySelector('.nl-answer');
        const reveal = exam.querySelector('.nl-reveal');
        const scheme = exam.querySelector('.nl-scheme');
        const scoreEl = exam.querySelector('.nl-score b');
        const persist = (patch) => {
            const all = load(EXAM_KEY);
            all[key] = { ...(all[key] || {}), ...patch };
            save(EXAM_KEY, all);
        };
        let typing = null;
        answer.addEventListener('input', () => {
            clearTimeout(typing);
            typing = setTimeout(() => persist({ answer: answer.value.slice(0, 4000) }), 400);
        });
        reveal.addEventListener('click', () => {
            scheme.hidden = !scheme.hidden;
            reveal.setAttribute('aria-expanded', String(!scheme.hidden));
            reveal.textContent = scheme.hidden ? '📝 Show the mark scheme' : '🙈 Hide the mark scheme';
            if (scheme.hidden) return;
            persist({ answer: answer.value.slice(0, 4000) });
            const seen = (load(EXAM_KEY)[key] || {}).marked;
            if (!seen && answer.value.trim().length >= 15) {
                persist({ marked: 1 });
                xp(10, reveal);
                progress(topic, section, reveal);
            }
        });
        exam.querySelectorAll('.nl-point input').forEach(cb => cb.addEventListener('change', () => {
            const ticked = exam.querySelectorAll('.nl-point input:checked').length;
            const score = Math.min(ticked, x.marks);
            scoreEl.textContent = score;
            const best = (load(EXAM_KEY)[key] || {}).best || 0;
            if (score > best) {
                persist({ best: score, of: x.marks });
                progress(topic, section, scoreEl);
            }
            if (score === x.marks && cb.checked) {
                sound('levelup');
                try { if (typeof GameJuice !== 'undefined') GameJuice.burst(scoreEl, true); } catch (err) { /* optional */ }
            }
        }));
    };

    const has = (topic, section) => !!entry(topic, section);

    // order, withCommand and LEVELLED are for scripts/build-notes.js, which draws the same questions on the public pages
    return { top, bottom, bind, has, HINTS, LEVELLED, order, withCommand };
})();
