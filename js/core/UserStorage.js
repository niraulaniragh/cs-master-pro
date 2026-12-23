/**
 * UserStorage.js - keeps each account's saved data separate on a shared device.
 *
 * Older versions saved review history, streaks, bookmarks, goals and game stats
 * under one key for everyone using the browser, so a second student saw (and
 * changed) the first student's data. While someone is logged in, the keys below
 * are stored as "<key>::<account email>"; guests keep the plain key.
 *
 * It works underneath localStorage.getItem/setItem/removeItem, so the rest of
 * the site needs no changes. Load this before every other script.
 */
(function () {
    'use strict';

    const SEP = '::';
    const SESSION_KEY = 'csmaster_session';
    // The two demo accounts: they stay on this device and never take over data
    // saved before accounts were separated
    const DEMO_EMAILS = new Set(['demo@csmaster.pro', 'teacher@csmaster.pro']);

    const PER_USER = new Set([
        'csmaster_srs', 'csmaster_streaks', 'csmaster_daily', 'csmaster_daily_goals',
        'csmaster_daily_challenge', 'csmaster_bookmarks', 'csmaster_highlights',
        'csmaster_timer', 'csmaster_study_time', 'csmaster_user_preferences',
        'csmaster_app_settings', 'csmaster_onboarding_complete', 'csmaster_pastpapers',
        'csmaster_completed_challenges', 'csmaster_bossbattle_stats', 'csmaster_boss_stats',
        'csmaster_battle_stats', 'csmaster_millionaire_stats', 'csmaster_typeracer_stats',
        'csmaster_typeracer_ghost', 'csmaster_fillcode_stats', 'csmaster_memory_level',
        'csmaster_memory_best', 'csmaster_goldquest', 'csmaster_factory', 'csmaster_td',
        'csmaster_leaderboard', 'csmaster_game_records', 'csmaster_game_quests', 'csmaster_game_topic',
        'csmaster_notes_checks', 'csmaster_notes_exam', 'csmaster_puzzle_modes', 'csmaster_puzzle_stats',
        'csmaster_study_read', 'csmaster_study_rewards', 'csmaster_video_watched',
        'csmaster_cloud_auth', 'csmaster_class_cache', 'csmaster_assign_cache', 'csmaster_my_submissions',
        'csmaster_sync', 'csmaster_reminded'
    ]);
    // Only useful on this device: never copied online or into a backup file
    const DEVICE_ONLY = new Set(['csmaster_cloud_auth', 'csmaster_class_cache', 'csmaster_assign_cache', 'csmaster_sync', 'csmaster_reminded']);

    let ls;
    try { ls = window.localStorage; } catch (e) { ls = null; }
    if (!ls || typeof Storage === 'undefined') return;

    const proto = Storage.prototype;
    const original = { getItem: proto.getItem, setItem: proto.setItem, removeItem: proto.removeItem };
    // Direct access to the real keys, without per-account routing
    const raw = {
        get: (k) => original.getItem.call(ls, k),
        set: (k, v) => original.setItem.call(ls, k, v),
        remove: (k) => original.removeItem.call(ls, k)
    };

    // The demo page used to leave its sample data (a 21-day streak and so on) where
    // the next real account in this browser would pick it up: clear that out.
    try {
        const peek = (k) => { try { return JSON.parse(raw.get(k) || 'null') || {}; } catch (e) { return {}; } };
        const streak = peek('csmaster_streaks');
        if (streak.currentStreak === 21 && streak.longestStreak === 28 && streak.totalDaysActive === 65) raw.remove('csmaster_streaks');
        if (peek('csmaster_bossbattle_stats').totalDamage === 45800) raw.remove('csmaster_bossbattle_stats');
        const board = peek('csmaster_leaderboard');
        if (Array.isArray(board) && board[0] && board[0].username === 'DemoStudent') raw.remove('csmaster_leaderboard');
        const daily = peek('csmaster_daily_challenge');
        if (daily.streak === 21 && daily.totalCompleted === 65 && daily.perfectDays === 38) raw.remove('csmaster_daily_challenge');
    } catch (e) { /* nothing to clear */ }

    let lastSessionRaw;
    let lastAccount = null;
    const account = () => {
        let s = null;
        try { s = raw.get(SESSION_KEY); } catch (e) { return null; }
        if (s === lastSessionRaw) return lastAccount;
        lastSessionRaw = s;
        try {
            const parsed = s ? JSON.parse(s) : null;
            lastAccount = parsed && parsed.email ? String(parsed.email).toLowerCase().trim() : null;
        } catch (e) {
            lastAccount = null;
        }
        return lastAccount;
    };

    const scopedKey = (key, email) => key + SEP + email;

    const route = (store, key) => {
        if (store !== ls || typeof key !== 'string' || !PER_USER.has(key)) return key;
        const who = account();
        if (!who) return key;
        const scoped = scopedKey(key, who);
        // One-time move of data saved before accounts were kept separate. An account
        // that is already saved online has everything it needs, so it takes nothing.
        if (!DEMO_EMAILS.has(who) && raw.get(scoped) === null && raw.get(scopedKey('csmaster_sync', who)) === null) {
            const legacy = raw.get(key);
            if (legacy !== null) {
                raw.set(scoped, legacy);
                raw.remove(key);
            }
        }
        return scoped;
    };

    // Told when something saved for an account changes (AccountSync uses this)
    const watchers = [];
    const changed = (store, key) => {
        if (store !== ls || typeof key !== 'string' || !watchers.length || !key.startsWith('csmaster_') || DEVICE_ONLY.has(key)) return;
        watchers.forEach(fn => { try { fn(key); } catch (e) { /* saving must never fail because of a watcher */ } });
    };

    proto.getItem = function (key) { return original.getItem.call(this, route(this, key)); };
    proto.setItem = function (key, value) { const r = original.setItem.call(this, route(this, key), value); changed(this, key); return r; };
    proto.removeItem = function (key) { const r = original.removeItem.call(this, route(this, key)); changed(this, key); return r; };

    window.UserStorage = {
        SEP,
        PER_USER,
        DEVICE_ONLY,
        /** The demo accounts are never saved online */
        isDemo: (email) => DEMO_EMAILS.has(String(email || '').toLowerCase().trim()),
        onChange: (fn) => { if (typeof fn === 'function') watchers.push(fn); },
        raw,
        account,
        scopedKey,
        /** Every stored key that belongs to one account (email). */
        keysFor: (email, username) => {
            const who = String(email || '').toLowerCase().trim();
            const keys = [];
            for (let i = 0; i < ls.length; i++) {
                const k = ls.key(i);
                if (!k) continue;
                if (who && k.endsWith(SEP + who) && PER_USER.has(k.slice(0, k.length - SEP.length - who.length))) keys.push(k);
                if (username && (k === 'csmaster_speedrun_pb_' + username || k === 'csmaster_arcade_stats_' + username || k === 'csmaster_bytearena_' + username)) keys.push(k);
            }
            return keys;
        },
        /**
         * Delete everything saved for one account (not the account itself).
         * keepLogin: leave its online login and class list, when only progress is reset
         */
        removeAllFor: (email, username, opts = {}) => {
            const keep = (k) => opts.keepLogin && DEVICE_ONLY.has(k.split(SEP)[0]);
            window.UserStorage.keysFor(email, username).filter(k => !keep(k)).forEach(k => raw.remove(k));
        },
        /** Keys a guest (not logged in) has saved. */
        guestKeys: () => {
            const keys = [];
            PER_USER.forEach(k => { if (raw.get(k) !== null) keys.push(k); });
            return keys;
        }
    };
})();
