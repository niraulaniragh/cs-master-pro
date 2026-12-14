/**
 * GameExit.js - a guaranteed way out of every game.
 *
 * Several games only show their ✕ on the menu and results screens, so a
 * student in the middle of a round could not leave without reloading the
 * page (and the round's timers kept running in the background).
 *
 * This adds, for every game window:
 *   - a "Quit" button whenever the game has no visible ✕ of its own
 *   - the Escape key
 * Mid-round, quitting needs a second tap (or a second Escape) so a stray
 * press doesn't end a good run. Both call the game's own close(), so its
 * timers and keyboard listeners are cleaned up exactly as its ✕ would.
 */
const GameExit = (() => {
    // game window id -> game module name
    const MODULES = {
        'speed-run-modal': 'SpeedRun',
        'battle-mode-modal': 'BattleMode',
        'memory-match-modal': 'MemoryMatch',
        'type-racer-modal': 'TypeRacer',
        'millionaire-modal': 'Millionaire',
        'fillcode-modal': 'FillCode',
        'boss-battle-modal': 'BossBattle',
        'goldquest-modal': 'GoldQuest',
        'factory-modal': 'Factory'
    };

    // Top-level consts in classic scripts are not properties of window,
    // so look each module up by name explicitly.
    const resolve = (name) => {
        switch (name) {
            case 'SpeedRun': return typeof SpeedRun !== 'undefined' ? SpeedRun : null;
            case 'BattleMode': return typeof BattleMode !== 'undefined' ? BattleMode : null;
            case 'MemoryMatch': return typeof MemoryMatch !== 'undefined' ? MemoryMatch : null;
            case 'TypeRacer': return typeof TypeRacer !== 'undefined' ? TypeRacer : null;
            case 'Millionaire': return typeof Millionaire !== 'undefined' ? Millionaire : null;
            case 'FillCode': return typeof FillCode !== 'undefined' ? FillCode : null;
            case 'BossBattle': return typeof BossBattle !== 'undefined' ? BossBattle : null;
            case 'GoldQuest': return typeof GoldQuest !== 'undefined' ? GoldQuest : null;
            case 'Factory': return typeof Factory !== 'undefined' ? Factory : null;
            case 'TowerDefense': return typeof TowerDefense !== 'undefined' ? TowerDefense : null;
            default: return null;
        }
    };

    let button = null;
    let label = null;
    let armedUntil = 0;
    let disarmTimer = null;
    let updateScheduled = false;

    const topGame = () => {
        const modals = [...document.querySelectorAll('.game-modal')].filter(m => MODULES[m.id]);
        return modals[modals.length - 1] || null;
    };

    const hasVisibleClose = (modal) => [...modal.querySelectorAll('.game-close-btn, .close-btn')].some(b => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden';
    });

    const disarm = () => {
        armedUntil = 0;
        if (disarmTimer) { clearTimeout(disarmTimer); disarmTimer = null; }
        if (button) {
            button.classList.remove('armed');
            // Only write when it changes: writing the same text still counts as a
            // page change, which re-ran this check every frame and kept the page busy
            if (label.textContent !== 'Quit') label.textContent = 'Quit';
        }
    };

    const closeTopGame = () => {
        disarm();
        const modal = topGame();
        const mod = modal && resolve(MODULES[modal.id]);
        if (mod && typeof mod.close === 'function') {
            try {
                mod.close();
            } catch (e) {
                console.error('GameExit: close failed', e);
                modal.remove();
            }
        }
        scheduleUpdate();
    };

    // First press arms, second press within 3 seconds quits
    const requestQuit = () => {
        if (Date.now() < armedUntil) {
            closeTopGame();
            return;
        }
        armedUntil = Date.now() + 3000;
        button.classList.add('armed');
        label.textContent = 'Tap again to quit';
        if (disarmTimer) clearTimeout(disarmTimer);
        disarmTimer = setTimeout(disarm, 3000);
    };

    let pollTimer = null;

    // When each game window was first seen. A window that has only just opened
    // is still fading in, so its own ✕ can't be measured yet: waiting a moment
    // stops Quit flashing up for half a second every time a game opens.
    const seenAt = new WeakMap();
    const SETTLE_MS = 450;

    const update = () => {
        updateScheduled = false;
        if (!button) return;
        const modal = topGame();
        if (modal && !seenAt.has(modal)) seenAt.set(modal, Date.now());
        const show = !!modal && !hasVisibleClose(modal) && Date.now() - seenAt.get(modal) > SETTLE_MS;
        button.classList.toggle('visible', show);
        if (!show) disarm();
        // Game windows fade in and swap screens with CSS classes, which the
        // DOM observer doesn't see, so re-check twice a second while one is open
        if (modal && !pollTimer) {
            pollTimer = setTimeout(() => { pollTimer = null; scheduleUpdate(); }, 500);
        }
    };

    const scheduleUpdate = () => {
        if (updateScheduled) return;
        updateScheduled = true;
        requestAnimationFrame(update);
    };

    const init = () => {
        if (button) return;
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'game-exit-btn';
        button.setAttribute('aria-label', 'Quit this game');
        button.innerHTML = '<span aria-hidden="true">✕</span> <span class="game-exit-label">Quit</span>';
        label = button.querySelector('.game-exit-label');
        button.addEventListener('click', requestQuit);
        document.body.appendChild(button);

        // Games re-render often; re-check (at most once per frame) whether
        // the open game shows its own ✕
        new MutationObserver(scheduleUpdate).observe(document.body, { childList: true, subtree: true });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            const modal = topGame();
            if (!modal) return;
            e.preventDefault();
            if (hasVisibleClose(modal)) {
                closeTopGame(); // menu or results screen: same as pressing its ✕
            } else {
                requestQuit();  // mid-round: ask for a second press
            }
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init, closeTopGame };
})();
