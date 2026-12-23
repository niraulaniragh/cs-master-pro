/**
 * MysteryTerm.js - guess the key term from the clues
 *
 * A key term hides behind three clues, from vague to almost a giveaway. Guess
 * after the first clue for the most points, or ask for another clue to play
 * safe. Recalling a word from its meaning is exactly what exam definitions
 * need. Original clues written for CS Master Pro (Edexcel International GCSE 4CP0).
 */
const MysteryTerm = (() => {
    'use strict';

    const esc = PuzzleKit.esc;
    const POINTS = [150, 100, 60];

    // group: terms in the same group are used as each other's wrong answers
    const TERMS = [
        // ---- the computer ----
        ['computers', 'cpu', 'RAM', ['I\'m a type of primary memory.', 'I\'m volatile: I forget everything when the power goes off.', 'I hold the programs and data being used right now.']],
        ['computers', 'cpu', 'ROM', ['I\'m a type of primary memory.', 'I\'m non-volatile and usually can\'t be changed.', 'I store the start-up instructions the computer runs when it\'s switched on.']],
        ['computers', 'cpu', 'Cache', ['I\'m very small, but very fast.', 'I sit on or right next to the CPU.', 'I keep copies of the data and instructions the CPU uses most often.']],
        ['computers', 'cpu', 'Clock speed', ['I\'m measured in hertz.', 'Push me higher and the CPU gets hotter.', 'I\'m how many fetch-decode-execute cycles the CPU can do each second.']],
        ['computers', 'cpu', 'ALU', ['I\'m part of the CPU.', 'I compare values to decide if something is true or false.', 'I do the arithmetic and logic operations.']],
        ['computers', 'cpu', 'Control unit', ['I\'m part of the CPU.', 'I send signals that tell the other parts what to do, and when.', 'I decode instructions and manage the fetch-decode-execute cycle.']],
        ['computers', 'cpu', 'Embedded system', ['I\'m a computer, but you might not notice me.', 'I\'m built into a bigger device.', 'I do one dedicated job, like running a washing machine.']],
        ['computers', 'cpu', 'Operating system', ['I\'m software, and I start before any app.', 'I manage memory, files and the processor\'s time.', 'Windows, macOS and Android are examples of me.']],
        ['computers', 'cpu', 'Virtual memory', ['I only help when things get full.', 'I borrow space from secondary storage.', 'I act as extra RAM, but I make the computer slower.']],
        ['computers', 'cpu', 'Solid state drive', ['I\'m secondary storage.', 'I have no moving parts.', 'I store data in flash memory and I\'m faster than a hard disk.']],
        ['computers', 'cpu', 'Compiler', ['I\'m a translator.', 'I make an executable file.', 'I translate the whole high-level program into machine code in one go.']],
        ['computers', 'cpu', 'Interpreter', ['I\'m a translator.', 'You need me every time the program runs.', 'I translate and run a program one line at a time.']],
        // ---- data ----
        ['data', 'data', 'Binary', ['I only have two digits.', 'Every image, sound and program is stored as me.', 'I\'m base 2.']],
        ['data', 'data', 'Hexadecimal', ['Programmers use me as a shorthand.', 'One of my digits stands for exactly four bits.', 'I use the digits 0-9 and the letters A-F.']],
        ['data', 'data', 'Overflow', ['I\'m an error.', 'I can happen when two binary numbers are added.', 'The result is too big to fit in the bits available.']],
        ['data', 'data', 'ASCII', ['I\'m a character set.', 'I use 7 bits for each character.', 'I give the letter "A" the code 65.']],
        ['data', 'data', 'Unicode', ['I\'m a character set.', 'I use more bits per character than my older cousin.', 'I can represent characters from almost every language, and emoji.']],
        ['data', 'data', 'Pixel', ['I\'m tiny.', 'I hold just one colour.', 'I\'m the smallest part of a bitmap image.']],
        ['data', 'data', 'Colour depth', ['I\'m measured in bits.', 'Raise me and image files get bigger.', 'I\'m the number of bits used for the colour of each pixel.']],
        ['data', 'data', 'Sample rate', ['I\'m about sound.', 'I\'m measured in hertz.', 'I\'m how many times per second the sound wave is measured.']],
        ['data', 'data', 'Lossy compression', ['I make files smaller.', 'MP3 and JPEG files use me.', 'I throw some data away for good.']],
        ['data', 'data', 'Run-length encoding', ['I make files smaller without losing anything.', 'I work best when the same value repeats a lot.', 'I store each value with the number of times it repeats in a row.']],
        ['data', 'data', 'Two\'s complement', ['I\'m a way of writing binary numbers.', 'My most significant bit has a negative place value.', 'I let binary show negative whole numbers.']],
        ['data', 'data', 'Logical shift', ['I move bits.', 'Move me one place left and the number doubles.', 'Bits drop off one end and 0s come in at the other.']],
        // ---- networks and security ----
        ['networks', 'net', 'Router', ['I\'m a piece of network hardware.', 'I read IP addresses.', 'I forward packets between different networks.']],
        ['networks', 'net', 'IP address', ['I\'m a number.', 'I can change when a device joins a different network.', 'I identify a device on a network so packets can find it.']],
        ['networks', 'net', 'MAC address', ['I\'m written in hexadecimal.', 'I\'m set when the network card is made.', 'I uniquely identify a network interface card.']],
        ['networks', 'net', 'Protocol', ['I\'m a set of rules.', 'Two devices must both follow me to understand each other.', 'HTTP, TCP and SMTP are examples of me.']],
        ['networks', 'net', 'Packet switching', ['I\'m how data travels across the internet.', 'I split data into small pieces that can take different routes.', 'The pieces are put back in order when they arrive.']],
        ['networks', 'net', 'Encryption', ['I protect data.', 'Without the key, I look like nonsense.', 'I scramble data so only the intended reader can understand it.']],
        ['networks', 'net', 'Firewall', ['I can be hardware or software.', 'I check traffic against a set of rules.', 'I block unauthorised data coming into or leaving a network.']],
        ['networks', 'net', 'Phishing', ['I\'m a social engineering trick.', 'I usually arrive by email or text message.', 'I pretend to be a trusted company to steal your passwords.']],
        ['networks', 'net', 'Bandwidth', ['I\'m measured in bits per second.', 'Video calls need a lot of me.', 'I\'m the amount of data that can be sent in a given time.']],
        ['networks', 'net', 'DNS', ['I\'m a kind of server.', 'You use me every time you type a web address.', 'I turn domain names into IP addresses.']],
        // ---- problem solving and programming ----
        ['problem-solving', 'prog', 'Algorithm', ['I\'m not code yet, but I can become code.', 'I can be written as a flowchart or in pseudocode.', 'I\'m a precise set of steps that solves a problem.']],
        ['problem-solving', 'prog', 'Decomposition', ['I\'m a thinking skill.', 'I make big problems feel small.', 'I break a problem down into smaller sub-problems.']],
        ['problem-solving', 'prog', 'Abstraction', ['I\'m a thinking skill.', 'An underground train map uses me.', 'I remove unnecessary detail so you can focus on what matters.']],
        ['problem-solving', 'prog', 'Linear search', ['I\'m a searching algorithm.', 'The list doesn\'t need to be sorted for me.', 'I check each item in turn, starting at the first.']],
        ['problem-solving', 'prog', 'Binary search', ['I\'m a searching algorithm.', 'The list must be sorted before I can work.', 'I keep halving the list by checking the middle item.']],
        ['problem-solving', 'prog', 'Bubble sort', ['I\'m a sorting algorithm.', 'I make several passes through the list.', 'I compare neighbouring items and swap them if they\'re in the wrong order.']],
        ['problem-solving', 'prog', 'Merge sort', ['I\'m a sorting algorithm.', 'I\'m usually much faster than bubble sort on big lists.', 'I split the list into single items, then merge them back in order.']],
        ['problem-solving', 'prog', 'Trace table', ['I\'m a table.', 'I help you find logic errors.', 'I record the value of each variable, line by line, as an algorithm runs.']],
        ['programming', 'prog', 'Variable', ['I have a name and a value.', 'My value can change while the program runs.', 'I\'m a named location in memory.']],
        ['programming', 'prog', 'Constant', ['I have a name and a value.', 'Programmers use me for things like VAT_RATE.', 'My value can\'t change while the program runs.']],
        ['programming', 'prog', 'Array', ['I\'m a data structure.', 'I hold many items under one name.', 'You reach my items with an index that starts at 0.']],
        ['programming', 'prog', 'Function', ['I\'m a subprogram.', 'You can call me as many times as you like.', 'I always return a value to the code that called me.']],
        ['programming', 'prog', 'Procedure', ['I\'m a subprogram.', 'I can take parameters.', 'I do a job but don\'t return a value.']],
        ['programming', 'prog', 'Iteration', ['I\'m one of the three building blocks of every program.', 'FOR and WHILE use me.', 'I repeat a block of instructions.']],
        ['programming', 'prog', 'Syntax error', ['I\'m a mistake.', 'I stop the program from being translated.', 'I break the rules of the language, like a missing bracket.']],
        ['programming', 'prog', 'Logic error', ['I\'m a mistake.', 'The program still runs.', 'I make the program give the wrong result.']],
        // ---- the bigger picture ----
        ['bigger-picture', 'impact', 'Cloud storage', ['I\'m a kind of storage.', 'You can reach me from any device with an internet connection.', 'Your files are kept on someone else\'s servers.']],
        ['bigger-picture', 'impact', 'Open-source software', ['I\'m software.', 'Anyone can read the code that made me.', 'Users may change my source code and share it.']],
        ['bigger-picture', 'impact', 'E-waste', ['I\'m a problem for the planet.', 'I can contain toxic metals like lead and mercury.', 'I\'m old electronic devices that have been thrown away.']],
        ['bigger-picture', 'impact', 'Digital divide', ['I\'m a gap.', 'I can be between rich and poor, or towns and the countryside.', 'I\'m the gap between people who have access to technology and those who don\'t.']],
        ['bigger-picture', 'impact', 'Proprietary software', ['I\'m software.', 'You usually pay for a licence to use me.', 'My source code is kept secret by the company that owns me.']]
    ].map(([topic, group, term, clues]) => ({ topic, group, term, clues }));

    const topicOf = (g) => (g.opts && g.opts.topic) || (typeof GameJuice !== 'undefined' ? GameJuice.topic() : null);

    const options = (g, entry) => {
        const same = TERMS.filter(t => t.group === entry.group && t.term !== entry.term);
        const rest = TERMS.filter(t => t.group !== entry.group);
        const wrongs = g.shuffle(same.slice()).slice(0, 3);
        while (wrongs.length < 3) wrongs.push(g.pick(rest));
        return g.shuffle([entry.term, ...wrongs.map(t => t.term)]);
    };

    const paintClues = (g) => {
        const r = g.data.r;
        const list = g.stage.querySelector('.mt-clues');
        if (!list) return;
        list.innerHTML = r.entry.clues.map((c, i) => i < r.shown
            ? `<li class="mt-clue on"><span class="mt-n">${i + 1}</span><span>${esc(c)}</span></li>`
            : `<li class="mt-clue"><span class="mt-n">${i + 1}</span><span class="mt-hidden">Clue ${i + 1} is hidden</span></li>`).join('');
        const more = g.stage.querySelector('[data-more]');
        if (more) {
            more.disabled = r.shown >= 3 || r.done;
            more.innerHTML = r.shown >= 3 ? 'No more clues' : `Another clue <small>(worth ${POINTS[r.shown]} instead of ${POINTS[r.shown - 1]})</small> <kbd>Space</kbd>`;
        }
        const worth = g.stage.querySelector('.mt-worth b');
        if (worth) worth.textContent = POINTS[(r.done ? r.shownAtGuess : r.shown) - 1];
    };

    const moreClue = (g) => {
        const r = g.data.r;
        if (!r || r.done || g.locked || r.shown >= 3) return;
        r.shown++;
        paintClues(g);
        try { if (typeof SoundFX !== 'undefined') SoundFX.play('click'); } catch (e) { /* optional */ }
    };

    const guess = (g, i) => {
        const r = g.data.r;
        if (!r || r.done || g.locked) return;
        r.done = true;
        if (i < 0) r.shownAtGuess = r.shown;
        const right = r.opts.indexOf(r.entry.term);
        const ok = i === right;
        g.stage.querySelectorAll('[data-opt]').forEach(b => {
            const k = Number(b.dataset.opt);
            b.disabled = true;
            if (k === right) b.classList.add('correct');
            else if (k === i) b.classList.add('wrong');
        });
        r.shown = 3;
        paintClues(g);
        const el = g.stage.querySelector(`[data-opt="${i}"]`);
        if (ok) {
            const used = r.shownAtGuess;
            g.win({ points: POINTS[used - 1], el, note: used === 1 ? `🧠 First clue! It's <b>${esc(r.entry.term)}</b>.` : `It's <b>${esc(r.entry.term)}</b>.`, delay: 1400 });
        } else {
            g.lose({
                el,
                chosen: i < 0 ? 'No answer in time' : r.opts[i],
                note: `${i < 0 ? '⏰ Too slow! ' : ''}It was <b>${esc(r.entry.term)}</b>.`,
                explain: `Remember it as: <i>${esc(r.entry.clues[2])}</i>`
            });
        }
    };

    const game = PuzzleKit.create({
        id: 'mystery-term-modal',
        key: 'mystery-term',
        title: 'Mystery Term',
        icon: '🕵️',
        color: '#c084fc',
        tagline: 'Three clues hide one key term. Guess early for big points.',
        howTo: [
            'You get the first clue. Know the term? Pick it for <b>150 points</b>.',
            'Not sure? Ask for another clue (100 points), or the last one (60). Clues go from vague to obvious.',
            'Turning a meaning into a word is exactly what exam definitions need.'
        ],
        keys: '1-4 guess · Space another clue',
        touch: 'Tap a term, or tap Another clue',
        levelEvery: 5,
        levelName: (level) => `⬆️ Level ${level}: less time!`,
        learn: (g) => {
            const r = g.data && g.data.r;
            const t = r ? r.entry.topic : topicOf(g);
            if (!t || typeof NOTES === 'undefined' || !NOTES[t]) return null;
            const info = typeof getTopicById === 'function' ? getTopicById(t) : null;
            return { topic: t, label: info ? info.name.toLowerCase() : 'this topic' };
        },
        setup: (g) => {
            const t = topicOf(g);
            const list = t ? TERMS.filter(e => e.topic === t) : TERMS;
            g.data.pool = g.shuffle((list.length >= 6 ? list : TERMS).slice());
            g.data.i = 0;
        },
        round: (g) => {
            const d = g.data;
            if (d.i >= d.pool.length) { g.shuffle(d.pool); d.i = 0; }
            const entry = d.pool[d.i++];
            const opts = options(g, entry);
            d.r = { entry, opts, shown: 1, shownAtGuess: 1, done: false };
            g.q = { id: `mt:${entry.term}`, topic: entry.topic, generated: true, question: entry.clues.join(' '), correctText: entry.term, explanation: entry.clues[2] };
            g.prompt('<div class="mt-ask">Who am I?</div>');
            g.stage.innerHTML = `
                <div class="mt-board">
                    <ol class="mt-clues"></ol>
                    <div class="mt-row">
                        <span class="mt-worth">Worth <b>150</b></span>
                        <button type="button" class="pz-btn mt-more" data-more></button>
                    </div>
                    <div class="pz-options mt-options">
                        ${opts.map((o, i) => `<button type="button" class="pz-opt" data-opt="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}
                    </div>
                </div>`;
            paintClues(g);
            g.stage.querySelector('[data-more]').addEventListener('click', () => moreClue(g));
            g.stage.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
                d.r.shownAtGuess = d.r.shown;
                guess(g, Number(b.dataset.opt));
            }));
            g.startTimer(Math.max(12, 24 - (g.level - 1) * 2));
        },
        onKey: (g, e) => {
            const r = g.data.r;
            if (!r) return;
            const n = Number(e.key);
            if (n >= 1 && n <= 4) { e.preventDefault(); r.shownAtGuess = r.shown; guess(g, n - 1); }
            else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); moreClue(g); }
        },
        timeout: (g) => guess(g, -1)
    });

    return { open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state, TERMS };
})();
