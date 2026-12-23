/**
 * Leaderboard.js - Interactive Leaderboard
 * Ranks the accounts stored in this browser. In demo mode (?demo=true) it
 * adds simulated "global" players and activity for presentations.
 */

const Leaderboard = {
    // Cache for rankings
    _cache: null,
    _cacheTimestamp: 0,
    _cacheTTL: 5000,
    
    // Auto-refresh interval
    _refreshInterval: null,
    _refreshRate: 10000, // 10 seconds
    
    // Global simulated players (to make the leaderboard feel alive)
    _globalPlayers: [
        { username: 'ByteMaster_UK', country: '🇬🇧', xp: 89500, level: 52, achievements: 24, streak: 45, avatar: '🧙‍♂️', color: '#8b5cf6' },
        { username: 'CodeNinja_JP', country: '🇯🇵', xp: 78200, level: 48, achievements: 22, streak: 38, avatar: '🥷', color: '#ef4444' },
        { username: 'AlgoQueen_US', country: '🇺🇸', xp: 72100, level: 45, achievements: 21, streak: 32, avatar: '👑', color: '#f59e0b' },
        { username: 'DataWizard_DE', country: '🇩🇪', xp: 68400, level: 43, achievements: 20, streak: 28, avatar: '🧪', color: '#10b981' },
        { username: 'PythonPro_IN', country: '🇮🇳', xp: 61200, level: 40, achievements: 19, streak: 25, avatar: '🐍', color: '#3b82f6' },
        { username: 'BinaryBoss_AU', country: '🇦🇺', xp: 55800, level: 38, achievements: 18, streak: 21, avatar: '💻', color: '#ec4899' },
        { username: 'LogicLord_CA', country: '🇨🇦', xp: 51200, level: 36, achievements: 17, streak: 19, avatar: '🎯', color: '#14b8a6' },
        { username: 'StackStar_BR', country: '🇧🇷', xp: 47500, level: 34, achievements: 16, streak: 17, avatar: '⭐', color: '#f97316' },
        { username: 'ArrayAce_FR', country: '🇫🇷', xp: 43200, level: 32, achievements: 15, streak: 15, avatar: '🎮', color: '#6366f1' },
        { username: 'LoopLegend_KR', country: '🇰🇷', xp: 39800, level: 30, achievements: 14, streak: 13, avatar: '🔄', color: '#84cc16' },
        { username: 'RecursiveRex_NL', country: '🇳🇱', xp: 36100, level: 28, achievements: 13, streak: 11, avatar: '🦖', color: '#a855f7' },
        { username: 'HashHero_ES', country: '🇪🇸', xp: 32500, level: 26, achievements: 12, streak: 10, avatar: '🦸', color: '#22c55e' },
        { username: 'SortingSensei_IT', country: '🇮🇹', xp: 28900, level: 24, achievements: 11, streak: 9, avatar: '🥋', color: '#0ea5e9' },
        { username: 'DebugDragon_PL', country: '🇵🇱', xp: 25200, level: 22, achievements: 10, streak: 8, avatar: '🐉', color: '#f43f5e' },
        { username: 'FunctionFox_SE', country: '🇸🇪', xp: 21800, level: 20, achievements: 9, streak: 7, avatar: '🦊', color: '#eab308' },
        { username: 'ClassCrafter_MX', country: '🇲🇽', xp: 18500, level: 18, achievements: 8, streak: 6, avatar: '🛠️', color: '#06b6d4' },
        { username: 'BitBuster_ZA', country: '🇿🇦', xp: 15200, level: 16, achievements: 7, streak: 5, avatar: '💥', color: '#d946ef' },
        { username: 'SyntaxSage_SG', country: '🇸🇬', xp: 12100, level: 14, achievements: 6, streak: 4, avatar: '📚', color: '#78716c' },
        { username: 'VariableViking_NO', country: '🇳🇴', xp: 9200, level: 12, achievements: 5, streak: 3, avatar: '⚔️', color: '#0284c7' },
        { username: 'MethodMaster_NZ', country: '🇳🇿', xp: 6500, level: 10, achievements: 4, streak: 2, avatar: '🎓', color: '#16a34a' }
    ],
    
    // Activity simulation
    _lastActivityTime: Date.now(),
    _activityLog: [],

    // The made-up "global" players and their activity are only for ?demo=true
    // presentations. Real students see the accounts stored in this browser,
    // since progress is saved on the device and there is no shared server.
    isDemo: () => typeof DemoMode !== 'undefined' && typeof DemoMode.isActive === 'function' && DemoMode.isActive(),

    /**
     * Escape HTML for safe display
     */
    escapeHtml: (text) => {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Clear the rankings cache
     */
    clearCache: () => {
        Leaderboard._cache = null;
        Leaderboard._cacheTimestamp = 0;
    },

    /**
     * Simulate global player activity (makes leaderboard feel alive)
     */
    simulateActivity: () => {
        const now = Date.now();
        if (now - Leaderboard._lastActivityTime < 8000) return; // Min 8s between activities
        
        Leaderboard._lastActivityTime = now;
        
        // Pick a random global player
        const playerIndex = Math.floor(Math.random() * Leaderboard._globalPlayers.length);
        const player = Leaderboard._globalPlayers[playerIndex];
        
        // Random activity
        const activities = [
            { type: 'xp', amount: Math.floor(Math.random() * 150) + 50 },
            { type: 'streak', amount: 1 },
            { type: 'achievement', name: ['Quiz Master', 'Speed Demon', 'Perfect Score', 'Streak Hero'][Math.floor(Math.random() * 4)] }
        ];
        
        const activity = activities[Math.floor(Math.random() * activities.length)];
        
        if (activity.type === 'xp') {
            player.xp += activity.amount;
            Leaderboard._activityLog.unshift({
                player: player.username,
                country: player.country,
                message: `earned ${activity.amount} XP`,
                icon: '⭐',
                time: now
            });
        } else if (activity.type === 'streak') {
            player.streak += 1;
            Leaderboard._activityLog.unshift({
                player: player.username,
                country: player.country,
                message: `extended streak to ${player.streak} days`,
                icon: '🔥',
                time: now
            });
        } else if (activity.type === 'achievement') {
            player.achievements += 1;
            Leaderboard._activityLog.unshift({
                player: player.username,
                country: player.country,
                message: `unlocked "${activity.name}"`,
                icon: '🏆',
                time: now
            });
        }
        
        // Keep only last 10 activities
        Leaderboard._activityLog = Leaderboard._activityLog.slice(0, 10);
        
        // Clear cache to force refresh
        Leaderboard.clearCache();
    },

    /**
     * Get all users sorted by XP (including global players)
     */
    getRankings: (forceRefresh = false) => {
        try {
            const now = Date.now();
            if (!forceRefresh && Leaderboard._cache && (now - Leaderboard._cacheTimestamp) < Leaderboard._cacheTTL) {
                return Leaderboard._cache;
            }

            // Simulate some activity (demo presentations only)
            if (Leaderboard.isDemo()) Leaderboard.simulateActivity();

            // Get local users
            let localUsers = [];
            let currentEmail = null;
            let currentUsername = null;
            
            if (typeof Auth !== 'undefined' && Auth.getUsers) {
                const users = Auth.getUsers();
                if (users && typeof users === 'object') {
                    try {
                        const session = Auth.getSession ? Auth.getSession() : null;
                        currentEmail = session?.email || null;
                        currentUsername = session?.username || null;
                    } catch (e) {}

                    localUsers = Object.values(users)
                        .filter(user => user && typeof user === 'object')
                        // Settings > Privacy > "Show on Leaderboard": hidden from everyone else
                        .filter(user => user.email === currentEmail || !(user.profile && user.profile.settings && user.profile.settings.showOnLeaderboard === false))
                        .map(user => {
                            const profile = user.profile || {};
                            const isCurrentUser = (currentEmail && user.email && user.email.toLowerCase() === currentEmail.toLowerCase()) ||
                                                 (currentUsername && user.username && user.username.toLowerCase() === currentUsername.toLowerCase());
                            return {
                                username: String(user.username || 'Anonymous'),
                                country: '🌍',
                                xp: Math.max(0, Number(profile.xp) || 0),
                                level: Math.max(1, Number(profile.level) || 1),
                                achievements: Array.isArray(profile.achievements) ? profile.achievements.length : 0,
                                streak: Number(profile.streak) || 0,
                                totalCorrect: Math.max(0, Number(profile.totalCorrect) || 0),
                                avatar: user.avatarEmoji || '👤',
                                color: user.avatarColor || '#10b981',
                                isCurrentUser,
                                isLocal: true
                            };
                        });
                }
            }

            // Combine with global players
            const globalPlayers = !Leaderboard.isDemo() ? [] : Leaderboard._globalPlayers.map(p => ({
                ...p,
                isCurrentUser: false,
                isLocal: false,
                isGlobal: true
            }));

            const allUsers = [...localUsers, ...globalPlayers];

            // Sort by XP
            const rankings = allUsers.sort((a, b) => {
                if (b.xp !== a.xp) return b.xp - a.xp;
                if (b.level !== a.level) return b.level - a.level;
                return b.achievements - a.achievements;
            });

            // Add rank numbers
            rankings.forEach((user, index) => {
                user.rank = index + 1;
            });

            Leaderboard._cache = rankings;
            Leaderboard._cacheTimestamp = now;

            return rankings;

        } catch (error) {
            console.error('Leaderboard: Error getting rankings', error);
            return [];
        }
    },

    /**
     * Get current user's rank
     */
    getCurrentUserRank: () => {
        try {
            const rankings = Leaderboard.getRankings();
            const currentUser = rankings.find(u => u.isCurrentUser);
            return currentUser?.rank || 0;
        } catch (error) {
            return 0;
        }
    },

    /**
     * Get rank icon based on position
     */
    getRankIcon: (rank) => {
        const numRank = Number(rank);
        switch (numRank) {
            case 1: return '🥇';
            case 2: return '🥈';
            case 3: return '🥉';
            default: return `#${numRank || '?'}`;
        }
    },

    /**
     * Get rank CSS class
     */
    getRankClass: (rank) => {
        const numRank = Number(rank);
        if (numRank === 1) return 'gold';
        if (numRank === 2) return 'silver';
        if (numRank === 3) return 'bronze';
        if (numRank <= 10) return 'top-ten';
        return '';
    },

    /**
     * Format number with locale-aware separators
     */
    formatNumber: (num) => {
        const n = Number(num) || 0;
        if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
        if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
        return n.toLocaleString();
    },

    /**
     * Format time ago
     */
    timeAgo: (timestamp) => {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return 'just now';
        if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
        if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
        return Math.floor(seconds / 86400) + 'd ago';
    },

    /**
     * Render player profile popup
     */
    showPlayerProfile: (username) => {
        const rankings = Leaderboard.getRankings();
        const player = rankings.find(p => p.username === username);
        
        if (!player || typeof Modal === 'undefined') return;
        
        const rankTitle = player.rank === 1 ? 'Champion' : 
                         player.rank <= 3 ? 'Elite' : 
                         player.rank <= 10 ? 'Pro' : 
                         player.rank <= 50 ? 'Rising Star' : 'Student';
        
        Modal.show({
            title: `${player.avatar} ${Leaderboard.escapeHtml(player.username)}`,
            content: `
                <div class="player-profile-modal">
                    <div class="profile-header-card" style="background: linear-gradient(135deg, ${player.color}22, ${player.color}44);">
                        <div class="profile-avatar-large" style="background: ${player.color}; font-size: 3rem;">
                            ${player.avatar}
                        </div>
                        <div class="profile-title-section">
                            <h2>${Leaderboard.escapeHtml(player.username)}</h2>
                            <div class="profile-badges">
                                <span class="country-badge">${player.country}</span>
                                <span class="rank-badge ${Leaderboard.getRankClass(player.rank)}">${Leaderboard.getRankIcon(player.rank)} Rank ${player.rank}</span>
                                <span class="title-badge">${rankTitle}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="profile-stats-grid">
                        <div class="profile-stat-card">
                            <div class="stat-icon">⭐</div>
                            <div class="stat-value">${Leaderboard.formatNumber(player.xp)}</div>
                            <div class="stat-label">Total XP</div>
                        </div>
                        <div class="profile-stat-card">
                            <div class="stat-icon">📊</div>
                            <div class="stat-value">${player.level}</div>
                            <div class="stat-label">Level</div>
                        </div>
                        <div class="profile-stat-card">
                            <div class="stat-icon">🔥</div>
                            <div class="stat-value">${player.streak}</div>
                            <div class="stat-label">Day Streak</div>
                        </div>
                        <div class="profile-stat-card">
                            <div class="stat-icon">🏆</div>
                            <div class="stat-value">${player.achievements}</div>
                            <div class="stat-label">Achievements</div>
                        </div>
                    </div>
                    
                    ${player.isGlobal ? `
                        <div class="global-player-note">
                            <span>🌍</span> Global player from the CS Master Pro community
                        </div>
                    ` : player.isCurrentUser ? `
                        <div class="current-user-note">
                            <span>👋</span> This is you! Keep studying to climb the ranks!
                        </div>
                    ` : ''}
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.close()">Close</button>
                ${!player.isCurrentUser ? `<button class="btn btn-primary" onclick="Leaderboard.challenge('${Leaderboard.escapeHtml(player.username)}')">⚔️ Challenge</button>` : ''}
            `
        });
    },

    /**
     * Challenge another player (fun feature)
     */
    challenge: (username) => {
        Modal.close();
        if (typeof Toast !== 'undefined') {
            Toast.show(`Challenge sent to ${username}! 🎮`, 'success');
            setTimeout(() => {
                Toast.show(`${username} is currently offline. Try again later!`, 'info');
            }, 2000);
        }
    },

    /**
     * Render live activity feed
     */
    renderActivityFeed: () => {
        if (!Leaderboard.isDemo()) return '';
        if (Leaderboard._activityLog.length === 0) {
            // Generate some initial activities
            for (let i = 0; i < 5; i++) {
                Leaderboard.simulateActivity();
                Leaderboard._lastActivityTime = 0; // Reset to allow more
            }
        }
        
        return `
            <div class="activity-feed">
                <div class="activity-header">
                    <span class="live-dot"></span>
                    <span>Live Activity</span>
                </div>
                <div class="activity-list">
                    ${Leaderboard._activityLog.slice(0, 5).map(activity => `
                        <div class="activity-item">
                            <span class="activity-icon">${activity.icon}</span>
                            <span class="activity-text">
                                <strong>${activity.country} ${Leaderboard.escapeHtml(activity.player)}</strong> ${activity.message}
                            </span>
                            <span class="activity-time">${Leaderboard.timeAgo(activity.time)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },

    /**
     * Render full interactive leaderboard
     */
    render: (options = {}) => {
        try {
            const { limit = 20, showActivity = true } = options;
            const rankings = Leaderboard.getRankings();
            const currentRank = Leaderboard.getCurrentUserRank();

            if (!rankings || rankings.length === 0) {
                return `
                    <div class="leaderboard-empty">
                        <span>🏆</span>
                        <p>No rankings yet!</p>
                        <p>Create an account to appear on the leaderboard.</p>
                    </div>
                `;
            }

            const displayLimit = Math.max(1, Math.min(100, Number(limit) || 20));

            return `
                <div class="leaderboard leaderboard-global">
                    <div class="leaderboard-header">
                        <div class="lb-title">
                            <h3>${Leaderboard.isDemo() ? '🌍 Global Leaderboard' : '🏆 Leaderboard'}</h3>
                            <span class="lb-subtitle">${rankings.length} ${Leaderboard.isDemo() ? 'students worldwide' : (rankings.length === 1 ? 'student on this device' : 'students on this device')}</span>
                        </div>
                        ${currentRank > 0 ? `
                            <div class="your-rank-badge">
                                <span>Your Rank</span>
                                <strong>#${currentRank}</strong>
                            </div>
                        ` : ''}
                    </div>
                    
                    ${showActivity ? Leaderboard.renderActivityFeed() : ''}
                    
                    <div class="leaderboard-podium">
                        ${rankings.length >= 2 ? `
                            <div class="podium-spot second ${rankings[1].isCurrentUser ? 'current-user' : ''}" onclick="Leaderboard.showPlayerProfile('${Leaderboard.escapeHtml(rankings[1].username)}')">
                                <div class="podium-glow" style="--glow-color: #94a3b8"></div>
                                <div class="podium-avatar" style="background: ${rankings[1].color}">${rankings[1].avatar}</div>
                                <div class="podium-country">${rankings[1].country}</div>
                                <div class="podium-name">${Leaderboard.escapeHtml(rankings[1].username)}${rankings[1].isCurrentUser ? ' (You)' : ''}</div>
                                <div class="podium-xp">${Leaderboard.formatNumber(rankings[1].xp)} XP</div>
                                <div class="podium-base silver">
                                    <span class="podium-rank-num">2</span>
                                </div>
                            </div>
                        ` : ''}
                        ${rankings.length >= 1 ? `
                            <div class="podium-spot first ${rankings[0].isCurrentUser ? 'current-user' : ''}" onclick="Leaderboard.showPlayerProfile('${Leaderboard.escapeHtml(rankings[0].username)}')">
                                <div class="podium-glow" style="--glow-color: #fbbf24"></div>
                                <div class="podium-crown">👑</div>
                                <div class="podium-avatar" style="background: ${rankings[0].color}">${rankings[0].avatar}</div>
                                <div class="podium-country">${rankings[0].country}</div>
                                <div class="podium-name">${Leaderboard.escapeHtml(rankings[0].username)}${rankings[0].isCurrentUser ? ' (You)' : ''}</div>
                                <div class="podium-xp">${Leaderboard.formatNumber(rankings[0].xp)} XP</div>
                                <div class="podium-base gold">
                                    <span class="podium-rank-num">1</span>
                                </div>
                            </div>
                        ` : ''}
                        ${rankings.length >= 3 ? `
                            <div class="podium-spot third ${rankings[2].isCurrentUser ? 'current-user' : ''}" onclick="Leaderboard.showPlayerProfile('${Leaderboard.escapeHtml(rankings[2].username)}')">
                                <div class="podium-glow" style="--glow-color: #d97706"></div>
                                <div class="podium-avatar" style="background: ${rankings[2].color}">${rankings[2].avatar}</div>
                                <div class="podium-country">${rankings[2].country}</div>
                                <div class="podium-name">${Leaderboard.escapeHtml(rankings[2].username)}${rankings[2].isCurrentUser ? ' (You)' : ''}</div>
                                <div class="podium-xp">${Leaderboard.formatNumber(rankings[2].xp)} XP</div>
                                <div class="podium-base bronze">
                                    <span class="podium-rank-num">3</span>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="leaderboard-list">
                        ${rankings.slice(3, displayLimit).map(user => `
                            <div class="leaderboard-row ${user.isCurrentUser ? 'current-user' : ''} ${Leaderboard.getRankClass(user.rank)}" 
                                 onclick="Leaderboard.showPlayerProfile('${Leaderboard.escapeHtml(user.username)}')"
                                 data-rank="${user.rank}">
                                <div class="lb-rank">${Leaderboard.getRankIcon(user.rank)}</div>
                                <div class="lb-country">${user.country}</div>
                                <div class="lb-avatar" style="background: ${user.color}">${user.avatar}</div>
                                <div class="lb-info">
                                    <span class="lb-name">${Leaderboard.escapeHtml(user.username)}${user.isCurrentUser ? ' <span class="you-tag">(You)</span>' : ''}</span>
                                    <span class="lb-stats">
                                        <span class="lb-stat">Lvl ${user.level}</span>
                                        <span class="lb-stat">🔥 ${user.streak}</span>
                                        <span class="lb-stat">🏆 ${user.achievements}</span>
                                    </span>
                                </div>
                                <div class="lb-xp">
                                    <span class="xp-value">${Leaderboard.formatNumber(user.xp)}</span>
                                    <span class="xp-label">XP</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    ${rankings.length > displayLimit ? `
                        <button class="btn btn-secondary lb-load-more" onclick="Leaderboard.showFull()">
                            Show All ${rankings.length} Players
                        </button>
                    ` : ''}
                    
                    <div class="leaderboard-footer">
                        <span class="refresh-note">🔄 Updates every 10 seconds</span>
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Leaderboard: Error rendering', error);
            return '<div class="leaderboard-error">Unable to load leaderboard</div>';
        }
    },

    /**
     * Render mini leaderboard for homepage
     */
    renderMini: (options = {}) => {
        try {
            const { limit = 5 } = options;
            const displayLimit = Math.max(1, Math.min(10, Number(limit) || 5));
            const rankings = Leaderboard.getRankings().slice(0, displayLimit);
            const currentRank = Leaderboard.getCurrentUserRank();

            if (!rankings || rankings.length === 0) {
                return '';
            }

            return `
                <div class="leaderboard-mini">
                    <div class="lb-mini-header">
                        <div class="lb-mini-title">
                            ${Leaderboard.isDemo() ? '<span class="live-dot-small"></span>' : ''}
                            <h4>${Leaderboard.isDemo() ? '🌍 Global Rankings' : '🏆 Rankings on this device'}</h4>
                        </div>
                        <button class="btn btn-small btn-secondary" onclick="Leaderboard.showFull()">View All</button>
                    </div>
                    ${currentRank > 0 ? `
                        <div class="lb-mini-your-rank">
                            You're ranked <strong>#${currentRank}</strong> ${Leaderboard.isDemo() ? 'worldwide' : 'on this device'}!
                        </div>
                    ` : ''}
                    <div class="lb-mini-list">
                        ${rankings.map(user => `
                            <div class="lb-mini-row ${user.isCurrentUser ? 'current-user' : ''} ${Leaderboard.getRankClass(user.rank)}"
                                 onclick="Leaderboard.showPlayerProfile('${Leaderboard.escapeHtml(user.username)}')">
                                <span class="lb-mini-rank">${Leaderboard.getRankIcon(user.rank)}</span>
                                <span class="lb-mini-country">${user.country}</span>
                                <span class="lb-mini-avatar" style="background: ${user.color}">${user.avatar}</span>
                                <span class="lb-mini-name">${Leaderboard.escapeHtml(user.username)}${user.isCurrentUser ? ' (You)' : ''}</span>
                                <span class="lb-mini-xp">${Leaderboard.formatNumber(user.xp)} XP</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Leaderboard: Error rendering mini', error);
            return '';
        }
    },

    /**
     * Show full leaderboard in modal
     */
    showFull: () => {
        try {
            if (typeof Modal !== 'undefined' && Modal.show) {
                Modal.show({
                    title: Leaderboard.isDemo() ? '🌍 Global Leaderboard' : '🏆 Leaderboard',
                    content: Leaderboard.render({ limit: 50, showActivity: true }),
                    footer: `
                        <button class="btn btn-secondary" onclick="Modal.close()">Close</button>
                        <button class="btn btn-primary" onclick="Leaderboard.refresh(); Toast.show('Leaderboard refreshed!', 'success');">🔄 Refresh</button>
                    `
                });
                
                // Start auto-refresh when modal is open
                Leaderboard.startAutoRefresh();
            }
        } catch (error) {
            console.error('Leaderboard: Error showing full leaderboard', error);
        }
    },

    /**
     * Start auto-refresh
     */
    startAutoRefresh: () => {
        Leaderboard.stopAutoRefresh();
        Leaderboard._refreshInterval = setInterval(() => {
            Leaderboard.refresh();
        }, Leaderboard._refreshRate);
    },

    /**
     * Stop auto-refresh
     */
    stopAutoRefresh: () => {
        if (Leaderboard._refreshInterval) {
            clearInterval(Leaderboard._refreshInterval);
            Leaderboard._refreshInterval = null;
        }
    },

    /**
     * Refresh leaderboard display
     */
    refresh: () => {
        Leaderboard.clearCache();
        const rankings = Leaderboard.getRankings(true);
        
        // Re-render if elements exist
        const container = document.querySelector('.leaderboard');
        if (container) {
            const newContent = Leaderboard.render({ showActivity: true });
            const temp = document.createElement('div');
            temp.innerHTML = newContent;
            container.innerHTML = temp.querySelector('.leaderboard').innerHTML;
        }
        
        const miniContainer = document.querySelector('.leaderboard-mini');
        if (miniContainer) {
            const newMini = Leaderboard.renderMini();
            const temp = document.createElement('div');
            temp.innerHTML = newMini;
            if (temp.querySelector('.leaderboard-mini')) {
                miniContainer.innerHTML = temp.querySelector('.leaderboard-mini').innerHTML;
            }
        }
        
        // Update activity feed separately for smooth animation
        const activityFeed = document.querySelector('.activity-feed');
        if (activityFeed) {
            activityFeed.innerHTML = Leaderboard.renderActivityFeed().replace('<div class="activity-feed">', '').replace('</div>', '');
        }
        
        if (typeof EventBus !== 'undefined' && EventBus.emit) {
            EventBus.emit('leaderboard:updated', { rankings });
        }
    }
};

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    Leaderboard.stopAutoRefresh();
});
