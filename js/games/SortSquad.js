/**
 * SortSquad.js - sort each item into the right group
 *
 * One card at a time: is it an input or an output device, lossy or lossless,
 * a virus or a worm, an integer or a string? Pick the right bin before the
 * timer runs out. Sets change every few cards and each wrong answer explains
 * why. Original content written for CS Master Pro (Edexcel International GCSE 4CP0).
 */
const SortSquad = (() => {
    'use strict';

    const esc = PuzzleKit.esc;
    const PER_SET = 5;

    // [text, bin, why (shown when it's missed)]
    const SETS = [
        {
            id: 'devices', topic: 'computers', title: 'Input, output or storage?', bins: ['Input', 'Output', 'Storage'],
            items: [
                ['Keyboard', 0, 'You type into it: data goes in to the computer.'], ['Microphone', 0, 'It turns sound into data for the computer.'],
                ['Scanner', 0, 'It turns a paper page into data.'], ['Barcode reader', 0, 'It reads the code and sends it in.'],
                ['Webcam', 0, 'It captures images and sends them in.'], ['Temperature sensor', 0, 'Sensors measure the real world and send readings in.'],
                ['Printer', 1, 'It puts data out onto paper.'], ['Speaker', 1, 'It turns data into sound for you.'],
                ['Projector', 1, 'It shows the computer\'s output on a wall.'], ['3D printer', 1, 'It makes an object from the computer\'s data.'],
                ['Motor (actuator)', 1, 'Actuators turn signals into movement: an output.'], ['Monitor', 1, 'It displays output.'],
                ['Solid state drive (SSD)', 2, 'It keeps data when the power is off.'], ['Hard disk drive', 2, 'It stores data magnetically.'],
                ['USB flash drive', 2, 'Portable storage using flash memory.'], ['SD card', 2, 'Small flash storage, e.g. in cameras.'],
                ['Blu-ray disc', 2, 'Optical storage read by a laser.']
            ]
        },
        {
            id: 'memory', topic: 'computers', title: 'Primary or secondary storage?', bins: ['Primary', 'Secondary'],
            items: [
                ['RAM', 0, 'RAM is main memory the CPU can reach directly.'], ['ROM', 0, 'ROM is primary memory that holds the start-up instructions.'],
                ['Cache', 0, 'Cache is tiny, fast primary memory next to the CPU.'], ['Hard disk drive', 1, 'It\'s long-term storage: secondary.'],
                ['Solid state drive', 1, 'It\'s long-term, non-volatile storage: secondary.'], ['Magnetic tape', 1, 'Used for backups: secondary storage.'],
                ['DVD', 1, 'Optical discs are secondary storage.'], ['USB memory stick', 1, 'Removable secondary storage.'],
                ['Holds the programs running right now', 0, 'That\'s RAM, which is primary memory.'],
                ['Keeps your files when the computer is off for a month', 1, 'Long-term storage is secondary.']
            ]
        },
        {
            id: 'compress', topic: 'data', title: 'Lossy or lossless compression?', bins: ['Lossy', 'Lossless'],
            items: [
                ['Removes detail people are unlikely to notice', 0, 'Throwing data away for good is lossy.'],
                ['The original file can be rebuilt exactly', 1, 'Nothing is lost, so it\'s lossless.'],
                ['Run-length encoding (RLE)', 1, 'RLE stores runs (value + count), so it can be undone exactly.'],
                ['MP3 music', 0, 'MP3 removes sounds you are unlikely to hear.'], ['JPEG photos', 0, 'JPEG throws away some colour detail.'],
                ['A program\'s source code', 1, 'Losing a single character could break the program.'],
                ['A ZIP folder of documents', 1, 'ZIP files unzip to exactly the original files.'],
                ['Streaming a film at lower quality', 0, 'Lower quality means data has been removed.'],
                ['A medical scan where every detail matters', 1, 'No detail may be lost, so lossless.'],
                ['Usually makes the file much smaller', 0, 'Lossy can shrink files more because it throws data away.'],
                ['PNG images', 1, 'PNG is a lossless image format.']
            ]
        },
        {
            id: 'malware', topic: 'networks', title: 'Which kind of malware?', bins: ['Virus', 'Worm', 'Trojan', 'Ransomware'],
            items: [
                ['Attaches itself to a file and spreads when that file is run', 0, 'A virus needs a host file.'],
                ['Copies itself across a network with no host file', 1, 'Worms spread on their own.'],
                ['Pretends to be useful software so you install it', 2, 'Like the wooden horse, a Trojan hides inside something you want.'],
                ['Encrypts your files and demands payment', 3, 'Ransomware holds files to ransom.'],
                ['Needs a user to open an infected program', 0, 'Viruses rely on the infected file being run.'],
                ['Slows a network by using up bandwidth as it spreads', 1, 'Worms replicate so fast they clog networks.'],
                ['A "free game" download that secretly opens a back door', 2, 'It looks harmless but isn\'t: a Trojan.'],
                ['Shows a countdown: pay, or lose your files', 3, 'That\'s ransomware pressure.']
            ]
        },
        {
            id: 'types', topic: 'programming', title: 'Which data type?', bins: ['Integer', 'Real (float)', 'String', 'Boolean'],
            items: [
                ['42', 0, 'A whole number: integer.'], ['-7', 0, 'Negative whole numbers are integers too.'],
                ['3.14', 1, 'It has a decimal part: real.'], ['100.0', 1, 'The .0 makes it a real (float).'],
                ['"Hello"', 2, 'Text in quotes is a string.'], ['"42"', 2, 'Trap! In quotes, 42 is text: a string.'],
                ['True', 3, 'True and False are Boolean.'], ['"True"', 2, 'Trap! In quotes it\'s a string, not a Boolean.'],
                ['A phone number like 07700 900123', 2, 'Store it as a string: you never do maths on it and the leading 0 matters.'],
                ['The number of students in a class', 0, 'You can\'t have half a student: integer.'],
                ['A price like £4.99', 1, 'Prices need decimals: real.'],
                ['Whether a user is logged in', 3, 'Yes or no: Boolean.'],
                ['The average of some test scores', 1, 'Averages usually have decimals: real.'],
                ['A postcode', 2, 'Letters and numbers together: string.']
            ]
        },
        {
            id: 'validation', topic: 'programming', title: 'Which validation check?', bins: ['Range', 'Length', 'Presence', 'Type'],
            items: [
                ['Age must be between 11 and 18', 0, 'Between a lowest and highest value: range check.'],
                ['Password must have at least 8 characters', 1, 'Counting characters: length check.'],
                ['The username box can\'t be left empty', 2, 'Something must be entered: presence check.'],
                ['Quantity must be a whole number', 3, 'The kind of data: type check.'],
                ['A mark out of 100 can\'t be 105', 0, 'Above the top limit: range check.'],
                ['Surname must be filled in before saving', 2, 'Not blank: presence check.'],
                ['A PIN must be exactly 4 digits long', 1, 'Exact number of characters: length check.'],
                ['Height must be a number, not text', 3, 'Number vs text: type check.'],
                ['Month must be from 1 to 12', 0, 'Lowest 1, highest 12: range check.']
            ]
        },
        {
            id: 'tcpip', topic: 'networks', title: 'Which TCP/IP layer?', bins: ['Application', 'Transport', 'Internet', 'Link'],
            items: [
                ['HTTP', 0, 'Web protocols are application layer.'], ['HTTPS', 0, 'Secure web browsing: application layer.'],
                ['FTP', 0, 'File transfer is an application protocol.'], ['SMTP', 0, 'Sending email: application layer.'],
                ['IMAP', 0, 'Fetching email: application layer.'], ['TCP', 1, 'TCP is the transport protocol.'],
                ['UDP', 1, 'UDP is a transport protocol too (faster, no checks).'],
                ['Splits data into packets and numbers them', 1, 'Transport splits the data and adds sequence numbers.'],
                ['Checks every packet arrived and asks again for missing ones', 1, 'Reliable delivery is TCP\'s job, at the transport layer.'],
                ['IP', 2, 'IP is the internet layer protocol.'],
                ['Adds the source and destination IP addresses', 2, 'Addressing and routing: internet layer.'],
                ['Routes packets between networks', 2, 'Routers work at the internet layer.'],
                ['Ethernet', 3, 'The physical network: link layer.'], ['Wi-Fi', 3, 'Wireless connections are link layer.'],
                ['Uses MAC addresses to reach the next device', 3, 'MAC addressing is the link layer.']
            ]
        },
        {
            id: 'lanwan', topic: 'networks', title: 'LAN or WAN?', bins: ['LAN', 'WAN'],
            items: [
                ['Covers one building or site', 0, 'Local area network.'], ['Spans cities or countries', 1, 'Wide area network.'],
                ['The internet', 1, 'The internet is the biggest WAN.'], ['A school\'s network', 0, 'One site: LAN.'],
                ['Usually owned by the organisation that uses it', 0, 'LAN hardware is owned locally.'],
                ['Often uses lines rented from telecoms companies', 1, 'WANs rent long-distance links.'],
                ['A home network', 0, 'One home: LAN.'], ['Links a company\'s offices in London and Madrid', 1, 'Between countries: WAN.']
            ]
        },
        {
            id: 'translators', topic: 'computers', title: 'Compiler, interpreter or assembler?', bins: ['Compiler', 'Interpreter', 'Assembler'],
            items: [
                ['Translates the whole program into machine code in one go', 0, 'All at once: compiler.'],
                ['Translates and runs one line at a time', 1, 'Line by line: interpreter.'],
                ['Turns assembly language into machine code', 2, 'Assembly → assembler.'],
                ['Makes an executable file that runs without the source code', 0, 'Compilers produce a stand-alone executable.'],
                ['Stops at the line with the error, which helps debugging', 1, 'Interpreters stop where the error is.'],
                ['Reports all the errors after translating the whole program', 0, 'Compilers list errors at the end.'],
                ['Is needed every time the program runs', 1, 'No executable is made, so the interpreter runs each time.'],
                ['Translates mnemonics like LDA and ADD', 2, 'Mnemonics are assembly language.']
            ]
        },
        {
            id: 'topology', topic: 'networks', title: 'Which network topology?', bins: ['Star', 'Bus', 'Mesh', 'Ring'],
            items: [
                ['Every device connects to one central switch', 0, 'Central switch: star.'],
                ['If the central switch fails, the whole network stops', 0, 'The weak point of a star.'],
                ['All devices share one backbone cable', 1, 'One shared cable: bus.'],
                ['Needs a terminator at each end of the cable', 1, 'Bus cables need terminators.'],
                ['Data collisions are likely when traffic is heavy', 1, 'Everyone shares one cable, so a bus gets collisions.'],
                ['Each device links to several others, so there are many routes', 2, 'Many routes: mesh.'],
                ['Very reliable, but costs a lot in cabling', 2, 'All those links make a mesh expensive.'],
                ['Each device connects to exactly two others in a loop', 3, 'A loop: ring.']
            ]
        },
        {
            id: 'constructs', topic: 'problem-solving', title: 'Sequence, selection or iteration?', bins: ['Sequence', 'Selection', 'Iteration'],
            items: [
                ['IF score > 50 THEN', 1, 'Choosing a path: selection.'], ['FOR i = 1 TO 10', 2, 'Repeating: iteration.'],
                ['WHILE answer ≠ "yes"', 2, 'Repeats while a condition is true: iteration.'],
                ['Steps run one after another, in order', 0, 'That\'s sequence.'], ['ELSE', 1, 'Part of a decision: selection.'],
                ['REPEAT … UNTIL', 2, 'A loop: iteration.'], ['elif in Python', 1, 'Another branch of a decision: selection.'],
                ['Repeating a block of code', 2, 'Iteration.'], ['Choosing between two options', 1, 'Selection.']
            ]
        },
        {
            id: 'issues', topic: 'bigger-picture', title: 'Legal, ethical or environmental?', bins: ['Legal', 'Ethical', 'Environmental'],
            items: [
                ['Old phones dumped in landfill', 2, 'E-waste harms the environment.'],
                ['Copying software without a licence', 0, 'It breaks copyright law.'],
                ['Logging into someone else\'s account without permission', 0, 'Unauthorised access is against the law.'],
                ['Data centres using huge amounts of electricity', 2, 'Energy use is an environmental issue.'],
                ['Letting an AI decide who gets a job', 1, 'Is it fair? That\'s ethics.'],
                ['Mining rare metals to make devices', 2, 'Mining damages land and uses resources.'],
                ['Keeping customers\' personal data longer than needed', 0, 'Data protection law limits how long data is kept.'],
                ['Robots replacing factory workers', 1, 'Effects on people and jobs: ethical.'],
                ['An employer reading staff messages', 1, 'Privacy is an ethical question.']
            ]
        }
    ];

    const topicOf = (g) => (g.opts && g.opts.topic) || (typeof GameJuice !== 'undefined' ? GameJuice.topic() : null);
    const setsFor = (topic) => {
        const list = topic ? SETS.filter(s => s.topic === topic) : SETS;
        return list.length ? list : SETS;
    };

    const nextItem = (g) => {
        const d = g.data;
        if (!d.set || d.left <= 0) {
            const choices = d.sets.filter(s => s !== d.set);
            d.set = g.pick(choices.length ? choices : d.sets);
            d.left = PER_SET;
            d.bag = g.shuffle(d.set.items.slice());
        }
        if (!d.bag.length) d.bag = g.shuffle(d.set.items.slice());
        d.left--;
        return d.bag.pop();
    };

    const decide = (g, bin) => {
        const r = g.data.r;
        if (!r || g.locked || r.done) return;
        r.done = true;
        const { set, item } = r;
        const right = item[1];
        const ok = bin === right;
        g.stage.querySelectorAll('[data-bin]').forEach(b => {
            const i = Number(b.dataset.bin);
            b.disabled = true;
            if (i === right) b.classList.add('correct');
            else if (i === bin) b.classList.add('wrong');
        });
        const card = g.stage.querySelector('.sq-card');
        if (card) card.classList.add(ok ? 'good' : 'bad');
        const el = g.stage.querySelector(`[data-bin="${bin}"]`);
        if (ok) {
            g.win({ points: 60 + (g.level - 1) * 6, el, note: `${esc(set.bins[right])}. ${esc(item[2])}`, delay: 900 });
        } else {
            g.lose({
                el,
                chosen: bin < 0 ? 'No answer in time' : set.bins[bin],
                note: `${bin < 0 ? '⏰ Too slow! ' : ''}It's <b>${esc(set.bins[right])}</b>.`,
                explain: esc(item[2])
            });
        }
    };

    const game = PuzzleKit.create({
        id: 'sort-squad-modal',
        key: 'sort-squad',
        title: 'Sort Squad',
        icon: '🗂️',
        color: '#2dd4bf',
        tagline: 'Input or output? Lossy or lossless? Virus or worm? Sort each card into the right bin.',
        howTo: [
            'A card appears with a device, a fact or a piece of code. Put it in the right <b>bin</b>.',
            'The bins change every few cards: devices, storage, compression, malware, data types, validation, networks and more.',
            'Miss one and you see why, so it sticks next time. The timer gets shorter every level.'
        ],
        keys: '1-4 pick a bin',
        touch: 'Tap a bin',
        levelEvery: 5,
        levelName: (level) => `⬆️ Level ${level}: less time!`,
        learn: (g) => {
            const set = g.data && g.data.set;
            const t = set ? set.topic : topicOf(g);
            if (!t || typeof NOTES === 'undefined' || !NOTES[t]) return null;
            const info = typeof getTopicById === 'function' ? getTopicById(t) : null;
            return { topic: t, label: info ? info.name.toLowerCase() : 'this topic' };
        },
        subtitle: (g) => {
            const t = topicOf(g);
            if (!t || !SETS.some(s => s.topic === t) || typeof GameJuice === 'undefined') return '';
            try { return `Cards from: ${GameJuice.topicLabel(t).replace(/^[^A-Za-z]+/, '')}`; } catch (e) { return ''; }
        },
        setup: (g) => {
            g.data.sets = setsFor(topicOf(g));
            g.data.set = null;
            g.data.left = 0;
        },
        round: (g) => {
            const item = nextItem(g);
            const set = g.data.set;
            g.data.r = { set, item, done: false };
            g.q = { id: `sq:${set.id}:${item[0]}`, topic: set.topic, generated: true, question: `${set.title} ${item[0]}`, correctText: set.bins[item[1]], explanation: item[2] };
            g.prompt(`<div class="sq-ask">${esc(set.title)}</div>`);
            g.stage.innerHTML = `
                <div class="sq-board">
                    <div class="sq-card" tabindex="-1"><span class="sq-card-text">${esc(item[0])}</span></div>
                    <div class="sq-bins sq-bins-${set.bins.length}">
                        ${set.bins.map((b, i) => `<button type="button" class="pz-opt sq-bin" data-bin="${i}"><kbd>${i + 1}</kbd><span>${esc(b)}</span></button>`).join('')}
                    </div>
                </div>`;
            g.stage.querySelectorAll('[data-bin]').forEach(b => b.addEventListener('click', () => decide(g, Number(b.dataset.bin))));
            g.startTimer(Math.max(4.5, 10 - (g.level - 1) * 0.7));
        },
        onKey: (g, e) => {
            const r = g.data.r;
            const n = Number(e.key);
            if (r && n >= 1 && n <= r.set.bins.length) { e.preventDefault(); decide(g, n - 1); }
        },
        timeout: (g) => decide(g, -1)
    });

    return { open: game.open, close: game.close, isOpen: game.isOpen, _state: game._state, SETS };
})();
