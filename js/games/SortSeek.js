/**
 * SortSeek.js - be the algorithm (specification 1.2: standard algorithms).
 *
 *   bubble  one pass of a bubble sort: swap or keep each pair
 *   merge   the merge step of a merge sort: which item goes next?
 *   search  a binary search: tap the item it checks next
 *
 * The rules follow the notes: ascending order; each bubble sort pass stops
 * before the part of the list that is already sorted; binary search checks
 * mid = (low + high) DIV 2 with indexes starting at 0.
 */
const SortSeek = (() => {
    'use strict';

    const MODES = [
        { id: 'mixed', label: 'Mixed', note: 'Sorting and searching' },
        { id: 'bubble', label: 'Bubble sort', note: 'Swap or keep each pair' },
        { id: 'merge', label: 'Merge sort', note: 'Merge two sorted lists' },
        { id: 'search', label: 'Binary search', note: 'Pick the middle item' }
    ];
    const NOTES = { mixed: 'Bubble Sort', bubble: 'Bubble Sort', merge: 'Merge Sort', search: 'Binary Search' };

    const distinct = (n, lo, hi, g) => {
        const s = new Set();
        while (s.size < n) s.add(g.randInt(lo, hi));
        return [...s];
    };
    const sorted = (a) => a.slice().sort((x, y) => x - y);
    const list = (a) => `[${a.join(', ')}]`;
    const sfx = (t) => { try { if (typeof SoundFX !== 'undefined') SoundFX.play(t); } catch (e) { /* optional */ } };
    const quicker = (g) => Math.max(0.7, 1 - 0.04 * (g.level - 1));
    const tile = (v, cls = '', extra = '') => `<span class="sk-tile ${cls}" style="--h:${Math.round(18 + v * 0.82)}%" ${extra}><i class="sk-bar" aria-hidden="true"></i><b>${v}</b></span>`;

    // ---------- bubble sort ----------
    const bubblePass = (arr, len) => {
        const a = arr.slice();
        const decisions = [];
        for (let j = 0; j < len - 1; j++) {
            const swap = a[j] > a[j + 1];
            decisions.push(swap);
            if (swap) [a[j], a[j + 1]] = [a[j + 1], a[j]];
        }
        return { arr: a, decisions, swaps: decisions.filter(Boolean).length };
    };
    const bubbleRound = (g) => {
        const n = g.level <= 1 ? 5 : g.level === 2 ? 6 : 7;
        let r = null;
        for (let t = 0; t < 80 && !r; t++) {
            const start = distinct(n, 1, 99, g);
            const pass = g.randInt(1, Math.min(3, n - 2));
            let arr = start.slice();
            for (let p = 1; p < pass; p++) arr = bubblePass(arr, n - p + 1).arr;
            const res = bubblePass(arr, n - pass + 1);
            if (res.swaps >= 1 && res.swaps < res.decisions.length) {
                r = { kind: 'bubble', n, pass, len: n - pass + 1, arr: arr.slice(), before: arr.slice(), after: res.arr, decisions: res.decisions, j: 0, moved: null, log: '' };
            }
        }
        g.data.r = r;
        g.q = {
            question: `Bubble sort, pass ${r.pass}: ${list(r.before)}`,
            correctText: `After pass ${r.pass}: ${list(r.after)}`,
            explanation: `Compare each pair from the left and swap it only when the left item is bigger. After pass ${r.pass}, the biggest item still unsorted has reached its final place.`,
            topic: 'problem-solving',
            generated: true
        };
        g.prompt(`<div class="sk-ask">Bubble sort into ascending order: <b>swap</b> or <b>keep</b>?</div>`);
        drawBubble(g);
        g.startTimer((10 + r.decisions.length * 4.5) * quicker(g));
    };
    const drawBubble = (g, wrongPair = false) => {
        const r = g.data.r;
        const done = r.j >= r.decisions.length;
        g.stage.innerHTML = `
            <div class="sk-board">
                <div class="sk-meta">Pass <b>${r.pass}</b>${done ? ' · finished' : ` · comparing positions <b>${r.j}</b> and <b>${r.j + 1}</b>`}</div>
                <div class="sk-list" data-list>
                    ${r.arr.map((v, i) => {
                        const cls = [
                            i >= r.len || (done && i === r.len - 1) ? 'sorted' : '',
                            !done && (i === r.j || i === r.j + 1) ? (wrongPair ? 'pair miss' : 'pair') : '',
                            r.moved && r.moved[0] === i ? 'from-right' : '',
                            r.moved && r.moved[1] === i ? 'from-left' : ''
                        ].join(' ');
                        return tile(v, cls, `data-i="${i}"`);
                    }).join('')}
                </div>
                <div class="sk-actions" role="group" aria-label="Your move">
                    <button type="button" class="pz-btn sk-act" data-do="swap" ${done ? 'disabled' : ''}>⇄ Swap <kbd>S</kbd></button>
                    <button type="button" class="pz-btn sk-act" data-do="keep" ${done ? 'disabled' : ''}>✓ Keep <kbd>K</kbd></button>
                </div>
                <p class="sk-log" aria-live="polite">${r.log || (r.pass > 1 ? 'The grey items on the right are already sorted, so this pass stops before them.' : 'Pass 1 compares every pair, starting from the left.')}</p>
            </div>`;
        r.moved = null;
        g.stage.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => bubbleDo(g, b.dataset.do === 'swap')));
    };
    const bubbleDo = (g, swap) => {
        const r = g.data.r;
        if (!r || r.kind !== 'bubble' || g.locked || r.j >= r.decisions.length) return;
        const j = r.j;
        const a = r.arr[j];
        const b = r.arr[j + 1];
        const should = r.decisions[j];
        const sign = a > b ? '>' : '<';
        if (swap !== should) {
            drawBubble(g, true);
            g.lose({
                el: g.stage.querySelector('.sk-tile.pair'),
                chosen: `${swap ? 'Swap' : 'Keep'} ${a} and ${b}`,
                note: `${a} ${sign} ${b}, so bubble sort ${should ? 'swaps them' : 'leaves them where they are'}.`,
                explain: 'Sorting into ascending order, bubble sort swaps a pair only when the left item is bigger than the right one.'
            });
            return;
        }
        if (swap) {
            [r.arr[j], r.arr[j + 1]] = [r.arr[j + 1], r.arr[j]];
            r.moved = [j, j + 1];
        }
        r.j++;
        r.log = `${a} ${sign} ${b}: ${swap ? 'swapped' : 'kept'}.`;
        sfx(swap ? 'whoosh' : 'click');
        drawBubble(g);
        if (r.j >= r.decisions.length) {
            g.win({
                points: 25 * r.decisions.length + 20,
                el: g.stage.querySelector('.sk-tile.sorted'),
                note: `Pass ${r.pass} done: ${r.arr[r.len - 1]} is now in its final place.`
            });
        }
    };

    // ---------- merge ----------
    const mergeRound = (g) => {
        const [a, b] = g.level <= 1 ? [3, 3] : g.level === 2 ? [4, 3] : [4, 4];
        let left = [];
        let right = [];
        for (let t = 0; t < 60; t++) {
            const vals = distinct(a + b, 1, 99, g);
            left = sorted(vals.slice(0, a));
            right = sorted(vals.slice(a));
            // the lists must take turns at least twice, or there is nothing to decide
            const order = sorted(vals).map(v => (left.includes(v) ? 'L' : 'R'));
            if (order.filter((c, i) => i > 0 && c !== order[i - 1]).length >= 3) break;
        }
        const r = { kind: 'merge', left, right, out: [], li: 0, ri: 0, log: '', last: null };
        g.data.r = r;
        g.q = {
            question: `Merge ${list(left)} and ${list(right)}`,
            correctText: list(sorted(left.concat(right))),
            explanation: 'Compare the first item left in each list and move the smaller one across. When one list is empty, copy the rest of the other list over in order.',
            topic: 'problem-solving',
            generated: true
        };
        g.prompt('<div class="sk-ask">Merge the two sorted lists: which item goes next?</div>');
        drawMerge(g);
        g.startTimer((8 + (a + b) * 3) * quicker(g));
    };
    const drawMerge = (g) => {
        const r = g.data.r;
        const total = r.left.length + r.right.length;
        const lane = (name, side, arr, at) => `
            <div class="sk-lane">
                <span class="sk-lane-label">${name}</span>
                <div class="sk-row">
                    ${arr.map((v, i) => (i < at ? tile(v, 'gone') : i === at
                        ? `<button type="button" class="sk-tile front" style="--h:${Math.round(18 + v * 0.82)}%" data-take="${side}" aria-label="Move ${v} from ${name} next"><i class="sk-bar" aria-hidden="true"></i><b>${v}</b><kbd>${side === 'L' ? '1' : '2'}</kbd></button>`
                        : tile(v))).join('')}
                </div>
            </div>`;
        g.stage.innerHTML = `
            <div class="sk-board">
                <div class="sk-merge">
                    ${lane('List 1', 'L', r.left, r.li)}
                    ${lane('List 2', 'R', r.right, r.ri)}
                </div>
                <div class="sk-lane sk-out">
                    <span class="sk-lane-label">Merged</span>
                    <div class="sk-row">
                        ${r.out.map((v, i) => tile(v, i === r.out.length - 1 && r.last ? 'new' : '')).join('')}
                        ${Array.from({ length: total - r.out.length }, () => '<span class="sk-slot" aria-hidden="true"></span>').join('')}
                    </div>
                </div>
                <p class="sk-log" aria-live="polite">${r.log || 'Compare the front item of each list. Tap the one that goes next.'}</p>
            </div>`;
        r.last = null;
        g.stage.querySelectorAll('[data-take]').forEach(b => b.addEventListener('click', () => mergeTake(g, b.dataset.take)));
    };
    const mergeTake = (g, side) => {
        const r = g.data.r;
        if (!r || r.kind !== 'merge' || g.locked) return;
        const lv = r.left[r.li];
        const rv = r.right[r.ri];
        if (lv === undefined || rv === undefined) return;
        const should = lv < rv ? 'L' : 'R';
        const small = Math.min(lv, rv);
        const big = Math.max(lv, rv);
        if (side !== should) {
            const btn = g.stage.querySelector(`[data-take="${side}"]`);
            if (btn) btn.classList.add('miss');
            const right = g.stage.querySelector(`[data-take="${should}"]`);
            if (right) right.classList.add('hint');
            g.lose({
                el: btn,
                chosen: `${side === 'L' ? lv : rv} next`,
                note: `${small} is smaller than ${big}, so ${small} goes next.`,
                explain: 'A merge always compares the first item left in each list and moves the smaller one into the merged list.'
            });
            return;
        }
        r.out.push(small);
        if (side === 'L') r.li++; else r.ri++;
        r.last = true;
        r.log = `${small} < ${big}: ${small} goes next.`;
        sfx('pop');
        if (r.li >= r.left.length || r.ri >= r.right.length) {
            const rest = r.li >= r.left.length ? r.right.slice(r.ri) : r.left.slice(r.li);
            r.out.push(...rest);
            r.li = r.left.length;
            r.ri = r.right.length;
            r.log = rest.length ? `One list is empty, so the rest (${rest.join(', ')}) is copied across in order.` : 'Both lists are empty.';
            drawMerge(g);
            g.win({ points: 20 * (r.left.length + r.right.length) + 20, el: g.stage.querySelector('.sk-out'), note: `Merged: ${list(r.out)}` });
            return;
        }
        drawMerge(g);
    };

    // ---------- binary search ----------
    const searchRound = (g) => {
        const n = g.level <= 1 ? 7 : g.level === 2 ? g.pick([9, 10, 11]) : g.pick([12, 13, 14, 15]);
        const items = sorted(distinct(n, 2, 99, g));
        const path = (t) => {
            let lo = 0;
            let hi = n - 1;
            const seen = [];
            while (lo <= hi) {
                const m = (lo + hi) >> 1;
                seen.push(m);
                if (items[m] === t) return seen;
                if (t > items[m]) lo = m + 1; else hi = m - 1;
            }
            return seen;
        };
        const deeper = items.filter(v => path(v).length >= 2);
        const target = g.pick(deeper.length ? deeper : items);
        const r = { kind: 'search', items, low: 0, high: n - 1, target, checks: 0, gone: new Set(), log: '', path: path(target) };
        g.data.r = r;
        g.q = {
            question: `Binary search for ${target} in ${list(items)}`,
            correctText: `It checks index ${r.path.join(', then ')}`,
            explanation: 'Each check looks at mid = (low + high) DIV 2. If the target is bigger, low becomes mid + 1; if smaller, high becomes mid - 1.',
            topic: 'problem-solving',
            generated: true
        };
        g.prompt(`<div class="sk-ask">Find <b class="sk-target">${target}</b>: tap the item binary search checks next.</div>`);
        drawSearch(g);
        g.startTimer((12 + n * 1.3) * quicker(g));
    };
    const drawSearch = (g, missAt = -1, rightAt = -1) => {
        const r = g.data.r;
        g.stage.innerHTML = `
            <div class="sk-board">
                <div class="sk-search" data-list>
                    ${r.items.map((v, i) => {
                        const out = i < r.low || i > r.high;
                        const cls = [out ? 'gone' : '', i === r.low && !out ? 'is-low' : '', i === r.high && !out ? 'is-high' : '',
                            i === missAt ? 'miss' : '', i === rightAt ? 'hint' : ''].join(' ');
                        return `<button type="button" class="sk-cell ${cls}" data-idx="${i}" ${out ? 'disabled' : ''} aria-label="Index ${i}: ${v}"><b>${v}</b><small>${i}</small></button>`;
                    }).join('')}
                </div>
                <p class="sk-formula">low = <b>${r.low}</b> · high = <b>${r.high}</b> · mid = (low + high) DIV 2</p>
                <p class="sk-log" aria-live="polite">${r.log || 'The small numbers are the indexes. They start at 0.'}</p>
            </div>`;
        g.stage.querySelectorAll('[data-idx]').forEach(b => b.addEventListener('click', () => searchTap(g, Number(b.dataset.idx))));
    };
    const searchTap = (g, i) => {
        const r = g.data.r;
        if (!r || r.kind !== 'search' || g.locked || i < r.low || i > r.high) return;
        const mid = (r.low + r.high) >> 1;
        if (i !== mid) {
            drawSearch(g, i, mid);
            g.lose({
                el: g.stage.querySelector(`[data-idx="${i}"]`),
                chosen: `Index ${i}`,
                note: `Binary search checks index ${mid} here, not ${i}.`,
                explain: `low = ${r.low} and high = ${r.high}, so mid = (${r.low} + ${r.high}) DIV 2 = ${mid}. It always checks the middle of the part that is left.`
            });
            return;
        }
        r.checks++;
        const v = r.items[mid];
        if (v === r.target) {
            r.log = `Index ${mid} holds ${v}: found it!`;
            drawSearch(g);
            const cell = g.stage.querySelector(`[data-idx="${mid}"]`);
            if (cell) cell.classList.add('found');
            g.win({ points: 40 + 30 * r.checks, el: cell, note: `Found ${v} at index ${mid} in ${r.checks} check${r.checks > 1 ? 's' : ''}.` });
            return;
        }
        if (r.target > v) {
            r.log = `${r.target} > ${v}, so everything up to index ${mid} is out: low = ${mid} + 1 = ${mid + 1}.`;
            r.low = mid + 1;
        } else {
            r.log = `${r.target} < ${v}, so everything from index ${mid} on is out: high = ${mid} - 1 = ${mid - 1}.`;
            r.high = mid - 1;
        }
        sfx('pop');
        drawSearch(g);
        const next = g.stage.querySelector('.sk-cell:not([disabled])');
        if (next) { try { next.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    };

    const kindsFor = (mode) => (mode === 'bubble' || mode === 'merge' || mode === 'search' ? [mode] : ['bubble', 'merge', 'search']);

    const game = PuzzleKit.create({
        id: 'sort-seek-modal',
        key: 'sort-seek',
        title: 'Sort & Seek',
        icon: '📊',
        color: '#34d399',
        tagline: 'Be the algorithm: sort with bubble sort, merge like merge sort and hunt with binary search.',
        howTo: [
            '<b>Bubble sort:</b> look at the highlighted pair. Swap it if the left item is bigger, keep it if not.',
            '<b>Merge:</b> two sorted lists become one. Tap whichever front item is smaller.',
            '<b>Binary search:</b> tap the item it checks next: the middle one, mid = (low + high) DIV 2.'
        ],
        keys: 'S swap, K keep · 1 / 2 pick a list · ← → and Enter to search',
        touch: 'Tap the buttons, items and lists',
        modes: MODES,
        learn: (g) => ({ topic: 'problem-solving', section: NOTES[g.mode || 'mixed'], label: NOTES[g.mode || 'mixed'].toLowerCase() }),
        levelName: (level) => (level <= 3 ? `⬆️ Level ${level}: longer lists` : `⬆️ Level ${level}: faster!`),
        round: (g) => {
            const kinds = kindsFor(g.mode || 'mixed');
            const pool = kinds.length > 1 ? kinds.filter(k => k !== g.data.lastKind) : kinds;
            const kind = g.pick(pool);
            g.data.lastKind = kind;
            if (kind === 'bubble') bubbleRound(g);
            else if (kind === 'merge') mergeRound(g);
            else searchRound(g);
        },
        onKey: (g, e) => {
            const r = g.data.r;
            if (!r) return;
            const k = e.key.toLowerCase();
            if (r.kind === 'bubble') {
                if (k === 's') { e.preventDefault(); bubbleDo(g, true); }
                else if (k === 'k') { e.preventDefault(); bubbleDo(g, false); }
            } else if (r.kind === 'merge') {
                if (k === '1' || k === 'arrowleft') { e.preventDefault(); mergeTake(g, 'L'); }
                else if (k === '2' || k === 'arrowright') { e.preventDefault(); mergeTake(g, 'R'); }
            } else if (k === 'arrowleft' || k === 'arrowright') {
                e.preventDefault();
                const cells = [...g.stage.querySelectorAll('.sk-cell:not([disabled])')];
                if (!cells.length) return;
                const at = cells.indexOf(document.activeElement);
                const next = at < 0 ? (k === 'arrowright' ? 0 : cells.length - 1) : Math.max(0, Math.min(cells.length - 1, at + (k === 'arrowright' ? 1 : -1)));
                try { cells[next].focus({ preventScroll: true }); } catch (err) { /* ignore */ }
            }
        },
        timeout: (g) => {
            const r = g.data.r;
            if (r && r.kind === 'search') {
                const mid = (r.low + r.high) >> 1;
                drawSearch(g, -1, mid);
                g.lose({ chosen: 'No answer in time', note: '⏰ Time\'s up!', explain: `The next check was index ${mid}: mid = (${r.low} + ${r.high}) DIV 2 = ${mid}.` });
            } else if (r && r.kind === 'merge') {
                g.lose({ chosen: 'No answer in time', note: '⏰ Time\'s up!', explain: `The merged list is ${list(sorted(r.left.concat(r.right)))}. Always move the smaller of the two front items.` });
            } else if (r) {
                g.lose({ chosen: 'No answer in time', note: '⏰ Time\'s up!', explain: `After pass ${r.pass} the list is ${list(r.after)}. Swap a pair only when the left item is bigger.` });
            }
        }
    });

    return { open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state, _t: { bubblePass } };
})();
