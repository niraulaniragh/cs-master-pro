/**
 * notes-4cp0.js - new and rewritten revision notes so the Learn section covers
 * every point of the Pearson Edexcel International GCSE Computer Science (4CP0)
 * specification. Written in our own words. Loaded straight after notes.js.
 *
 * NotesSpec.place() adds a section, or replaces one with the same title, while
 * keeping the order of the tabs.
 */
const NotesSpec = {
    place(topic, title, section, where = {}) {
        if (typeof NOTES === 'undefined') return;
        const old = NOTES[topic] || {};
        const entries = Object.entries(old).filter(([key]) => key !== title);
        let at = Object.keys(old).indexOf(title);
        if (where.after) {
            const i = entries.findIndex(([key]) => key === where.after);
            if (i >= 0) at = i + 1;
        }
        if (where.before) {
            const i = entries.findIndex(([key]) => key === where.before);
            if (i >= 0) at = i;
        }
        if (at < 0 || at > entries.length) at = entries.length;
        entries.splice(at, 0, [title, section]);
        NOTES[topic] = Object.fromEntries(entries);
    },
    /** Add HTML to the start or end of an existing section. */
    addTo(topic, title, html, position = 'end') {
        if (typeof NOTES === 'undefined' || !NOTES[topic] || !NOTES[topic][title]) return;
        const section = NOTES[topic][title];
        section.content = position === 'start' ? html + section.content : section.content + html;
    }
};

/* =========================================================================
   Topic 1: Problem solving
   ========================================================================= */

NotesSpec.place('problem-solving', 'Pseudocode', {
    content: `
<h2>Pseudocode</h2>
<p class="spec-ref">Specification 1.1.1, 1.1.2 · Pearson pseudocode command set</p>
<div class="definition-box">
    <strong>Pseudocode:</strong> a way of writing an algorithm that looks like program code but is not tied to one programming language. It is written for people to read, so the logic matters more than perfect syntax.
</div>
<p>Paper 1 questions are written in Pearson's <strong>pseudocode command set</strong>. You may answer in any clear pseudocode or in real code, but you must be able to read this style quickly. These notes use it throughout.</p>

<h3>Variables, constants and arrays</h3>
<pre><code class="language-plaintext">SET score TO 0
SET name TO 'Ada'
SET total TO price * quantity
CONST REAL VAT
SET VAT TO 0.2              # a constant is set once and never changes
SET marks TO [56, 72, 91]   # a one-dimensional array
SET marks[0] TO 60          # indexes start at 0
SET grid[2, 3] TO 'X'       # a two-dimensional array: [row, column]
SET size TO LENGTH(name)    # 3</code></pre>

<h3>Input and output</h3>
<pre><code class="language-plaintext">SEND 'What is your name?' TO DISPLAY
RECEIVE name FROM (STRING) KEYBOARD
RECEIVE age FROM (INTEGER) KEYBOARD
SEND 'Hello ' &amp; name TO DISPLAY      # &amp; joins (concatenates) strings</code></pre>

<h3>Selection</h3>
<pre><code class="language-plaintext">IF age &gt;= 18 THEN
    SEND 'Adult ticket' TO DISPLAY
ELSE
    SEND 'Child ticket' TO DISPLAY
END IF</code></pre>

<h3>Repetition (loops)</h3>
<table class="notes-table">
    <tr><th>Loop</th><th>Type</th><th>When to use it</th></tr>
    <tr><td><code>WHILE … DO … END WHILE</code></td><td>Condition checked first</td><td>May run zero times, e.g. keep going while the player has lives</td></tr>
    <tr><td><code>REPEAT … UNTIL …</code></td><td>Condition checked last</td><td>Always runs at least once, e.g. ask for a password until it is right</td></tr>
    <tr><td><code>REPEAT n TIMES … END REPEAT</code></td><td>Count-controlled</td><td>Do something a set number of times</td></tr>
    <tr><td><code>FOR i FROM a TO b DO … END FOR</code></td><td>Count-controlled</td><td>Count through numbers (add <code>STEP</code> to count in jumps)</td></tr>
    <tr><td><code>FOR EACH item FROM list DO … END FOREACH</code></td><td>Count-controlled</td><td>Visit every item in an array or string</td></tr>
</table>
<pre><code class="language-plaintext">SET count TO 1
WHILE count &lt;= 5 DO
    SEND count TO DISPLAY
    SET count TO count + 1
END WHILE

REPEAT
    RECEIVE password FROM (STRING) KEYBOARD
UNTIL password = 'open-sesame'

FOR index FROM 0 TO LENGTH(marks) - 1 DO
    SEND marks[index] TO DISPLAY
END FOR

FOR n FROM 0 TO 100 STEP 25 DO       # 0, 25, 50, 75, 100
    SEND n TO DISPLAY
END FOR

SET total TO 0
FOR EACH mark FROM marks DO
    SET total TO total + mark
END FOREACH</code></pre>

<h3>Subprograms</h3>
<pre><code class="language-plaintext">PROCEDURE showWelcome (name)
BEGIN PROCEDURE
    SEND 'Welcome, ' &amp; name TO DISPLAY
END PROCEDURE

FUNCTION rectangleArea (width, height)
BEGIN FUNCTION
    SET area TO width * height
    RETURN area
END FUNCTION

showWelcome ('Sam')
SET floor TO rectangleArea (4, 5)    # floor is 20</code></pre>

<h3>Files, random numbers and comments</h3>
<pre><code class="language-plaintext">READ scores.txt record          # reads the next record from the file
WRITE scores.txt name, score    # writes one record to the file
SET roll TO RANDOM(5) + 1       # RANDOM(n) gives 0 to n, so this is 1 to 6
# Anything after a hash is a comment</code></pre>

<h3>Operators</h3>
<table class="notes-table">
    <tr><th>Arithmetic</th><th>Relational</th><th>Logical</th></tr>
    <tr><td><code>+ - * /</code> add, subtract, multiply, divide<br><code>^</code> exponent (power)<br><code>MOD</code> remainder<br><code>DIV</code> whole-number division</td>
        <td><code>=</code> equal to<br><code>&lt;&gt;</code> not equal to<br><code>&gt;</code> <code>&gt;=</code> <code>&lt;</code> <code>&lt;=</code></td>
        <td><code>AND</code> both true<br><code>OR</code> at least one true<br><code>NOT</code> reverses true/false</td></tr>
</table>

<h3>Pseudocode and Python side by side</h3>
<table class="notes-table">
    <tr><th>Pearson pseudocode</th><th>Python</th></tr>
    <tr><td><code>SET x TO 5</code></td><td><code>x = 5</code></td></tr>
    <tr><td><code>SEND x TO DISPLAY</code></td><td><code>print(x)</code></td></tr>
    <tr><td><code>RECEIVE x FROM (INTEGER) KEYBOARD</code></td><td><code>x = int(input())</code></td></tr>
    <tr><td><code>a MOD b</code> / <code>a DIV b</code> / <code>a ^ b</code></td><td><code>a % b</code> / <code>a // b</code> / <code>a ** b</code></td></tr>
    <tr><td><code>a &lt;&gt; b</code></td><td><code>a != b</code></td></tr>
    <tr><td><code>'Hi ' &amp; name</code></td><td><code>"Hi " + name</code></td></tr>
    <tr><td><code>LENGTH(word)</code></td><td><code>len(word)</code></td></tr>
    <tr><td><code>RANDOM(5)</code></td><td><code>random.randint(0, 5)</code></td></tr>
    <tr><td><code>FOR i FROM 1 TO 10 DO</code></td><td><code>for i in range(1, 11):</code></td></tr>
</table>

<div class="tip-box">
    <strong>Exam tips:</strong> indent everything inside an <code>IF</code> or loop, close every block (<code>END IF</code>, <code>END WHILE</code>, <code>END FOR</code>…), remember arrays start at index 0, and remember <code>RANDOM(n)</code> can return both 0 and n.
</div>
`,
    keyPoints: [
        'Assignment is <code>SET x TO value</code>; output is <code>SEND … TO DISPLAY</code>; input is <code>RECEIVE x FROM (TYPE) KEYBOARD</code>.',
        '<code>WHILE</code> checks its condition first (may run 0 times); <code>REPEAT … UNTIL</code> checks last (runs at least once).',
        'Arrays and strings start at index 0; <code>&amp;</code> joins strings; <code>LENGTH()</code> gives the size.',
        'A <code>FUNCTION</code> returns a value with <code>RETURN</code>; a <code>PROCEDURE</code> does not.',
        '<code>MOD</code> gives the remainder, <code>DIV</code> the whole-number part, <code>^</code> raises to a power.'
    ]
});

NotesSpec.addTo('problem-solving', 'Algorithms & Flowcharts', `
<h3>The official flowchart symbols</h3>
<table class="notes-table">
    <tr><th>Symbol</th><th>Name</th><th>Meaning</th></tr>
    <tr><td>Rounded rectangle (oval)</td><td>Terminator</td><td>Start or end of the algorithm</td></tr>
    <tr><td>Rectangle</td><td>Process</td><td>An instruction or calculation, e.g. <em>total = total + 1</em></td></tr>
    <tr><td>Diamond</td><td>Decision</td><td>A yes/no question with two exits</td></tr>
    <tr><td>Parallelogram</td><td>Input / output</td><td>Data coming in or going out</td></tr>
    <tr><td>Rectangle with double sides</td><td>Subprocess</td><td>A subprogram that has its own, separate flowchart</td></tr>
    <tr><td>Arrow</td><td>Flow line</td><td>Shows the order the steps happen in</td></tr>
</table>
`);

NotesSpec.addTo('problem-solving', 'Pseudocode Examples', `
<div class="info-box">These examples use a simplified pseudocode style. Exam questions use Pearson's command set (<code>SET … TO</code>, <code>SEND … TO DISPLAY</code>), which is explained in the <strong>Pseudocode</strong> section.</div>
`, 'start');

NotesSpec.place('problem-solving', 'Decomposition', {
    content: `
<h2>Decomposition and Problem Analysis</h2>
<p class="spec-ref">Specification 1.2.1, 1.2.2</p>
<div class="definition-box">
    <strong>Decomposition:</strong> breaking a large problem down into smaller sub-problems that are easier to understand, solve and test. Each sub-problem can be broken down again until every part is simple enough to code.
</div>

<h3>Why decompose?</h3>
<ul>
    <li>Small problems are easier to understand and solve.</li>
    <li>Different people can work on different parts at the same time.</li>
    <li>Each part can be tested on its own, so errors are easier to find.</li>
    <li>Parts can become subprograms and be reused in other programs.</li>
</ul>

<h3>Example: a quiz program</h3>
<pre><code class="language-plaintext">Quiz program
├── Set up the quiz (load the questions, set score to 0)
├── Ask each question
│   ├── Show the question and the options
│   ├── Get the player's answer
│   └── Check the answer and update the score
└── Show the result (score, percentage, message)</code></pre>
<p>A diagram like this is called a <strong>structure diagram</strong>. Each box could become its own subprogram.</p>

<h3>Analyse the problem first</h3>
<p>Before designing a solution, work out the requirements:</p>
<table class="notes-table">
    <tr><th>Part</th><th>Question to ask</th><th>Quiz example</th></tr>
    <tr><td><strong>Inputs</strong></td><td>What data does the program receive?</td><td>The player's answers</td></tr>
    <tr><td><strong>Outputs</strong></td><td>What does it show or produce?</td><td>Questions, final score, a message</td></tr>
    <tr><td><strong>Processing</strong></td><td>What calculations and decisions are needed?</td><td>Compare each answer with the correct one, add 1 to the score, work out the percentage</td></tr>
    <tr><td><strong>Initialisation</strong></td><td>What starting values are needed?</td><td>score = 0, question number = 1</td></tr>
</table>

<div class="example-box">
    <strong>Worked example:</strong> a cinema charges £8 per adult and £5 per child. The program asks how many of each and shows the total cost.
    <ul>
        <li><strong>Inputs:</strong> number of adults, number of children</li>
        <li><strong>Processing:</strong> total = adults × 8 + children × 5</li>
        <li><strong>Output:</strong> the total cost</li>
        <li><strong>Initialisation:</strong> the two prices, stored as constants</li>
    </ul>
<pre><code class="language-plaintext">CONST INTEGER ADULT_PRICE
SET ADULT_PRICE TO 8
CONST INTEGER CHILD_PRICE
SET CHILD_PRICE TO 5
RECEIVE adults FROM (INTEGER) KEYBOARD
RECEIVE children FROM (INTEGER) KEYBOARD
SET total TO adults * ADULT_PRICE + children * CHILD_PRICE
SEND 'Total cost: £' &amp; total TO DISPLAY</code></pre>
</div>

<div class="tip-box">
    <strong>Exam tip:</strong> "Decompose" means list the sub-problems clearly, not write code. "Analyse the requirements" means name the inputs, outputs, processing and initialisation.
</div>
`,
    keyPoints: [
        'Decomposition breaks a problem into smaller sub-problems that are easier to solve, test and share out.',
        'A structure diagram shows a problem broken into levels of sub-problems.',
        'Analyse a problem by finding its inputs, outputs, processing and initialisation.',
        'Each sub-problem can become a subprogram that can be reused.'
    ]
});

NotesSpec.place('problem-solving', 'Abstraction', {
    content: `
<h2>Abstraction</h2>
<p class="spec-ref">Specification 1.2.3, 1.2.4</p>
<div class="definition-box">
    <strong>Abstraction:</strong> removing details that are not needed, so you can focus on what matters for the problem you are solving.
</div>

<h3>Everyday examples</h3>
<ul>
    <li>A <strong>metro map</strong> shows stations and how lines connect, but not real distances, streets or bends.</li>
    <li>A <strong>sat-nav</strong> shows roads and junctions, not every tree and building.</li>
    <li>A <strong>football video game</strong> models players' speed and skill, not what they ate for breakfast.</li>
</ul>

<h3>Modelling the real world</h3>
<p>To model something, decide which features affect the result and leave out the rest. A model of a car park needs the number of spaces, how many cars arrive and leave each hour and the opening times. The colour of the cars does not matter.</p>

<h3>Abstraction in programs</h3>
<ul>
    <li><strong>Variables and records</strong> stand for real things using only the data needed, e.g. a student record with name, form and mark (not height or favourite food).</li>
    <li><strong>Subprograms</strong> hide how something works: you can call <code>LENGTH(name)</code> without knowing how it counts the characters.</li>
</ul>

<div class="example-box">
    <strong>Example: a dice.</strong> A real throw depends on weight, bounce and air. For a game, all that matters is a random whole number from 1 to 6.
<pre><code class="language-plaintext">FUNCTION rollDice ()
BEGIN FUNCTION
    RETURN RANDOM(5) + 1        # RANDOM(5) gives 0 to 5
END FUNCTION</code></pre>
<pre><code class="language-python">import random

def roll_dice():
    return random.randint(1, 6)</code></pre>
</div>

<div class="example-box">
    <strong>Example: a bank account.</strong> The bank only needs the owner and the balance, plus actions that change the balance.
<pre><code class="language-python">account = {"owner": "Sam", "balance": 50.0}

def deposit(account, amount):
    account["balance"] = account["balance"] + amount

deposit(account, 20)
print(account["balance"])   # 70.0</code></pre>
</div>

<table class="notes-table">
    <tr><th></th><th>Decomposition</th><th>Abstraction</th></tr>
    <tr><td>What it does</td><td>Splits a problem into smaller parts</td><td>Removes unnecessary detail</td></tr>
    <tr><td>Question it answers</td><td>"What are the parts of this problem?"</td><td>"What matters for this problem?"</td></tr>
</table>

<div class="warning">
    <strong>Watch out:</strong> too much abstraction makes a model inaccurate. A weather model that ignored wind would give wrong forecasts.
</div>
`,
    keyPoints: [
        'Abstraction removes unnecessary detail to focus on what matters.',
        'Models of the real world keep only the features that affect the result.',
        'Variables, records and subprograms are abstractions in code.',
        'Too much abstraction makes a model or simulation inaccurate.'
    ]
});

NotesSpec.place('problem-solving', 'Comparing Algorithms', {
    content: `
<h2>Comparing and Evaluating Algorithms</h2>
<p class="spec-ref">Specification 1.1.7, 1.1.8, 1.1.9</p>
<div class="definition-box">
    <strong>Efficiency:</strong> how much time (number of steps or comparisons) and memory an algorithm needs, especially as the amount of data grows.
</div>

<h3>Searching</h3>
<table class="notes-table">
    <tr><th></th><th>Linear search</th><th>Binary search</th></tr>
    <tr><td>Does the data need sorting?</td><td>No</td><td>Yes</td></tr>
    <tr><td>How it works</td><td>Checks each item in turn</td><td>Checks the middle item and throws away half each time</td></tr>
    <tr><td>Worst case for 1,000 items</td><td>1,000 comparisons</td><td>10 comparisons</td></tr>
    <tr><td>Worst case for 1,000,000 items</td><td>1,000,000 comparisons</td><td>20 comparisons</td></tr>
    <tr><td>Best for</td><td>Small or unsorted lists</td><td>Large sorted lists</td></tr>
</table>

<h3>Sorting</h3>
<table class="notes-table">
    <tr><th></th><th>Bubble sort</th><th>Merge sort</th></tr>
    <tr><td>Speed on large lists</td><td>Slow: up to n − 1 passes, roughly n² comparisons</td><td>Fast: roughly n × log₂ n steps</td></tr>
    <tr><td>Nearly sorted lists</td><td>Fast, if it stops after a pass with no swaps</td><td>Same speed whatever the order</td></tr>
    <tr><td>Memory</td><td>Sorts in place, little extra memory</td><td>Needs extra memory for the sublists</td></tr>
    <tr><td>Difficulty to code</td><td>Simple</td><td>More complex (often recursive)</td></tr>
</table>

<h3>Choosing an algorithm</h3>
<p>The best choice depends on the data: how much there is, whether it is already sorted, how much memory is available, how often the algorithm runs and which data structure holds it. Binary search, for example, needs to jump straight to the middle item, which an array allows.</p>

<div class="example-box">
    <strong>Example:</strong> a phone keeps 2,000 contacts in alphabetical order. Which search should it use?<br>
    <strong>Answer:</strong> binary search. The list is already sorted, so it needs at most 11 comparisons (2¹¹ = 2,048), while a linear search could need 2,000.
</div>

<h3>Is it fit for purpose?</h3>
<ul>
    <li>Does it give the correct output for <strong>normal</strong>, <strong>boundary</strong> and <strong>erroneous</strong> test data?</li>
    <li>Does it meet <em>every</em> requirement in the problem?</li>
    <li>Is it efficient enough for the amount of data?</li>
    <li>Is it easy to read and maintain?</li>
</ul>
<p>Use a <strong>trace table</strong> with test data to check the logic step by step.</p>

<div class="tip-box">
    <strong>Exam tip:</strong> when comparing two algorithms, make a point about each one and link it to the scenario, e.g. "The list is sorted, so a binary search can be used, which needs far fewer comparisons."
</div>
`,
    keyPoints: [
        'Linear search works on any list; binary search needs sorted data but is far faster on large lists.',
        'Binary search halves the list each time: about 10 comparisons for 1,000 items, 20 for a million.',
        'Bubble sort is simple and memory-light but slow; merge sort is fast but uses extra memory.',
        'Judge an algorithm on correctness (test data), efficiency and readability.'
    ]
}, { after: 'Merge Sort' });

/* =========================================================================
   Topic 2: Programming
   ========================================================================= */

NotesSpec.place('programming', 'Operators', {
    content: `
<h2>Operators</h2>
<p class="spec-ref">Specification 2.5.1, 2.5.2, 2.5.3</p>

<h3>Arithmetic operators</h3>
<table class="notes-table">
    <tr><th>Operation</th><th>Pseudocode</th><th>Python</th><th>Example</th><th>Result</th></tr>
    <tr><td>Add</td><td><code>+</code></td><td><code>+</code></td><td>7 + 2</td><td>9</td></tr>
    <tr><td>Subtract</td><td><code>-</code></td><td><code>-</code></td><td>7 − 2</td><td>5</td></tr>
    <tr><td>Multiply</td><td><code>*</code></td><td><code>*</code></td><td>7 * 2</td><td>14</td></tr>
    <tr><td>Divide</td><td><code>/</code></td><td><code>/</code></td><td>7 / 2</td><td>3.5</td></tr>
    <tr><td>Integer division</td><td><code>DIV</code></td><td><code>//</code></td><td>7 DIV 2</td><td>3</td></tr>
    <tr><td>Modulus (remainder)</td><td><code>MOD</code></td><td><code>%</code></td><td>7 MOD 2</td><td>1</td></tr>
    <tr><td>Exponent (power)</td><td><code>^</code></td><td><code>**</code></td><td>2 ^ 3</td><td>8</td></tr>
</table>

<h3>Handy uses of MOD and DIV</h3>
<ul>
    <li><strong>Even or odd:</strong> <code>n MOD 2 = 0</code> means n is even.</li>
    <li><strong>Every 3rd item:</strong> <code>IF i MOD 3 = 0 THEN</code></li>
    <li><strong>Last digit of a number:</strong> <code>n MOD 10</code></li>
    <li><strong>Minutes to hours:</strong> 135 minutes → <code>135 DIV 60</code> = 2 hours and <code>135 MOD 60</code> = 15 minutes.</li>
    <li><strong>Wrapping round:</strong> <code>(hour + 1) MOD 12</code> goes back to 0 after 11.</li>
</ul>

<h3>Relational (comparison) operators</h3>
<table class="notes-table">
    <tr><th>Meaning</th><th>Pseudocode</th><th>Python</th></tr>
    <tr><td>Equal to</td><td><code>=</code></td><td><code>==</code></td></tr>
    <tr><td>Not equal to</td><td><code>&lt;&gt;</code></td><td><code>!=</code></td></tr>
    <tr><td>Greater than / greater than or equal to</td><td><code>&gt;</code> / <code>&gt;=</code></td><td><code>&gt;</code> / <code>&gt;=</code></td></tr>
    <tr><td>Less than / less than or equal to</td><td><code>&lt;</code> / <code>&lt;=</code></td><td><code>&lt;</code> / <code>&lt;=</code></td></tr>
</table>
<p>A comparison always gives a Boolean: <strong>True</strong> or <strong>False</strong>.</p>

<h3>Logical operators</h3>
<ul>
    <li><code>AND</code>: true only if <em>both</em> conditions are true. <code>IF age &gt;= 13 AND age &lt;= 19 THEN</code> (a teenager)</li>
    <li><code>OR</code>: true if <em>at least one</em> condition is true. <code>IF day = 'Sat' OR day = 'Sun' THEN</code> (the weekend)</li>
    <li><code>NOT</code>: reverses a condition. <code>IF NOT finished THEN</code></li>
</ul>

<h3>Order of operations</h3>
<p>Brackets first, then <code>^</code>, then <code>* / DIV MOD</code>, then <code>+ -</code>, then comparisons, then <code>NOT</code>, <code>AND</code>, <code>OR</code>. So <code>2 + 3 * 4</code> is 14, but <code>(2 + 3) * 4</code> is 20. When in doubt, add brackets.</p>

<div class="warning">
    <strong>Common mistakes in Python:</strong> <code>=</code> stores a value but <code>==</code> compares; <code>/</code> always gives a decimal (<code>6 / 3</code> is <code>2.0</code>); <code>"5" + 3</code> is an error, so convert first with <code>int("5") + 3</code>.
</div>
`,
    keyPoints: [
        'MOD gives the remainder (7 MOD 2 = 1); DIV gives the whole-number part (7 DIV 2 = 3).',
        'In Python, MOD is %, DIV is //, exponent is **, and "not equal" is !=.',
        'Comparisons give True or False; AND needs both true, OR needs at least one, NOT reverses.',
        'Brackets are worked out first; use them to make the order clear.'
    ]
});

NotesSpec.place('programming', 'Selection (IF/ELSE)', {
    content: `
<h2>Selection (IF / ELSE)</h2>
<p class="spec-ref">Specification 2.2.1, 2.2.2</p>
<div class="definition-box">
    <strong>Selection:</strong> choosing which instructions run, depending on whether a condition is true or false. In a flowchart it is a decision (diamond).
</div>

<h3>One choice</h3>
<pre><code class="language-plaintext">IF temperature &gt; 30 THEN
    SEND 'Stay in the shade' TO DISPLAY
END IF</code></pre>

<h3>Two choices</h3>
<pre><code class="language-plaintext">IF password = 'secret123' THEN
    SEND 'Access granted' TO DISPLAY
ELSE
    SEND 'Wrong password' TO DISPLAY
END IF</code></pre>

<h3>More than two choices</h3>
<p>In Pearson pseudocode you put one <code>IF</code> inside another (a <strong>nested IF</strong>). Python uses <code>elif</code>.</p>
<pre><code class="language-plaintext">RECEIVE mark FROM (INTEGER) KEYBOARD
IF mark &gt;= 70 THEN
    SEND 'Grade A' TO DISPLAY
ELSE
    IF mark &gt;= 50 THEN
        SEND 'Grade B' TO DISPLAY
    ELSE
        SEND 'Grade C' TO DISPLAY
    END IF
END IF</code></pre>
<pre><code class="language-python">mark = int(input("Enter your mark: "))
if mark &gt;= 70:
    print("Grade A")
elif mark &gt;= 50:
    print("Grade B")
else:
    print("Grade C")</code></pre>

<h3>Combining conditions</h3>
<pre><code class="language-python">if age &gt;= 12 and has_ticket:
    print("Welcome to the film")
if weather == "rain" or weather == "snow":
    print("Take a coat")</code></pre>

<div class="warning">
    <strong>Common mistakes:</strong>
    <ul>
        <li><strong>Wrong order:</strong> checking <code>mark &gt;= 50</code> before <code>mark &gt;= 70</code> gives a mark of 85 a B, because the first true condition wins.</li>
        <li><strong>Boundaries:</strong> <code>&gt;</code> and <code>&gt;=</code> differ when the value is exactly on the limit. Test the limit itself.</li>
        <li>Forgetting <code>END IF</code> in pseudocode, or the colon and indentation in Python.</li>
    </ul>
</div>
`,
    keyPoints: [
        'Selection runs different code depending on a condition (IF, ELSE, nested IF or elif).',
        'Conditions are checked in order and the first true one wins, so order matters.',
        'Use AND / OR to combine conditions.',
        'Always test values exactly on a boundary (e.g. 50 and 70).'
    ]
});

NotesSpec.place('programming', 'Local & Global Variables', {
    content: `
<h2>Local and Global Variables, Parameters and Return Values</h2>
<p class="spec-ref">Specification 2.3.5, 2.6.1, 2.6.2, 2.6.3</p>
<div class="definition-box">
    <strong>Local variable:</strong> created inside a subprogram. It only exists while that subprogram runs and cannot be used outside it.<br>
    <strong>Global variable:</strong> created outside all subprograms. It can be used anywhere in the program.
</div>

<pre><code class="language-python">total = 0                 # global

def add_bonus(points):     # points is a parameter
    bonus = 5              # local: only exists inside add_bonus
    return points + bonus  # the result is passed back out

total = total + add_bonus(10)
print(total)               # 15
print(bonus)               # NameError: bonus does not exist out here</code></pre>

<h3>Why use local variables?</h3>
<ul>
    <li>Other parts of the program cannot change them by accident.</li>
    <li>Subprograms are self-contained, so they are easier to test and reuse.</li>
    <li>The same name can be used safely in different subprograms.</li>
    <li>Memory is freed when the subprogram ends.</li>
</ul>
<p>Global variables are useful for values the whole program needs, such as settings. Use them sparingly: any part of the program can change them, which makes errors hard to trace. In Python, a function must say <code>global name</code> before it can change a global variable.</p>
<pre><code class="language-python">lives = 3

def lose_life():
    global lives
    lives = lives - 1</code></pre>

<h3>Passing data in and out</h3>
<ul>
    <li><strong>Parameters</strong> pass data <em>into</em> a subprogram.</li>
    <li>A <strong>function</strong> passes a value back <em>out</em> with <code>RETURN</code>; a <strong>procedure</strong> does not return a value.</li>
</ul>
<pre><code class="language-plaintext">FUNCTION average (a, b, c)
BEGIN FUNCTION
    RETURN (a + b + c) / 3
END FUNCTION

SET result TO average (6, 7, 8)     # result is 7</code></pre>

<h3>Built-in and library subprograms</h3>
<p>Languages come with ready-made subprograms, such as <code>len()</code>, <code>print()</code>, <code>input()</code> and <code>round()</code> in Python, plus libraries such as <code>random</code> and <code>math</code>. Using them saves time, and they are already tested.</p>
<pre><code class="language-python">import random
import math

dice = random.randint(1, 6)
side = math.sqrt(49)    # 7.0</code></pre>

<div class="tip-box">
    <strong>Benefits of subprograms (2.6.1):</strong> code is written once and reused, programs are shorter and easier to read, each part can be tested separately, and work can be shared between programmers.
</div>
`,
    keyPoints: [
        'Local variables live only inside their subprogram; global variables can be used anywhere.',
        'Prefer local variables: they cannot be changed by accident elsewhere and make subprograms reusable.',
        'Parameters pass data in; a function returns a value, a procedure does not.',
        'Built-in and library subprograms save time and are already tested.'
    ]
}, { after: 'Functions & Procedures' });

NotesSpec.place('programming', 'Readable Code', {
    content: `
<h2>Writing Readable Code</h2>
<p class="spec-ref">Specification 2.1.2, 2.1.7</p>
<p>Code is read far more often than it is written: by your teacher, by the examiner, by teammates and by you in six months' time. Readable code is quicker to understand, debug and improve.</p>

<h3>Techniques</h3>
<table class="notes-table">
    <tr><th>Technique</th><th>Why it helps</th></tr>
    <tr><td><strong>Comments</strong> (<code>#</code>)</td><td>Explain <em>why</em> the code does something, or what a section is for</td></tr>
    <tr><td><strong>Descriptive names</strong> for variables, constants and subprograms</td><td><code>total_price</code> says what it holds; <code>tp</code> or <code>x</code> does not</td></tr>
    <tr><td><strong>Indentation</strong></td><td>Shows which lines belong inside an IF or loop (required in Python)</td></tr>
    <tr><td><strong>Constants</strong> for fixed values</td><td><code>VAT_RATE</code> is clearer than 0.2 and only needs changing in one place</td></tr>
    <tr><td><strong>Subprograms</strong></td><td>Break the code into named, self-contained parts</td></tr>
    <tr><td><strong>White space</strong></td><td>Blank lines separate the sections of a program</td></tr>
</table>

<h3>Before and after</h3>
<pre><code class="language-python">a = float(input())
b = a * 0.2
print(a + b)</code></pre>
<pre><code class="language-python"># Works out the price of an item including VAT
VAT_RATE = 0.2

def price_with_vat(price):
    return price + price * VAT_RATE

item_price = float(input("Price before VAT: £"))
print("Price with VAT: £", price_with_vat(item_price))</code></pre>
<p>Both programs do the same thing, but the second explains itself.</p>

<h3>Improving a program</h3>
<p>When asked for strengths, weaknesses or improvements, think about:</p>
<ul>
    <li><strong>Readability:</strong> names, comments, indentation, constants</li>
    <li><strong>Robustness:</strong> validation so bad input cannot crash it</li>
    <li><strong>Efficiency:</strong> fewer repeated steps, loops instead of copied code</li>
    <li><strong>Maintainability:</strong> subprograms, no repeated "magic numbers"</li>
</ul>
`,
    keyPoints: [
        'Use comments, descriptive names and consistent indentation.',
        'Store fixed values in named constants.',
        'Break programs into subprograms with clear names.',
        'Readable code is easier to debug, maintain and share.'
    ]
}, { before: 'Testing' });

NotesSpec.place('programming', 'Testing', {
    content: `
<h2>Errors and Testing</h2>
<p class="spec-ref">Specification 2.1.3, 2.1.4, 2.1.5, 2.1.6</p>

<h3>Three types of error</h3>
<table class="notes-table">
    <tr><th>Type</th><th>What happens</th><th>Example</th></tr>
    <tr><td><strong>Syntax error</strong></td><td>The code breaks the rules of the language, so it will not run at all. The translator reports it.</td><td><code>if score &gt; 10</code> with the colon missing; <code>pritn("Hi")</code></td></tr>
    <tr><td><strong>Logic error</strong></td><td>The program runs but gives the wrong result. Hardest to spot, because there is no error message.</td><td>Using <code>&gt;</code> instead of <code>&gt;=</code>; <code>average = a + b / 2</code> without brackets</td></tr>
    <tr><td><strong>Runtime error</strong></td><td>The program crashes while running.</td><td>Dividing by zero, an index outside the list, <code>int("abc")</code>, a missing file</td></tr>
</table>

<h3>Reading Python error messages</h3>
<p>The last line tells you the <strong>type</strong> of error; the line number tells you <strong>where</strong> to look.</p>
<table class="notes-table">
    <tr><th>Message</th><th>Usual cause</th></tr>
    <tr><td><code>SyntaxError</code></td><td>Missing colon, bracket or quote; misspelt keyword</td></tr>
    <tr><td><code>IndentationError</code></td><td>Lines inside a block are not lined up</td></tr>
    <tr><td><code>NameError</code></td><td>Variable used before it is created, often a typo</td></tr>
    <tr><td><code>TypeError</code></td><td>Mixing types, e.g. <code>"Age: " + 15</code></td></tr>
    <tr><td><code>ValueError</code></td><td>Converting text that isn't a number, e.g. <code>int("ten")</code></td></tr>
    <tr><td><code>IndexError</code></td><td>Index past the end of a list or string</td></tr>
    <tr><td><code>ZeroDivisionError</code></td><td>Dividing by 0</td></tr>
</table>

<h3>Test data</h3>
<ul>
    <li><strong>Normal:</strong> sensible data that should be accepted.</li>
    <li><strong>Boundary:</strong> data at the very edge of the allowed range, which should still be accepted.</li>
    <li><strong>Erroneous:</strong> data that should be rejected: outside the range, or the wrong type.</li>
</ul>

<h3>A test plan</h3>
<div class="example-box">
    A school club accepts ages 11 to 18.
    <table class="notes-table">
        <tr><th>Test</th><th>Type</th><th>Data</th><th>Expected result</th></tr>
        <tr><td>1</td><td>Normal</td><td>15</td><td>Accepted</td></tr>
        <tr><td>2</td><td>Boundary</td><td>11</td><td>Accepted</td></tr>
        <tr><td>3</td><td>Boundary</td><td>18</td><td>Accepted</td></tr>
        <tr><td>4</td><td>Erroneous (just below)</td><td>10</td><td>Rejected with a message</td></tr>
        <tr><td>5</td><td>Erroneous (just above)</td><td>19</td><td>Rejected with a message</td></tr>
        <tr><td>6</td><td>Erroneous (wrong type)</td><td>"twelve"</td><td>Rejected, program does not crash</td></tr>
    </table>
    A full test plan also has columns for the <strong>actual result</strong> and whether the test <strong>passed</strong>.
</div>

<h3>Finding logic errors</h3>
<p>Use a <strong>trace table</strong>: follow the program line by line and record each variable's value. Where the table differs from what you expected is where the logic error is.</p>

<div class="tip-box">
    <strong>Exam tip:</strong> testing values just inside <em>and</em> just outside each limit is the best way to catch <code>&gt;</code> / <code>&gt;=</code> mistakes.
</div>
`,
    keyPoints: [
        'Syntax errors stop a program running; logic errors give wrong results; runtime errors crash it while it runs.',
        'Test with normal, boundary (at the limits) and erroneous (should be rejected) data.',
        'A test plan lists each test, its data, the expected result and the actual result.',
        'Trace tables help find logic errors by tracking variable values line by line.'
    ]
});

/* =========================================================================
   Topic 3: Data
   ========================================================================= */

NotesSpec.place('data', 'Signed Numbers', {
    content: `
<h2>Negative Numbers: Sign and Magnitude, Two's Complement</h2>
<p class="spec-ref">Specification 3.1.2</p>
<p>With 8 bits, an <strong>unsigned</strong> integer can hold 0 to 255. To store negative numbers, one bit has to show the sign. There are two methods.</p>

<h3>Sign and magnitude</h3>
<p>The left-most bit (the <strong>most significant bit</strong>, MSB) is the sign: <strong>0 = positive</strong>, <strong>1 = negative</strong>. The other 7 bits hold the size of the number.</p>
<table class="notes-table">
    <tr><th>Denary</th><th>Sign</th><th>Magnitude</th><th>8-bit pattern</th></tr>
    <tr><td>+37</td><td>0</td><td>0100101</td><td>00100101</td></tr>
    <tr><td>−37</td><td>1</td><td>0100101</td><td>10100101</td></tr>
</table>
<ul>
    <li>Range with 8 bits: <strong>−127 to +127</strong>.</li>
    <li>Problem 1: there are two zeros (00000000 = +0 and 10000000 = −0).</li>
    <li>Problem 2: ordinary binary addition gives wrong answers, so the CPU needs extra rules.</li>
</ul>

<h3>Two's complement</h3>
<p>The MSB has a <strong>negative place value</strong>. In 8 bits the column values are:</p>
<table class="notes-table">
    <tr><td><strong>−128</strong></td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr>
</table>
<ul>
    <li>Range with 8 bits: <strong>−128 to +127</strong>, with only one zero.</li>
    <li>Normal binary addition works, which is why computers use it.</li>
</ul>

<div class="example-box">
    <strong>Denary to two's complement: −37</strong>
    <ol>
        <li>Write +37 in binary: <code>00100101</code></li>
        <li>Flip every bit: <code>11011010</code></li>
        <li>Add 1: <code>11011011</code></li>
    </ol>
    Check: −128 + 64 + 16 + 8 + 2 + 1 = −37 ✓<br>
    <strong>Shortcut:</strong> starting from the right, copy the bits up to and including the first 1, then flip all the rest.
</div>

<div class="example-box">
    <strong>Two's complement to denary: 11101100</strong><br>
    −128 + 64 + 32 + 8 + 4 = <strong>−20</strong>
</div>

<div class="example-box">
    <strong>Adding: 5 + (−3)</strong>
<pre><code class="language-plaintext">   00000101    (+5)
 + 11111101    (−3)
 = 1 00000010  → ignore the carry out of the 8 bits → 00000010 = +2</code></pre>
</div>

<div class="tip-box">
    <strong>Quick check:</strong> in two's complement, a number starting with 1 is negative and one starting with 0 is positive, just as in sign and magnitude, but only two's complement treats the 1 as −128.
</div>
`,
    keyPoints: [
        'Sign and magnitude: the first bit is the sign (1 = negative); 8-bit range −127 to +127, with two zeros.',
        "Two's complement: the first bit is worth −128 in 8 bits; range −128 to +127, one zero, and addition works.",
        'To make a negative number: write the positive, flip the bits, add 1.',
        'To read one: add −128 (if the first bit is 1) to the other place values.'
    ]
}, { after: 'Binary Numbers' });

NotesSpec.place('data', 'Binary Shifts', {
    content: `
<h2>Binary Shifts</h2>
<p class="spec-ref">Specification 3.1.4</p>
<div class="definition-box">
    <strong>Binary shift:</strong> moving every bit in a binary number a set number of places to the left or right.
</div>

<h3>Logical shifts</h3>
<p>Empty places are filled with <strong>0</strong>, and bits pushed off the end are lost.</p>
<ul>
    <li>A <strong>left</strong> shift of 1 place <strong>multiplies by 2</strong> (2 places × 4, 3 places × 8).</li>
    <li>A <strong>right</strong> shift of 1 place <strong>divides by 2</strong>, dropping any remainder.</li>
</ul>
<div class="example-box">
<pre><code class="language-plaintext">00010110  (22)
logical shift left 2  → 01011000  (88)   22 × 4 = 88
logical shift right 1 → 00001011  (11)   22 ÷ 2 = 11</code></pre>
</div>

<h3>What can go wrong</h3>
<ul>
    <li><strong>Lost precision:</strong> shifting an odd number right loses the remainder: 00000111 (7) → 00000011 (3), not 3.5.</li>
    <li><strong>Overflow:</strong> shifting left can push a 1 off the end: 11000000 (192) → 10000000 (128). The true answer, 384, needs 9 bits.</li>
</ul>

<h3>Arithmetic shifts (for signed numbers)</h3>
<p>Arithmetic shifts keep the sign of a two's complement number.</p>
<ul>
    <li><strong>Arithmetic right shift:</strong> the sign bit (MSB) is copied into the empty places on the left, so negative numbers stay negative.</li>
    <li><strong>Arithmetic left shift:</strong> bits move left and 0s fill in on the right. If the sign bit changes, the result has overflowed and is wrong.</li>
</ul>
<div class="example-box">
<pre><code class="language-plaintext">11110000  (−16)
arithmetic shift right 2 → 11111100  (−4)   −16 ÷ 4 = −4 ✓
logical shift right 2    → 00111100  (60)   sign lost ✗

11111010  (−6)
arithmetic shift left 1  → 11110100  (−12)  −6 × 2 = −12 ✓

01100000  (96)
arithmetic shift left 1  → 11000000  (−64)  sign changed: overflow ✗</code></pre>
</div>

<div class="tip-box">
    <strong>Exam tip:</strong> the question will say whether a shift is <em>logical</em> or <em>arithmetic</em>. Write the bits out in full, shift them, then convert to check your answer.
</div>
`,
    keyPoints: [
        'Logical shifts fill empty places with 0; bits shifted off the end are lost.',
        'Each place left multiplies by 2; each place right divides by 2 (the remainder is lost).',
        'An arithmetic right shift copies the sign bit, so negative numbers stay negative.',
        'Overflow happens when a result needs more bits than are available.'
    ]
});

NotesSpec.place('data', 'Units & File Sizes', {
    content: `
<h2>Units of Storage and File Sizes</h2>
<p class="spec-ref">Specification 3.3.1, 3.3.4</p>

<h3>The basic units</h3>
<table class="notes-table">
    <tr><th>Unit</th><th>Size</th></tr>
    <tr><td>bit (b)</td><td>a single binary digit, 0 or 1</td></tr>
    <tr><td>nibble</td><td>4 bits</td></tr>
    <tr><td>byte (B)</td><td>8 bits</td></tr>
</table>

<h3>Binary and decimal multiples</h3>
<p>The International Electrotechnical Commission (IEC) defines two sets of units. Binary units go up in powers of 2; decimal units go up in powers of 10.</p>
<table class="notes-table">
    <tr><th>Binary unit</th><th>Bytes</th><th>Decimal unit</th><th>Bytes</th></tr>
    <tr><td>kibibyte (KiB)</td><td>2¹⁰ = 1,024</td><td>kilobyte (kB)</td><td>10³ = 1,000</td></tr>
    <tr><td>mebibyte (MiB)</td><td>2²⁰ = 1,048,576</td><td>megabyte (MB)</td><td>10⁶ = 1,000,000</td></tr>
    <tr><td>gibibyte (GiB)</td><td>2³⁰ = 1,073,741,824</td><td>gigabyte (GB)</td><td>10⁹</td></tr>
    <tr><td>tebibyte (TiB)</td><td>2⁴⁰</td><td>terabyte (TB)</td><td>10¹²</td></tr>
</table>
<ul>
    <li>Going <strong>up</strong> a binary unit: divide by 1,024. Going up a decimal unit: divide by 1,000.</li>
    <li>Bits to bytes: divide by 8.</li>
</ul>
<div class="example-box">
    <strong>Why it matters:</strong> a "500 GB" drive holds 500,000,000,000 bytes. Divided by 1,073,741,824, that is about <strong>465.7 GiB</strong>, which is why a computer seems to show less space than the box promised.
</div>

<h3>Calculating file sizes</h3>
<p>Work out the size in <strong>bits</strong> first, then convert.</p>

<div class="example-box">
    <strong>Image:</strong> width × height × colour depth<br>
    An 800 × 600 image with 24-bit colour:
    <ul>
        <li>800 × 600 × 24 = 11,520,000 bits</li>
        <li>÷ 8 = 1,440,000 bytes</li>
        <li>÷ 1,024 = <strong>1,406.25 KiB</strong> (or ÷ 1,000 = 1,440 kB = 1.44 MB)</li>
    </ul>
</div>

<div class="example-box">
    <strong>Sound:</strong> sample rate × bit depth × number of channels × length in seconds<br>
    10 seconds of CD-quality stereo (44,100 Hz, 16-bit, 2 channels):
    <ul>
        <li>44,100 × 16 × 2 × 10 = 14,112,000 bits</li>
        <li>÷ 8 = 1,764,000 bytes = <strong>1.764 MB</strong> (or ≈ 1,722.66 KiB)</li>
    </ul>
</div>

<div class="example-box">
    <strong>Text:</strong> number of characters × bits per character<br>
    2,000 characters stored as 8-bit ASCII = 16,000 bits = 2,000 bytes = <strong>2 kB</strong> (≈ 1.95 KiB). In 16-bit Unicode the same text takes 4,000 bytes.
</div>

<div class="tip-box">
    <strong>Exam tips:</strong> show every step of your working, check whether the question wants binary units (KiB, MiB) or decimal ones (kB, MB), and always write the unit in your answer.
</div>
`,
    keyPoints: [
        '1 nibble = 4 bits; 1 byte = 8 bits.',
        'Binary units: 1 KiB = 1,024 bytes, 1 MiB = 1,024 KiB. Decimal units: 1 kB = 1,000 bytes, 1 MB = 1,000 kB.',
        'Image size in bits = width × height × colour depth.',
        'Sound size in bits = sample rate × bit depth × channels × seconds.',
        'Divide bits by 8 for bytes, then by 1,024 (binary) or 1,000 (decimal) for each step up.'
    ]
}, { before: 'Compression' });

NotesSpec.place('data', 'Vigenère, Rail Fence & Pigpen', {
    content: `
<h2>Vigenère, Rail Fence and Pigpen Ciphers</h2>
<p class="spec-ref">Specification 3.4.2</p>
<p>You need to know how four ciphers work: <strong>Caesar</strong> (covered in Encryption), <strong>Vigenère</strong>, <strong>Rail Fence</strong> and <strong>Pigpen</strong>.</p>

<h3>Vigenère cipher</h3>
<p>Like a Caesar cipher, but the shift changes from letter to letter, following a <strong>keyword</strong>. Each key letter gives a shift: A = 0, B = 1, C = 2 … Z = 25. The keyword is repeated along the message.</p>
<div class="example-box">
    Encrypt <strong>ATTACK</strong> with the keyword <strong>LEMON</strong>:
    <table class="notes-table">
        <tr><th>Plain text</th><td>A</td><td>T</td><td>T</td><td>A</td><td>C</td><td>K</td></tr>
        <tr><th>Key letter</th><td>L</td><td>E</td><td>M</td><td>O</td><td>N</td><td>L</td></tr>
        <tr><th>Shift</th><td>11</td><td>4</td><td>12</td><td>14</td><td>13</td><td>11</td></tr>
        <tr><th>Cipher text</th><td>L</td><td>X</td><td>F</td><td>O</td><td>P</td><td>V</td></tr>
    </table>
    T shifted by 12 goes past Z and wraps round to F. To decrypt, shift each letter <em>back</em> by its key letter.
</div>
<p><strong>Strength:</strong> the same letter is encrypted differently in different places (the two Ts above became X and F), so simple frequency analysis does not work. It is much stronger than a Caesar cipher, though a short, repeated keyword can still be cracked.</p>

<h3>Rail Fence cipher</h3>
<p>A <strong>transposition</strong> cipher: the letters stay the same but are rearranged. The message is written in a zigzag across a number of rows ("rails"), then read off one row at a time.</p>
<div class="example-box">
    Encrypt <strong>HELLOWORLD</strong> with 3 rails:
<pre><code class="language-plaintext">H . . . O . . . L .
. E . L . W . R . D
. . L . . . O . . .</code></pre>
    Read along each rail: HOL + ELWRD + LO = <strong>HOLELWRDLO</strong><br>
    To decrypt, work out how many letters sit on each rail (here 3, 5 and 2), write them back on the zigzag, then read it diagonally.
</div>
<p><strong>Weakness:</strong> there are only a few possible numbers of rails to try, and the letters are unchanged.</p>

<h3>Pigpen cipher</h3>
<p>A <strong>substitution</strong> cipher that swaps each letter for a symbol. The letters are placed in two noughts-and-crosses grids and two X shapes; one of each pair has dots added. A letter's symbol is the shape of the lines (and dot) around it.</p>
<pre><code class="language-plaintext">Grid 1          Grid 2 (with dots)     X shapes
A | B | C       J | K | L              S, T, U, V    (plain X)
--+---+--       --+---+--              W, X, Y, Z    (X with dots)
D | E | F       M | N | O
--+---+--       --+---+--
G | H | I       P | Q | R</code></pre>
<ul>
    <li>E sits in the middle box, which has lines on all four sides, so E is drawn as a square.</li>
    <li>A sits in the top-left box, with lines on its right and bottom, so A is drawn as ⌟.</li>
    <li>N is drawn like E but with a dot inside.</li>
</ul>
<p><strong>Weakness:</strong> each letter always becomes the same symbol, so frequency analysis cracks it, and anyone who knows the grid can read it. (Layouts vary, so the exam will give you the key.)</p>

<h3>Comparing the four ciphers</h3>
<table class="notes-table">
    <tr><th>Cipher</th><th>Type</th><th>Key</th><th>How secure?</th></tr>
    <tr><td>Caesar</td><td>Substitution</td><td>A shift of 1–25</td><td>Very weak: only 25 keys to try</td></tr>
    <tr><td>Vigenère</td><td>Substitution</td><td>A keyword</td><td>Strongest of the four</td></tr>
    <tr><td>Rail Fence</td><td>Transposition</td><td>Number of rails</td><td>Weak: few keys, letters unchanged</td></tr>
    <tr><td>Pigpen</td><td>Substitution (symbols)</td><td>The grid layout</td><td>Weak once the grid is known</td></tr>
</table>
`,
    keyPoints: [
        'Vigenère: each key letter gives a different shift (A = 0 … Z = 25); the keyword repeats along the message.',
        'Rail Fence: write the message in a zigzag over the rails, then read each rail in turn (letters are rearranged, not replaced).',
        'Pigpen: each letter is replaced by the shape of its box in a grid or X, with or without a dot.',
        'Caesar, Vigenère and Pigpen are substitution ciphers; Rail Fence is a transposition cipher.'
    ]
}, { after: 'Encryption' });

/* =========================================================================
   Topic 4: Computers
   ========================================================================= */

NotesSpec.place('computers', 'Computational Models', {
    content: `
<h2>Input–Process–Output and Computational Models</h2>
<p class="spec-ref">Specification 4.1.1, 4.1.2</p>

<h3>The input–process–output model</h3>
<p>Every computer system takes <strong>input</strong>, <strong>processes</strong> it and produces <strong>output</strong>. Most also <strong>store</strong> data along the way.</p>
<table class="notes-table">
    <tr><th>System</th><th>Input</th><th>Process</th><th>Output</th></tr>
    <tr><td>Cash machine</td><td>Card, PIN, amount</td><td>Check the PIN and balance</td><td>Cash, receipt, screen message</td></tr>
    <tr><td>Smart thermostat</td><td>Temperature sensor reading</td><td>Compare with the target temperature</td><td>Turn the heating on or off</td></tr>
    <tr><td>Calculator</td><td>Key presses</td><td>Do the calculation</td><td>Answer on the display</td></tr>
</table>

<h3>Computational models</h3>
<table class="notes-table">
    <tr><th>Model</th><th>How it works</th><th>Examples</th></tr>
    <tr><td><strong>Sequential</strong></td><td>One instruction is carried out at a time, in order, on one processor.</td><td>A simple program that reads data, adds it up and prints the total</td></tr>
    <tr><td><strong>Parallel</strong></td><td>A task is split into parts that are processed <em>at the same time</em> on several processors or cores, then the results are combined.</td><td>Rendering graphics, weather forecasting, video encoding</td></tr>
    <tr><td><strong>Multi-agent</strong></td><td>Many independent "agents" each follow their own rules and react to each other. The overall behaviour comes from their interactions.</td><td>Traffic simulations, swarms of robots or drones, characters in a game, trading bots</td></tr>
</table>

<div class="info-box">
    <strong>Parallel isn't always faster.</strong> Some steps must happen in order and can't be shared out, and the processors need time to coordinate. Doubling the number of processors rarely halves the time.
</div>
`,
    keyPoints: [
        'Computer systems follow the input–process–output model (and usually store data too).',
        'Sequential: one instruction at a time, in order.',
        'Parallel: parts of a task run at the same time on several processors or cores.',
        'Multi-agent: many independent agents interact, e.g. traffic or swarm simulations.'
    ]
}, { before: 'Von Neumann Architecture' });

NotesSpec.place('computers', 'Primary Storage', {
    content: `
<h2>Memory: RAM, ROM, Cache and Virtual Memory</h2>
<p class="spec-ref">Specification 4.2.1, 4.2.2</p>
<p><strong>Main memory</strong> holds the programs and data the CPU is using right now. It is much faster than secondary storage, but smaller.</p>

<table class="notes-table">
    <tr><th></th><th>RAM (random-access memory)</th><th>ROM (read-only memory)</th></tr>
    <tr><td>Can it be changed?</td><td>Yes: read and write</td><td>No: read only</td></tr>
    <tr><td>Volatile?</td><td><strong>Yes</strong>: loses its contents when the power is off</td><td><strong>No</strong>: keeps its contents without power</td></tr>
    <tr><td>What it holds</td><td>The operating system, open programs and their data</td><td>The start-up (boot) instructions that load the operating system</td></tr>
    <tr><td>Size</td><td>Large (e.g. 8–32 GB in a laptop)</td><td>Small</td></tr>
</table>

<h3>Cache</h3>
<p>Cache is a small amount of very fast memory inside or next to the CPU. It holds instructions and data the CPU is likely to need again, so it doesn't have to wait for slower RAM. There are levels: <strong>L1</strong> (smallest, fastest, inside each core), <strong>L2</strong> and <strong>L3</strong> (bigger, slower, often shared between cores).</p>

<h3>Virtual memory</h3>
<p>When RAM is full, the operating system uses part of <strong>secondary storage</strong> as if it were extra RAM. Sections of memory that are not being used are moved out to the drive and swapped back when needed.</p>
<ul>
    <li>Lets more programs run than RAM alone could hold.</li>
    <li>Much slower than RAM. If the computer swaps constantly ("disk thrashing"), it slows right down. The fix is more RAM.</li>
</ul>

<div class="tip-box">
    <strong>Order of speed (fastest first):</strong> registers → cache → RAM → virtual memory (on secondary storage).
</div>
`,
    keyPoints: [
        'RAM is volatile read/write memory holding the programs and data in use.',
        'ROM is non-volatile, read-only, and holds the start-up instructions.',
        'Cache is small, very fast memory close to the CPU for frequently used data and instructions.',
        'Virtual memory uses secondary storage as extra RAM when RAM is full; it is much slower.'
    ]
});

NotesSpec.place('computers', 'CPU Performance', {
    content: `
<h2>What Affects CPU Performance?</h2>
<p class="spec-ref">Specification 4.2.4</p>

<table class="notes-table">
    <tr><th>Factor</th><th>What it means</th><th>Effect</th></tr>
    <tr><td><strong>Clock speed</strong></td><td>How many fetch–decode–execute cycles the CPU can do each second, measured in hertz. 3.5 GHz = 3.5 billion cycles a second.</td><td>Higher clock speed → more instructions per second, but more heat and power use.</td></tr>
    <tr><td><strong>Number of cores</strong></td><td>Each core is a separate processing unit that can carry out instructions on its own.</td><td>More cores → more instructions processed at the same time, but only if the software can split its work between them.</td></tr>
    <tr><td><strong>Cache size</strong></td><td>How much fast memory sits close to the CPU.</td><td>Bigger cache → more data found in cache, fewer slow trips to RAM.</td></tr>
    <tr><td><strong>Cache type (level)</strong></td><td>L1 is fastest but smallest; L2 and L3 are larger but slower.</td><td>More of the faster levels → quicker access to data.</td></tr>
</table>

<div class="example-box">
    <strong>Exam-style question:</strong> "A quad-core 2.4 GHz CPU is replaced by a dual-core 3.6 GHz CPU. Explain whether the computer will be faster."<br>
    <strong>Good answer:</strong> it depends on the software. A task that can only use one core will run faster on the 3.6 GHz chip, because it does more cycles each second. A task that can be split across cores, like video editing, may run faster on the quad-core chip, because four cores can work at the same time.
</div>

<div class="warning">
    <strong>Watch out:</strong> doubling the cores does not double the speed. Some tasks can't be split, and the cores have to coordinate with each other.
</div>
`,
    keyPoints: [
        'Clock speed: cycles per second (GHz); higher means more instructions per second.',
        'More cores let more instructions run at the same time, if the software can use them.',
        'A bigger cache means fewer slow trips to RAM.',
        'L1 cache is the fastest and smallest; L2 and L3 are bigger but slower.'
    ]
}, { after: 'Fetch-Decode-Execute Cycle' });

NotesSpec.place('computers', 'Secondary Storage', {
    content: `
<h2>Secondary Storage</h2>
<p class="spec-ref">Specification 4.2.1, 4.2.5</p>
<p>Secondary storage is <strong>non-volatile</strong>: it keeps files and programs when the power is off. There are three main technologies.</p>

<h3>Magnetic (hard disk drives, magnetic tape)</h3>
<p>A hard disk has spinning platters coated in magnetic material. A read/write head moves across them, magnetising tiny areas in one direction or the other to store 1s and 0s.</p>
<ul>
    <li>✔ Very large capacity at a low cost per gigabyte.</li>
    <li>✘ Moving parts: slower, noisier and easily damaged if dropped.</li>
    <li>Magnetic tape is still used for large, cheap backups and archives.</li>
</ul>

<h3>Optical (CD, DVD, Blu-ray)</h3>
<p>A laser reads a spiral track of tiny <strong>pits</strong> and flat <strong>lands</strong> on the disc. They reflect the light differently, which is read as 1s and 0s. Writing burns the pattern into the disc.</p>
<ul>
    <li>✔ Cheap, light and portable; good for distributing films, games and software.</li>
    <li>✘ Low capacity, slow, and easily scratched.</li>
</ul>

<h3>Solid state (SSDs, USB flash drives, SD cards)</h3>
<p><strong>Flash memory</strong> stores data by trapping electrical charge in millions of tiny cells. There are no moving parts.</p>
<ul>
    <li>✔ Very fast, silent, robust, light and low-power: ideal for laptops and phones.</li>
    <li>✘ More expensive per gigabyte; each cell can only be rewritten a limited number of times.</li>
</ul>

<h3>Comparison</h3>
<table class="notes-table">
    <tr><th></th><th>Magnetic (HDD)</th><th>Optical</th><th>Solid state (SSD)</th></tr>
    <tr><td>Capacity</td><td>Very high</td><td>Low</td><td>High</td></tr>
    <tr><td>Speed</td><td>Medium</td><td>Slow</td><td>Very fast</td></tr>
    <tr><td>Durability</td><td>Low (moving parts)</td><td>Medium (scratches)</td><td>High</td></tr>
    <tr><td>Portability</td><td>Medium</td><td>High</td><td>High</td></tr>
    <tr><td>Cost per GB</td><td>Low</td><td>Low</td><td>Higher</td></tr>
</table>

<div class="tip-box">
    <strong>Exam tip:</strong> when asked to choose storage, link each point to the scenario, e.g. "A solid-state drive suits a laptop because it has no moving parts, so it won't be damaged if the laptop is knocked."
</div>
`,
    keyPoints: [
        'Secondary storage is non-volatile and keeps data without power.',
        'Magnetic: spinning platters and a read/write head; huge capacity, cheap, but fragile.',
        'Optical: a laser reads pits and lands; cheap and portable but low capacity.',
        'Solid state: flash memory with no moving parts; fast and robust but costs more per GB.'
    ]
});

NotesSpec.place('computers', 'Cloud Storage', {
    content: `
<h2>Cloud Storage</h2>
<p class="spec-ref">Specification 4.2.6, 5.2.2</p>
<div class="definition-box">
    <strong>Cloud storage:</strong> saving files on servers owned by another company and reaching them over the internet, for example Google Drive, OneDrive or iCloud.
</div>

<table class="notes-table">
    <tr><th>Advantages</th><th>Disadvantages</th></tr>
    <tr><td>
        <ul>
            <li>Access your files from any device, anywhere with internet</li>
            <li>Easy to share and work on files together</li>
            <li>The provider backs the data up</li>
            <li>Buy more space whenever you need it</li>
            <li>No storage hardware to buy or maintain</li>
        </ul>
    </td><td>
        <ul>
            <li>No internet connection means no access</li>
            <li>Large files are slow to upload and download</li>
            <li>You depend on the provider (outages, price rises, the company closing)</li>
            <li>Ongoing subscription cost for large amounts</li>
            <li>Security and privacy risks (below)</li>
        </ul>
    </td></tr>
</table>

<h3>Security issues with cloud and other modern storage</h3>
<ul>
    <li><strong>Account hacking:</strong> a weak or reused password, or a phishing attack, gives a criminal all your files.</li>
    <li><strong>Data breaches:</strong> the provider's own servers could be attacked.</li>
    <li><strong>Control and privacy:</strong> another company holds your data, possibly in another country with different laws.</li>
    <li><strong>Portable storage</strong> such as USB sticks and SD cards is easily lost or stolen, and can carry malware between computers.</li>
</ul>
<p><strong>Protection:</strong> strong, unique passwords; two-factor authentication; encrypting sensitive files; choosing a trustworthy provider; encrypting portable drives.</p>
`,
    keyPoints: [
        'Cloud storage keeps files on remote servers reached over the internet.',
        'Pros: access anywhere, sharing, automatic backup, scalable. Cons: needs internet, depends on the provider, ongoing cost.',
        'Risks: hacked accounts, provider data breaches, loss of control over your data.',
        'Protect it with strong passwords, two-factor authentication and encryption.'
    ]
}, { after: 'Secondary Storage' });

NotesSpec.place('computers', 'Embedded Systems', {
    content: `
<h2>Embedded Systems</h2>
<p class="spec-ref">Specification 4.2.7</p>
<div class="definition-box">
    <strong>Embedded system:</strong> a small computer built into a larger device to do one dedicated job.
</div>

<h3>Examples</h3>
<p>Washing machines, microwaves, car engine management and anti-lock brakes, pacemakers, smart thermostats, traffic lights, digital cameras, fitness trackers.</p>

<h3>Typical features</h3>
<ul>
    <li><strong>One dedicated function</strong>, unlike a general-purpose computer that runs many programs.</li>
    <li>Usually a <strong>microcontroller</strong> (processor, memory and input/output on one chip).</li>
    <li>The program (<strong>firmware</strong>) is stored in ROM or flash memory and rarely changes.</li>
    <li>Reads <strong>sensors</strong> and controls <strong>actuators</strong> (motors, valves, heaters, lights).</li>
    <li>Small, cheap, low-power and very reliable; often must respond in <strong>real time</strong>.</li>
    <li>Simple user interface, or none at all.</li>
</ul>

<div class="example-box">
    <strong>Washing machine:</strong> the user picks a programme (input). Sensors measure the water level and temperature (input). The microcontroller decides when to fill, heat, spin and drain (process). It controls the valves, heater and motor (output).
</div>

<h3>Why do we need them?</h3>
<p>They automate devices, control them precisely and efficiently (saving energy and water), make them safer (airbags, anti-lock brakes) and add smart features, all at a low cost.</p>

<table class="notes-table">
    <tr><th></th><th>Embedded system</th><th>General-purpose computer</th></tr>
    <tr><td>Purpose</td><td>One job</td><td>Many different tasks</td></tr>
    <tr><td>Software</td><td>Fixed firmware</td><td>User installs programs</td></tr>
    <tr><td>Cost and power</td><td>Low</td><td>Higher</td></tr>
</table>
`,
    keyPoints: [
        'An embedded system is a computer inside a larger device with one dedicated job.',
        'It usually uses a microcontroller running firmware stored in ROM or flash memory.',
        'It reads sensors and controls actuators, often in real time.',
        'It is small, cheap, low-power and reliable.'
    ]
}, { after: 'Cloud Storage' });

NotesSpec.place('computers', 'System Software', {
    content: `
<h2>Operating Systems, System and Application Software</h2>
<p class="spec-ref">Specification 4.4.1, 4.4.4</p>

<h3>System software vs application software</h3>
<table class="notes-table">
    <tr><th>System software</th><th>Application software</th></tr>
    <tr><td>Runs and looks after the computer itself</td><td>Helps the user do a task</td></tr>
    <tr><td>Operating systems, utility software, device drivers, translators</td><td>Word processors, web browsers, games, photo editors, spreadsheets</td></tr>
</table>

<h3>What an operating system does</h3>
<p>The operating system (OS), for example Windows, macOS, Linux, Android or iOS, sits between the hardware and the user's programs.</p>
<table class="notes-table">
    <tr><th>Job</th><th>What it involves</th></tr>
    <tr><td><strong>File management</strong></td><td>Creating, naming, saving, opening, copying and deleting files; organising them into folders; controlling who may read or change them</td></tr>
    <tr><td><strong>Process management</strong></td><td>Sharing the CPU between running programs (multitasking) by scheduling short turns; giving each program its own area of memory and keeping them apart</td></tr>
    <tr><td><strong>Hardware (peripheral) management</strong></td><td>Communicating with devices like printers, keyboards and screens through <strong>device drivers</strong>; managing memory and storage</td></tr>
    <tr><td><strong>User interface</strong></td><td>Letting the user control the computer through a graphical interface (windows, icons, menus) or a command line; managing user accounts and logins</td></tr>
</table>

<div class="tip-box">
    <strong>Exam tip:</strong> if asked how an OS manages <em>processes</em>, mention <strong>scheduling</strong> (taking turns on the CPU) and <strong>memory allocation</strong>. Don't just write "it runs programs".
</div>
`,
    keyPoints: [
        'System software runs the computer (OS, utilities, drivers); application software does user tasks.',
        'The OS manages files, processes (scheduling and memory), hardware (via drivers) and the user interface.',
        'Multitasking works by giving each program short turns on the CPU.',
        'Device drivers let the OS talk to each piece of hardware.'
    ]
});

NotesSpec.place('computers', 'Utility Software', {
    content: `
<h2>Utility Software</h2>
<p class="spec-ref">Specification 4.4.2</p>
<div class="definition-box">
    <strong>Utility software:</strong> system software that helps maintain, protect or tune a computer.
</div>

<table class="notes-table">
    <tr><th>Utility</th><th>What it does</th></tr>
    <tr><td><strong>File management</strong></td><td>Copy, move, rename, search for and organise files</td></tr>
    <tr><td><strong>File repair</strong></td><td>Scans a drive for errors and damaged files and tries to fix them or recover deleted data</td></tr>
    <tr><td><strong>File conversion</strong></td><td>Changes a file into another format, e.g. a document into a PDF, or WAV audio into MP3</td></tr>
    <tr><td><strong>Compression</strong></td><td>Makes files smaller (e.g. a ZIP archive) so they take less space and send faster</td></tr>
    <tr><td><strong>Defragmentation</strong></td><td>On a hard disk, files get split into pieces in different places. Defragmenting moves the pieces together and gathers free space, so files load faster. Not needed on SSDs.</td></tr>
    <tr><td><strong>Backup</strong></td><td>Copies files to another place so they can be restored. A <strong>full backup</strong> copies everything; an <strong>incremental backup</strong> copies only what has changed since the last one, which is quicker.</td></tr>
    <tr><td><strong>Anti-malware: antivirus</strong></td><td>Scans files and compares them with a database of known viruses (and watches for suspicious behaviour), then deletes or quarantines threats. Must be kept up to date.</td></tr>
    <tr><td><strong>Anti-malware: anti-spyware</strong></td><td>Finds and removes spyware, which secretly records what you do (such as keystrokes and passwords) and sends it to criminals</td></tr>
</table>

<div class="warning">
    <strong>Watch out:</strong> defragmenting an SSD does not make it faster (it has no moving read head), and the extra writing wears it out.
</div>
`,
    keyPoints: [
        'Utilities maintain and protect the computer: file management, repair, conversion, compression, defragmentation, backup, anti-malware.',
        'Defragmentation joins up split files on a hard disk so they load faster (not for SSDs).',
        'Full backups copy everything; incremental backups copy only the changes.',
        'Antivirus compares files with known threats; anti-spyware removes software that secretly spies on you.'
    ]
});

NotesSpec.place('computers', 'Simulation & Modelling', {
    content: `
<h2>Simulation and Modelling</h2>
<p class="spec-ref">Specification 4.4.3</p>
<div class="definition-box">
    <strong>Model:</strong> a simplified computer version of a real-world system, built from variables and rules.<br>
    <strong>Simulation:</strong> running the model over time to see what happens, often trying different "what if?" scenarios.
</div>

<h3>Examples</h3>
<ul>
    <li><strong>Weather forecasting:</strong> models the atmosphere to predict the next few days.</li>
    <li><strong>Flight simulators:</strong> train pilots safely, including for emergencies.</li>
    <li><strong>Traffic flow:</strong> tests new road layouts or traffic-light timings before building them.</li>
    <li><strong>Disease spread:</strong> predicts how an illness spreads and what slows it down.</li>
    <li><strong>Car crash tests:</strong> test designs before a real car is built.</li>
    <li><strong>Climate change:</strong> predicts the effect of rising emissions decades ahead.</li>
</ul>

<table class="notes-table">
    <tr><th>Advantages</th><th>Disadvantages</th></tr>
    <tr><td>
        <ul>
            <li>Safer: no one is put in danger</li>
            <li>Cheaper than building the real thing</li>
            <li>Faster: years can be simulated in minutes</li>
            <li>Can test situations that are impossible or unethical in real life</li>
            <li>Easy to change variables and try again</li>
        </ul>
    </td><td>
        <ul>
            <li>Only as good as the model's rules and data</li>
            <li>Simplifications (abstraction) can make results inaccurate</li>
            <li>Complex models need a lot of computing power</li>
            <li>Can be expensive and slow to build and test</li>
        </ul>
    </td></tr>
</table>

<div class="info-box">
    Modelling is <strong>abstraction</strong> in action: the designer keeps the factors that affect the result and leaves the rest out.
</div>
`,
    keyPoints: [
        'A model represents a real system with variables and rules; a simulation runs it over time.',
        'Uses: weather, flight training, traffic, disease spread, crash testing, climate.',
        'Pros: safe, cheap, fast, can test "what if?". Cons: only as accurate as its rules and data.',
        'Models rely on abstraction, which can leave out factors that matter.'
    ]
}, { after: 'Utility Software' });

NotesSpec.place('computers', 'Logic Gates', {
    content: `
<h2>Logic: AND, OR, NOT and Truth Tables</h2>
<p class="spec-ref">Specification 4.3.1, 4.3.2</p>
<p>Computers make decisions with <strong>logic gates</strong>. Each input and output is 1 (true) or 0 (false).</p>

<table class="notes-table">
    <tr><th>Gate</th><th>Output is 1 when…</th><th>Statement</th></tr>
    <tr><td><strong>AND</strong></td><td>both inputs are 1</td><td>Q = A AND B</td></tr>
    <tr><td><strong>OR</strong></td><td>at least one input is 1</td><td>Q = A OR B</td></tr>
    <tr><td><strong>NOT</strong></td><td>the input is 0 (it flips the input)</td><td>Q = NOT A</td></tr>
</table>

<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A AND B</th><th>A OR B</th><th>NOT A</th></tr>
    <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>
    <tr><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td></tr>
    <tr><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td></tr>
    <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td></tr>
</table>

<h3>Building a truth table</h3>
<ol>
    <li>Count the inputs: n inputs need 2ⁿ rows (2 inputs → 4 rows, 3 inputs → 8 rows).</li>
    <li>List every combination by counting up in binary: 000, 001, 010 … 111.</li>
    <li>Add a column for each part of the statement (work out brackets first).</li>
    <li>Finish with the output column.</li>
</ol>

<h3>From a problem to a logic statement</h3>
<div class="example-box">
    "An alarm (Q) sounds if the door is open (D) and the system is armed (S), or if the panic button (P) is pressed."<br>
    <strong>Q = (D AND S) OR P</strong>
    <table class="notes-table">
        <tr><th>D</th><th>S</th><th>P</th><th>D AND S</th><th>Q</th></tr>
        <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
        <tr><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
        <tr><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
        <tr><td>1</td><td>1</td><td>0</td><td>1</td><td>1</td></tr>
        <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
    </table>
</div>

<div class="tip-box">
    <strong>Key words:</strong> "and", "both" and "as well as" usually mean AND; "or" and "either" mean OR; "not", "isn't" and "unless" usually mean NOT. Use brackets to show which part is worked out first.
</div>
`,
    keyPoints: [
        'AND outputs 1 only when both inputs are 1; OR when at least one is 1; NOT flips its input.',
        'A truth table with n inputs has 2ⁿ rows.',
        'Add a column for each part of the statement, working out brackets first.',
        'Turn a problem into a statement by spotting "and", "or" and "not", then bracket the parts.'
    ]
});

NotesSpec.place('computers', 'Translators', {
    content: `
<h2>Programming Languages and Translators</h2>
<p class="spec-ref">Specification 4.5.1, 4.5.2</p>

<h3>High-level and low-level languages</h3>
<table class="notes-table">
    <tr><th></th><th>High-level (e.g. Python, Java, C#)</th><th>Low-level (machine code, assembly language)</th></tr>
    <tr><td>Looks like</td><td>English words and maths</td><td>Binary (machine code) or short mnemonics such as <code>LDA</code>, <code>ADD</code>, <code>STO</code> (assembly)</td></tr>
    <tr><td>Instructions</td><td>One line can become many machine instructions</td><td>One assembly instruction = one machine instruction</td></tr>
    <tr><td>Portability</td><td>Runs on many types of computer</td><td>Written for one particular type of CPU</td></tr>
    <tr><td>Ease of use</td><td>Easier to write, read and debug</td><td>Hard to write and debug</td></tr>
    <tr><td>Control</td><td>Less direct control of the hardware</td><td>Direct control of memory and hardware; can be very fast and compact</td></tr>
    <tr><td>Suits</td><td>Most applications, websites, games</td><td>Device drivers, embedded systems, code that must be very fast or small</td></tr>
</table>
<p>The CPU can only run <strong>machine code</strong>, so every other language must be translated.</p>

<h3>Translators</h3>
<ul>
    <li><strong>Assembler:</strong> translates assembly language into machine code.</li>
    <li><strong>Compiler:</strong> translates the whole high-level program into machine code in one go, before it runs, and produces an executable file.</li>
    <li><strong>Interpreter:</strong> translates and runs a high-level program one line at a time, every time it runs.</li>
</ul>

<table class="notes-table">
    <tr><th></th><th>Compiler</th><th>Interpreter</th></tr>
    <tr><td>Translation</td><td>All at once, before running</td><td>Line by line, while running</td></tr>
    <tr><td>Errors</td><td>Reports all errors after translating; nothing runs until they are fixed</td><td>Stops at the first error, which makes testing and debugging easier</td></tr>
    <tr><td>Speed of the finished program</td><td>Fast: already in machine code</td><td>Slower: translated every time</td></tr>
    <tr><td>To run the program</td><td>Only the executable is needed; the source code stays private</td><td>The interpreter and the source code are needed every time</td></tr>
    <tr><td>After a change</td><td>The whole program must be recompiled</td><td>Just run it again</td></tr>
</table>

<div class="tip-box">
    <strong>Exam tip:</strong> during development an interpreter is handy for finding errors; for the finished product a compiler gives fast code and keeps the source secret.
</div>
`,
    keyPoints: [
        'High-level languages are easy to read and portable; low-level languages give direct hardware control.',
        'Machine code is binary; assembly uses mnemonics, one per machine instruction.',
        'Assembler: assembly → machine code. Compiler: whole program at once. Interpreter: line by line.',
        'Compiled programs run faster and hide the source; interpreters make debugging easier.'
    ]
});

/* =========================================================================
   Topic 5: Communication and the internet
   ========================================================================= */

NotesSpec.place('networks', 'Network Types (LAN/WAN)', {
    content: `
<h2>Networks: Why, Types and Models</h2>
<p class="spec-ref">Specification 5.1.1, 5.1.2, 5.1.3</p>

<h3>Why connect computers?</h3>
<ul>
    <li>Share files and data, and work on them together</li>
    <li>Share hardware such as printers, and one internet connection</li>
    <li>Communicate: email, messaging, video calls</li>
    <li>Manage computers centrally: backups, security, software updates, user accounts</li>
</ul>
<p><strong>Downsides:</strong> network hardware costs money, malware can spread between computers, and networks need managing and securing.</p>

<h3>Types of network</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Covers</th><th>Example</th></tr>
    <tr><td><strong>PAN</strong> (personal area network)</td><td>A few metres around one person, often using Bluetooth</td><td>Phone, wireless earbuds and smartwatch</td></tr>
    <tr><td><strong>LAN</strong> (local area network)</td><td>One site, such as a home, school or office; the hardware is owned by the organisation</td><td>A school network</td></tr>
    <tr><td><strong>WAN</strong> (wide area network)</td><td>A large area, joining LANs across towns or countries, usually using hardware owned by telecoms companies</td><td>A bank connecting its branches; the internet is the biggest WAN</td></tr>
</table>

<h3>Client–server and peer-to-peer</h3>
<table class="notes-table">
    <tr><th></th><th>Client–server</th><th>Peer-to-peer</th></tr>
    <tr><td>How it works</td><td>Central <strong>servers</strong> provide services (files, logins, web pages, email) to <strong>clients</strong> that request them</td><td>All computers are equal and share directly with each other</td></tr>
    <tr><td>Advantages</td><td>Central backups, security and updates; users can log in from any computer</td><td>Cheap and easy to set up; no single point of failure</td></tr>
    <tr><td>Disadvantages</td><td>Servers are expensive; if a server fails, its services stop; needs a network manager</td><td>Files are spread around, so backups and security are harder; slows down when peers are busy</td></tr>
</table>

<h3>Wired and wireless</h3>
<table class="notes-table">
    <tr><th></th><th>Wired (Ethernet copper or fibre-optic cable)</th><th>Wireless (Wi-Fi, Bluetooth, mobile data)</th></tr>
    <tr><td>Speed and reliability</td><td>Faster and more reliable, with little interference</td><td>Slower; affected by walls, distance and interference</td></tr>
    <tr><td>Security</td><td>Harder to intercept: you need physical access</td><td>Signals can be picked up nearby, so they must be encrypted (e.g. WPA2/WPA3)</td></tr>
    <tr><td>Convenience</td><td>Cables cost money, take time to install and limit movement</td><td>Move around freely; easy to add new devices</td></tr>
</table>
`,
    keyPoints: [
        'Networks let people share files, hardware and internet access, communicate, and manage computers centrally.',
        'PAN = around one person; LAN = one site; WAN = large area (the internet is the biggest WAN).',
        'Client–server: central servers serve clients. Peer-to-peer: all computers are equal.',
        'Wired is faster, more reliable and more secure; wireless is more convenient.'
    ]
});

NotesSpec.place('networks', 'Data Speeds', {
    content: `
<h2>Network Data Speeds</h2>
<p class="spec-ref">Specification 5.1.4</p>
<p>Network speed (bandwidth) is measured in <strong>bits per second</strong>, using <em>decimal</em> multiples:</p>
<table class="notes-table">
    <tr><th>Unit</th><th>Bits per second</th></tr>
    <tr><td>kbps (kilobits per second)</td><td>1,000</td></tr>
    <tr><td>Mbps (megabits per second)</td><td>1,000,000</td></tr>
    <tr><td>Gbps (gigabits per second)</td><td>1,000,000,000</td></tr>
</table>
<p>Watch the letters: a small <strong>b</strong> means <strong>bits</strong>, a capital <strong>B</strong> means <strong>bytes</strong>. File sizes are usually in bytes and speeds in bits, so multiply bytes by 8.</p>

<h3>Calculating transfer time</h3>
<p><strong>Time (seconds) = file size in bits ÷ speed in bits per second</strong></p>
<div class="example-box">
    <strong>How long does a 50 MB file take to download at 20 Mbps?</strong>
    <ul>
        <li>50 MB × 8 = 400 megabits</li>
        <li>400 ÷ 20 = <strong>20 seconds</strong></li>
    </ul>
</div>
<div class="example-box">
    <strong>A 2 GB film at 100 Mbps?</strong>
    <ul>
        <li>2 GB = 2,000 MB; × 8 = 16,000 megabits</li>
        <li>16,000 ÷ 100 = <strong>160 seconds</strong> (2 minutes 40 seconds)</li>
    </ul>
</div>

<h3>Why real downloads are slower</h3>
<ul>
    <li>Many users sharing the same connection</li>
    <li>Interference, walls and distance from the router (wireless)</li>
    <li>The type of cable or connection (copper is slower than fibre)</li>
    <li>The speed of the server sending the data</li>
</ul>
`,
    keyPoints: [
        'Network speeds are in bits per second: kbps, Mbps, Gbps (decimal: 1 Mbps = 1,000,000 bps).',
        'b = bits, B = bytes; multiply bytes by 8 to get bits.',
        'Transfer time = file size in bits ÷ speed in bits per second.',
        'Real speeds drop with more users, interference, distance and slower connections.'
    ]
}, { after: 'Network Types (LAN/WAN)' });

NotesSpec.place('networks', 'Network Hardware', {
    content: `
<h2>Network Hardware</h2>
<p class="spec-ref">Specification 5.3.4</p>
<table class="notes-table">
    <tr><th>Device</th><th>What it does</th></tr>
    <tr><td><strong>Network interface card (NIC)</strong></td><td>Lets a device connect to a network, wired or wireless. Each has a unique MAC address.</td></tr>
    <tr><td><strong>Switch</strong></td><td>Connects devices within a LAN and sends each packet only to the device it is meant for, using MAC addresses</td></tr>
    <tr><td><strong>Router</strong></td><td>Connects <em>different</em> networks, such as a home LAN and the internet, and forwards packets towards their destination using IP addresses</td></tr>
    <tr><td><strong>Modem</strong></td><td>Converts the computer's digital signals into the kind of signal the phone or cable line carries, and back again (<strong>mo</strong>dulator–<strong>dem</strong>odulator)</td></tr>
    <tr><td><strong>Wireless access point (WAP)</strong></td><td>Lets wireless devices join a wired network using Wi-Fi</td></tr>
</table>

<h3>How they fit together at home</h3>
<pre><code class="language-plaintext">Laptop, phone ── Wi-Fi ──┐
                        WAP ─┐
Desktop PC ── cable ── Switch ── Router ── Modem ── ISP ── the internet</code></pre>
<p>A home "router" box usually combines all of these: a modem, a router, a switch and a wireless access point in one device.</p>

<div class="tip-box">
    <strong>Switch or router?</strong> A switch moves data <em>within</em> one network; a router moves data <em>between</em> networks.
</div>
`,
    keyPoints: [
        'A NIC connects a device to a network; a switch links devices within a LAN.',
        'A router connects different networks and forwards packets using IP addresses.',
        "A modem converts between digital signals and the line's signals.",
        'A wireless access point lets Wi-Fi devices join the network.'
    ]
});

NotesSpec.place('networks', 'Mobile Networks', {
    content: `
<h2>Mobile Communication: 3G, 4G and 5G</h2>
<p class="spec-ref">Specification 5.1.8</p>
<p>Mobile phones connect to masts that link into the wider network. Each new "generation" (G) brings faster data, lower <strong>latency</strong> (delay) and room for more devices.</p>

<table class="notes-table">
    <tr><th>Generation</th><th>Introduced</th><th>What it made possible</th></tr>
    <tr><td>1G</td><td>1980s</td><td>Analogue voice calls only</td></tr>
    <tr><td>2G</td><td>1990s</td><td>Digital calls and text messages (SMS)</td></tr>
    <tr><td><strong>3G</strong></td><td>2000s</td><td>Mobile internet: web browsing, email and video calls, at a few Mbps</td></tr>
    <tr><td><strong>4G</strong></td><td>2010s</td><td>Fast mobile broadband (typically tens of Mbps): HD video streaming, video calls and online gaming on the move</td></tr>
    <tr><td><strong>5G</strong></td><td>From 2019</td><td>Much faster (hundreds of Mbps, up to several Gbps), with very low latency and far more connected devices: smart cities, connected cars, remote surgery, the Internet of Things</td></tr>
</table>

<h3>Trade-offs of newer generations</h3>
<ul>
    <li>Higher frequencies carry more data but travel shorter distances, so 5G needs many more masts.</li>
    <li>Coverage starts in cities, which can widen the gap with rural areas.</li>
    <li>Upgrading networks is expensive, and older phones can't use the newer networks.</li>
</ul>
`,
    keyPoints: [
        'Each generation brings faster speeds, lower latency and more capacity.',
        '3G brought mobile internet; 4G fast mobile broadband and HD streaming.',
        '5G gives very high speeds, very low latency and supports huge numbers of devices.',
        '5G needs many more masts because its signals travel shorter distances.'
    ]
}, { after: 'Network Hardware' });

NotesSpec.place('networks', 'The Internet & the WWW', {
    content: `
<h2>The Internet and the World Wide Web</h2>
<p class="spec-ref">Specification 5.3.1, 5.3.2</p>
<table class="notes-table">
    <tr><th>The internet</th><th>The World Wide Web (WWW)</th></tr>
    <tr><td>A worldwide <strong>network of networks</strong>: the cables, routers and servers that connect computers</td><td>A <strong>service</strong> that runs on the internet: billions of web pages linked together and viewed in a browser</td></tr>
    <tr><td>Also carries email, video calls, online games and file transfer</td><td>Uses HTTP/HTTPS to send pages written in HTML</td></tr>
</table>

<h3>How the internet is structured</h3>
<ul>
    <li>Homes and businesses connect through an <strong>internet service provider (ISP)</strong>, which links them to the internet's high-speed backbone.</li>
    <li><strong>Routers</strong> pass data between networks along the best available route.</li>
    <li>Data is split into <strong>packets</strong>. Each packet carries the sender's and receiver's IP addresses and a sequence number. Packets may take different routes and are put back in order at the end (<strong>packet switching</strong>).</li>
    <li>Every device has an <strong>IP address</strong>, and the <strong>Domain Name System (DNS)</strong> turns names like example.com into those addresses.</li>
</ul>

<h3>Parts of the WWW</h3>
<table class="notes-table">
    <tr><th>Part</th><th>Role</th></tr>
    <tr><td><strong>Web server</strong></td><td>Stores websites and sends pages when a browser asks for them</td></tr>
    <tr><td><strong>Web browser</strong></td><td>Requests pages, then displays them (e.g. Chrome, Safari)</td></tr>
    <tr><td><strong>URL</strong></td><td>The address of a page, e.g. <code>https://www.example.com/news/today.html</code>: protocol (<code>https</code>), domain name (<code>www.example.com</code>), path to the page (<code>/news/today.html</code>)</td></tr>
    <tr><td><strong>ISP</strong></td><td>Provides the connection to the internet</td></tr>
    <tr><td><strong>HTTP</strong></td><td>The rules for requesting and sending web pages</td></tr>
    <tr><td><strong>HTTPS</strong></td><td>HTTP with encryption, so passwords and card details can't be read if intercepted (shown by a padlock)</td></tr>
    <tr><td><strong>HTML</strong></td><td>The language web pages are written in. Tags such as <code>&lt;h1&gt;</code> and <code>&lt;p&gt;</code> describe the page's structure.</td></tr>
</table>

<h3>What happens when you visit a website</h3>
<ol>
    <li>You type a URL or click a link.</li>
    <li>DNS looks up the domain name and returns the web server's IP address.</li>
    <li>The browser sends an HTTP(S) request to that IP address.</li>
    <li>The web server sends back the page in packets.</li>
    <li>The browser puts the packets back together and displays the HTML.</li>
</ol>
`,
    keyPoints: [
        'The internet is the global network of networks; the WWW is a service of linked pages running on it.',
        'Data travels in packets with source and destination IP addresses, routed between networks.',
        'A URL is made of a protocol, a domain name and a path.',
        'HTTPS is HTTP with encryption; HTML is the language web pages are written in.'
    ]
}, { after: 'TCP/IP Layers' });

NotesSpec.place('networks', 'IP Addresses & DNS', {
    content: `
<h2>IP Addresses (IPv4 and IPv6) and DNS</h2>
<p class="spec-ref">Specification 5.3.1, 5.3.3</p>
<div class="definition-box">
    <strong>IP address:</strong> a number that identifies a device on a network, so data can be sent to the right place, like a postal address.
</div>

<h3>Why we need standards</h3>
<p>Every device on the internet needs a <strong>unique</strong> address in a format that every router in the world understands. Agreed standards let equipment from different makers, in different countries, deliver data to each other.</p>

<table class="notes-table">
    <tr><th></th><th>IPv4</th><th>IPv6</th></tr>
    <tr><td>Size</td><td>32 bits</td><td>128 bits</td></tr>
    <tr><td>Written as</td><td>Four denary numbers from 0 to 255, separated by dots</td><td>Eight groups of four hexadecimal digits, separated by colons</td></tr>
    <tr><td>Example</td><td><code>192.168.1.10</code></td><td><code>2001:0db8:85a3:0000:0000:8a2e:0370:7334</code></td></tr>
    <tr><td>Number of addresses</td><td>2³² ≈ 4.3 billion: no longer enough for every device</td><td>2¹²⁸ ≈ 3.4 × 10³⁸: effectively unlimited</td></tr>
</table>
<p>IPv6 addresses can be shortened: leading zeros in each group can be dropped, and one run of all-zero groups can be replaced with <code>::</code>. The example above becomes <code>2001:db8:85a3::8a2e:370:7334</code>.</p>

<h3>The Domain Name System (DNS)</h3>
<p>People remember names; computers need numbers. DNS works like the internet's phone book.</p>
<ol>
    <li>You type <code>www.example.com</code>.</li>
    <li>Your computer asks a DNS server for that name's IP address.</li>
    <li>If that server doesn't know, it asks other DNS servers until one does.</li>
    <li>The IP address comes back, and your browser connects to it.</li>
</ol>

<div class="tip-box">
    <strong>Exam tip:</strong> explain IPv6 with numbers: IPv4 has about 4.3 billion addresses, which ran out as phones and smart devices multiplied. IPv6's 128 bits give vastly more.
</div>
`,
    keyPoints: [
        'An IP address uniquely identifies a device so packets reach the right place.',
        'IPv4: 32 bits, four numbers 0–255 (≈ 4.3 billion addresses), now running out.',
        'IPv6: 128 bits, eight groups of hexadecimal digits, with vastly more addresses.',
        'DNS converts domain names into IP addresses.'
    ]
}, { after: 'The Internet & the WWW' });

NotesSpec.place('networks', 'Security Threats', {
    content: `
<h2>Cyber Attacks</h2>
<p class="spec-ref">Specification 5.2.1, 5.2.3</p>
<p>Attacks either trick <strong>people</strong> (social engineering) or exploit <strong>technical weaknesses</strong>.</p>

<h3>Attacks on people: social engineering</h3>
<table class="notes-table">
    <tr><th>Attack</th><th>How it works</th><th>Protection</th></tr>
    <tr><td><strong>Phishing</strong></td><td>Fake emails or messages pretending to be a bank, shop or school trick people into clicking a link, entering passwords or opening malware</td><td>Check the sender and link carefully; never give passwords by email; staff training; spam filters</td></tr>
    <tr><td><strong>Pharming</strong></td><td>Malware or a tampered DNS server sends users to a fake website even when they type the correct address, then steals what they enter</td><td>Anti-malware; check for HTTPS and the correct address; secure DNS</td></tr>
    <tr><td><strong>Shoulder surfing</strong></td><td>Watching someone type a PIN or password, directly or with a camera</td><td>Cover the keypad; be aware of people nearby; biometrics</td></tr>
</table>

<h3>Attacks on technical weaknesses</h3>
<table class="notes-table">
    <tr><th>Weakness</th><th>The risk</th><th>Protection</th></tr>
    <tr><td><strong>Unpatched software</strong></td><td>Known security holes stay open if updates aren't installed, and attackers use them to get in</td><td>Install updates and patches promptly, ideally automatically</td></tr>
    <tr><td><strong>USB devices</strong></td><td>A memory stick can carry malware that runs when plugged in; data can be copied off and taken away</td><td>Block or scan USB devices; never plug in unknown sticks; encrypt data</td></tr>
    <tr><td><strong>Digital devices</strong></td><td>Phones, laptops and smart devices get lost or stolen; smart devices often keep default passwords</td><td>Passwords or biometrics; encryption; change default passwords; remote wipe</td></tr>
    <tr><td><strong>Eavesdropping</strong></td><td>Intercepting data as it travels, especially over open public Wi-Fi</td><td>Encryption (HTTPS, WPA3, VPN); avoid sensitive tasks on public Wi-Fi</td></tr>
</table>

<h3>Malware: malicious software</h3>
<ul>
    <li><strong>Virus:</strong> attaches itself to files and spreads when they are opened.</li>
    <li><strong>Worm:</strong> copies itself across networks by itself.</li>
    <li><strong>Trojan:</strong> pretends to be useful software.</li>
    <li><strong>Ransomware:</strong> encrypts your files and demands payment.</li>
    <li><strong>Spyware:</strong> secretly records what you do, such as keystrokes.</li>
</ul>
`,
    keyPoints: [
        'Social engineering tricks people: phishing (fake messages), pharming (redirect to fake sites), shoulder surfing.',
        'Technical attacks use unpatched software, infected USB devices, unsecured devices and eavesdropping.',
        'Updates, encryption, anti-malware and user training are the main defences.',
        'Malware includes viruses, worms, trojans, ransomware and spyware.'
    ]
});

NotesSpec.place('networks', 'Finding & Fixing Weaknesses', {
    content: `
<h2>Finding and Fixing Vulnerabilities</h2>
<p class="spec-ref">Specification 5.2.4, 5.2.5</p>

<h3>Finding weaknesses before attackers do</h3>
<table class="notes-table">
    <tr><th>Method</th><th>What it involves</th></tr>
    <tr><td><strong>Penetration testing</strong></td><td>An <em>authorised</em> simulated attack on a system to find weaknesses, which are then reported and fixed</td></tr>
    <tr><td><strong>Ethical hacking</strong></td><td>Skilled hackers are employed, with permission, to break in and report how they did it ("white-hat" hackers)</td></tr>
    <tr><td><strong>Commercial analysis tools</strong></td><td>Vulnerability scanners automatically check networks and software for known problems, such as missing patches, open ports and weak settings</td></tr>
    <tr><td><strong>Reviewing network and user policies</strong></td><td>Checking that rules (passwords, who can access what, acceptable use, backups) are sensible and actually followed</td></tr>
</table>

<h3>Protecting software systems</h3>
<table class="notes-table">
    <tr><th>Measure</th><th>How it helps</th></tr>
    <tr><td><strong>Security at the design stage</strong></td><td>Plan validation, authentication, encryption and the minimum access rights from the start; fixing problems later costs far more</td></tr>
    <tr><td><strong>Audit trails</strong></td><td>Logs of who did what and when, so suspicious activity is spotted and attacks can be investigated</td></tr>
    <tr><td><strong>Securing the operating system</strong></td><td>Install patches, remove unused software and accounts, change default passwords, turn on the firewall and anti-malware</td></tr>
    <tr><td><strong>Secure coding</strong></td><td>Validate all input, never store passwords in plain text or in the code, and handle errors without revealing details</td></tr>
    <tr><td><strong>Code reviews</strong></td><td>Other programmers check the code for vulnerabilities and bad practice before it is released</td></tr>
    <tr><td><strong>Modular testing</strong></td><td>Each module is tested on its own, then together with the others, so weaknesses are found and fixed early</td></tr>
    <tr><td><strong>Effective network security</strong></td><td>Firewalls, access control, strong authentication, encryption and physical security working together</td></tr>
</table>

<div class="tip-box">
    <strong>Exam tip:</strong> penetration testing and ethical hacking always happen <strong>with permission</strong>. Without permission, the same activity is a crime.
</div>
`,
    keyPoints: [
        'Penetration testing and ethical hacking are authorised attacks to find weaknesses.',
        'Vulnerability scanners and policy reviews also uncover problems.',
        'Build security in from the design stage; use audit trails to track activity.',
        'Secure coding, code reviews, modular testing and a patched OS close vulnerabilities.'
    ]
}, { after: 'Security Prevention' });

/* =========================================================================
   Topic 6: The bigger picture
   ========================================================================= */

NotesSpec.place('bigger-picture', 'Environmental Impact', {
    content: `
<h2>Environmental Impact of Technology</h2>
<p class="spec-ref">Specification 6.1.1: health, energy use, resources</p>

<h3>Health</h3>
<ul>
    <li><strong>Repetitive strain injury (RSI)</strong> from long periods of typing and using a mouse or phone.</li>
    <li><strong>Eye strain</strong> and headaches from screens; poor <strong>posture</strong> causing back and neck pain.</li>
    <li>Sitting still for hours, and screens late at night disturbing <strong>sleep</strong>.</li>
    <li>On the positive side: health apps and fitness trackers, online doctor appointments, better medical scanners.</li>
</ul>

<h3>Energy use</h3>
<ul>
    <li>Billions of devices, and especially <strong>data centres</strong> (which also need constant cooling), use huge amounts of electricity, much of it from fossil fuels.</li>
    <li>Streaming, cloud storage, AI and cryptocurrency mining all add to the demand.</li>
    <li>On the positive side: smart thermostats and lighting save energy, video calls replace journeys, and data centres increasingly run on renewable energy.</li>
</ul>

<h3>Resources and waste</h3>
<ul>
    <li>Devices contain precious and rare metals (gold, cobalt, lithium, rare-earth elements). Mining them damages the environment and can harm local communities.</li>
    <li>People replace devices often, creating <strong>e-waste</strong>. It contains toxic substances (lead, mercury) that can leak from landfill, and much is shipped to poorer countries.</li>
</ul>

<h3>Reducing the impact</h3>
<p>Repair and upgrade instead of replacing; recycle properly; buy refurbished; choose energy-efficient devices; switch devices off; design products to last and to be repairable.</p>

<div class="tip-box">
    <strong>Exam tip:</strong> "Discuss" questions reward balance. Give positives <em>and</em> negatives, then reach a conclusion.
</div>
`,
    keyPoints: [
        'Health: RSI, eye strain, poor posture, inactivity and disturbed sleep (plus health benefits from tech).',
        'Energy: devices and data centres use lots of electricity; smart tech can also save energy.',
        'Resources: mining rare metals harms the environment; e-waste is toxic.',
        'Reduce impact by repairing, recycling, buying refurbished and using renewable energy.'
    ]
});

NotesSpec.place('bigger-picture', 'Ethical Issues', {
    content: `
<h2>Ethical Impact of Technology</h2>
<p class="spec-ref">Specification 6.1.2: privacy, inclusion, professionalism</p>

<h3>Privacy</h3>
<ul>
    <li>Apps, websites and smart devices collect huge amounts of personal data: location, contacts, browsing, what we buy.</li>
    <li>Data is used to target adverts, may be sold to other companies, and can be stolen in data breaches.</li>
    <li>CCTV, facial recognition and monitoring of messages raise questions about <strong>surveillance</strong>: is safety worth less privacy?</li>
</ul>

<h3>Inclusion</h3>
<ul>
    <li>The <strong>digital divide</strong>: some people lack devices, internet access or the skills to use them, because of cost, age, disability or where they live. As services move online, they are left behind.</li>
    <li><strong>Accessibility</strong> features help disabled people take part: screen readers, captions, voice control, adjustable text size and high-contrast modes.</li>
    <li>Technology can also include more people: online learning, remote work, translation tools.</li>
</ul>

<h3>Professionalism</h3>
<p>People who build technology have responsibilities. They should:</p>
<ul>
    <li>follow professional codes of conduct;</li>
    <li>be honest about what software can and can't do, and test it thoroughly;</li>
    <li>protect users' data and privacy;</li>
    <li>avoid bias (for example in AI systems), and think about the effect on people and society;</li>
    <li>work only within their competence, and speak up about unsafe or illegal practices.</li>
</ul>

<div class="example-box">
    <strong>Discussion example:</strong> a school installs facial recognition at the gates. It speeds up registration and improves safety. But students' biometric data could be misused or leaked, and some students may not want to be tracked. A balanced answer weighs both sides and asks whether a less intrusive option (ID cards) would do the job.
</div>
`,
    keyPoints: [
        'Privacy: personal data is collected, shared, sold and sometimes stolen; surveillance trades privacy for safety.',
        'Inclusion: the digital divide leaves people behind; accessibility features help disabled users.',
        'Professionalism: follow codes of conduct, test properly, protect data, avoid bias.',
        'Ethical questions need balanced answers with a justified conclusion.'
    ]
});

NotesSpec.place('bigger-picture', 'Copyright & Licensing', {
    content: `
<h2>Legal Issues: Intellectual Property, Patents, Licensing and Cyber-security</h2>
<p class="spec-ref">Specification 6.1.3</p>

<h3>Intellectual property and copyright</h3>
<p><strong>Intellectual property</strong> means creations of the mind: software, music, films, writing, designs and inventions.</p>
<ul>
    <li><strong>Copyright</strong> protects creative work, including program code, automatically as soon as it is created. Copying, sharing or selling it without permission is illegal.</li>
    <li>Software piracy, illegal downloads and copying someone else's code or website all break copyright.</li>
</ul>

<h3>Patents</h3>
<ul>
    <li>A <strong>patent</strong> protects an <em>invention</em> (how something works), such as a new device or technique.</li>
    <li>It must be applied for and approved, and usually lasts up to 20 years.</li>
    <li>It stops others copying the invention, so inventors can earn from their work. Critics say patents can also slow competition and new ideas.</li>
</ul>

<h3>Software licensing</h3>
<table class="notes-table">
    <tr><th></th><th>Proprietary (closed source)</th><th>Open source</th></tr>
    <tr><td>Source code</td><td>Kept secret</td><td>Freely available</td></tr>
    <tr><td>Can users change it?</td><td>No</td><td>Yes, within the licence's rules</td></tr>
    <tr><td>Cost</td><td>Usually paid for</td><td>Usually free</td></tr>
    <tr><td>Support</td><td>From the company</td><td>From the community</td></tr>
    <tr><td>Examples</td><td>Microsoft Office, Adobe Photoshop</td><td>Linux, Firefox, LibreOffice</td></tr>
</table>
<p>A <strong>licence</strong> sets out how software may be used, for example how many devices it can be installed on.</p>

<h3>Cyber-security and data laws</h3>
<ul>
    <li>Laws make it a crime to access computers without permission, to change data without authorisation, or to create and spread malware (in the UK, the Computer Misuse Act).</li>
    <li>Data protection laws require organisations to keep personal data secure, accurate and used only for agreed purposes (in the UK and EU, the GDPR).</li>
    <li>Organisations that fail to protect data can be fined and lose customers' trust.</li>
</ul>
`,
    keyPoints: [
        'Copyright automatically protects creative work, including code; copying it without permission is illegal.',
        'Patents protect inventions; they must be applied for and last up to about 20 years.',
        'Proprietary software keeps its code secret; open-source software shares it for others to use and change.',
        'Laws make unauthorised access and malware crimes, and require personal data to be protected.'
    ]
});

NotesSpec.place('bigger-picture', 'Artificial Intelligence', {
    content: `
<h2>Artificial Intelligence</h2>
<p class="spec-ref">Specification 6.1.4</p>
<div class="definition-box">
    <strong>Artificial intelligence (AI):</strong> computer systems that do tasks which normally need human intelligence, such as recognising speech and images, understanding language, making decisions and learning from experience.
</div>

<h3>Machine learning</h3>
<p>Instead of following rules a programmer wrote, a <strong>machine learning</strong> system is given large amounts of <strong>training data</strong> and finds the patterns itself. Shown thousands of labelled photos, it learns to recognise cats in new photos.</p>

<h3>Where AI is used</h3>
<ul>
    <li>Medical diagnosis from scans</li>
    <li>Voice assistants, translation and chatbots</li>
    <li>Recommendations on streaming and shopping sites</li>
    <li>Fraud detection in banking</li>
    <li>Self-driving cars and robots</li>
    <li>Writing text, code and images (generative AI)</li>
</ul>

<table class="notes-table">
    <tr><th>Benefits</th><th>Concerns</th></tr>
    <tr><td>
        <ul>
            <li>Works fast, round the clock, without tiring</li>
            <li>Finds patterns humans would miss</li>
            <li>Takes on dangerous or repetitive jobs</li>
            <li>Can improve healthcare and safety</li>
        </ul>
    </td><td>
        <ul>
            <li><strong>Bias:</strong> biased training data gives unfair decisions</li>
            <li><strong>Jobs:</strong> some roles may be replaced</li>
            <li><strong>Accountability:</strong> who is responsible when AI gets it wrong?</li>
            <li><strong>Privacy</strong> and <strong>misinformation</strong> (deepfakes)</li>
        </ul>
    </td></tr>
</table>
`,
    keyPoints: [
        'AI performs tasks that normally need human intelligence.',
        'Machine learning finds patterns in training data instead of following hand-written rules.',
        'Uses include diagnosis, assistants, recommendations, fraud detection and self-driving cars.',
        'Concerns: bias, job losses, accountability, privacy and deepfakes.'
    ]
});

NotesSpec.place('bigger-picture', 'Emerging Trends', {
    content: `
<h2>Emerging Trends: Quantum, DNA, AI and Nanotechnology</h2>
<p class="spec-ref">Specification 6.1.4</p>

<h3>Quantum computing</h3>
<ul>
    <li>Uses <strong>qubits</strong>, which can be 0 and 1 at the same time (<strong>superposition</strong>), and can be linked together (<strong>entanglement</strong>).</li>
    <li>For certain problems it could be vastly faster than ordinary computers: designing medicines and materials, optimisation and complex simulations.</li>
    <li>It could break much of today's encryption, so new "quantum-safe" encryption is being developed.</li>
    <li>Still experimental: qubits are fragile, error-prone and often need temperatures close to absolute zero.</li>
</ul>

<h3>DNA computing</h3>
<ul>
    <li>Uses DNA molecules and chemical reactions to store and process data.</li>
    <li>DNA can store enormous amounts of data in a tiny space, last for a very long time, and work on many possibilities in parallel.</li>
    <li>Still experimental: slow to read and write, expensive, and error-prone.</li>
</ul>

<h3>Artificial intelligence</h3>
<p>Systems that learn from data and make decisions are spreading into every area of life. See the <strong>Artificial Intelligence</strong> section for uses and concerns.</p>

<h3>Nanotechnology</h3>
<ul>
    <li>Engineering at the scale of atoms and molecules: a nanometre is a billionth of a metre.</li>
    <li>Gives smaller, faster and more efficient chips; new materials such as graphene; flexible screens; tiny medical devices that could deliver drugs exactly where needed.</li>
    <li>Concerns: unknown health and environmental effects of nanoparticles, and high costs.</li>
</ul>

<table class="notes-table">
    <tr><th>Trend</th><th>Big idea</th><th>Main obstacle today</th></tr>
    <tr><td>Quantum computing</td><td>Qubits in superposition solve some problems far faster</td><td>Fragile qubits, errors, extreme cooling</td></tr>
    <tr><td>DNA computing</td><td>Huge storage density and parallel processing</td><td>Slow and expensive</td></tr>
    <tr><td>AI</td><td>Machines that learn and decide</td><td>Bias, trust, accountability</td></tr>
    <tr><td>Nanotechnology</td><td>Engineering with atoms and molecules</td><td>Cost and unknown risks</td></tr>
</table>
`,
    keyPoints: [
        'Quantum computers use qubits (superposition) and could break current encryption.',
        'DNA computing stores huge amounts of data in tiny spaces but is slow and experimental.',
        'Nanotechnology works at the scale of atoms: smaller chips, new materials, medical uses.',
        'All four trends bring big opportunities and new ethical and practical challenges.'
    ]
}, { after: 'Artificial Intelligence' });

/* =========================================================================
   Topics outside the 4CP0 specification
   ========================================================================= */

(function () {
    if (typeof NOTES === 'undefined') return;
    const extra = '<div class="extra-note"><strong>Extra topic:</strong> this is useful computing knowledge, but it is not part of the Edexcel 4CP0 exam.</div>';
    Object.keys(NOTES.databases || {}).forEach(title => NotesSpec.addTo('databases', title, extra, 'start'));
    NotesSpec.addTo('web-development', 'CSS Basics', extra, 'start');
    NotesSpec.addTo('web-development', 'HTML Basics',
        '<div class="extra-note"><strong>For the exam (5.3.2):</strong> you need to know that HTML is the language used to write web pages and how it fits into the World Wide Web. Writing HTML yourself is extra.</div>',
        'start');
})();
