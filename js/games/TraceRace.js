/**
 * TraceRace.js - run the code in your head.
 *
 * Short programs in Pearson's pseudocode command set (Paper 1) or Python
 * (Paper 2): loops, selection, arrays, DIV and MOD, functions, strings.
 * Every program is made fresh from a template, so the numbers always change.
 * A wrong answer shows the trace table and the reason.
 */
const TraceRace = (() => {
    'use strict';

    const MODES = [
        { id: 'pseudo', label: 'Pseudocode', note: 'Pearson style, as in Paper 1' },
        { id: 'python', label: 'Python', note: 'As in Paper 2' }
    ];
    const KEYWORDS = {
        pseudo: new Set(['SET', 'TO', 'SEND', 'DISPLAY', 'IF', 'THEN', 'ELSE', 'END', 'FOR', 'FROM', 'DO', 'WHILE', 'REPEAT', 'UNTIL',
            'EACH', 'FOREACH', 'FUNCTION', 'BEGIN', 'RETURN', 'AND', 'OR', 'NOT', 'MOD', 'DIV', 'STEP', 'LENGTH', 'TIMES']),
        python: new Set(['for', 'in', 'range', 'if', 'elif', 'else', 'while', 'True', 'False', 'break', 'def', 'return', 'print', 'and', 'or', 'not', 'len'])
    };
    const esc = PuzzleKit.esc;
    const distinct = (n, lo, hi, g) => {
        const s = new Set();
        while (s.size < n) s.add(g.randInt(lo, hi));
        return [...s];
    };

    // ---------- program templates ----------
    const T = {
        arrayIndex: (g) => {
            const name = g.pick(['marks', 'scores', 'temps', 'ages']);
            const vals = distinct(5, 10, 99, g);
            const k = g.randInt(1, 3);
            return {
                pseudo: [`SET ${name} TO [${vals.join(', ')}]`, `SEND ${name}[${k}] TO DISPLAY`],
                python: [`${name} = [${vals.join(', ')}]`, `print(${name}[${k}])`],
                ask: 'What is displayed?',
                answer: String(vals[k]),
                wrong: [vals[k - 1], vals[k + 1], k, vals[0]].map(String),
                why: () => `Indexes start at 0, so ${name}[${k}] is item number ${k + 1} in the list: ${vals[k]}.`
            };
        },
        divMod: (g) => {
            let a;
            let b;
            do { a = g.randInt(13, 47); b = g.randInt(3, 7); } while (a % b === 0);
            const q = Math.floor(a / b);
            const r = a % b;
            return {
                pseudo: [`SET a TO ${a}`, `SET b TO ${b}`, 'SEND a DIV b TO DISPLAY', 'SEND a MOD b TO DISPLAY'],
                python: [`a = ${a}`, `b = ${b}`, 'print(a // b)', 'print(a % b)'],
                ask: 'What is displayed?',
                answer: `${q} then ${r}`,
                wrong: [`${r} then ${q}`, `${(a / b).toFixed(1)} then ${r}`, `${q + 1} then ${r}`, `${q} then ${b - r}`, `${q} then ${r + 1}`],
                why: (lang) => `${lang === 'python' ? '//' : 'DIV'} gives the whole-number part of a division and ${lang === 'python' ? '%' : 'MOD'} gives the remainder: ${a} = ${b} × ${q} + ${r}.`
            };
        },
        grade: (g) => {
            const strict = Math.random() < 0.4;
            const mark = Math.random() < 0.5 ? g.pick([50, 70]) : g.pick([35, 49, 51, 64, 69, 71, 88]);
            const op = strict ? '>' : '>=';
            const pass = (limit) => (strict ? mark > limit : mark >= limit);
            const res = pass(70) ? 'Distinction' : pass(50) ? 'Merit' : 'Pass';
            const says = (limit) => `${mark} ${op} ${limit} is ${pass(limit) ? 'true' : 'false'}`;
            return {
                pseudo: [`SET mark TO ${mark}`, `IF mark ${op} 70 THEN`, '    SEND \'Distinction\' TO DISPLAY', 'ELSE', `    IF mark ${op} 50 THEN`,
                    '        SEND \'Merit\' TO DISPLAY', '    ELSE', '        SEND \'Pass\' TO DISPLAY', '    END IF', 'END IF'],
                python: [`mark = ${mark}`, `if mark ${op} 70:`, '    print(\'Distinction\')', `elif mark ${op} 50:`, '    print(\'Merit\')', 'else:', '    print(\'Pass\')'],
                ask: 'What is displayed?',
                answer: res,
                wrong: ['Distinction', 'Merit', 'Pass', 'Merit then Pass', 'Distinction then Merit'],
                why: () => (pass(70) ? `${says(70)}, so 'Distinction' is displayed and the rest is skipped.`
                    : pass(50) ? `${says(70)}, then ${says(50)}, so 'Merit' is displayed.`
                        : `${says(70)} and ${says(50)}, so 'Pass' is displayed.`) + (strict && (mark === 50 || mark === 70) ? ` Careful: > means strictly greater, so ${mark} > ${mark} is false.` : '')
            };
        },
        functionCall: (g) => {
            const F = g.pick([
                { name: 'perimeter', p: ['w', 'h'], body: '2 * (w + h)', f: (x, y) => 2 * (x + y), show: (x, y) => `2 * (${x} + ${y})`, wrongs: (x, y) => [2 * x + y, x + y, x * y, 2 * x * y] },
                { name: 'area', p: ['w', 'h'], body: 'w * h', f: (x, y) => x * y, show: (x, y) => `${x} * ${y}`, wrongs: (x, y) => [x + y, 2 * (x + y), x * x, y * y] },
                { name: 'boost', p: ['x', 'y'], body: 'x * 2 + y', f: (x, y) => x * 2 + y, show: (x, y) => `${x} * 2 + ${y}`, wrongs: (x, y) => [x * (2 + y), x + y * 2, (x + y) * 2, y * 2 + x * 2 + 1] }
            ]);
            const a = g.randInt(2, 9);
            let b;
            do { b = g.randInt(2, 9); } while (b === a);
            const extra = Math.random() < 0.5 ? g.randInt(1, 5) : 0;
            const plus = extra ? ` + ${extra}` : '';
            const value = F.f(a, b) + extra;
            return {
                pseudo: [`FUNCTION ${F.name} (${F.p.join(', ')})`, 'BEGIN FUNCTION', `    RETURN ${F.body}`, 'END FUNCTION', '', `SEND ${F.name} (${a}, ${b})${plus} TO DISPLAY`],
                python: [`def ${F.name}(${F.p.join(', ')}):`, `    return ${F.body}`, '', `print(${F.name}(${a}, ${b})${plus})`],
                ask: 'What is displayed?',
                answer: String(value),
                wrong: F.wrongs(a, b).map(x => String(x + extra)).concat(extra ? [String(F.f(a, b))] : []),
                why: () => `The call puts ${a} into ${F.p[0]} and ${b} into ${F.p[1]}, so it returns ${F.show(a, b)} = ${F.f(a, b)}${extra ? `. Then ${extra} is added: ${value}` : ''}.`
            };
        },
        swap: (g) => {
            const a = g.randInt(2, 9);
            let b;
            do { b = g.randInt(2, 9); } while (b === a);
            const temp = Math.random() < 0.5;
            return temp ? {
                pseudo: [`SET a TO ${a}`, `SET b TO ${b}`, 'SET temp TO a', 'SET a TO b', 'SET b TO temp', 'SEND a TO DISPLAY', 'SEND b TO DISPLAY'],
                python: [`a = ${a}`, `b = ${b}`, 'temp = a', 'a = b', 'b = temp', 'print(a)', 'print(b)'],
                ask: 'What is displayed?',
                answer: `${b} then ${a}`,
                wrong: [`${a} then ${b}`, `${b} then ${b}`, `${a} then ${a}`],
                trace: { cols: ['a', 'b', 'temp'], rows: [[a, '', ''], [a, b, ''], [a, b, a], [b, b, a], [b, a, a]] },
                why: () => 'temp keeps a copy of a, so b can still get the old value of a after a is overwritten: the two values swap.'
            } : {
                pseudo: [`SET a TO ${a}`, `SET b TO ${b}`, 'SET a TO b', 'SET b TO a', 'SEND a TO DISPLAY', 'SEND b TO DISPLAY'],
                python: [`a = ${a}`, `b = ${b}`, 'a = b', 'b = a', 'print(a)', 'print(b)'],
                ask: 'What is displayed?',
                answer: `${b} then ${b}`,
                wrong: [`${b} then ${a}`, `${a} then ${b}`, `${a} then ${a}`],
                trace: { cols: ['a', 'b'], rows: [[a, ''], [a, b], [b, b], [b, b]] },
                why: () => `Once a is set to b, the old value of a (${a}) is lost, so b just gets ${b} back. A swap needs a temporary variable.`
            };
        },
        sumFor: (g) => {
            const a = g.randInt(1, 4);
            const b = a + g.randInt(2, 4);
            const sumTo = (x, y) => { let s = 0; for (let i = x; i <= y; i++) s += i; return s; };
            let total = 0;
            const rows = [['', 0]];
            for (let i = a; i <= b; i++) { total += i; rows.push([i, total]); }
            return {
                pseudo: ['SET total TO 0', `FOR i FROM ${a} TO ${b} DO`, '    SET total TO total + i', 'END FOR', 'SEND total TO DISPLAY'],
                python: ['total = 0', `for i in range(${a}, ${b + 1}):`, '    total = total + i', 'print(total)'],
                ask: 'What is displayed?',
                answer: String(total),
                wrong: [sumTo(a, b - 1), sumTo(a + 1, b), sumTo(a, b + 1), b, total + a].map(String),
                trace: { cols: ['i', 'total'], rows },
                why: (lang) => (lang === 'python'
                    ? `range(${a}, ${b + 1}) counts ${a}, ${a + 1} … ${b}: it stops before ${b + 1}. Adding them up gives ${total}.`
                    : `The loop runs for i = ${a} up to ${b}, including ${b}. Adding them up gives ${total}.`)
            };
        },
        countMod: (g) => {
            const m = g.randInt(9, 16);
            const k = g.randInt(2, 4);
            const hits = [];
            for (let n = 1; n <= m; n++) if (n % k === 0) hits.push(n);
            const c = hits.length;
            return {
                pseudo: ['SET count TO 0', `FOR n FROM 1 TO ${m} DO`, `    IF n MOD ${k} = 0 THEN`, '        SET count TO count + 1', '    END IF', 'END FOR', 'SEND count TO DISPLAY'],
                python: ['count = 0', `for n in range(1, ${m + 1}):`, `    if n % ${k} == 0:`, '        count = count + 1', 'print(count)'],
                ask: 'What is displayed?',
                answer: String(c),
                wrong: [c + 1, c - 1, m - c, m % k, c + 2].map(String),
                why: (lang) => `n ${lang === 'python' ? '%' : 'MOD'} ${k} is 0 when n divides exactly by ${k}: n = ${hits.join(', ')}. That is ${c} numbers.`
            };
        },
        stepLoop: (g) => {
            const step = g.pick([2, 3, 5]);
            const s = g.pick([0, 1, 2]);
            const e = s + step * g.randInt(3, 6) + g.randInt(0, step - 1);
            const values = [];
            for (let n = s; n <= e; n += step) values.push(n);
            const last = values[values.length - 1];
            const askLast = Math.random() < 0.4;
            return {
                pseudo: [`FOR n FROM ${s} TO ${e} STEP ${step} DO`, '    SEND n TO DISPLAY', 'END FOR'],
                python: [`for n in range(${s}, ${e + 1}, ${step}):`, '    print(n)'],
                ask: askLast ? 'What is the last number displayed?' : 'How many numbers are displayed?',
                answer: String(askLast ? last : values.length),
                wrong: (askLast ? [e, last - step, last + step, e + 1] : [values.length - 1, values.length + 1, e - s, step]).map(String),
                why: () => `It displays ${values.join(', ')}: ${values.length} numbers. The next one, ${last + step}, would be past ${e}.`
            };
        },
        countLetter: (g) => {
            const w = g.pick(['DATABASE', 'PROTOCOL', 'VARIABLE', 'ITERATION', 'SELECTION', 'BOOLEAN', 'ENCRYPTION', 'INTERNET',
                'HEXADECIMAL', 'PROCEDURE', 'COMPRESSION', 'STATEMENT']);
            const counts = {};
            [...w].forEach(ch => { counts[ch] = (counts[ch] || 0) + 1; });
            const L = g.pick(Object.keys(counts).filter(ch => counts[ch] >= 2));
            const c = counts[L];
            return {
                pseudo: [`SET word TO '${w}'`, 'SET count TO 0', 'FOR EACH letter FROM word DO', `    IF letter = '${L}' THEN`, '        SET count TO count + 1', '    END IF', 'END FOREACH', 'SEND count TO DISPLAY'],
                python: [`word = '${w}'`, 'count = 0', 'for letter in word:', `    if letter == '${L}':`, '        count = count + 1', 'print(count)'],
                ask: 'What is displayed?',
                answer: String(c),
                wrong: [c - 1, c + 1, w.length, 1].map(String),
                why: () => `The loop visits each of the ${w.length} letters of ${w} in turn and adds 1 for every '${L}': there are ${c}.`
            };
        },
        whileDouble: (g) => {
            const s = g.randInt(1, 3);
            const L = g.randInt(20, 70);
            let x = s;
            let steps = 0;
            const rows = [[x, steps]];
            while (x < L) { x *= 2; steps++; rows.push([x, steps]); }
            const askX = Math.random() < 0.5;
            return {
                pseudo: [`SET x TO ${s}`, 'SET steps TO 0', `WHILE x < ${L} DO`, '    SET x TO x * 2', '    SET steps TO steps + 1', 'END WHILE', `SEND ${askX ? 'x' : 'steps'} TO DISPLAY`],
                python: [`x = ${s}`, 'steps = 0', `while x < ${L}:`, '    x = x * 2', '    steps = steps + 1', `print(${askX ? 'x' : 'steps'})`],
                ask: 'What is displayed?',
                answer: String(askX ? x : steps),
                wrong: (askX ? [x / 2, x * 2, L, x - 1] : [steps - 1, steps + 1, steps + 2, x]).map(String),
                trace: { cols: ['x', 'steps'], rows },
                why: () => `The loop doubles x while x < ${L}. It stops when x reaches ${x}, after ${steps} step${steps === 1 ? '' : 's'}.`
            };
        },
        repeatUntil: (g) => {
            const n0 = g.randInt(10, 21);
            const d = g.randInt(3, 5);
            let n = n0;
            const rows = [[n]];
            do { n -= d; rows.push([n]); } while (!(n < 0));
            return {
                pseudo: [`SET n TO ${n0}`, 'REPEAT', `    SET n TO n - ${d}`, 'UNTIL n < 0', 'SEND n TO DISPLAY'],
                python: [`n = ${n0}`, 'while True:', `    n = n - ${d}`, '    if n < 0:', '        break', 'print(n)'],
                ask: 'What is displayed?',
                answer: String(n),
                wrong: [n + d, 0, n - d, n0 % d].map(String),
                trace: { cols: ['n'], rows },
                why: (lang) => `Each time round, ${d} is taken off, and the loop only stops once n < 0. The first value below 0 is ${n}.${lang === 'python' ? ' Python has no REPEAT … UNTIL, so while True with break does the same job.' : ''}`
            };
        },
        whileSum: (g) => {
            const L = g.randInt(10, 30);
            let total = 0;
            let n = 0;
            const rows = [[n, total]];
            while (total < L) { n++; total += n; rows.push([n, total]); }
            const askTotal = Math.random() < 0.35;
            return {
                pseudo: ['SET total TO 0', 'SET n TO 0', `WHILE total < ${L} DO`, '    SET n TO n + 1', '    SET total TO total + n', 'END WHILE', `SEND ${askTotal ? 'total' : 'n'} TO DISPLAY`],
                python: ['total = 0', 'n = 0', `while total < ${L}:`, '    n = n + 1', '    total = total + n', `print(${askTotal ? 'total' : 'n'})`],
                ask: 'What is displayed?',
                answer: String(askTotal ? total : n),
                wrong: (askTotal ? [total - n, L, total + n + 1, n] : [n - 1, n + 1, total, L]).map(String),
                trace: { cols: ['n', 'total'], rows },
                why: () => `The loop stops as soon as total is no longer less than ${L}: total = ${total} when n = ${n}.`
            };
        },
        arrayExtreme: (g) => {
            const vals = distinct(5, 1, 40, g);
            const max = Math.random() < 0.6;
            let best = vals[0];
            const rows = [['', '', best]];
            for (let i = 1; i < 5; i++) {
                if (max ? vals[i] > best : vals[i] < best) best = vals[i];
                rows.push([i, vals[i], best]);
            }
            const s = vals.slice().sort((x, y) => x - y);
            return {
                pseudo: [`SET nums TO [${vals.join(', ')}]`, 'SET best TO nums[0]', 'FOR i FROM 1 TO 4 DO', `    IF nums[i] ${max ? '>' : '<'} best THEN`, '        SET best TO nums[i]', '    END IF', 'END FOR', 'SEND best TO DISPLAY'],
                python: [`nums = [${vals.join(', ')}]`, 'best = nums[0]', 'for i in range(1, 5):', `    if nums[i] ${max ? '>' : '<'} best:`, '        best = nums[i]', 'print(best)'],
                ask: 'What is displayed?',
                answer: String(best),
                wrong: [vals[4], vals[0], max ? s[0] : s[4], max ? s[3] : s[1]].map(String),
                trace: { cols: ['i', 'nums[i]', 'best'], rows },
                why: () => `best only changes when nums[i] is ${max ? 'bigger' : 'smaller'} than it, so it ends as the ${max ? 'largest' : 'smallest'} value: ${best}.`
            };
        }
    };
    const POOLS = [
        ['arrayIndex', 'divMod', 'grade', 'functionCall', 'swap'],
        ['sumFor', 'stepLoop', 'countLetter', 'countMod'],
        ['whileDouble', 'repeatUntil', 'whileSum', 'arrayExtreme']
    ];
    const poolFor = (level) => POOLS.slice(0, Math.min(POOLS.length, level)).flat();

    // ---------- drawing ----------
    const highlight = (line, lang) => {
        const kw = KEYWORDS[lang];
        const re = /('[^']*'|"[^"]*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)|(\s+)|([^\sA-Za-z_0-9'"]+)/g;
        let out = '';
        let m;
        while ((m = re.exec(line))) {
            if (m[1]) out += `<span class="tr-s">${esc(m[1])}</span>`;
            else if (m[2]) out += `<span class="tr-n">${m[2]}</span>`;
            else if (m[3]) out += kw.has(m[3]) ? `<span class="tr-k">${m[3]}</span>` : esc(m[3]);
            else out += esc(m[0]);
        }
        return out;
    };
    const codeHTML = (lines, lang) => `
        <pre class="tr-code" aria-label="${lang === 'python' ? 'Python' : 'Pseudocode'} program"><code>${lines.map((l, i) => `<span class="tr-line"><span class="tr-ln" aria-hidden="true">${i + 1}</span><span class="tr-src">${highlight(l, lang) || ' '}</span></span>`).join('')}</code></pre>`;
    const traceHTML = (t) => (t ? `
        <div class="tr-trace-wrap">
            <p class="tr-trace-title">Trace table</p>
            <table class="tr-trace">
                <thead><tr>${t.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
                <tbody>${t.rows.map(r => `<tr>${r.map(v => `<td>${esc(String(v))}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
        </div>` : '');

    const choose = (g, i) => {
        const r = g.data.r;
        if (!r || g.locked || i < 0 || i >= r.options.length) return;
        const btns = g.stage.querySelectorAll('[data-opt]');
        btns.forEach((b, k) => {
            b.disabled = true;
            if (k === r.answer) b.classList.add('correct');
            else if (k === i) b.classList.add('wrong');
        });
        if (i === r.answer) {
            g.win({ points: 110 + g.level * 10, el: btns[i], note: `Yes! It displays ${esc(r.options[r.answer])}.`, delay: 1300 });
        } else {
            g.lose({ el: btns[i], chosen: r.options[i], note: `It displays <b>${esc(r.options[r.answer])}</b>.`, explain: `<p>${esc(r.t.why(r.lang))}</p>${traceHTML(r.t.trace)}` });
        }
    };

    const game = PuzzleKit.create({
        id: 'trace-race-modal',
        key: 'trace-race',
        title: 'Trace Race',
        icon: '🏁',
        color: '#fbbf24',
        tagline: 'Run the program in your head and say what it displays, before the clock does.',
        howTo: [
            'Read the program line by line, keeping track of every variable, just like a <b>trace table</b>.',
            'Pick what it displays. Watch out for traps: indexes start at 0, <b>range</b> stops early, > is not >=.',
            'Get it wrong and you see the full trace table, so you learn the trick for next time.'
        ],
        keys: 'A-D or 1-4 to answer',
        touch: 'Tap your answer',
        modes: MODES,
        learn: (g) => (g.mode === 'python'
            ? { topic: 'programming', section: 'Iteration (Loops)', label: 'loops' }
            : { topic: 'problem-solving', section: 'Trace Tables', label: 'trace tables' }),
        levelName: (level) => (level === 2 ? '⬆️ Level 2: loops' : level === 3 ? '⬆️ Level 3: WHILE and REPEAT' : `⬆️ Level ${level}: faster!`),
        setup: (g) => { g.data.recent = []; },
        round: (g) => {
            const lang = g.mode === 'python' ? 'python' : 'pseudo';
            const names = poolFor(g.level);
            const fresh = names.filter(n => !g.data.recent.includes(n));
            const name = g.pick(fresh.length ? fresh : names);
            g.data.recent = [name, ...g.data.recent].slice(0, Math.min(3, Math.max(0, names.length - 2)));
            const t = T[name](g);
            const lines = t[lang];
            const n = Number(t.answer);
            const filler = () => (Number.isFinite(n) ? String(n + g.pick([-3, -2, 2, 3, 4])) : t.answer);
            const c = g.choices(t.answer, t.wrong.filter(w => w !== 'NaN' && w !== 'undefined'), filler);
            g.data.r = { t, lang, options: c.options, answer: c.answer, name };
            g.q = {
                question: `${t.ask} ${lines.filter(Boolean).join(' ⏎ ')}`,
                correctText: t.answer,
                explanation: t.why(lang),
                topic: lang === 'python' ? 'programming' : 'problem-solving',
                generated: true
            };
            g.prompt(`<div class="tr-ask">${esc(t.ask)}</div>`);
            g.stage.innerHTML = `
                <div class="tr-board">
                    <div class="tr-code-wrap"><span class="tr-lang">${lang === 'python' ? 'Python' : 'Pseudocode'}</span>${codeHTML(lines, lang)}</div>
                    <div class="pz-options tr-options">
                        ${c.options.map((o, i) => `<button type="button" class="pz-opt" data-opt="${i}"><kbd>${'ABCD'[i]}</kbd><span>${esc(o)}</span></button>`).join('')}
                    </div>
                </div>`;
            g.stage.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => choose(g, Number(b.dataset.opt))));
            g.startTimer(Math.max(24, 48 - g.level * 3));
        },
        onKey: (g, e) => {
            const k = e.key.toLowerCase();
            const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
            if (i >= 0) { e.preventDefault(); choose(g, i); }
        },
        timeout: (g) => {
            const r = g.data.r;
            g.stage.querySelectorAll('[data-opt]').forEach((b, k) => { b.disabled = true; if (k === r.answer) b.classList.add('correct'); });
            g.lose({ chosen: 'No answer in time', note: `⏰ Time's up! It displays <b>${esc(r.options[r.answer])}</b>.`, explain: `<p>${esc(r.t.why(r.lang))}</p>${traceHTML(r.t.trace)}` });
        }
    });

    return { open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state, _t: { T, POOLS } };
})();
