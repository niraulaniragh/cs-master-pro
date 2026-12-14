/**
 * learn-1.js - the "learn it" layer for the notes (part 1 of 4):
 * Problem solving and Programming.
 *
 * Each notes section can have:
 *   simple   - the idea in plain words (shown at the top of the section)
 *   picture  - an everyday comparison
 *   mistakes - mistakes students often make
 *   check    - two quick multiple-choice checks ({ q, o: [4 options], a: index of the right one, why })
 *   exam     - one exam-style question with a tick-the-mark-scheme self marker
 *              { cmd, marks, q, qcode?, points[], model, code?, tip }
 * Written for Pearson Edexcel International GCSE Computer Science (4CP0).
 * Questions are original; command words follow the specification's definitions.
 */
window.NOTES_LEARN = window.NOTES_LEARN || {};

NOTES_LEARN['problem-solving'] = {
    'Algorithms & Flowcharts': {
        simple: `An <b>algorithm</b> is a precise, step-by-step set of instructions that solves a problem. It is not the same as code: you can write it as a flowchart, pseudocode, a written description or program code. Every algorithm is built from three building blocks: <b>sequence</b> (steps in order), <b>selection</b> (a decision) and <b>iteration</b> (repeating steps).`,
        picture: `A recipe is an algorithm for a cake: ordered steps (sequence), "if the mixture is too thick, add milk" (selection) and "stir until smooth" (iteration).`,
        mistakes: [
            `Using a rectangle for a decision. Decisions are diamonds, with two labelled exits (Yes / No).`,
            `Forgetting the Start and End terminators (the rounded boxes).`,
            `Drawing lines without arrowheads, so the direction of flow is unclear.`
        ],
        check: [
            { q: `Which flowchart symbol is used for a decision?`, o: [`Diamond`, `Parallelogram`, `Rectangle`, `Rounded rectangle`], a: 0, why: `A diamond asks a Yes/No question and has two exits. A parallelogram is input/output, a rectangle is a process and a rounded rectangle is Start/End.` },
            { q: `"Keep asking for the password until it is correct" is an example of…`, o: [`Sequence`, `Selection`, `Iteration`, `Decomposition`], a: 2, why: `Repeating steps is iteration (a loop). Selection is a single decision; sequence is steps one after another.` }
        ],
        exam: {
            cmd: 'State', marks: 2,
            q: `State the purpose of each of these flowchart symbols: (i) a parallelogram (ii) a diamond.`,
            points: [`Parallelogram: input or output`, `Diamond: a decision (a question with a Yes exit and a No exit)`],
            model: `A parallelogram shows an input or an output. A diamond shows a decision, with a Yes branch and a No branch.`,
            tip: `"State" means a short fact. No explanation is needed, so don't spend time writing one.`
        }
    },

    'Pseudocode': {
        simple: `Pseudocode writes an algorithm as structured, code-like English. It skips the strict rules of a real language, so anyone who can program can follow it. Exam questions that include code use Pearson's pseudocode (for example <code>SET total TO 0</code> and <code>SEND total TO DISPLAY</code>), but <b>you can answer in any clear method</b>: pseudocode, a flowchart or program code.`,
        picture: `Like a pencil sketch before a painting: it shows the plan clearly without worrying about every brushstroke.`,
        mistakes: [
            `Mixing up <code>=</code> (comparing, inside IF and WHILE) with <code>SET … TO</code> (storing a value).`,
            `Not closing blocks: every IF needs an END IF and every WHILE needs an END WHILE.`,
            `Starting arrays at 1. In Pearson pseudocode every index starts at <b>0</b>.`
        ],
        check: [
            { q: `In Pearson pseudocode, what is the index of the first item in an array?`, o: [`0`, `1`, `It depends on the array`, `−1`], a: 0, why: `All data structures in the pseudocode command set start at index 0, so names[0] is the first item.` },
            { q: `Which line stores the value 10 in a variable called score?`, o: [`IF score = 10 THEN`, `SET score TO 10`, `SEND 10 TO score`, `RECEIVE score FROM 10`], a: 1, why: `SET … TO assigns a value. "score = 10" inside an IF only compares; SEND outputs; RECEIVE inputs.` }
        ],
        exam: {
            cmd: 'Write', marks: 4,
            q: `Write an algorithm, in pseudocode or program code, that inputs two numbers and displays the larger one.`,
            points: [`Inputs two numbers`, `Compares them using IF … THEN`, `Displays the first number when it is larger`, `Displays the second number otherwise (ELSE), with the IF closed correctly`],
            model: `Input both numbers, compare them, and output whichever is bigger:`,
            code: `RECEIVE a FROM (INTEGER) KEYBOARD\nRECEIVE b FROM (INTEGER) KEYBOARD\nIF a > b THEN\n    SEND a TO DISPLAY\nELSE\n    SEND b TO DISPLAY\nEND IF`,
            tip: `You can answer in Python, C#, Java or pseudocode: examiners mark the logic, not the exact keywords. Indent inside every block so the structure is obvious.`
        }
    },

    'Linear Search': {
        simple: `A <b>linear search</b> checks each item in a list one by one, from the start, until it finds the target or reaches the end. It is simple and works on <b>any</b> list, sorted or not, but it can be slow on a long list because it might have to check every item.`,
        picture: `Looking for a friend in a queue by walking past every person from the front.`,
        mistakes: [
            `Saying a linear search needs a sorted list. It doesn't: that is binary search.`,
            `Carrying on after the item is found, wasting comparisons.`,
            `Not saying what happens when the item is not in the list.`
        ],
        check: [
            { q: `A list has 50 items. What is the largest number of comparisons a linear search could need?`, o: [`1`, `6`, `25`, `50`], a: 3, why: `In the worst case the item is last (or missing), so all 50 items are checked.` },
            { q: `Which is an advantage of a linear search over a binary search?`, o: [`It is always faster`, `It works on unsorted data`, `It halves the list each time`, `It needs no loop`], a: 1, why: `Binary search only works on sorted data. Linear search works on a list in any order.` }
        ],
        exam: {
            cmd: 'Describe', marks: 3,
            q: `Describe how a linear search would find the name "Kofi" in a list of names.`,
            points: [`Start at the first name in the list`, `Compare the current name with "Kofi"; if it matches, stop (found)`, `If not, move to the next name and repeat`, `If the end of the list is reached, "Kofi" is not in the list`],
            model: `Start at the first name and compare it with "Kofi". If it matches, the search stops because the name has been found. If not, move on to the next name and compare again, repeating until "Kofi" is found or the end of the list is reached, which means the name is not in the list.`,
            tip: `"Describe" wants linked steps in order. Use the value from the question ("Kofi") rather than "the item".`
        }
    },

    'Binary Search': {
        simple: `A <b>binary search</b> only works on a <b>sorted</b> list. It checks the middle item. If that is the target, it stops. If the target is smaller, it throws away the upper half; if it is bigger, it throws away the lower half. Then it repeats on what is left. Each comparison halves the list, so even 1,000 items need only about 10 comparisons.`,
        picture: `Guessing a number from 1 to 100 when someone says "higher" or "lower": you always guess the middle.`,
        mistakes: [
            `Using a binary search on an unsorted list. It will give wrong answers.`,
            `Keeping the middle item in the next search. It has already been checked, so the new range starts at middle + 1 or ends at middle − 1.`,
            `Not stating which middle you used when there is an even number of items.`
        ],
        check: [
            { q: `What must be true before a binary search can be used?`, o: [`The list must be sorted`, `The list must have an even number of items`, `The list must contain only numbers`, `The target must be in the list`], a: 0, why: `Binary search throws away half the list depending on whether the target is bigger or smaller than the middle item. That only works if the list is in order.` },
            { q: `About how many comparisons does a binary search need, at most, for 1,000 sorted items?`, o: [`1,000`, `500`, `100`, `10`], a: 3, why: `Each comparison halves the list: 1000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1. That's about 10 steps (2¹⁰ = 1,024).` }
        ],
        exam: {
            cmd: 'Perform', marks: 3,
            q: `Perform a binary search for 25 on this list. Show each item that is compared and what is discarded.`,
            qcode: `[3, 8, 12, 19, 25, 31, 40]`,
            points: [`The middle item, 19, is compared first`, `25 > 19, so 3, 8, 12 and 19 are discarded; the middle of 25, 31, 40 is 31`, `25 < 31, so 31 and 40 are discarded; 25 is compared and found`],
            model: `19 is the middle item. 25 is bigger, so 3, 8, 12 and 19 are discarded. The middle of 25, 31, 40 is 31. 25 is smaller, so 31 and 40 are discarded. The only item left is 25, which matches: found after 3 comparisons.`,
            tip: `Write down the item compared at each stage and which part is thrown away. That is where the marks are.`
        }
    },

    'Bubble Sort': {
        simple: `A <b>bubble sort</b> goes through the list comparing <b>each pair of neighbours</b> and swapping them if they are in the wrong order. One full pass pushes the largest value to the end. It keeps doing passes until a whole pass makes <b>no swaps</b>, which means the list is sorted.`,
        picture: `Bubbles in a fizzy drink: the biggest rise to the top one at a time.`,
        mistakes: [
            `Stopping after one pass. One pass only guarantees that the largest item is in place.`,
            `Comparing items that are not next to each other.`,
            `Forgetting the stopping rule: the sort ends after a pass with no swaps.`
        ],
        check: [
            { q: `After the first pass of a bubble sort into ascending order, what is guaranteed?`, o: [`The smallest item is first`, `The largest item is last`, `The whole list is sorted`, `Half of the list is sorted`], a: 1, why: `The largest value wins every comparison it is part of, so it is carried all the way to the end in the first pass.` },
            { q: `How does a bubble sort know the list is sorted?`, o: [`After exactly n passes`, `When a pass makes no swaps`, `When the first item is the smallest`, `When the middle item is found`], a: 1, why: `If a whole pass makes no swaps, every neighbouring pair is in order, so the list is sorted.` }
        ],
        exam: {
            cmd: 'Perform', marks: 3,
            q: `Perform the first pass of a bubble sort that puts this list into ascending order. Show the list after each comparison.`,
            qcode: `[5, 1, 4, 2]`,
            points: [`5 and 1 are swapped: [1, 5, 4, 2]`, `5 and 4 are swapped: [1, 4, 5, 2]`, `5 and 2 are swapped: [1, 4, 2, 5] at the end of the pass`],
            model: `Compare 5 and 1: swap → [1, 5, 4, 2]. Compare 5 and 4: swap → [1, 4, 5, 2]. Compare 5 and 2: swap → [1, 4, 2, 5]. After the first pass, 5 is in its final place.`,
            tip: `Write the list out again after every comparison. Marks are given for each correct step, even if a later one goes wrong.`
        }
    },

    'Merge Sort': {
        simple: `A <b>merge sort</b> uses <b>divide and conquer</b>. It keeps splitting the list in half until every sub-list has one item (one item is already sorted). Then it <b>merges</b> pairs of sub-lists, always taking the smaller front item first, until one sorted list is left. It is much faster than a bubble sort on big lists, but it needs extra memory for the sub-lists.`,
        picture: `Sorting a huge pile of exam papers by splitting it between friends, each sorting a small pile, then combining the sorted piles two at a time.`,
        mistakes: [
            `Starting to merge before the list has been split right down to single items.`,
            `"Merging" by sticking lists end to end instead of comparing their front items.`,
            `Saying merge sort uses less memory than bubble sort. It uses more.`
        ],
        check: [
            { q: `What is the first stage of a merge sort?`, o: [`Swap neighbouring items`, `Split the list in half repeatedly`, `Find the middle item and compare it`, `Merge pairs of items`], a: 1, why: `A merge sort first divides the list again and again until each sub-list has one item, and only then merges.` },
            { q: `Which is a disadvantage of a merge sort compared with a bubble sort?`, o: [`It is slower on large lists`, `It needs more memory`, `It can't sort numbers`, `It only works on sorted data`], a: 1, why: `Merge sort is faster on large lists, but the sub-lists use extra memory. Bubble sort sorts the list in place.` }
        ],
        exam: {
            cmd: 'Compare', marks: 4,
            q: `Compare a bubble sort and a merge sort.`,
            points: [`Merge sort is usually faster on large lists, whereas bubble sort is slow on large lists`, `Bubble sort needs very little extra memory, whereas merge sort needs extra memory for the sub-lists`, `Bubble sort is simpler to understand and code, whereas merge sort is more complex`, `Bubble sort can stop early if the list is already sorted, whereas merge sort always splits and merges everything`],
            model: `A merge sort is usually much faster than a bubble sort on large lists, because a bubble sort may need many passes. However, a bubble sort sorts the list in place and needs very little extra memory, whereas a merge sort needs extra memory to hold the sub-lists. A bubble sort is also simpler to code, while a merge sort is more complex.`,
            tip: `"Compare" means every point must mention BOTH sorts. Use "whereas" or "but". Facts about only one sort score little.`
        }
    },

    'Comparing Algorithms': {
        simple: `Two algorithms can solve the same problem but differ in <b>efficiency</b>: how much <b>time</b> (number of steps) and <b>memory</b> they need. The best choice depends on the data: how much there is and whether it is already sorted. The spec calls this judging an algorithm's "fitness for purpose".`,
        picture: `Walking, cycling and driving all get you to school. The best choice depends on the distance and the traffic.`,
        mistakes: [
            `Judging speed by how short the code is. Short code can still be slow.`,
            `Ignoring the data: a binary search is only possible if the list is sorted.`,
            `Writing "it is better" without saying better at what: time, memory or ease of coding.`
        ],
        check: [
            { q: `A sorted list of 1,000,000 items is searched many times a day. Which search is most suitable?`, o: [`Linear search`, `Binary search`, `Bubble sort`, `Either: they are equally fast`], a: 1, why: `The list is sorted and very long, so a binary search (about 20 comparisons at most) beats a linear search (up to 1,000,000).` },
            { q: `What does the efficiency of an algorithm usually refer to?`, o: [`How short the code is`, `The time and memory it uses`, `How many comments it has`, `Which language it is written in`], a: 1, why: `An efficient algorithm uses fewer steps (time) and/or less memory to solve the same problem.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `A shop keeps its 20 products in an unsorted list. Explain why a linear search is suitable for searching this list.`,
            points: [`The list is unsorted, and a binary search would need it to be sorted first`, `The list is short (20 items), so checking each item in turn is still fast`],
            model: `A linear search does not need the data to be sorted, so it works on this list without sorting it first. The list is also short, only 20 items, so checking each item one by one is still quick.`,
            tip: `Use the details in the question (unsorted, 20 items). Answers that ignore the scenario often lose marks.`
        }
    },

    'Trace Tables': {
        simple: `A <b>trace table</b> follows an algorithm line by line and records the value of each variable whenever it changes. It shows exactly what an algorithm outputs, and it is the best way to find logic errors. Each column is a variable (plus one for output), and you add a new row each time something changes.`,
        picture: `Like a referee's scorecard: write down the score every time it changes.`,
        mistakes: [
            `Changing a variable before the line that changes it has run.`,
            `Forgetting to check the loop condition one last time: the last row is often where the loop stops.`,
            `Copying every variable onto every row. Only record a value when it changes.`
        ],
        check: [
            { q: `In a trace table, what does each column usually show?`, o: [`A line number only`, `One variable (or the output)`, `A different algorithm`, `A test case`], a: 1, why: `Each variable gets its own column, plus a column for output, so you can see how the values change.` },
            { q: `SET x TO 1, then REPEAT 3 TIMES: SET x TO x * 2. What is x at the end?`, o: [`3`, `6`, `8`, `9`], a: 2, why: `x goes 1 → 2 → 4 → 8. Doubling 1 three times gives 8.` }
        ],
        exam: {
            cmd: 'Complete', marks: 3,
            q: `Complete a trace table for this algorithm.`,
            qcode: `SET total TO 0\nFOR i FROM 1 TO 4 DO\n    SET total TO total + i\nEND FOR\nSEND total TO DISPLAY`,
            points: [`i takes the values 1, 2, 3, 4`, `total takes the values 0, 1, 3, 6, 10`, `The output is 10`],
            model: `One row for each change:`,
            code: ` i | total | output\n---+-------+-------\n   |   0   |\n 1 |   1   |\n 2 |   3   |\n 3 |   6   |\n 4 |  10   |\n   |       |  10`,
            tip: `Fill in one row per change, in order. FOR i FROM 1 TO 4 includes 4. Off-by-one slips are the most common error here.`
        }
    },

    'Flowchart Examples': {
        simple: `To read a flowchart, start at Start and follow the arrows. At each diamond, answer the question and take the matching exit. A loop is simply an arrow that goes back up to an earlier box. When you draw one, use the right symbol for each step and label both exits of every decision.`,
        picture: `A flowchart is a map of the algorithm: the arrows are roads and the diamonds are junctions.`,
        mistakes: [
            `Leaving decision exits unlabelled. Always write Yes/No (or True/False).`,
            `Drawing two arrows out of a process box. Only decisions branch.`,
            `Sending a loop arrow back too far, so a total or counter is reset every time.`
        ],
        check: [
            { q: `How is a loop shown in a flowchart?`, o: [`With a special loop symbol`, `With an arrow back to an earlier step`, `With a dotted line`, `It can't be shown`], a: 1, why: `A flowchart repeats steps by sending the flow back up to an earlier symbol, usually from a decision.` },
            { q: `Which symbol would you use for "total = total + price"?`, o: [`Process (rectangle)`, `Decision (diamond)`, `Input/output (parallelogram)`, `Terminator (rounded box)`], a: 0, why: `A calculation or an assignment is a process, drawn as a rectangle.` }
        ],
        exam: {
            cmd: 'Draw', marks: 4,
            q: `Draw a flowchart for an algorithm that asks for a password, keeps asking until "letmein" is entered, then displays "Access granted".`,
            points: [`Start terminator, then an input (parallelogram) for the password`, `A decision (diamond) testing whether the password = "letmein"`, `The No exit loops back to the input`, `The Yes exit goes to an output (parallelogram) "Access granted", then an End terminator`],
            model: `Start → Input password (parallelogram) → Is password = "letmein"? (diamond). No → arrow back to "Input password". Yes → Output "Access granted" (parallelogram) → End.`,
            tip: `Use the correct symbol for every step: there is often a mark just for that. Label both exits of each diamond.`
        }
    },

    'Pseudocode Examples': {
        simple: `Most algorithm questions use the same few patterns: a running <b>total</b>, a <b>count</b>, finding the <b>largest or smallest</b>, and <b>validating</b> input with a loop. Learn these patterns and most questions become "which patterns do I need, and in what order?".`,
        picture: `Like building with bricks: a few standard pieces build almost anything.`,
        mistakes: [
            `Setting a total or counter to 0 inside the loop, so it resets every time.`,
            `Starting "largest so far" at 0. That fails if every value is negative: start with the first value instead.`,
            `Displaying inside the loop when the question wants one result at the end.`
        ],
        check: [
            { q: `Where should SET total TO 0 go in an algorithm that adds up 10 numbers?`, o: [`Inside the loop, before adding`, `Before the loop starts`, `After the loop ends`, `It isn't needed`], a: 1, why: `The total must start at 0 once, before the loop. Inside the loop it would be reset each time.` },
            { q: `Which is best for "keep asking until the user types a number from 1 to 10"?`, o: [`FOR i FROM 1 TO 10`, `REPEAT … UNTIL the number is valid`, `A single IF … THEN … ELSE`, `No loop is needed`], a: 1, why: `You don't know how many attempts it will take, so use a condition-controlled loop. REPEAT … UNTIL always asks at least once.` }
        ],
        exam: {
            cmd: 'Write', marks: 5,
            q: `Write an algorithm that inputs 10 numbers and then outputs their total and their average.`,
            points: [`Sets the total to 0 before the loop`, `Uses a loop that repeats 10 times`, `Inputs a number inside the loop`, `Adds each number to the total inside the loop`, `After the loop, calculates the average (total / 10) and outputs the total and the average`],
            model: `Initialise, loop, input, update, then output after the loop:`,
            code: `SET total TO 0\nFOR i FROM 1 TO 10 DO\n    RECEIVE num FROM (REAL) KEYBOARD\n    SET total TO total + num\nEND FOR\nSET average TO total / 10\nSEND total TO DISPLAY\nSEND average TO DISPLAY`,
            tip: `Mark schemes reward each building block separately. If you're stuck on one part, still write the others.`
        }
    },

    'Decomposition': {
        simple: `<b>Decomposition</b> means breaking a big problem into <b>smaller sub-problems</b> that are each easier to solve, test and share between programmers. The smaller parts often become separate subprograms (procedures and functions).`,
        picture: `Planning a party: you split it into invitations, food, music and decorations, and different people handle each part.`,
        mistakes: [
            `Mixing up decomposition (breaking into parts) with abstraction (removing unnecessary detail).`,
            `Listing parts that are still huge ("make the game"). Each sub-problem should be small and clear.`
        ],
        check: [
            { q: `Which is an example of decomposition?`, o: [`Ignoring the colour of cars in a traffic simulation`, `Splitting a quiz app into login, questions and scoring parts`, `Using a variable called score`, `Sorting a list`], a: 1, why: `Decomposition is breaking the problem into smaller parts. Ignoring details is abstraction.` },
            { q: `Which is a benefit of decomposition?`, o: [`The program needs no testing`, `Each part can be written and tested separately`, `The program always runs faster`, `Variables are no longer needed`], a: 1, why: `Small parts are easier to write, test and debug, and different people can work on them at the same time.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain one benefit of decomposing a large problem.`,
            points: [`A benefit, e.g. each sub-problem is simpler / parts can be shared between programmers / tested separately / reused`, `A linked reason, e.g. … so the program is finished sooner / errors are easier to find`],
            model: `Each sub-problem can be given to a different programmer, so they can work at the same time and the program is completed more quickly.`,
            tip: `"Explain" needs a point AND a reason linked to it. "So", "because" and "which means" turn a 1-mark statement into a 2-mark answer.`
        }
    },

    'Abstraction': {
        simple: `<b>Abstraction</b> means <b>removing details that don't matter</b> for the problem, so you can focus on the ones that do. A model of the real world (a map, a game, a simulation) keeps only what is needed. In a program, the details that matter become variables, data structures and subprograms.`,
        picture: `A metro map ignores real distances and streets. It keeps only stations, lines and connections, because that's all a traveller needs.`,
        mistakes: [
            `Saying abstraction is "making it simpler" without saying which detail is removed and why.`,
            `Mixing it up with decomposition.`
        ],
        check: [
            { q: `A program models a dice for a board game. Which is a good abstraction?`, o: [`Storing the dice's colour and weight`, `A random whole number from 1 to 6`, `A 3D model of the dice's corners`, `What the dice is made of`], a: 1, why: `In a game only the result matters, so the dice becomes a random number from 1 to 6.` },
            { q: `What is abstraction?`, o: [`Breaking a problem into parts`, `Removing unnecessary detail to focus on what matters`, `Writing comments in code`, `Testing with extreme data`], a: 1, why: `Abstraction hides or removes the details that are not relevant to solving the problem.` }
        ],
        exam: {
            cmd: 'Describe', marks: 2,
            q: `A program simulates the traffic lights at a road junction. Describe how abstraction could be used in this program.`,
            points: [`Says what detail is removed, e.g. the make and colour of cars, the weather, the drivers`, `Says what is kept, e.g. the colour of each light stored as a variable, how long each light stays on, the number of cars waiting`],
            model: `Details that do not affect the traffic flow, such as the make and colour of the cars, are ignored. Only the important parts are kept, such as the current colour of each light, stored in a variable, and how long each light stays on.`,
            tip: `Always tie abstraction to the scenario: name what is removed AND what is kept.`
        }
    }
};

const VALIDATION_LEARN = {
    simple: `<b>Validation</b> is an <b>automatic check, done by the program,</b> that input is <b>sensible and allowed</b> before it is used. The main checks are: <b>range</b> (between limits), <b>length</b> (number of characters), <b>presence</b> (not left empty), <b>type</b> (e.g. a whole number) and <b>format / lookup</b> (matches a pattern, or is in a list of allowed values). Validation can't prove that data is <i>correct</i>, only that it is <i>reasonable</i>.`,
    picture: `A door supervisor can check that you're over 18, but can't tell whether you've spelled your name correctly.`,
    mistakes: [
        `Saying validation makes data correct. A valid date of birth can still be the wrong one.`,
        `Using a single IF when a loop is needed: the user must be asked again and again until the input is valid.`,
        `Writing the condition with AND instead of OR: a mark is invalid if it is below 0 OR above 100.`
    ],
    check: [
        { q: `An age must be from 11 to 18. Which validation check is this?`, o: [`Presence check`, `Length check`, `Range check`, `Type check`], a: 2, why: `Checking that a value lies between a lower and an upper limit is a range check.` },
        { q: `A user enters a date of birth that is valid but wrong. What does this show?`, o: [`Validation didn't run`, `Validation checks that data is reasonable, not that it is correct`, `A range check is needed`, `The data is erroneous`], a: 1, why: `Validation checks that data follows the rules. It has no way of knowing whether sensible data is true.` }
    ],
    exam: {
        cmd: 'Write', marks: 4,
        q: `Write an algorithm that asks the user to enter a mark from 0 to 100 and keeps asking until a valid mark is entered.`,
        points: [`Inputs the mark`, `Uses a loop (WHILE or REPEAT … UNTIL) to repeat the input`, `The condition checks both limits, e.g. mark < 0 OR mark > 100`, `Shows an error message when the input is invalid`],
        model: `Ask once, then keep asking while the mark is out of range:`,
        code: `RECEIVE mark FROM (INTEGER) KEYBOARD\nWHILE mark < 0 OR mark > 100 DO\n    SEND 'Invalid: enter a mark from 0 to 100' TO DISPLAY\n    RECEIVE mark FROM (INTEGER) KEYBOARD\nEND WHILE`,
        tip: `Note the OR. Using AND here is a classic mistake: no number is both below 0 and above 100, so the loop would never run.`
    }
};

NOTES_LEARN['programming'] = {
    'Data Types': {
        simple: `A <b>data type</b> tells the computer what kind of value is stored, so it knows how much memory to use and which operations make sense. The five you need are <b>integer</b> (whole number), <b>real</b> (number with a decimal part), <b>Boolean</b> (True or False), <b>char</b> (a single character) and <b>string</b> (text).`,
        picture: `Like containers in a kitchen: you wouldn't keep soup in an envelope.`,
        mistakes: [
            `Storing phone numbers as integers. They can start with 0, may contain + or spaces, and you never do maths with them: use a string.`,
            `Writing "number" instead of "integer" or "real". Examiners want the exact type.`,
            `Forgetting that input arrives as text: convert it (e.g. <code>int(input())</code>) before doing maths.`
        ],
        check: [
            { q: `What is the most suitable data type for the phone number 07700 900123?`, o: [`Integer`, `Real`, `String`, `Boolean`], a: 2, why: `It starts with 0 and you never do arithmetic with it, so it should be stored as a string.` },
            { q: `Which of these values is a real?`, o: [`42`, `3.75`, `"42"`, `True`], a: 1, why: `3.75 has a decimal part, so it is a real (a float in Python). 42 is an integer, "42" is a string and True is a Boolean.` }
        ],
        exam: {
            cmd: 'State', marks: 3,
            q: `A program stores details about a cinema ticket. State the most suitable data type for: (i) the price, 7.50 (ii) whether the ticket is a child ticket (iii) the seat row, a single letter such as F.`,
            points: [`Price: real`, `Child ticket: Boolean`, `Seat row: char (character)`],
            model: `Price: real. Child ticket: Boolean. Seat row: char.`,
            tip: `Just give the type. For a single character, "char" is more precise than "string".`
        }
    },

    'Variables & Constants': {
        simple: `A <b>variable</b> is a named memory location whose value can <b>change</b> while the program runs, such as a score. A <b>constant</b> is a named value that is set once and <b>does not change</b> while the program runs, such as a tax rate or π. A constant only needs changing in one place, and the program can't change it by mistake.`,
        picture: `A variable is a whiteboard you keep rewriting. A constant is a printed sign on the wall.`,
        mistakes: [
            `Saying a constant can never be changed at all. The programmer can edit it in the code; it just can't change while the program runs.`,
            `Using single-letter names (x, n) for important values instead of descriptive names.`
        ],
        check: [
            { q: `Which value should be stored as a constant?`, o: [`A player's score`, `The number of lives left`, `The number of minutes in an hour`, `The user's name`], a: 2, why: `There are always 60 minutes in an hour, so the value never changes while the program runs. The others do.` },
            { q: `Why use a constant for a tax rate?`, o: [`It makes the program run faster`, `It only needs changing in one place if the rate changes`, `The user can change it`, `It uses no memory`], a: 1, why: `The value is written in one place, so if the rate changes the programmer edits one line, and the program can't accidentally change it while running.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain why a programmer might use a constant to store the tax rate in a program.`,
            points: [`The value only needs to be updated in one place …`, `… so every calculation uses the new value and none are missed`, `The value can't be changed by mistake while the program runs`, `A name such as TAX_RATE makes the code easier to understand than the number 0.2`],
            model: `If the tax rate changes, the programmer only has to update the constant in one place, so every calculation uses the new rate and none are missed. It also means the value can't be changed by mistake while the program is running.`,
            tip: `Two linked ideas = two marks. Avoid just "it is easier": say what is easier and why.`
        }
    },

    'Operators': {
        simple: `<b>Arithmetic</b> operators do maths: + − * / plus <b>DIV</b> (whole-number division) and <b>MOD</b> (the remainder). <b>Relational</b> operators compare two values and give True or False: = (== in code), ≠ (&lt;&gt; or !=), &lt;, &gt;, &lt;=, &gt;=. <b>Logic</b> operators combine conditions: AND, OR, NOT.`,
        picture: `Share 17 sweets between 5 friends: each gets 17 DIV 5 = 3, and 17 MOD 5 = 2 are left over.`,
        mistakes: [
            `Mixing up DIV and MOD. DIV is how many whole times; MOD is what's left over.`,
            `Writing "x &gt; 5 AND &lt; 10". Both sides need a full comparison: x &gt; 5 AND x &lt; 10.`,
            `Using = to compare in Python, where comparing needs ==.`
        ],
        check: [
            { q: `What is 23 MOD 4?`, o: [`5`, `3`, `5.75`, `4`], a: 1, why: `4 goes into 23 five whole times (20), leaving 3. MOD gives the remainder.` },
            { q: `Which expression is True when age is 15?`, o: [`age > 15`, `age >= 13 AND age <= 19`, `age < 13 OR age > 19`, `NOT (age = 15)`], a: 1, why: `15 is at least 13 AND at most 19, so both sides are True and AND gives True.` }
        ],
        exam: {
            cmd: 'Write', marks: 2,
            q: `A number is even if it divides by 2 with no remainder. Write a condition that is True when the variable num is even.`,
            points: [`Uses MOD (% in Python) with 2`, `Compares the result with 0`],
            model: `Check that the remainder after dividing by 2 is 0:`,
            code: `num MOD 2 = 0        # Python: num % 2 == 0`,
            tip: `MOD is the go-to operator for "is divisible by", "every nth item" and "even or odd".`
        }
    },

    'Selection (IF/ELSE)': {
        simple: `<b>Selection</b> lets a program choose what to do depending on a condition. <code>IF</code> runs a block only when its condition is True; <code>ELSE</code> runs when it is False; more conditions can be chained (ELSE IF, or elif in Python). An IF inside another IF is called <b>nested</b> selection.`,
        picture: `A fork in the road: the condition is the signpost, and you can only take one path.`,
        mistakes: [
            `Putting conditions in the wrong order. In a grade checker, test >= 70 before >= 50, or a mark of 75 gets caught by the first test.`,
            `Using separate IFs where ELSE IF is needed, so more than one branch runs.`,
            `Leaving gaps or overlaps at the boundaries (for example, &lt; 50 and &gt; 50 both miss exactly 50).`
        ],
        check: [
            { q: `mark is 65. IF mark >= 50 THEN grade = "Pass" ELSE IF mark >= 70 THEN grade = "Merit". What is grade?`, o: [`Merit`, `Pass`, `Nothing`, `An error`], a: 1, why: `The first True condition wins. 65 >= 50 is True, so "Pass" is chosen and the rest is skipped. (Even 80 would get "Pass": the order is wrong!)` },
            { q: `Which construct lets a program choose between different paths?`, o: [`Sequence`, `Selection`, `Iteration`, `Assignment`], a: 1, why: `Selection (IF statements) chooses which code to run depending on a condition.` }
        ],
        exam: {
            cmd: 'Write', marks: 4,
            q: `Write an algorithm that inputs a temperature and displays "Cold" if it is below 10, "Warm" if it is from 10 to 25, and "Hot" if it is above 25.`,
            points: [`Inputs the temperature`, `Tests for below 10 and displays "Cold"`, `Tests the middle range correctly (10 to 25 inclusive) and displays "Warm"`, `Displays "Hot" for above 25, with ELSE / END IF used correctly`],
            model: `Test the lowest range first, then the middle range; whatever is left is hot:`,
            code: `RECEIVE temp FROM (REAL) KEYBOARD\nIF temp < 10 THEN\n    SEND 'Cold' TO DISPLAY\nELSE\n    IF temp <= 25 THEN\n        SEND 'Warm' TO DISPLAY\n    ELSE\n        SEND 'Hot' TO DISPLAY\n    END IF\nEND IF`,
            tip: `Check your boundaries using the exact values in the question (10 and 25 here). They are exactly what examiners test.`
        }
    },

    'Iteration (Loops)': {
        simple: `<b>Iteration</b> repeats code. A <b>count-controlled</b> loop (FOR) repeats a set number of times. A <b>condition-controlled</b> loop repeats until something changes: <code>WHILE</code> checks its condition <b>before</b> each pass (so it might run 0 times), and <code>REPEAT … UNTIL</code> checks <b>after</b> each pass (so it always runs at least once).`,
        picture: `FOR is "do 10 push-ups". WHILE is "keep running while you have energy". REPEAT … UNTIL is "taste the soup, and keep adding salt until it tastes right".`,
        mistakes: [
            `Infinite loops: nothing inside the loop ever changes the condition.`,
            `Off-by-one errors: FOR i FROM 1 TO 10 runs 10 times, but FOR i FROM 0 TO 10 runs 11 times.`,
            `Using a FOR loop when you don't know in advance how many repeats are needed.`
        ],
        check: [
            { q: `Which loop always runs at least once?`, o: [`WHILE … DO`, `REPEAT … UNTIL`, `FOR … FROM … TO`, `None of them`], a: 1, why: `REPEAT … UNTIL checks its condition at the end, so the body always runs once first. WHILE checks first and may never run.` },
            { q: `How many times does FOR i FROM 0 TO 5 repeat?`, o: [`5`, `6`, `4`, `0`], a: 1, why: `It runs for i = 0, 1, 2, 3, 4 and 5: six times. Both ends are included.` }
        ],
        exam: {
            cmd: 'Describe', marks: 4,
            q: `Describe the difference between a count-controlled loop and a condition-controlled loop. Give an example of when each would be used.`,
            points: [`A count-controlled loop repeats a fixed number of times, known before it starts`, `Example, e.g. inputting exactly 10 test scores`, `A condition-controlled loop repeats until (or while) a condition is met, so the number of repeats isn't known in advance`, `Example, e.g. asking for a password until the correct one is entered`],
            model: `A count-controlled loop repeats a fixed number of times, known before it starts, for example inputting exactly 10 test scores. A condition-controlled loop repeats until a condition is met, so the number of repeats is not known in advance, for example asking for a password until the correct one is entered.`,
            tip: `When a question asks for examples, make them specific. "For a game" scores nothing; "asking until the password is correct" does.`
        }
    },

    'Arrays': {
        simple: `An <b>array</b> stores many values of the <b>same data type</b> under <b>one name</b>. Each value has a numbered position called an <b>index</b> (starting at 0 in Pearson pseudocode). A <b>2D array</b> is a grid with rows and columns, like a table or a game board: <code>board[row, column]</code>. Arrays let one loop process lots of data instead of needing many separate variables.`,
        picture: `A row of numbered lockers (1D), or cinema seats found by row and seat number (2D).`,
        mistakes: [
            `Off-by-one: an array of 5 items has indexes 0 to 4, so names[5] doesn't exist.`,
            `Putting different data types in one array. Use a record for related values of different types.`,
            `Swapping the row and column in a 2D array.`
        ],
        check: [
            { q: `SET scores TO [12, 7, 19, 4]. What is scores[2]?`, o: [`7`, `19`, `12`, `4`], a: 1, why: `Indexes start at 0: scores[0] = 12, scores[1] = 7, scores[2] = 19.` },
            { q: `What is the best way to store the marks of 30 students in 5 tests?`, o: [`30 separate variables`, `A 1D array of 5 items`, `A 2D array with 30 rows and 5 columns`, `A single string`], a: 2, why: `A grid of students × tests fits a 2D array: marks[student, test].` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain why an array would be used to store the names of 30 students, rather than 30 separate variables.`,
            points: [`All the names are stored under one identifier`, `A loop can process every name using the index, so the code is shorter / easier to change`],
            model: `An array stores all 30 names under one name, so a single loop can use the index to process every name. The code is much shorter and easier to change than writing the same instructions for 30 separate variables.`,
            tip: `Benefits of arrays nearly always link to loops: "one name plus an index, so one loop can process them all".`
        }
    },

    'Functions & Procedures': {
        simple: `A <b>subprogram</b> is a named block of code that does one job and can be called whenever it's needed. A <b>function</b> returns a value (like <code>LENGTH(name)</code>); a <b>procedure</b> carries out a task but doesn't return a value. <b>Parameters</b> pass data in. Subprograms avoid repeated code and make programs easier to test, read and reuse.`,
        picture: `A vending machine: you put in money and a choice (the parameters), and it hands back a drink (the return value).`,
        mistakes: [
            `Saying a procedure returns a value. Only functions do.`,
            `Calling a function but not using its result (not storing or displaying what it returns).`,
            `Displaying the answer inside a function when the question says it should <i>return</i> it.`
        ],
        check: [
            { q: `What is the main difference between a function and a procedure?`, o: [`A function returns a value; a procedure doesn't`, `A procedure is faster`, `A function can't have parameters`, `There is no difference`], a: 0, why: `Both are subprograms, but only a function sends a value back to the code that called it.` },
            { q: `Which is a benefit of using subprograms?`, o: [`Code is repeated more often`, `The same code can be reused without rewriting it`, `Variables are no longer needed`, `The program can't crash`], a: 1, why: `A subprogram is written once and called many times, so there is less repetition and testing and updating are easier.` }
        ],
        exam: {
            cmd: 'Write', marks: 3,
            q: `Write a function called area that takes the length and width of a rectangle as parameters and returns its area.`,
            points: [`Function header with the name area and two parameters`, `Calculates length * width`, `Returns the result`],
            model: `In pseudocode, and the same thing in Python:`,
            code: `FUNCTION area(length, width)\nBEGIN FUNCTION\n    RETURN length * width\nEND FUNCTION\n\n# Python\ndef area(length, width):\n    return length * width`,
            tip: `If the question says "returns", your answer must use RETURN. Displaying the result instead loses the mark.`
        }
    },

    'Local & Global Variables': {
        simple: `A <b>local</b> variable is created inside a subprogram and only exists while that subprogram runs: nothing outside can see or change it. A <b>global</b> variable is declared in the main program and can be used anywhere. Good programs use mostly local variables and parameters, because then subprograms can't interfere with each other by accident.`,
        picture: `Local is the notes on your own desk. Global is the class noticeboard that anyone can write on.`,
        mistakes: [
            `Thinking a local variable keeps its value between calls. It is created again each time.`,
            `Making everything global, which makes errors hard to track down.`
        ],
        check: [
            { q: `A variable is created inside a procedure. Where can it be used?`, o: [`Anywhere in the program`, `Only inside that procedure`, `Only in the main program`, `In every procedure`], a: 1, why: `It is local: it only exists inside the procedure that created it, and disappears when the procedure ends.` },
            { q: `Why are local variables usually preferred?`, o: [`They use more memory`, `Other parts of the program can't change them by accident`, `They are quicker to type`, `They never need a data type`], a: 1, why: `A local variable can only be changed inside its own subprogram, which prevents accidental changes elsewhere and makes the subprogram easier to test and reuse.` }
        ],
        exam: {
            cmd: 'Explain', marks: 4,
            q: `Explain two advantages of using local variables in subprograms.`,
            points: [`Advantage 1, e.g. it can only be changed inside its own subprogram`, `… explained, e.g. so other parts of the program can't change it by mistake, avoiding hard-to-find errors`, `Advantage 2, e.g. its memory is freed when the subprogram ends / the same name can be used in other subprograms`, `… explained, e.g. so memory is used efficiently / programmers working on different parts don't clash`],
            model: `A local variable can only be changed inside its own subprogram, so another part of the program can't change it by mistake, which avoids hard-to-find errors. Also, its memory is freed when the subprogram ends, so the program uses memory more efficiently.`,
            tip: `For "Explain two…", write two short paragraphs, each with a point and a "so…" reason.`
        }
    },

    'Validation Techniques': VALIDATION_LEARN,
    'Validation': VALIDATION_LEARN,

    'String Handling': {
        simple: `A <b>string</b> is a sequence of characters, and each character has a position (an index, starting at 0). Common string operations are: finding the <b>length</b>, <b>concatenation</b> (joining strings with + or &), taking a <b>substring</b> or slice (part of a string), changing <b>case</b> (upper or lower), and converting between strings and numbers.`,
        picture: `Beads on a string: you can count them, add more, or cut out a section.`,
        mistakes: [
            `Forgetting that the first character is at index 0.`,
            `Adding strings that look like numbers: "5" + "3" gives "53", not 8. Convert them first.`,
            `Off-by-one in slices: in Python, word[0:3] gives indexes 0, 1 and 2 (three characters).`
        ],
        check: [
            { q: `word = "COMPUTER". What is LENGTH(word)?`, o: [`7`, `8`, `9`, `0`], a: 1, why: `C-O-M-P-U-T-E-R has 8 characters.` },
            { q: `What is "12" + "3" when both are strings?`, o: [`15`, `"123"`, `An error`, `"12 3"`], a: 1, why: `With strings, + joins them together (concatenation), giving "123".` }
        ],
        exam: {
            cmd: 'Write', marks: 3,
            q: `A username is made from the first three letters of a surname followed by the person's age, e.g. Patel aged 15 gives "Pat15". Write code to create the username from the variables surname and age.`,
            points: [`Takes the first three characters of surname`, `Converts age to a string (or uses & in pseudocode, which converts it)`, `Joins them in the right order and stores or displays the result`],
            model: `Slice the surname, convert the age to text, then join them:`,
            code: `# Python\nusername = surname[0:3] + str(age)\n\n# Pearson pseudocode (& joins and converts to a string)\nSET username TO ''\nFOR i FROM 0 TO 2 DO\n    SET username TO username & surname[i]\nEND FOR\nSET username TO username & age`,
            tip: `Any language is accepted. Show the number-to-text conversion clearly: it is often a separate mark.`
        }
    },

    'Data Structures': {
        simple: `A <b>data structure</b> organises related data so it can be used efficiently. In the spec: <b>1D arrays</b> (a list of items of one type), <b>2D arrays</b> (a table or grid) and <b>records</b>, which group related <b>fields</b> of <b>different types</b> about one thing (e.g. a student's name: string, age: integer, paid: Boolean). An array of records works like a table where each row is one record.`,
        picture: `A record is one contact card. An array of records is your whole contacts list.`,
        mistakes: [
            `Saying an array can hold different data types. In the exam, an array holds one type; use a record for mixed fields.`,
            `Mixing up a field (one item in a record) and a record (all the fields about one thing).`
        ],
        check: [
            { q: `Which structure is best for a book's title (text), number of pages (whole number) and price (decimal)?`, o: [`A 1D array`, `A record`, `A Boolean`, `A single integer`], a: 1, why: `The fields have different data types and describe one thing, which is exactly what a record is for.` },
            { q: `A game board is 8 squares by 8 squares. Which structure fits best?`, o: [`A string`, `A 2D array`, `A record`, `A constant`], a: 1, why: `A grid of rows and columns maps directly onto a 2D array: board[row, column].` }
        ],
        exam: {
            cmd: 'Describe', marks: 3,
            q: `A school stores each student's name, year group and whether they have paid for a trip. Describe a suitable data structure to store this for all the students.`,
            points: [`A record for each student`, `Fields with suitable types: name (string), year group (integer), paid (Boolean)`, `An array of these records, one element per student`],
            model: `Use a record for each student with three fields: name (string), year group (integer) and paid (Boolean). Store all the records in a one-dimensional array, so each element of the array is one student.`,
            tip: `When describing a structure: name it, list the fields, and give each field a data type.`
        }
    },

    'File Handling': {
        simple: `Values in variables are lost when a program ends. Writing to a <b>text file</b> stores data <b>permanently</b> on secondary storage, so it can be loaded again next time. The steps are: <b>open</b> the file (to read, write or append), <b>read or write</b>, then <b>close</b> it. Write mode replaces the whole file; append mode adds to the end.`,
        picture: `Saving a game: without a save file, all your progress disappears when you switch off.`,
        mistakes: [
            `Opening in write mode when you meant to add data. It wipes what was already there.`,
            `Forgetting to close the file, so data may not be saved.`,
            `Forgetting that lines read from a file are strings, often with a newline at the end. Convert and strip them before use.`
        ],
        check: [
            { q: `Why would a program store high scores in a text file?`, o: [`To make it run faster`, `So the scores are kept after the program closes`, `So they use less memory`, `Because variables can't hold numbers`], a: 1, why: `Variables are held in RAM and lost when the program ends. A file on secondary storage keeps the data.` },
            { q: `Which mode adds a new line to the end of a file without deleting what's there?`, o: [`Read`, `Write`, `Append`, `Close`], a: 2, why: `Append keeps the contents and writes after them. Write mode replaces the whole file.` }
        ],
        exam: {
            cmd: 'Write', marks: 3,
            q: `Write code that adds a new name, stored in the variable name, to the end of the text file members.txt.`,
            points: [`Opens members.txt in append mode`, `Writes the name (followed by a new line)`, `Closes the file`],
            model: `Open in append mode, write, close:`,
            code: `# Python\nfile = open('members.txt', 'a')\nfile.write(name + '\\n')\nfile.close()`,
            tip: `Open → read/write → close. Three steps, often three marks. Always make the mode clear.`
        }
    },

    'Readable Code': {
        simple: `Readable code is easier to understand, debug and update, whether by you later or by another programmer. Use <b>comments</b> to explain what sections of code do, <b>descriptive names</b> for variables, constants and subprograms (<code>totalPrice</code>, not <code>tp</code>), consistent <b>indentation</b> to show the structure, and blank lines to separate sections.`,
        picture: `A tidy, labelled kitchen: anyone can find the spoons.`,
        mistakes: [
            `Writing comments that just repeat the code ("add 1 to x") instead of explaining its purpose.`,
            `Saying readable code runs faster. It doesn't; it is easier to maintain.`
        ],
        check: [
            { q: `Which is the most descriptive name for the number of lives left in a game?`, o: [`x`, `l`, `livesLeft`, `variable1`], a: 2, why: `livesLeft says exactly what is stored, so the code explains itself.` },
            { q: `What happens to comments when the program runs?`, o: [`They make it faster`, `They are ignored`, `They catch errors`, `They use lots of memory`], a: 1, why: `Comments are ignored when the program is translated and run. They are only there to help people.` }
        ],
        exam: {
            cmd: 'Explain', marks: 4,
            q: `Explain two ways a programmer can make code easier to read.`,
            points: [`Way 1, e.g. comments`, `How it helps, e.g. explain what each section does, so another programmer can understand and update it`, `Way 2, e.g. descriptive names / indentation`, `How it helps, e.g. the purpose of each variable is clear / indentation shows which lines are inside each loop or IF`],
            model: `Comments explain what each section of code does, so another programmer can quickly understand and update it. Indentation shows which lines belong inside each loop or IF statement, so the structure is clear and errors are easier to spot.`,
            tip: `Choose techniques from the spec (comments, descriptive names, indentation), then say how each one helps a reader.`
        }
    },

    'Testing': {
        simple: `Testing checks that a program works and finds errors. There are three types of error: <b>syntax</b> (breaks the rules of the language, so it won't run, e.g. a missing bracket), <b>runtime</b> (crashes while running, e.g. dividing by zero) and <b>logic</b> (runs but gives the wrong result, e.g. &lt; instead of &lt;=). A <b>test plan</b> lists tests with <b>normal</b> data (should be accepted), <b>boundary</b> data (at the very edges of what is allowed) and <b>erroneous</b> data (should be rejected), each with an expected result.`,
        picture: `For ages 11 to 18: normal data is 15, boundary data is 11 and 18, and erroneous data is "abc" or −5.`,
        mistakes: [
            `Calling a wrong answer a syntax error. If it runs and gives the wrong result, it's a logic error.`,
            `Leaving out the expected result in a test plan. Every test needs one.`,
            `Choosing "boundary" values that are nowhere near the limits.`
        ],
        check: [
            { q: `A program runs, but the average it calculates is always too big. Which type of error is this?`, o: [`Syntax error`, `Runtime error`, `Logic error`, `Validation error`], a: 2, why: `The program runs without crashing but gives the wrong result, so it is a logic error.` },
            { q: `Valid quantities are 1 to 50. Which is boundary test data?`, o: [`25`, `50`, `"ten"`, `−3`], a: 1, why: `50 is right on the edge of the valid range. 25 is normal; "ten" and −3 are erroneous.` }
        ],
        exam: {
            cmd: 'Complete', marks: 3,
            q: `A program accepts exam marks from 0 to 100. Complete a test plan with one example each of normal, boundary and erroneous test data, and the expected result of each.`,
            points: [`Normal, e.g. 56 → accepted`, `Boundary, e.g. 0 or 100 → accepted`, `Erroneous, e.g. "abc" or −7 → rejected with an error message`],
            model: `Normal: 56, accepted. Boundary: 100, accepted. Erroneous: "abc", rejected with an error message.`,
            tip: `Always give the expected result. Erroneous data should be rejected safely, not crash the program.`
        }
    }
};
