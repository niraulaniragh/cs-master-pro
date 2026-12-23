/**
 * DemoMode.js - Pre-populated demo data for presentations
 * Starts with the ?demo=true URL parameter and stays on while the demo account is signed in
 * Shows demo badge and provides quick reset functionality
 */

const DemoMode = {
    DEMO_KEY: 'csmaster_demo_mode',
    DEMO_EMAIL: 'demo@csmaster.pro',
    DEMO_USERNAME: 'DemoStudent',
    DEMO_PASSWORD: 'Demo2024!',
    
    // Check if demo mode should be active
    isActive: () => {
        // While someone is logged in, only the demo accounts are in demo mode (badge,
        // Exit button, sample goals), whatever the address says. Otherwise
        // ?demo=true in the address starts the demo.
        try {
            const who = UserStorage.account();
            if (who) return UserStorage.isDemo(who);
            return new URLSearchParams(window.location.search).get('demo') === 'true';
        } catch (e) {
            return false;
        }
    },
    
    // Initialize demo mode on page load
    init: async () => {
        if (DemoMode.isActive()) {
            console.log('🎬 Demo Mode Active');
            DemoMode.addDemoBadge();
            
            // If not logged in, try to setup demo account
            if (typeof Auth !== 'undefined' && !Auth.isLoggedIn()) {
                await DemoMode.setupDemoAccount();
            } else if (UserStorage.account() === DemoMode.DEMO_EMAIL) {
                DemoMode.addDemoReviewHistory(); // so the Analytics page has charts to show
            }
        }
    },
    
    // Add demo mode badge to navigation
    addDemoBadge: () => {
        // Remove existing badge if any
        const existingBadge = document.querySelector('.demo-mode-badge');
        if (existingBadge) existingBadge.remove();
        
        // Create and add badge
        const badge = document.createElement('div');
        badge.className = 'demo-mode-badge';
        badge.innerHTML = `
            <span class="demo-badge-text"><i class="fa-solid fa-clapperboard" aria-hidden="true"></i> Demo mode</span>
            <button class="demo-reset-btn" onclick="DemoMode.showResetDialog()" title="Reset Demo">↻</button>
        `;
        
        // Add styles if not already present
        if (!document.getElementById('demo-mode-styles')) {
            const style = document.createElement('style');
            style.id = 'demo-mode-styles';
            style.textContent = `
                .demo-mode-badge {
                    position: fixed;
                    top: 70px;
                    right: 20px;
                    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                    color: #000;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                    font-weight: 700;
                    z-index: 9999;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    box-shadow: 0 4px 20px rgba(245, 158, 11, 0.4);
                    animation: demo-pulse 2s ease-in-out infinite;
                }
                @keyframes demo-pulse {
                    0%, 100% { box-shadow: 0 4px 20px rgba(245, 158, 11, 0.4); }
                    50% { box-shadow: 0 4px 30px rgba(245, 158, 11, 0.6); }
                }
                .demo-badge-text {
                    letter-spacing: 0.05em;
                }
                .demo-reset-btn {
                    background: rgba(0,0,0,0.2);
                    border: none;
                    color: #000;
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    cursor: pointer;
                    font-size: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                }
                .demo-reset-btn:hover {
                    background: rgba(0,0,0,0.3);
                    transform: rotate(180deg);
                }
                .demo-dialog-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.7);
                    z-index: 10000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    animation: fadeIn 0.2s ease;
                }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .demo-dialog {
                    background: #161b22;
                    border: 1px solid #30363d;
                    border-radius: 12px;
                    padding: 30px;
                    max-width: 400px;
                    text-align: center;
                }
                .demo-dialog h3 {
                    margin: 0 0 15px 0;
                    color: #e6edf3;
                }
                .demo-dialog p {
                    color: #8b949e;
                    margin: 0 0 25px 0;
                }
                .demo-dialog-btns {
                    display: flex;
                    gap: 10px;
                    justify-content: center;
                }
                .demo-dialog-btns button {
                    padding: 10px 24px;
                    border-radius: 6px;
                    border: none;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s;
                }
                .demo-dialog-btns .cancel {
                    background: #30363d;
                    color: #e6edf3;
                }
                .demo-dialog-btns .cancel:hover {
                    background: #484f58;
                }
                .demo-dialog-btns .reset {
                    background: #f59e0b;
                    color: #000;
                }
                .demo-dialog-btns .reset:hover {
                    background: #d97706;
                }
                .demo-dialog-btns .exit {
                    background: #ef4444;
                    color: #fff;
                }
                .demo-dialog-btns .exit:hover {
                    background: #dc2626;
                }
                @media (max-width: 768px) {
                    .demo-mode-badge {
                        top: auto;
                        bottom: 80px;
                        right: 10px;
                        font-size: 0.7rem;
                        padding: 6px 12px;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(badge);
    },
    
    // Show reset dialog
    showResetDialog: () => {
        const overlay = document.createElement('div');
        overlay.className = 'demo-dialog-overlay';
        overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
        overlay.innerHTML = `
            <div class="demo-dialog">
                <h3>🎬 Demo Options</h3>
                <p>What would you like to do?</p>
                <div class="demo-dialog-btns">
                    <button class="cancel" onclick="this.closest('.demo-dialog-overlay').remove()">Cancel</button>
                    <button class="reset" onclick="DemoMode.resetDemo()">Reset Demo</button>
                    <button class="exit" onclick="DemoMode.exitDemo()">Exit Demo</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    },
    
    // Remove only the demo account and its data. This used to delete every
    // account, classroom, leaderboard and review history on the device.
    removeDemoData: () => {
        try {
            const users = JSON.parse(localStorage.getItem('csmaster_users') || '{}');
            Object.keys(users).filter(UserStorage.isDemo).forEach(email => {
                UserStorage.removeAllFor(email, users[email].username);
                delete users[email];
            });
            localStorage.setItem('csmaster_users', JSON.stringify(users));
            // The demo teacher's sample classes
            const classes = JSON.parse(localStorage.getItem('csmaster_class_db') || '{}');
            Object.keys(classes).filter(k => /^classrooms\/DEMO0\d/.test(k)).forEach(k => delete classes[k]);
            localStorage.setItem('csmaster_class_db', JSON.stringify(classes));
            ['csmaster_class_leaderboard_demo-classroom-001', 'csmaster_speedrun_leaderboard', 'csmaster_millionaire_leaderboard'].forEach(k => localStorage.removeItem(k));

            const session = JSON.parse(localStorage.getItem('csmaster_session') || 'null');
            if (!session || UserStorage.isDemo(session.email)) {
                localStorage.removeItem('csmaster_session');
                // The saved copy of the demo's progress shouldn't greet the next visitor
                localStorage.removeItem('csmaster_user');
                localStorage.removeItem('cs_user');
            }
        } catch (error) {
            console.warn('DemoMode: could not remove demo data', error);
        }
        localStorage.removeItem('csmaster_demo_mode');
    },

    // Reset demo to fresh state
    resetDemo: () => {
        DemoMode.removeDemoData();
        // Redirect to demo-accounts page
        window.location.href = 'demo-accounts.html';
    },
    
    // Exit demo mode
    exitDemo: () => {
        DemoMode.removeDemoData();
        // Redirect to landing page
        window.location.href = 'index.html';
    },
    
    // Setup or restore demo account
    setupDemoAccount: async () => {
        try {
            const users = JSON.parse(localStorage.getItem('csmaster_users') || '{}');
            
            // Check if demo account exists and has correct password
            if (!users[DemoMode.DEMO_EMAIL]) {
                console.log('🎬 Creating demo account...');
                
                // Create account using Auth.register if available
                if (typeof Auth !== 'undefined' && Auth.register) {
                    const result = await Auth.register(
                        DemoMode.DEMO_USERNAME,
                        DemoMode.DEMO_EMAIL,
                        DemoMode.DEMO_PASSWORD,
                        'student'
                    );
                    
                    if (!result.success) {
                        console.error('Failed to create demo account:', result.error);
                        return;
                    }
                }
            }
            
            // Add demo profile data
            DemoMode.addDemoStats();
            DemoMode.addDemoReviewHistory();
            
            // Auto-login
            if (typeof Auth !== 'undefined' && Auth.login) {
                const loginResult = await Auth.login(DemoMode.DEMO_EMAIL, DemoMode.DEMO_PASSWORD);
                if (loginResult.success) {
                    console.log('🎬 Demo account logged in');
                    // A normal login reloads the page; this one doesn't, so load the
                    // demo profile into the app state and refresh the header by hand.
                    if (typeof AppState !== 'undefined') {
                        const demoUser = Auth.getCurrentUser && Auth.getCurrentUser();
                        if (demoUser && demoUser.profile && typeof AppState.initWithProfile === 'function') {
                            AppState.initWithProfile(demoUser.profile);
                        }
                        if (typeof AppState.updateNavUser === 'function') AppState.updateNavUser();
                        if (typeof AppState.updateNavStats === 'function') AppState.updateNavStats();
                    }
                    if (typeof Toast !== 'undefined') {
                        Toast.show('Welcome to the demo!', 'success');
                    }
                    // Navigate to home. The router ignores requests while a page
                    // transition is still running, so retry briefly until it lands.
                    if (typeof Router !== 'undefined' && Router.navigate) {
                        const goHome = (tries = 0) => {
                            Router.navigate('home');
                            setTimeout(() => {
                                if (window.location.hash !== '#home' && tries < 6) goHome(tries + 1);
                            }, 400);
                        };
                        goHome();
                    }
                }
            }
            
        } catch (error) {
            console.error('DemoMode setup error:', error);
        }
    },
    
    // Give the demo account a practice history so the Analytics page has real
    // charts. Replays answers through the normal spaced-repetition code (about
    // 86% correct). Runs once: skipped when review data already exists.
    addDemoReviewHistory: () => {
        try {
            if (typeof SRSSystem === 'undefined' || typeof SRSSystem.recordAnswer !== 'function') return;
            if (typeof QUESTIONS === 'undefined' || !Array.isArray(QUESTIONS)) return;
            const existing = SRSSystem.getData ? SRSSystem.getData() : {};
            if (existing && Object.keys(existing).length > 0) return;

            const pool = QUESTIONS.filter(q => q && q.id && !q.duplicateOf).slice(0, 150);
            pool.forEach((q, i) => {
                const reviews = 1 + (i % 6);
                for (let k = 0; k < reviews; k++) {
                    SRSSystem.recordAnswer(q.id, (i * 3 + k * 5) % 7 !== 0);
                }
            });
        } catch (error) {
            console.error('DemoMode review history error:', error);
        }
    },

    // Add impressive stats to demo account
    addDemoStats: () => {
        try {
            const users = JSON.parse(localStorage.getItem('csmaster_users') || '{}');
            
            // Correct achievement IDs matching State.js ACHIEVEMENTS array
            const achievements = [
                'first_quiz', 'streak_5', 'streak_10', 'perfect', 
                'level_5', 'level_10', 'all_topics', 'note_reader', 
                'tool_master', 'century', 'flashcard_master',
                'speed_demon', 'speed_master', 'battle_veteran', 'undefeated',
                'speed_typist', 'perfect_accuracy', 'millionaire', 'quiz_master',
                'boss_slayer', 'champion', 'flawless',
                'daily_streak_7'
            ];
            
            if (users[DemoMode.DEMO_EMAIL]) {
                users[DemoMode.DEMO_EMAIL].profile = {
                    xp: 32500,
                    level: 35,
                    totalCorrect: 4150,
                    totalAnswered: 4800,
                    streak: 21,
                    longestStreak: 28,
                    lastActive: new Date().toISOString(),
                    achievements: achievements,
                    topicsStudied: [
                        { id: 'problem-solving', answered: 523, correct: 448 },
                        { id: 'data-representation', answered: 456, correct: 398 },
                        { id: 'programming', answered: 489, correct: 421 },
                        { id: 'computer-systems', answered: 387, correct: 334 },
                        { id: 'networks', answered: 412, correct: 356 },
                        { id: 'security', answered: 378, correct: 321 }
                    ],
                    gamesPlayed: {
                        speedrun: { played: 89, won: 72, bestScore: 3850 },
                        battlemode: { played: 67, won: 51, bestScore: 2400 },
                        bossbattle: { played: 45, won: 38, bestScore: 12500 },
                        millionaire: { played: 34, won: 18, bestScore: 1000000 },
                        memorymatch: { played: 56, won: 48, bestScore: 4800 }
                    }
                };
                users[DemoMode.DEMO_EMAIL].avatarColor = '#8b5cf6';
                users[DemoMode.DEMO_EMAIL].avatarEmoji = '🚀';
                
                localStorage.setItem('csmaster_users', JSON.stringify(users));
            }
            
            // Set streak data
            const streakData = {
                currentStreak: 21,
                longestStreak: 28,
                lastActiveDate: new Date().toDateString(),
                totalDaysActive: 65,
                streakFreezes: 2,
                todayProgress: {
                    date: new Date().toDateString(),
                    questionsAnswered: 32,
                    correctAnswers: 28,
                    studyMinutes: 45,
                    flashcardsReviewed: 15
                },
                unlockedRewards: [3, 7, 14],
                history: []
            };
            localStorage.setItem('csmaster_streaks', JSON.stringify(streakData));
            
            // Set leaderboard with global players
            const leaderboard = [
                { username: 'DemoStudent', xp: 32500, level: 35, streak: 21, country: '🌍', avatar: '🚀', isCurrentUser: true },
                { username: 'CodeNinja_JP', xp: 31200, level: 34, streak: 45, country: '🇯🇵', avatar: '🥷' },
                { username: 'AlgoQueen', xp: 28400, level: 31, streak: 28, country: '🇺🇸', avatar: '👑' },
                { username: 'ByteWizard', xp: 26800, level: 29, streak: 19, country: '🇬🇧', avatar: '🧙‍♂️' },
                { username: 'DataDragon', xp: 24100, level: 27, streak: 15, country: '🇩🇪', avatar: '🐉' }
            ];
            localStorage.setItem('csmaster_leaderboard', JSON.stringify(leaderboard));
            
            // Set boss battle stats (all bosses defeated for demo)
            localStorage.setItem('csmaster_bossbattle_stats', JSON.stringify({
                defeated: ['binary-beast', 'algorithm-dragon', 'network-ninja', 'hardware-golem', 'security-specter', 'code-kraken', 'database-demon', 'final-boss'],
                totalDamage: 45800,
                perfectKills: 5,
                totalBattles: 45
            }));
            
            console.log('🎬 Demo stats added');
            
        } catch (error) {
            console.error('Error adding demo stats:', error);
        }
    }
};

// Auto-initialize when Auth is ready
if (typeof window !== 'undefined') {
    window.DemoMode = DemoMode;
    
    // Initialize after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => DemoMode.init(), 100);
        });
    } else {
        setTimeout(() => DemoMode.init(), 100);
    }
}
