/**
 * LogicLab.js - logic gate puzzles (specification 4.3: AND, OR, NOT).
 *
 * Four kinds of round, all made fresh so they never run out:
 *   predict  inputs are set: work out the output Q (the signals light up after)
 *   table    complete the output column of a truth table
 *   match    pick the logic statement that matches a diagram
 *   story    pick the logic statement for an everyday problem
 * Circuits grow from one gate with two inputs to three gates with three inputs.
 */
const LogicLab = (() => {
    'use strict';

    const MODES = [
        { id: 'mixed', label: 'Mixed', note: 'Every kind of logic round' },
        { id: 'predict', label: 'Signal tracer', note: 'Work out the output' },
        { id: 'tables', label: 'Truth tables', note: 'Fill in the output column' },
        { id: 'statements', label: 'Logic statements', note: 'Diagrams and problems' }
    ];
    const POINTS = { predict: 80, match: 110, story: 120 };

    // ---------- expressions ----------
    const V = (n) => ({ t: 'v', n });
    const NOT = (x) => ({ t: 'not', x });
    const AND = (l, r) => ({ t: 'and', l, r });
    const OR = (l, r) => ({ t: 'or', l, r });
    const clone = (e) => JSON.parse(JSON.stringify(e));
    const evalE = (e, env) => {
        switch (e.t) {
            case 'v': return env[e.n] ? 1 : 0;
            case 'not': return 1 - evalE(e.x, env);
            case 'and': return evalE(e.l, env) & evalE(e.r, env);
            default: return evalE(e.l, env) | evalE(e.r, env);
        }
    };
    const leavesOf = (e, out = []) => {
        if (e.t === 'v') out.push(e);
        else if (e.t === 'not') leavesOf(e.x, out);
        else { leavesOf(e.l, out); leavesOf(e.r, out); }
        return out;
    };
    const nodesOf = (e, out = []) => {
        out.push(e);
        if (e.t === 'not') nodesOf(e.x, out);
        else if (e.t !== 'v') { nodesOf(e.l, out); nodesOf(e.r, out); }
        return out;
    };
    const names = (e) => [...new Set(leavesOf(e).map(l => l.n))].sort();
    const rowsFor = (ns) => Array.from({ length: 2 ** ns.length }, (_, i) =>
        Object.fromEntries(ns.map((n, k) => [n, (i >> (ns.length - 1 - k)) & 1])));
    const tableOf = (e, ns = names(e)) => rowsFor(ns).map(env => evalE(e, env)).join('');
    const gateCount = (e) => (e.t === 'v' ? 0 : e.t === 'not' ? 1 + gateCount(e.x) : 1 + gateCount(e.l) + gateCount(e.r));
    const simplify = (e) => {
        if (e.t === 'v') return e;
        if (e.t === 'not') {
            const x = simplify(e.x);
            return x.t === 'not' ? x.x : NOT(x);
        }
        return { t: e.t, l: simplify(e.l), r: simplify(e.r) };
    };
    // Statements in the specification's style: brackets around every part that is not a single input
    const show = (e) => {
        if (e.t === 'v') return e.n;
        if (e.t === 'not') return e.x.t === 'v' ? `NOT ${e.x.n}` : `NOT (${show(e.x)})`;
        const side = (x) => (x.t === 'v' ? x.n : `(${show(x)})`);
        return `${side(e.l)} ${e.t.toUpperCase()} ${side(e.r)}`;
    };

    // ---------- new circuits ----------
    const shape = (level, g) => {
        const op = () => (Math.random() < 0.5 ? 'and' : 'or');
        const L = () => V('?');
        const bin = (l, r) => ({ t: op(), l, r });
        if (level <= 1) return g.pick([() => bin(L(), L()), () => bin(L(), L()), () => NOT(L())])();
        if (level === 2) {
            return g.pick([
                () => NOT(bin(L(), L())),
                () => bin(NOT(L()), L()),
                () => bin(L(), NOT(L()))
            ])();
        }
        if (level === 3) return Math.random() < 0.5 ? bin(bin(L(), L()), L()) : bin(L(), bin(L(), L()));
        return g.pick([
            () => bin(bin(L(), L()), NOT(L())),
            () => bin(NOT(L()), bin(L(), L())),
            () => bin(NOT(bin(L(), L())), L()),
            () => bin(L(), NOT(bin(L(), L()))),
            () => bin(bin(NOT(L()), L()), L()),
            () => NOT(bin(bin(L(), L()), L()))
        ])();
    };
    const gen = (level, g, minInputs = 1) => {
        for (let i = 0; i < 40; i++) {
            const e = shape(level, g);
            leavesOf(e).forEach((l, k) => { l.n = 'ABC'[k]; });
            const t = tableOf(e);
            if (/^0+$|^1+$/.test(t)) continue;
            if (names(e).length < minInputs) continue;
            return e;
        }
        return AND(V('A'), V('B'));
    };

    // Wrong statements that look close: a gate swapped, a NOT moved, brackets moved
    const replaceNode = (node, repl) => {
        Object.keys(node).forEach(k => { delete node[k]; });
        Object.assign(node, repl);
    };
    const mutate = (e, g) => {
        const c = clone(e);
        const all = nodesOf(c);
        const bins = all.filter(n => n.t === 'and' || n.t === 'or');
        const nots = all.filter(n => n.t === 'not');
        const r = Math.random();
        if (r < 0.35 && bins.length) {
            const n = g.pick(bins);
            n.t = n.t === 'and' ? 'or' : 'and';
        } else if (r < 0.55 && nots.length) {
            const n = g.pick(nots);
            replaceNode(n, clone(n.x));
        } else if (r < 0.82) {
            const n = g.pick(all);
            replaceNode(n, NOT(clone(n)));
        } else {
            const n = bins.find(b => b.l.t === 'and' || b.l.t === 'or');
            if (n) {
                const X = n.l.l, Y = n.l.r, Z = n.r, op1 = n.l.t, op2 = n.t;
                replaceNode(n, { t: op1, l: X, r: { t: op2, l: Y, r: Z } });
            } else if (bins.length) {
                const b = g.pick(bins);
                b.t = b.t === 'and' ? 'or' : 'and';
            }
        }
        return simplify(c);
    };
    const statementChoices = (e, g) => {
        const right = show(e);
        const ns = names(e);
        const rt = tableOf(e, ns);
        const wrong = [];
        const seen = new Set([right]);
        for (let i = 0; i < 120 && wrong.length < 3; i++) {
            const m = mutate(i % 3 === 2 && wrong.length ? mutate(e, g) : e, g);
            const s = show(m);
            if (seen.has(s) || names(m).join() !== ns.join() || tableOf(m, ns) === rt) continue;
            seen.add(s);
            wrong.push(s);
        }
        const filler = () => {
            const x = gen(Math.min(4, Math.max(2, ns.length + 1)), g);
            leavesOf(x).forEach((l, k) => { l.n = ns[k % ns.length]; });
            // the same meaning written another way would be a second right answer: send the right one (it is skipped)
            return tableOf(x, ns) === rt ? `Q = ${right}` : `Q = ${show(x)}`;
        };
        return g.choices(`Q = ${right}`, wrong.map(s => `Q = ${s}`), filler);
    };

    // Everyday problems (written for this site). Letters in brackets are the inputs.
    const STORIES = [
        { text: 'A security light (<b>Q</b>) turns on when it is dark (<b>D</b>) and movement (<b>M</b>) is detected.', e: AND(V('D'), V('M')) },
        { text: 'A fan (<b>Q</b>) turns on if the room is hot (<b>H</b>) or the fan switch (<b>S</b>) is pressed.', e: OR(V('H'), V('S')) },
        { text: 'A kettle (<b>Q</b>) heats when it is switched on (<b>S</b>) and it is not empty (<b>E</b>).', e: AND(V('S'), NOT(V('E'))) },
        { text: 'A warning light (<b>Q</b>) comes on if the fuel is low (<b>F</b>) or the oil is low (<b>O</b>).', e: OR(V('F'), V('O')) },
        { text: 'A water pump (<b>Q</b>) runs when the tank is not full (<b>F</b>) and the pump is switched on (<b>S</b>).', e: AND(NOT(V('F')), V('S')) },
        { text: 'A phone (<b>Q</b>) shows a notification when a message (<b>M</b>) arrives and "do not disturb" (<b>D</b>) is not on.', e: AND(V('M'), NOT(V('D'))) },
        { text: 'A sprinkler (<b>Q</b>) turns on when smoke (<b>S</b>) is detected, unless the override switch (<b>O</b>) is on.', e: AND(V('S'), NOT(V('O'))) },
        { text: 'A robot vacuum (<b>Q</b>) cleans when it is charged (<b>C</b>) and it is not stuck (<b>S</b>).', e: AND(V('C'), NOT(V('S'))) },
        { text: 'An alarm (<b>Q</b>) sounds if a door (<b>D</b>) or a window (<b>W</b>) is opened while the alarm is set (<b>A</b>).', e: AND(OR(V('D'), V('W')), V('A')) },
        { text: 'A printer (<b>Q</b>) prints when it has paper (<b>P</b>) and ink (<b>I</b>), or when its test button (<b>T</b>) is pressed.', e: OR(AND(V('P'), V('I')), V('T')) },
        { text: 'A greenhouse vent (<b>Q</b>) opens if it is too hot (<b>H</b>) or too humid (<b>U</b>), as long as it is not raining (<b>R</b>).', e: AND(OR(V('H'), V('U')), NOT(V('R'))) },
        { text: 'A car (<b>Q</b>) starts if the key is turned (<b>K</b>) and the brake (<b>B</b>) is pressed, or if the engine (<b>E</b>) is already running.', e: OR(AND(V('K'), V('B')), V('E')) },
        { text: 'A door (<b>Q</b>) unlocks if the right code (<b>C</b>) is entered or a key card (<b>K</b>) is used, but not during a lockdown (<b>L</b>).', e: AND(OR(V('C'), V('K')), NOT(V('L'))) },
        { text: 'A buzzer (<b>Q</b>) sounds when the timer ends (<b>T</b>) and the oven is on (<b>O</b>), or when the alarm test (<b>A</b>) is pressed.', e: OR(AND(V('T'), V('O')), V('A')) },
        { text: 'A games console (<b>Q</b>) can start if homework is done (<b>H</b>) and it is not a school night (<b>N</b>), or if a parent (<b>P</b>) says yes.', e: OR(AND(V('H'), NOT(V('N'))), V('P')) }
    ];

    // ---------- drawing a circuit ----------
    const ROW = 62;
    const PAD = 36;
    const COL = 104;
    const IN_X = 34;
    const svgDiagram = (e, opts = {}) => {
        const env = opts.env || null;
        const reveal = !!opts.reveal && !!env;
        const c = clone(e);
        const inputs = [];
        let deepest = 0;
        const place = (n, d) => {
            if (n.t === 'v') { n._y = inputs.length; inputs.push(n); return; }
            n._d = d;
            deepest = Math.max(deepest, d);
            if (n.t === 'not') { place(n.x, d + 1); n._y = n.x._y; return; }
            place(n.l, d + 1);
            place(n.r, d + 1);
            n._y = (n.l._y + n.r._y) / 2;
        };
        place(c, 0);
        const H = Math.max(96, PAD * 2 + (inputs.length - 1) * ROW);
        const top = (H - (inputs.length - 1) * ROW) / 2;
        const Y = (n) => top + n._y * ROW;
        const gx = (d) => 92 + (deepest - d) * COL;
        const width = (n) => (n.t === 'not' ? 42 : 50);
        const outPoint = (n) => (n.t === 'v' ? { x: IN_X + 14, y: Y(n) } : { x: gx(n._d) + width(n), y: Y(n) });
        const valueOf = (n) => (env ? evalE(n, env) : null);
        let wires = '';
        let gates = '';
        let ins = '';
        const wire = (from, to, v) => {
            const d = Math.abs(from.y - to.y) < 0.5
                ? `M${from.x} ${from.y} H${to.x}`
                : `M${from.x} ${from.y} H${to.x - 14} V${to.y} H${to.x}`;
            wires += `<path class="ll-wire${reveal ? (v ? ' on' : ' off') : ''}" d="${d}"/>`;
        };
        const drawNode = (n) => {
            if (n.t === 'v') {
                const y = Y(n);
                const v = env ? env[n.n] : null;
                ins += env
                    ? `<text class="ll-in-name" x="${IN_X - 24}" y="${y + 5}">${n.n}</text><circle class="ll-in ${v ? 'on' : 'off'}" cx="${IN_X}" cy="${y}" r="13"/><text class="ll-in-val" x="${IN_X}" y="${y + 5}">${v}</text>`
                    : `<circle class="ll-in" cx="${IN_X}" cy="${y}" r="13"/><text class="ll-in-val" x="${IN_X}" y="${y + 5}">${n.n}</text>`;
                return;
            }
            const x = gx(n._d);
            const y = Y(n);
            if (n.t === 'not') {
                drawNode(n.x);
                wire(outPoint(n.x), { x, y }, valueOf(n.x));
                gates += `<g class="ll-gate"><path d="M${x} ${y - 15} L${x + 33} ${y} L${x} ${y + 15} Z"/><circle cx="${x + 37}" cy="${y}" r="4"/><text x="${x + 12}" y="${y + 3.5}">NOT</text></g>`;
                return;
            }
            drawNode(n.l);
            drawNode(n.r);
            const inset = n.t === 'or' ? 6 : 0;
            wire(outPoint(n.l), { x: x + inset, y: y - 10 }, valueOf(n.l));
            wire(outPoint(n.r), { x: x + inset, y: y + 10 }, valueOf(n.r));
            const body = n.t === 'and'
                ? `M${x} ${y - 20} H${x + 25} A20 20 0 0 1 ${x + 25} ${y + 20} H${x} Z`
                : `M${x} ${y - 20} Q${x + 14} ${y} ${x} ${y + 20} Q${x + 32} ${y + 20} ${x + 50} ${y} Q${x + 32} ${y - 20} ${x} ${y - 20} Z`;
            gates += `<g class="ll-gate"><path d="${body}"/>${n.t === 'and' ? `<path d="M${x + 45} ${y} H${x + 50}"/>` : ''}<text x="${x + (n.t === 'and' ? 20 : 21)}" y="${y + 3.5}">${n.t.toUpperCase()}</text></g>`;
        };
        drawNode(c);
        const root = outPoint(c);
        const lampX = root.x + 44;
        const q = valueOf(c);
        wire(root, { x: lampX - 16, y: root.y }, q);
        const lamp = `<circle class="ll-lamp${reveal ? (q ? ' on' : ' off') : ''}" cx="${lampX}" cy="${root.y}" r="16"/><text class="ll-lamp-q" x="${lampX}" y="${root.y + 5}">${reveal ? q : 'Q'}</text>`;
        const W = lampX + 28;
        return `<svg class="ll-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Logic circuit for Q = ${show(e)}${env ? `, with ${Object.keys(env).sort().map(k => `${k} = ${env[k]}`).join(', ')}` : ''}">${wires}${gates}${ins}${lamp}</svg>`;
    };

    // Step-by-step working for one set of inputs
    const working = (e, env) => {
        const steps = [];
        const walk = (n) => {
            if (n.t === 'v') return env[n.n] ? 1 : 0;
            if (n.t === 'not') {
                const a = walk(n.x);
                steps.push(`${show(n)}: NOT ${a} = ${1 - a}`);
                return 1 - a;
            }
            const a = walk(n.l);
            const b = walk(n.r);
            const v = n.t === 'and' ? a & b : a | b;
            steps.push(`${show(n)}: ${a} ${n.t.toUpperCase()} ${b} = ${v}`);
            return v;
        };
        const q = walk(e);
        return { steps, q };
    };

    // ---------- rounds ----------
    const kindsFor = (mode, level) => {
        if (mode === 'predict') return ['predict'];
        if (mode === 'tables') return ['table'];
        if (mode === 'statements') return level <= 1 ? ['match'] : ['match', 'story'];
        if (level <= 1) return ['predict', 'table'];
        if (level === 2) return ['predict', 'match', 'table'];
        return ['predict', 'match', 'table', 'story'];
    };
    const circuitLevel = (g) => Math.min(4, g.level);

    const optionButtons = (g, options) => `
        <div class="pz-options ll-options">
            ${options.map((o, i) => `<button type="button" class="pz-opt" data-opt="${i}"><kbd>${'ABCD'[i]}</kbd><span>${g.esc(o)}</span></button>`).join('')}
        </div>`;

    const predictRound = (g) => {
        const e = gen(circuitLevel(g), g);
        const ns = names(e);
        const env = Object.fromEntries(ns.map(n => [n, g.randInt(0, 1)]));
        const w = working(e, env);
        g.data.r = { kind: 'predict', e, env, q: w.q, steps: w.steps };
        g.q = {
            question: `Q = ${show(e)} with ${ns.map(n => `${n} = ${env[n]}`).join(', ')}. What is Q?`,
            correctText: `Q = ${w.q}`,
            explanation: `${w.steps.join('; ')}. So Q = ${w.q}.`,
            topic: 'computers',
            generated: true
        };
        g.prompt('<div class="ll-ask">The inputs are set. What is the output <b>Q</b>?</div>');
        g.stage.innerHTML = `
            <div class="ll-board">
                <div class="ll-diagram" data-diagram>${svgDiagram(e, { env })}</div>
                <div class="ll-binary" role="group" aria-label="Output Q">
                    <button type="button" class="ll-bit" data-pick="0"><small>Q =</small> 0</button>
                    <button type="button" class="ll-bit" data-pick="1"><small>Q =</small> 1</button>
                </div>
            </div>`;
        g.stage.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => predictPick(g, Number(b.dataset.pick))));
        g.startTimer(Math.max(10, 21 - g.level * 1.5));
    };
    const predictPick = (g, v) => {
        const r = g.data.r;
        if (!r || r.kind !== 'predict' || g.locked) return;
        const box = g.stage.querySelector('[data-diagram]');
        if (box) box.innerHTML = svgDiagram(r.e, { env: r.env, reveal: true });
        const btns = g.stage.querySelectorAll('[data-pick]');
        btns.forEach(b => {
            b.disabled = true;
            const k = Number(b.dataset.pick);
            if (k === r.q) b.classList.add('correct');
            else if (k === v) b.classList.add('wrong');
        });
        if (v === r.q) g.win({ points: POINTS.predict + (g.level - 1) * 10, el: btns[v], note: `Yes, Q = ${r.q}. Watch the signals light up.` });
        else g.lose({ el: btns[v], chosen: `Q = ${v}`, note: `Q is ${r.q}. Follow the signals from left to right:`, explain: `<ol class="ll-steps">${r.steps.map(s => `<li>${g.esc(s)}</li>`).join('')}</ol>` });
    };

    const tableRound = (g) => {
        const level = g.mode === 'tables' ? Math.min(4, g.level) : Math.min(4, Math.max(1, g.level - 1));
        const e = gen(level, g, 2);
        const ns = names(e);
        const rows = rowsFor(ns);
        const answer = rows.map(env => evalE(e, env));
        g.data.r = { kind: 'table', e, ns, rows, answer, cells: rows.map(() => null) };
        g.q = {
            question: `Complete the truth table for Q = ${show(e)}`,
            correctText: `Output column (top row first): ${answer.join(' ')}`,
            explanation: 'List the inputs by counting up in binary, work out each bracket first, then the output.',
            topic: 'computers',
            generated: true
        };
        g.prompt(`<div class="ll-ask">Complete the truth table for <b class="ll-statement">Q = ${g.esc(show(e))}</b></div>`);
        g.stage.innerHTML = `
            <div class="ll-board ll-table-board">
                <div class="ll-diagram small">${svgDiagram(e)}</div>
                <div class="ll-table-wrap">
                    <table class="ll-table">
                        <thead><tr>${ns.map(n => `<th scope="col">${n}</th>`).join('')}<th scope="col" class="q">Q</th></tr></thead>
                        <tbody>
                            ${rows.map((env, i) => `<tr data-row="${i}">${ns.map(n => `<td>${env[n]}</td>`).join('')}<td class="q"><button type="button" class="ll-cell" data-cell="${i}" aria-label="Row ${i + 1}: Q not set">?</button></td></tr>`).join('')}
                        </tbody>
                    </table>
                    <button type="button" class="pz-btn primary ll-check" data-check disabled>Check the table</button>
                    <p class="ll-hint">Tap each <b>?</b> to set it to 1 or 0.</p>
                </div>
            </div>`;
        g.stage.querySelectorAll('[data-cell]').forEach(b => b.addEventListener('click', () => toggleCell(g, Number(b.dataset.cell))));
        g.stage.querySelector('[data-check]').addEventListener('click', () => checkTable(g));
        g.startTimer(24 + rows.length * 5.5);
    };
    const toggleCell = (g, i) => {
        const r = g.data.r;
        if (!r || r.kind !== 'table' || g.locked || i < 0 || i >= r.cells.length) return;
        r.cells[i] = r.cells[i] === 1 ? 0 : 1;
        const b = g.stage.querySelector(`[data-cell="${i}"]`);
        if (b) {
            b.textContent = String(r.cells[i]);
            b.classList.toggle('one', r.cells[i] === 1);
            b.classList.add('set');
            b.setAttribute('aria-label', `Row ${i + 1}: Q = ${r.cells[i]}`);
        }
        const check = g.stage.querySelector('[data-check]');
        if (check) check.disabled = r.cells.some(c => c === null);
        try { if (typeof SoundFX !== 'undefined') SoundFX.play('click'); } catch (e) { /* optional */ }
    };
    const checkTable = (g) => {
        const r = g.data.r;
        if (!r || r.kind !== 'table' || g.locked || r.cells.some(c => c === null)) return;
        let wrong = 0;
        r.answer.forEach((a, i) => {
            const row = g.stage.querySelector(`tr[data-row="${i}"]`);
            const ok = r.cells[i] === a;
            if (!ok) wrong++;
            if (row) row.classList.add(ok ? 'right' : 'miss');
            const b = g.stage.querySelector(`[data-cell="${i}"]`);
            if (b) {
                b.disabled = true;
                if (!ok) { b.textContent = String(a); b.classList.toggle('one', a === 1); b.setAttribute('aria-label', `Row ${i + 1}: Q should be ${a}`); }
            }
        });
        const check = g.stage.querySelector('[data-check]');
        if (check) check.disabled = true;
        if (!wrong) {
            g.win({ points: 40 + r.rows.length * 25, el: g.stage.querySelector('.ll-table'), note: 'Every row is right!' });
        } else {
            const example = r.rows.findIndex((env, i) => r.cells[i] !== r.answer[i]);
            const w = working(r.e, r.rows[example]);
            g.lose({
                el: g.stage.querySelector('.ll-table'),
                chosen: `Output column ${r.cells.join(' ')}`,
                note: `${wrong} row${wrong > 1 ? 's were' : ' was'} wrong (fixed in red).`,
                explain: `Take row ${example + 1} (${r.ns.map(n => `${n} = ${r.rows[example][n]}`).join(', ')}): <ol class="ll-steps">${w.steps.map(s => `<li>${g.esc(s)}</li>`).join('')}</ol>`
            });
        }
    };

    const matchRound = (g) => {
        const e = gen(Math.max(1, circuitLevel(g)), g, 2);
        const c = statementChoices(e, g);
        g.data.r = { kind: 'match', e, options: c.options, answer: c.answer };
        g.q = {
            question: 'Which logic statement matches this logic circuit?',
            correctText: `Q = ${show(e)}`,
            explanation: 'Read the circuit from the inputs to the output. The gate nearest Q is the last thing worked out, so everything before it goes in brackets.',
            topic: 'computers',
            generated: true
        };
        g.prompt('<div class="ll-ask">Which logic statement matches this circuit?</div>');
        g.stage.innerHTML = `
            <div class="ll-board">
                <div class="ll-diagram">${svgDiagram(e)}</div>
                ${optionButtons(g, c.options)}
            </div>`;
        bindOptions(g);
        g.startTimer(Math.max(16, 30 - g.level));
    };

    const storyRound = (g) => {
        const used = g.data.stories || (g.data.stories = []);
        let list = STORIES.filter((s, i) => !used.includes(i) && gateCount(s.e) <= (g.level <= 2 ? 2 : 3));
        if (!list.length) { used.length = 0; list = STORIES.filter(s => gateCount(s.e) <= (g.level <= 2 ? 2 : 3)); }
        const s = g.pick(list);
        used.push(STORIES.indexOf(s));
        const c = statementChoices(s.e, g);
        g.data.r = { kind: 'story', e: s.e, options: c.options, answer: c.answer };
        g.q = {
            question: s.text.replace(/<[^>]+>/g, ''),
            correctText: `Q = ${show(s.e)}`,
            explanation: 'Key words: "and" means AND; "or" means OR; "not" and "unless" mean NOT. Brackets show which part is worked out first.',
            topic: 'computers',
            generated: true
        };
        g.prompt('<div class="ll-ask">Which logic statement matches?</div>');
        g.stage.innerHTML = `
            <div class="ll-board">
                <p class="ll-story">${s.text}</p>
                ${optionButtons(g, c.options)}
            </div>`;
        bindOptions(g);
        g.startTimer(Math.max(18, 34 - g.level));
    };

    const bindOptions = (g) => {
        g.stage.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => choose(g, Number(b.dataset.opt))));
    };
    const choose = (g, i) => {
        const r = g.data.r;
        if (!r || !r.options || g.locked || i < 0 || i >= r.options.length) return;
        const btns = g.stage.querySelectorAll('[data-opt]');
        btns.forEach((b, k) => {
            b.disabled = true;
            if (k === r.answer) b.classList.add('correct');
            else if (k === i) b.classList.add('wrong');
        });
        if (i === r.answer) {
            g.win({ points: POINTS[r.kind] + (g.level - 1) * 10, el: btns[i], note: 'Yes, that\'s the one!' });
        } else {
            g.lose({
                el: btns[i],
                chosen: r.options[i],
                note: `It's <b>${g.esc(r.options[r.answer])}</b>.`,
                explain: g.esc(g.q.explanation)
            });
        }
    };

    const game = PuzzleKit.create({
        id: 'logic-lab-modal',
        key: 'logic-lab',
        title: 'Logic Lab',
        icon: '🧪',
        color: '#a78bfa',
        tagline: 'Trace signals through AND, OR and NOT gates, fill in truth tables and write logic statements.',
        howTo: [
            'A gate\'s output is <b>1</b> (on) or <b>0</b> (off). <b>AND</b> needs both inputs on, <b>OR</b> needs at least one, <b>NOT</b> flips its input.',
            'Work out outputs, complete truth tables and match circuits and problems to logic statements.',
            'Every 4 right answers the circuits grow: more gates, then three inputs.'
        ],
        keys: '0 / 1 for Q · A-D to answer · 1-8 set table rows, Enter checks',
        touch: 'Tap your answer or each table cell',
        modes: MODES,
        learn: () => ({ topic: 'computers', section: 'Logic Gates', label: 'logic gates' }),
        levelName: (level) => (level === 2 ? '⬆️ Level 2: two gates' : level === 3 ? '⬆️ Level 3: three inputs' : level === 4 ? '⬆️ Level 4: three gates' : `⬆️ Level ${level}: faster!`),
        round: (g) => {
            const kinds = kindsFor(g.mode || 'mixed', g.level);
            const pool = kinds.length > 1 ? kinds.filter(k => k !== g.data.lastKind) : kinds;
            const kind = g.pick(pool);
            g.data.lastKind = kind;
            if (kind === 'predict') predictRound(g);
            else if (kind === 'table') tableRound(g);
            else if (kind === 'match') matchRound(g);
            else storyRound(g);
        },
        onKey: (g, e) => {
            const r = g.data.r;
            if (!r) return;
            const k = e.key.toLowerCase();
            if (r.kind === 'predict') {
                if (k === '0' || k === '1') { e.preventDefault(); predictPick(g, Number(k)); }
                return;
            }
            if (r.kind === 'table') {
                const d = '12345678'.indexOf(k);
                if (d >= 0 && d < r.cells.length) { e.preventDefault(); toggleCell(g, d); return; }
                if (k === 'enter' && !(e.target && e.target.closest && e.target.closest('.ll-cell'))) { e.preventDefault(); checkTable(g); }
                return;
            }
            const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
            if (i >= 0) { e.preventDefault(); choose(g, i); }
        },
        timeout: (g) => {
            const r = g.data.r;
            if (!r) { g.lose({ note: '⏰ Time\'s up!' }); return; }
            if (r.kind === 'predict') {
                const box = g.stage.querySelector('[data-diagram]');
                if (box) box.innerHTML = svgDiagram(r.e, { env: r.env, reveal: true });
                g.stage.querySelectorAll('[data-pick]').forEach(b => { b.disabled = true; if (Number(b.dataset.pick) === r.q) b.classList.add('correct'); });
                g.lose({ chosen: 'No answer in time', note: `⏰ Time's up! Q is ${r.q}:`, explain: `<ol class="ll-steps">${r.steps.map(s => `<li>${g.esc(s)}</li>`).join('')}</ol>` });
            } else if (r.kind === 'table') {
                r.answer.forEach((a, i) => {
                    const b = g.stage.querySelector(`[data-cell="${i}"]`);
                    if (b) { b.disabled = true; b.textContent = String(a); b.classList.toggle('one', a === 1); }
                });
                const check = g.stage.querySelector('[data-check]');
                if (check) check.disabled = true;
                g.lose({ chosen: 'Ran out of time', note: '⏰ Time\'s up! Here is the full output column.', explain: g.esc(g.q.explanation) });
            } else {
                g.stage.querySelectorAll('[data-opt]').forEach((b, k) => { b.disabled = true; if (k === r.answer) b.classList.add('correct'); });
                g.lose({ chosen: 'No answer in time', note: `⏰ Time's up! It's <b>${g.esc(r.options[r.answer])}</b>.`, explain: g.esc(g.q.explanation) });
            }
        }
    });

    return {
        open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state,
        _t: { show, tableOf, gen, statementChoices, svgDiagram, STORIES, names, evalE, working }
    };
})();
