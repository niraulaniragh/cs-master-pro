/**
 * CarRace.js - "Car Race", a live class game
 *
 * Every right answer moves the student's car one place; the first to the finish
 * wins. A wrong answer stops the car for three seconds (time to read why), and
 * that question comes back a little later. Three right answers in a row earn a
 * power-up. LiveGame.js runs the game: the window, the players and the results.
 */
const CarRace = (() => {
    'use strict';

    const STOP_SECONDS = 3;
    const MAX_HELD = 3;
    const POWERS = {
        boost: { name: 'Boost', icon: 'fa-rocket', tip: 'Your next right answer moves you 2 places' },
        shield: { name: 'Shield', icon: 'fa-shield-halved', tip: 'Your next wrong answer doesn\'t stop you' },
        half: { name: 'Fifty-fifty', icon: 'fa-lightbulb', tip: 'Crosses out two wrong answers' },
        swap: { name: 'Swap', icon: 'fa-shuffle', tip: 'Changes this question for another one' }
    };
    const esc = (s) => Helpers.escapeHtml(String(s == null ? '' : s));

    let s = null; // the race this student is in

    const start = (root, tools) => {
        s = { root, ...tools, deck: tools.deck(), held: [], boost: false, shield: false, streak: 0, q: null, open: false, hide: [] };
        root.addEventListener('click', (e) => {
            const b = e.target.closest('[data-power]');
            if (b) use(Number(b.dataset.power));
        });
        next();
    };
    const stop = () => { s = null; };

    const next = () => {
        if (!s) return;
        if (s.me.position >= s.count) { finished(); return; }
        s.q = s.deck.next();
        s.hide = [];
        draw();
    };

    const draw = () => {
        s.open = true;
        s.ask(s.root, s.q, { top: top(), hide: s.hide, onAnswer, onNext: next });
    };

    const top = () => `
        <div class="lg-q-top">
            <span><i class="fas fa-flag-checkered"></i> ${s.me.position} of ${s.count}</span>
            ${s.boost ? '<span class="lg-on"><i class="fas fa-rocket"></i> Boost ready</span>' : ''}
            ${s.shield ? '<span class="lg-on"><i class="fas fa-shield-halved"></i> Shield up</span>' : ''}
            <span class="lg-powers">${s.held.map((p, i) => `<button class="lg-power" data-power="${i}" title="${esc(POWERS[p].tip)}"><i class="fas ${POWERS[p].icon}"></i> ${POWERS[p].name}</button>`).join('')}</span>
        </div>`;

    const onAnswer = (right) => {
        s.open = false;
        if (!right) {
            s.streak = 0;
            s.deck.later(s.q);
            if (s.shield) { s.shield = false; return { note: 'Your shield kept you moving.' }; }
            return { wait: STOP_SECONDS, note: `Your car has stopped for ${STOP_SECONDS} seconds.` };
        }
        s.streak++;
        const position = Math.min(s.count, s.me.position + (s.boost ? 2 : 1)), done = position >= s.count;
        let note = s.boost ? 'Boost! Two places forward.' : '';
        s.boost = false;
        if (!done && s.streak % 3 === 0 && s.held.length < MAX_HELD) {
            const names = Object.keys(POWERS), p = names[Math.floor(Math.random() * names.length)];
            s.held.push(p);
            note = `${s.streak} in a row! You earned a power-up: <b>${POWERS[p].name}</b>. ${esc(POWERS[p].tip)}.`;
        }
        s.report({ position, done }, done);
        return { auto: note ? 1300 : 650, note };
    };

    const use = (i) => {
        if (!s || !s.open || !s.held[i]) return;
        const p = s.held[i];
        if ((p === 'boost' && s.boost) || (p === 'shield' && s.shield) || (p === 'half' && s.hide.length)) return;
        s.held.splice(i, 1);
        try { SoundFX.play('powerup'); } catch (e) { /* optional */ }
        if (p === 'boost') s.boost = true;
        if (p === 'shield') s.shield = true;
        if (p === 'half') s.hide = s.q.options.map((_, k) => k).filter(k => k !== s.q.answer).sort(() => Math.random() - 0.5).slice(0, 2);
        if (p === 'swap') { next(); return; }
        draw();
    };

    const finished = () => {
        s.root.innerHTML = `
            <div class="lg-done">
                <i class="fas fa-flag-checkered"></i>
                <h2>You crossed the finish line!</h2>
                <p>Watch the others on the track. The results come when everyone has finished.</p>
            </div>`;
    };

    /**
     * Draw or update the track: one lane per player, and the cars slide to their
     * place. With too many players for the screen (opts.max), it shows the leaders
     * and this student.
     */
    const track = (road, players, count, { me = '', max = 40, order = players } = {}) => {
        let list = players;
        if (list.length > max) {
            const shown = new Set(order.slice(0, max).map(p => p.uid));
            if (me && !shown.has(me)) { shown.delete(order[max - 1].uid); shown.add(me); }
            list = players.filter(p => shown.has(p.uid));
        }
        const lanes = new Map([...road.children].map(l => [l.dataset.uid, l]));
        list.forEach((p) => {
            let lane = lanes.get(p.uid);
            lanes.delete(p.uid);
            if (!lane) {
                lane = document.createElement('div');
                lane.dataset.uid = p.uid;
                lane.className = `lg-lane c${[...p.uid].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) % 8}${p.uid === me ? ' me' : ''}`;
                lane.innerHTML = '<span class="lg-lane-name"></span><span class="lg-road"><i class="fas fa-car-side lg-car"></i></span><span class="lg-lane-pos"></span>';
                road.appendChild(lane);
            }
            const [name, way, pos] = lane.children;
            const label = p.uid === me ? `${p.username} (you)` : p.username, at = `${p.position}/${count}`;
            if (name.textContent !== label) name.textContent = label;
            if (pos.textContent !== at) pos.textContent = at;
            way.style.setProperty('--at', Math.min(1, p.position / count).toFixed(3));
            lane.classList.toggle('home', p.position >= count);
        });
        lanes.forEach(l => l.remove());
        road.classList.toggle('many', list.length > 12);
    };

    return { start, stop, track };
})();
