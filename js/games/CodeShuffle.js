/**
 * CodeShuffle.js - put the program back together
 *
 * The lines of a short Python program are shuffled. Tap them in the right
 * order to rebuild it. From level 3 a trap line joins the pile: a line with a
 * classic bug, which explains itself if you pick it. Two slips are allowed per
 * program; the third shows the full answer. Original programs written for
 * CS Master Pro (Edexcel International GCSE 4CP0, Python 3).
 */
const CodeShuffle = (() => {
    'use strict';

    const esc = PuzzleKit.esc;
    const SLIPS = 2;

    // lines: in order, with their indentation. same: groups of line numbers that can go in any order.
    // trap: [a wrong line, why it's wrong]
    const PROGRAMS = [
        { goal: 'Add up the numbers 1 to 5 and display the total (15).',
          lines: ['total = 0', 'for number in range(1, 6):', '    total = total + number', 'print(total)'],
          trap: ['for number in range(1, 5):', 'range(1, 5) stops at 4, so 5 would never be added.'] },
        { goal: 'Ask for an age and say whether the user can vote (18 or over).',
          lines: ['age = int(input("Age: "))', 'if age >= 18:', '    print("You can vote")', 'else:', '    print("Too young to vote")'],
          trap: ['if age > 18:', 'With > an 18-year-old would be told they are too young. Use >=.'] },
        { goal: 'Count down from 3, then display "Lift off!".',
          lines: ['count = 3', 'while count > 0:', '    print(count)', '    count = count - 1', 'print("Lift off!")'],
          trap: ['    count = count + 1', 'Adding 1 means count never reaches 0: an infinite loop.'] },
        { goal: 'Find and display the largest number in a list.',
          lines: ['numbers = [4, 9, 2, 7]', 'largest = numbers[0]', 'for n in numbers:', '    if n > largest:', '        largest = n', 'print(largest)'],
          trap: ['largest = 0', 'Starting at 0 breaks if every number is negative. Start with the first item.'] },
        { goal: 'Linear search: display True if "Ali" is in the list.',
          lines: ['names = ["Mia", "Ali", "Zoe"]', 'found = False', 'for name in names:', '    if name == "Ali":', '        found = True', 'print(found)'],
          same: [[0, 1]],
          trap: ['    if name = "Ali":', 'A single = assigns a value. Comparing needs ==.'] },
        { goal: 'Keep asking for the password until it is "cs123", then welcome the user.',
          lines: ['password = ""', 'while password != "cs123":', '    password = input("Password: ")', 'print("Welcome")'],
          trap: ['while password == "cs123":', 'This loop would never run: it must repeat while the password is wrong.'] },
        { goal: 'Display the 7 times table, from 1 x 7 up to 10 x 7.',
          lines: ['for i in range(1, 11):', '    answer = i * 7', '    print(i, "x 7 =", answer)'],
          trap: ['for i in range(10):', 'range(10) gives 0 to 9, so it would start at 0 x 7 and miss 10 x 7.'] },
        { goal: 'Work out and display the average of three test scores.',
          lines: ['total = 0', 'scores = [60, 75, 90]', 'for s in scores:', '    total = total + s', 'average = total / len(scores)', 'print(average)'],
          same: [[0, 1]],
          trap: ['    average = total / len(scores)', 'Inside the loop the average is worked out too early, before every score is added.'] },
        { goal: 'Write a function that returns the area of a rectangle, then display the area of a 3 by 4 rectangle.',
          lines: ['def area(width, height):', '    result = width * height', '    return result', 'print(area(3, 4))'],
          trap: ['    print(result)', 'A function should return its result so the caller can use it.'] },
        { goal: 'Count and display how many vowels are in a word.',
          lines: ['word = "computer"', 'vowels = 0', 'for letter in word:', '    if letter in "aeiou":', '        vowels = vowels + 1', 'print(vowels)'],
          same: [[0, 1]],
          trap: ['    vowels = 0', 'Resetting the count inside the loop wipes it out on every letter.'] },
        { goal: 'Give a grade: A for 70 or more, B for 50 or more, otherwise C.',
          lines: ['mark = int(input("Mark: "))', 'if mark >= 70:', '    print("A")', 'elif mark >= 50:', '    print("B")', 'else:', '    print("C")'],
          trap: ['if mark >= 50:', 'Check the highest grade first, or a mark of 80 would get a B.'] },
        { goal: 'Keep asking for a number until it is between 1 and 10.',
          lines: ['num = int(input("1 to 10: "))', 'while num < 1 or num > 10:', '    print("Out of range")', '    num = int(input("1 to 10: "))', 'print("Thanks")'],
          trap: ['while num < 1 and num > 10:', 'No number is below 1 AND above 10 at once, so the check never runs. Use or.'] },
        { goal: 'Display each name in the list with its position, starting from 1.',
          lines: ['names = ["Sam", "Lee", "Ana"]', 'for i in range(len(names)):', '    print(i + 1, names[i])'],
          trap: ['    print(i, names[i])', 'Indexes start at 0, so add 1 to number the names from 1.'] },
        { goal: 'Swap the values of a and b using a temporary variable.',
          lines: ['a = 5', 'b = 9', 'temp = a', 'a = b', 'b = temp', 'print(a, b)'],
          same: [[0, 1]],
          trap: ['b = a', 'By now a holds 9, so b would get 9 too. Use temp, which still holds the old a.'] },
        { goal: 'Read a text file and display it line by line, then close it.',
          lines: ['file = open("names.txt", "r")', 'for line in file:', '    print(line.strip())', 'file.close()'],
          trap: ['file = open("names.txt", "w")', 'Mode "w" opens the file for writing and wipes it. Use "r" to read.'] },
        { goal: 'Do one pass of a bubble sort: swap neighbours that are in the wrong order.',
          lines: ['items = [5, 1, 4, 2]', 'for i in range(len(items) - 1):', '    if items[i] > items[i + 1]:', '        temp = items[i]', '        items[i] = items[i + 1]', '        items[i + 1] = temp', 'print(items)'],
          trap: ['for i in range(len(items)):', 'The last i would compare with items[i + 1], which is past the end of the list.'] },
        { goal: 'Add up only the even numbers in a list.',
          lines: ['values = [3, 8, 5, 6]', 'total = 0', 'for v in values:', '    if v % 2 == 0:', '        total = total + v', 'print(total)'],
          same: [[0, 1]],
          trap: ['    if v / 2 == 0:', '/ divides. % (MOD) gives the remainder, which is 0 for even numbers.'] },
        { goal: 'Write a procedure that greets someone by name, then greet Ana and Ben.',
          lines: ['def greet(name):', '    print("Hello", name)', 'greet("Ana")', 'greet("Ben")'],
          same: [[2, 3]],
          trap: ['def greet():', 'The procedure needs a parameter to receive the name.'] },
        { goal: 'Ask for 3 numbers and display their total.',
          lines: ['total = 0', 'for i in range(3):', '    n = int(input("Number: "))', '    total = total + n', 'print(total)'],
          trap: ['    n = input("Number: ")', 'input() gives a string. Without int() the numbers can\'t be added.'] },
        { goal: 'Display "Fizz" for multiples of 3 from 1 to 10, and the number otherwise.',
          lines: ['for n in range(1, 11):', '    if n % 3 == 0:', '        print("Fizz")', '    else:', '        print(n)'],
          trap: ['    if n % 3 == 1:', 'A multiple of 3 leaves a remainder of 0, not 1.'] }
    ];

    // Which line numbers may go in slot p
    const allowedAt = (prog, p, placed) => {
        const ok = new Set([p]);
        (prog.same || []).forEach(gr => { if (gr.includes(p)) gr.forEach(k => { if (!placed.includes(k)) ok.add(k); }); });
        // Identical lines are interchangeable too
        prog.lines.forEach((t, k) => { if (t === prog.lines[p] && !placed.includes(k)) ok.add(k); });
        return ok;
    };

    const codeLine = (text) => {
        const m = /^( *)(.*)$/.exec(text);
        const pad = m[1].length / 4;
        return `<span class="cs-indent" style="--in:${pad}"></span><code>${esc(m[2])}</code>`;
    };

    const paint = (g) => {
        const r = g.data.r;
        const built = g.stage.querySelector('.cs-built');
        const pile = g.stage.querySelector('.cs-pile');
        if (!built || !pile) return;
        built.innerHTML = r.placed.map((k, n) => `<li class="cs-line placed${n === r.placed.length - 1 && r.justPlaced ? ' pop' : ''}"><span class="cs-ln">${n + 1}</span>${codeLine(r.prog.lines[k])}</li>`).join('')
            + (r.placed.length < r.prog.lines.length ? `<li class="cs-line slot"><span class="cs-ln">${r.placed.length + 1}</span><span class="cs-slot-hint">${r.placed.length ? 'next line?' : 'first line?'}</span></li>` : '');
        let key = 0;
        pile.innerHTML = r.pile.map((tile, n) => {
            if (tile.used) return '';
            key++;
            return `<button type="button" class="cs-tile${tile.bad ? ' gone' : ''}" data-tile="${n}" ${tile.bad ? 'disabled' : ''}>${key <= 9 ? `<kbd>${key}</kbd>` : ''}${codeLine(tile.text)}</button>`;
        }).join('');
        r.keys = r.pile.map((t, n) => (!t.used ? n : -1)).filter(n => n >= 0);
        g.stage.querySelector('.cs-slips').innerHTML = Array.from({ length: SLIPS + 1 }, (_, i) => `<i class="${i < r.slips ? 'used' : ''}" aria-hidden="true"></i>`).join('')
            + `<span>${SLIPS + 1 - r.slips} slip${SLIPS + 1 - r.slips === 1 ? '' : 's'} left</span>`;
    };

    const pickTile = (g, n) => {
        const r = g.data.r;
        if (!r || r.done || g.locked) return;
        const tile = r.pile[n];
        if (!tile || tile.used || tile.bad) return;
        const p = r.placed.length;
        const ok = tile.k !== null && allowedAt(r.prog, p, r.placed).has(tile.k);
        const btn = g.stage.querySelector(`[data-tile="${n}"]`);
        if (ok) {
            tile.used = true;
            r.placed.push(tile.k);
            r.justPlaced = true;
            paint(g);
            try { if (typeof SoundFX !== 'undefined') SoundFX.play('click'); } catch (e) { /* optional */ }
            if (r.placed.length === r.prog.lines.length) {
                r.done = true;
                const pts = 90 + r.prog.lines.length * 12 - r.slips * 30;
                g.win({ points: Math.max(40, pts), note: r.slips ? 'Program fixed! It runs.' : '✨ Perfect build, no slips!', delay: 1600 });
            }
            return;
        }
        r.slips++;
        const isTrap = tile.k === null;
        if (isTrap) tile.bad = true;
        if (btn) { btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 400); }
        try { if (typeof SoundFX !== 'undefined') SoundFX.play('wrong'); } catch (e) { /* optional */ }
        const hint = isTrap ? `🪤 Trap line! ${esc(r.prog.trap[1])}` : 'Not that one yet. Which line has to come next?';
        if (r.slips > SLIPS) {
            r.done = true;
            g.lose({
                chosen: tile.text,
                note: isTrap ? hint : 'Out of slips.',
                explain: `<div class="cs-answer"><b>The program:</b><pre>${r.prog.lines.map(esc).join('\n')}</pre></div>`
            });
        } else {
            paint(g);
            g.feedback(`<div class="pz-fb-main"><span class="pz-fb-ico" aria-hidden="true">!</span><span>${hint}</span></div>`, 'bad');
        }
    };

    const game = PuzzleKit.create({
        id: 'code-shuffle-modal',
        key: 'code-shuffle',
        title: 'Code Shuffle',
        icon: '🧩',
        color: '#facc15',
        tagline: 'A Python program has been shuffled. Put the lines back in the right order.',
        howTo: [
            'Read what the program should do, then tap the lines <b>in order</b>, first line first.',
            'From level 3 a <b>trap line</b> with a classic bug hides in the pile. Picking it explains the bug.',
            'You have two slips per program. Build it with none for the most points.'
        ],
        keys: '1-9 pick a line',
        touch: 'Tap the lines in order',
        levelEvery: 3,
        levelName: (level) => (level === 3 ? '🪤 Level 3: trap lines appear!' : `⬆️ Level ${level}`),
        learn: () => (typeof NOTES !== 'undefined' && NOTES.programming ? { topic: 'programming', label: 'programming' } : null),
        setup: (g) => {
            g.data.pool = g.shuffle(PROGRAMS.slice());
            g.data.i = 0;
        },
        round: (g) => {
            const d = g.data;
            if (d.i >= d.pool.length) { g.shuffle(d.pool); d.i = 0; }
            const prog = d.pool[d.i++];
            const pile = prog.lines.map((text, k) => ({ text, k }));
            if (g.level >= 3 && prog.trap) pile.push({ text: prog.trap[0], k: null });
            g.shuffle(pile);
            d.r = { prog, pile, placed: [], slips: 0, done: false };
            g.q = { id: `cs:${prog.goal}`, topic: 'programming', generated: true, question: prog.goal, correctText: prog.lines.join('\n'), explanation: prog.trap ? prog.trap[1] : '' };
            g.prompt(`<div class="cs-ask">${esc(prog.goal)}</div>`);
            g.stage.innerHTML = `
                <div class="cs-board">
                    <div class="cs-col">
                        <div class="cs-head"><span>Your program</span><span class="cs-slips"></span></div>
                        <ol class="cs-built" aria-live="polite"></ol>
                    </div>
                    <div class="cs-col">
                        <div class="cs-head"><span>Lines</span></div>
                        <div class="cs-pile"></div>
                    </div>
                </div>`;
            paint(g);
            g.stage.querySelector('.cs-pile').addEventListener('click', (e) => {
                const b = e.target.closest('[data-tile]');
                if (b) pickTile(g, Number(b.dataset.tile));
            });
            g.startTimer(Math.max(25, 30 + prog.lines.length * 6 - (g.level - 1) * 3));
        },
        onKey: (g, e) => {
            const r = g.data.r;
            const n = Number(e.key);
            if (r && n >= 1 && n <= 9 && r.keys && r.keys[n - 1] !== undefined) {
                e.preventDefault();
                pickTile(g, r.keys[n - 1]);
            }
        },
        timeout: (g) => {
            const r = g.data.r;
            if (r) r.done = true;
            g.lose({
                chosen: 'Ran out of time',
                note: '⏰ Out of time!',
                explain: r ? `<div class="cs-answer"><b>The program:</b><pre>${r.prog.lines.map(esc).join('\n')}</pre></div>` : ''
            });
        }
    });

    return { open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state, PROGRAMS };
})();
