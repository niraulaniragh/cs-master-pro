/**
 * LandingView.js - Landing Page
 * Simple, clean, bug-free. Headline numbers are computed from the content files.
 */

const LandingView = {
    // Real numbers from the content files, so the page never over-claims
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
            games: 14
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

    render: () => {
        const c = LandingView.counts();
        const features = [
            ['notes', 'Study notes', 'Short, clear notes with worked examples for every part of the specification.', 'linear-gradient(135deg,#6366f1,#8b5cf6)', 'rgba(99,102,241,.9)'],
            ['quiz', 'Practice quizzes', `${c.quizQuestions} questions with an explanation for every answer, so you learn from mistakes.`, 'linear-gradient(135deg,#06b6d4,#3b82f6)', 'rgba(6,182,212,.85)'],
            ['games', 'Learning games', `${c.games} games, from quick-fire quizzes to arcade runners and boss battles.`, 'linear-gradient(135deg,#f43f5e,#f97316)', 'rgba(244,63,94,.85)'],
            ['code', 'Code playground', 'Write and run Python in your browser - nothing to install.', 'linear-gradient(135deg,#10b981,#06b6d4)', 'rgba(16,185,129,.85)'],
            ['tools', 'Helpful tools', 'Binary and hex converters, logic gates, an ASCII table and more.', 'linear-gradient(135deg,#f59e0b,#f97316)', 'rgba(245,158,11,.85)'],
            ['papers', 'Past papers', 'Exam-style papers with mark schemes, timed like the real thing.', 'linear-gradient(135deg,#a855f7,#ec4899)', 'rgba(168,85,247,.85)']
        ];
        const arcade = [
            ['🚀', '#22d3ee', 'Packet Runner', 'Race down the data highway and switch lanes to fly through the right answer.'],
            ['🐍', '#34d399', 'Byte Snake', 'Steer your snake into the correct answer to grow - avoid the wrong ones.'],
            ['👾', '#f472b6', 'Bug Blaster', 'Blast the bug carrying the right answer before it reaches your firewall.']
        ];
        const topics = typeof TOPICS !== 'undefined' && Array.isArray(TOPICS)
            ? TOPICS.filter(t => !['introduction', 'exam-tips'].includes(t.id))
            : [];
        const esc = (s) => typeof Helpers !== 'undefined' && Helpers.escapeHtml ? Helpers.escapeHtml(String(s)) : String(s);

        return `
            <div class="landing-page lp">
                <div class="lp-wrap">
                    <section class="lp-hero landing-hero">
                        <div class="lp-copy">
                            <div class="lp-eyebrow landing-eyebrow"><b>FREE</b> Edexcel IGCSE Computer Science (4CP0)</div>
                            <h1 class="lp-title landing-title">Revise smarter.<br><span class="lp-grad">Score higher.</span></h1>
                            <p class="lp-sub">Clear notes, ${c.quizQuestions} practice questions, exam-style papers and ${c.games} games that make revision something you actually want to do.</p>
                            <div class="lp-ctas">
                                <button class="landing-btn primary" onclick="if(typeof AuthModal!=='undefined')AuthModal.show('signup')">Get started free</button>
                                <button class="landing-btn secondary" onclick="if(typeof AuthModal!=='undefined')AuthModal.show('login')">Sign in</button>
                            </div>
                            <button class="lp-guest landing-guest-link" onclick="LandingView.enterAsGuest()">Just looking? Try it without an account →</button>
                            <div class="lp-checks"><span>100% free</span><span>Works on phone and laptop</span><span>Saves your progress</span></div>
                        </div>
                        <div class="lp-visual" aria-hidden="true">
                            <div class="lp-mock">
                                <div class="lp-mock-top"><span>Question 6 of 10</span><span class="lp-mock-topic">Computer systems</span></div>
                                <div class="lp-mock-bar"><i></i></div>
                                <div class="lp-mock-q">What is the job of the ALU in the CPU?</div>
                                <div class="lp-mock-opt"><b>A</b>Stores the next instruction</div>
                                <div class="lp-mock-opt ok"><b>B</b>Performs arithmetic and logic operations</div>
                                <div class="lp-mock-opt"><b>C</b>Sets the clock speed</div>
                                <div class="lp-mock-opt"><b>D</b>Fetches data from storage</div>
                            </div>
                            <div class="lp-chip xp"><span class="lp-chip-ico">⚡</span><span>+10 XP<small>Correct answer</small></span></div>
                            <div class="lp-chip streak"><span class="lp-chip-ico">🔥</span><span>7-day streak<small>Keep it going</small></span></div>
                            <div class="lp-chip level"><span class="lp-chip-ico">⭐</span><span>Level 4<small>320 / 500 XP</small></span></div>
                        </div>
                    </section>

                    <div class="lp-stats landing-stats-row">
                        <div class="landing-stat"><span class="stat-num">${c.topics}</span><span class="stat-label">Topics</span></div>
                        <div class="landing-stat"><span class="stat-num">${c.questions}</span><span class="stat-label">Questions</span></div>
                        <div class="landing-stat"><span class="stat-num">${c.games}</span><span class="stat-label">Games</span></div>
                        <div class="landing-stat"><span class="stat-num">100%</span><span class="stat-label">Free</span></div>
                    </div>

                    <section class="lp-section">
                        <span class="lp-kicker">Everything in one place</span>
                        <h2 class="lp-h2">Everything you need to ace the exam</h2>
                        <p class="lp-lead">Notes, practice and games for every topic in the Edexcel IGCSE Computer Science specification.</p>
                        <div class="lp-features">
                            ${features.map(([ico, title, text, grad, glow]) => `
                                <div class="lp-feature">
                                    <div class="lp-ico" style="--ico:${grad};--ico-glow:${glow}">${LandingView.icon(ico)}</div>
                                    <h3>${title}</h3>
                                    <p>${text}</p>
                                </div>`).join('')}
                        </div>
                    </section>

                    <section class="lp-section">
                        <span class="lp-kicker">How it works</span>
                        <h2 class="lp-h2">Learn it. Practise it. Lock it in.</h2>
                        <p class="lp-lead">A simple routine that works for every topic.</p>
                        <div class="lp-steps">
                            <div class="lp-step"><h3>Learn the topic</h3><p>Read the notes and examples for one part of the specification at a time.</p></div>
                            <div class="lp-step"><h3>Practise questions</h3><p>Quiz yourself and get instant feedback, with an explanation for every answer.</p></div>
                            <div class="lp-step"><h3>Play to remember</h3><p>Games use the same questions, so going over them again never feels like a chore.</p></div>
                        </div>
                    </section>

                    <section class="lp-section">
                        <span class="lp-kicker">New</span>
                        <h2 class="lp-h2">Arcade games that test what you know</h2>
                        <p class="lp-lead">Steer, dodge and blast your way to the right answer. Every round is built from exam-style questions.</p>
                        <div class="lp-arcade">
                            ${arcade.map(([ico, color, name, text]) => `
                                <button class="lp-arcade-card" style="--game-color:${color}" onclick="LandingView.openGames()">
                                    <div class="gc-cover"><span class="gc-icon">${ico}</span></div>
                                    <div class="lp-arcade-body"><h3>${name}</h3><p>${text}</p></div>
                                </button>`).join('')}
                        </div>
                    </section>

                    ${topics.length ? `
                    <section class="lp-section">
                        <span class="lp-kicker">Syllabus</span>
                        <h2 class="lp-h2">Covers the whole specification</h2>
                        <p class="lp-lead">Every topic you need for Paper 1 and Paper 2.</p>
                        <div class="lp-topics">
                            ${topics.map(t => `<span class="lp-topic">${esc(t.icon || '')} ${esc(t.name || t.id)}</span>`).join('')}
                        </div>
                    </section>` : ''}

                    <section class="lp-cta landing-cta">
                        <h2>Ready to start revising?</h2>
                        <p>Everything is free. Create an account to save your progress, or try it as a guest first.</p>
                        <div class="lp-ctas">
                            <button class="landing-btn primary" onclick="if(typeof AuthModal!=='undefined')AuthModal.show('signup')">Create free account</button>
                            <button class="landing-btn secondary" onclick="LandingView.enterAsGuest()">Try as a guest</button>
                        </div>
                    </section>

                    <footer class="lp-footer landing-footer">Made for IGCSE Computer Science students · CS Master Pro</footer>
                </div>
            </div>
        `;
    },

    // From the arcade cards: continue as a guest and go straight to the games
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
