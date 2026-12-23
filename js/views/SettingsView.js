/**
 * SettingsView.js - Advanced Settings Management View
 * Comprehensive settings with study preferences, accessibility, privacy, and account security
 */

const SettingsView = {
    STORAGE_KEY: 'app_settings',
    currentSection: 'appearance',
    
    // Default settings with all new options
    defaults: {
        // Appearance
        sound: true,
        animations: true,
        darkMode: true,
        fontSize: 'medium',
        theme: 'default', // default, ocean, sunset, forest, midnight
        compactMode: false,
        
        // Study Preferences
        autoSave: true,
        showHints: true,
        showExplanations: true,
        questionTimer: false,
        timerDuration: 30, // seconds
        shuffleQuestions: true,
        shuffleAnswers: true,
        immediateFeedback: true,
        showCorrectAnswer: true,
        
        // Quiz Settings
        defaultQuestionCount: 10,
        difficultyPreference: 'mixed', // easy, medium, hard, mixed
        focusWeakTopics: false,
        repeatMissed: true,
        
        // Notifications
        notifications: true,
        streakReminders: true,
        dailyGoalReminder: true,
        reminderTime: '18:00',
        weeklyReport: true,
        
        // Accessibility
        reducedMotion: false,
        highContrast: false,
        largeClickTargets: false,
        screenReaderOptimized: false,
        dyslexiaFont: false,
        
        // Privacy
        showOnLeaderboard: true,
        shareProgress: true,
        analyticsEnabled: true,
        
        // Keyboard Shortcuts
        keyboardShortcuts: true,
        vimMode: false
    },

    // Theme presets
    THEMES: {
        // fill: buttons and selected tabs (white text on it); tint: text and icons on the dark background.
        // Every pair keeps text readable (at least 4.5:1) in both light and dark mode.
        default: { name: 'Default', fill: '#5855eb', tint: '#818cf8' },
        ocean: { name: 'Teal', fill: '#0f766e', tint: '#5eead4' },
        sunset: { name: 'Amber', fill: '#b45309', tint: '#fcd34d' },
        forest: { name: 'Green', fill: '#15803d', tint: '#86efac' },
        midnight: { name: 'Violet', fill: '#6d28d9', tint: '#c4b5fd' }
    },

    /**
     * Get current settings with defaults fallback
     */
    getSettings: () => {
        try {
            if (typeof AppState !== 'undefined' && typeof AppState.getState === 'function') {
                const userSettings = AppState.getState('user.settings');
                if (userSettings && typeof userSettings === 'object') {
                    return { ...SettingsView.defaults, ...userSettings };
                }
            }
            
            if (typeof Storage !== 'undefined' && typeof Storage.load === 'function') {
                const stored = Storage.load(SettingsView.STORAGE_KEY);
                if (stored && typeof stored === 'object') {
                    return { ...SettingsView.defaults, ...stored };
                }
            }
            
            const raw = localStorage.getItem('csmaster_' + SettingsView.STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                return { ...SettingsView.defaults, ...parsed };
            }
        } catch (error) {
            console.error('SettingsView: Error loading settings:', error);
        }
        
        return { ...SettingsView.defaults };
    },

    /**
     * Save settings to all persistence layers
     */
    saveSettings: (settings, options = {}) => {
        if (!settings || typeof settings !== 'object') {
            console.warn('SettingsView: Invalid settings object');
            return false;
        }
        
        try {
            const oldSettings = options._skipThemeCheck ? null : SettingsView.getSettings();
            const merged = { ...SettingsView.defaults, ...settings };
            
            if (typeof AppState !== 'undefined' && typeof AppState.setState === 'function') {
                AppState.setState('user.settings', merged);
            }
            
            if (typeof Storage !== 'undefined' && typeof Storage.save === 'function') {
                Storage.save(SettingsView.STORAGE_KEY, merged);
            }
            
            try {
                localStorage.setItem('csmaster_' + SettingsView.STORAGE_KEY, JSON.stringify(merged));
            } catch (e) {
                console.warn('SettingsView: localStorage save failed');
            }
            
            if (typeof EventBus !== 'undefined' && typeof EventBus.emit === 'function') {
                EventBus.emit('settings:changed', merged);
                if (oldSettings && merged.darkMode !== oldSettings.darkMode) {
                    EventBus.emit('theme:changed', merged.darkMode ? 'dark' : 'light');
                }
            }
            
            return true;
        } catch (error) {
            console.error('SettingsView: Error saving settings:', error);
            return false;
        }
    },

    /**
     * Update a single setting
     */
    updateSetting: (key, value, silent = false) => {
        if (!key || typeof key !== 'string') return false;
        
        const current = SettingsView.getSettings();
        current[key] = value;
        
        const success = SettingsView.saveSettings(current);
        
        // Apply special settings immediately
        if (success) {
            if (key === 'darkMode') SettingsView.applyTheme(value);
            if (key === 'fontSize') SettingsView.applyFontSize(value);
            if (key === 'theme') SettingsView.applyColorTheme(value);
            if (key === 'reducedMotion') SettingsView.applyReducedMotion(value);
            if (key === 'highContrast') SettingsView.applyHighContrast(value);
            if (key === 'dyslexiaFont') SettingsView.applyDyslexiaFont(value);
            if (key === 'compactMode') SettingsView.applyCompactMode(value);
            if (key === 'animations') SettingsView.applyAnimations(value);
        }
        
        if (success && !silent && typeof Toast !== 'undefined') {
            Toast.show('Setting saved', 'success');
        }
        
        return success;
    },

    /**
     * Apply theme (dark/light mode)
     */
    applyTheme: (isDark) => {
        const html = document.documentElement;
        const body = document.body;
        
        if (isDark) {
            html.classList.add('dark-mode');
            html.classList.remove('light-mode');
            body.classList.add('dark-mode');
            body.classList.remove('light-mode');
            html.setAttribute('data-theme', 'dark');
        } else {
            html.classList.remove('dark-mode');
            html.classList.add('light-mode');
            body.classList.remove('dark-mode');
            body.classList.add('light-mode');
            html.setAttribute('data-theme', 'light');
        }
        
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', isDark ? '#060913' : '#ffffff');
        }

        // Colour themes use darker shades on the light background, so work them out again.
        const root = document.documentElement;
        if (root.hasAttribute('data-color-theme')) {
            SettingsView.applyColorTheme(root.getAttribute('data-color-theme'));
        }
    },

    /**
     * Apply color theme
     */
    applyColorTheme: (themeName) => {
        const name = SettingsView.THEMES[themeName] ? themeName : 'default';
        const theme = SettingsView.THEMES[name];
        const root = document.documentElement;
        const props = ['--primary', '--primary-light', '--primary-dark', '--primary-rgb', '--accent', '--accent-rgb',
            '--grad-brand', '--grad-brand-hover', '--icon', '--icon-well', '--link', '--border-focus',
            '--btn-bg', '--btn-bg-hover', '--violet', '--cyan', '--blue'];
        // The default look (indigo) is defined in styles/pro.css
        props.forEach(p => root.style.removeProperty(p));

        if (name !== 'default') {
            const rgb = (hex) => {
                const n = parseInt(hex.slice(1), 16);
                return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
            };
            const mix = (hex, target, k) => '#' + rgb(hex).map(c => Math.round(c + (target - c) * k).toString(16).padStart(2, '0')).join('');
            const set = (k, v) => root.style.setProperty(k, v);
            // Text and icons use the light tint on the dark background, the fill colour on white
            const light = root.classList.contains('light-mode');
            const text = light ? theme.fill : theme.tint;
            set('--primary', theme.fill);
            set('--primary-dark', mix(theme.fill, 0, 0.18));
            set('--primary-light', text);
            set('--primary-rgb', rgb(text).join(', '));
            set('--grad-brand', `linear-gradient(${theme.fill}, ${theme.fill})`);
            set('--grad-brand-hover', `linear-gradient(${mix(theme.fill, 0, 0.12)}, ${mix(theme.fill, 0, 0.12)})`);
            ['--icon', '--link', '--border-focus', '--violet', '--cyan', '--blue'].forEach(k => set(k, text));
            set('--icon-well', `rgba(${rgb(text).join(', ')}, ${light ? 0.09 : 0.1})`);
            // Main buttons are the theme's fill with white text, in both modes
            set('--btn-bg', theme.fill);
            set('--btn-bg-hover', mix(theme.fill, 0, 0.12));
        }
        root.setAttribute('data-color-theme', name);
    },

    /**
     * Toggle theme between dark and light
     */
    toggleTheme: () => {
        const settings = SettingsView.getSettings();
        const newDarkMode = !settings.darkMode;
        SettingsView.updateSetting('darkMode', newDarkMode);
        
        const toggle = document.getElementById('theme-toggle');
        if (toggle) toggle.checked = newDarkMode;
        
        return newDarkMode;
    },

    /**
     * Apply font size setting
     */
    applyFontSize: (size) => {
        const html = document.documentElement;
        html.classList.remove('font-small', 'font-medium', 'font-large', 'font-xlarge');
        html.classList.add(`font-${size || 'medium'}`);
    },

    /**
     * Apply reduced motion
     */
    applyReducedMotion: (enabled) => {
        document.documentElement.classList.toggle('reduced-motion', enabled);
    },

    /**
     * Apply high contrast
     */
    applyHighContrast: (enabled) => {
        document.documentElement.classList.toggle('high-contrast', enabled);
    },

    /**
     * Apply dyslexia-friendly font
     */
    applyDyslexiaFont: (enabled) => {
        document.documentElement.classList.toggle('dyslexia-font', enabled);
    },

    /**
     * Apply compact mode
     */
    applyCompactMode: (enabled) => {
        document.documentElement.classList.toggle('compact-mode', enabled);
    },

    /**
     * Apply animations setting
     */
    applyAnimations: (enabled) => {
        document.documentElement.classList.toggle('no-animations', !enabled);
    },

    /**
     * Export all user data as JSON
     */
    exportData: () => {
        // Backs up only the logged-in account and its progress. The old export
        // copied every account on the device, including other students'.
        if (typeof AccountTransfer !== 'undefined') return AccountTransfer.download();
        if (typeof Toast !== 'undefined') Toast.show('Backups are not available right now', 'error');
        return false;
    },

    /**
     * Import user data from JSON file
     */
    importData: (file) => {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error('No file provided'));
                return;
            }
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    let backup;
                    try { backup = JSON.parse(e.target.result); }
                    catch (err) { throw new Error("That file isn't a CS Master Pro backup."); }
                    const result = await AccountTransfer.restore(backup);
                    if (typeof Toast !== 'undefined') {
                        Toast.show(`${result.username}'s account and progress are on this device now. Refreshing...`, 'success');
                    }
                    setTimeout(() => window.location.reload(), 1500);
                    resolve(true);
                } catch (error) {
                    console.error('SettingsView: Import error:', error);
                    if (typeof Toast !== 'undefined') Toast.show(error.message || 'Import failed', 'error');
                    reject(error);
                }
            };
            reader.onerror = () => {
                if (typeof Toast !== 'undefined') Toast.show('Failed to read file', 'error');
                reject(new Error('Failed to read file'));
            };
            reader.readAsText(file);
        });
    },

    /**
     * Trigger file input for import
     */
    triggerImport: () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        
        input.onchange = (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                SettingsView.importData(file).catch(err => {
                    console.error('Import failed:', err);
                });
            }
        };
        
        input.click();
    },

    /**
     * Clear all app data
     */
    clearAllData: () => {
        if (typeof Modal !== 'undefined' && typeof Modal.show === 'function') {
            Modal.show({
                title: '⚠️ Reset my progress',
                content: `
                    <div class="warning-modal">
                        <p><strong>This permanently deletes your own:</strong></p>
                        <ul>
                            <li>XP, level, streak and achievements</li>
                            <li>Review history, quiz and game scores</li>
                            <li>Bookmarks, highlights and goals</li>
                        </ul>
                        <p>Your account is kept, and so are other people's accounts in this browser. This also resets your progress in every other browser where you use this account. Tip: download a backup first.</p>
                        <p class="danger-text">This can't be undone.</p>
                    </div>
                `,
                footer: `
                    <button class="btn btn-secondary" onclick="Modal.close()">Cancel</button>
                    <button class="btn btn-danger" onclick="SettingsView.confirmClearData()">Reset my progress</button>
                `
            });
        } else {
            Ask.confirm({ title: 'Reset all progress?', message: 'This deletes your XP, streaks and progress.', ok: 'Reset my progress', danger: true })
                .then(ok => { if (ok) SettingsView.confirmClearData(); });
        }
    },

    /**
     * Confirm and execute data clearing
     */
    confirmClearData: async () => {
        try {
            // Only this student's data. This used to delete every saved item on the
            // device, including all other accounts.
            const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
            if (user && typeof UserStorage !== 'undefined') {
                UserStorage.removeAllFor(user.email, user.username, { keepLogin: true });
                const fresh = { xp: 0, level: 1, streak: 0, totalCorrect: 0, totalAnswered: 0, achievements: [], topicProgress: {} };
                Auth.saveProgress({ ...fresh, settings: (AppState.getState('user') || {}).settings }, { allowDecrease: true });
                const users = Auth.getUsers();
                if (users[user.email] && users[user.email].profile) {
                    delete users[user.email].profile.goals;
                    delete users[user.email].profile.gamesPlayed;
                    Auth.saveUsers(users);
                }
            } else if (typeof UserStorage !== 'undefined') {
                UserStorage.guestKeys().forEach(k => UserStorage.raw.remove(k));
            }
            if (typeof AppState !== 'undefined' && typeof AppState.reset === 'function') AppState.reset();
            // The online copy too, or the old progress would come back
            if (typeof AccountSync !== 'undefined') { try { await AccountSync.reset(); } catch (e) { /* done on the next visit */ } }
            
            if (typeof Modal !== 'undefined' && typeof Modal.close === 'function') {
                Modal.close();
            }
            
            if (typeof Toast !== 'undefined') {
                Toast.show('Your progress was reset. Refreshing...', 'info');
            }
            
            setTimeout(() => window.location.reload(), 1000);
        } catch (error) {
            console.error('SettingsView: Error clearing data:', error);
            if (typeof Toast !== 'undefined') {
                Toast.show('Failed to clear data', 'error');
            }
        }
    },

    /**
     * Reset settings to defaults
     */
    resetToDefaults: () => {
        if (typeof Modal !== 'undefined') {
            Modal.show({
                title: '🔄 Reset Settings',
                content: '<p>This will reset all settings to their default values. Your progress and data will NOT be affected.</p>',
                footer: `
                    <button class="btn btn-secondary" onclick="Modal.close()">Cancel</button>
                    <button class="btn btn-primary" onclick="SettingsView.confirmReset()">Reset Settings</button>
                `
            });
        } else {
            Ask.confirm({ title: 'Reset settings?', message: 'All settings go back to how they started. Your progress is kept.', ok: 'Reset settings' })
                .then(ok => { if (ok) SettingsView.confirmReset(); });
        }
    },

    /**
     * Confirm settings reset
     */
    confirmReset: () => {
        SettingsView.saveSettings({ ...SettingsView.defaults });
        SettingsView.applyAllSettings();
        
        if (typeof Modal !== 'undefined') Modal.close();
        if (typeof Toast !== 'undefined') Toast.show('Settings reset to defaults', 'success');
        
        // Re-render
        const container = document.getElementById('main-content');
        if (container) {
            container.innerHTML = SettingsView.render();
            SettingsView.init();
        }
    },

    /**
     * Apply all settings on load
     */
    applyAllSettings: () => {
        const settings = SettingsView.getSettings();
        SettingsView.applyTheme(settings.darkMode);
        SettingsView.applyFontSize(settings.fontSize);
        SettingsView.applyColorTheme(settings.theme);
        SettingsView.applyReducedMotion(settings.reducedMotion);
        SettingsView.applyHighContrast(settings.highContrast);
        SettingsView.applyDyslexiaFont(settings.dyslexiaFont);
        SettingsView.applyCompactMode(settings.compactMode);
        SettingsView.applyAnimations(settings.animations);
    },

    /**
     * Get keyboard shortcuts list
     */
    getShortcuts: () => [
        { keys: '1-4 / A-D', action: 'Select answer option' },
        { keys: 'Enter', action: 'Next question / Confirm' },
        { keys: 'Space', action: 'Pause / Resume' },
        { keys: 'H', action: 'Use hint (if available)' },
        { keys: 'S', action: 'Skip question (if allowed)' },
        { keys: 'Esc', action: 'Exit / Close modal' },
        { keys: '?', action: 'Show keyboard shortcuts' },
        { keys: 'Ctrl + D', action: 'Toggle dark mode' }
    ],

    /**
     * Render section navigation
     */
    renderSectionNav: () => {
        const sections = [
            { id: 'appearance', name: 'Appearance', icon: '🎨' },
            { id: 'study', name: 'Study', icon: '📚' },
            { id: 'quiz', name: 'Quiz', icon: '❓' },
            { id: 'notifications', name: 'Notifications', icon: '🔔' },
            { id: 'accessibility', name: 'Accessibility', icon: '♿' },
            { id: 'privacy', name: 'Privacy', icon: '🔒' },
            { id: 'shortcuts', name: 'Shortcuts', icon: '⌨️' },
            { id: 'data', name: 'Data', icon: '💾' },
            { id: 'account', name: 'Account', icon: '👤' }
        ];
        
        return `
            <nav class="settings-nav">
                ${sections.map(s => `
                    <button class="settings-nav-item ${SettingsView.currentSection === s.id ? 'active' : ''}" 
                            onclick="SettingsView.switchSection('${s.id}')">
                        <span class="nav-icon">${s.icon}</span>
                        <span class="nav-text">${s.name}</span>
                    </button>
                `).join('')}
            </nav>
        `;
    },

    /**
     * Switch section
     */
    switchSection: (sectionId) => {
        SettingsView.currentSection = sectionId;
        
        // Update nav
        document.querySelectorAll('.settings-nav-item').forEach(btn => {
            btn.classList.toggle('active', btn.textContent.toLowerCase().includes(sectionId) || btn.onclick.toString().includes(sectionId));
        });
        
        // Update content
        document.querySelectorAll('.settings-section').forEach(section => {
            section.classList.toggle('active', section.id === `section-${sectionId}`);
        });
        
        // Update nav active state properly
        document.querySelectorAll('.settings-nav-item').forEach(btn => {
            const onclick = btn.getAttribute('onclick') || '';
            btn.classList.toggle('active', onclick.includes(`'${sectionId}'`));
        });
    },

    /**
     * Render toggle setting
     */
    renderToggle: (id, key, label, desc, checked) => {
        return `
            <div class="setting-item">
                <div class="setting-info">
                    <span class="setting-label">${label}</span>
                    <span class="setting-desc">${desc}</span>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} 
                           onchange="SettingsView.updateSetting('${key}', this.checked)">
                    <span class="toggle-slider"></span>
                </label>
            </div>
        `;
    },

    /** Is this account saved online? With a button to do it now */
    renderOnline: () => {
        if (typeof AccountSync === 'undefined') return '';
        const st = AccountSync.state();
        const ago = (t) => {
            const m = Math.round((Date.now() - t) / 60000);
            return !t ? '' : m < 1 ? 'just now' : m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : `on ${new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`;
        };
        const row = (label, desc, button = '') => `
            <div class="setting-item">
                <div class="setting-info">
                    <span class="setting-label">${label}</span>
                    <span class="setting-desc">${desc}</span>
                </div>
                ${button}
            </div>`;
        const save = (text) => `<button class="btn btn-primary btn-small" onclick="AccountSync.connect().then(SettingsView.redrawOnline)"><i class="fas fa-cloud-arrow-up"></i> ${text}</button>`;
        switch (st.code) {
            case 'off': case 'guest': return '';
            case 'device': return row('Log in from any browser', 'Your account is only saved in this browser. Save it online to use it on other devices.', save('Save it online'));
            case 'login': return row('Saving online is paused', 'Type your password again to keep saving your progress online.', save('Log in again'));
            case 'offline': return row('Saved in this browser', `No internet right now. Your progress goes online when the connection is back.${st.at ? ` Last saved online ${ago(st.at)}.` : ''}`);
            case 'quota': return row('Saving online is paused', 'The free daily limit was reached. Your progress is safe in this browser and goes online later.');
            default: return row('Saved online', `Log in with your email and password in any browser.${st.code === 'saving' ? ' Saving now…' : st.at ? ` Last saved ${ago(st.at)}.` : ''}`,
                `<button class="btn btn-secondary btn-small" onclick="SettingsView.syncNow(this)"><i class="fas fa-rotate"></i> Save now</button>`);
        }
    },
    redrawOnline: () => {
        const el = document.getElementById('online-account');
        if (el) el.innerHTML = SettingsView.renderOnline();
    },
    syncNow: async (btn) => {
        if (btn) btn.disabled = true;
        const r = await AccountSync.sync({ force: true });
        if (typeof Toast !== 'undefined') Toast.show(r.ok ? 'Saved online' : (r.error || 'Could not save online right now'), r.ok ? 'success' : 'warning');
        SettingsView.redrawOnline();
    },
    _onlineOff: null,

    /**
     * Main render function
     */
    render: () => {
        const settings = SettingsView.getSettings();
        const user = typeof Auth !== 'undefined' && typeof Auth.getCurrentUser === 'function' 
            ? Auth.getCurrentUser() 
            : null;
        
        return `
            <div class="settings-view advanced">
                <div class="view-header">
                    <h1>⚙️ Settings</h1>
                    <p>Customize your learning experience</p>
                </div>
                
                <div class="settings-layout">
                    ${SettingsView.renderSectionNav()}
                    
                    <div class="settings-content">
                        <!-- Appearance Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'appearance' ? 'active' : ''}" id="section-appearance">
                            <h3>🎨 Appearance</h3>
                            <div class="settings-list">
                                ${SettingsView.renderToggle('theme-toggle', 'darkMode', 'Dark Mode', 'Use dark theme for reduced eye strain', settings.darkMode)}
                                ${SettingsView.renderToggle('animation-toggle', 'animations', 'Animations', 'Enable smooth transitions and effects', settings.animations)}
                                ${SettingsView.renderToggle('compact-toggle', 'compactMode', 'Compact Mode', 'Reduce spacing for more content', settings.compactMode)}
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Font Size</span>
                                        <span class="setting-desc">Adjust text size for readability</span>
                                    </div>
                                    <select id="font-size-select" class="setting-select" onchange="SettingsView.updateSetting('fontSize', this.value)">
                                        <option value="small" ${settings.fontSize === 'small' ? 'selected' : ''}>Small</option>
                                        <option value="medium" ${settings.fontSize === 'medium' ? 'selected' : ''}>Medium</option>
                                        <option value="large" ${settings.fontSize === 'large' ? 'selected' : ''}>Large</option>
                                        <option value="xlarge" ${settings.fontSize === 'xlarge' ? 'selected' : ''}>Extra Large</option>
                                    </select>
                                </div>
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Color Theme</span>
                                        <span class="setting-desc">Choose your preferred color scheme</span>
                                    </div>
                                    <div class="theme-picker">
                                        ${Object.entries(SettingsView.THEMES).map(([id, theme]) => `
                                            <button class="theme-option ${settings.theme === id ? 'active' : ''}" 
                                                    onclick="SettingsView.updateSetting('theme', '${id}')"
                                                    style="--theme-color: ${theme.tint}"
                                                    title="${theme.name}" aria-label="${theme.name} colour theme"
                                                    aria-pressed="${settings.theme === id}">
                                                <span class="theme-dot"></span>
                                            </button>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Study Preferences Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'study' ? 'active' : ''}" id="section-study">
                            <h3>📚 Study Preferences</h3>
                            <div class="settings-list">
                                ${SettingsView.renderToggle('autosave-toggle', 'autoSave', 'Auto-Save Progress', 'Automatically save your progress', settings.autoSave)}
                                ${SettingsView.renderToggle('hints-toggle', 'showHints', 'Show Hints', 'Display helpful hints during quizzes', settings.showHints)}
                                ${SettingsView.renderToggle('explanations-toggle', 'showExplanations', 'Show Explanations', 'Show detailed explanations after answers', settings.showExplanations)}
                                ${SettingsView.renderToggle('feedback-toggle', 'immediateFeedback', 'Immediate Feedback', 'Show correct/incorrect immediately', settings.immediateFeedback)}
                                ${SettingsView.renderToggle('correct-toggle', 'showCorrectAnswer', 'Show Correct Answer', 'Reveal correct answer when wrong', settings.showCorrectAnswer)}
                            </div>
                        </div>
                        
                        <!-- Quiz Settings Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'quiz' ? 'active' : ''}" id="section-quiz">
                            <h3>❓ Quiz Settings</h3>
                            <div class="settings-list">
                                ${SettingsView.renderToggle('shuffle-q-toggle', 'shuffleQuestions', 'Shuffle Questions', 'Randomize question order', settings.shuffleQuestions)}
                                ${SettingsView.renderToggle('shuffle-a-toggle', 'shuffleAnswers', 'Shuffle Answers', 'Randomize answer positions', settings.shuffleAnswers)}
                                ${SettingsView.renderToggle('timer-toggle', 'questionTimer', 'Question Timer', 'Add time limit per question', settings.questionTimer)}
                                ${SettingsView.renderToggle('weak-toggle', 'focusWeakTopics', 'Focus Weak Topics', 'Prioritize topics you struggle with', settings.focusWeakTopics)}
                                ${SettingsView.renderToggle('repeat-toggle', 'repeatMissed', 'Repeat Missed', 'Show missed questions again later', settings.repeatMissed)}
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Default Question Count</span>
                                        <span class="setting-desc">Number of questions per quiz</span>
                                    </div>
                                    <select id="question-count" class="setting-select" onchange="SettingsView.updateSetting('defaultQuestionCount', parseInt(this.value))">
                                        <option value="5" ${settings.defaultQuestionCount === 5 ? 'selected' : ''}>5 questions</option>
                                        <option value="10" ${settings.defaultQuestionCount === 10 ? 'selected' : ''}>10 questions</option>
                                        <option value="20" ${settings.defaultQuestionCount === 20 ? 'selected' : ''}>20 questions</option>
                                        <option value="50" ${settings.defaultQuestionCount === 50 ? 'selected' : ''}>50 questions</option>
                                    </select>
                                </div>
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Timer Duration</span>
                                        <span class="setting-desc">Seconds per question (when timer enabled)</span>
                                    </div>
                                    <select id="timer-duration" class="setting-select" onchange="SettingsView.updateSetting('timerDuration', parseInt(this.value))" ${!settings.questionTimer ? 'disabled' : ''}>
                                        <option value="15" ${settings.timerDuration === 15 ? 'selected' : ''}>15 seconds</option>
                                        <option value="30" ${settings.timerDuration === 30 ? 'selected' : ''}>30 seconds</option>
                                        <option value="45" ${settings.timerDuration === 45 ? 'selected' : ''}>45 seconds</option>
                                        <option value="60" ${settings.timerDuration === 60 ? 'selected' : ''}>60 seconds</option>
                                    </select>
                                </div>
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Difficulty Preference</span>
                                        <span class="setting-desc">Choose your preferred difficulty</span>
                                    </div>
                                    <select id="difficulty" class="setting-select" onchange="SettingsView.updateSetting('difficultyPreference', this.value)">
                                        <option value="easy" ${settings.difficultyPreference === 'easy' ? 'selected' : ''}>Easy</option>
                                        <option value="medium" ${settings.difficultyPreference === 'medium' ? 'selected' : ''}>Medium</option>
                                        <option value="hard" ${settings.difficultyPreference === 'hard' ? 'selected' : ''}>Hard</option>
                                        <option value="mixed" ${settings.difficultyPreference === 'mixed' ? 'selected' : ''}>Mixed</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Notifications Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'notifications' ? 'active' : ''}" id="section-notifications">
                            <h3>🔔 Notifications</h3>
                            <div class="settings-list">
                                ${SettingsView.renderToggle('notif-toggle', 'notifications', 'Enable Notifications', 'Receive app notifications', settings.notifications)}
                                ${SettingsView.renderToggle('streak-toggle', 'streakReminders', 'Streak Reminders', 'Get reminded to maintain your streak', settings.streakReminders)}
                                ${SettingsView.renderToggle('goal-toggle', 'dailyGoalReminder', 'Daily Goal Reminder', 'Remind me to complete daily goals', settings.dailyGoalReminder)}
                                ${SettingsView.renderToggle('report-toggle', 'weeklyReport', 'Weekly Report', 'Receive weekly progress summary', settings.weeklyReport)}
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Reminder Time</span>
                                        <span class="setting-desc">When to send daily reminders</span>
                                    </div>
                                    <input type="time" id="reminder-time" class="setting-input" 
                                           value="${settings.reminderTime}" 
                                           onchange="SettingsView.updateSetting('reminderTime', this.value)"
                                           ${!settings.notifications ? 'disabled' : ''}>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Accessibility Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'accessibility' ? 'active' : ''}" id="section-accessibility">
                            <h3>♿ Accessibility</h3>
                            <div class="settings-list">
                                ${SettingsView.renderToggle('motion-toggle', 'reducedMotion', 'Reduced Motion', 'Minimize animations and transitions', settings.reducedMotion)}
                                ${SettingsView.renderToggle('contrast-toggle', 'highContrast', 'High Contrast', 'Increase color contrast for visibility', settings.highContrast)}
                                ${SettingsView.renderToggle('targets-toggle', 'largeClickTargets', 'Large Click Targets', 'Make buttons and links easier to tap', settings.largeClickTargets)}
                                ${SettingsView.renderToggle('reader-toggle', 'screenReaderOptimized', 'Screen Reader Optimized', 'Optimize for screen readers', settings.screenReaderOptimized)}
                                ${SettingsView.renderToggle('dyslexia-toggle', 'dyslexiaFont', 'Dyslexia-Friendly Font', 'Use a font designed for dyslexia', settings.dyslexiaFont)}
                            </div>
                        </div>
                        
                        <!-- Privacy Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'privacy' ? 'active' : ''}" id="section-privacy">
                            <h3>🔒 Privacy</h3>
                            <div class="settings-list">
                                ${SettingsView.renderToggle('leaderboard-toggle', 'showOnLeaderboard', 'Show on Leaderboard', 'Display your name on public leaderboards', settings.showOnLeaderboard)}
                                ${SettingsView.renderToggle('share-toggle', 'shareProgress', 'Share Progress', 'Allow teachers to see your progress', settings.shareProgress)}
                                ${SettingsView.renderToggle('analytics-toggle', 'analyticsEnabled', 'Usage Analytics', 'Help improve the app with anonymous data', settings.analyticsEnabled)}
                            </div>
                        </div>
                        
                        <!-- Keyboard Shortcuts Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'shortcuts' ? 'active' : ''}" id="section-shortcuts">
                            <h3>⌨️ Keyboard Shortcuts</h3>
                            <div class="settings-list">
                                ${SettingsView.renderToggle('shortcuts-toggle', 'keyboardShortcuts', 'Enable Shortcuts', 'Use keyboard for navigation', settings.keyboardShortcuts)}
                                ${SettingsView.renderToggle('vim-toggle', 'vimMode', 'Vim Mode', 'Use Vim-style navigation (h/j/k/l)', settings.vimMode)}
                            </div>
                            
                            <div class="shortcuts-list">
                                <h4>Available Shortcuts</h4>
                                <div class="shortcuts-grid">
                                    ${SettingsView.getShortcuts().map(s => `
                                        <div class="shortcut-item">
                                            <kbd class="shortcut-keys">${s.keys}</kbd>
                                            <span class="shortcut-action">${s.action}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                        
                        <!-- Data Management Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'data' ? 'active' : ''}" id="section-data">
                            <h3>💾 Data Management</h3>
                            <div class="settings-list">
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Back up my account</span>
                                        <span class="setting-desc">Download a file with your account and progress, to keep a copy for yourself.</span>
                                    </div>
                                    <button class="btn btn-secondary btn-small" onclick="SettingsView.exportData()">
                                        📥 Export
                                    </button>
                                </div>
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Restore a backup</span>
                                        <span class="setting-desc">Add an account from a backup file to this browser</span>
                                    </div>
                                    <button class="btn btn-secondary btn-small" onclick="SettingsView.triggerImport()">
                                        📤 Import
                                    </button>
                                </div>
                                
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <span class="setting-label">Reset Settings</span>
                                        <span class="setting-desc">Restore all settings to defaults</span>
                                    </div>
                                    <button class="btn btn-warning btn-small" onclick="SettingsView.resetToDefaults()">
                                        🔄 Reset
                                    </button>
                                </div>
                                
                                <div class="setting-item danger">
                                    <div class="setting-info">
                                        <span class="setting-label">Reset my progress</span>
                                        <span class="setting-desc">Start again from zero (your account is kept)</span>
                                    </div>
                                    <button class="btn btn-danger btn-small" onclick="SettingsView.clearAllData()">
                                        🗑️ Clear
                                    </button>
                                </div>
                            </div>
                            
                            <div class="storage-info" id="storage-info">
                                <p>Loading storage information...</p>
                            </div>
                        </div>
                        
                        <!-- Account Section -->
                        <div class="settings-section ${SettingsView.currentSection === 'account' ? 'active' : ''}" id="section-account">
                            <h3>👤 Account</h3>
                            ${user ? `
                                <div class="account-info">
                                    <div class="account-header">
                                        <div class="account-avatar" style="background: ${user.avatarColor || '#10b981'}">
                                            ${user.avatarEmoji || (user.username || 'U').charAt(0).toUpperCase()}
                                        </div>
                                        <div class="account-details">
                                            <span class="account-name">${user.username || 'User'}</span>
                                            <span class="account-email">${user.email || ''}</span>
                                            <span class="account-type">${user.accountType === 'teacher' ? '👩‍🏫 Teacher' : '🎒 Student'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="settings-list">
                                    <div id="online-account">${SettingsView.renderOnline()}</div>
                                    <div class="setting-item">
                                        <div class="setting-info">
                                            <span class="setting-label">Change Password</span>
                                            <span class="setting-desc">Update your account password</span>
                                        </div>
                                        <button class="btn btn-secondary btn-small" onclick="App.showChangePassword()">
                                            🔑 Change
                                        </button>
                                    </div>
                                    <div class="setting-item">
                                        <div class="setting-info">
                                            <span class="setting-label">Account Type</span>
                                            <span class="setting-desc">Switch between student and teacher</span>
                                        </div>
                                        <button class="btn btn-secondary btn-small" onclick="App.showSwitchAccountType()">
                                            🔄 Switch
                                        </button>
                                    </div>
                                    <div class="setting-item danger">
                                        <div class="setting-info">
                                            <span class="setting-label">Delete Account</span>
                                            <span class="setting-desc">Permanently delete your account</span>
                                        </div>
                                        <button class="btn btn-danger btn-small" onclick="App.showDeleteAccount()">
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            ` : `
                                <div class="auth-prompt">
                                    <p>Sign in to manage your account settings</p>
                                    <button class="btn btn-primary" onclick="App.showAuthModal('login')">Sign In</button>
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Initialize view and bind events
     */
    init: () => {
        try {
            // Update storage info
            SettingsView.updateStorageInfo();

            // Keep the "Saved online" line up to date
            if (SettingsView._onlineOff) SettingsView._onlineOff();
            SettingsView._onlineOff = typeof EventBus !== 'undefined' ? EventBus.on('account:sync', SettingsView.redrawOnline) : null;
            
            // Apply all current settings
            SettingsView.applyAllSettings();
            
            // Bind timer toggle to enable/disable duration
            const timerToggle = document.getElementById('timer-toggle');
            const timerDuration = document.getElementById('timer-duration');
            if (timerToggle && timerDuration) {
                timerToggle.addEventListener('change', () => {
                    timerDuration.disabled = !timerToggle.checked;
                });
            }
            
            // Bind notifications toggle to enable/disable reminder time
            const notifToggle = document.getElementById('notif-toggle');
            const reminderTime = document.getElementById('reminder-time');
            if (notifToggle && reminderTime) {
                notifToggle.addEventListener('change', () => {
                    reminderTime.disabled = !notifToggle.checked;
                });
            }
            
        } catch (error) {
            console.error('SettingsView: Init error:', error);
        }
    },

    /**
     * Update storage usage display
     */
    updateStorageInfo: () => {
        const container = document.getElementById('storage-info');
        if (!container) return;
        
        try {
            let info = { used: 0, items: 0 };
            
            if (typeof Storage !== 'undefined' && typeof Storage.getUsageInfo === 'function') {
                info = Storage.getUsageInfo();
            } else {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith('csmaster_')) {
                        const value = localStorage.getItem(key);
                        info.used += key.length + (value ? value.length : 0);
                        info.items++;
                    }
                }
                info.usedKB = Math.round(info.used / 1024 * 100) / 100;
            }
            
            // Estimate quota (5MB typical)
            const quotaKB = 5120;
            const percentage = Math.min(100, ((info.usedKB || info.used / 1024) / quotaKB) * 100);
            
            container.innerHTML = `
                <h4>📊 Storage Usage</h4>
                <div class="storage-bar">
                    <div class="storage-bar-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="storage-stats">
                    <span>${(info.usedKB || info.used / 1024).toFixed(2)} KB used</span>
                    <span>${info.items} items</span>
                    <span>~${quotaKB} KB available</span>
                </div>
            `;
        } catch (error) {
            container.innerHTML = '<p>Unable to load storage info</p>';
        }
    },

    /**
     * Cleanup when leaving view
     */
    cleanup: () => {
        if (SettingsView._onlineOff) { SettingsView._onlineOff(); SettingsView._onlineOff = null; }
        SettingsView.currentSection = 'appearance';
    }
};

// Initialize theme on load
(function() {
    try {
        SettingsView.applyAllSettings();
    } catch (e) {
        // Silent fail on initial load
    }
})();

// Make globally available
if (typeof window !== 'undefined') {
    window.SettingsView = SettingsView;
}
