/**
 * LandingView.js - Landing page for visitors who are not signed in
 * Deep-sea design: a question you can answer as the main picture, the key
 * figures set large, what's inside, how it works, the topics and a footer.
 * Headline numbers are computed from the content files, so it never over-claims.
 * Every deploy also writes this page into index.html, so it can be read before the scripts arrive.
 */

const LandingView = {
    // Real numbers from the content files
    counts: () => {
        const len = (a) => Array.isArray(a) ? a.length : 0;
        const roundDown = (n) => n >= 100 ? `${Math.floor(n / 50) * 50}+` : String(n);
        const quiz = typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) ? QUESTIONS.filter(q => !q.duplicateOf).length : 0;
        const exam = typeof PAST_PAPER_QUESTIONS !== 'undefined' ? len(PAST_PAPER_QUESTIONS) : 0;
        const topics = typeof TOPICS !== 'undefined' && Array.isArray(TOPICS)
            ? TOPICS.filter(t => !['introduction', 'exam-tips'].includes(t.id)).length
            : 9;
        return {
            topics,
            questions: roundDown(quiz + exam),
            quizQuestions: roundDown(quiz),
            // the same count as the Games page
            games: typeof GamesView !== 'undefined' && GamesView.getGames ? GamesView.getGames().length : 19
        };
    },

    // Line icons (same style as the rest of the interface)
    icon: (name) => {
        const paths = {
            notes: '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
            quiz: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
            games: '<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="13" r=".6"/><circle cx="18" cy="11" r=".6"/>',
            code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
            tools: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
            papers: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M16 13H8M16 17H8"/>'
        };
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
    },

    // The brand mark: the CS Master hexagon with a terminal cursor, as in the header.
    // Each copy gets its own gradient id, so it never depends on another copy.
    logo: (id = 'lxLogo') => `<svg viewBox="0 0 44 44" aria-hidden="true"><defs><linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#818cf8"/><stop offset="50%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#22d3ee"/></linearGradient><filter id="${id}Glow"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><polygon points="22,2 40,12 40,32 22,42 4,32 4,12" fill="#0b1020" stroke="url(#${id})" stroke-width="1.5"/><path d="M12,16 L18,16 M26,16 L32,16 M12,28 L18,28 M26,28 L32,28" stroke="url(#${id})" stroke-width="1" opacity="0.5"/><rect x="17" y="18" width="10" height="8" rx="1" fill="none" stroke="url(#${id})" stroke-width="1.5" filter="url(#${id}Glow)"/><text x="22" y="24.5" text-anchor="middle" font-family="monospace" font-size="6" font-weight="bold" fill="url(#${id})">_</text><circle cx="22" cy="10" r="1.5" fill="url(#${id})"/><circle cx="22" cy="34" r="1.5" fill="url(#${id})"/></svg>`,

    // Three sample questions for the "try one" card
    samples: [
        {
            topic: 'Computer systems',
            q: 'What is the job of the ALU in the CPU?',
            options: ['Stores the address of the next instruction', 'Carries out arithmetic and logic operations', 'Sets the clock speed of the processor', 'Fetches data from secondary storage'],
            answer: 1,
            why: 'The ALU (arithmetic logic unit) does calculations and comparisons. The program counter holds the address of the next instruction.'
        },
        {
            topic: 'Data representation',
            q: 'What is the binary number 1011 in denary?',
            options: ['11', '13', '9', '22'],
            answer: 0,
            why: 'Add the place values that hold a 1: 8 + 2 + 1 = 11.'
        },
        {
            topic: 'Networks',
            q: 'Which protocol is used to send an email?',
            options: ['HTTP', 'SMTP', 'FTP', 'DNS'],
            answer: 1,
            why: 'SMTP (Simple Mail Transfer Protocol) sends email. IMAP or POP3 is used to collect it from the mail server.'
        }
    ],
    tryIndex: 0,

    renderTry: () => {
        const s = LandingView.samples[LandingView.tryIndex];
        const n = LandingView.samples.length;
        return `
            <div class="lx-try-head"><span>Try a question</span><span class="lx-try-topic">${s.topic}</span></div>
            <p class="lx-try-q">${s.q}</p>
            <div class="lx-opts">
                ${s.options.map((o, i) => `<button type="button" class="lx-opt" onclick="LandingView.answer(${i})"><b>${'ABCD'[i]}</b><span>${o}</span></button>`).join('')}
            </div>
            <p class="lx-why" hidden></p>
            <div class="lx-try-foot">
                <span class="lx-dots" aria-label="Question ${LandingView.tryIndex + 1} of ${n}">${LandingView.samples.map((_, i) => `<i class="${i <= LandingView.tryIndex ? 'on' : ''}"></i>`).join('')}</span>
                <button type="button" class="lx-next" onclick="LandingView.nextTry()">${LandingView.tryIndex < n - 1 ? 'Next question' : 'Start again'} →</button>
            </div>`;
    },

    answer: (i) => {
        const s = LandingView.samples[LandingView.tryIndex];
        const card = document.getElementById('lx-try');
        if (!card) return;
        const opts = [...card.querySelectorAll('.lx-opt')];
        opts.forEach((b, j) => {
            b.disabled = true;
            if (j === s.answer) b.classList.add('right');
            else if (j === i) b.classList.add('wrong');
            else b.classList.add('dim');
        });
        const ok = i === s.answer;
        const why = card.querySelector('.lx-why');
        why.innerHTML = `<strong>${ok ? 'Correct.' : `Not quite: the answer is ${'ABCD'[s.answer]}.`}</strong> ${s.why}${ok ? ' <span class="lx-xp">+10 XP</span>' : ''}`;
        why.hidden = false;
        if (typeof SoundFX !== 'undefined' && SoundFX.play) {
            try { SoundFX.play(ok ? 'correct' : 'wrong'); } catch (e) { /* sound is optional */ }
        }
    },

    nextTry: () => {
        LandingView.tryIndex = (LandingView.tryIndex + 1) % LandingView.samples.length;
        const card = document.getElementById('lx-try');
        if (card) card.innerHTML = LandingView.renderTry();
    },

    scrollTo: (id) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    render: () => {
        const c = LandingView.counts();
        LandingView.tryIndex = 0;
        const esc = (s) => typeof Helpers !== 'undefined' && Helpers.escapeHtml ? Helpers.escapeHtml(String(s)) : String(s);
        const topics = typeof TOPICS !== 'undefined' && Array.isArray(TOPICS)
            ? TOPICS.filter(t => !['introduction', 'exam-tips'].includes(t.id))
            : [];
        const sections = (t) => {
            if (typeof NOTES !== 'undefined' && NOTES[t.id]) return Object.keys(NOTES[t.id]).length;
            return Array.isArray(t.subtopics) ? t.subtopics.length : 0;
        };
        const inside = [
            ['notes', 'Study notes', 'Short notes for every part of the 4CP0 specification. Each one has a plain-English summary, common mistakes and an exam question you mark yourself.'],
            ['quiz', 'Practice questions', `${c.quizQuestions} questions with an explanation for every answer, plus flashcards. Questions you get wrong come back for review.`],
            ['papers', 'Exam-style papers', 'Timed practice papers with mark schemes, so you can check your own answers.'],
            ['games', 'Games', `${c.games} games built on exam-style questions, from quick quizzes to arcade and tower-defence games.`],
            ['code', 'Code playground', 'Write and run Python in your browser, ready for the Paper 2 practical. Nothing to install.'],
            ['tools', 'Tools', 'Binary and hex converters, logic gates, a file-size calculator, ciphers and trace tables.']
        ];
        const signup = "if(typeof AuthModal!=='undefined')AuthModal.show('signup')";
        const login = "if(typeof AuthModal!=='undefined')AuthModal.show('login')";

        return `
            <div class="lx landing-page">
                <header class="lx-top">
                    <div class="lx-in">
                        <button type="button" class="lx-brand" onclick="window.scrollTo({top:0,behavior:'smooth'})" aria-label="CS Master Pro, back to top">${LandingView.logo('lxLogoTop')}<span class="lx-word">CS Master</span></button>
                        <nav class="lx-nav" aria-label="Page sections">
                            <button type="button" onclick="LandingView.scrollTo('lx-inside')">What's inside</button>
                            <button type="button" onclick="LandingView.scrollTo('lx-how')">How it works</button>
                            <button type="button" onclick="LandingView.scrollTo('lx-topics')">Topics</button>
                        </nav>
                        <div class="lx-top-actions">
                            <button type="button" class="lx-btn ghost small" onclick="${login}">Log in</button>
                            <button type="button" class="lx-btn primary small" onclick="${signup}">Create account</button>
                        </div>
                    </div>
                </header>

                <section class="lx-band lx-hero">
                    <div class="lx-in">
                        <div class="lx-hero-copy">
                            <p class="lx-kicker">Edexcel International GCSE Computer Science (4CP0)</p>
                            <h1>Everything you need to revise for International GCSE Computer Science</h1>
                            <p class="lx-lead">Short notes for every part of the specification, ${c.quizQuestions} practice questions with explanations, timed exam-style papers and ${c.games} games. It's free, and it saves your progress.</p>
                            <div class="lx-ctas">
                                <button type="button" class="lx-btn primary" onclick="${signup}">Create a free account</button>
                                <button type="button" class="lx-btn ghost" onclick="${login}">Log in</button>
                            </div>
                            <button type="button" class="lx-link" onclick="LandingView.enterAsGuest()">Try it without an account</button>
                            <div class="lx-facts">
                                <span><i class="fa-solid fa-check" aria-hidden="true"></i>Free for every student</span>
                                <span><i class="fa-solid fa-check" aria-hidden="true"></i>Works on phone and laptop</span>
                                <span><i class="fa-solid fa-check" aria-hidden="true"></i>Nothing to install</span>
                            </div>
                        </div>
                        <div class="lx-try-wrap">
                            <div class="lx-try" id="lx-try" aria-live="polite">${LandingView.renderTry()}</div>
                        </div>
                    </div>
                </section>

                <section class="lx-band lx-figures" aria-label="In numbers">
                    <div class="lx-in">
                        <div class="lx-fig"><b>${c.topics}</b><span>topics, covering the whole specification</span></div>
                        <div class="lx-fig hot"><b>${c.questions}</b><span>questions, each with a worked explanation</span></div>
                        <div class="lx-fig"><b>${c.games}</b><span>games built on exam-style questions</span></div>
                        <div class="lx-fig"><b>2</b><span>papers prepared for: theory and Python programming</span></div>
                    </div>
                </section>

                <section class="lx-band" id="lx-inside">
                    <div class="lx-in">
                        <div class="lx-head">
                            <h2>One place for notes, practice and exam preparation</h2>
                            <p>Everything is built around the Edexcel International GCSE Computer Science specification, so you only revise what can come up.</p>
                        </div>
                        <div class="lx-inside">
                            ${inside.map(([ico, title, text]) => `
                                <div class="lx-item">
                                    ${LandingView.icon(ico)}
                                    <h3>${title}</h3>
                                    <p>${text}</p>
                                </div>`).join('')}
                        </div>
                    </div>
                </section>

                <section class="lx-band lx-how" id="lx-how">
                    <div class="lx-in">
                        <div class="lx-head">
                            <h2>A routine that works for every topic</h2>
                            <p>Read it, test yourself, then come back to it in a game.</p>
                        </div>
                        <div class="lx-steps">
                            <div class="lx-step"><span class="lx-step-ico">${LandingView.icon('notes')}</span><h3>Read the notes</h3><p>Each topic is split into short sections with a plain-English summary, worked examples and common mistakes.</p></div>
                            <div class="lx-step"><span class="lx-step-ico">${LandingView.icon('quiz')}</span><h3>Answer questions</h3><p>Instant feedback and an explanation for every answer, with exam questions you mark against the mark scheme.</p></div>
                            <div class="lx-step"><span class="lx-step-ico">${LandingView.icon('games')}</span><h3>Play to remember</h3><p>The games reuse the same exam-style questions, so going over a topic again never feels like a chore.</p></div>
                        </div>
                    </div>
                </section>

                ${topics.length ? `
                <section class="lx-band" id="lx-topics">
                    <div class="lx-in">
                        <div class="lx-head">
                            <h2>Covers the whole specification</h2>
                            <p>Every topic for Paper 1 and Paper 2. You can <a href="notes/">read all the notes</a> without an account.</p>
                        </div>
                        <div class="lx-topics">
                            ${topics.map(t => {
                                const n = sections(t);
                                return `<a class="lx-topic" href="${typeof notePage === 'function' ? notePage(t.id) : 'notes/'}"><span>${esc(t.name || t.id)}</span>${n ? `<small>${n} sections</small>` : ''}</a>`;
                            }).join('')}
                        </div>
                    </div>
                </section>` : ''}

                <section class="lx-band lx-cta">
                    <div class="lx-in">
                        <div>
                            <h2>Start revising today</h2>
                            <p>Everything is free. Create an account to save your progress, or try it first as a guest.</p>
                        </div>
                        <div class="lx-ctas">
                            <button type="button" class="lx-btn primary" onclick="${signup}">Create a free account</button>
                            <button type="button" class="lx-btn ghost" onclick="LandingView.enterAsGuest()">Try as a guest</button>
                        </div>
                    </div>
                </section>

                <footer class="lx-foot">
                    <div class="lx-in">
                        <div>
                            <span class="lx-brand" aria-hidden="true">${LandingView.logo('lxLogoFoot')}<span class="lx-word">CS Master</span></span>
                            <p>Revision notes, practice questions and games for Edexcel International GCSE Computer Science (4CP0). An independent revision site, not affiliated with Pearson Edexcel.</p>
                        </div>
                        <nav aria-label="Notes and legal pages">
                            <a href="notes/">All notes</a>
                            <a href="privacy.html">Privacy policy</a>
                            <a href="terms.html">Terms of service</a>
                            <a href="cookies.html">Cookie policy</a>
                        </nav>
                        <p class="lx-copy">© 2026 CS Master Pro</p>
                    </div>
                </footer>
            </div>
        `;
    },

    // From a games link: continue as a guest and go straight to the games
    openGames: () => {
        LandingView.enterAsGuest();
        if (typeof Router !== 'undefined') {
            setTimeout(() => Router.navigate('games'), 0);
        }
    },

    enterAsGuest: () => {
        if (typeof GuestLimiter !== 'undefined') {
            GuestLimiter.resetUsage();
        }
        sessionStorage.setItem('guest_mode', 'true');
        if (typeof Router !== 'undefined') {
            Router.navigate('home');
        }
    },

    init: () => {},
    cleanup: () => {}
};
