/* Video lesson scripts: Data and Boolean logic. Played by js/components/VideoLessons.js.
   Each beat is [narration, action]; *bold*, `mono` and {shown|spoken} are allowed in narration. */
VideoLessons.add('data', {
    'Binary Numbers': {
        hook: "How can a computer store the number 150 using nothing but tiny switches?",
        scenes: [
            { t: 'bits', h: 'Switches and place values', v: '00000000', b: [
                ["Inside a computer, every number is stored as *bits*: tiny switches that are either off, 0, or on, 1.", {}],
                ["With 8 bits, each place is worth double the place on its right: 1, 2, 4, 8, 16, 32, 64 and 128.", { pv: 1 }],
                ["To read a binary number, add up the place values that are switched on.", { v: '10010110' }],
                ["`10010110` is 128 + 16 + 4 + 2, which makes 150.", { sum: 1, hl: [0, 3, 5, 6] }]
            ] },
            { t: 'bits', h: 'Denary to binary', v: '00000000', b: [
                ["Now the other way: let's turn 106 into binary.", { pv: 1, note: 'Make *106*' }],
                ["Take the biggest place value that fits. 128 is too big, so that bit is 0. 64 fits, leaving 42.", { v: '01000000', note: '106 − 64 = 42' }],
                ["32 fits, leaving 10. 16 is too big for 10.", { v: '01100000', note: '42 − 32 = 10' }],
                ["8 fits, leaving 2. 4 is too big. 2 fits, leaving 0, so the 1 bit is 0.", { v: '01101010', note: '10 − 8 = 2, then 2 − 2 = 0' }],
                ["So 106 is `01101010`. Keep the leading 0: the answer needs all 8 bits.", { sum: 1, note: '106 = `01101010`' }]
            ] },
            { t: 'bits', h: 'The biggest byte', v: '00000000', b: [
                ["Eight bits make one *byte*.", { pv: 1 }],
                ["Switch them all on and you get the largest 8-bit number: 255.", { v: '11111111', sum: 1 }],
                ["Counting 0 as well, a byte can hold 256 different values, from 0 to 255.", { note: '256 different values: 0 to 255' }]
            ] }
        ],
        recap: [
            "Binary is base 2: every bit is 0 or 1.",
            "Place values double from the right: 1, 2, 4, 8, 16, 32, 64, 128.",
            "Binary to denary: add the place values that are on. Denary to binary: subtract the biggest place value that fits, and repeat."
        ]
    },

    'Signed Numbers': {
        hook: "Binary place values are all positive, so how can a computer store minus 23?",
        scenes: [
            { t: 'bits', h: 'Sign and magnitude', v: '00000000', b: [
                ["One simple idea is *sign and magnitude*: the leftmost bit shows the sign, 0 for positive and 1 for negative.", { pvs: ['sign', 64, 32, 16, 8, 4, 2, 1], hl: [0] }],
                ["Here is plus 23: a 0 sign bit, then 23 in the other seven bits.", { v: '00010111', note: '`00010111` = +23' }],
                ["Change the sign bit to 1 and it becomes minus 23.", { v: '10010111', note: '`10010111` = −23' }],
                ["The problem: it has two zeros, plus 0 and minus 0, and normal binary addition gives wrong answers.", { v: '10000000', hl: [], note: '`00000000` = +0 and `10000000` = −0' }]
            ] },
            { t: 'bits', h: "Two's complement", v: '00000000', b: [
                ["Computers use *two's complement* instead. The leftmost bit is worth minus 128, and the rest are positive as usual.", { pvs: [-128, 64, 32, 16, 8, 4, 2, 1], hl: [0] }],
                ["To make minus 23, start with plus 23.", { v: '00010111', hl: [], sum: 1 }],
                ["Flip every bit: 0s become 1s and 1s become 0s.", { flip: 1, sum: 0 }],
                ["Then add 1.", { add1: 1 }],
                ["Check it: minus 128, plus 64, plus 32, plus 8, plus 1 makes minus 23.", { sum: 1 }]
            ] },
            { t: 'points', h: 'The 8-bit range', items: [
                ['arrow-down', 'Smallest: `10000000` = *−128*'],
                ['arrow-up', 'Largest: `01111111` = *+127*'],
                ['circle-check', 'Only one zero, and binary addition just works']
            ], b: [
                ["With 8 bits, the smallest two's complement number is a 1 followed by seven 0s: minus 128.", {}],
                ["The largest is a 0 followed by seven 1s: plus 127.", {}],
                ["There is only one zero, and binary addition gives the right answers. That's why computers use it.", {}]
            ] }
        ],
        recap: [
            "Sign and magnitude: the leftmost bit is the sign, but there are two zeros.",
            "Two's complement: the leftmost bit is worth −128. To make a number negative, flip the bits and add 1.",
            "The 8-bit two's complement range is −128 to +127."
        ]
    },

    'Hexadecimal': {
        hook: "Why would anyone write `9F` instead of `10011111`?",
        scenes: [
            { t: 'table', h: 'Counting in hex', cols: ['Denary', 'Binary', 'Hex'], rows: [
                ['9', '`1001`', '9'], ['10', '`1010`', '*A*'], ['11', '`1011`', '*B*'], ['12', '`1100`', '*C*'],
                ['13', '`1101`', '*D*'], ['14', '`1110`', '*E*'], ['15', '`1111`', '*F*']
            ], b: [
                ["Hexadecimal is base 16, so it needs 16 digits: 0 to 9, then the letters A to F.", { row: 1 }],
                ["A is 10, B is 11, C is 12, D is 13, E is 14 and F is 15.", { all: 1 }],
                ["Every hex digit fits in exactly 4 bits, called a *nibble*. F, the biggest, is `1111`.", { hr: 6 }]
            ] },
            { t: 'bits', h: 'Binary to hex', v: '10011111', b: [
                ["Here's a byte: `10011111`. To convert it to hex, split it into two nibbles.", { pvs: [8, 4, 2, 1, 8, 4, 2, 1], hex: 1 }],
                ["The left nibble is 8 + 1, which is 9. The right nibble is 8 + 4 + 2 + 1, which is 15, so F.", { hl: [0, 3, 4, 5, 6, 7] }],
                ["So `10011111` is `9F`. Every byte is exactly two hex digits.", { hl: [], note: '`10011111` = `9F`' }]
            ] },
            { t: 'bits', h: 'Hex to binary', v: '00000000', b: [
                ["Going back is just as quick. Take `3C`.", { pvs: [8, 4, 2, 1, 8, 4, 2, 1], hex: 1, note: '`3C` = ?' }],
                ["3 is 2 + 1, so `0011`. C is 12, which is 8 + 4, so `1100`.", { v: '00111100' }],
                ["So `3C` is `00111100`.", { note: '`3C` = `00111100`' }]
            ] },
            { t: 'points', h: 'Why use hex?', items: [
                ['eye', 'Shorter and easier to read than binary'],
                ['pen', 'Fewer mistakes when people write it'],
                ['arrows-rotate', 'Converts to and from binary easily'],
                ['palette', 'Used for colour codes, MAC addresses and memory addresses']
            ], b: [
                ["Hex is much shorter than binary, so it's easier for people to read.", {}],
                ["That means fewer mistakes when we write it or copy it out.", {}],
                ["And it converts to and from binary easily, one nibble at a time.", {}],
                ["You'll see it in colour codes, MAC addresses and memory addresses. Remember: the computer still works in binary. Hex is for humans.", {}]
            ] }
        ],
        recap: [
            "Hex is base 16: 0 to 9, then A to F for 10 to 15.",
            "One hex digit is one nibble (4 bits), so a byte is two hex digits.",
            "Hex is easier for people to read and write; the computer still uses binary."
        ]
    },

    'Binary Addition': {
        hook: "Computers add in binary billions of times a second. Here's how it works, and how it can go wrong.",
        scenes: [
            { t: 'add', h: 'Column by column', x: '00101101', y: '00011110', b: [
                ["Binary addition works column by column from the right, just like normal addition. There are only four rules.", { rules: 1 }],
                ["0 + 0 is 0, and 0 + 1 is 1. 1 + 1 is 2, which is `10` in binary: write 0 and carry 1. And 1 + 1 + 1 is 3: write 1 and carry 1.", { rules: 1 }],
                ["Let's add 45 and 30. The right-hand column: 1 + 0 is 1. The next: 0 + 1 is 1.", { cols: 2, note: '45 + 30' }],
                ["Then 1 + 1 is 0, carry 1. Then 1 + 1 plus the carry makes 1, carry 1.", { cols: 2 }],
                ["Keep going, adding each carry into the next column.", { cols: 4 }],
                ["The answer is `01001011`, which is 75. Correct!", { note: '45 + 30 = 75' }]
            ] },
            { t: 'add', h: 'Overflow', x: '11001000', y: '01100100', b: [
                ["Now 200 + 100. The answer should be 300, but the biggest 8-bit number is 255.", { note: '200 + 100 = 300?' }],
                ["Add the columns as normal.", { cols: 6 }],
                ["In the last two columns the carries keep going, and a 1 is carried out of the leftmost column.", { cols: 2 }],
                ["That ninth bit doesn't fit in an 8-bit register. This is *overflow*: the bit is lost, so the stored answer is 44, not 300.", { of: 1, note: 'Overflow: stored as `00101100` = 44' }]
            ] }
        ],
        recap: [
            "Add from the right: 1 + 1 = 0 carry 1, and 1 + 1 + 1 = 1 carry 1.",
            "Write each carry above the next column and include it in that column.",
            "Overflow: the result needs more bits than the register has, so the stored answer is wrong."
        ]
    },

    'Binary Shifts': {
        hook: "Want to multiply by 2 without doing any maths? Just slide the bits.",
        scenes: [
            { t: 'bits', h: 'Shift left', v: '00010110', b: [
                ["Here's 22 in binary.", { pv: 1, sum: 1 }],
                ["A *logical shift left* by 1 moves every bit one place left and puts a 0 in the gap on the right.", { shl: 1 }],
                ["Every bit is now worth twice as much, so the number doubles: 44.", { hl: [2, 4, 5] }],
                ["Shift left by 2 more places and you multiply by 4: 176.", { hl: [], shl: 2 }]
            ] },
            { t: 'bits', h: 'Shift right', v: '01011000', b: [
                ["Here's 88.", { pv: 1, sum: 1 }],
                ["A *logical shift right* moves the bits right and fills the left with 0. Each place halves: 88 becomes 44.", { shr: 1 }],
                ["Now shift 44 right by 3. You might expect 5.5, but the bits that fall off the end are lost, so you get 5.", { shr: 3, note: 'Bits shifted off the end are lost' }]
            ] },
            { t: 'bits', h: 'Arithmetic shift right', v: '11101000', b: [
                ["For negative two's complement numbers, use an *arithmetic shift right*. Here's minus 24.", { pvs: [-128, 64, 32, 16, 8, 4, 2, 1], sum: 1 }],
                ["It copies the sign bit into the gap instead of a 0, so the number stays negative: minus 12.", { asr: 1 }],
                ["A logical shift would have put a 0 there and given 116, which is wrong.", { note: 'A logical shift right would give `01110100` = 116' }]
            ] }
        ],
        recap: [
            "Logical shift left by n multiplies by 2ⁿ; logical shift right by n divides by 2ⁿ.",
            "Bits shifted off the end are lost, so remainders disappear and big results go wrong.",
            "Arithmetic shift right copies the sign bit, so negative numbers stay negative."
        ]
    },

    'Encryption': {
        hook: "If someone intercepts your message, how do you stop them reading it?",
        scenes: [
            { t: 'flow', h: 'Plaintext to ciphertext', n: [
                ['p', 10, 32, 'Plaintext|HELLO', 'file-lines'],
                ['e', 36, 32, 'Encrypt|key 3', 'lock'],
                ['c', 63, 32, 'Ciphertext|KHOOR', 'file-shield'],
                ['d', 89, 32, 'Decrypt|HELLO', 'lock-open'],
                ['x', 63, 80, 'Interceptor|KHOOR = ???', 'user-secret']
            ], e: [['p', 'e'], ['e', 'c'], ['c', 'd'], ['c', 'x', 'intercepted', { dash: 1 }]], b: [
                ["*Encryption* scrambles readable data, called *plaintext*, into unreadable *ciphertext*.", { show: ['p', 'e', 'c'], hl: ['e'] }],
                ["It uses an algorithm and a *key*. Only someone with the key can decrypt it and read it.", { show: ['d'], hl: ['d'], go: ['p', 'e', 'c', 'd'], tok: 'i:envelope' }],
                ["If someone intercepts the message, all they get is ciphertext they can't understand.", { show: ['x'], hl: ['x'], go: ['c', 'x'], tok: 'i:envelope' }],
                ["So encryption doesn't stop data being stolen. It stops it being *understood*.", { hl: [], note: 'Stolen? Possibly. Understood? No.' }]
            ] },
            { t: 'cipher', h: 'The Caesar cipher', mode: 'caesar', key: 3, text: 'HELLO', b: [
                ["The *Caesar cipher* is a simple example. Write out the alphabet twice.", { strip: 1 }],
                ["With key 3, slide the second alphabet 3 places along.", { shift: 3 }],
                ["Now swap each letter: H becomes K, E becomes H, L becomes O.", { msg: 1, enc: 3 }],
                ["So HELLO becomes KHOOR. Letters near the end wrap round: X becomes A.", { all: 1 }],
                ["To decrypt, shift back by the key: 3 places the other way.", {}]
            ] },
            { t: 'points', h: 'Why Caesar is weak', items: [
                ['key', 'There are only 25 useful keys'],
                ['hammer', 'Try them all: a *brute force* attack'],
                ['chart-simple', 'Common letters like E still stand out']
            ], b: [
                ["The Caesar cipher is easy to crack. There are only 25 useful keys.", {}],
                ["An attacker can simply try them all. That's called a *brute force* attack.", {}],
                ["And common letters, like E, still stand out in the ciphertext, which gives the key away.", {}]
            ] }
        ],
        recap: [
            "Encryption turns plaintext into ciphertext using an algorithm and a key.",
            "Caesar cipher: shift every letter by the key, wrapping from Z back to A.",
            "Without the key, intercepted data can't be understood."
        ]
    },

    'Vigenère, Rail Fence & Pigpen': {
        hook: "The Caesar cipher is easy to crack. These three ciphers scramble messages in cleverer ways.",
        scenes: [
            { t: 'cipher', h: 'Vigenère', mode: 'vig', kw: 'BED', text: 'ATTACK', b: [
                ["*Vigenère* is like Caesar, but each letter gets its own shift, taken from a keyword.", { msg: 1 }],
                ["With the key BED, B means shift 1, E means shift 4 and D means shift 3. The key repeats along the message.", { key: 1 }],
                ["A shifts 1 to B. T shifts 4 to X. T shifts 3 to W.", { enc: 3 }],
                ["Then the key starts again. ATTACK becomes BXWBGN. The two Ts became different letters, which makes it much harder to crack.", { all: 1 }]
            ] },
            { t: 'cipher', h: 'Rail fence', mode: 'rail', rails: 3, text: 'MEETMEATNOON', b: [
                ["*Rail fence* is a transposition cipher: the letters stay the same but change places.", {}],
                ["Write the message in a zig-zag across 3 rails: down, up, down.", { zig: 6 }],
                ["Keep going to the end of the message.", { zig: 6 }],
                ["Then read each rail from left to right. Rail 1 gives M, M, N.", { read: 0 }],
                ["Rail 2, then rail 3, completes the ciphertext: MMNETETONEAO.", { read: 2 }]
            ] },
            { t: 'points', h: 'Pigpen', items: [
                ['table-cells', 'Write the alphabet in grids: two noughts-and-crosses grids and two X shapes'],
                ['shapes', 'Each letter becomes the shape of the lines around its space'],
                ['circle', 'The second grid of each pair has a dot, for the other letters'],
                ['eye-slash', 'It looks secret, but it is a simple substitution, so it is easy to crack']
            ], b: [
                ["*Pigpen* swaps each letter for a symbol. First the alphabet is written into grids.", {}],
                ["Each letter is drawn as the shape of the lines around its space in the grid.", {}],
                ["The second grid of each pair has a dot in every space, so the same shapes can stand for different letters.", {}],
                ["It looks mysterious, but each letter always gives the same symbol, so it's easy to crack.", {}]
            ] }
        ],
        recap: [
            "Vigenère: each letter is shifted by the matching letter of a repeating keyword.",
            "Rail fence: write in a zig-zag across the rails, then read each rail in turn.",
            "Pigpen: each letter becomes a symbol from its place in a grid."
        ]
    },

    'Images': {
        hook: "Every photo on your phone is really just a grid of numbers. Let's see how.",
        scenes: [
            { t: 'pixels', h: 'Pixels and colour depth', pw: 8, ph: 8, depth: 1, pal: ['#0f172a', '#fbbf24'],
                px: '00111100 01000010 10100101 10000001 10100101 10011001 01000010 00111100', b: [
                ["A bitmap image is a grid of tiny squares called *pixels*.", { draw: 1 }],
                ["Each pixel's colour is stored as a binary number. With 1 bit per pixel, there are only two colours: 0 and 1.", { bin: 1, info: '*1 bit* per pixel gives *2* colours' }],
                ["The number of bits per pixel is the *colour depth*. With 2 bits you get 4 colours.", { img: { depth: 2, pal: ['#0f172a', '#fbbf24', '#7c2d12', '#f87171'], px: '00111100 01111110 11211211 11111111 12111121 11222211 01133110 00111100' }, info: '*2 bits* per pixel gives *4* colours' }],
                ["In general, n bits give 2ⁿ colours. 24 bits give over 16 million.", { bin: 0, info: 'n bits give 2ⁿ colours. 24 bits give *16,777,216*.' }]
            ] },
            { t: 'pixels', h: 'Resolution', pw: 8, ph: 8, depth: 1, pal: ['#0f172a', '#f43f5e'],
                px: '01100110 11111111 11111111 11111111 01111110 00111100 00011000 00000000', b: [
                ["*Resolution* is the number of pixels: width times height. This heart is 8 by 8, which is 64 pixels.", { draw: 1, info: '8 × 8 = *64* pixels' }],
                ["At 16 by 16 there are 256 pixels, so the edges look smoother.", { img: { pw: 16, ph: 16, px: '0000000000000000 0011110000111100 0111111001111110 1111111111111111 1111111111111111 1111111111111111 1111111111111111 0111111111111110 0011111111111100 0001111111111000 0000111111110000 0000011111100000 0000001111000000 0000000110000000 0000000000000000 0000000000000000' }, info: '16 × 16 = *256* pixels' }],
                ["More pixels, or more bits per pixel, give better quality, but a bigger file.", { info: 'Better quality means a *bigger file*' }]
            ] },
            { t: 'steps', h: 'Image file size', q: 'A 640 × 480 image has a colour depth of 8 bits. How big is the file?',
                lines: ['Size in bits = width × height × colour depth', '640 × 480 × 8 = 2,457,600 bits', '÷ 8 = 307,200 bytes', '÷ 1,024 = 300 KiB'], ans: '300 KiB', b: [
                ["File size in bits equals width times height times colour depth.", {}],
                ["For a 640 by 480 image with 8-bit colour, that's 2,457,600 bits.", {}],
                ["Divide by 8 to get bytes: 307,200 bytes.", {}],
                ["Divide by 1,024 to get kibibytes.", {}],
                ["So the file is 300 kibibytes. Show every step, and always give the unit.", { ans: 1 }]
            ] }
        ],
        recap: [
            "A bitmap is a grid of pixels; each pixel's colour is a binary number.",
            "Colour depth of n bits gives 2ⁿ colours; resolution is width × height.",
            "File size in bits = width × height × colour depth. Divide by 8 for bytes."
        ]
    },

    'Sound': {
        hook: "Sound is a smooth wave, but computers can only store numbers. So how do they record it?",
        scenes: [
            { t: 'wave', h: 'Sampling', b: [
                ["Sound is an *analogue* wave: it changes smoothly all the time.", { wave: 1 }],
                ["To store it, the computer *samples* it: it measures the height of the wave, the *amplitude*, at regular intervals.", { rate: 10 }],
                ["Each measurement is rounded to a level and stored as a binary number.", { depth: 3, bin: 1 }],
                ["When it's played back, the samples are joined up, so the copy is a little blocky.", { step: 1 }]
            ] },
            { t: 'wave', h: 'Sample rate and bit depth', b: [
                ["The *sample rate* is the number of samples per second, in hertz. More samples follow the wave more closely.", { wave: 1, rate: 30, depth: 3, step: 1, info: 'Higher sample rate: closer to the real wave' }],
                ["The *bit depth* is the number of bits in each sample. More bits give more levels, so each sample is more precise.", { depth: 5, info: 'Higher bit depth: more levels (5 bits give 32)' }],
                ["Both give better quality, but a bigger file.", { info: 'Better quality means a *bigger file*' }]
            ] },
            { t: 'steps', h: 'Sound file size', q: 'A 2-second stereo clip is sampled at 48,000 Hz with a bit depth of 16 bits. How big is it?',
                lines: ['Size in bits = sample rate × bit depth × seconds × channels', '48,000 × 16 × 2 × 2 = 3,072,000 bits', '÷ 8 = 384,000 bytes', '÷ 1,024 = 375 KiB'], ans: '375 KiB', b: [
                ["Size in bits equals sample rate, times bit depth, times seconds, times the number of channels.", {}],
                ["Stereo has 2 channels, so 48,000 times 16 times 2 times 2 makes 3,072,000 bits.", {}],
                ["Divide by 8: 384,000 bytes.", {}],
                ["Divide by 1,024: 375 kibibytes.", {}],
                ["So the clip is 375 kibibytes.", { ans: 1 }]
            ] }
        ],
        recap: [
            "Sampling measures the wave's amplitude at regular intervals and stores each one in binary.",
            "Sample rate = samples per second (Hz). Bit depth = bits per sample.",
            "Size in bits = sample rate × bit depth × seconds × channels."
        ]
    },

    'Units & File Sizes': {
        hook: "Is a kilobyte 1,000 bytes or 1,024? The answer is both, but they have different names.",
        scenes: [
            { t: 'table', h: 'From bits upwards', cols: ['Unit', 'Size'], rows: [
                ['bit', 'a single 0 or 1'], ['nibble', '4 bits'], ['byte', '8 bits'],
                ['kibibyte (KiB)', '1,024 bytes (2¹⁰)'], ['mebibyte (MiB)', '1,024 KiB (2²⁰ bytes)'],
                ['gibibyte (GiB)', '1,024 MiB (2³⁰ bytes)'], ['tebibyte (TiB)', '1,024 GiB (2⁴⁰ bytes)']
            ], b: [
                ["The smallest unit is a *bit*: a single 0 or 1. 4 bits make a *nibble*, and 8 bits make a *byte*.", { row: 2 }],
                ["Binary units go up in steps of 1,024, which is 2 to the power 10. 1,024 bytes make a *kibibyte*.", { row: 3 }],
                ["Then come the mebibyte, the gibibyte and the tebibyte, each 1,024 times bigger than the one before.", { all: 1 }]
            ] },
            { t: 'compare', h: 'Decimal or binary?', l: ['Decimal units', 'hashtag'], r: ['Binary units', 'microchip'], rows: [
                ['kilobyte (kB) = 1,000 bytes', 'kibibyte (KiB) = 1,024 bytes'],
                ['megabyte (MB) = 1,000 kB', 'mebibyte (MiB) = 1,024 KiB'],
                ['gigabyte (GB) = 1,000 MB', 'gibibyte (GiB) = 1,024 MiB'],
                ['terabyte (TB) = 1,000 GB', 'tebibyte (TiB) = 1,024 GiB']
            ], b: [
                ["Decimal units go up in thousands: a kilobyte is 1,000 bytes. Binary units go up in 1,024s: a kibibyte is 1,024 bytes.", {}],
                ["Binary units have an i in the name and the symbol: mebibyte, MiB.", {}],
                ["Gigabyte and gibibyte.", {}],
                ["Terabyte and tebibyte. In an exam, use the units the question uses.", {}]
            ] },
            { t: 'steps', h: 'Converting', q: 'How many bits are in 3 KiB?', lines: ['1 KiB = 1,024 bytes', '3 × 1,024 = 3,072 bytes', '3,072 × 8 = 24,576 bits'], ans: '24,576 bits', b: [
                ["To change to a smaller unit, multiply. 1 kibibyte is 1,024 bytes.", {}],
                ["So 3 kibibytes is 3,072 bytes.", {}],
                ["Each byte is 8 bits, so that's 24,576 bits.", {}],
                ["To change to a bigger unit, divide instead.", { ans: 1 }]
            ] }
        ],
        recap: [
            "4 bits = 1 nibble; 8 bits = 1 byte.",
            "Binary units (KiB, MiB, GiB, TiB) go up in 1,024s; decimal units (kB, MB, GB, TB) go up in 1,000s.",
            "Multiply to change to a smaller unit; divide to change to a bigger one."
        ]
    },

    'Compression': {
        hook: "Why does a photo shrink from megabytes to kilobytes when you send it?",
        scenes: [
            { t: 'points', h: 'Why compress?', items: [
                ['hard-drive', 'Uses less storage space'],
                ['bolt', 'Quicker to send and download'],
                ['wifi', 'Uses less bandwidth on a network']
            ], b: [
                ["Compression makes files smaller, so they use less storage space.", {}],
                ["Smaller files are quicker to send and to download.", {}],
                ["And they use less bandwidth, which matters on busy networks and on mobile data.", {}]
            ] },
            { t: 'compare', h: 'Lossless and lossy', l: ['Lossless', 'file-circle-check'], r: ['Lossy', 'file-circle-minus'], rows: [
                ['Keeps all the data', 'Removes some data for good'],
                ['The original is rebuilt exactly', 'The original cannot be rebuilt'],
                ['Needed for text, code and spreadsheets', 'Fine for photos, music and video'],
                ['Smaller files', 'Much smaller files'],
                ['e.g. ZIP, PNG', 'e.g. JPEG, MP3']
            ], b: [
                ["*Lossless* compression keeps all the data. *Lossy* compression removes some data for good.", {}],
                ["With lossless, the original can be rebuilt exactly. With lossy, it can't.", {}],
                ["So lossless is needed for text, program code and spreadsheets, where every bit matters.", {}],
                ["Lossy removes detail people are unlikely to notice, so the files are much smaller.", {}],
                ["ZIP and PNG are lossless. JPEG and MP3 are lossy.", {}]
            ] },
            { t: 'split', h: 'Run-length encoding', labels: ['data', 'runs', 'RLE'], rows: [
                [['A', 'A', 'A', 'A', 'A', 'B', 'B', 'B', 'C', 'C']],
                [['A', 'A', 'A', 'A', 'A'], ['B', 'B', 'B'], ['C', 'C']],
                [['5', 'A'], ['3', 'B'], ['2', 'C']]
            ], b: [
                ["*Run-length encoding*, or RLE, is a lossless method. Here are 10 characters of data.", {}],
                ["RLE finds the runs: values repeated one after another.", {}],
                ["Each run is stored as a count and a value: 5A, 3B, 2C. That's 6 characters instead of 10.", {}],
                ["It works best when there are long runs, like simple images with big areas of one colour.", { hl: [2, 0] }]
            ] }
        ],
        recap: [
            "Compression makes files smaller: less storage, faster to send.",
            "Lossless keeps everything (text, code); lossy removes data for good (JPEG, MP3).",
            "RLE stores each run as a count and a value: AAAAABBB becomes 5A3B."
        ]
    },

    'Character Encoding': {
        hook: "When you type the letter A, what does the computer actually store?",
        scenes: [
            { t: 'bits', h: 'Letters are numbers', v: '00000000', b: [
                ["Every character has a number code from a *character set*. In ASCII, capital A is 65.", { pv: 1, v: '01000001', sum: 1 }],
                ["The codes run in order, so B is 66 and C is 67.", { v: '01000011', note: 'A = 65, B = 66, C = 67' }],
                ["Lower case letters have their own codes: small a is 97.", { v: '01100001', note: 'a = 97' }]
            ] },
            { t: 'compare', h: 'ASCII and Unicode', l: ['ASCII', 'font'], r: ['Unicode', 'language'], rows: [
                ['7 bits per character', 'Up to 32 bits per character'],
                ['128 characters', 'Characters for almost every language'],
                ['English letters, digits and punctuation', 'Symbols and emoji too'],
                ['Extended ASCII: 8 bits, 256 characters', 'Takes more storage per character']
            ], b: [
                ["ASCII uses 7 bits per character. Unicode uses more bits, up to 32.", {}],
                ["So ASCII has 128 characters, while Unicode can represent the characters of almost every language.", {}],
                ["ASCII covers English letters, digits and punctuation. Unicode adds symbols and emoji too.", {}],
                ["Extended ASCII uses 8 bits for 256 characters. Unicode's extra bits mean text takes more storage.", {}]
            ] },
            { t: 'steps', h: 'Using the order', q: 'If A = 65, what is the code for E?', lines: ['A = 65', 'E is 4 letters after A', '65 + 4 = 69'], ans: 'E = 69', b: [
                ["Because the codes are in order, you can work codes out. If A is 65, what is E?", {}],
                ["E is 4 letters after A.", {}],
                ["So E is 65 + 4, which is 69.", {}],
                ["E is 69.", { ans: 1 }]
            ] }
        ],
        recap: [
            "Each character is stored as a binary code from a character set.",
            "ASCII: 7 bits, 128 characters. Extended ASCII: 8 bits, 256 characters.",
            "Unicode: up to 32 bits, so it covers almost every language, plus emoji."
        ]
    }
});

VideoLessons.add('boolean-logic', {
    'Boolean Expressions': {
        hook: "How does an alarm know when to go off? With a Boolean expression.",
        scenes: [
            { t: 'points', h: 'True or false', items: [
                ['toggle-on', 'A condition is either *True* (1) or *False* (0)'],
                ['link', '*AND*: both must be true'],
                ['code-branch', '*OR*: at least one must be true'],
                ['rotate', '*NOT*: reverses the value']
            ], b: [
                ["A Boolean value can only be True or False: 1 or 0.", {}],
                ["AND is true only when both conditions are true.", {}],
                ["OR is true when at least one condition is true.", {}],
                ["NOT reverses a value: NOT True is False.", {}]
            ] },
            { t: 'gate', h: 'Building an alarm', e: 'Door AND Armed', q: 'Alarm', b: [
                ["Say an alarm should sound if the door opens AND the system is armed.", {}],
                ["Door open, but not armed: no alarm.", { in: '10' }],
                ["Door open and armed: the alarm sounds.", { in: '11' }],
                ["As a logic statement: Alarm equals Door AND Armed. Here's every case.", { fill: 1 }]
            ] },
            { t: 'gate', h: 'Order of operations', e: 'A AND NOT B', b: [
                ["Work out brackets first, then NOT, then AND, then OR. In A AND NOT B, the NOT is done first.", {}],
                ["If A is 1 and B is 0, NOT B is 1, so A AND NOT B is 1.", { in: '10' }],
                ["If B is 1, NOT B is 0, so the output is 0.", { in: '11' }],
                ["Here's the full truth table.", { fill: 1 }]
            ] }
        ],
        recap: [
            "AND: both true. OR: at least one true. NOT: reverses the value.",
            "Work out brackets first, then NOT, then AND, then OR.",
            "Turn a real situation into a statement, such as Alarm = Door AND Armed."
        ]
    },

    'Truth Tables': {
        hook: "How can you be sure a logic statement does what you want? Test every possible input.",
        scenes: [
            { t: 'table', h: 'Every combination', cols: ['A', 'B'], rows: [['0', '0'], ['0', '1'], ['1', '0'], ['1', '1']], b: [
                ["A truth table lists every possible combination of inputs. With 2 inputs there are 4 rows.", { all: 1 }],
                ["Count in binary: 00, 01, 10, 11. That way you never miss a row.", { hr: 3 }]
            ] },
            { t: 'table', h: 'Three inputs', cols: ['A', 'B', 'C'], rows: [
                ['0', '0', '0'], ['0', '0', '1'], ['0', '1', '0'], ['0', '1', '1'], ['1', '0', '0'], ['1', '0', '1'], ['1', '1', '0'], ['1', '1', '1']
            ], b: [
                ["With 3 inputs there are 8 rows, counting from 000 to 111.", { all: 1 }],
                ["In general, n inputs need 2 to the power n rows.", { hr: 7 }]
            ] },
            { t: 'table', h: 'Working columns', cols: ['A', 'B', 'NOT B', 'A AND NOT B'], rows: [
                ['0', '0', '1', '*0*'], ['0', '1', '0', '*0*'], ['1', '0', '1', '*1*'], ['1', '1', '0', '*0*']
            ], b: [
                ["For a harder statement, add a working column for each part. Let's do A AND NOT B. First row: NOT B is 1, but A is 0, so the output is 0.", {}],
                ["Second row: B is 1, so NOT B is 0, and the output is 0.", {}],
                ["Third row: A is 1 and NOT B is 1, so the output is 1.", {}],
                ["Last row: NOT B is 0, so the output is 0.", {}]
            ] },
            { t: 'gate', h: 'Check with a circuit', e: 'NOT (A OR B)', b: [
                ["Here's another: NOT, bracket, A OR B. Work out the bracket first. If both inputs are 0, A OR B is 0, so the output is 1.", { in: '00' }],
                ["If either input is 1, A OR B is 1, so the output is 0.", { in: '01' }],
                ["So the output is 1 only when both inputs are 0.", { fill: 1 }]
            ] }
        ],
        recap: [
            "A truth table shows the output for every combination of inputs.",
            "n inputs give 2ⁿ rows. Count in binary so you never miss one.",
            "Add a working column for each part of a harder statement."
        ]
    }
});
