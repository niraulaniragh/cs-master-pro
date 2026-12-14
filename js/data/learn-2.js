/**
 * learn-2.js - the "learn it" layer for the notes (part 2 of 4):
 * Data and Boolean logic. Same shape as learn-1.js.
 */
window.NOTES_LEARN = window.NOTES_LEARN || {};

NOTES_LEARN['data'] = {
    'Binary Numbers': {
        simple: `Computers store everything in <b>binary</b> (base 2), using only 0 and 1, because their circuits have two states: off and on. Each place is worth double the one to its right: <b>128, 64, 32, 16, 8, 4, 2, 1</b> for 8 bits. Binary → denary: add up the place values that have a 1. Denary → binary: take the biggest place value that fits, subtract it, and repeat.`,
        picture: `A row of 8 light switches, each worth a different amount: 128 64 32 16 8 4 2 1.`,
        mistakes: [
            `Writing the place values the wrong way round. The 1s column is always on the right.`,
            `Dropping the leading zeros. In an 8-bit answer, 5 is 00000101, not 101.`,
            `Saying a byte can store up to 256. The biggest 8-bit value is 255; there are 256 values, 0 to 255.`
        ],
        check: [
            { q: `What is 10010110 in denary?`, o: [`150`, `148`, `105`, `182`], a: 0, why: `128 + 16 + 4 + 2 = 150.` },
            { q: `What is the largest denary number an 8-bit unsigned integer can hold?`, o: [`128`, `255`, `256`, `512`], a: 1, why: `All eight bits on: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. Counting 0, that's 256 different values.` }
        ],
        exam: {
            cmd: 'Convert', marks: 2,
            q: `Convert the denary number 77 into an 8-bit binary number. Show your working.`,
            points: [`Working: 77 = 64 + 8 + 4 + 1`, `Answer: 01001101 (8 bits, including the leading 0)`],
            model: `77 − 64 = 13, 13 − 8 = 5, 5 − 4 = 1, 1 − 1 = 0. So 64 + 8 + 4 + 1 gives 01001101.`,
            tip: `Write 128 … 1 above your answer first. When 8 bits are asked for, always give exactly 8.`
        }
    },

    'Signed Numbers': {
        simple: `To store negative numbers, one bit shows the sign. In <b>sign and magnitude</b>, the leftmost bit is the sign (0 = positive, 1 = negative) and the other 7 bits give the size. In <b>two's complement</b>, the leftmost bit is worth <b>−128</b> and the others are positive as usual. Computers use two's complement because it has only one zero and binary addition just works. The 8-bit range is −128 to +127.`,
        picture: `In two's complement the left bit is a debt of 128, and the other bits are money you have. 10000011 = −128 + 3 = −125.`,
        mistakes: [
            `Treating the left bit as +128 in a signed question.`,
            `Mixing up the two methods: 10000011 is −3 in sign and magnitude but −125 in two's complement.`,
            `Forgetting that sign and magnitude has two zeros (00000000 and 10000000).`
        ],
        check: [
            { q: `What is 11111111 in 8-bit two's complement?`, o: [`−127`, `−1`, `255`, `−128`], a: 1, why: `−128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = −128 + 127 = −1.` },
            { q: `What is −5 in 8-bit sign and magnitude?`, o: [`10000101`, `11111011`, `00000101`, `11111010`], a: 0, why: `Sign bit 1 for negative, then 5 in the other seven bits: 1 0000101.` }
        ],
        exam: {
            cmd: 'Convert', marks: 2,
            q: `Convert −20 into an 8-bit two's complement binary number. Show your working.`,
            points: [`Working: +20 = 00010100, flip the bits (11101011) and add 1; or −128 + 108 = −20`, `Answer: 11101100`],
            model: `+20 = 00010100. Flip every bit: 11101011. Add 1: 11101100. Check: −128 + 64 + 32 + 8 + 4 = −20.`,
            tip: `Always check by working backwards: give the left bit −128 and add the rest.`
        }
    },

    'Hexadecimal': {
        simple: `<b>Hexadecimal</b> (base 16) uses 0–9 and then A–F (A = 10 … F = 15). One hex digit stands for exactly <b>4 bits (a nibble)</b>, so a byte is always 2 hex digits. People use hex because it is <b>shorter and easier to read and write</b> than binary, so fewer mistakes are made, and it converts to binary easily. Computers still work in binary: hex is for humans. It's used for colour codes (#FF8800), MAC addresses and memory addresses.`,
        picture: `Hex is shorthand: 11111111 becomes FF, like writing "Dr" instead of "Doctor".`,
        mistakes: [
            `Saying computers use hex to save memory or run faster. They don't use hex at all internally.`,
            `Converting the whole byte at once instead of splitting it into two nibbles.`,
            `Writing 14 instead of E inside a hex number.`
        ],
        check: [
            { q: `What is 3C in binary?`, o: [`00111100`, `00111010`, `11000011`, `00110110`], a: 0, why: `3 = 0011 and C (12) = 1100, so 3C = 0011 1100.` },
            { q: `Why do programmers use hexadecimal?`, o: [`Computers process hex faster`, `It's easier for people to read and write than binary`, `It uses less storage`, `It's needed for negative numbers`], a: 1, why: `Hex is much shorter than binary, so it's quicker to read and write with fewer mistakes. The computer still stores binary.` }
        ],
        exam: {
            cmd: 'Convert', marks: 2,
            q: `Convert the binary number 10111001 to hexadecimal.`,
            points: [`Splits into nibbles: 1011 = 11 = B and 1001 = 9`, `Answer: B9`],
            model: `1011 | 1001 → 11 | 9 → B9.`,
            tip: `Split into 4-bit groups from the right, turn each into 0–15, then swap 10–15 for A–F.`
        }
    },

    'Binary Addition': {
        simple: `Add binary column by column from the right, just like normal addition: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 0 carry 1, and 1 + 1 + 1 = 1 carry 1. If the answer needs more bits than are available (a 9th bit in an 8-bit register), that is <b>overflow</b>: the extra bit is lost, so the stored result is wrong.`,
        picture: `Like 9 + 1 in denary: the column is full, so you write 0 and carry 1. In binary a column is full at 2.`,
        mistakes: [
            `Forgetting carries, especially 1 + 1 + carry 1 = 1 carry 1.`,
            `Not mentioning overflow when the result is bigger than 255 in 8 bits.`,
            `Describing overflow as "the answer is too long". Say the result is too large to fit in the number of bits available.`
        ],
        check: [
            { q: `What is 1 + 1 + 1 in binary?`, o: [`3`, `11`, `10`, `111`], a: 1, why: `1 + 1 + 1 = 3, which is 11 in binary: write 1, carry 1.` },
            { q: `Two 8-bit numbers are added and the result needs 9 bits. What has happened?`, o: [`Underflow`, `Overflow`, `A logic error`, `Nothing: the computer adds a bit`], a: 1, why: `The result is too big for the 8 bits available. The 9th bit is lost and the stored answer is wrong: that's overflow.` }
        ],
        exam: {
            cmd: 'Perform', marks: 3,
            q: `Perform the binary addition of these two unsigned 8-bit numbers. Show your working and state whether overflow occurs.`,
            qcode: `  01101101\n+ 01011011`,
            points: [`Carries shown correctly`, `Answer: 11001000`, `No overflow: the result (200) fits in 8 bits`],
            model: `Working from the right with carries gives 11001000 (= 200). There is no overflow, because 200 is not more than 255, so it fits in 8 bits.`,
            tip: `Write the carries above the columns. Method marks are often given even if the final answer has a slip. Check by converting to denary: 109 + 91 = 200.`
        }
    },

    'Binary Shifts': {
        simple: `A <b>logical shift left</b> moves every bit left and fills the gap on the right with 0: each place <b>multiplies by 2</b>. A <b>logical shift right</b> moves bits right and fills the left with 0: each place <b>divides by 2</b> (any remainder is lost). An <b>arithmetic shift right</b> copies the sign bit into the gap instead, so negative two's complement numbers stay negative. Bits shifted off the end are lost, which can make results wrong.`,
        picture: `In denary, moving digits one place left (25 → 250) multiplies by 10. In binary it multiplies by 2.`,
        mistakes: [
            `Shifting the wrong way: left multiplies, right divides.`,
            `Filling with 1s in a logical shift. Logical shifts always fill with 0.`,
            `Ignoring lost bits: losing a 1 off the left end gives a wrong result, and losing 1s off the right end loses precision.`
        ],
        check: [
            { q: `00010110 (22) is shifted two places left (logical). What is the result?`, o: [`01011000 (88)`, `00000101 (5)`, `01011000 (44)`, `10110000 (176)`], a: 0, why: `Every bit moves two places left and 0s fill the gap: 01011000 = 64 + 16 + 8 = 88, which is 22 × 4.` },
            { q: `What does an arithmetic shift right put in the empty left-hand bit?`, o: [`Always 0`, `A copy of the sign bit`, `Always 1`, `Nothing`], a: 1, why: `Copying the sign bit keeps a two's complement number negative (or positive) while it is divided by 2.` }
        ],
        exam: {
            cmd: 'Perform', marks: 2,
            q: `Perform a logical shift of three places to the right on the 8-bit number 01101000. Give the result and state the effect on its denary value.`,
            points: [`Result: 00001101`, `Effect: the value is divided by 8 (2³), from 104 to 13`],
            model: `00001101. The value is divided by 8, from 104 to 13.`,
            tip: `n places means × or ÷ 2ⁿ. State the exact factor, not just "it gets smaller".`
        }
    },

    'Encryption': {
        simple: `<b>Encryption</b> scrambles readable data (<b>plaintext</b>) into unreadable <b>ciphertext</b> using an algorithm and a <b>key</b>. Anyone who intercepts it can't understand it; only someone with the key can decrypt it. A <b>Caesar cipher</b> shifts every letter a fixed number of places: with key 3, A → D and X wraps round to A. Encryption doesn't stop data being stolen, it stops it being <b>understood</b>.`,
        picture: `Locking a letter in a box: someone could steal the box, but only the person with the key can read the letter.`,
        mistakes: [
            `Saying encryption stops hackers getting the data. It stops them understanding it.`,
            `Forgetting to wrap round the end of the alphabet (X + 3 = A).`,
            `Shifting the wrong way when decrypting: shift back by the key.`
        ],
        check: [
            { q: `Encrypt "CAB" using a Caesar cipher with a shift of 2.`, o: [`ECD`, `EDC`, `ACZ`, `DBC`], a: 0, why: `C → E, A → C, B → D, giving ECD.` },
            { q: `Why is a Caesar cipher easy to crack?`, o: [`It uses numbers`, `There are only 25 possible shifts, so you can try them all`, `It makes messages too long`, `It can't be decrypted`], a: 1, why: `An attacker can simply try all 25 shifts (a brute-force attack), or use letter frequencies, to crack it quickly.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain why data is encrypted before it is sent over the internet.`,
            points: [`Data could be intercepted while it is being transmitted`, `Encrypted data can't be understood without the key, so it stays confidential`],
            model: `Data sent over the internet can be intercepted. If it is encrypted, anyone who intercepts it only sees ciphertext, which can't be understood without the key, so the information stays confidential.`,
            tip: `Avoid "so hackers can't get it". The marks are for: it can be intercepted, but it can't be understood.`
        }
    },

    'Vigenère, Rail Fence & Pigpen': {
        simple: `<b>Vigenère</b> is like Caesar, but each letter gets a different shift taken from a keyword (key BED → shifts 1, 4, 3, repeating), so the same letter can be encrypted differently each time. <b>Rail fence</b> is a transposition cipher: write the message in a zig-zag across a number of rails, then read each rail from left to right. <b>Pigpen</b> replaces each letter with a symbol based on its position in a grid (with or without a dot).`,
        picture: `Caesar is one lock for every letter. Vigenère rotates through several locks, which makes it much harder to pick.`,
        mistakes: [
            `Using A = 1 in a Vigenère key. With the usual convention, A means a shift of 0 and B a shift of 1.`,
            `Reading a rail fence column by column instead of rail by rail.`,
            `Keeping the spaces in a rail fence message. They are usually removed first.`
        ],
        check: [
            { q: `With the Vigenère key "B" (a shift of 1), what is "HI" encrypted?`, o: [`IJ`, `GH`, `HI`, `JK`], a: 0, why: `B means a shift of 1 (A = 0), so H → I and I → J.` },
            { q: `Which cipher rearranges the letters instead of replacing them?`, o: [`Caesar`, `Vigenère`, `Rail fence`, `Pigpen`], a: 2, why: `Rail fence is a transposition cipher: the letters stay the same, but their order changes.` }
        ],
        exam: {
            cmd: 'Perform', marks: 2,
            q: `Perform rail fence encryption on the message HELLOWORLD, using 3 rails.`,
            points: [`Zig-zag written correctly: rail 1 H, O, L; rail 2 E, L, W, R, D; rail 3 L, O`, `Answer: HOLELWRDLO`],
            model: `Rail 1: H O L. Rail 2: E L W R D. Rail 3: L O. Reading each rail in turn gives HOLELWRDLO.`,
            code: `H . . . O . . . L .\n. E . L . W . R . D\n. . L . . . O . . .`,
            tip: `Draw the zig-zag! Most marks are lost by skipping the diagram and miscounting positions.`
        }
    },

    'Images': {
        simple: `A bitmap image is a grid of <b>pixels</b>, and each pixel's colour is stored as a binary number. <b>Resolution</b> is the number of pixels (width × height). <b>Colour depth</b> is the number of bits per pixel: n bits give 2ⁿ colours. More pixels or more bits give better quality but a <b>bigger file</b>. File size in bits = width × height × colour depth; divide by 8 for bytes.`,
        picture: `A mosaic: more, smaller tiles (resolution) and more tile colours (colour depth) make a more realistic picture, but use more tiles.`,
        mistakes: [
            `Forgetting to divide by 8 for bytes (then by 1,024 for KiB, or 1,000 for kB).`,
            `Saying colour depth is the number of colours. It's the number of bits; the number of colours is 2 to the power of the bits.`,
            `Forgetting that metadata (width, height, colour depth) is stored too, so real files are a little bigger.`
        ],
        check: [
            { q: `How many colours can a 4-bit colour depth show?`, o: [`4`, `8`, `16`, `32`], a: 2, why: `2⁴ = 16 different bit patterns, so 16 colours.` },
            { q: `An image is 100 × 50 pixels with 8-bit colour. What is its size in bytes?`, o: [`5,000`, `40,000`, `400`, `50,000`], a: 0, why: `100 × 50 × 8 = 40,000 bits, and 40,000 ÷ 8 = 5,000 bytes.` }
        ],
        exam: {
            cmd: 'Calculate', marks: 3,
            q: `An image is 800 pixels wide and 600 pixels high, with a colour depth of 24 bits. Calculate its file size in mebibytes (MiB). Show your working.`,
            points: [`800 × 600 × 24 = 11,520,000 bits`, `÷ 8 = 1,440,000 bytes`, `÷ 1,024 ÷ 1,024 = 1.37 MiB (with the unit)`],
            model: `800 × 600 × 24 = 11,520,000 bits. ÷ 8 = 1,440,000 bytes. ÷ 1,024 = 1,406.25 KiB. ÷ 1,024 = 1.37 MiB.`,
            tip: `Show every step and give the unit. "Calculate" questions give method marks, and a missing unit can cost the last mark.`
        }
    },

    'Sound': {
        simple: `Sound is an analogue wave, so the computer <b>samples</b> it: it measures the height (amplitude) of the wave at regular intervals and stores each measurement as a binary number. The <b>sample rate</b> is the number of samples per second (Hz). The <b>bit depth</b> (sample resolution) is the number of bits per sample. Higher values give a closer copy of the real wave, so better quality, but a bigger file. Size in bits = sample rate × bit depth × seconds × channels.`,
        picture: `A flip-book of the wave: more pages per second (sample rate) and finer height marks (bit depth) make the animation smoother.`,
        mistakes: [
            `Mixing up sample rate (how often) and bit depth (how precisely each sample is stored).`,
            `Forgetting to multiply by 2 for stereo.`,
            `Forgetting to turn minutes into seconds.`
        ],
        check: [
            { q: `What is the sample rate?`, o: [`Bits per sample`, `Samples taken per second`, `The length of the recording`, `The number of channels`], a: 1, why: `The sample rate (in Hz) is how many times per second the amplitude is measured.` },
            { q: `Why does a higher bit depth improve sound quality?`, o: [`More samples are taken`, `Each sample is stored more precisely`, `The recording is longer`, `It removes background noise`], a: 1, why: `More bits per sample means more possible values, so each measurement is closer to the real amplitude.` }
        ],
        exam: {
            cmd: 'Calculate', marks: 3,
            q: `A 30-second mono recording has a sample rate of 44,100 Hz and a bit depth of 16 bits. Calculate the file size in kilobytes (kB).`,
            points: [`44,100 × 16 × 30 = 21,168,000 bits`, `÷ 8 = 2,646,000 bytes`, `÷ 1,000 = 2,646 kB`],
            model: `44,100 × 16 × 30 = 21,168,000 bits. ÷ 8 = 2,646,000 bytes. ÷ 1,000 = 2,646 kB.`,
            tip: `kB (kilobyte) = 1,000 bytes, but KiB (kibibyte) = 1,024 bytes. Read the unit in the question carefully.`
        }
    },

    'Units & File Sizes': {
        simple: `1 nibble = 4 bits and 1 byte = 8 bits. <b>Decimal</b> units go up in 1,000s: kilobyte (kB) = 1,000 bytes, then MB, GB, TB. <b>Binary</b> units go up in 1,024s: kibibyte (KiB) = 2¹⁰ = 1,024 bytes, mebibyte (MiB) = 2²⁰, gibibyte (GiB) = 2³⁰, tebibyte (TiB) = 2⁴⁰. Network speeds are in <b>bits</b> per second (Mbps), but file sizes are in <b>bytes</b>.`,
        picture: `The "i" in KiB, MiB and GiB is your clue: it means binary, so use 1,024.`,
        mistakes: [
            `Using 1,024 for kB or 1,000 for KiB.`,
            `Forgetting to convert between bits and bytes (× 8 or ÷ 8) in transfer questions.`,
            `Dividing when you should multiply. A bigger unit means a smaller number.`
        ],
        check: [
            { q: `How many bytes are in 2 KiB?`, o: [`2,000`, `2,048`, `16,384`, `2,024`], a: 1, why: `1 KiB = 1,024 bytes, so 2 KiB = 2,048 bytes.` },
            { q: `How long does a 40 MB file take to send at 8 Mbps?`, o: [`5 seconds`, `40 seconds`, `320 seconds`, `0.2 seconds`], a: 1, why: `40 MB × 8 = 320 megabits. 320 ÷ 8 = 40 seconds.` }
        ],
        exam: {
            cmd: 'Calculate', marks: 2,
            q: `A memory card holds 16 GB. Each photo is 4 MB. Calculate how many photos can be stored.`,
            points: [`16 GB = 16,000 MB`, `16,000 ÷ 4 = 4,000 photos`],
            model: `16 GB × 1,000 = 16,000 MB. 16,000 ÷ 4 = 4,000 photos.`,
            tip: `Get both values into the same unit before dividing. GB and MB are decimal units, so use 1,000.`
        }
    },

    'Compression': {
        simple: `Compression makes files <b>smaller</b>, so they use less storage and are <b>quicker to send</b>. <b>Lossless</b> compression keeps all the data, so the original can be rebuilt exactly; it's needed for text, code and spreadsheets. <b>Lossy</b> compression permanently removes data people are unlikely to notice, giving much smaller files; JPEG and MP3 are lossy. <b>Run-length encoding (RLE)</b> is lossless: it stores a run of repeated values as a count and the value, so AAAAABBB becomes 5A3B.`,
        picture: `Lossless is vacuum-packing your clothes: everything comes back out. Lossy is leaving some clothes behind to fit a smaller bag.`,
        mistakes: [
            `Saying lossy is always worse. For photos and music the loss is usually not noticed.`,
            `Using lossy compression on text or a program. Losing any data would corrupt it.`,
            `Expecting RLE to help with data that has few repeats. It can even make the file bigger.`
        ],
        check: [
            { q: `Compress WWWWBBBWWW using RLE.`, o: [`4W3B3W`, `W4B3W3`, `10WB`, `4W6B`], a: 0, why: `Four Ws, three Bs, then three Ws: 4W3B3W.` },
            { q: `Which file must use lossless compression?`, o: [`A holiday photo`, `A song`, `A program's source code`, `A streamed film`], a: 2, why: `Every character in source code matters. Losing any of it would break the program.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `A musician wants to email a 50 MB recording. Explain why lossy compression is suitable.`,
            points: [`Lossy compression greatly reduces the file size`, `… so it fits the email attachment limit / sends faster`, `The data removed is mostly sound people can't hear`, `… so the drop in quality will hardly be noticed`],
            model: `Lossy compression makes the file much smaller, so it will fit within email attachment limits and send more quickly. The data it removes is mostly sound people can't hear, so the drop in quality will hardly be noticed.`,
            tip: `Link compression to the scenario: attachment limits, upload time, storage. "It makes it smaller" on its own gets one mark at most.`
        }
    },

    'Character Encoding': {
        simple: `Each character is stored as a binary code from a <b>character set</b>. <b>ASCII</b> uses 7 bits, giving 128 characters (English letters, digits, punctuation and control codes); extended ASCII uses 8 bits for 256. <b>Unicode</b> uses more bits per character (up to 32), so it can represent the characters of almost every language, plus symbols and emoji. Codes run in order, so if A = 65 then C = 67, and a = 97.`,
        picture: `A huge dictionary that gives every character its own number.`,
        mistakes: [
            `Saying standard ASCII uses 8 bits. It uses 7; extended ASCII uses 8.`,
            `Thinking the code for the character "7" is 7. It is 55.`,
            `Forgetting Unicode's downside: more bits per character, so text can take more space.`
        ],
        check: [
            { q: `"A" is 65 in ASCII. What is "E"?`, o: [`68`, `69`, `70`, `101`], a: 1, why: `The letters are in order: A 65, B 66, C 67, D 68, E 69.` },
            { q: `Why was Unicode created?`, o: [`To make files smaller`, `To represent characters from all the world's languages`, `To replace binary`, `To encrypt text`], a: 1, why: `ASCII's 128 characters aren't enough for languages like Chinese, Arabic or Hindi, or for emoji. Unicode has enough codes for them.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain why websites used around the world use Unicode instead of ASCII.`,
            points: [`ASCII can only represent 128 (or 256) characters, mostly English`, `Unicode uses more bits per character, so it can represent characters from many languages`],
            model: `ASCII only has 128 characters, which are mostly English, so many languages can't be shown. Unicode uses more bits per character, so it has enough codes for the characters of nearly every language.`,
            tip: `Link the number of bits to the number of characters: more bits → more codes → more characters.`
        }
    }
};

NOTES_LEARN['boolean-logic'] = {
    'Boolean Expressions': {
        simple: `A Boolean expression combines conditions that are True (1) or False (0) using <b>AND</b> (both must be true), <b>OR</b> (at least one must be true) and <b>NOT</b> (reverses the value). Work out brackets first, then NOT, then AND, then OR. In the exam you may have to write a logic statement for a real situation, such as "the alarm sounds if the door opens AND the system is armed".`,
        picture: `AND is a door with two locks: you need both keys. OR is a room with two doors: either one gets you in.`,
        mistakes: [
            `Reading OR as "one or the other but not both". In logic, OR is also true when both are true.`,
            `Ignoring brackets, or applying NOT to the wrong part.`
        ],
        check: [
            { q: `A = 1 and B = 0. What is A AND NOT B?`, o: [`0`, `1`, `An error`, `2`], a: 1, why: `NOT B = 1, and 1 AND 1 = 1.` },
            { q: `Which statement means "the light is on if it is dark and someone is moving"?`, o: [`L = D OR M`, `L = D AND M`, `L = NOT D AND M`, `L = D AND NOT M`], a: 1, why: `Both conditions must be true, so use AND: L = D AND M.` }
        ],
        exam: {
            cmd: 'Write', marks: 3,
            q: `A greenhouse fan (F) turns on when the temperature is high (T) or the humidity is high (H), but only if the window is not open (W). Write a logic statement for F.`,
            points: [`Uses T OR H`, `Uses NOT W`, `Combines them correctly with AND and brackets`],
            model: `F = (T OR H) AND NOT W`,
            tip: `Underline "and", "or", "not" and "but only if" in the question, then turn each into an operator. Use brackets to group what belongs together.`
        }
    },

    'Truth Tables': {
        simple: `A <b>truth table</b> lists every possible combination of inputs and the output for each one. With n inputs there are 2ⁿ rows: 2 inputs need 4 rows and 3 inputs need 8. Count the inputs in binary order (000, 001, 010, …) so you never miss a row. For harder statements, add a working column for each part, such as NOT B, then A AND NOT B.`,
        picture: `A checklist of every possible "what if…".`,
        mistakes: [
            `Missing rows: 3 inputs always need 8 rows.`,
            `Skipping working columns, so one slip ruins the final column.`
        ],
        check: [
            { q: `How many rows (not counting the heading) does a truth table with 3 inputs need?`, o: [`3`, `6`, `8`, `9`], a: 2, why: `2³ = 8 combinations of three inputs.` },
            { q: `For P = A OR B, how many of the four rows give P = 1?`, o: [`1`, `2`, `3`, `4`], a: 2, why: `Only 0 OR 0 gives 0. The other three rows give 1.` }
        ],
        exam: {
            cmd: 'Complete', marks: 2,
            q: `Complete the truth table for P = NOT (A AND B).`,
            points: [`A AND B column: 0, 0, 0, 1`, `P column: 1, 1, 1, 0`],
            model: `Work out the bracket first, then reverse it:`,
            code: `A B | A AND B | P\n0 0 |    0    | 1\n0 1 |    0    | 1\n1 0 |    0    | 1\n1 1 |    1    | 0`,
            tip: `Add a working column for the part in brackets first. It turns one hard step into two easy ones.`
        }
    }
};
