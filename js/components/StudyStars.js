/**
 * StudyStars.js - progress you can see on the Learn page.
 *
 * Every notes section has up to three stars:
 *   1. Read it      - reach the end of the section (and spend a few seconds on it)
 *   2. Check it     - get both quick checks right
 *   3. Exam it      - write an answer to the exam question, mark it, and get half marks or more
 * Sections without quick checks or an exam question only have the stars they can earn.
 *
 * Shown as a star bar at the top of each section, small stars on the section
 * tabs, a progress ring for the topic (with a "Next up" button) and a thin bar
 * under each topic in the sidebar. A full set of stars gives a bonus once
 * (section +20 XP, whole topic +100 XP). Stars are only checked when something
 * happens, so old progress never floods in all at once.
 *
 * Each section also ends with "Practise it": the skill game that trains it,
 * the matching tool, and a quiz on the topic.
 */
const StudyStars = (() => {
    'use strict';

    const READ_KEY = 'csmaster_study_read';
    const REWARD_KEY = 'csmaster_study_rewards';
    const CHECKS_KEY = 'csmaster_notes_checks';
    const EXAM_KEY = 'csmaster_notes_exam';
    const READ_SECONDS = 8;
    const XP = { read: 5, section: 20, topic: 100 };

    // Which skill game (and mode) trains each section
    const GAMES = {
        'bit-flip': { name: 'Bit Flip', action: 'BitFlip.open()', icon: 'fa-lightbulb' },
        'logic-lab': { name: 'Logic Lab', action: 'LogicLab.open()', icon: 'fa-flask' },
        'sort-seek': { name: 'Sort & Seek', action: 'SortSeek.open()', icon: 'fa-chart-column' },
        'trace-race': { name: 'Trace Race', action: 'TraceRace.open()', icon: 'fa-flag-checkered' },
        'fact-or-fake': { name: 'Fact or Fake', action: 'FactOrFake.open()', icon: 'fa-thumbs-up' }
    };
    const SECTION_GAME = {
        'data|Binary Numbers': ['bit-flip', 'denary', 'Binary and denary'],
        'data|Signed Numbers': ['bit-flip', 'signed', "Two's complement"],
        'data|Hexadecimal': ['bit-flip', 'hex', 'Hexadecimal'],
        'data|Binary Addition': ['bit-flip', 'shifts', 'Shifts and addition'],
        'data|Binary Shifts': ['bit-flip', 'shifts', 'Shifts and addition'],
        'problem-solving|Bubble Sort': ['sort-seek', 'bubble', 'Bubble sort'],
        'problem-solving|Merge Sort': ['sort-seek', 'merge', 'Merge sort'],
        'problem-solving|Binary Search': ['sort-seek', 'search', 'Binary search'],
        'problem-solving|Comparing Algorithms': ['sort-seek', 'mixed', 'Sorting and searching'],
        'problem-solving|Trace Tables': ['trace-race', 'pseudo', 'Pseudocode'],
        'problem-solving|Pseudocode': ['trace-race', 'pseudo', 'Pseudocode'],
        'problem-solving|Pseudocode Examples': ['trace-race', 'pseudo', 'Pseudocode'],
        'programming|Variables & Constants': ['trace-race', 'python', 'Python'],
        'programming|Operators': ['trace-race', 'python', 'Python'],
        'programming|Selection (IF/ELSE)': ['trace-race', 'python', 'Python'],
        'programming|Iteration (Loops)': ['trace-race', 'python', 'Python'],
        'programming|Arrays': ['trace-race', 'python', 'Python'],
        'programming|Functions & Procedures': ['trace-race', 'python', 'Python'],
        'programming|String Handling': ['trace-race', 'python', 'Python'],
        'computers|Logic Gates': ['logic-lab', 'mixed', 'Logic gates'],
        'boolean-logic|Boolean Expressions': ['logic-lab', 'statements', 'Logic statements'],
        'boolean-logic|Truth Tables': ['logic-lab', 'tables', 'Truth tables']
    };
    // Which interactive tool goes with each section
    const TOOLS = {
        binary: { name: 'Number Base Converter', icon: 'fa-calculator' },
        logic: { name: 'Logic Gates simulator', icon: 'fa-bolt' },
        algorithm: { name: 'Algorithm Visualizer', icon: 'fa-chart-simple' },
        ascii: { name: 'ASCII Table', icon: 'fa-font' },
        filesize: { name: 'File Size Calculator', icon: 'fa-file-arrow-down' },
        cipher: { name: 'Cipher Tool', icon: 'fa-key' },
        tracetable: { name: 'Trace Table Creator', icon: 'fa-table' }
    };
    const SECTION_TOOL = {
        'data|Binary Numbers': 'binary', 'data|Signed Numbers': 'binary', 'data|Hexadecimal': 'binary',
        'data|Binary Addition': 'binary', 'data|Binary Shifts': 'binary', 'data|Character Encoding': 'ascii',
        'data|Units & File Sizes': 'filesize', 'data|Images': 'filesize', 'data|Sound': 'filesize',
        'data|Encryption': 'cipher', 'data|Vigenère, Rail Fence & Pigpen': 'cipher',
        'computers|Logic Gates': 'logic', 'boolean-logic|Boolean Expressions': 'logic', 'boolean-logic|Truth Tables': 'logic',
        'problem-solving|Linear Search': 'algorithm', 'problem-solving|Binary Search': 'algorithm',
        'problem-solving|Bubble Sort': 'algorithm', 'problem-solving|Merge Sort': 'algorithm',
        'problem-solving|Comparing Algorithms': 'algorithm', 'problem-solving|Trace Tables': 'tracetable'
    };

    // ---------- storage ----------
    const load = (k) => {
        try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; }
    };
    const save = (k, v) => {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ }
    };
    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const keyOf = (topic, section) => `${topic}|${section}`;
    const learnOf = (topic, section) => {
        const all = typeof NOTES_LEARN !== 'undefined' ? NOTES_LEARN : (typeof window !== 'undefined' ? window.NOTES_LEARN : null);
        return (all && all[topic] && all[topic][section]) || null;
    };
    const sectionsOf = (topic) => (typeof NOTES !== 'undefined' && NOTES[topic] ? Object.keys(NOTES[topic]) : []);
    const topicName = (topic) => {
        const t = typeof getTopicById === 'function' ? getTopicById(topic) : null;
        return t ? t.name : topic;
    };
    const juice = (fn) => { try { if (typeof GameJuice !== 'undefined') fn(GameJuice); } catch (e) { /* optional */ } };
    const sound = (type) => { try { if (typeof SoundFX !== 'undefined' && SoundFX.play) SoundFX.play(type); } catch (e) { /* optional */ } };
    const addXP = (n) => { try { if (typeof AppState !== 'undefined' && AppState.addXP) AppState.addXP(n); } catch (e) { /* optional */ } };

    // ---------- the stars ----------
    /** { read, checks, exam, has: { checks, exam }, got, max } for one section */
    const stars = (topic, section, cache = {}) => {
        const key = keyOf(topic, section);
        const read = cache.read || load(READ_KEY);
        const checks = cache.checks || load(CHECKS_KEY);
        const exam = cache.exam || load(EXAM_KEY);
        const e = learnOf(topic, section);
        const hasChecks = !!(e && Array.isArray(e.check) && e.check.length);
        const hasExam = !!(e && e.exam && e.exam.marks);
        const s = {
            read: !!read[key],
            checks: hasChecks && e.check.every((_, i) => checks[`${key}|${i}`] === 1),
            exam: false,
            has: { checks: hasChecks, exam: hasExam }
        };
        if (hasExam) {
            const x = exam[key] || {};
            s.exam = !!x.marked && (Number(x.best) || 0) >= Math.ceil(e.exam.marks / 2);
        }
        s.max = 1 + (hasChecks ? 1 : 0) + (hasExam ? 1 : 0);
        s.got = (s.read ? 1 : 0) + (s.checks ? 1 : 0) + (s.exam ? 1 : 0);
        return s;
    };
    const cacheNow = () => ({ read: load(READ_KEY), checks: load(CHECKS_KEY), exam: load(EXAM_KEY) });
    /**
     * Totals for a topic: { got, max, done (sections with every star), total, next }.
     * next is the first unfinished section after the one being read (going round to the start).
     */
    const topicStars = (topic, cache = cacheNow(), current = null) => {
        const list = sectionsOf(topic);
        const res = { got: 0, max: 0, done: 0, total: list.length, next: null, unfinished: [] };
        list.forEach(sec => {
            const s = stars(topic, sec, cache);
            res.got += s.got;
            res.max += s.max;
            if (s.got === s.max) res.done++;
            else res.unfinished.push(sec);
        });
        const at = list.indexOf(current);
        const after = at < 0 ? list : list.slice(at + 1).concat(list.slice(0, at));
        res.next = after.find(sec => res.unfinished.includes(sec)) || null;
        return res;
    };
    const overall = () => {
        const cache = cacheNow();
        const topics = typeof TOPICS !== 'undefined' && Array.isArray(TOPICS) ? TOPICS : [];
        return topics.reduce((acc, t) => {
            const s = topicStars(t.id, cache);
            acc.got += s.got;
            acc.max += s.max;
            return acc;
        }, { got: 0, max: 0 });
    };

    // ---------- markup ----------
    const starIcons = (s) => Array.from({ length: s.max }, (_, i) => `<i class="${i < s.got ? 'fa-solid on' : 'fa-regular'} fa-star" aria-hidden="true"></i>`).join('');

    const barHTML = (topic, section) => {
        const s = stars(topic, section);
        const task = (done, label, go, hint) => `
            <li class="${done ? 'done' : ''}">
                ${go && !done
                    ? `<button type="button" class="ss-task" data-ss-go="${go}"><i class="fa-regular fa-circle" aria-hidden="true"></i><span>${label}</span></button>`
                    : `<span class="ss-task"><i class="${done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}" aria-hidden="true"></i><span>${label}</span>${!done && hint ? `<small>${hint}</small>` : ''}</span>`}
            </li>`;
        return `
            <div class="ss-bar ${s.got === s.max ? 'full' : ''}" data-ss-bar>
                <div class="ss-bar-stars" role="img" aria-label="${s.got} of ${s.max} stars for this section">${starIcons(s)}</div>
                <ul class="ss-tasks" aria-label="How to earn the stars">
                    ${task(s.read, 'Read to the end', null, 'scroll down')}
                    ${s.has.checks ? task(s.checks, 'Get both quick checks right', 'check') : ''}
                    ${s.has.exam ? task(s.exam, 'Mark your exam answer: half marks or more', 'exam') : ''}
                </ul>
                ${s.got === s.max ? '<span class="ss-bar-done"><i class="fa-solid fa-trophy" aria-hidden="true"></i> Mastered</span>' : ''}
            </div>`;
    };

    const practiceHTML = (topic, section) => {
        const key = keyOf(topic, section);
        const cards = [];
        const gm = SECTION_GAME[key];
        if (gm) {
            const G = GAMES[gm[0]];
            cards.push(`<button type="button" class="ss-card game" data-ss-game="${gm[0]}" data-ss-mode="${esc(gm[1])}">
                <span class="ss-card-ico"><i class="fa-solid ${G.icon}" aria-hidden="true"></i></span>
                <span class="ss-card-text"><b>Play ${esc(G.name)}</b><small>Skill game · ${esc(gm[2])}</small></span></button>`);
        } else if (hasQuestions(topic)) {
            cards.push(`<button type="button" class="ss-card game" data-ss-game="fact-or-fake" data-ss-topic="${esc(topic)}">
                <span class="ss-card-ico"><i class="fa-solid fa-thumbs-up" aria-hidden="true"></i></span>
                <span class="ss-card-text"><b>Play Fact or Fake</b><small>Quick game · ${esc(topicName(topic))} questions</small></span></button>`);
        }
        const tool = SECTION_TOOL[key];
        if (tool) {
            cards.push(`<button type="button" class="ss-card tool" data-ss-tool="${tool}">
                <span class="ss-card-ico"><i class="fa-solid ${TOOLS[tool].icon}" aria-hidden="true"></i></span>
                <span class="ss-card-text"><b>${esc(TOOLS[tool].name)}</b><small>Try it with your own numbers</small></span></button>`);
        }
        if (hasQuestions(topic)) {
            cards.push(`<button type="button" class="ss-card quiz" data-ss-quiz="${esc(topic)}">
                <span class="ss-card-ico"><i class="fa-solid fa-list-check" aria-hidden="true"></i></span>
                <span class="ss-card-text"><b>Topic quiz</b><small>10 questions on ${esc(topicName(topic))}</small></span></button>`);
        }
        if (!cards.length) return '';
        return `
            <section class="ss-practice" aria-label="Practise this section">
                <h3><i class="fa-solid fa-dumbbell" aria-hidden="true"></i> Practise it</h3>
                <div class="ss-practice-grid">${cards.join('')}</div>
            </section>`;
    };
    const hasQuestions = (topic) => typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) && QUESTIONS.some(q => q.topic === topic);

    const currentSection = () => (typeof LearnView !== 'undefined' ? LearnView.currentSubtopic : null);
    const headerHTML = (topic) => {
        const current = currentSection();
        const t = topicStars(topic, cacheNow(), current);
        if (!t.max) return '';
        const pct = Math.round(t.got / t.max * 100);
        return `
            <div class="ss-topic ${t.done === t.total ? 'full' : ''}" data-ss-topic>
                <div class="ss-ring" style="--p:${pct}" role="img" aria-label="${pct}% of the stars in this topic"><span>${pct}%</span></div>
                <div class="ss-topic-text">
                    <b><i class="fa-solid fa-star" aria-hidden="true"></i> ${t.got} / ${t.max} stars</b>
                    ${t.next
                        ? `<button type="button" class="ss-next" data-ss-next="${esc(t.next)}">Next up: ${esc(t.next)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>`
                        : t.unfinished.length
                            ? '<span class="ss-next last">Last one: finish this section</span>'
                            : '<span class="ss-next done"><i class="fa-solid fa-trophy" aria-hidden="true"></i> Topic mastered</span>'}
                </div>
            </div>`;
    };

    // ---------- updating the page ----------
    const paintTabs = (topic) => {
        const cache = cacheNow();
        document.querySelectorAll('.subtopic-tabs .subtopic-tab').forEach(tab => {
            const sec = tab.dataset.sub;
            if (!sec) return;
            const s = stars(topic, sec, cache);
            let pips = tab.querySelector('.ss-pips');
            if (!pips) {
                pips = document.createElement('span');
                pips.className = 'ss-pips';
                tab.appendChild(pips);
            }
            pips.innerHTML = Array.from({ length: s.max }, (_, i) => `<i class="${i < s.got ? 'on' : ''}"></i>`).join('');
            pips.setAttribute('aria-label', `${s.got} of ${s.max} stars`);
            pips.setAttribute('role', 'img');
            tab.classList.toggle('ss-mastered', s.got === s.max);
        });
    };
    const paintHeader = (topic) => {
        const actions = document.querySelector('#subtopic-nav .subtopic-actions');
        if (!actions) return;
        const old = actions.querySelector('[data-ss-topic]');
        const html = headerHTML(topic);
        if (old) old.outerHTML = html;
        else actions.insertAdjacentHTML('afterbegin', html);
    };
    const paintSidebar = () => {
        const cache = cacheNow();
        document.querySelectorAll('.learn-sidebar .topic-item').forEach(item => {
            const m = (item.getAttribute('onclick') || '').match(/selectTopic\('([^']+)'\)/);
            if (!m) return;
            const t = topicStars(m[1], cache);
            if (!t.max) return;
            let bar = item.querySelector('.ss-topic-bar');
            if (!bar) {
                bar = document.createElement('span');
                bar.className = 'ss-topic-bar';
                bar.setAttribute('aria-hidden', 'true');
                bar.innerHTML = '<i></i>';
                item.appendChild(bar);
            }
            const pct = Math.round(t.got / t.max * 100);
            bar.firstElementChild.style.width = `${pct}%`;
            item.title = `${t.got} of ${t.max} stars · ${t.done} of ${t.total} sections mastered`;
            item.classList.toggle('ss-mastered', t.done === t.total);
        });
    };
    const paintBar = (topic, section) => {
        const bar = document.querySelector('#notes-container [data-ss-bar]');
        if (!bar) return;
        bar.outerHTML = barHTML(topic, section);
    };
    const repaint = (topic, section) => {
        if (section) paintBar(topic, section);
        paintTabs(topic);
        paintHeader(topic);
        paintSidebar();
    };

    // ---------- rewards (only when something happens) ----------
    const celebrate = (topic, section, el) => {
        const rewards = load(REWARD_KEY);
        const s = stars(topic, section);
        if (s.got === s.max && !rewards[`s:${keyOf(topic, section)}`]) {
            rewards[`s:${keyOf(topic, section)}`] = 1;
            save(REWARD_KEY, rewards);
            addXP(XP.section);
            sound('levelup');
            juice(J => {
                J.banner(`⭐ Section mastered: ${section} · +${XP.section} XP`);
                if (el) J.burst(el, true);
            });
            const t = topicStars(topic);
            if (t.total && t.done === t.total && !rewards[`t:${topic}`]) {
                rewards[`t:${topic}`] = 1;
                save(REWARD_KEY, rewards);
                addXP(XP.topic);
                setTimeout(() => juice(J => { J.banner(`🏆 Topic mastered: ${topicName(topic)} · +${XP.topic} XP`); J.confetti(); }), 1600);
            }
        }
    };

    const markRead = (topic, section) => {
        const all = load(READ_KEY);
        const key = keyOf(topic, section);
        if (all[key]) return;
        all[key] = Date.now();
        save(READ_KEY, all);
        addXP(XP.read);
        sound('correct');
        repaint(topic, section);
        const bar = document.querySelector('#notes-container [data-ss-bar] .ss-bar-stars');
        juice(J => J.floatText(bar, `⭐ Read · +${XP.read} XP`, true));
        celebrate(topic, section, bar);
    };

    let watch = { observer: null, timer: null, key: null };
    const stopReading = () => {
        if (watch.observer) watch.observer.disconnect();
        clearTimeout(watch.timer);
        watch = { observer: null, timer: null, key: null };
    };
    // The read star needs the end of the section on screen, after at least a few seconds on it
    const trackReading = (container, topic, section) => {
        stopReading();
        if (load(READ_KEY)[keyOf(topic, section)]) return;
        const key = keyOf(topic, section);
        const shownAt = Date.now();
        const end = container.querySelector('.notes-actions') || container.querySelector('.ss-practice');
        watch.key = key;
        const grant = () => {
            if (watch.key !== key || !end || !end.isConnected) return;
            stopReading();
            markRead(topic, section);
        };
        const reachedEnd = () => {
            const wait = READ_SECONDS * 1000 - (Date.now() - shownAt);
            if (wait <= 0) grant();
            else watch.timer = setTimeout(grant, wait);
        };
        if (end && typeof IntersectionObserver !== 'undefined') {
            watch.observer = new IntersectionObserver((entries) => {
                if (entries.some(en => en.isIntersecting)) {
                    if (watch.observer) watch.observer.disconnect();
                    watch.observer = null;
                    reachedEnd();
                }
            }, { threshold: 0.6 });
            watch.observer.observe(end);
        } else {
            watch.timer = setTimeout(grant, 20000);
        }
    };

    // ---------- buttons ----------
    const launchGame = (id, mode, topic) => {
        const G = GAMES[id];
        if (!G) return;
        const opts = {};
        if (mode) opts.mode = mode;
        if (topic) opts.topic = topic;
        if (typeof GamesView !== 'undefined' && GamesView.launchGame) GamesView.launchGame(id, G.action, opts);
    };
    const openTool = (tool) => {
        if (typeof Router !== 'undefined' && Router.navigate) Router.navigate('tools', { tool });
    };
    const startQuiz = (topic) => {
        if (typeof Router !== 'undefined' && Router.navigate) Router.navigate('practice', { topic, start: true });
    };
    const goTo = (container, what) => {
        const target = container.querySelector(what === 'check' ? '.nl-check' : '.nl-exam');
        if (!target) return;
        try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { target.scrollIntoView(); }
        target.classList.add('ss-flash');
        setTimeout(() => target.classList.remove('ss-flash'), 1600);
    };

    let bound = false;
    const bindOnce = () => {
        if (bound) return;
        bound = true;
        // Quick checks and exam marks (NotesLearn) change the stars
        document.addEventListener('notes:progress', (ev) => {
            const d = ev.detail || {};
            if (!d.topic || !d.section) return;
            repaint(d.topic, d.section);
            celebrate(d.topic, d.section, d.el || null);
        });
        document.addEventListener('click', (ev) => {
            const t = ev.target.closest && ev.target.closest('[data-ss-go], [data-ss-game], [data-ss-tool], [data-ss-quiz], [data-ss-next]');
            if (!t || !t.closest('.learn-view')) return;
            if (t.dataset.ssGo) goTo(document.getElementById('notes-container') || document, t.dataset.ssGo);
            else if (t.dataset.ssGame) launchGame(t.dataset.ssGame, t.dataset.ssMode, t.dataset.ssTopic);
            else if (t.dataset.ssTool) openTool(t.dataset.ssTool);
            else if (t.dataset.ssQuiz) startQuiz(t.dataset.ssQuiz);
            else if (t.dataset.ssNext && typeof LearnView !== 'undefined') {
                LearnView.selectSubtopic(t.dataset.ssNext);
                const nav = document.getElementById('subtopic-nav');
                if (nav) { try { nav.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ } }
            }
        });
    };

    // ---------- called by LearnView ----------
    /** After a topic's section tabs are drawn */
    const onTopic = (topic) => {
        bindOnce();
        paintTabs(topic);
        paintHeader(topic);
        paintSidebar();
    };
    /** After a section is drawn into the notes container */
    const onSection = (container, topic, section) => {
        bindOnce();
        if (!container) return;
        const article = container.querySelector('.notes-content');
        if (!article) return;
        const crumb = article.querySelector('.notes-breadcrumb');
        if (crumb && !article.querySelector('[data-ss-bar]')) crumb.insertAdjacentHTML('afterend', barHTML(topic, section));
        if (!article.querySelector('.ss-practice')) article.insertAdjacentHTML('beforeend', practiceHTML(topic, section));
        paintTabs(topic);
        paintHeader(topic);
        trackReading(container, topic, section);
    };

    return {
        onTopic, onSection, stop: stopReading, stars, topicStars, overall, paintSidebar,
        _t: { SECTION_GAME, SECTION_TOOL, markRead, READ_SECONDS }
    };
})();
