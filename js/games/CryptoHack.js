/**
 * CryptoHack.js - "Vault Breaker", a live class game
 *
 * Every right answer cracks a vault and wins coins (how many is luck, and a few
 * vaults are trapped). Coins can buy a shield that keeps traps out. Everyone
 * answers the same number of questions; the most coins at the end wins.
 * LiveGame.js runs the game: the window, the players and the results.
 */
const CryptoHack = (() => {
    'use strict';

    const START_COINS = 100, SHIELD_COST = 50, SHIELD_TURNS = 3;
    const VAULTS = [
        { name: 'Backup vault', icon: 'fa-box-archive', color: '#0e7490', times: 0.8 },
        { name: 'Password vault', icon: 'fa-key', color: '#4f46e5', times: 1 },
        { name: 'Server vault', icon: 'fa-server', color: '#b45309', times: 1.2 },
        { name: 'Cloud vault', icon: 'fa-cloud', color: '#0369a1', times: 1.5 },
        { name: 'Database vault', icon: 'fa-database', color: '#7e22ce', times: 1.8 },
        { name: 'Quantum vault', icon: 'fa-atom', color: '#be185d', times: 2.5 }
    ];
    // A right answer nearly always pays
    const INSIDE = [
        { kind: 'good', chance: 55, min: 50, max: 150, text: 'Vault cracked!' },
        { kind: 'good', chance: 10, min: 150, max: 350, text: 'Jackpot! The vault was full.' },
        { kind: 'good', chance: 10, min: 75, max: 200, text: 'You found a hidden safe.' },
        { kind: 'small', chance: 15, min: 10, max: 40, text: 'Nearly empty, but you found a few coins.' },
        { kind: 'trap', chance: 10, min: -50, max: -25, text: 'It was a trap!' }
    ];
    const between = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

    let s = null; // the game this student is in

    const start = (root, tools) => {
        s = { root, ...tools, deck: tools.deck(), shield: 0, q: null, won: null };
        root.addEventListener('click', (e) => {
            if (!s) return;
            if (e.target.closest('[data-buy]')) buyShield();
            else if (e.target.closest('[data-next]')) next();
        });
        if (!s.me.position && !s.me.score) s.report({ score: START_COINS });
        next();
    };
    const stop = () => { s = null; };

    const next = () => {
        if (!s) return;
        if (s.me.position >= s.count) { finished(); return; }
        s.q = s.deck.next();
        s.ask(s.root, s.q, { top: top(), onAnswer, onNext: () => (s && s.won ? opened() : next()) });
    };

    const top = () => `
        <div class="lg-q-top">
            <span><i class="fas fa-coins"></i> <b>${s.me.score.toLocaleString()}</b> coins</span>
            <span>Question ${Math.min(s.count, s.me.position + 1)} of ${s.count}</span>
            ${s.shield ? `<span class="lg-on"><i class="fas fa-shield-halved"></i> Shield: ${s.shield} more ${s.shield === 1 ? 'question' : 'questions'}</span>` : ''}
        </div>`;

    const onAnswer = (right) => {
        const position = s.me.position + 1, done = position >= s.count;
        const guarded = s.shield > 0;
        if (guarded) s.shield--;
        s.won = null;
        if (!right) {
            s.report({ position, done }, done);
            return { note: 'Access denied. No coins this time.' };
        }
        const vault = VAULTS[Math.floor(Math.random() * VAULTS.length)];
        let roll = Math.random() * 100;
        const inside = INSIDE.find(x => (roll -= x.chance) < 0) || INSIDE[0];
        let coins = between(inside.min, inside.max), text = inside.text, kind = inside.kind;
        if (coins > 0) coins = Math.round(coins * vault.times);
        if (coins < 0 && guarded) { coins = 0; text = 'It was a trap, but your shield stopped it.'; kind = 'small'; }
        const score = Math.max(0, s.me.score + coins);
        s.won = { vault, text, kind, coins: score - s.me.score };
        s.report({ position, score, done }, done);
        return { auto: 700 };
    };

    const opened = () => {
        const { vault, text, kind, coins } = s.won, last = s.me.position >= s.count;
        const sign = coins < 0 ? '−' : '+';
        s.root.innerHTML = `
            <div class="lg-vault ${kind}">
                <span class="lg-vault-door" style="background:${vault.color}"><i class="fas ${vault.icon}"></i></span>
                <p>${vault.name}</p>
                <h2>${text}</h2>
                <b class="lg-vault-coins">${sign}${Math.abs(coins).toLocaleString()} coins</b>
                <div class="lg-btns">
                    ${last ? '' : s.shield ? `<span class="lg-on"><i class="fas fa-shield-halved"></i> Shield: ${s.shield} more ${s.shield === 1 ? 'question' : 'questions'}</span>`
                        : `<button class="btn btn-secondary" data-buy ${s.me.score < SHIELD_COST ? 'disabled' : ''}><i class="fas fa-shield-halved"></i> Buy a shield (${SHIELD_COST} coins)</button>`}
                    <button class="btn btn-primary" data-next>${last ? 'Finish' : 'Next question'}</button>
                </div>
            </div>`;
        try { SoundFX.play(kind === 'trap' ? 'damage' : 'powerup'); } catch (e) { /* optional */ }
        s.root.querySelector('[data-next]').focus();
    };

    const buyShield = () => {
        if (s.shield || s.me.score < SHIELD_COST) return;
        s.shield = SHIELD_TURNS;
        s.report({ score: s.me.score - SHIELD_COST });
        Toast.show(`Shield up: no traps for ${SHIELD_TURNS} questions.`, 'success');
        next();
    };

    const finished = () => {
        s.root.innerHTML = `
            <div class="lg-done">
                <i class="fas fa-vault"></i>
                <h2>You finished with ${s.me.score.toLocaleString()} coins</h2>
                <p>The results come when everyone has finished.</p>
            </div>`;
    };

    return { start, stop };
})();
