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
    // Accounts that never take over data saved before accounts were separated
    const NO_MIGRATION = new Set(['demo@csmaster.pro']);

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
        'csmaster_cloud_auth', 'csmaster_class_cache', 'csmaster_assign_cache', 'csmaster_my_submissions'
    ]);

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
        // One-time move of data saved before accounts were kept separate
        if (!NO_MIGRATION.has(who) && raw.get(scoped) === null) {
            const legacy = raw.get(key);
            if (legacy !== null) {
                raw.set(scoped, legacy);
                raw.remove(key);
            }
        }
        return scoped;
    };

    proto.getItem = function (key) { return original.getItem.call(this, route(this, key)); };
    proto.setItem = function (key, value) { return original.setItem.call(this, route(this, key), value); };
    proto.removeItem = function (key) { return original.removeItem.call(this, route(this, key)); };

    window.UserStorage = {
        SEP,
        PER_USER,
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
                if (username && (k === 'csmaster_speedrun_pb_' + username || k === 'csmaster_arcade_stats_' + username)) keys.push(k);
            }
            return keys;
        },
        /** Delete everything saved for one account (not the account itself). */
        removeAllFor: (email, username) => {
            window.UserStorage.keysFor(email, username).forEach(k => raw.remove(k));
        },
        /** Keys a guest (not logged in) has saved. */
        guestKeys: () => {
            const keys = [];
            PER_USER.forEach(k => { if (raw.get(k) !== null) keys.push(k); });
            return keys;
        }
    };
})();
