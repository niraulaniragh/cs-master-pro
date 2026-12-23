/**
 * GamesView.js - Games Hub
 * Central hub for all competitive theory games
 */

const GamesView = {
    getGames: () => [
        {
            id: 'packet-runner',
            name: 'Packet Runner',
            icon: '🚀',
            color: '#22d3ee',
            description: 'Race down the data highway and switch lanes to fly through the right answer.',
            features: ['Lane switching', 'Gets faster', 'Swipe on phones'],
            action: 'PacketRunner.open()',
            difficulty: 'Arcade',
            category: 'arcade'
        },
        {
            id: 'byte-snake',
            name: 'Byte Snake',
            icon: '🐍',
            color: '#34d399',
            description: 'Steer into the correct answer to grow longer. Hit a wrong one and you lose a life.',
            features: ['Classic arcade', 'Grows as you learn', 'Arrows or swipe'],
            action: 'ByteSnake.open()',
            difficulty: 'Arcade',
            category: 'arcade'
        },
        {
            id: 'bug-blaster',
            name: 'Bug Blaster',
            icon: '👾',
            color: '#f472b6',
            description: 'Blast the bug carrying the right answer before it breaks through your firewall.',
            features: ['Shoot-em-up', 'Dodge glitches', 'Faster waves'],
            action: 'BugBlaster.open()',
            difficulty: 'Arcade',
            category: 'arcade'
        },
        {
            id: 'tower-defense',
            name: 'Firewall Defense',
            icon: '🛡️',
            color: '#f97316',
            description: 'Malware is crawling towards your server. Answer questions to earn gold, then build and upgrade towers to stop it.',
            features: ['Build & upgrade', 'Boss every 5 waves', 'Overclock streaks'],
            action: 'TowerDefense.open()',
            difficulty: 'Arcade',
            category: 'arcade'
        },
        {
            id: 'data-glider',
            name: 'Data Glider',
            icon: '🛩️',
            color: '#38bdf8',
            description: 'Tap to fly your data packet through the firewall gate with the right answer.',
            features: ['One-button flying', 'Dodge the dividers', 'Tap or Space'],
            action: 'DataGlider.open()',
            difficulty: 'Arcade',
            category: 'arcade',
            isNew: true
        },
        {
            id: 'byte-breaker',
            name: 'Byte Breaker',
            icon: '🧱',
            color: '#fb923c',
            description: 'Bounce the ball off your paddle and smash the block with the right answer.',
            features: ['Paddle and ball', 'Aim your shots', 'Bonus bricks'],
            action: 'ByteBreaker.open()',
            difficulty: 'Arcade',
            category: 'arcade',
            isNew: true
        },
        {
            id: 'cache-catcher',
            name: 'Cache Catcher',
            icon: '🧺',
            color: '#a3e635',
            description: 'Answers rain from the cloud. Catch the right one and dodge the viruses.',
            features: ['Catch and dodge', 'Gets faster', 'Drag on phones'],
            action: 'CacheCatcher.open()',
            difficulty: 'Arcade',
            category: 'arcade',
            isNew: true
        },
        {
            id: 'sort-squad',
            name: 'Sort Squad',
            icon: '🗂️',
            color: '#2dd4bf',
            description: 'Input or output? Lossy or lossless? Virus or worm? Sort each card into the right bin.',
            features: ['12 topic sets', 'Why you were wrong', 'Gets faster'],
            action: 'SortSquad.open()',
            difficulty: 'Skill',
            category: 'skills',
            isNew: true
        },
        {
            id: 'mystery-term',
            name: 'Mystery Term',
            icon: '🕵️',
            color: '#c084fc',
            description: 'Three clues hide one key term. Guess after the first clue for the most points.',
            features: ['55 key terms', 'Risk vs reward', 'Exam definitions'],
            action: 'MysteryTerm.open()',
            difficulty: 'Skill',
            category: 'skills',
            isNew: true
        },
        {
            id: 'code-shuffle',
            name: 'Code Shuffle',
            icon: '🧩',
            color: '#facc15',
            description: 'A Python program has been shuffled. Rebuild it line by line, and watch out for trap lines.',
            features: ['20 programs', 'Spot the bug', 'Real Python'],
            action: 'CodeShuffle.open()',
            difficulty: 'Skill',
            category: 'skills',
            isNew: true
        },
        {
            id: 'bit-flip',
            name: 'Bit Flip',
            icon: '💡',
            color: '#22d3ee',
            description: 'Flip the switches to make the number: binary, hex, two\'s complement, shifts and addition.',
            features: ['Endless rounds', 'Working shown', 'Keys 1-8'],
            action: 'BitFlip.open()',
            difficulty: 'Skill',
            category: 'skills'
        },
        {
            id: 'logic-lab',
            name: 'Logic Lab',
            icon: '🧪',
            color: '#a78bfa',
            description: 'Trace signals through AND, OR and NOT gates, fill in truth tables and write logic statements.',
            features: ['Live circuits', 'Truth tables', 'Real-life problems'],
            action: 'LogicLab.open()',
            difficulty: 'Skill',
            category: 'skills'
        },
        {
            id: 'sort-seek',
            name: 'Sort & Seek',
            icon: '📊',
            color: '#34d399',
            description: 'Be the algorithm: bubble sort a list, merge two lists and hunt with a binary search.',
            features: ['Bubble sort', 'Merge sort', 'Binary search'],
            action: 'SortSeek.open()',
            difficulty: 'Skill',
            category: 'skills'
        },
        {
            id: 'trace-race',
            name: 'Trace Race',
            icon: '🏁',
            color: '#fbbf24',
            description: 'Run short programs in your head and say what they display. Miss one and see the trace table.',
            features: ['Pseudocode or Python', 'Exam traps', 'Trace tables'],
            action: 'TraceRace.open()',
            difficulty: 'Skill',
            category: 'skills'
        },
        {
            id: 'fact-or-fake',
            name: 'Fact or Fake',
            icon: '👍',
            color: '#f472b6',
            description: 'A question and an answer: is it right or wrong? Swipe fast before the timer runs out.',
            features: ['Swipe to answer', 'Any topic', 'Gets faster'],
            action: 'FactOrFake.open()',
            difficulty: 'Skill',
            category: 'skills'
        },
        {
            id: 'speed-run',
            name: 'Speed Run',
            icon: '⚡',
            color: '#f59e0b',
            description: 'Race against the clock! Answer as many questions as you can in 60 seconds.',
            features: ['Combo multipliers', 'Speed bonuses', 'Global leaderboard'],
            action: 'SpeedRun.open()',
            difficulty: 'Medium',
            category: 'quick'
        },
        {
            id: 'battle-mode',
            name: 'Battle Mode',
            icon: '⚔️',
            color: '#ef4444',
            description: 'Challenge AI opponents in strategic 1v1 knowledge battles.',
            features: ['4 difficulty levels', 'Power-ups', 'HP battles'],
            action: 'BattleMode.open()',
            difficulty: 'Variable',
            category: 'battle'
        },
        {
            id: 'memory-match',
            name: 'Memory Match',
            icon: '🃏',
            color: '#8b5cf6',
            description: 'Test your memory by matching CS terms with their definitions.',
            features: ['Timer challenge', 'Multiple difficulties', 'Best scores'],
            action: 'MemoryMatch.open()',
            difficulty: 'Easy-Hard',
            category: 'quick'
        },
        {
            id: 'type-racer',
            name: 'Code Typer',
            icon: '⌨️',
            color: '#06b6d4',
            description: 'Boost your typing speed with code snippets and definitions.',
            features: ['WPM tracking', 'Accuracy stats', 'Code & definitions'],
            action: 'TypeRacer.open()',
            difficulty: 'Medium',
            category: 'quick'
        },
        {
            id: 'millionaire',
            name: 'Million XP Challenge',
            icon: '💰',
            color: '#3b82f6',
            description: 'Answer 15 escalating questions to win 1,000,000 XP! Use your power-ups wisely.',
            features: ['Power-ups', 'Checkpoints', 'Escalating difficulty'],
            action: 'Millionaire.open()',
            difficulty: 'Hard',
            category: 'battle'
        },
        {
            id: 'fill-code',
            name: 'Fill in the Code',
            icon: '📝',
            color: '#14b8a6',
            description: 'Complete code snippets by filling in the missing pieces.',
            features: ['Pseudocode & Python', 'Word bank', 'Hints available'],
            action: 'FillCode.open()',
            difficulty: 'Medium',
            category: 'quick'
        },
        {
            id: 'boss-battle',
            name: 'Boss Battles',
            icon: '🐉',
            color: '#059669',
            description: 'Face off against legendary topic bosses in epic knowledge showdowns!',
            features: ['8 unique bosses', 'Power-ups', 'Epic rewards'],
            action: 'BossBattle.open()',
            difficulty: 'Hard',
            category: 'battle'
        },
        {
            id: 'gold-quest',
            name: 'Code Miner',
            icon: '⛏️',
            color: '#fbbf24',
            description: 'Mine for treasure by answering questions. Upgrade your gear!',
            features: ['Upgradeable equipment', 'Streak bonuses', 'Gem discoveries'],
            action: 'GoldQuest.open()',
            difficulty: 'Medium',
            category: 'battle'
        },
        {
            id: 'factory',
            name: 'Code Factory',
            icon: '🏭',
            color: '#64748b',
            description: 'Build and manage a factory powered by your CS knowledge.',
            features: ['Hire workers', 'Upgrade machines', 'Production bonuses'],
            action: 'Factory.open()',
            difficulty: 'Medium',
            category: 'battle'
        },
        {
            id: 'daily-challenge',
            name: 'Daily Challenge',
            icon: '📅',
            color: '#10b981',
            description: 'Complete 5 daily questions to build your streak and earn bonuses!',
            features: ['Streak rewards', 'Perfect bonuses', 'Daily reset'],
            action: 'DailyChallenge.start()',
            difficulty: 'Easy',
            category: 'quick'
        }
    ],

    render: () => {
        try {
            const games = GamesView.getGames();

            const sections = [
                { id: 'arcade', title: '🕹️ Arcade', note: 'Steer, dodge, blast and build your way to the right answer', featured: true },
                { id: 'skills', title: '🧩 Skill games', note: 'New! Binary, logic gates, algorithms, code tracing and quick facts' },
                { id: 'quick', title: '⚡ Quick play', note: 'Five-minute games to warm up' },
                { id: 'battle', title: '⚔️ Battles and adventures', note: 'Longer games with bosses, upgrades and strategy' }
            ];

            return `
                <div class="games-view">
                    <div class="games-header gh-header">
                        <div class="games-hero">
                            <h1>Games</h1>
                            <p>${games.length} games built on exam-style questions. Pick one and play.</p>
                            <button class="gp-btn primary gh-surprise" onclick="GamesView.surprise()">🎲 Surprise me</button>
                        </div>
                        
                        <div class="games-quick-stats">
                            <div class="gqs-stat">
                                <span class="gqs-value">${GamesView.getTotalGamesPlayed()}</span>
                                <span class="gqs-label">Games Played</span>
                            </div>
                            <div class="gqs-stat">
                                <span class="gqs-value">${GamesView.getTotalXPFromGames().toLocaleString()}</span>
                                <span class="gqs-label">XP from Games</span>
                            </div>
                            <div class="gqs-stat">
                                <span class="gqs-value">${GamesView.getAchievementsCount()}</span>
                                <span class="gqs-label">Achievements</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="gh-practice">
                        <section class="gh-panel" aria-labelledby="gh-quests-title">
                            <div class="gh-panel-head">
                                <h2 id="gh-quests-title">🎯 Today's quests</h2>
                                <span>New quests in ${typeof GameJuice !== 'undefined' ? GameJuice.timeToReset() : 'a day'}</span>
                            </div>
                            <div id="gh-quests">${GamesView.renderQuests()}</div>
                        </section>
                        <section class="gh-panel" aria-labelledby="gh-topic-title">
                            <div class="gh-panel-head">
                                <h2 id="gh-topic-title">📚 Questions for your games</h2>
                            </div>
                            ${GamesView.renderTopicPicker()}
                        </section>
                    </div>
                    
                    ${sections.map(section => {
                        const list = games.filter(g => g.category === section.id);
                        if (!list.length) return '';
                        return `
                            <section class="gh-section">
                                <div class="gh-section-head"><h2>${section.title}</h2><span>${section.note}</span></div>
                                <div class="games-grid gh-grid ${section.featured ? 'featured' : ''}">
                                    ${list.map(game => GamesView.renderGameCard(game)).join('')}
                                </div>
                            </section>
                        `;
                    }).join('')}
                    
                    <div class="games-leaderboard-section">
                        <h2>🏆 Your records</h2>
                        <div class="games-leaderboard" id="gh-records">
                            ${GamesView.renderRecords(games)}
                        </div>
                    </div>
                    
                    <div class="games-achievements-section">
                        <h2>🏅 Game Achievements</h2>
                        <div class="games-achievements">
                            ${GamesView.renderGameAchievements()}
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('GamesView render error:', error);
            return `
                <div class="games-view">
                    <div class="error-state">
                        <span class="error-icon">⚠️</span>
                        <h2>Unable to load Games</h2>
                        <p>Please try refreshing the page.</p>
                        <button class="btn btn-primary" onclick="location.reload()">Refresh</button>
                    </div>
                </div>
            `;
        }
    },

    /**
     * Render a single game card
     */
    renderGameCard: (game) => {
        const difficultyClass = game.difficulty.toLowerCase().replace(/[^a-z]/g, '');
        return `
            <article class="game-card gc" style="--game-color: ${game.color}">
                <div class="gc-cover">
                    <div class="gc-badges">
                        ${game.isNew ? '<span class="gc-chip new">New</span>' : '<span></span>'}
                        <span class="gc-chip game-difficulty ${difficultyClass}">${game.difficulty}</span>
                    </div>
                    <span class="gc-icon game-card-icon" aria-hidden="true">${game.icon}</span>
                </div>
                <div class="gc-body">
                    <h3 class="game-card-title">${game.name}</h3>
                    <p class="game-card-desc">${game.description}</p>
                    <div class="gc-tags">${game.features.map(f => `<span>${f}</span>`).join('')}</div>
                    ${GamesView.renderCardRecord(game.id)}
                    <button class="btn btn-primary game-play-btn" onclick="GamesView.launchGame('${game.id}', '${game.action}')" aria-label="Play ${game.name}">
                        ▶ Play
                    </button>
                </div>
            </article>
        `;
    },

    init: () => {
        // Keep quests, records and card bests up to date while a game is open on top
        if (!GamesView.listening) {
            GamesView.listening = true;
            document.addEventListener('gamejuice:change', GamesView.refreshLive);
        }
    },

    refreshLive: () => {
        const quests = document.getElementById('gh-quests');
        if (quests) quests.innerHTML = GamesView.renderQuests();
        const records = document.getElementById('gh-records');
        if (records) records.innerHTML = GamesView.renderRecords();
    },

    // ---------- daily quests ----------
    renderQuests: () => {
        if (typeof GameJuice === 'undefined') return '<p class="gr-empty">Quests are not available.</p>';
        const list = GameJuice.questList();
        const esc = GamesView.escapeHtml;
        const allClaimed = list.length && list.every(q => q.claimed);
        return `
            <div class="gq-list">
                ${list.map(q => `
                    <div class="gq-item ${q.done ? 'done' : ''} ${q.claimed ? 'claimed' : ''}">
                        <span class="gq-icon" aria-hidden="true">${q.claimed ? '✅' : q.icon}</span>
                        <div class="gq-text">
                            <b>${esc(q.text)}</b>
                            <div class="gq-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${q.goal}" aria-valuenow="${q.progress}" aria-label="${esc(q.text)}"><i style="width:${Math.round(q.progress / q.goal * 100)}%"></i></div>
                            <span class="gq-count">${q.claimed ? 'Claimed' : q.done ? 'Complete!' : `${q.progress} / ${q.goal}`}</span>
                        </div>
                        ${q.done && !q.claimed
                            ? `<button class="gq-claim" onclick="GamesView.claimQuest('${q.id}')">Claim +${q.xp} XP</button>`
                            : `<span class="gq-xp">+${q.xp} XP</span>`}
                    </div>`).join('')}
            </div>
            <p class="gq-bonus">${allClaimed ? '🎉 All done for today. Come back tomorrow for new quests!' : `Finish all three for a +${GameJuice.ALL_DONE_BONUS} XP bonus.`}</p>`;
    },

    claimQuest: (id) => {
        if (typeof GameJuice === 'undefined') return;
        GameJuice.claim(id);
        const box = document.getElementById('gh-quests');
        if (box) box.innerHTML = GamesView.renderQuests();
    },

    // ---------- which questions the games use ----------
    renderTopicPicker: () => {
        if (typeof GameJuice === 'undefined') return '';
        const current = GameJuice.topic();
        return `
            <div class="gp-field">
                <label for="gh-topic">Games ask questions from</label>
                <select id="gh-topic" class="gp-select" onchange="GamesView.setTopic(this.value)">
                    ${GameJuice.topicChoices().map(c => `<option value="${c.id}" ${c.id === current ? 'selected' : ''}>${GamesView.escapeHtml(c.label)}</option>`).join('')}
                </select>
            </div>
            <p class="gp-note">Used by the arcade games, Fact or Fake, Speed Run, Battle Mode, Million XP Challenge, Code Miner, Code Factory and Firewall Defense. The other skill games make their own endless questions. <b>Calculation drills</b> are endless fresh questions on binary, hex, shifts, file sizes, logic and more, each with the working shown.</p>
            <div class="gp-actions">
                <button class="gp-btn primary" onclick="GamesView.playDrills('packet-runner')">🔢 Drill in Packet Runner</button>
                <button class="gp-btn" onclick="GamesView.playDrills('speed-run')">⚡ Drill in Speed Run</button>
            </div>`;
    },

    setTopic: (value) => {
        if (typeof GameJuice === 'undefined') return;
        GameJuice.setTopic(value);
        if (typeof Toast !== 'undefined' && Toast.show) {
            Toast.show(`Games will now use: ${GameJuice.topicLabel(value)}`, 'info');
        }
    },

    playDrills: (gameId) => {
        if (typeof GameJuice === 'undefined') return;
        GameJuice.setTopic('drills');
        const select = document.getElementById('gh-topic');
        if (select) select.value = 'drills';
        const game = GamesView.getGames().find(g => g.id === gameId);
        if (game) GamesView.launchGame(game.id, game.action);
    },

    surprise: () => {
        const games = GamesView.getGames().filter(g => g.id !== 'daily-challenge');
        const game = games[Math.floor(Math.random() * games.length)];
        if (!game) return;
        if (typeof Toast !== 'undefined' && Toast.show) Toast.show(`🎲 ${game.icon} ${game.name}!`, 'info');
        GamesView.launchGame(game.id, game.action);
    },

    // ---------- personal records ----------
    recordFor: (gameId) => {
        const rec = typeof GameJuice !== 'undefined' ? GameJuice.records()[gameId] : null;
        if (rec && rec.plays) return rec;
        // the arcade games kept their own records before
        try {
            if (typeof ArcadeKit !== 'undefined' && ArcadeKit.totals) {
                const raw = JSON.parse(localStorage.getItem(`csmaster_arcade_stats_${GamesView.getUsername()}`) || '{}');
                const a = raw[gameId];
                if (a && a.played) return { best: a.best || 0, plays: a.played, correct: a.correct || 0, answered: 0 };
            }
        } catch (e) { /* ignore */ }
        return null;
    },

    renderCardRecord: (gameId) => {
        const rec = GamesView.recordFor(gameId);
        if (!rec) return '';
        return `<div class="gc-record">🏆 Best ${Number(rec.best || 0).toLocaleString()} <span>· played ${rec.plays}×</span></div>`;
    },

    renderRecords: (games = GamesView.getGames()) => {
        const rows = games.map(g => ({ g, rec: GamesView.recordFor(g.id) })).filter(r => r.rec);
        if (!rows.length) {
            return '<p class="gr-empty">Play any game to set your first record. Your best score for each game will appear here.</p>';
        }
        rows.sort((a, b) => (b.rec.last || 0) - (a.rec.last || 0));
        const esc = GamesView.escapeHtml;
        return `
            <div class="gr-list">
                ${rows.map(({ g, rec }) => {
                    const acc = rec.answered ? Math.round((rec.correct / rec.answered) * 100) : null;
                    return `
                        <div class="gr-item">
                            <span class="gr-icon" aria-hidden="true">${g.icon}</span>
                            <div class="gr-text">
                                <b>${esc(g.name)}</b>
                                <span>${rec.plays} play${rec.plays === 1 ? '' : 's'}${acc !== null ? ` · ${acc}% right` : ''}</span>
                            </div>
                            <div class="gr-best">${Number(rec.best || 0).toLocaleString()}<small>best</small></div>
                        </div>`;
                }).join('')}
            </div>`;
    },

    cleanup: () => {
        // Cleanup resources if needed
    },
    
    /**
     * Launch a game with guest limit checking.
     * opts is passed to the game (the skill games take { mode } from notes links).
     */
    launchGame: (gameId, gameAction, opts) => {
        // Check guest limits
        if (typeof GuestLimiter !== 'undefined') {
            const canPlay = GuestLimiter.canPlayGame(gameId);
            if (!canPlay.allowed) {
                GuestLimiter.showSignupPrompt(canPlay.reason, 'games');
                return;
            }
            GuestLimiter.recordGame(gameId);
        }
        
        // Game module lookup (avoid eval for CSP compliance)
        const gameModules = {
            'SpeedRun': typeof SpeedRun !== 'undefined' ? SpeedRun : null,
            'BattleMode': typeof BattleMode !== 'undefined' ? BattleMode : null,
            'MemoryMatch': typeof MemoryMatch !== 'undefined' ? MemoryMatch : null,
            'TypeRacer': typeof TypeRacer !== 'undefined' ? TypeRacer : null,
            'Millionaire': typeof Millionaire !== 'undefined' ? Millionaire : null,
            'FillCode': typeof FillCode !== 'undefined' ? FillCode : null,
            'BossBattle': typeof BossBattle !== 'undefined' ? BossBattle : null,
            'GoldQuest': typeof GoldQuest !== 'undefined' ? GoldQuest : null,
            'Factory': typeof Factory !== 'undefined' ? Factory : null,
            'TowerDefense': typeof TowerDefense !== 'undefined' ? TowerDefense : null,
            'DailyChallenge': typeof DailyChallenge !== 'undefined' ? DailyChallenge : null,
            'PacketRunner': typeof PacketRunner !== 'undefined' ? PacketRunner : null,
            'ByteSnake': typeof ByteSnake !== 'undefined' ? ByteSnake : null,
            'BugBlaster': typeof BugBlaster !== 'undefined' ? BugBlaster : null,
            'BitFlip': typeof BitFlip !== 'undefined' ? BitFlip : null,
            'LogicLab': typeof LogicLab !== 'undefined' ? LogicLab : null,
            'SortSeek': typeof SortSeek !== 'undefined' ? SortSeek : null,
            'TraceRace': typeof TraceRace !== 'undefined' ? TraceRace : null,
            'FactOrFake': typeof FactOrFake !== 'undefined' ? FactOrFake : null,
            'DataGlider': typeof DataGlider !== 'undefined' ? DataGlider : null,
            'ByteBreaker': typeof ByteBreaker !== 'undefined' ? ByteBreaker : null,
            'CacheCatcher': typeof CacheCatcher !== 'undefined' ? CacheCatcher : null,
            'SortSquad': typeof SortSquad !== 'undefined' ? SortSquad : null,
            'MysteryTerm': typeof MysteryTerm !== 'undefined' ? MysteryTerm : null,
            'CodeShuffle': typeof CodeShuffle !== 'undefined' ? CodeShuffle : null
        };
        
        // Parse action string (e.g., "SpeedRun.open()")
        const match = gameAction.match(/^(\w+)\.(\w+)\(\)$/);
        if (!match) {
            console.error('Invalid game action format:', gameAction);
            return;
        }
        
        const [, moduleName, methodName] = match;
        const gameModule = gameModules[moduleName];
        
        if (!gameModule) {
            console.error('Game module not found:', moduleName);
            if (typeof Toast !== 'undefined') {
                Toast.show('Game not available. Please refresh the page.', 'error');
            }
            return;
        }
        
        if (typeof gameModule[methodName] !== 'function') {
            console.error('Game method not found:', methodName);
            if (typeof Toast !== 'undefined') {
                Toast.show('Failed to launch game. Please try again.', 'error');
            }
            return;
        }
        
        // Launch the game
        try {
            if (opts) gameModule[methodName](opts);
            else gameModule[methodName]();
        } catch (e) {
            console.error('Failed to launch game:', gameId, e);
            if (typeof Toast !== 'undefined') {
                Toast.show('Failed to launch game. Please try again.', 'error');
            }
        }
    },

    /**
     * Get current username safely
     */
    getUsername: () => {
        try {
            if (typeof Auth !== 'undefined' && Auth.getCurrentUser) {
                return Auth.getCurrentUser()?.username || 'Guest';
            }
        } catch (e) {
            // Ignore
        }
        return 'Guest';
    },

    /**
     * Safely parse JSON from localStorage
     */
    safeParseJSON: (key, fallback = {}) => {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : fallback;
        } catch (e) {
            return fallback;
        }
    },

    getTotalGamesPlayed: () => {
        try {
            let total = 0;
            const username = GamesView.getUsername();
            
            // Check for demo mode profile data first
            if (typeof Auth !== 'undefined' && Auth.getCurrentUser) {
                const user = Auth.getCurrentUser();
                if (user?.profile?.gamesPlayed) {
                    const gp = user.profile.gamesPlayed;
                    Object.values(gp).forEach(game => {
                        total += parseInt(game?.played) || 0;
                    });
                    if (total > 0) return total;
                }
            }
            
            // Speed Run
            const srStats = GamesView.safeParseJSON(`csmaster_speedrun_pb_${username}`);
            total += parseInt(srStats.gamesPlayed) || 0;
            
            // Battle Mode
            const battleStats = GamesView.safeParseJSON('csmaster_battle_stats');
            total += parseInt(battleStats.totalGames) || 0;
            
            // Millionaire
            const millStats = GamesView.safeParseJSON('csmaster_millionaire_stats');
            total += parseInt(millStats.gamesPlayed) || 0;
            
            // Code Typer
            const trStats = GamesView.safeParseJSON('csmaster_typeracer_stats');
            total += parseInt(trStats.racesCompleted) || 0;
            
            // Boss Battle
            const bossStats = GamesView.safeParseJSON('csmaster_bossbattle_stats');
            total += parseInt(bossStats.totalBattles) || 0;
            
            // Arcade games (Packet Runner, Byte Snake, Bug Blaster)
            if (typeof ArcadeKit !== 'undefined') total += ArcadeKit.totals().played;
            // Skill games (Bit Flip, Logic Lab, Sort & Seek, Trace Race, Fact or Fake)
            if (typeof PuzzleKit !== 'undefined') total += PuzzleKit.totals().played;
            
            // Showcase number for demo presentations only - never for real students
            if (total === 0 && GamesView.isDemo()) {
                return 247;
            }
            
            return total;
        } catch (error) {
            console.error('Error getting games played:', error);
            return 0;
        }
    },

    getTotalXPFromGames: () => {
        try {
            let total = 0;
            const username = GamesView.getUsername();
            
            // Check for demo mode profile data first
            if (typeof Auth !== 'undefined' && Auth.getCurrentUser) {
                const user = Auth.getCurrentUser();
                if (user?.profile?.xp && user?.profile?.gamesPlayed) {
                    // Estimate ~60% of XP comes from games
                    return Math.floor((parseInt(user.profile.xp) || 0) * 0.6);
                }
            }
            
            // Millionaire XP
            const millStats = GamesView.safeParseJSON('csmaster_millionaire_stats');
            total += parseInt(millStats.totalXP) || 0;
            
            // Arcade games
            if (typeof ArcadeKit !== 'undefined') total += ArcadeKit.totals().xp;
            // Skill games
            if (typeof PuzzleKit !== 'undefined') total += PuzzleKit.totals().xp;
            
            // Speed Run XP (estimate from leaderboard scores)
            const srLB = GamesView.safeParseJSON('csmaster_speedrun_lb', []);
            if (Array.isArray(srLB)) {
                const userScores = srLB.filter(s => s?.username === username);
                total += userScores.reduce((sum, s) => sum + Math.floor((parseInt(s?.score) || 0) / 10), 0);
            }
            
            // Showcase number for demo presentations only - never for real students
            if (total === 0 && GamesView.isDemo()) {
                return 19500;
            }

            return total;
        } catch (error) {
            console.error('Error getting XP from games:', error);
            return 0;
        }
    },

    // True only while the ?demo=true presentation mode is running
    isDemo: () => typeof DemoMode !== 'undefined' && typeof DemoMode.isActive === 'function' && DemoMode.isActive(),

    getAchievementsCount: () => {
        try {
            const gameAchievements = [
                'speed_demon', 'speed_master', 'battle_veteran', 'undefeated',
                'speed_typist', 'perfect_accuracy', 'millionaire', 'quiz_master',
                'boss_slayer', 'champion', 'flawless'
            ];
            
            if (typeof AppState === 'undefined') return 0;
            
            const user = AppState.getState('user');
            const unlocked = Array.isArray(user?.achievements) ? user.achievements : [];
            return gameAchievements.filter(a => unlocked.includes(a)).length;
        } catch (e) {
            console.error('Error getting achievements count:', e);
            return 0;
        }
    },

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml: (str) => {
        if (typeof Helpers !== 'undefined' && Helpers.escapeHtml) {
            return Helpers.escapeHtml(str);
        }
        const htmlEntities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };
        return String(str).replace(/[&<>"']/g, m => htmlEntities[m]);
    },

    renderMiniLeaderboard: () => {
        try {
            // Collect entries from multiple game leaderboards
            let allEntries = [];
            
            // Speed Run leaderboard
            const srLB = GamesView.safeParseJSON('csmaster_speedrun_leaderboard', []);
            if (Array.isArray(srLB)) {
                srLB.forEach(entry => {
                    allEntries.push({
                        username: entry?.username || 'Anonymous',
                        score: parseInt(entry?.score) || 0,
                        game: 'Speed Run',
                        icon: '⚡'
                    });
                });
            }
            
            // Also check old key
            const srLBOld = GamesView.safeParseJSON('csmaster_speedrun_lb', []);
            if (Array.isArray(srLBOld) && allEntries.length === 0) {
                srLBOld.forEach(entry => {
                    allEntries.push({
                        username: entry?.username || 'Anonymous',
                        score: parseInt(entry?.score) || 0,
                        game: 'Speed Run',
                        icon: '⚡'
                    });
                });
            }
            
            // Millionaire leaderboard
            const millLB = GamesView.safeParseJSON('csmaster_millionaire_leaderboard', []);
            if (Array.isArray(millLB)) {
                millLB.forEach(entry => {
                    allEntries.push({
                        username: entry?.username || 'Anonymous',
                        score: parseInt(entry?.score) || 0,
                        game: 'Million XP Challenge',
                        icon: '💰'
                    });
                });
            }
            
            // Boss Battle stats (convert to leaderboard-like format)
            const bossStats = GamesView.safeParseJSON('csmaster_bossbattle_stats', {});
            if (bossStats.totalDamage && bossStats.totalDamage > 0) {
                const username = GamesView.getUsername();
                allEntries.push({
                    username: username,
                    score: parseInt(bossStats.totalDamage) || 0,
                    game: 'Boss Battle',
                    icon: '⚔️'
                });
            }
            
            // Sort by score and take top entries
            allEntries.sort((a, b) => b.score - a.score);
            const top5 = allEntries.slice(0, 5);
            
            // Fallback demo data if no real data exists
            if (top5.length === 0) {
                const demoEntries = [
                    { username: 'DemoStudent', score: 3850, game: 'Speed Run', icon: '⚡' },
                    { username: 'CodeNinja', score: 1000000, game: 'Million XP Challenge', icon: '💰' },
                    { username: 'AlgoQueen', score: 45800, game: 'Boss Battle', icon: '⚔️' },
                    { username: 'ByteWizard', score: 3200, game: 'Speed Run', icon: '⚡' },
                    { username: 'DataDragon', score: 500000, game: 'Million XP Challenge', icon: '💰' }
                ];
                
                // Only use showcase data in demo presentation mode
                if (GamesView.isDemo()) {
                    top5.push(...demoEntries);
                } else {
                    return '<p class="no-data">No scores yet. Be the first to play!</p>';
                }
            }
            
            const medals = ['🥇', '🥈', '🥉'];
            const currentUser = GamesView.getUsername();
            
            return `
                <table class="mini-lb-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Player</th>
                            <th>Score</th>
                            <th>Game</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${top5.map((entry, i) => {
                            const isCurrentUser = entry.username === currentUser;
                            return `
                                <tr class="${isCurrentUser ? 'current-user-row' : ''}">
                                    <td>${medals[i] || (i + 1)}</td>
                                    <td>${isCurrentUser ? '⭐ ' : ''}${GamesView.escapeHtml(entry.username)}</td>
                                    <td>${entry.score.toLocaleString()}</td>
                                    <td>${entry.icon} ${entry.game}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;
        } catch (error) {
            console.error('Error rendering leaderboard:', error);
            return '<p class="no-data">Could not load leaderboard</p>';
        }
    },

    renderGameAchievements: () => {
        // Game-related achievement IDs
        const gameAchievementIds = [
            'speed_demon', 'speed_master', 'battle_veteran', 'undefeated',
            'speed_typist', 'perfect_accuracy', 'millionaire', 'quiz_master',
            'boss_slayer', 'champion', 'flawless'
        ];
        
        // Get achievements from global ACHIEVEMENTS constant
        let achievements = [];
        if (typeof ACHIEVEMENTS !== 'undefined' && Array.isArray(ACHIEVEMENTS)) {
            achievements = ACHIEVEMENTS.filter(a => gameAchievementIds.includes(a.id));
        }
        
        // Fallback if ACHIEVEMENTS not available
        if (achievements.length === 0) {
            achievements = [
                { id: 'speed_demon', name: 'Speed Demon', icon: '⚡', description: '10x combo in Speed Run' },
                { id: 'speed_master', name: 'Speed Master', icon: '🏎️', description: 'Score 2000+ in Speed Run' },
                { id: 'battle_veteran', name: 'Battle Veteran', icon: '⚔️', description: 'Win 10 battles' },
                { id: 'undefeated', name: 'Undefeated', icon: '🏆', description: '5 win streak in Battle Mode' },
                { id: 'speed_typist', name: 'Speed Typist', icon: '⌨️', description: '60+ WPM in Code Typer' },
                { id: 'perfect_accuracy', name: 'Perfect Accuracy', icon: '🎯', description: '100% accuracy in Code Typer' },
                { id: 'millionaire', name: 'Million XP Club', icon: '💰', description: 'Win 1,000,000 XP in the Million XP Challenge' },
                { id: 'quiz_master', name: 'Quiz Master', icon: '🧠', description: 'Reach question 10 in the Million XP Challenge' },
                { id: 'boss_slayer', name: 'Boss Slayer', icon: '🗡️', description: 'Defeat any boss' },
                { id: 'champion', name: 'Champion', icon: '👑', description: 'Defeat The Examinator' },
                { id: 'flawless', name: 'Flawless Victory', icon: '⭐', description: 'Defeat boss with full HP' }
            ];
        }
        
        let unlocked = [];
        try {
            if (typeof AppState !== 'undefined') {
                const user = AppState.getState('user');
                unlocked = Array.isArray(user?.achievements) ? user.achievements : [];
            }
        } catch (e) {
            // Continue with empty unlocked array
        }
        
        return `
            <div class="game-ach-grid">
                ${achievements.map(ach => {
                    const isUnlocked = unlocked.includes(ach.id);
                    const desc = ach.description || ach.desc || '';
                    return `
                        <div class="game-ach-card ${isUnlocked ? 'unlocked' : 'locked'}">
                            <span class="game-ach-icon">${ach.icon}</span>
                            <span class="game-ach-name">${ach.name}</span>
                            <span class="game-ach-desc">${desc}</span>
                            ${isUnlocked ? '<span class="game-ach-check">✓</span>' : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
};
