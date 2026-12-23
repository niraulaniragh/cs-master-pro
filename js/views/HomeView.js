/**
 * HomeView.js - Enhanced Home/Dashboard View
 * New Modern Design - Clean, Professional
 * Includes Onboarding Flow and Daily Goals Widget
 */

const HomeView = {
    // Daily Goals Configuration
    DAILY_GOALS: {
        questions: { target: 20, icon: '📝', label: 'Questions Answered' },
        correct: { target: 15, icon: '✅', label: 'Correct Answers' },
        topics: { target: 3, icon: '📚', label: 'Topics Studied' },
        games: { target: 2, icon: '🎮', label: 'Games Played' }
    },
    
    ONBOARDING_KEY: 'csmaster_onboarding_complete',
    PREFERENCES_KEY: 'csmaster_user_preferences',
    DAILY_GOALS_KEY: 'csmaster_daily_goals',
    
    // State for cleanup
    _onboardingTimeout: null,
    _counterAnimationTimeouts: [],
    
    render: () => {
        try {
            // Check for onboarding (skip if demo mode is active)
            const hasCompletedOnboarding = localStorage.getItem(HomeView.ONBOARDING_KEY) === 'true';
            const isDemoMode = typeof DemoMode !== 'undefined' && DemoMode.isActive();
            
            // Schedule onboarding check after render (skip in demo mode)
            if (!hasCompletedOnboarding && !isDemoMode) {
                HomeView._onboardingTimeout = setTimeout(() => HomeView.showOnboarding(), 500);
            }
            
            const user = AppState.getState('user') || {};
            const level = Math.max(1, parseInt(user.level) || 1);
            const xp = Math.max(0, parseInt(user.xp) || 0);
            const totalCorrect = Math.max(0, parseInt(user.totalCorrect) || 0);
            const totalAnswered = Math.max(0, parseInt(user.totalAnswered) || 0);
            
            const levelInfo = (typeof AppState.getLevelInfo === 'function')
                ? AppState.getLevelInfo(xp, level)
                : { nextLevelXP: null, isMaxLevel: true, progress: 0, xpToNext: 0 };
            const xpForNext = levelInfo.nextLevelXP;
            const progress = levelInfo.progress;
            const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
            const rank = HomeView.getRank(level);
            const isLoggedIn = typeof Auth !== 'undefined' && Auth.isLoggedIn();
            const username = isLoggedIn ? (Auth.getSession()?.username || 'Student') : 'Student';
            const totalQuestions = (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS)) ? QUESTIONS.filter(q => !q.duplicateOf).length : 0;

        return `
            <div class="home-view-new">
                <!-- Hero Section -->
                <section class="hero-new">
                    <div class="hero-left">
                        <span class="hero-greeting">Welcome back</span>
                        <h1 class="hero-name">${Helpers.escapeHtml(username)}</h1>
                        <p class="hero-tagline">Continue your Computer Science journey</p>
                        <div class="hero-tags">
                            <span class="hero-tag">Edexcel 4CP0</span>
                            <span class="hero-tag accent">${totalQuestions}+ Questions</span>
                        </div>
                    </div>
                    <div class="hero-right">
                        <button class="search-box" onclick="typeof SearchNotes !== 'undefined' && SearchNotes.open()">
                            <i class="fas fa-search"></i>
                            <span>Search topics, notes...</span>
                            <kbd>⌘K</kbd>
                        </button>
                    </div>
                </section>

                <div id="account-note">${HomeView.renderAccountNote()}</div>

                <!-- Stats Overview -->
                <section class="stats-overview">
                    <div class="stat-card primary">
                        <div class="stat-icon-wrap">
                            <span class="stat-icon-inner">${level}</span>
                        </div>
                        <div class="stat-content">
                            <span class="stat-value">${rank.name}</span>
                            <span class="stat-desc">${rank.icon} Current Rank</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon-wrap blue">
                            <i class="fas fa-bolt"></i>
                        </div>
                        <div class="stat-content">
                            <span class="stat-value" data-counter="xp" data-value="${xp}">0</span>
                            <span class="stat-desc">Total XP</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon-wrap green">
                            <i class="fas fa-check"></i>
                        </div>
                        <div class="stat-content">
                            <span class="stat-value" data-counter="correct" data-value="${totalCorrect}">0</span>
                            <span class="stat-desc">Correct</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon-wrap orange">
                            <i class="fas fa-percent"></i>
                        </div>
                        <div class="stat-content">
                            <span class="stat-value" data-counter="accuracy" data-value="${accuracy}">0</span>
                            <span class="stat-desc">Accuracy</span>
                        </div>
                    </div>
                </section>

                <!-- Quick Actions - Full Width -->
                <section class="quick-actions-section">
                    <div class="card-new">
                        <div class="card-header">
                            <h2>🚀 Quick Actions</h2>
                        </div>
                        <div class="quick-grid-6">
                            <button class="quick-btn-new" onclick="Router.navigate('learn')">
                                <div class="quick-icon-lg" style="background: linear-gradient(135deg, #3b82f6, #60a5fa);">📚</div>
                                <div class="quick-info">
                                    <span class="quick-title">Learn</span>
                                    <span class="quick-desc">Study notes</span>
                                </div>
                            </button>
                            <button class="quick-btn-new" onclick="Router.navigate('practice')">
                                <div class="quick-icon-lg" style="background: linear-gradient(135deg, #10b981, #34d399);">🎯</div>
                                <div class="quick-info">
                                    <span class="quick-title">Practice</span>
                                    <span class="quick-desc">Quiz yourself</span>
                                </div>
                            </button>
                            <button class="quick-btn-new" onclick="Router.navigate('games')">
                                <div class="quick-icon-lg" style="background: linear-gradient(135deg, #8b5cf6, #a78bfa);">🎮</div>
                                <div class="quick-info">
                                    <span class="quick-title">Games</span>
                                    <span class="quick-desc">Fun learning</span>
                                </div>
                            </button>
                            <button class="quick-btn-new" onclick="Router.navigate('playground')">
                                <div class="quick-icon-lg" style="background: linear-gradient(135deg, #06b6d4, #22d3ee);">💻</div>
                                <div class="quick-info">
                                    <span class="quick-title">Code</span>
                                    <span class="quick-desc">Write code</span>
                                </div>
                            </button>
                            <button class="quick-btn-new" onclick="Router.navigate('tools')">
                                <div class="quick-icon-lg" style="background: linear-gradient(135deg, #f97316, #fb923c);">🔧</div>
                                <div class="quick-info">
                                    <span class="quick-title">Tools</span>
                                    <span class="quick-desc">Converters</span>
                                </div>
                            </button>
                            <button class="quick-btn-new" onclick="Router.navigate('pastpapers')">
                                <div class="quick-icon-lg" style="background: linear-gradient(135deg, #ec4899, #f472b6);">📝</div>
                                <div class="quick-info">
                                    <span class="quick-title">Exam-Style Papers</span>
                                    <span class="quick-desc">Exam practice</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </section>

                <!-- Classroom Section (for students) -->
                ${HomeView.renderClassroomSection()}

                <!-- Main Grid -->
                <section class="main-grid">
                    <!-- Left Column -->
                    <div class="main-left">
                        <!-- Daily Goals Widget -->
                        ${HomeView.renderDailyGoals()}
                        
                        <!-- Streak Widget -->
                        <div class="card-new streak-card">
                            ${typeof StreakSystem !== 'undefined' ? StreakSystem.renderWidget() : '<p>Loading streaks...</p>'}
                        </div>
                        
                        <!-- Progress Card -->
                        <div class="card-new">
                            <div class="card-header">
                                <h2>📊 Your Progress</h2>
                            </div>
                            <div class="progress-content-new">
                                <div class="level-badge-large">
                                    <span class="level-num-lg">${level}</span>
                                    <span class="level-label-sm">LEVEL</span>
                                </div>
                                <div class="progress-info">
                                    <div class="progress-title">${rank.name} ${rank.icon}</div>
                                    <div class="progress-bar-wrap">
                                        <div class="progress-bar-bg">
                                            <div class="progress-bar-fill" style="width: ${progress}%"></div>
                                        </div>
                                        <span class="progress-text">${levelInfo.isMaxLevel ? `${xp.toLocaleString()} XP` : `${xp.toLocaleString()} / ${xpForNext.toLocaleString()} XP`}</span>
                                    </div>
                                    <p class="progress-next">${levelInfo.isMaxLevel ? 'Top level reached - brilliant work! 🏆' : `${levelInfo.xpToNext.toLocaleString()} XP until Level ${level + 1}`}</p>
                                </div>
                            </div>
                            <div class="progress-stats">
                                <div class="p-stat">
                                    <span class="p-stat-val">${totalAnswered}</span>
                                    <span class="p-stat-lbl">Answered</span>
                                </div>
                                <div class="p-stat">
                                    <span class="p-stat-val">${totalCorrect}</span>
                                    <span class="p-stat-lbl">Correct</span>
                                </div>
                                <div class="p-stat">
                                    <span class="p-stat-val">${user.achievements?.length || 0}</span>
                                    <span class="p-stat-lbl">Badges</span>
                                </div>
                            </div>
                        </div>

                        <!-- Topics -->
                        <div class="card-new">
                            <div class="card-header">
                                <h2>📖 Study Topics</h2>
                                <button class="link-btn" onclick="Router.navigate('learn')">View all →</button>
                            </div>
                            <div class="topics-list-new">
                                ${(TOPICS || []).slice(0, 6).map(topic => {
                                    const questionCount = (QUESTIONS || []).filter(q => q.topic === topic.id && !q.duplicateOf).length;
                                    return `
                                        <div class="topic-item" onclick="Router.navigate('learn', { topic: '${topic.id}' })">
                                            <div class="topic-icon-box" style="background: ${topic.color}20; color: ${topic.color};">${topic.icon}</div>
                                            <div class="topic-text">
                                                <span class="topic-name">${topic.name}</span>
                                                <span class="topic-meta">${topic.subtopics?.length || 0} subtopics • ${questionCount ? `${questionCount} Qs` : 'Notes'}</span>
                                            </div>
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- Right Column -->
                    <div class="main-right">
                        <!-- Leaderboard -->
                        <div class="card-new">
                            <div class="card-header">
                                <h2>🏆 Leaderboard</h2>
                                ${(typeof Leaderboard !== 'undefined' && Leaderboard.isDemo && Leaderboard.isDemo()) ? '<span class="live-badge">● Live</span>' : '<span class="count-badge">This device</span>'}
                            </div>
                            <div class="leaderboard-new">
                                ${HomeView.renderLeaderboard()}
                            </div>
                        </div>

                        <!-- Achievements -->
                        <div class="card-new">
                            <div class="card-header">
                                <h2>🎖️ Achievements</h2>
                                <span class="count-badge">${user.achievements?.length || 0}/${ACHIEVEMENTS?.length || 0}</span>
                            </div>
                            <div class="achievements-new">
                                ${(ACHIEVEMENTS || []).slice(0, 8).map(ach => {
                                    const unlocked = user.achievements?.includes(ach.id);
                                    return `
                                        <div class="ach-item-new ${unlocked ? 'unlocked' : ''}" title="${ach.name}: ${ach.description}">
                                            <span class="ach-icon">${unlocked ? ach.icon : '🔒'}</span>
                                            <span class="ach-name">${ach.name}</span>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>

                        <!-- Study Tip -->
                        <div class="card-new tip-card">
                            <div class="tip-icon">💡</div>
                            <div class="tip-content">
                                <h3>Study Tip</h3>
                                <p>${HomeView.getRandomTip()}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        `;
        } catch (error) {
            console.error('HomeView render error:', error);
            return `
                <div class="home-view-new">
                    <div class="error-state">
                        <span class="error-icon">⚠️</span>
                        <h2>Something went wrong</h2>
                        <p>We couldn't load the home page. Please try refreshing.</p>
                        <button class="btn btn-primary" onclick="location.reload()">Refresh Page</button>
                    </div>
                </div>
            `;
        }
    },
    
    renderLeaderboard: () => {
        try {
            if (typeof Leaderboard === 'undefined' || typeof Leaderboard.getRankings !== 'function') {
                return '<p class="empty-text">Leaderboard loading...</p>';
            }
            const rankings = Leaderboard.getRankings();
            const leaders = rankings ? rankings.slice(0, 5) : [];
            if (!leaders || leaders.length === 0) {
                return '<p class="empty-text">No players yet. Be the first!</p>';
            }
            return leaders.map((p, i) => `
                <div class="lb-item ${p.isCurrentUser ? 'is-me' : ''}">
                    <span class="lb-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">${i + 1}</span>
                    <span class="lb-name">${Helpers.escapeHtml(p.username || 'Anonymous')}</span>
                    <span class="lb-xp">${(p.xp || 0).toLocaleString()} XP</span>
                </div>
            `).join('');
        } catch (e) {
            console.error('Leaderboard error:', e);
            return '<p class="empty-text">Leaderboard temporarily unavailable. Please refresh.</p>';
        }
    },
    
    getRandomTip: () => {
        const tips = [
            "Practice a little every day for the best results!",
            "Use flashcards to memorize key terms and definitions.",
            "Try explaining concepts to others - it helps you learn!",
            "Take breaks every 25 minutes using the Pomodoro technique.",
            "Review your mistakes - they're your best teachers!",
            "Write pseudocode before actual code to plan your logic.",
            "Binary and hexadecimal conversions get easier with practice!"
        ];
        return tips[Math.floor(Math.random() * tips.length)];
    },

    init: () => {
        console.log('🏠 Home view initialized');
        
        // Clear any existing timeouts
        HomeView._counterAnimationTimeouts.forEach(t => clearTimeout(t));
        HomeView._counterAnimationTimeouts = [];
        
        // After render, animate the counters
        const animationTimeout = setTimeout(() => {
            try {
                const xpEl = document.querySelector('.stat-value[data-counter="xp"]');
                const correctEl = document.querySelector('.stat-value[data-counter="correct"]');
                const accuracyEl = document.querySelector('.stat-value[data-counter="accuracy"]');
                
                if (xpEl && typeof Helpers !== 'undefined' && Helpers.animateCounter) {
                    const xpValue = parseInt(xpEl.getAttribute('data-value')) || 0;
                    Helpers.animateCounter(xpEl, 0, xpValue, 1500);
                }
                if (correctEl && typeof Helpers !== 'undefined' && Helpers.animateCounter) {
                    const correctValue = parseInt(correctEl.getAttribute('data-value')) || 0;
                    Helpers.animateCounter(correctEl, 0, correctValue, 1200);
                }
                if (accuracyEl && typeof Helpers !== 'undefined' && Helpers.animateCounter) {
                    const accuracyValue = parseInt(accuracyEl.getAttribute('data-value')) || 0;
                    Helpers.animateCounter(accuracyEl, 0, accuracyValue, 1000, '%');
                }
            } catch (error) {
                console.error('Counter animation error:', error);
            }
        }, 100);
        
        HomeView._counterAnimationTimeouts.push(animationTimeout);
        if (HomeView._accountOff) HomeView._accountOff();
        HomeView._accountOff = typeof EventBus !== 'undefined' ? EventBus.on('account:sync', HomeView.redrawAccountNote) : null;
        try { HomeView.initClass(); } catch (e) { console.warn('Class section:', e); }
    },

    cleanup: () => {
        if (HomeView._classOff) { HomeView._classOff(); HomeView._classOff = null; }
        if (HomeView._accountOff) { HomeView._accountOff(); HomeView._accountOff = null; }
        // Clear onboarding timeout
        if (HomeView._onboardingTimeout) {
            clearTimeout(HomeView._onboardingTimeout);
            HomeView._onboardingTimeout = null;
        }
        
        // Clear all counter animation timeouts
        HomeView._counterAnimationTimeouts.forEach(t => clearTimeout(t));
        HomeView._counterAnimationTimeouts = [];
        
        console.log('🏠 Home view cleanup');
    },

    getXPForLevel: (level) => {
        const thresholds = [0, 0, 100, 250, 500, 1000, 2000, 3500, 5500, 8000, 12000, 20000];
        return thresholds[level] || 0;
    },

    getXPForNextLevel: (level) => {
        const thresholds = [0, 100, 250, 500, 1000, 2000, 3500, 5500, 8000, 12000, 20000, 30000];
        return thresholds[level + 1] || thresholds[thresholds.length - 1];
    },

    getRank: (level) => {
        if (level >= 10) return { name: 'Master', icon: '👑', color: '#fbbf24' };
        if (level >= 8) return { name: 'Expert', icon: '💎', color: '#10b981' };
        if (level >= 6) return { name: 'Advanced', icon: '🌟', color: '#3b82f6' };
        if (level >= 4) return { name: 'Intermediate', icon: '📈', color: '#22c55e' };
        if (level >= 2) return { name: 'Learner', icon: '📚', color: '#22d3ee' };
        return { name: 'Beginner', icon: '🌱', color: '#6b7280' };
    },
    
    // ==================== ONLINE ACCOUNT ====================

    _accountOff: null,

    /** Shown while the account only works in this browser */
    renderAccountNote: () => {
        try {
            const st = typeof AccountSync !== 'undefined' ? AccountSync.state().code : 'off';
            if (st !== 'device' && st !== 'login') return '';
            return `
                <div class="tv-note">
                    <i class="fas fa-cloud-arrow-up"></i>
                    <div>${st === 'device'
                        ? '<b>Your account only works in this browser.</b> Save it online to log in anywhere and to use classes.'
                        : '<b>Your progress isn\'t being saved online.</b> Type your password again to carry on.'}</div>
                    <button class="btn btn-small btn-primary" onclick="AccountSync.connect().then(HomeView.redrawAccountNote)">${st === 'device' ? 'Save it online' : 'Log in again'}</button>
                </div>`;
        } catch (e) { return ''; }
    },
    redrawAccountNote: () => {
        const el = document.getElementById('account-note');
        if (el) el.innerHTML = HomeView.renderAccountNote();
    },

    // ==================== MY CLASS (students) ====================

    _classOff: null,

    renderClassroomSection: () => {
        try {
            if (typeof Auth === 'undefined' || typeof Auth.isStudent !== 'function' || !Auth.isStudent() || typeof Classroom === 'undefined') return '';
            const esc = (s) => Helpers.escapeHtml(String(s == null ? '' : s));
            const st = Classroom.studentState();
            const cls = st.cls;
            const games = Classroom.getAvailableGames();
            const req = st.myRequest;
            const joinWaits = st.joinRequests || [];
            const homework = cls && typeof Assignment !== 'undefined' ? Assignment.getStudentAssignments() : [];
            const todo = homework.filter(a => !a.attempts).length;
            return `
            <section class="classroom-section cl-home" id="cl-home">
                <div class="section-header-row">
                    <h3><i class="fas fa-chalkboard-user"></i> My class</h3>
                    ${cls ? `<span class="cl-muted">${todo ? `${todo} homework to do` : 'All homework done'}</span>` : ''}
                </div>
                ${cls ? `
                <div class="cl-class">
                    <div class="cl-class-top">
                        <div>
                            <h4>${esc(cls.name)}</h4>
                            <small>Teacher: ${esc(cls.teacherName)} · Code ${esc(cls.code)}</small>
                        </div>
                        <div class="cl-class-btns">
                            ${req ? '' : `<button class="btn btn-small btn-secondary" onclick="HomeView.showJoinClassroom()"><i class="fas fa-right-left"></i> Switch class</button>
                            <button class="btn btn-small btn-secondary" onclick="HomeView.leaveClassroom()"><i class="fas fa-door-open"></i> Leave</button>`}
                        </div>
                    </div>
                    ${req ? `
                    <div class="cl-wait">
                        <i class="fas fa-hourglass-half"></i>
                        <span>${req.type === 'switch'
                            ? `Waiting for ${esc(cls.teacherName)} to approve your move to <b>${esc(req.toName || 'the new class')}</b>.`
                            : `Waiting for ${esc(cls.teacherName)} to approve you leaving this class.`}</span>
                        <button class="btn btn-small btn-secondary" onclick="HomeView.cancelClassRequest('${esc(cls.code)}')">Cancel request</button>
                    </div>` : ''}
                    <div class="cl-class-grid">
                        <div class="cl-block">
                            <h5><i class="fas fa-list-check"></i> Homework</h5>
                            ${AssignmentView.renderStudentList(homework)}
                        </div>
                        ${cls.settings.showLeaderboard ? `
                        <div class="cl-block">
                            <h5><i class="fas fa-ranking-star"></i> Class leaderboard</h5>
                            <div id="cl-board">${HomeView.renderBoard(st.board || [])}</div>
                        </div>` : ''}
                    </div>
                </div>` : `
                <div class="join-buttons-row">
                    <button class="join-big-btn join-classroom-btn" onclick="HomeView.showJoinClassroom()">
                        <span class="join-icon"><i class="fas fa-chalkboard-user"></i></span>
                        <span class="join-text">
                            <span class="join-title">Join class</span>
                            <span class="join-subtitle">Type your teacher's code</span>
                        </span>
                        <span class="join-arrow">→</span>
                    </button>
                    <button class="join-big-btn join-game-btn" onclick="HomeView.showJoinGame()">
                        <span class="join-icon"><i class="fas fa-gamepad"></i></span>
                        <span class="join-text">
                            <span class="join-title">Join game</span>
                            <span class="join-subtitle">Enter game code</span>
                        </span>
                        <span class="join-arrow">→</span>
                    </button>
                </div>
                ${joinWaits.map(r => `
                    <div class="cl-wait">
                        <i class="fas fa-hourglass-half"></i>
                        <span>Waiting for ${esc(r.teacherName || 'the teacher')} to accept you into <b>${esc(r.className || r.code)}</b>.</span>
                        <button class="btn btn-small btn-secondary" onclick="HomeView.cancelClassRequest('${esc(r.code)}')">Cancel request</button>
                    </div>`).join('')}
                ${joinWaits.length ? '' : `
                <div class="no-classrooms-card">
                    <p>You're not in a class yet.</p>
                    <p class="hint">Ask your teacher for the class code. In a class you get homework, a class leaderboard, and your teacher can see what to help you with.</p>
                </div>`}`}
                ${cls ? `<button class="cl-link-btn" onclick="HomeView.showJoinGame()"><i class="fas fa-gamepad"></i> Join a live game</button>` : ''}
                ${games.length ? `
                    <div class="live-games">
                        <h4>🎮 Live Games</h4>
                        <div class="live-games-list">
                            ${games.map(g => `
                                <div class="live-game-card">
                                    <span class="game-icon">${g.gameType === 'race' ? '🏎️' : '⚡'}</span>
                                    <div class="game-details">
                                        <span class="game-name">${g.gameType === 'race' ? 'Car Race' : 'Speed Run'}</span>
                                        <span class="game-classroom">${esc(g.classroomName)}</span>
                                        <span class="game-status-badge status-${esc(g.status)}">${esc(g.status)}</span>
                                    </div>
                                    <button class="btn btn-small btn-primary" onclick="HomeView.joinGame('${Classroom.key(g.id)}')">${g.status === 'waiting' ? 'Join' : 'Watch'}</button>
                                </div>`).join('')}
                        </div>
                    </div>` : ''}
            </section>`;
        } catch (error) {
            console.error('Classroom section render error:', error);
            return '';
        }
    },

    renderBoard: (list) => {
        if (!list.length) return '<p class="cl-muted">Loading…</p>';
        const me = typeof ClassStore !== 'undefined' ? ClassStore.uid() : '';
        const esc = (s) => Helpers.escapeHtml(String(s == null ? '' : s));
        const myIdx = list.findIndex(s => s.uid === me);
        const top = list.slice(0, 5);
        const row = (s, i) => `<li class="${s.uid === me ? 'me' : ''}"><span class="cl-rank">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><span class="cl-who">${esc(s.username)}${s.uid === me ? ' (you)' : ''}</span><span class="cl-xp">${(s.xp || 0).toLocaleString()} XP</span></li>`;
        let gap = '';
        if (myIdx >= 5) {
            const ahead = list[myIdx - 1];
            gap = `${row(list[myIdx], myIdx)}<li class="cl-gap">${ahead ? `${((ahead.xp || 0) - (list[myIdx].xp || 0) + 1).toLocaleString()} XP to pass ${esc(ahead.username)}` : ''}</li>`;
        }
        return `<ol class="cl-board">${top.map(row).join('')}${gap}</ol>`;
    },

    redrawClass: () => {
        const el = document.getElementById('cl-home');
        if (!el) return;
        const html = HomeView.renderClassroomSection();
        if (!html) return;
        const t = document.createElement('div');
        t.innerHTML = html.trim();
        el.replaceWith(t.firstElementChild);
    },

    showNotices: () => {
        if (typeof Classroom === 'undefined') return;
        Classroom.takeNotices().forEach((n, i) => setTimeout(() => {
            Toast.show(n.text, n.kind === 'approved' || n.kind === 'joined' ? 'success' : n.kind === 'denied' || n.kind === 'removed' || n.kind === 'closed' ? 'warning' : 'info', 7000);
        }, i * 600));
    },

    /** Runs after the home page is on screen */
    initClass: () => {
        if (typeof Classroom === 'undefined' || typeof Auth === 'undefined') return;
        if (HomeView._classOff) HomeView._classOff();
        HomeView._classOff = typeof EventBus !== 'undefined' ? EventBus.on('classroom:changed', (e) => {
            if (e && e.role === 'teacher') return;
            HomeView.redrawClass();
            HomeView.showNotices();
            HomeView.loadBoard();
        }) : null;
        // An invite link was opened: offer to join
        const pending = Classroom.takeInvite();
        if (pending) {
            if (Auth.isStudent()) setTimeout(() => HomeView.showJoinClassroom(pending), 400);
            else if (Auth.isTeacher()) Toast.show(`That's a class invite (${pending}). Log in with a student account to join it.`, 'info', 7000);
        }
        if (!Auth.isStudent()) return;
        HomeView.showNotices();
        Classroom.refreshStudent().then(() => {
            HomeView.loadBoard();
            if (typeof Assignment !== 'undefined') Assignment.refreshStudent();
        });
        HomeView.loadBoard();
    },

    loadBoard: async () => {
        const cls = Classroom.myClass();
        if (!cls || !cls.settings.showLeaderboard || !document.getElementById('cl-board')) return;
        const r = await Classroom.leaderboard();
        const el = document.getElementById('cl-board');
        if (el) el.innerHTML = r.success ? HomeView.renderBoard(r.students) : `<p class="cl-muted">${Helpers.escapeHtml(r.error)}</p>`;
    },

    showJoinClassroom: async (prefill = '') => {
        if (!(await Classroom.ready())) return;
        const inClass = !!Classroom.myClass();
        Modal.show({
            title: inClass ? 'Switch to another class' : 'Join a class',
            content: `
                <div class="join-classroom-form cl-join">
                    <label for="classroom-code-input">${inClass ? "Type the code of the class you want to move to. Your teacher has to approve the move." : 'Type the 6-character code from your teacher:'}</label>
                    <div class="code-input-wrapper">
                        <input type="text" id="classroom-code-input" placeholder="K7MP2Q" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false"
                               value="${Helpers.escapeHtml(prefill)}" class="cl-code-input">
                    </div>
                    <div id="cl-join-msg" class="cl-join-msg" role="status" aria-live="polite"></div>
                </div>`,
            footer: `
                <button class="btn btn-secondary" id="join-cancel">Cancel</button>
                <button class="btn btn-primary" id="join-submit">${inClass ? 'Find class' : 'Join class'}</button>`
        });
        setTimeout(() => {
            const input = document.getElementById('classroom-code-input');
            const msg = document.getElementById('cl-join-msg');
            const btn = document.getElementById('join-submit');
            const say = (html, kind = 'error') => { msg.className = `cl-join-msg ${kind}`; msg.innerHTML = html; };
            input?.focus();
            input?.addEventListener('input', () => {
                const pos = input.selectionStart;
                input.value = input.value.toUpperCase();
                try { input.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
                say('', '');
            });
            document.getElementById('join-cancel')?.addEventListener('click', Modal.close);
            const go = async () => {
                if (btn.disabled) return;
                const code = Classroom.normalizeCode(input.value);
                const problem = Classroom.codeProblem(code);
                if (problem) { say(Helpers.escapeHtml(problem)); return; }
                btn.disabled = true;
                btn.classList.add('is-busy');
                say('Looking for the class…', 'info');
                const r = await Classroom.join(code);
                btn.disabled = false;
                btn.classList.remove('is-busy');
                if (r.success && r.status === 'joined') {
                    Modal.close();
                    Toast.show(`You joined ${r.classroom.name}! 🎉`, 'success');
                    try { if (typeof GameJuice !== 'undefined' && GameJuice.confetti) GameJuice.confetti(); } catch (e) { /* optional */ }
                    HomeView.redrawClass();
                    if (typeof Assignment !== 'undefined') Assignment.refreshStudent({ force: true });
                    HomeView.loadBoard();
                } else if (r.success && r.status === 'requested') {
                    Modal.close();
                    Toast.show(`Request sent. You'll join ${r.classroom.name} when ${r.classroom.teacherName} accepts.`, 'success', 6000);
                    HomeView.redrawClass();
                } else if (r.status === 'switch') {
                    const from = r.from || {};
                    say(`
                        <p>You're in <b>${Helpers.escapeHtml(from.name || 'a class')}</b>. To move to <b>${Helpers.escapeHtml(r.classroom.name)}</b> (${Helpers.escapeHtml(r.classroom.teacherName)}), ${Helpers.escapeHtml(from.teacherName || 'your teacher')} has to approve it first.</p>
                        <button class="btn btn-primary btn-small" id="cl-ask-switch">Ask to switch</button>`, 'info');
                    document.getElementById('cl-ask-switch')?.addEventListener('click', async (e) => {
                        e.currentTarget.disabled = true;
                        const s = await Classroom.requestSwitch(r.classroom.code);
                        if (s.success) {
                            Modal.close();
                            Toast.show(`Asked ${from.teacherName || 'your teacher'} to move you to ${r.classroom.name}.`, 'success', 6000);
                            HomeView.redrawClass();
                        } else {
                            say(Helpers.escapeHtml(s.error));
                        }
                    });
                } else {
                    say(Helpers.escapeHtml(r.error || 'Something went wrong. Please try again.'));
                }
            };
            btn?.addEventListener('click', go);
            input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
            if (prefill) go();
        }, 0);
    },

    leaveClassroom: async () => {
        const cls = Classroom.myClass();
        if (!cls) return;
        if (!(await Ask.confirm({ title: 'Leave this class?', message: `${cls.teacherName} has to approve it. You stay in "${cls.name}" until they do.`, ok: 'Ask to leave', icon: 'fa-door-open' }))) return;
        const r = await Classroom.requestLeave();
        Toast.show(r.success ? `Request sent to ${cls.teacherName}.` : r.error, r.success ? 'success' : 'error');
        HomeView.redrawClass();
    },

    cancelClassRequest: async (code) => {
        const r = await Classroom.cancelRequest(code);
        Toast.show(r.success ? 'Request cancelled' : r.error, r.success ? 'info' : 'error');
        HomeView.redrawClass();
    },

    joinGame: (gameId) => {
        if (typeof Classroom === 'undefined') {
            Toast.show('Classroom system unavailable', 'error');
            return;
        }
        const result = Classroom.joinGame(gameId);
        if (result.success) {
            const game = result.game;
            if (game.gameType === 'race' && typeof CarRace !== 'undefined') {
                CarRace.startAsPlayer(game);
            } else if (game.gameType === 'crypto' && typeof CryptoHack !== 'undefined') {
                CryptoHack.startAsPlayer(game);
            } else if (game.gameType === 'tower' && typeof TowerDefense !== 'undefined') {
                TowerDefense.startAsPlayer(game);
            } else if (game.gameType === 'factory' && typeof Factory !== 'undefined') {
                Factory.startAsPlayer(game);
            } else if (game.gameType === 'gold' && typeof GoldQuest !== 'undefined') {
                GoldQuest.startAsPlayer(game);
            } else {
                Toast.show('Game module not available', 'error');
            }
        } else {
            Toast.show(result.error, 'error');
        }
    },
    
    showJoinGame: () => {
        Modal.show({
            title: '🎮 Join a Game',
            content: `
                <div class="join-game-form">
                    <p>Enter the game code from your teacher:</p>
                    <div class="code-input-wrapper large-code">
                        <input type="text" id="game-code-input" 
                               placeholder="XXXXXX" 
                               maxlength="6"
                               autocomplete="off"
                               style="text-transform: uppercase; font-family: var(--font-mono); font-size: 2rem; text-align: center; letter-spacing: 0.4em; padding: 15px;">
                    </div>
                    <p class="join-hint">Game codes are 6 characters long</p>
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" id="game-join-cancel">Cancel</button>
                <button class="btn btn-primary" id="game-join-submit">Join Game</button>
            `
        });
        
        setTimeout(() => {
            const input = document.getElementById('game-code-input');
            input?.focus();
            
            // Auto-uppercase while typing
            input?.addEventListener('input', (e) => {
                e.target.value = e.target.value.toUpperCase();
            });
            
            document.getElementById('game-join-cancel')?.addEventListener('click', Modal.close);
            document.getElementById('game-join-submit')?.addEventListener('click', () => {
                const code = document.getElementById('game-code-input').value.trim().toUpperCase();
                if (code.length !== 6) {
                    Toast.show('Please enter a 6-character game code', 'error');
                    return;
                }
                
                // Find the game by code
                if (typeof Classroom === 'undefined' || typeof Classroom.findGameByCode !== 'function') {
                    Toast.show('Game system unavailable', 'error');
                    return;
                }
                const game = Classroom.findGameByCode(code);
                if (game) {
                    Modal.close();
                    HomeView.joinGame(game.id);
                } else {
                    Toast.show('Game not found. Check the code and try again.', 'error');
                }
            });
        }, 0);
    },
    
    // ==========================================
    // ONBOARDING FLOW
    // ==========================================
    
    showOnboarding: () => {
        const preferences = HomeView.getUserPreferences();
        
        Modal.show({
            title: '👋 Welcome to CS Master Pro!',
            content: `
                <div class="onboarding-form">
                    <p class="onboarding-intro">Let's personalize your learning experience. This only takes a minute!</p>
                    
                    <div class="onboarding-section">
                        <label class="onboarding-label">📅 When is your exam?</label>
                        <input type="date" id="onboarding-exam-date" class="onboarding-input" 
                               value="${preferences.examDate || ''}"
                               min="${new Date().toISOString().split('T')[0]}">
                        <span class="onboarding-hint">We'll help you stay on track!</span>
                    </div>
                    
                    <div class="onboarding-section">
                        <label class="onboarding-label">📊 What's your current skill level?</label>
                        <div class="skill-level-options">
                            <button type="button" class="skill-btn ${preferences.skillLevel === 'beginner' ? 'selected' : ''}" data-level="beginner">
                                🌱 Beginner
                                <span>Just starting out</span>
                            </button>
                            <button type="button" class="skill-btn ${preferences.skillLevel === 'intermediate' ? 'selected' : ''}" data-level="intermediate">
                                📈 Intermediate
                                <span>Know the basics</span>
                            </button>
                            <button type="button" class="skill-btn ${preferences.skillLevel === 'advanced' ? 'selected' : ''}" data-level="advanced">
                                🚀 Advanced
                                <span>Preparing for exam</span>
                            </button>
                        </div>
                    </div>
                    
                    <div class="onboarding-section">
                        <label class="onboarding-label">🎯 Which topics do you find challenging? (Select any)</label>
                        <div class="weak-topics-grid">
                            ${(TOPICS || []).map(topic => `
                                <label class="topic-checkbox ${(preferences.weakTopics || []).includes(topic.id) ? 'selected' : ''}">
                                    <input type="checkbox" value="${topic.id}" ${(preferences.weakTopics || []).includes(topic.id) ? 'checked' : ''}>
                                    <span class="topic-icon" style="background: ${topic.color}20; color: ${topic.color};">${topic.icon}</span>
                                    <span class="topic-name">${topic.name}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                </div>
                
                <style>
                    .onboarding-form { max-width: 500px; margin: 0 auto; }
                    .onboarding-intro { text-align: center; color: var(--text-secondary); margin-bottom: 1.5rem; }
                    .onboarding-section { margin-bottom: 1.5rem; }
                    .onboarding-label { display: block; font-weight: 600; margin-bottom: 0.5rem; }
                    .onboarding-input { width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 8px; background: var(--bg-secondary); color: var(--text-primary); font-size: 1rem; }
                    .onboarding-hint { display: block; font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem; }
                    .skill-level-options { display: flex; gap: 0.75rem; flex-wrap: wrap; }
                    .skill-btn { flex: 1; min-width: 120px; padding: 1rem; border: 2px solid var(--border); border-radius: 12px; background: var(--bg-secondary); cursor: pointer; text-align: center; transition: all 0.2s; display: flex; flex-direction: column; align-items: center; gap: 0.25rem; }
                    .skill-btn span { font-size: 0.8rem; color: var(--text-muted); }
                    .skill-btn:hover { border-color: var(--primary); }
                    .skill-btn.selected { border-color: var(--primary); background: rgba(16, 185, 129, 0.2); color: var(--primary-light); }
                    .weak-topics-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.5rem; max-height: 200px; overflow-y: auto; padding: 0.5rem; }
                    .topic-checkbox { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem; border: 2px solid var(--border); border-radius: 8px; cursor: pointer; transition: all 0.2s; user-select: none; }
                    .topic-checkbox:hover { border-color: var(--primary); background: rgba(16, 185, 129, 0.05); }
                    .topic-checkbox.selected { border-color: var(--primary); background: rgba(16, 185, 129, 0.2); }
                    .topic-checkbox.selected::before { content: '✓ '; color: var(--primary-light); font-weight: bold; }
                    .topic-checkbox input { display: none; }
                    .topic-icon { width: 28px; height: 28px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; }
                    .topic-name { font-size: 0.85rem; flex: 1; }
                </style>
            `,
            footer: `
                <button class="btn btn-secondary" id="onboarding-skip">Skip for now</button>
                <button class="btn btn-primary" id="onboarding-save">Let's Go! 🚀</button>
            `,
            // However it is closed (Skip, the X or Esc), don't ask again on every visit
            onClose: () => localStorage.setItem(HomeView.ONBOARDING_KEY, 'true')
        });
        
        setTimeout(() => {
            // Skill level selection
            document.querySelectorAll('.skill-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.skill-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                });
            });
            
            // Topic checkbox selection - simplified
            document.querySelectorAll('.topic-checkbox').forEach(label => {
                label.addEventListener('click', (e) => {
                    e.preventDefault();
                    const checkbox = label.querySelector('input');
                    if (checkbox) {
                        checkbox.checked = !checkbox.checked;
                        if (checkbox.checked) {
                            label.classList.add('selected');
                        } else {
                            label.classList.remove('selected');
                        }
                    }
                });
            });
            
            // Skip button
            document.getElementById('onboarding-skip')?.addEventListener('click', () => {
                Modal.close();
            });
            
            // Save button
            document.getElementById('onboarding-save')?.addEventListener('click', () => {
                const examDate = document.getElementById('onboarding-exam-date')?.value || '';
                const skillLevel = document.querySelector('.skill-btn.selected')?.dataset.level || 'beginner';
                const weakTopics = Array.from(document.querySelectorAll('.topic-checkbox input:checked')).map(cb => cb.value);
                
                const preferences = {
                    examDate,
                    skillLevel,
                    weakTopics,
                    onboardingCompletedAt: new Date().toISOString()
                };
                
                HomeView.saveUserPreferences(preferences);
                
                Modal.close();
                Toast.show('Welcome! Your preferences have been saved 🎉', 'success');
                
                // Emit event for other components
                if (typeof EventBus !== 'undefined') {
                    EventBus.emit(EventBus.Events?.USER_PREFERENCES_SAVED || 'user:preferences_saved', preferences);
                }
                
                // Refresh home view to show personalized content
                Router.navigate('home');
            });
        }, 100);
    },
    
    getUserPreferences: () => {
        try {
            const stored = localStorage.getItem(HomeView.PREFERENCES_KEY);
            return stored ? JSON.parse(stored) : {};
        } catch (e) {
            return {};
        }
    },
    
    saveUserPreferences: (preferences) => {
        try {
            localStorage.setItem(HomeView.PREFERENCES_KEY, JSON.stringify(preferences));
        } catch (e) {
            console.error('Failed to save preferences:', e);
        }
    },
    
    // ==========================================
    // DAILY GOALS SYSTEM
    // ==========================================
    
    getDailyGoalsData: () => {
        try {
            // Check for demo mode - show impressive progress
            const isDemoMode = typeof DemoMode !== 'undefined' && DemoMode.isActive();
            if (isDemoMode) {
                const streakData = localStorage.getItem('csmaster_streaks');
                if (streakData) {
                    try {
                        const parsed = JSON.parse(streakData);
                        if (parsed.todayProgress) {
                            return {
                                date: new Date().toDateString(),
                                questions: parsed.todayProgress.questionsAnswered || 18,
                                correct: parsed.todayProgress.correctAnswers || 15,
                                topics: ['problem-solving', 'networks', 'programming'],
                                games: 2
                            };
                        }
                    } catch (e) {
                        // Continue with stored data
                    }
                }
                // Demo fallback
                return {
                    date: new Date().toDateString(),
                    questions: 18,
                    correct: 15,
                    topics: ['problem-solving', 'networks', 'programming'],
                    games: 2
                };
            }
            
            const stored = localStorage.getItem(HomeView.DAILY_GOALS_KEY);
            const data = stored ? JSON.parse(stored) : {};
            
            // Check if it's a new day - reset if needed
            const today = new Date().toDateString();
            if (data.date !== today) {
                return {
                    date: today,
                    questions: 0,
                    correct: 0,
                    topics: [],
                    games: 0
                };
            }
            
            return data;
        } catch (e) {
            return {
                date: new Date().toDateString(),
                questions: 0,
                correct: 0,
                topics: [],
                games: 0
            };
        }
    },
    
    saveDailyGoalsData: (data) => {
        try {
            data.date = new Date().toDateString();
            localStorage.setItem(HomeView.DAILY_GOALS_KEY, JSON.stringify(data));
        } catch (e) {
            console.error('Failed to save daily goals:', e);
        }
    },
    
    trackQuestion: (isCorrect, topicId = null) => {
        const data = HomeView.getDailyGoalsData();
        data.questions++;
        if (isCorrect) data.correct++;
        
        if (topicId && !data.topics.includes(topicId)) {
            data.topics.push(topicId);
        }
        
        HomeView.saveDailyGoalsData(data);
        
        // Emit event
        if (typeof EventBus !== 'undefined') {
            EventBus.emit(EventBus.Events?.GOAL_PROGRESS || 'goal:progress', data);
        }
        
        // Check for goal completion
        HomeView.checkGoalCompletion(data);
    },
    
    trackGame: () => {
        const data = HomeView.getDailyGoalsData();
        data.games++;
        HomeView.saveDailyGoalsData(data);
        
        if (typeof EventBus !== 'undefined') {
            EventBus.emit(EventBus.Events?.GOAL_PROGRESS || 'goal:progress', data);
        }
        
        HomeView.checkGoalCompletion(data);
    },
    
    trackTopic: (topicId) => {
        const data = HomeView.getDailyGoalsData();
        if (!data.topics.includes(topicId)) {
            data.topics.push(topicId);
            HomeView.saveDailyGoalsData(data);
            
            if (typeof EventBus !== 'undefined') {
                EventBus.emit(EventBus.Events?.GOAL_PROGRESS || 'goal:progress', data);
            }
            
            HomeView.checkGoalCompletion(data);
        }
    },
    
    checkGoalCompletion: (data) => {
        const goals = HomeView.DAILY_GOALS;
        
        if (data.questions >= goals.questions.target && 
            data.correct >= goals.correct.target && 
            data.topics.length >= goals.topics.target && 
            data.games >= goals.games.target) {
            
            // All goals complete!
            if (!data.allGoalsCompleteShown) {
                data.allGoalsCompleteShown = true;
                HomeView.saveDailyGoalsData(data);
                Toast.show('🎉 Amazing! All daily goals completed!', 'success');
                
                if (typeof EventBus !== 'undefined') {
                    EventBus.emit(EventBus.Events?.GOAL_COMPLETE || 'goal:complete', data);
                }
            }
        }
    },
    
    renderDailyGoals: () => {
        const data = HomeView.getDailyGoalsData();
        const goals = HomeView.DAILY_GOALS;
        
        const renderGoalBar = (current, target, icon, label) => {
            const percent = Math.min(100, (current / target) * 100);
            const isComplete = current >= target;
            
            return `
                <div class="daily-goal-item ${isComplete ? 'complete' : ''}">
                    <div class="goal-header">
                        <span class="goal-icon">${icon}</span>
                        <span class="goal-label">${label}</span>
                        <span class="goal-count">${isComplete ? `<i class="fas fa-check" aria-hidden="true"></i> ${target}/${target}` : `${current}/${target}`}</span>
                    </div>
                    <div class="goal-bar-bg">
                        <div class="goal-bar-fill ${isComplete ? 'complete' : ''}" style="width: ${percent}%"></div>
                    </div>
                </div>
            `;
        };
        
        const topicsCount = Array.isArray(data.topics) ? data.topics.length : 0;
        
        return `
            <div class="card-new daily-goals-card">
                <div class="card-header">
                    <h2>🎯 Daily Goals</h2>
                    <span class="goals-reset-time">Resets at midnight</span>
                </div>
                <div class="daily-goals-content">
                    ${renderGoalBar(data.questions, goals.questions.target, goals.questions.icon, goals.questions.label)}
                    ${renderGoalBar(data.correct, goals.correct.target, goals.correct.icon, goals.correct.label)}
                    ${renderGoalBar(topicsCount, goals.topics.target, goals.topics.icon, goals.topics.label)}
                    ${renderGoalBar(data.games, goals.games.target, goals.games.icon, goals.games.label)}
                </div>
            </div>
            
            <style>
                .daily-goals-card { margin-bottom: 1rem; }
                .goals-reset-time { font-size: 0.75rem; color: var(--text-muted); }
                .daily-goals-content { display: flex; flex-direction: column; gap: 0.75rem; }
                .daily-goal-item { padding: 0.5rem 0; }
                .daily-goal-item.complete .goal-icon { animation: bounce 0.5s ease; }
                .goal-header { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; }
                .goal-icon { font-size: 1.1rem; }
                .goal-label { flex: 1; font-size: 0.9rem; color: var(--text-secondary); }
                .goal-count { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); }
                .goal-bar-bg { height: 8px; background: var(--bg-tertiary); border-radius: 4px; overflow: hidden; }
                .goal-bar-fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--primary-light)); border-radius: 4px; transition: width 0.3s ease; }
                .goal-bar-fill.complete { background: linear-gradient(90deg, #10b981, #34d399); }
                @keyframes bounce { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }
            </style>
        `;
    }

};