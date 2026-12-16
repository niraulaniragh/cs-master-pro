/**
 * BitFlip.js - flip the switches to make the number.
 *
 * Binary and denary, hexadecimal, two's complement, binary shifts and binary
 * addition (specification 3.1). Every round is made fresh, so it never runs
 * out, and a missed round shows the working step by step.
 */
const BitFlip = (() => {
    'use strict';

    const MODES = [
        { id: 'classic', label: 'Classic', note: 'A new skill every level' },
        { id: 'denary', label: 'Binary and denary', note: 'Convert both ways' },
        { id: 'hex', label: 'Hexadecimal', note: 'Hex to binary and back' },
        { id: 'signed', label: 'Two\'s complement', note: 'Negative numbers in 8 bits' },
        { id: 'shifts', label: 'Shifts and addition', note: 'Move and add bits' }
    ];
    const NOTES = {
        classic: ['Binary Numbers', 'binary numbers'], denary: ['Binary Numbers', 'binary numbers'],
        hex: ['Hexadecimal', 'hexadecimal'], signed: ['Signed Numbers', 'signed numbers'],
        shifts: ['Binary Shifts', 'binary shifts']
    };
    // Seconds for each kind of round, and points for solving it
    const TIME = { make4: 22, make8: 28, hex4: 18, hex: 28, read: 18, readhex: 18, readneg: 22, negsmall: 32, neg: 36, shift1: 26, shift: 30, ashift: 32, add: 40 };
    const POINTS = { make4: 60, make8: 100, hex4: 60, hex: 110, read: 80, readhex: 90, readneg: 110, negsmall: 110, neg: 140, shift1: 100, shift: 120, ashift: 140, add: 140 };
    const HEX = '0123456789ABCDEF';
    const MINUS = '−';

    // ---------- number helpers ----------
    const toBits = (v, n) => Array.from({ length: n }, (_, i) => (v >> (n - 1 - i)) & 1);
    const unsigned = (bits) => bits.reduce((a, b) => a * 2 + b, 0);
    const signed = (bits) => unsigned(bits) - (bits[0] ? 2 ** bits.length : 0);
    const twos = (v) => toBits(v < 0 ? 256 + v : v, 8);
    const spaced = (bits) => (bits.length === 8 ? `${bits.slice(0, 4).join('')} ${bits.slice(4).join('')}` : bits.join(''));
    const num = (n) => (n < 0 ? `${MINUS}${-n}` : String(n));
    const placeValues = (n, neg) => Array.from({ length: n }, (_, i) => (neg && i === 0 ? -1 : 1) * 2 ** (n - 1 - i));
    const sumText = (bits, pv) => {
        const parts = bits.map((b, i) => (b ? pv[i] : null)).filter(x => x !== null);
        if (!parts.length) return '0';
        return parts.map((p, i) => (i === 0 ? num(p) : p < 0 ? ` ${MINUS} ${-p}` : ` + ${p}`)).join('');
    };
    const hexOf = (v) => HEX[(v >> 4) & 15] + HEX[v & 15];

    // ---------- which rounds, level by level ----------
    const kindsFor = (mode, level) => {
        const lv = (list) => list[Math.min(level, list.length) - 1];
        switch (mode) {
            case 'denary': return lv([['make4'], ['make8', 'read'], ['make8', 'read']]);
            case 'hex': return lv([['hex4'], ['hex', 'readhex']]);
            case 'signed': return lv([['negsmall'], ['neg', 'readneg']]);
            case 'shifts': return lv([['shift1'], ['add'], ['shift', 'add', 'ashift']]);
            default: return lv([['make4'], ['make8', 'read'], ['hex', 'readhex'], ['shift1', 'shift'], ['neg', 'readneg'], ['add'],
                ['make8', 'read', 'hex', 'readhex', 'shift', 'neg', 'readneg', 'add', 'ashift']]);
        }
    };
    const LEVEL_NAMES = {
        classic: ['', '8 bits', 'Hexadecimal', 'Binary shifts', 'Two\'s complement', 'Binary addition', 'Everything mixed'],
        denary: ['', '8 bits, both ways'], hex: ['', 'Two hex digits'], signed: ['', 'The full range'],
        shifts: ['', 'Binary addition', 'Shifts of every kind']
    };

    // ---------- making a round ----------
    const makeRound = (kind, g) => {
        const r = { kind, n: 8, neg: false, start: null, target: null, rows: [], read: false };
        const R = g.randInt;
        switch (kind) {
            case 'make4': {
                const v = R(3, 15);
                Object.assign(r, { n: 4, target: toBits(v, 4), value: v, ask: `Make <b class="bf-big">${v}</b>`, askText: `Make ${v} in 4-bit binary`,
                    why: `${v} = ${sumText(toBits(v, 4), placeValues(4))}, so the bits are ${toBits(v, 4).join('')}.` });
                break;
            }
            case 'make8': {
                const v = R(17, 255);
                const b = toBits(v, 8);
                Object.assign(r, { target: b, value: v, ask: `Make <b class="bf-big">${v}</b>`, askText: `Make ${v} in 8-bit binary`,
                    why: `${v} = ${sumText(b, placeValues(8))}, so the bits are ${spaced(b)}.` });
                break;
            }
            case 'hex4': {
                const v = R(3, 15);
                const b = toBits(v, 4);
                Object.assign(r, { n: 4, target: b, value: v, ask: `Make hex <b class="bf-big">${HEX[v]}</b>`, askText: `Make hex ${HEX[v]} in binary`,
                    why: `Hex ${HEX[v]} = ${v} = ${sumText(b, placeValues(4))}, so the bits are ${b.join('')}.` });
                break;
            }
            case 'hex': {
                const v = R(17, 255);
                const b = toBits(v, 8);
                const h = hexOf(v);
                const digit = (d) => `${d}${HEX.indexOf(d) > 9 ? ` (${HEX.indexOf(d)})` : ''} = ${toBits(HEX.indexOf(d), 4).join('')}`;
                Object.assign(r, { target: b, value: v, ask: `Make hex <b class="bf-big">${h}</b>`, askText: `Make hex ${h} in binary`,
                    why: `Each hex digit is one nibble (4 bits): ${digit(h[0])} and ${digit(h[1])}, so ${h} = ${spaced(b)}.` });
                break;
            }
            case 'negsmall':
            case 'neg': {
                const v = kind === 'negsmall' ? -R(2, 16) : -R(17, 128);
                const b = twos(v);
                const pos = toBits(-v, 8);
                const flipped = pos.map(x => 1 - x);
                Object.assign(r, { target: b, value: v, neg: true, ask: `Make <b class="bf-big">${num(v)}</b> <small>in two's complement</small>`, askText: `Make ${num(v)} in 8-bit two's complement`,
                    why: v === -128
                        ? `${MINUS}128 is the sign bit on its own: ${spaced(b)}.`
                        : `+${-v} = ${spaced(pos)}. Flip every bit: ${spaced(flipped)}. Add 1: ${spaced(b)}. Check: ${sumText(b, placeValues(8, true))} = ${num(v)}.` });
                break;
            }
            case 'read': {
                const v = R(17, 255);
                const b = toBits(v, 8);
                const wrong = [v ^ (1 << R(0, 3)), v ^ (1 << R(4, 7)), unsigned(b.slice().reverse()), v + 1, v - 1, v ^ 0x11]
                    .filter(x => x >= 0 && x <= 255);
                const c = g.choices(v, wrong, () => g.randInt(16, 255));
                Object.assign(r, { read: true, shown: b, value: v, options: c.options, answer: c.answer,
                    ask: 'What is this in denary?', askText: `Convert ${spaced(b)} to denary`, right: String(v),
                    why: `Add the place values that have a 1: ${sumText(b, placeValues(8))} = ${v}.` });
                break;
            }
            case 'readhex': {
                const v = R(17, 255);
                const b = toBits(v, 8);
                const h = hexOf(v);
                const nb = (x) => ((x % 16) + 16) % 16;
                const wrong = [h[1] + h[0], HEX[nb((v >> 4) + 1)] + h[1], h[0] + HEX[nb(v + 1)], h[0] + HEX[nb(v - 1)], String(v)]
                    .filter(x => x !== h);
                const c = g.choices(h, wrong, () => hexOf(g.randInt(16, 255)));
                Object.assign(r, { read: true, shown: b, value: v, options: c.options, answer: c.answer,
                    ask: 'What is this in hexadecimal?', askText: `Convert ${spaced(b)} to hexadecimal`, right: h,
                    why: `Split it into nibbles: ${b.slice(0, 4).join('')} = ${(v >> 4) & 15} = ${h[0]} and ${b.slice(4).join('')} = ${v & 15} = ${h[1]}, so it is ${h}.` });
                break;
            }
            case 'readneg': {
                const v = -R(2, 127);
                const b = twos(v);
                const sm = -(unsigned(b) & 127);
                const wrong = [unsigned(b), sm, v + 1, v - 1, -v].filter(x => x !== v);
                const c = g.choices(num(v), wrong.map(num), () => num(-g.randInt(1, 128)));
                Object.assign(r, { read: true, neg: true, shown: b, value: v, options: c.options, answer: c.answer,
                    ask: 'What is this two\'s complement number in denary?', askText: `Convert the two's complement number ${spaced(b)} to denary`, right: num(v),
                    why: `The left bit is worth ${MINUS}128: ${sumText(b, placeValues(8, true))} = ${num(v)}.` });
                break;
            }
            case 'shift1':
            case 'shift':
            case 'ashift': {
                let dir, places, src, res, why, label;
                if (kind === 'ashift') {
                    const v = -R(4, 120);
                    places = R(1, 2);
                    src = twos(v);
                    res = src.slice();
                    for (let i = 0; i < places; i++) res = [res[0], ...res.slice(0, 7)];
                    dir = 'right';
                    label = `Arithmetic shift right ${places}`;
                    why = `An arithmetic right shift copies the sign bit into the gaps, so the number stays negative: ${spaced(src)} (${num(v)}) → ${spaced(res)} (${num(signed(res))}). Each place halves it, rounding down.`;
                } else {
                    places = kind === 'shift1' ? 1 : R(1, 3);
                    dir = Math.random() < 0.5 ? 'left' : 'right';
                    // never a result of 0: the switches start at 0, so that round would solve itself
                    let v = 0;
                    let out = 0;
                    for (let tries = 0; tries < 30 && !out; tries++) {
                        v = dir === 'left' ? (kind === 'shift1' ? R(3, 127) : R(3, Math.random() < 0.7 ? 255 >> places : 255)) : R(2 ** places * 2, 255);
                        out = dir === 'left' ? (v << places) & 255 : v >> places;
                    }
                    src = toBits(v, 8);
                    res = toBits(out, 8);
                    label = `Logical shift ${dir} ${places}`;
                    const lost = dir === 'left' ? (v << places) > 255 : (v % (2 ** places)) !== 0;
                    const times = 2 ** places;
                    why = dir === 'left'
                        ? `Every bit moves ${places} place${places > 1 ? 's' : ''} left and 0s fill the gaps on the right: ${spaced(src)} → ${spaced(res)}. ${lost ? `A 1 fell off the left end, so the answer is wrong (overflow): ${v} × ${times} = ${v * times} needs more than 8 bits.` : `That is ${v} × ${times} = ${out}.`}`
                        : `Every bit moves ${places} place${places > 1 ? 's' : ''} right and 0s fill the gaps on the left: ${spaced(src)} → ${spaced(res)}. That is ${v} ÷ ${times} = ${out}${lost ? ', and the remainder is lost' : ''}.`;
                }
                Object.assign(r, { target: res, neg: kind === 'ashift', rows: [{ label: 'Before', bits: src }],
                    ask: `<b class="bf-big bf-op">${label}</b>`, askText: `${label} on ${spaced(src)}`, why });
                break;
            }
            case 'add': {
                const a = R(12, 150);
                const b = R(9, 255 - a);
                const sum = a + b;
                Object.assign(r, { target: toBits(sum, 8), rows: [{ label: '', bits: toBits(a, 8) }, { label: '+', bits: toBits(b, 8) }],
                    ask: '<b class="bf-big bf-op">Add them up</b>', askText: `Add ${spaced(toBits(a, 8))} + ${spaced(toBits(b, 8))}`,
                    why: `Add each column from the right: 1 + 1 = 10 (write 0, carry 1) and 1 + 1 + 1 = 11 (write 1, carry 1). ${spaced(toBits(a, 8))} (${a}) + ${spaced(toBits(b, 8))} (${b}) = ${spaced(toBits(sum, 8))} (${sum}).` });
                break;
            }
            default: break;
        }
        return r;
    };

    // ---------- drawing ----------
    const bitButtons = (r, bits, live) => {
        const pv = placeValues(r.n, r.neg);
        return bits.map((b, i) => `
            ${r.n === 8 && i === 4 ? '<span class="bf-gap" aria-hidden="true"></span>' : ''}
            <${live ? 'button type="button"' : 'span'} class="bf-bit ${b ? 'on' : ''} ${r.neg && i === 0 ? 'sign' : ''}" data-bit="${i}"
                ${live ? `aria-pressed="${b ? 'true' : 'false'}" aria-label="Bit worth ${num(pv[i])}"` : 'aria-hidden="true"'}>
                <small>${num(pv[i])}</small><b>${b}</b>
            </${live ? 'button' : 'span'}>`).join('');
    };
    const staticRow = (row, r) => `
        <div class="bf-row bf-static">
            <span class="bf-row-label">${row.label}</span>
            <div class="bf-bits">${row.bits.map((b, i) => `${r.n === 8 && i === 4 ? '<span class="bf-gap"></span>' : ''}<span class="bf-cell ${b ? 'on' : ''}">${b}</span>`).join('')}</div>
        </div>`;

    const readout = (r, bits) => {
        const pv = placeValues(r.n, r.neg);
        const value = r.neg ? signed(bits) : unsigned(bits);
        if (r.kind === 'hex' || r.kind === 'hex4') {
            const nibs = r.n === 8 ? [bits.slice(0, 4), bits.slice(4)] : [bits];
            return nibs.map(nb => `<span class="bf-nib">${nb.join('')} → <b>${HEX[unsigned(nb)]}</b></span>`).join('') + ` <span class="bf-eq">= <b>${nibs.map(nb => HEX[unsigned(nb)]).join('')}</b></span>`;
        }
        return `<span class="bf-sum">${sumText(bits, pv)}</span> <span class="bf-eq">= <b>${num(value)}</b></span>`;
    };

    const draw = (g) => {
        const r = g.data.r;
        const bits = g.data.bits;
        if (r.read) {
            g.stage.innerHTML = `
                <div class="bf-board">
                    <div class="bf-bits bf-show" role="img" aria-label="${spaced(r.shown)}">${bitButtons(r, r.shown, false)}</div>
                    <div class="pz-options bf-options">
                        ${r.options.map((o, i) => `<button type="button" class="pz-opt" data-opt="${i}"><kbd>${'ABCD'[i]}</kbd><span>${g.esc(o)}</span></button>`).join('')}
                    </div>
                </div>`;
            return;
        }
        g.stage.innerHTML = `
            <div class="bf-board">
                ${r.rows.length ? `<div class="bf-rows">${r.rows.map(row => staticRow(row, r)).join('')}</div>` : ''}
                ${r.kind === 'add' || r.rows.length ? '<div class="bf-arrow" aria-hidden="true">' + (r.kind === 'add' ? '=' : '↓') + '</div>' : ''}
                <div class="bf-bits bf-live" role="group" aria-label="Bits: tap to switch on or off">${bitButtons(r, bits, true)}</div>
                <div class="bf-readout" data-readout>${readout(r, bits)}</div>
                <button type="button" class="bf-help" data-showme>🙋 Show me</button>
            </div>`;
    };

    const update = (g, i) => {
        const r = g.data.r;
        const bits = g.data.bits;
        const btn = g.stage.querySelector(`.bf-live [data-bit="${i}"]`);
        if (btn) {
            btn.classList.toggle('on', !!bits[i]);
            btn.setAttribute('aria-pressed', bits[i] ? 'true' : 'false');
            btn.querySelector('b').textContent = String(bits[i]);
        }
        const ro = g.stage.querySelector('[data-readout]');
        if (ro) ro.innerHTML = readout(r, bits);
    };

    const question = (r) => ({
        question: r.askText,
        correctText: r.read ? r.right : (r.n === 8 ? spaced(r.target) : r.target.join('')),
        explanation: r.why.replace(/<[^>]+>/g, ''),
        topic: 'data',
        generated: true
    });

    const flip = (g, i) => {
        const r = g.data.r;
        if (!r || r.read || g.locked || i < 0 || i >= r.n) return;
        g.data.bits[i] = 1 - g.data.bits[i];
        update(g, i);
        try { if (typeof SoundFX !== 'undefined') SoundFX.play('click'); } catch (e) { /* optional */ }
        if (g.data.bits.join('') === r.target.join('')) {
            const board = g.stage.querySelector('.bf-live');
            if (board) board.classList.add('solved');
            const label = r.kind === 'hex' || r.kind === 'hex4' ? `${r.ask.replace(/<[^>]+>/g, '').replace('Make hex ', '')} = ${r.n === 8 ? spaced(r.target) : r.target.join('')}`
                : r.value !== undefined ? `${num(r.value)} = ${r.n === 8 ? spaced(r.target) : r.target.join('')}` : `${spaced(r.target)}`;
            g.win({ points: POINTS[r.kind], el: board, note: `Yes! ${label}` });
        }
    };

    const reveal = (g) => {
        const r = g.data.r;
        g.data.bits = r.target.slice();
        r.target.forEach((_, i) => update(g, i));
        const board = g.stage.querySelector('.bf-live');
        if (board) board.classList.add('revealed');
        const help = g.stage.querySelector('[data-showme]');
        if (help) help.remove();
    };

    const choose = (g, i) => {
        const r = g.data.r;
        if (!r || !r.read || g.locked || i < 0 || i >= r.options.length) return;
        const btns = g.stage.querySelectorAll('[data-opt]');
        btns.forEach((b, k) => {
            b.disabled = true;
            if (k === r.answer) b.classList.add('correct');
            else if (k === i) b.classList.add('wrong');
        });
        if (i === r.answer) {
            g.win({ points: POINTS[r.kind], el: btns[i], note: `Yes! ${spaced(r.shown)} = ${g.esc(r.right)}` });
        } else {
            g.lose({ el: btns[i], chosen: r.options[i], note: `It's ${g.esc(r.right)}.`, explain: g.esc(r.why) });
        }
    };

    const game = PuzzleKit.create({
        id: 'bit-flip-modal',
        key: 'bit-flip',
        title: 'Bit Flip',
        icon: '💡',
        color: '#22d3ee',
        tagline: 'Flip the switches to make the number before the timer runs out.',
        howTo: [
            'Each switch is one <b>bit</b>. Its place value is written on top: switch on the ones that add up to the number.',
            'Some rounds turn it around: read the bits and pick the right value.',
            'Solve it fast for a <b>time bonus</b>, and build a streak for a <b>×2, ×3, ×4 combo</b>. Running out of time costs a life.'
        ],
        keys: 'Keys 1-8 flip the bits from the left · A-D answer',
        touch: 'Tap a switch to flip it',
        modes: MODES,
        learn: (g) => ({ topic: 'data', section: NOTES[g.mode || 'classic'][0], label: NOTES[g.mode || 'classic'][1] }),
        levelName: (level, g) => {
            const names = LEVEL_NAMES[g.mode] || LEVEL_NAMES.classic;
            const name = names[level - 1];
            return name ? `⬆️ Level ${level}: ${name}` : `⬆️ Level ${level}: faster!`;
        },
        setup: (g) => { g.data.lastKind = null; },
        round: (g) => {
            const kinds = kindsFor(g.mode || 'classic', g.level);
            const pool = kinds.length > 1 ? kinds.filter(k => k !== g.data.lastKind) : kinds;
            const kind = g.pick(pool);
            g.data.lastKind = kind;
            const r = makeRound(kind, g);
            g.data.r = r;
            g.data.bits = r.read ? null : new Array(r.n).fill(0);
            g.q = question(r);
            g.prompt(`<div class="bf-ask">${r.ask}</div>`);
            draw(g);
            const extra = Math.max(0, g.level - 3) * 1.2;
            g.startTimer(Math.max(TIME[kind] * 0.6, TIME[kind] - extra));
            g.stage.querySelectorAll('.bf-live [data-bit]').forEach(btn => btn.addEventListener('click', () => flip(g, Number(btn.dataset.bit))));
            g.stage.querySelectorAll('[data-opt]').forEach(btn => btn.addEventListener('click', () => choose(g, Number(btn.dataset.opt))));
            const help = g.stage.querySelector('[data-showme]');
            if (help) help.addEventListener('click', () => {
                if (g.locked) return;
                reveal(g);
                g.lose({ note: 'Here is how it works.', explain: g.esc(r.why), chosen: 'Asked to be shown' });
            });
        },
        onKey: (g, e) => {
            const r = g.data.r;
            if (!r) return;
            const k = e.key.toLowerCase();
            if (r.read) {
                const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
                if (i >= 0) { e.preventDefault(); choose(g, i); }
                return;
            }
            const d = '12345678'.indexOf(k);
            if (d >= 0 && d < r.n) { e.preventDefault(); flip(g, d); }
        },
        timeout: (g) => {
            const r = g.data.r;
            if (r.read) {
                g.stage.querySelectorAll('[data-opt]').forEach((b, k) => { b.disabled = true; if (k === r.answer) b.classList.add('correct'); });
                g.lose({ note: `⏰ Time's up! It's ${g.esc(r.right)}.`, explain: g.esc(r.why), chosen: 'No answer in time' });
                return;
            }
            reveal(g);
            g.lose({ note: '⏰ Time\'s up!', explain: g.esc(r.why), chosen: 'Ran out of time' });
        }
    });

    return { open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state, _make: makeRound, _bits: { toBits, signed, twos } };
})();
