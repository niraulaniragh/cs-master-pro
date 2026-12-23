/**
 * QuestionGen.js - endless calculation drills for the games.
 *
 * Makes fresh multiple-choice questions on the calculation skills of the
 * Edexcel 4CP0 course: binary, hexadecimal, binary addition and overflow,
 * shifts, two's complement, image and sound file sizes, transmission time,
 * units, colour depth, logic expressions, MOD/DIV, the Caesar cipher and
 * ASCII codes. The wrong options are the mistakes students really make
 * (forgetting to divide by 8, reading bits backwards...) and every
 * explanation shows the working, so a wrong answer still teaches the method.
 *
 * Question format matches QUESTIONS: { id, topic, question, options[4],
 * answer, explanation } plus generated: true.
 */
const QuestionGen = (() => {
    'use strict';

    const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };
    const bin8 = (n) => ((n & 255) >>> 0).toString(2).padStart(8, '0');
    const sp = (b) => (b.length === 8 ? `${b.slice(0, 4)} ${b.slice(4)}` : b);
    const b8 = (n) => sp(bin8(n));
    const hex2 = (n) => n.toString(16).toUpperCase().padStart(2, '0');
    const num = (n) => Number(n).toLocaleString('en-GB', { maximumFractionDigits: 2 });
    const placeList = (n) => [128, 64, 32, 16, 8, 4, 2, 1].filter(v => n & v);

    let counter = 0;

    // Turn a correct answer and a list of tempting wrong answers into a 4-option question.
    // How hard each kind of drill is, for games that get harder: 1 easy, 2 medium (the default), 3 hard
    const LEVELS = { binToDen: 1, modDiv: 1, units: 1, ascii: 1, overflow: 3, denToTwos: 3, twosToDen: 3, imageSize: 3, soundSize: 3, transmit: 3 };

    const mcq = (kind, topic, question, correct, wrongs, explanation) => {
        const right = String(correct);
        const options = [right];
        for (const w of wrongs) {
            const s = String(w);
            if (w === null || w === undefined || s === '' || s === 'NaN' || options.includes(s)) continue;
            options.push(s);
            if (options.length === 4) break;
        }
        if (options.length < 4) return null;
        shuffle(options);
        return {
            id: `gen-${kind}-${Date.now().toString(36)}-${++counter}`,
            topic,
            level: LEVELS[kind] || 2,
            question,
            options,
            answer: options.indexOf(right),
            explanation,
            generated: true,
            kind
        };
    };

    // A different 8-bit value made by flipping one bit (a classic slip)
    const flipBit = (n, avoid = []) => {
        for (let tries = 0; tries < 20; tries++) {
            const v = n ^ (1 << ri(0, 7));
            if (v > 0 && v < 256 && !avoid.includes(v)) return v;
        }
        return (n + 1) & 255;
    };
    const reverseBits = (n) => parseInt(bin8(n).split('').reverse().join(''), 2);

    const makers = {
        binToDen: () => {
            const n = ri(17, 254);
            const parts = placeList(n);
            return mcq('binToDen', 'data', `Convert the 8-bit binary number ${b8(n)} to denary.`, n,
                [reverseBits(n), flipBit(n, [n]), flipBit(n, [n]), n + 1, n - 1, n + 2],
                `Add the place values that have a 1 under them: ${parts.join(' + ')} = ${n}.`);
        },

        denToBin: () => {
            const n = ri(17, 254);
            const parts = placeList(n);
            return mcq('denToBin', 'data', `Convert the denary number ${n} to 8-bit binary.`, b8(n),
                [b8(reverseBits(n)), b8(flipBit(n, [n])), b8(flipBit(n, [n])), b8(n + 1), b8(n - 1)],
                `Break ${n} into place values: ${parts.join(' + ')}. Put a 1 under each of those and a 0 everywhere else: ${b8(n)}.`);
        },

        binToHex: () => {
            const n = ri(26, 255);
            const hi = n >> 4, lo = n & 15;
            const h = hex2(n);
            const wrongs = [];
            if (hi >= 10 || lo >= 10) wrongs.push(`${hi}${lo}`); // writing 11 instead of B
            if (hi !== lo) wrongs.push(hex2((lo << 4) | hi)); // nibbles swapped
            wrongs.push(hex2(n ^ 1), hex2(n ^ 16), hex2((n + 17) & 255), hex2((n + 1) & 255));
            return mcq('binToHex', 'data', `Convert the binary number ${b8(n)} to hexadecimal.`, h, wrongs,
                `Split the byte into two nibbles of 4 bits: ${bin8(n).slice(0, 4)} = ${hi}${hi > 9 ? ` = ${h[0]}` : ''} and ${bin8(n).slice(4)} = ${lo}${lo > 9 ? ` = ${h[1]}` : ''}. So the answer is ${h}.`);
        },

        hexToDen: () => {
            const n = ri(26, 255);
            const hi = n >> 4, lo = n & 15;
            const h = hex2(n);
            return mcq('hexToDen', 'data', `What is the hexadecimal number ${h} in denary?`, n,
                [hi * 10 + lo, hi * 16, lo * 16 + hi, n + 16, n - 16, n + 1],
                `The left digit is worth 16s and the right digit is worth 1s: ${hi} × 16 = ${hi * 16}, plus ${lo} = ${n}.`);
        },

        hexToBin: () => {
            const n = ri(26, 255);
            const hi = n >> 4, lo = n & 15;
            const h = hex2(n);
            return mcq('hexToBin', 'data', `Convert the hexadecimal number ${h} to 8-bit binary.`, b8(n),
                [b8((lo << 4) | hi), b8(n ^ 16), b8(n ^ 1), b8(n ^ 32), b8(reverseBits(n))],
                `Turn each hex digit into 4 bits: ${h[0]} = ${bin8(n).slice(0, 4)} and ${h[1]} = ${bin8(n).slice(4)}. Put them together: ${b8(n)}.`);
        },

        binAdd: () => {
            let a, b;
            do { a = ri(20, 140); b = ri(20, 140); } while (a + b > 255 || (a & b) === 0);
            const s = a + b;
            return mcq('binAdd', 'data', `Add these 8-bit binary numbers: ${b8(a)} + ${b8(b)}`, b8(s),
                [b8(a | b), b8(a ^ b), b8(s ^ 2), b8(s ^ 4), b8(s + 1), b8(s - 1)],
                `Add column by column from the right: 1 + 1 = 0 carry 1, and 1 + 1 + 1 = 1 carry 1. Check in denary: ${a} + ${b} = ${s}, which is ${b8(s)}.`);
        },

        overflow: () => {
            let a, b;
            do { a = ri(130, 230); b = ri(60, 200); } while (a + b <= 255);
            const safe = [];
            while (safe.length < 3) {
                const x = ri(10, 150), y = ri(10, 255 - x);
                if (x + y <= 255) safe.push(`${b8(x)} + ${b8(y)}`);
            }
            return mcq('overflow', 'data', 'Which of these 8-bit additions causes an overflow error?', `${b8(a)} + ${b8(b)}`, safe,
                `${a} + ${b} = ${a + b}. The largest number 8 bits can hold is 255, so the answer needs a 9th bit. The extra carry is lost: that is an overflow error.`);
        },

        shift: () => {
            const left = Math.random() < 0.5;
            const places = ri(1, 2);
            let n;
            if (left) { do { n = ri(3, 63); } while ((n << places) > 255); } else { n = ri(24, 252); }
            const res = left ? (n << places) & 255 : n >> places;
            const other = left ? n >> places : (n << places) & 255;
            const off = left ? (n << (places + 1)) & 255 : n >> (places + 1);
            const factor = 2 ** places;
            const how = left
                ? `Each place to the left multiplies by 2, so ${places} place${places > 1 ? 's' : ''} multiplies by ${factor}: ${n} × ${factor} = ${res}. Zeros fill the spaces on the right: ${b8(res)}.`
                : `Each place to the right divides by 2, so ${places} place${places > 1 ? 's' : ''} divides by ${factor} (any remainder is lost): ${n} ÷ ${factor} = ${res}. Zeros fill the spaces on the left: ${b8(res)}.`;
            return mcq('shift', 'data', `What is ${b8(n)} after a logical shift ${places} place${places > 1 ? 's' : ''} to the ${left ? 'left' : 'right'}?`, b8(res),
                [b8(other), b8(off), b8(left ? (n << Math.max(1, places - 1)) & 255 : n >> Math.max(1, places - 1)), b8(res ^ 1), b8(res ^ 128)],
                how);
        },

        twosToDen: () => {
            const v = -ri(2, 127);
            const bits = v & 255;
            const sum = placeList(bits).map(p => (p === 128 ? '−128' : String(p))).join(' + ');
            return mcq('twosToDen', 'data', `What denary value does the 8-bit two's complement number ${b8(bits)} represent?`, v,
                [bits, -(bits & 127), -v, v - 1, v + 1],
                `In two's complement the leftmost bit is worth −128 instead of +128. Add up the place values that have a 1: ${sum} = −${-v}.`);
        },

        denToTwos: () => {
            const m = ri(2, 127);
            const v = -m;
            return mcq('denToTwos', 'data', `Which 8-bit two's complement number represents ${'−' + m}?`, b8(v & 255),
                [b8(128 | m), b8((~m) & 255), b8(m), b8(((v & 255) ^ 1))],
                `Write +${m} in binary (${b8(m)}), flip every bit (${b8((~m) & 255)}) and add 1: ${b8(v & 255)}.`);
        },

        imageSize: () => {
            const w = pick([100, 200, 300, 400, 500, 640, 800, 1024]);
            const h = pick([100, 200, 250, 300, 480, 600, 768]);
            const depth = pick([1, 2, 4, 8, 16, 24]);
            const bits = w * h * depth;
            const bytes = bits / 8;
            return mcq('imageSize', 'data',
                `An image is ${w} × ${h} pixels with a colour depth of ${depth} bit${depth > 1 ? 's' : ''}. What is its file size in bytes?`,
                `${num(bytes)} bytes`,
                [`${num(bits)} bytes`, `${num(w * h)} bytes`, `${num(Math.round(bytes / 8))} bytes`, `${num(bytes * 2)} bytes`, `${num(bytes * 3)} bytes`],
                `File size = width × height × colour depth = ${w} × ${h} × ${depth} = ${num(bits)} bits. Divide by 8 to get bytes: ${num(bits)} ÷ 8 = ${num(bytes)} bytes.`);
        },

        soundSize: () => {
            const rate = pick([8000, 16000, 22050, 44100, 48000]);
            const depth = pick([8, 16, 24]);
            const ch = pick([1, 2]);
            const secs = pick([2, 5, 10, 30, 60]);
            const bits = rate * depth * ch * secs;
            const bytes = bits / 8;
            const chText = ch === 1 ? 'mono (1 channel)' : 'stereo (2 channels)';
            return mcq('soundSize', 'data',
                `A ${chText} sound lasts ${secs} s, with a sample rate of ${num(rate)} Hz and a bit depth of ${depth}. What is its size in bytes?`,
                `${num(bytes)} bytes`,
                [`${num(bits)} bytes`, `${num(ch === 2 ? bytes / 2 : bytes * 2)} bytes`, `${num(rate * depth * ch / 8)} bytes`, `${num(bytes / 8)} bytes`],
                `Size = sample rate × bit depth × channels × seconds = ${num(rate)} × ${depth} × ${ch} × ${secs} = ${num(bits)} bits. ÷ 8 = ${num(bytes)} bytes.`);
        },

        transmit: () => {
            let mb, speed, secs;
            do {
                mb = pick([5, 10, 20, 25, 40, 50, 100, 200, 250, 500]);
                speed = pick([2, 4, 5, 8, 10, 20, 25, 40, 50, 100]);
                secs = (mb * 8) / speed;
            } while (!Number.isInteger(secs * 2) || secs < 1 || secs > 1000);
            return mcq('transmit', 'networks',
                `A ${mb} MB file is sent over a ${speed} Mbps connection. About how long will it take?`,
                `${num(secs)} seconds`,
                [`${num(mb / speed)} seconds`, `${num(mb * speed / 8)} seconds`, `${num(secs * 8)} seconds`, `${num(secs / 2)} seconds`, `${num(secs * 2)} seconds`],
                `Time = file size ÷ transmission rate. The rate is in megaBITS per second, so change MB to Mb first: ${mb} × 8 = ${num(mb * 8)} Mb. Then ${num(mb * 8)} ÷ ${speed} = ${num(secs)} seconds.`);
        },

        units: () => {
            const type = pick(['kib', 'mib', 'bits', 'gib']);
            const n = pick([2, 3, 4, 5, 8, 16]);
            if (type === 'kib') {
                return mcq('units', 'data', `How many bytes are there in ${n} KiB (kibibytes)?`, num(n * 1024),
                    [num(n * 1000), num(n * 1024 * 8), num(n * 128), num(n * 1024 * 1024)],
                    `1 KiB = 1,024 bytes, so ${n} KiB = ${n} × 1,024 = ${num(n * 1024)} bytes. (A kilobyte, kB, is 1,000 bytes: the "i" in KiB means a power of 2.)`);
            }
            if (type === 'mib') {
                return mcq('units', 'data', `How many KiB are there in ${n} MiB (mebibytes)?`, num(n * 1024),
                    [num(n * 1000), num(n * 1024 * 1024), num(n * 8), num(n * 1024 * 8)],
                    `1 MiB = 1,024 KiB, so ${n} MiB = ${n} × 1,024 = ${num(n * 1024)} KiB.`);
            }
            if (type === 'gib') {
                return mcq('units', 'data', `How many MiB are there in ${n} GiB (gibibytes)?`, num(n * 1024),
                    [num(n * 1000), num(n * 1024 * 1024), num(n * 8 * 1024), num(n * 100)],
                    `Each unit is 1,024 times the one below: 1 GiB = 1,024 MiB, so ${n} GiB = ${num(n * 1024)} MiB.`);
            }
            const bytes = pick([4, 12, 25, 64, 100, 128]);
            return mcq('units', 'data', `How many bits are there in ${bytes} bytes?`, num(bytes * 8),
                [num(bytes / 8), num(bytes * 4), num(bytes * 1024), num(bytes * 16)],
                `There are 8 bits in a byte (and 4 bits in a nibble), so ${bytes} × 8 = ${num(bytes * 8)} bits.`);
        },

        colours: () => {
            const n = pick([1, 2, 3, 4, 5, 6, 8]);
            return mcq('colours', 'data', `How many different colours can an image with a colour depth of ${n} bit${n > 1 ? 's' : ''} show?`, num(2 ** n),
                [num(n * 2), num(n * n), num(2 ** n - 1), num(2 ** (n + 1)), num(n * 8)],
                `Each extra bit doubles the number of patterns, so ${n} bit${n > 1 ? 's give' : ' gives'} 2^${n} = ${num(2 ** n)} different colours.`);
        },

        bitsNeeded: () => {
            const n = ri(5, 250);
            const k = Math.ceil(Math.log2(n));
            if (2 ** (k - 1) >= n || 2 ** k < n) return null;
            return mcq('bitsNeeded', 'data', `What is the smallest number of bits needed to give ${n} different values a unique binary code?`, k,
                [k - 1, k + 1, k + 2, n, Math.ceil(n / 8)],
                `Find the first power of 2 that is at least ${n}: 2^${k - 1} = ${2 ** (k - 1)} is too few, but 2^${k} = ${2 ** k} is enough. So ${k} bits.`);
        },

        logic: () => {
            const T = pick(LOGIC);
            const combos = [];
            for (let i = 0; i < 2 ** T.vars.length; i++) {
                const vals = T.vars.map((_, k) => (i >> (T.vars.length - 1 - k)) & 1);
                combos.push({ vals, out: T.f(...vals) });
            }
            const want = Math.random() < 0.5 ? 1 : 0;
            const hits = combos.filter(c => c.out === want);
            const misses = combos.filter(c => c.out !== want);
            if (!hits.length || misses.length < 3) return null;
            const right = pick(hits);
            const label = (c) => T.vars.map((v, k) => `${v} = ${c.vals[k]}`).join(', ');
            return mcq('logic', 'boolean-logic', `${T.expr}. Which inputs make P = ${want}?`, label(right),
                shuffle(misses.slice()).map(label),
                `With ${label(right)}: ${T.steps(...right.vals)}. Every other option gives P = ${1 - want}.`);
        },

        modDiv: () => {
            const b = ri(3, 9);
            let a;
            do { a = ri(11, 60); } while (a % b === 0);
            const useMod = Math.random() < 0.5;
            const q = Math.floor(a / b), r = a % b;
            const decimal = Math.round((a / b) * 100) / 100;
            return mcq('modDiv', 'programming', `What is ${a} ${useMod ? 'MOD' : 'DIV'} ${b}?`, useMod ? r : q,
                [useMod ? q : r, decimal, useMod ? b - r : q + 1, useMod ? r + 1 : q - 1, a - b],
                `${b} goes into ${a} ${q} whole time${q === 1 ? '' : 's'} (${q} × ${b} = ${q * b}) with ${r} left over. DIV gives the whole number part (${q}); MOD gives the remainder (${r}).`);
        },

        caesar: () => {
            const word = pick(['CAT', 'DOG', 'CODE', 'BYTE', 'DATA', 'LOOP', 'BIT', 'KEY', 'HASH', 'NODE', 'PORT', 'CHIP', 'WORM', 'ZIP', 'FIX']);
            const shift = ri(1, 5);
            const enc = (s, k) => s.replace(/[A-Z]/g, c => String.fromCharCode(((c.charCodeAt(0) - 65 + k + 26 * 3) % 26) + 65));
            const encrypt = Math.random() < 0.6;
            const plain = word, cipher = enc(word, shift);
            const steps = plain.split('').map((c, i) => (encrypt ? `${c}→${cipher[i]}` : `${cipher[i]}→${c}`)).join(', ');
            if (encrypt) {
                return mcq('caesar', 'data', `Encrypt "${plain}" with a Caesar cipher, shifting each letter ${shift} place${shift > 1 ? 's' : ''} forward.`, cipher,
                    [enc(plain, -shift), enc(plain, shift + 1), enc(plain, shift > 1 ? shift - 1 : shift + 2), enc(plain, shift + 3)],
                    `Move every letter ${shift} place${shift > 1 ? 's' : ''} forward in the alphabet (Z wraps round to A): ${steps}. So the ciphertext is ${cipher}.`);
            }
            return mcq('caesar', 'data', `"${cipher}" was encrypted with a Caesar shift of ${shift}. What was the original word?`, plain,
                [enc(cipher, shift), enc(plain, 1) === cipher ? enc(plain, 2) : enc(plain, 1), enc(cipher, -(shift + 1)), enc(cipher, -(shift > 1 ? shift - 1 : shift + 2))],
                `To decrypt, move each letter ${shift} place${shift > 1 ? 's' : ''} BACK: ${steps}. The plaintext is ${plain}.`);
        },

        ascii: () => {
            const upper = Math.random() < 0.5;
            const base = upper ? 65 : 97;
            const start = upper ? 'A' : 'a';
            const off = ri(2, 12);
            const ch = String.fromCharCode(base + off);
            const code = base + off;
            return mcq('ascii', 'data', `In ASCII, "${start}" is ${base}. What is the ASCII code for "${ch}"?`, code,
                [code - 1, code + 1, upper ? code + 32 : code - 32, base + off * 2],
                `Letters have consecutive codes in alphabetical order. "${ch}" is ${off} letters after "${start}", so its code is ${base} + ${off} = ${code}.`);
        }
    };

    // Logic expressions used in the drills (outputs computed, not typed in)
    const LOGIC = [
        { expr: 'P = (A AND B) OR C', vars: ['A', 'B', 'C'], f: (A, B, C) => (A & B) | C,
          steps: (A, B, C) => `A AND B = ${A & B}, then ${A & B} OR C(${C}) = ${(A & B) | C}` },
        { expr: 'P = A AND NOT B', vars: ['A', 'B'], f: (A, B) => A & (1 - B),
          steps: (A, B) => `NOT B = ${1 - B}, then A(${A}) AND ${1 - B} = ${A & (1 - B)}` },
        { expr: 'P = NOT (A OR B)', vars: ['A', 'B'], f: (A, B) => 1 - (A | B),
          steps: (A, B) => `A OR B = ${A | B}, then NOT ${A | B} = ${1 - (A | B)}` },
        { expr: 'P = (A OR B) AND NOT C', vars: ['A', 'B', 'C'], f: (A, B, C) => (A | B) & (1 - C),
          steps: (A, B, C) => `A OR B = ${A | B}, NOT C = ${1 - C}, then ${A | B} AND ${1 - C} = ${(A | B) & (1 - C)}` },
        { expr: 'P = A OR (B AND C)', vars: ['A', 'B', 'C'], f: (A, B, C) => A | (B & C),
          steps: (A, B, C) => `B AND C = ${B & C}, then A(${A}) OR ${B & C} = ${A | (B & C)}` },
        { expr: 'P = NOT A AND (B OR C)', vars: ['A', 'B', 'C'], f: (A, B, C) => (1 - A) & (B | C),
          steps: (A, B, C) => `NOT A = ${1 - A}, B OR C = ${B | C}, then ${1 - A} AND ${B | C} = ${(1 - A) & (B | C)}` },
        { expr: 'P = (A AND B) OR (NOT A AND C)', vars: ['A', 'B', 'C'], f: (A, B, C) => (A & B) | ((1 - A) & C),
          steps: (A, B, C) => `A AND B = ${A & B}, NOT A AND C = ${(1 - A) & C}, then ${A & B} OR ${(1 - A) & C} = ${(A & B) | ((1 - A) & C)}` },
        { expr: 'P = NOT (A AND B) AND C', vars: ['A', 'B', 'C'], f: (A, B, C) => (1 - (A & B)) & C,
          steps: (A, B, C) => `A AND B = ${A & B}, NOT that = ${1 - (A & B)}, then ${1 - (A & B)} AND C(${C}) = ${(1 - (A & B)) & C}` }
    ];

    // How often each kind appears (the core conversions most often)
    const WEIGHTS = {
        binToDen: 3, denToBin: 3, binToHex: 2, hexToDen: 2, hexToBin: 2, binAdd: 2, overflow: 1,
        shift: 2, twosToDen: 1, denToTwos: 1, imageSize: 2, soundSize: 1, transmit: 2, units: 2,
        colours: 1, bitsNeeded: 1, logic: 2, modDiv: 2, caesar: 1, ascii: 1
    };
    const bag = Object.entries(WEIGHTS).flatMap(([k, w]) => Array(w).fill(k));

    const one = (kind) => {
        for (let tries = 0; tries < 12; tries++) {
            const k = kind && makers[kind] ? kind : pick(bag);
            try {
                const q = makers[k]();
                if (q && q.options.length === 4 && q.answer >= 0) return q;
            } catch (e) {
                console.warn('QuestionGen: could not make', k, e);
            }
        }
        return null;
    };

    // n questions, no two identical in a row
    const batch = (n = 40) => {
        const out = [];
        let guard = 0;
        while (out.length < n && guard++ < n * 4) {
            const q = one();
            if (q && !out.some(o => o.question === q.question)) out.push(q);
        }
        return out;
    };

    return { one, batch, kinds: Object.keys(makers) };
})();
