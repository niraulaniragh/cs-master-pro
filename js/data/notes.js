/**
 * notes.js - Comprehensive Revision Notes for Edexcel International GCSE 4CP0
 */

const NOTES = {
    'introduction': {
        'What is Computer Science?': {
            content: `
<h2>What is Computer Science?</h2>
<div class="definition-box">
    <strong>Computer Science:</strong> The study of computers and computational systems. It involves understanding how computers work, how to solve problems using computers, and how to create software and systems that help people.
</div>

<p>Computer Science is NOT just about using computers - it's about understanding the <strong>principles</strong> behind how they work and using that knowledge to solve real-world problems.</p>

<h3>The Three Pillars of Computer Science</h3>
<div class="info-box">
    <ol>
        <li><strong>Hardware</strong> - The physical components (CPU, memory, storage, etc.)</li>
        <li><strong>Software</strong> - The programs and applications that run on hardware</li>
        <li><strong>Data</strong> - The information that computers process and store</li>
    </ol>
</div>

<h3>What Do Computer Scientists Do?</h3>
<ul>
    <li><strong>Problem Solving:</strong> Breaking down complex problems into smaller, manageable steps</li>
    <li><strong>Algorithm Design:</strong> Creating step-by-step instructions to solve problems</li>
    <li><strong>Programming:</strong> Writing code to implement algorithms</li>
    <li><strong>System Design:</strong> Planning how hardware and software work together</li>
    <li><strong>Data Analysis:</strong> Processing and understanding information</li>
</ul>

<h3>Computer Science vs IT vs ICT</h3>
<table class="notes-table">
    <tr><th>Field</th><th>Focus</th><th>Example Activities</th></tr>
    <tr><td><strong>Computer Science</strong></td><td>Creating technology</td><td>Programming, algorithm design, building software</td></tr>
    <tr><td><strong>IT (Information Technology)</strong></td><td>Using and managing technology</td><td>Network setup, tech support, system administration</td></tr>
    <tr><td><strong>ICT (Information & Communication Technology)</strong></td><td>Using technology for communication</td><td>Using apps, digital communication, presentations</td></tr>
</table>

<div class="tip-box">
    <strong>💡 Think of it this way:</strong> Computer Scientists BUILD the tools, IT professionals MANAGE the tools, and everyone USES ICT tools!
</div>

<h3>Real-World Applications</h3>
<p>Computer Science is everywhere in modern life:</p>
<ul>
    <li>🏥 <strong>Healthcare:</strong> MRI scanners, patient records, drug discovery</li>
    <li>🎮 <strong>Entertainment:</strong> Video games, streaming services, special effects</li>
    <li>🚗 <strong>Transport:</strong> GPS navigation, self-driving cars, traffic systems</li>
    <li>💰 <strong>Finance:</strong> Online banking, fraud detection, cryptocurrency</li>
    <li>📱 <strong>Communication:</strong> Social media, video calls, messaging apps</li>
    <li>🔬 <strong>Science:</strong> Simulations, data analysis, space exploration</li>
</ul>
            `,
            keyPoints: [
                'Computer Science is the study of computers and computational systems',
                'It involves hardware, software, and data',
                'Computer Scientists solve problems and create technology',
                'Different from IT (managing) and ICT (using)'
            ]
        },
        'Key Terminology': {
            content: `
<h2>Essential Computer Science Terms</h2>
<p>Before diving deeper, you need to understand these fundamental terms that appear throughout the International GCSE course.</p>

<h3>Basic Terms</h3>
<table class="notes-table">
    <tr><th>Term</th><th>Definition</th><th>Example</th></tr>
    <tr><td><strong>Computer</strong></td><td>An electronic device that processes data according to instructions</td><td>Desktop PC, laptop, smartphone</td></tr>
    <tr><td><strong>Hardware</strong></td><td>Physical components you can touch</td><td>Keyboard, monitor, CPU, RAM</td></tr>
    <tr><td><strong>Software</strong></td><td>Programs and applications (instructions for hardware)</td><td>Windows, Chrome, games</td></tr>
    <tr><td><strong>Data</strong></td><td>Raw facts and figures without context</td><td>42, "John", 15.5</td></tr>
    <tr><td><strong>Information</strong></td><td>Data that has been processed to have meaning</td><td>"John is 42 years old"</td></tr>
    <tr><td><strong>Program</strong></td><td>A set of instructions that tells a computer what to do</td><td>A game, a calculator app</td></tr>
    <tr><td><strong>Algorithm</strong></td><td>A step-by-step procedure to solve a problem</td><td>Recipe, directions</td></tr>
</table>

<h3>Data vs Information</h3>
<div class="example-box">
    <h4>Understanding the Difference</h4>
    <p><strong>Data:</strong> 25, 30, 22, 28, 35</p>
    <p><strong>Information:</strong> "The temperatures this week ranged from 22°C to 35°C, with an average of 28°C"</p>
    <p>Data becomes information when it's <strong>processed, organized, and given context</strong>!</p>
</div>

<h3>Types of Software</h3>
<div class="info-box">
    <h4>System Software</h4>
    <p>Software that manages the computer itself:</p>
    <ul>
        <li><strong>Operating System (OS):</strong> Windows, macOS, Linux, Android, iOS</li>
        <li><strong>Utility Software:</strong> Antivirus, disk cleanup, backup tools</li>
        <li><strong>Device Drivers:</strong> Software that helps hardware communicate with the OS</li>
    </ul>
    
    <h4>Application Software</h4>
    <p>Software that helps users perform tasks:</p>
    <ul>
        <li><strong>Productivity:</strong> Word processors, spreadsheets, presentations</li>
        <li><strong>Communication:</strong> Email, messaging, video conferencing</li>
        <li><strong>Creative:</strong> Photo editors, music production, video editing</li>
        <li><strong>Entertainment:</strong> Games, media players, streaming apps</li>
    </ul>
</div>

<h3>Input, Process, Output (IPO)</h3>
<div class="definition-box">
    All computers follow this basic cycle:
    <ol>
        <li><strong>Input:</strong> Data goes IN (keyboard, mouse, microphone)</li>
        <li><strong>Process:</strong> Data is processed by the CPU</li>
        <li><strong>Output:</strong> Results come OUT (screen, speakers, printer)</li>
    </ol>
</div>

<pre><code>    INPUT → PROCESS → OUTPUT
    
    Example: Calculator
    INPUT:   5 + 3 (typed on keyboard)
    PROCESS: CPU calculates 5 + 3
    OUTPUT:  8 (displayed on screen)</code></pre>
            `,
            keyPoints: [
                'Hardware = physical, Software = programs',
                'Data = raw facts, Information = processed data with meaning',
                'System software manages the computer, Application software helps users',
                'All computers follow: Input → Process → Output'
            ]
        },
        'History of Computing': {
            content: `
<h2>A Brief History of Computing</h2>
<p>Understanding where computers came from helps us appreciate how far we've come!</p>

<h3>Timeline of Key Developments</h3>
<table class="notes-table">
    <tr><th>Year</th><th>Development</th><th>Significance</th></tr>
    <tr><td>1837</td><td><strong>Analytical Engine</strong> (Charles Babbage)</td><td>First design for a general-purpose computer</td></tr>
    <tr><td>1843</td><td><strong>First Program</strong> (Ada Lovelace)</td><td>Wrote the first computer algorithm</td></tr>
    <tr><td>1936</td><td><strong>Turing Machine</strong> (Alan Turing)</td><td>Theoretical foundation of computing</td></tr>
    <tr><td>1943</td><td><strong>Colossus</strong></td><td>First electronic programmable computer (code-breaking)</td></tr>
    <tr><td>1945</td><td><strong>ENIAC</strong></td><td>First general-purpose electronic computer</td></tr>
    <tr><td>1971</td><td><strong>First Microprocessor</strong> (Intel 4004)</td><td>CPU on a single chip - enabled personal computers</td></tr>
    <tr><td>1976</td><td><strong>Apple I</strong></td><td>First commercially successful personal computer</td></tr>
    <tr><td>1981</td><td><strong>IBM PC</strong></td><td>Set the standard for personal computers</td></tr>
    <tr><td>1989</td><td><strong>World Wide Web</strong> (Tim Berners-Lee)</td><td>Invented the web - transformed the internet</td></tr>
    <tr><td>2007</td><td><strong>iPhone</strong></td><td>Began the smartphone revolution</td></tr>
</table>

<h3>Key Figures in Computing</h3>
<div class="info-box">
    <h4>🧑‍💻 Charles Babbage (1791-1871)</h4>
    <p>"Father of the Computer" - Designed the Analytical Engine, a mechanical general-purpose computer.</p>
    
    <h4>👩‍💻 Ada Lovelace (1815-1852)</h4>
    <p>"First Computer Programmer" - Wrote algorithms for Babbage's machine. The Ada programming language is named after her.</p>
    
    <h4>🧑‍💻 Alan Turing (1912-1954)</h4>
    <p>"Father of Computer Science" - Created the theoretical Turing Machine, broke the Enigma code in WWII, and pioneered artificial intelligence.</p>
    
    <h4>🧑‍💻 Tim Berners-Lee (1955-)</h4>
    <p>"Inventor of the World Wide Web" - Created HTML, URLs, and HTTP while working at CERN.</p>
</div>

<h3>Generations of Computers</h3>
<table class="notes-table">
    <tr><th>Generation</th><th>Years</th><th>Technology</th><th>Characteristics</th></tr>
    <tr><td>1st</td><td>1940-1956</td><td>Vacuum Tubes</td><td>Room-sized, very hot, unreliable</td></tr>
    <tr><td>2nd</td><td>1956-1963</td><td>Transistors</td><td>Smaller, faster, more reliable</td></tr>
    <tr><td>3rd</td><td>1964-1971</td><td>Integrated Circuits</td><td>Even smaller, keyboards and monitors</td></tr>
    <tr><td>4th</td><td>1971-Present</td><td>Microprocessors</td><td>Personal computers, internet</td></tr>
    <tr><td>5th</td><td>Present-Future</td><td>AI & Quantum</td><td>Artificial intelligence, parallel processing</td></tr>
</table>

<div class="tip-box">
    <strong>💡 Fun Fact:</strong> The computer that guided Apollo 11 to the moon had less processing power than a modern calculator! Today's smartphones are millions of times more powerful than the computers that filled entire rooms in the 1960s.
</div>
            `,
            keyPoints: [
                'Babbage designed the first general-purpose computer concept',
                'Ada Lovelace wrote the first computer program',
                'Alan Turing laid the theoretical foundations of computing',
                'Tim Berners-Lee invented the World Wide Web',
                'Computers evolved from room-sized machines to pocket devices'
            ]
        },
        'Why Study Computer Science?': {
            content: `
<h2>Why Study Computer Science?</h2>
<p>Computer Science is one of the most valuable subjects you can study. Here's why:</p>

<h3>1. Problem-Solving Skills</h3>
<div class="info-box">
    <p>Computer Science teaches you <strong>computational thinking</strong> - a powerful approach to problem-solving that applies everywhere:</p>
    <ul>
        <li><strong>Decomposition:</strong> Breaking big problems into smaller parts</li>
        <li><strong>Pattern Recognition:</strong> Finding similarities and trends</li>
        <li><strong>Abstraction:</strong> Focusing on what's important, ignoring irrelevant details</li>
        <li><strong>Algorithm Design:</strong> Creating step-by-step solutions</li>
    </ul>
    <p>These skills help in <em>every</em> subject and career!</p>
</div>

<h3>2. Career Opportunities</h3>
<p>Computer Science opens doors to many exciting careers:</p>
<table class="notes-table">
    <tr><th>Career</th><th>What You Do</th><th>Average Salary (UK)</th></tr>
    <tr><td>Software Developer</td><td>Build apps and programs</td><td>£40,000 - £70,000</td></tr>
    <tr><td>Data Scientist</td><td>Analyze data to find insights</td><td>£50,000 - £80,000</td></tr>
    <tr><td>Cybersecurity Analyst</td><td>Protect systems from hackers</td><td>£45,000 - £75,000</td></tr>
    <tr><td>Game Developer</td><td>Create video games</td><td>£30,000 - £60,000</td></tr>
    <tr><td>AI/ML Engineer</td><td>Build intelligent systems</td><td>£60,000 - £100,000+</td></tr>
    <tr><td>Web Developer</td><td>Build websites and web apps</td><td>£35,000 - £60,000</td></tr>
</table>

<h3>3. Future-Proof Skills</h3>
<div class="tip-box">
    <strong>💡 Important:</strong> Technology is in EVERYTHING now. Even if you don't become a programmer, understanding how technology works will help you in any career - from medicine to music, finance to farming!
</div>

<h3>4. Creativity and Innovation</h3>
<p>Computer Science isn't just about logic - it's incredibly creative:</p>
<ul>
    <li>🎮 Design and build your own games</li>
    <li>🎨 Create digital art and animations</li>
    <li>🎵 Make music with code</li>
    <li>🤖 Build robots and intelligent systems</li>
    <li>📱 Develop apps that millions of people use</li>
    <li>🌐 Create websites and online experiences</li>
</ul>

<h3>5. Understanding the Digital World</h3>
<p>We live in a digital age. Understanding Computer Science helps you:</p>
<ul>
    <li>Stay safe online (understand threats and security)</li>
    <li>Make informed decisions about technology</li>
    <li>Not be fooled by tech myths and misinformation</li>
    <li>Understand how social media, AI, and other technologies affect society</li>
    <li>Be a creator, not just a consumer of technology</li>
</ul>

<div class="example-box">
    <h4>🎯 The Bottom Line</h4>
    <p>Whether you want to be a doctor, artist, entrepreneur, or anything else - understanding Computer Science will give you an advantage. It's not about becoming a "computer person" - it's about understanding how the modern world works!</p>
</div>
            `,
            keyPoints: [
                'Develops computational thinking - useful in all areas of life',
                'Opens doors to high-paying, in-demand careers',
                'Technology skills are needed in every industry',
                'Combines creativity with logic',
                'Helps you understand and navigate the digital world safely'
            ]
        },
        'The Computing Cycle': {
            content: `
<h2>The Computing Cycle</h2>
<p>Every computer operation follows a fundamental cycle. Understanding this helps you grasp how all computing works!</p>

<h3>Input → Process → Output → Storage</h3>
<div class="definition-box">
    <strong>The Computing Cycle (IPOS):</strong> The basic model that describes how all computers work - data is Input, Processed, Output, and optionally Stored.
</div>

<pre><code>
    ┌─────────┐      ┌─────────┐      ┌──────────┐
    │  INPUT  │  →   │ PROCESS │  →   │  OUTPUT  │
    └─────────┘      └─────────┘      └──────────┘
                          ↓↑
                    ┌───────────┐
                    │  STORAGE  │
                    └───────────┘
</code></pre>

<h3>1. Input</h3>
<div class="info-box">
    <p><strong>Input</strong> is how data enters the computer system.</p>
    <h4>Input Devices:</h4>
    <ul>
        <li>⌨️ <strong>Keyboard:</strong> Text and commands</li>
        <li>🖱️ <strong>Mouse/Touchpad:</strong> Pointing and clicking</li>
        <li>📷 <strong>Camera/Webcam:</strong> Images and video</li>
        <li>🎤 <strong>Microphone:</strong> Sound and voice</li>
        <li>📱 <strong>Touchscreen:</strong> Touch input</li>
        <li>🎮 <strong>Game Controller:</strong> Gaming input</li>
        <li>📄 <strong>Scanner:</strong> Digitizing documents</li>
        <li>👆 <strong>Fingerprint Reader:</strong> Biometric input</li>
    </ul>
</div>

<h3>2. Process</h3>
<div class="info-box">
    <p><strong>Processing</strong> is where the CPU (Central Processing Unit) performs operations on the data.</p>
    <h4>What happens during processing:</h4>
    <ul>
        <li>Calculations (arithmetic operations)</li>
        <li>Comparisons (logical operations)</li>
        <li>Data manipulation (sorting, searching)</li>
        <li>Running program instructions</li>
    </ul>
    <p>The CPU is the "brain" of the computer - it follows instructions from programs to process data.</p>
</div>

<h3>3. Output</h3>
<div class="info-box">
    <p><strong>Output</strong> is how the computer presents results to the user.</p>
    <h4>Output Devices:</h4>
    <ul>
        <li>🖥️ <strong>Monitor/Screen:</strong> Visual display</li>
        <li>🔊 <strong>Speakers/Headphones:</strong> Audio output</li>
        <li>🖨️ <strong>Printer:</strong> Physical documents</li>
        <li>📽️ <strong>Projector:</strong> Large display</li>
        <li>💡 <strong>LEDs/Lights:</strong> Status indicators</li>
    </ul>
</div>

<h3>4. Storage</h3>
<div class="info-box">
    <p><strong>Storage</strong> keeps data for later use (even when power is off).</p>
    <h4>Storage Types:</h4>
    <ul>
        <li>💾 <strong>Hard Drive (HDD):</strong> Large capacity, mechanical</li>
        <li>⚡ <strong>Solid State Drive (SSD):</strong> Faster, no moving parts</li>
        <li>💿 <strong>Optical Discs:</strong> CDs, DVDs, Blu-rays</li>
        <li>🔌 <strong>USB Flash Drive:</strong> Portable storage</li>
        <li>☁️ <strong>Cloud Storage:</strong> Online storage (Google Drive, iCloud)</li>
    </ul>
</div>

<h3>Example: Writing a Document</h3>
<div class="example-box">
    <table class="notes-table">
        <tr><th>Stage</th><th>What Happens</th><th>Device/Component</th></tr>
        <tr><td>INPUT</td><td>You type words on the keyboard</td><td>Keyboard</td></tr>
        <tr><td>PROCESS</td><td>CPU processes keystrokes, word processor formats text</td><td>CPU + RAM</td></tr>
        <tr><td>OUTPUT</td><td>Text appears on screen</td><td>Monitor</td></tr>
        <tr><td>STORAGE</td><td>You save the document</td><td>Hard Drive/SSD</td></tr>
    </table>
</div>

<h3>RAM vs Storage</h3>
<table class="notes-table">
    <tr><th>RAM (Primary Storage)</th><th>Storage (Secondary Storage)</th></tr>
    <tr><td>Temporary - loses data when power off</td><td>Permanent - keeps data when power off</td></tr>
    <tr><td>Very fast</td><td>Slower (but SSD is fast)</td></tr>
    <tr><td>Small capacity (8-32 GB typical)</td><td>Large capacity (256 GB - 4+ TB)</td></tr>
    <tr><td>Holds currently running programs</td><td>Holds saved files and installed programs</td></tr>
</table>

<div class="tip-box">
    <strong>💡 Analogy:</strong> Think of RAM as your desk (where you work on things NOW) and storage as your filing cabinet (where you keep things for LATER). You need both!
</div>
            `,
            keyPoints: [
                'IPOS: Input → Process → Output → Storage',
                'Input devices bring data IN (keyboard, mouse, microphone)',
                'The CPU processes data according to program instructions',
                'Output devices present results (screen, speakers, printer)',
                'Storage saves data permanently (HDD, SSD, cloud)',
                'RAM is temporary (fast), Storage is permanent (larger)'
            ]
        }
    },
    'problem-solving': {
        'Algorithms & Flowcharts': {
            content: `
<h2>What is an Algorithm?</h2>
<div class="definition-box">
    <strong>Algorithm:</strong> A step-by-step set of instructions to solve a problem or complete a task. Think of it like a recipe - it tells you exactly what to do, in what order, to achieve a specific result.
</div>

<h3>Key Characteristics of Algorithms</h3>
<p>For something to be a valid algorithm, it must have these properties:</p>
<ul>
    <li><strong>Finite:</strong> Must eventually stop - it cannot go on forever</li>
    <li><strong>Precise:</strong> Each step must be clear and unambiguous - no guessing what to do</li>
    <li><strong>Effective:</strong> Must actually solve the problem correctly</li>
    <li><strong>Input:</strong> Takes zero or more inputs (data to work with)</li>
    <li><strong>Output:</strong> Produces at least one output (the result)</li>
    <li><strong>Ordered:</strong> Steps must be in a specific sequence</li>
</ul>

<h3>Real-World Algorithm Example</h3>
<div class="example-box">
    <h4>Making a Cup of Tea</h4>
    <ol>
        <li>Fill kettle with water</li>
        <li>Turn on kettle</li>
        <li>Wait until water boils</li>
        <li>Put tea bag in cup</li>
        <li>Pour boiling water into cup</li>
        <li>Wait 3 minutes</li>
        <li>Remove tea bag</li>
        <li>Add milk if desired</li>
    </ol>
    <p>This is an algorithm because it has clear steps, a definite end, and produces an output (tea)!</p>
</div>

<h2>Flowcharts</h2>
<p>Flowcharts are <strong>visual representations</strong> of algorithms. They use standardized symbols connected by arrows to show the flow of a program. They're excellent for planning before you code!</p>

<h3>Standard Flowchart Symbols</h3>
<table class="notes-table">
    <tr><th>Symbol</th><th>Name</th><th>Purpose</th><th>Example</th></tr>
    <tr><td>⬭ Oval</td><td>Terminator</td><td>Start or End of program</td><td>START, END, STOP</td></tr>
    <tr><td>▭ Rectangle</td><td>Process</td><td>Calculation or action</td><td>total = price × quantity</td></tr>
    <tr><td>▱ Parallelogram</td><td>Input/Output</td><td>Getting or displaying data</td><td>INPUT name, OUTPUT result</td></tr>
    <tr><td>◇ Diamond</td><td>Decision</td><td>Yes/No question (branching)</td><td>Is age >= 18?</td></tr>
    <tr><td>→ Arrow</td><td>Flow line</td><td>Shows direction of flow</td><td>Connects symbols</td></tr>
</table>

<h3>Flowchart Example: Check Voting Eligibility</h3>
<pre><code>    ┌─────────┐
    │  START  │
    └────┬────┘
         ↓
    ┌─────────────┐
    │ INPUT age   │
    └──────┬──────┘
           ↓
      ◇ age >= 18? ◇
     ╱            ╲
   YES            NO
    ↓              ↓
┌────────────┐ ┌────────────────┐
│OUTPUT "You │ │OUTPUT "Too     │
│can vote"   │ │young to vote"  │
└─────┬──────┘ └───────┬────────┘
      └────────┬───────┘
               ↓
          ┌─────────┐
          │   END   │
          └─────────┘</code></pre>

<h3>Why Use Flowcharts?</h3>
<ul>
    <li><strong>Visual clarity:</strong> Easier to understand than text descriptions</li>
    <li><strong>Planning tool:</strong> Design your program before coding</li>
    <li><strong>Communication:</strong> Share ideas with others who may not know programming</li>
    <li><strong>Debugging:</strong> Find logic errors by tracing through the flowchart</li>
    <li><strong>Documentation:</strong> Record how a system works</li>
</ul>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Always include START and END terminators</li>
        <li>Use arrows to show direction - don't leave connections ambiguous</li>
        <li>Decision diamonds must have exactly TWO outputs (Yes/No or True/False)</li>
        <li>Keep flowcharts neat - use straight lines where possible</li>
        <li>Each symbol should contain only ONE action or decision</li>
    </ul>
</div>
            `
        },
        'Pseudocode': {
            content: `
<h2>What is Pseudocode?</h2>
<div class="definition-box">
    <strong>Pseudocode:</strong> A way of writing algorithms using structured English that resembles programming code but isn't tied to any specific programming language. It's a "halfway point" between human language and actual code.
</div>

<p>Pseudocode helps you plan your program's logic without worrying about syntax rules. It's like writing a draft before the final essay.</p>

<h3>Why Use Pseudocode?</h3>
<ul>
    <li><strong>Language-independent:</strong> Works regardless of which programming language you'll use</li>
    <li><strong>Focus on logic:</strong> Concentrate on WHAT to do, not HOW to write it</li>
    <li><strong>Easy to modify:</strong> Changing pseudocode is faster than changing actual code</li>
    <li><strong>Communication:</strong> Non-programmers can understand it</li>
</ul>

<h3>Standard Pseudocode Keywords</h3>
<table class="notes-table">
    <tr><th>Category</th><th>Keywords</th><th>Purpose</th></tr>
    <tr><td>Input/Output</td><td>INPUT, OUTPUT, PRINT, READ</td><td>Getting data from user, displaying results</td></tr>
    <tr><td>Assignment</td><td>← or =</td><td>Storing values in variables</td></tr>
    <tr><td>Selection</td><td>IF...THEN...ELSE...ENDIF</td><td>Making decisions</td></tr>
    <tr><td>Selection</td><td>CASE...OF...ENDCASE</td><td>Multiple choice decisions</td></tr>
    <tr><td>Count Loop</td><td>FOR...TO...STEP...NEXT</td><td>Repeat a known number of times</td></tr>
    <tr><td>Pre-test Loop</td><td>WHILE...DO...ENDWHILE</td><td>Repeat while condition is true</td></tr>
    <tr><td>Post-test Loop</td><td>REPEAT...UNTIL</td><td>Repeat until condition becomes true</td></tr>
    <tr><td>Subprograms</td><td>FUNCTION, PROCEDURE, RETURN</td><td>Reusable code blocks</td></tr>
</table>

<h3>Pseudocode Conventions</h3>
<ul>
    <li>Use <strong>←</strong> for assignment (not = which means "equals" in maths)</li>
    <li><strong>Indent</strong> code inside loops and IF statements</li>
    <li>Use <strong>UPPERCASE</strong> for keywords</li>
    <li>Use <strong>meaningful names</strong> for variables (totalScore not ts)</li>
    <li>Add <strong>comments</strong> with // to explain complex parts</li>
</ul>

<h3>Example 1: Calculate Average of Three Numbers</h3>
<pre><code class="language-plaintext">// Program to calculate the average of 3 numbers
INPUT num1
INPUT num2
INPUT num3

total ← num1 + num2 + num3
average ← total / 3

OUTPUT "The average is: ", average</code></pre>

<h3>Example 2: Find the Largest of Two Numbers</h3>
<pre><code class="language-plaintext">INPUT number1
INPUT number2

IF number1 > number2 THEN
    OUTPUT number1, " is larger"
ELSE IF number2 > number1 THEN
    OUTPUT number2, " is larger"
ELSE
    OUTPUT "Both numbers are equal"
ENDIF</code></pre>

<h3>Example 3: Countdown with a Loop</h3>
<pre><code class="language-plaintext">FOR counter ← 10 TO 1 STEP -1
    OUTPUT counter
NEXT counter
OUTPUT "Blast off!"</code></pre>

<h3>Example 4: Password Validation</h3>
<pre><code class="language-plaintext">correctPassword ← "secret123"
attempts ← 0
maxAttempts ← 3

REPEAT
    OUTPUT "Enter password: "
    INPUT userPassword
    attempts ← attempts + 1
    
    IF userPassword = correctPassword THEN
        OUTPUT "Access granted!"
    ELSE
        OUTPUT "Incorrect. Attempts remaining: ", maxAttempts - attempts
    ENDIF
UNTIL userPassword = correctPassword OR attempts >= maxAttempts

IF attempts >= maxAttempts AND userPassword ≠ correctPassword THEN
    OUTPUT "Account locked!"
ENDIF</code></pre>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Use ← for assignment, NOT the = sign</li>
        <li>Always indent code inside loops and IF statements</li>
        <li>Close every IF with ENDIF, every WHILE with ENDWHILE</li>
        <li>Write clearly - the examiner needs to understand your logic</li>
        <li>Include all necessary steps - don't skip the obvious ones</li>
    </ul>
</div>
            `
        },
        'Linear Search': {
            content: `
<h2>Linear Search Algorithm</h2>
<div class="definition-box">
    <strong>Linear Search:</strong> A simple searching algorithm that checks each item in a list one by one, from the beginning to the end, until it finds the target value or reaches the end of the list. Also called "sequential search".
</div>

<h3>How Linear Search Works</h3>
<p>Imagine looking for a specific book on a shelf by checking each book from left to right. That's linear search!</p>

<ol>
    <li>Start at the <strong>first item</strong> (index 0)</li>
    <li><strong>Compare</strong> the current item with the target value</li>
    <li>If they <strong>match</strong> → Success! Return the position</li>
    <li>If they <strong>don't match</strong> → Move to the next item</li>
    <li>Repeat steps 2-4 until:
        <ul>
            <li>The item is found, OR</li>
            <li>You reach the end of the list (item not found)</li>
        </ul>
    </li>
</ol>

<h3>Visual Example</h3>
<div class="example-box">
    <h4>Finding the value 7 in [3, 8, 2, 7, 1, 9]</h4>
    <pre><code>Step 1: Check index 0 → 3 ≠ 7 → Keep looking
Step 2: Check index 1 → 8 ≠ 7 → Keep looking
Step 3: Check index 2 → 2 ≠ 7 → Keep looking
Step 4: Check index 3 → 7 = 7 → FOUND at index 3! ✓</code></pre>
    <p>Result: Found at position 3 (4 comparisons needed)</p>
</div>

<h3>Pseudocode Implementation</h3>
<pre><code class="language-plaintext">FUNCTION linearSearch (list, target)
BEGIN FUNCTION
    FOR i FROM 0 TO LENGTH(list) - 1 DO
        IF list[i] = target THEN
            RETURN i              # found: send back the index
        END IF
    END FOR
    RETURN -1                     # not found
END FUNCTION

# Using it
SET position TO linearSearch ([3, 8, 2, 7, 1, 9], 7)
IF position = -1 THEN
    SEND 'Value not found' TO DISPLAY
ELSE
    SEND 'Found at index ' &amp; position TO DISPLAY
END IF</code></pre>

<h3>Efficiency Analysis</h3>
<table class="notes-table">
    <tr><th>Scenario</th><th>Comparisons Needed</th><th>Example</th></tr>
    <tr><td><strong>Best Case</strong></td><td>1</td><td>Target is the first item</td></tr>
    <tr><td><strong>Worst Case</strong></td><td>n (all items)</td><td>Target is last item or not in list</td></tr>
    <tr><td><strong>Average Case</strong></td><td>n/2</td><td>Target is somewhere in the middle</td></tr>
</table>

<p>Where <strong>n</strong> is the number of items in the list.</p>

<h3>Advantages of Linear Search</h3>
<ul>
    <li><strong>Simple:</strong> Very easy to understand and implement</li>
    <li><strong>No sorting required:</strong> Works on unsorted data</li>
    <li><strong>Works on any data:</strong> Can search lists, arrays, linked lists</li>
    <li><strong>Good for small lists:</strong> Efficient enough for short lists</li>
</ul>

<h3>Disadvantages of Linear Search</h3>
<ul>
    <li><strong>Slow for large lists:</strong> Must check every item in worst case</li>
    <li><strong>Inefficient:</strong> Doesn't use any information about the data</li>
    <li><strong>Time grows linearly:</strong> Double the data = double the search time</li>
</ul>

<div class="tip-box">
    <strong>When to Use Linear Search:</strong>
    <ul>
        <li>Small datasets (under ~100 items)</li>
        <li>Data is unsorted and sorting isn't worth the effort</li>
        <li>You only need to search once or rarely</li>
        <li>Simplicity is more important than speed</li>
    </ul>
</div>
            `
        },
        'Binary Search': {
            content: `
<h2>Binary Search Algorithm</h2>
<div class="definition-box">
    <strong>Binary Search:</strong> An efficient searching algorithm that works by repeatedly dividing the search interval in half. Each comparison eliminates half of the remaining items. Also called "divide and conquer" search.
</div>

<p class="warning">⚠️ <strong>CRITICAL REQUIREMENT:</strong> Binary search ONLY works on SORTED data! The list must be in order (ascending or descending) before you can use binary search.</p>

<h3>How Binary Search Works</h3>
<p>Think of it like finding a word in a dictionary - you don't start at page 1. You open roughly to the middle, then decide whether to look in the first or second half.</p>

<ol>
    <li>Find the <strong>middle item</strong> of the current search range</li>
    <li><strong>Compare</strong> it with the target value</li>
    <li>If they match → <strong>Found!</strong></li>
    <li>If target is <strong>smaller</strong> → Search the LEFT half (discard right half)</li>
    <li>If target is <strong>larger</strong> → Search the RIGHT half (discard left half)</li>
    <li>Repeat with the new (smaller) range until found or range is empty</li>
</ol>

<h3>Visual Example</h3>
<div class="example-box">
    <h4>Finding 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]</h4>
<pre><code>Array: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
        0  1  2   3   4   5   6   7   8   9

Step 1: low=0, high=9, mid=4
        Check index 4 → value 16
        23 > 16, so search RIGHT half
        
Step 2: low=5, high=9, mid=7
        Check index 7 → value 56
        23 < 56, so search LEFT half
        
Step 3: low=5, high=6, mid=5
        Check index 5 → value 23
        23 = 23 → FOUND at index 5! ✓</code></pre>
    <p>Result: Found in only <strong>3 comparisons</strong> (vs 6 for linear search)</p>
</div>

<h3>Pseudocode Implementation</h3>
<pre><code class="language-plaintext">FUNCTION binarySearch (list, target)
BEGIN FUNCTION
    SET low TO 0
    SET high TO LENGTH(list) - 1

    WHILE low &lt;= high DO
        SET mid TO (low + high) DIV 2     # whole-number division

        IF list[mid] = target THEN
            RETURN mid                    # found
        ELSE
            IF list[mid] &lt; target THEN
                SET low TO mid + 1        # search the right half
            ELSE
                SET high TO mid - 1       # search the left half
            END IF
        END IF
    END WHILE

    RETURN -1                             # not found
END FUNCTION</code></pre>

<h3>Efficiency Analysis</h3>
<table class="notes-table">
    <tr><th>Scenario</th><th>Comparisons</th><th>Example with 1000 items</th></tr>
    <tr><td><strong>Best Case</strong></td><td>1</td><td>Target is exactly in the middle</td></tr>
    <tr><td><strong>Worst Case</strong></td><td>log₂(n)</td><td>~10 comparisons (not 1000!)</td></tr>
    <tr><td><strong>Average Case</strong></td><td>log₂(n)</td><td>~10 comparisons</td></tr>
</table>

<h3>Why is it so fast?</h3>
<div class="example-box">
    <h4>The Power of Halving</h4>
    <p>Each comparison eliminates HALF the remaining data:</p>
    <ul>
        <li>1,000 items → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1</li>
        <li>That's only <strong>10 comparisons</strong> maximum!</li>
    </ul>
    <p>Linear search might need up to 1,000 comparisons for the same list.</p>
</div>

<h3>Comparison: Binary vs Linear Search</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>Binary Search</th><th>Linear Search</th></tr>
    <tr><td><strong>Speed</strong></td><td>Very fast O(log n)</td><td>Slow O(n)</td></tr>
    <tr><td><strong>Data requirement</strong></td><td>MUST be sorted</td><td>Any order</td></tr>
    <tr><td><strong>Best for</strong></td><td>Large datasets</td><td>Small datasets</td></tr>
    <tr><td><strong>1 million items</strong></td><td>~20 comparisons max</td><td>Up to 1 million!</td></tr>
    <tr><td><strong>Complexity</strong></td><td>More complex code</td><td>Simple code</td></tr>
</table>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Always mention that binary search requires SORTED data</li>
        <li>Use DIV (integer division) to find the middle index</li>
        <li>Remember: log₂(n) is MUCH smaller than n for large values</li>
        <li>If asked to trace through, show low, high, and mid at each step</li>
    </ul>
</div>
            `
        },
        'Bubble Sort': {
            content: `
<h2>Bubble Sort Algorithm</h2>
<div class="definition-box">
    <strong>Bubble Sort:</strong> A simple sorting algorithm that repeatedly steps through the list, compares adjacent pairs of elements, and swaps them if they're in the wrong order. Larger values "bubble up" to the end of the list with each pass.
</div>

<h3>How Bubble Sort Works</h3>
<ol>
    <li>Start at the beginning of the list</li>
    <li>Compare the first two adjacent elements</li>
    <li>If they're in the wrong order, <strong>swap</strong> them</li>
    <li>Move to the next pair and repeat</li>
    <li>When you reach the end, that's one <strong>"pass"</strong></li>
    <li>The largest unsorted item is now in its correct position</li>
    <li>Repeat passes until no more swaps are needed</li>
</ol>

<h3>Complete Walkthrough Example</h3>
<div class="example-box">
    <h4>Sorting [5, 3, 8, 1, 2] in ascending order</h4>
<pre><code>PASS 1:
[5, 3, 8, 1, 2]  Compare 5 and 3: 5 > 3, SWAP
[3, 5, 8, 1, 2]  Compare 5 and 8: 5 < 8, no swap
[3, 5, 8, 1, 2]  Compare 8 and 1: 8 > 1, SWAP
[3, 5, 1, 8, 2]  Compare 8 and 2: 8 > 2, SWAP
[3, 5, 1, 2, 8]  ← 8 is now in final position ✓

PASS 2:
[3, 5, 1, 2, 8]  Compare 3 and 5: 3 < 5, no swap
[3, 5, 1, 2, 8]  Compare 5 and 1: 5 > 1, SWAP
[3, 1, 5, 2, 8]  Compare 5 and 2: 5 > 2, SWAP
[3, 1, 2, 5, 8]  ← 5 is now in final position ✓

PASS 3:
[3, 1, 2, 5, 8]  Compare 3 and 1: 3 > 1, SWAP
[1, 3, 2, 5, 8]  Compare 3 and 2: 3 > 2, SWAP
[1, 2, 3, 5, 8]  ← 3 is now in final position ✓

PASS 4:
[1, 2, 3, 5, 8]  Compare 1 and 2: 1 < 2, no swap
[1, 2, 3, 5, 8]  ← No swaps = DONE! ✓

Final sorted array: [1, 2, 3, 5, 8]</code></pre>
</div>

<h3>Pseudocode Implementation</h3>
<pre><code class="language-plaintext">PROCEDURE bubbleSort (list)
BEGIN PROCEDURE
    SET last TO LENGTH(list) - 1

    REPEAT                                # each repeat is one pass
        SET swapped TO FALSE

        FOR j FROM 0 TO last - 1 DO       # compare each pair of neighbours
            IF list[j] &gt; list[j + 1] THEN
                # Swap the two items
                SET temp TO list[j]
                SET list[j] TO list[j + 1]
                SET list[j + 1] TO temp
                SET swapped TO TRUE
            END IF
        END FOR

        SET last TO last - 1              # the biggest item is now in place
    UNTIL swapped = FALSE                 # a pass with no swaps means it's sorted
END PROCEDURE</code></pre>

<h3>Efficiency Analysis</h3>
<table class="notes-table">
    <tr><th>Case</th><th>Comparisons</th><th>When This Happens</th></tr>
    <tr><td><strong>Best Case</strong></td><td>O(n)</td><td>Already sorted (with optimization)</td></tr>
    <tr><td><strong>Worst Case</strong></td><td>O(n²)</td><td>Reverse sorted [5,4,3,2,1]</td></tr>
    <tr><td><strong>Average Case</strong></td><td>O(n²)</td><td>Random order</td></tr>
</table>

<h3>Why "Bubble" Sort?</h3>
<p>The name comes from the way larger elements "bubble up" to the top (end) of the list, like bubbles rising in water. Each pass guarantees the largest unsorted element reaches its final position.</p>

<h3>Advantages</h3>
<ul>
    <li><strong>Simple:</strong> Easy to understand and implement</li>
    <li><strong>In-place:</strong> Doesn't need extra memory (sorts within the array)</li>
    <li><strong>Stable:</strong> Equal elements stay in their original relative order</li>
    <li><strong>Adaptive:</strong> Fast if data is nearly sorted (with optimization)</li>
</ul>

<h3>Disadvantages</h3>
<ul>
    <li><strong>Very slow:</strong> O(n²) makes it impractical for large datasets</li>
    <li><strong>Many swaps:</strong> Moves elements one position at a time</li>
    <li><strong>Inefficient:</strong> Other algorithms (merge sort, quicksort) are much faster</li>
</ul>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Show your working clearly - write out each comparison and swap</li>
        <li>Remember: after pass k, the last k items are in their final positions</li>
        <li>The optimization (checking for swaps) can make it O(n) for sorted data</li>
        <li>Bubble sort is mainly used for educational purposes, not real applications</li>
    </ul>
</div>
            `
        },
        'Merge Sort': {
            content: `
<h2>Merge Sort Algorithm</h2>
<div class="definition-box">
    <strong>Merge Sort:</strong> A "divide and conquer" algorithm that recursively splits the list into halves until each sublist has one element, then merges them back together in sorted order. It's one of the most efficient general-purpose sorting algorithms.
</div>

<h3>The Two Phases</h3>
<p>Merge sort works in two distinct phases:</p>
<ol>
    <li><strong>DIVIDE:</strong> Split the list in half repeatedly until you have individual elements</li>
    <li><strong>CONQUER (Merge):</strong> Combine the sublists back together in sorted order</li>
</ol>

<h3>Complete Visual Walkthrough</h3>
<div class="example-box">
    <h4>Sorting [38, 27, 43, 3, 9, 82, 10]</h4>
<pre><code>DIVIDE PHASE (split until single elements):
                [38, 27, 43, 3, 9, 82, 10]
                      ↙           ↘
            [38, 27, 43, 3]     [9, 82, 10]
              ↙       ↘           ↙     ↘
         [38, 27]   [43, 3]    [9, 82]  [10]
          ↙   ↘     ↙   ↘      ↙   ↘      |
        [38] [27] [43] [3]   [9] [82]   [10]

MERGE PHASE (combine in sorted order):
        [38] [27] [43] [3]   [9] [82]   [10]
          ↘   ↙     ↘   ↙      ↘   ↙      |
         [27, 38]   [3, 43]   [9, 82]   [10]
              ↘       ↙           ↘     ↙
          [3, 27, 38, 43]      [9, 10, 82]
                      ↘           ↙
             [3, 9, 10, 27, 38, 43, 82] ✓</code></pre>
</div>

<h3>How the Merge Step Works</h3>
<div class="example-box">
    <h4>Merging [27, 38] and [3, 43]</h4>
<pre><code>Left:  [27, 38]    Right: [3, 43]    Result: []

Step 1: Compare 27 and 3
        3 < 27, so take 3
        Left: [27, 38]  Right: [43]  Result: [3]

Step 2: Compare 27 and 43
        27 < 43, so take 27
        Left: [38]  Right: [43]  Result: [3, 27]

Step 3: Compare 38 and 43
        38 < 43, so take 38
        Left: []  Right: [43]  Result: [3, 27, 38]

Step 4: Left is empty, take remaining from Right
        Result: [3, 27, 38, 43] ✓</code></pre>
</div>

<h3>Pseudocode Implementation</h3>
<pre><code class="language-plaintext">FUNCTION mergeSort (list)
BEGIN FUNCTION
    # One item is already sorted
    IF LENGTH(list) &lt;= 1 THEN
        RETURN list
    END IF

    # DIVIDE: copy each half into its own array
    SET mid TO LENGTH(list) DIV 2
    SET left TO []
    SET right TO []
    FOR i FROM 0 TO mid - 1 DO
        SET left[i] TO list[i]
    END FOR
    FOR i FROM mid TO LENGTH(list) - 1 DO
        SET right[i - mid] TO list[i]
    END FOR

    # Sort each half in the same way, then MERGE them
    SET left TO mergeSort (left)
    SET right TO mergeSort (right)
    RETURN merge (left, right)
END FUNCTION

FUNCTION merge (left, right)
BEGIN FUNCTION
    SET result TO []
    SET l TO 0                            # next item to take from left
    SET r TO 0                            # next item to take from right

    # Keep taking the smaller of the two front items
    WHILE l &lt; LENGTH(left) AND r &lt; LENGTH(right) DO
        IF left[l] &lt;= right[r] THEN
            SET result[l + r] TO left[l]
            SET l TO l + 1
        ELSE
            SET result[l + r] TO right[r]
            SET r TO r + 1
        END IF
    END WHILE

    # Copy whatever is left over
    WHILE l &lt; LENGTH(left) DO
        SET result[l + r] TO left[l]
        SET l TO l + 1
    END WHILE
    WHILE r &lt; LENGTH(right) DO
        SET result[l + r] TO right[r]
        SET r TO r + 1
    END WHILE

    RETURN result
END FUNCTION</code></pre>

<h3>Efficiency Analysis</h3>
<table class="notes-table">
    <tr><th>Case</th><th>Time Complexity</th><th>Why?</th></tr>
    <tr><td><strong>Best Case</strong></td><td>O(n log n)</td><td>Always divides and merges</td></tr>
    <tr><td><strong>Worst Case</strong></td><td>O(n log n)</td><td>Same process regardless of input</td></tr>
    <tr><td><strong>Average Case</strong></td><td>O(n log n)</td><td>Consistent performance</td></tr>
    <tr><td><strong>Space</strong></td><td>O(n)</td><td>Needs extra space for merging</td></tr>
</table>

<h3>Comparison: Merge Sort vs Bubble Sort</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>Merge Sort</th><th>Bubble Sort</th></tr>
    <tr><td><strong>Speed</strong></td><td>Fast O(n log n)</td><td>Slow O(n²)</td></tr>
    <tr><td><strong>Memory</strong></td><td>Needs extra space O(n)</td><td>In-place (no extra)</td></tr>
    <tr><td><strong>Complexity</strong></td><td>More complex (recursion)</td><td>Simple loops</td></tr>
    <tr><td><strong>Large data</strong></td><td>Excellent</td><td>Very poor</td></tr>
    <tr><td><strong>1 million items</strong></td><td>~20 million operations</td><td>~1 trillion operations!</td></tr>
</table>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Show both the DIVIDE (splitting) and MERGE (combining) phases</li>
        <li>Merge sort is ALWAYS O(n log n) - it doesn't have a "worst case" slowdown</li>
        <li>The trade-off is extra memory usage</li>
        <li>It's a recursive algorithm - the function calls itself</li>
    </ul>
</div>
            `
        },
        'Trace Tables': {
            content: `
<h2>Trace Tables</h2>
<div class="definition-box">
    <strong>Trace Table:</strong> A technique used to trace the execution of an algorithm by recording the values of variables at each step. Essential for debugging and understanding program flow.
</div>

<h3>Why Use Trace Tables?</h3>
<ul>
    <li><strong>Debugging:</strong> Find logic errors by tracking variable changes</li>
    <li><strong>Understanding:</strong> See exactly how an algorithm works step-by-step</li>
    <li><strong>Verification:</strong> Check if algorithm produces correct output</li>
    <li><strong>Exam skill:</strong> Common exam question type!</li>
</ul>

<h3>How to Create a Trace Table</h3>
<ol>
    <li>Create columns for each variable and any output</li>
    <li>Add a row for each step/iteration</li>
    <li>Track changes line by line</li>
    <li>Only update values when they change</li>
</ol>

<h3>Example 1: Simple Loop</h3>
<div class="example-box">
    <h4>Code:</h4>
<pre><code class="language-plaintext">SET total TO 0
FOR i FROM 1 TO 4 DO
    SET total TO total + i
END FOR
SEND total TO DISPLAY</code></pre>

    <h4>Trace Table:</h4>
    <table class="notes-table">
        <tr><th>Step</th><th>i</th><th>total</th><th>Output</th></tr>
        <tr><td>1</td><td>-</td><td>0</td><td>-</td></tr>
        <tr><td>2</td><td>1</td><td>1</td><td>-</td></tr>
        <tr><td>3</td><td>2</td><td>3</td><td>-</td></tr>
        <tr><td>4</td><td>3</td><td>6</td><td>-</td></tr>
        <tr><td>5</td><td>4</td><td>10</td><td>-</td></tr>
        <tr><td>6</td><td>-</td><td>10</td><td>10</td></tr>
    </table>
    <p><strong>Result:</strong> Outputs 10 (sum of 1+2+3+4)</p>
</div>

<h3>Example 2: While Loop with Condition</h3>
<div class="example-box">
    <h4>Code:</h4>
<pre><code class="language-plaintext">SET x TO 20
SET count TO 0
WHILE x &gt; 1 DO
    SET x TO x DIV 2
    SET count TO count + 1
END WHILE
SEND count TO DISPLAY</code></pre>

    <h4>Trace Table:</h4>
    <table class="notes-table">
        <tr><th>Iteration</th><th>x</th><th>x > 1?</th><th>count</th><th>Output</th></tr>
        <tr><td>Start</td><td>20</td><td>-</td><td>0</td><td>-</td></tr>
        <tr><td>1</td><td>10</td><td>TRUE</td><td>1</td><td>-</td></tr>
        <tr><td>2</td><td>5</td><td>TRUE</td><td>2</td><td>-</td></tr>
        <tr><td>3</td><td>2</td><td>TRUE</td><td>3</td><td>-</td></tr>
        <tr><td>4</td><td>1</td><td>TRUE</td><td>4</td><td>-</td></tr>
        <tr><td>End</td><td>1</td><td>FALSE</td><td>4</td><td>4</td></tr>
    </table>
    <p><strong>Result:</strong> Outputs 4</p>
</div>

<h3>Example 3: Array Processing</h3>
<div class="example-box">
    <h4>Code:</h4>
<pre><code class="language-plaintext">SET nums TO [5, 2, 8, 1]
SET max TO nums[0]
FOR i FROM 1 TO 3 DO
    IF nums[i] &gt; max THEN
        SET max TO nums[i]
    END IF
END FOR
SEND max TO DISPLAY</code></pre>

    <h4>Trace Table:</h4>
    <table class="notes-table">
        <tr><th>i</th><th>nums[i]</th><th>nums[i] > max?</th><th>max</th></tr>
        <tr><td>-</td><td>-</td><td>-</td><td>5</td></tr>
        <tr><td>1</td><td>2</td><td>FALSE</td><td>5</td></tr>
        <tr><td>2</td><td>8</td><td>TRUE</td><td>8</td></tr>
        <tr><td>3</td><td>1</td><td>FALSE</td><td>8</td></tr>
    </table>
    <p><strong>Result:</strong> Outputs 8 (the maximum value)</p>
</div>

<h3>Example 4: Nested Conditions</h3>
<div class="example-box">
    <h4>Code:</h4>
<pre><code class="language-plaintext">SET age TO 17
SET hasLicense TO TRUE
IF age &gt;= 18 THEN
    IF hasLicense = TRUE THEN
        SET result TO 'Can drive'
    ELSE
        SET result TO 'Get license'
    END IF
ELSE
    SET result TO 'Too young'
END IF
SEND result TO DISPLAY</code></pre>

    <h4>Trace Table:</h4>
    <table class="notes-table">
        <tr><th>Step</th><th>age</th><th>hasLicense</th><th>age >= 18?</th><th>result</th><th>Output</th></tr>
        <tr><td>1</td><td>17</td><td>TRUE</td><td>FALSE</td><td>"Too young"</td><td>"Too young"</td></tr>
    </table>
</div>

<div class="tip-box">
    <strong>Exam Tips for Trace Tables:</strong>
    <ul>
        <li>Include ALL variables mentioned in the code</li>
        <li>Add an output column if the code outputs anything</li>
        <li>Use "-" or leave blank for unchanged values</li>
        <li>Show the condition check for loops</li>
        <li>Number your steps/iterations clearly</li>
    </ul>
</div>

<div class="warning">
    <strong>⚠️ Common Mistakes:</strong>
    <ul>
        <li>Forgetting to initialize variables</li>
        <li>Not showing the loop termination condition</li>
        <li>Skipping steps or iterations</li>
        <li>Array index errors (remember arrays start at 0!)</li>
    </ul>
</div>
            `
        },
        'Flowchart Examples': {
            content: `
<h2>Flowchart Examples</h2>

<h3>Flowchart Symbol Reference</h3>
<table class="notes-table">
    <tr><th>Symbol</th><th>Name</th><th>Use</th></tr>
    <tr><td>⬭ Oval/Rounded Rectangle</td><td>Terminator</td><td>START and END</td></tr>
    <tr><td>▭ Rectangle</td><td>Process</td><td>Calculations, assignments</td></tr>
    <tr><td>▱ Parallelogram</td><td>Input/Output</td><td>INPUT, OUTPUT, PRINT</td></tr>
    <tr><td>◇ Diamond</td><td>Decision</td><td>IF/ELSE, conditions</td></tr>
    <tr><td>→ Arrow</td><td>Flow Line</td><td>Direction of flow</td></tr>
</table>

<h3>Example 1: Calculate Grade</h3>
<div class="example-box">
    <h4>Problem: Input a score and output the grade (A/B/C/F)</h4>
<pre><code>          ┌─────────┐
          │  START  │
          └────┬────┘
               ↓
       ┌───────────────┐
       │ INPUT score   │
       └───────┬───────┘
               ↓
         ◇ score >= 70? ◇
        ╱               ╲
      YES               NO
       ↓                 ↓
  ◇ score >= 80? ◇    ◇ score >= 50? ◇
  ╱           ╲       ╱           ╲
YES           NO    YES           NO
 ↓             ↓     ↓             ↓
┌────┐     ┌────┐ ┌────┐      ┌────┐
│A   │     │B   │ │C   │      │F   │
└─┬──┘     └─┬──┘ └─┬──┘      └─┬──┘
  └────┬─────┴──────┴───────────┘
       ↓
  ┌──────────────┐
  │ OUTPUT grade │
  └──────┬───────┘
         ↓
    ┌─────────┐
    │   END   │
    └─────────┘</code></pre>
</div>

<h3>Example 2: Find Maximum of Two Numbers</h3>
<div class="example-box">
<pre><code>       ┌─────────┐
       │  START  │
       └────┬────┘
            ↓
    ┌───────────────┐
    │ INPUT num1    │
    └───────┬───────┘
            ↓
    ┌───────────────┐
    │ INPUT num2    │
    └───────┬───────┘
            ↓
      ◇ num1 > num2? ◇
     ╱               ╲
   YES               NO
    ↓                 ↓
┌─────────────┐  ┌─────────────┐
│ max = num1  │  │ max = num2  │
└──────┬──────┘  └──────┬──────┘
       └────────┬───────┘
                ↓
        ┌────────────┐
        │ OUTPUT max │
        └─────┬──────┘
              ↓
         ┌─────────┐
         │   END   │
         └─────────┘</code></pre>
</div>

<h3>Example 3: While Loop - Count Down</h3>
<div class="example-box">
<pre><code>       ┌─────────┐
       │  START  │
       └────┬────┘
            ↓
    ┌───────────────┐
    │  count = 5    │
    └───────┬───────┘
            ↓
      ◇ count > 0? ◇ ←────────┐
     ╱            ╲           │
   YES            NO          │
    ↓              ↓          │
┌──────────┐  ┌─────────┐     │
│ OUTPUT   │  │   END   │     │
│  count   │  └─────────┘     │
└────┬─────┘                  │
     ↓                        │
┌──────────────────┐          │
│ count = count - 1│──────────┘
└──────────────────┘</code></pre>
</div>

<h3>Example 4: Password Validation Loop</h3>
<div class="example-box">
<pre><code>            ┌─────────┐
            │  START  │
            └────┬────┘
                 ↓
        ┌─────────────────┐
        │ attempts = 0    │
        └────────┬────────┘
                 ↓
    ┌──→ ◇ attempts < 3? ◇
    │   ╱               ╲
    │ YES               NO
    │  ↓                 ↓
    │ ┌──────────────┐  ┌─────────────┐
    │ │INPUT password│  │OUTPUT       │
    │ └──────┬───────┘  │"Locked out" │
    │        ↓          └──────┬──────┘
    │  ◇ password =           ↓
    │   "secret"? ◇      ┌─────────┐
    │  ╱        ╲        │   END   │
    │YES        NO       └─────────┘
    │ ↓          ↓
    │┌────────┐ ┌──────────────────┐
    ││OUTPUT  │ │attempts = attempts│
    ││"Access"│ │    + 1           │
    │└───┬────┘ └────────┬─────────┘
    │    ↓               │
    │┌─────────┐         │
    ││  END    │         │
    │└─────────┘         │
    └────────────────────┘</code></pre>
</div>

<h3>Example 5: Linear Search</h3>
<div class="example-box">
<pre><code>             ┌─────────┐
             │  START  │
             └────┬────┘
                  ↓
          ┌──────────────┐
          │INPUT target  │
          └──────┬───────┘
                 ↓
          ┌──────────────┐
          │found = FALSE │
          │i = 0         │
          └──────┬───────┘
                 ↓
    ┌──→ ◇ i < length AND   ◇
    │      found = FALSE?
    │   ╱                 ╲
    │ YES                 NO
    │  ↓                   ↓
    │◇ list[i] = target? ◇ ◇ found = TRUE? ◇
    │ ╱          ╲         ╱           ╲
    │YES         NO      YES           NO
    │ ↓           ↓       ↓             ↓
    │┌──────────┐┌────┐ ┌─────────┐ ┌──────────┐
    ││found =   ││i=  │ │OUTPUT   │ │OUTPUT    │
    ││TRUE      ││i+1 │ │"Found   │ │"Not      │
    │└────┬─────┘└─┬──┘ │at ",i   │ │found"    │
    │     └────────┤    └────┬────┘ └────┬─────┘
    └──────────────┘         └─────┬─────┘
                                   ↓
                              ┌─────────┐
                              │   END   │
                              └─────────┘</code></pre>
</div>

<div class="tip-box">
    <strong>Flowchart Drawing Tips:</strong>
    <ul>
        <li>Always start with START and end with END</li>
        <li>Flow should generally go top to bottom, left to right</li>
        <li>Decision diamonds must have exactly TWO exits (YES/NO or TRUE/FALSE)</li>
        <li>All arrows should point to a symbol, not empty space</li>
        <li>Avoid crossing flow lines where possible</li>
        <li>Keep processes simple - one action per box</li>
    </ul>
</div>
            `
        },
        'Pseudocode Examples': {
            content: `
<h2>Extended Pseudocode Examples</h2>

<h3>Standard Pseudocode Structures</h3>
<table class="notes-table">
    <tr><th>Structure</th><th>Syntax</th></tr>
    <tr><td><strong>Assignment</strong></td><td>SET variable TO value</td></tr>
    <tr><td><strong>Input</strong></td><td>RECEIVE variable FROM (TYPE) KEYBOARD</td></tr>
    <tr><td><strong>Output</strong></td><td>SEND expression TO DISPLAY</td></tr>
    <tr><td><strong>IF-THEN-ELSE</strong></td><td>IF condition THEN ... ELSE ... END IF</td></tr>
    <tr><td><strong>FOR loop</strong></td><td>FOR i FROM start TO end DO ... END FOR</td></tr>
    <tr><td><strong>WHILE loop</strong></td><td>WHILE condition DO ... END WHILE</td></tr>
    <tr><td><strong>REPEAT loop</strong></td><td>REPEAT ... UNTIL condition</td></tr>
    <tr><td><strong>Function</strong></td><td>FUNCTION name (params) BEGIN FUNCTION ... RETURN value END FUNCTION</td></tr>
    <tr><td><strong>Procedure</strong></td><td>PROCEDURE name (params) BEGIN PROCEDURE ... END PROCEDURE</td></tr>
</table>

<h3>Example 1: Calculate Factorial</h3>
<div class="example-box">
<pre><code class="language-plaintext"># Calculate the factorial of n (n!)
# e.g. 5! = 5 × 4 × 3 × 2 × 1 = 120
FUNCTION factorial (n)
BEGIN FUNCTION
    SET result TO 1
    FOR i FROM 2 TO n DO
        SET result TO result * i
    END FOR
    RETURN result
END FUNCTION

# Using it
SEND 'Enter a number: ' TO DISPLAY
RECEIVE num FROM (INTEGER) KEYBOARD
SEND num &amp; '! = ' &amp; factorial (num) TO DISPLAY</code></pre>
</div>

<h3>Example 2: Validate Email (Basic)</h3>
<div class="example-box">
<pre><code class="language-plaintext"># Check that an email has an @, and a dot somewhere after it
FUNCTION isValidEmail (email)
BEGIN FUNCTION
    SET atPosition TO -1
    SET hasDot TO FALSE

    FOR i FROM 0 TO LENGTH(email) - 1 DO
        IF email[i] = '@' THEN
            SET atPosition TO i
        END IF
        IF email[i] = '.' AND atPosition &gt; 0 THEN
            SET hasDot TO TRUE
        END IF
    END FOR

    IF atPosition &gt; 0 AND hasDot = TRUE THEN
        RETURN TRUE
    ELSE
        RETURN FALSE
    END IF
END FUNCTION

# Using it
REPEAT
    SEND 'Enter email: ' TO DISPLAY
    RECEIVE userEmail FROM (STRING) KEYBOARD
    SET valid TO isValidEmail (userEmail)
    IF valid = FALSE THEN
        SEND 'Invalid email format. Try again.' TO DISPLAY
    END IF
UNTIL valid = TRUE
SEND 'Email accepted!' TO DISPLAY</code></pre>
</div>

<h3>Example 3: Menu-Driven Program</h3>
<div class="example-box">
<pre><code class="language-plaintext"># A calculator with a menu
PROCEDURE displayMenu ()
BEGIN PROCEDURE
    SEND '===== CALCULATOR =====' TO DISPLAY
    SEND '1. Add' TO DISPLAY
    SEND '2. Subtract' TO DISPLAY
    SEND '3. Multiply' TO DISPLAY
    SEND '4. Divide' TO DISPLAY
    SEND '5. Exit' TO DISPLAY
END PROCEDURE

# Main program
REPEAT
    displayMenu ()
    SEND 'Enter choice (1-5): ' TO DISPLAY
    RECEIVE choice FROM (INTEGER) KEYBOARD

    IF choice &gt;= 1 AND choice &lt;= 4 THEN
        SEND 'Enter first number: ' TO DISPLAY
        RECEIVE num1 FROM (REAL) KEYBOARD
        SEND 'Enter second number: ' TO DISPLAY
        RECEIVE num2 FROM (REAL) KEYBOARD
    END IF

    IF choice = 1 THEN
        SEND 'Result: ' &amp; (num1 + num2) TO DISPLAY
    END IF
    IF choice = 2 THEN
        SEND 'Result: ' &amp; (num1 - num2) TO DISPLAY
    END IF
    IF choice = 3 THEN
        SEND 'Result: ' &amp; (num1 * num2) TO DISPLAY
    END IF
    IF choice = 4 THEN
        IF num2 = 0 THEN
            SEND 'Error: cannot divide by zero' TO DISPLAY
        ELSE
            SEND 'Result: ' &amp; (num1 / num2) TO DISPLAY
        END IF
    END IF
    IF choice &lt; 1 OR choice &gt; 5 THEN
        SEND 'Invalid choice!' TO DISPLAY
    END IF
UNTIL choice = 5
SEND 'Goodbye!' TO DISPLAY</code></pre>
</div>

<h3>Example 4: Bubble Sort with Optimization</h3>
<div class="example-box">
<pre><code class="language-plaintext"># Bubble sort that stops early once the array is sorted
PROCEDURE bubbleSort (arr)
BEGIN PROCEDURE
    SET last TO LENGTH(arr) - 1

    REPEAT
        SET swapped TO FALSE

        FOR j FROM 0 TO last - 1 DO
            IF arr[j] &gt; arr[j + 1] THEN
                # Swap the two items
                SET temp TO arr[j]
                SET arr[j] TO arr[j + 1]
                SET arr[j + 1] TO temp
                SET swapped TO TRUE
            END IF
        END FOR

        SET last TO last - 1
    UNTIL swapped = FALSE        # no swaps: the array is sorted
END PROCEDURE

# Using it
SET numbers TO [64, 34, 25, 12, 22, 11, 90]
bubbleSort (numbers)
FOR EACH number FROM numbers DO
    SEND number TO DISPLAY
END FOREACH</code></pre>
</div>

<h3>Example 5: Binary Search</h3>
<div class="example-box">
<pre><code class="language-plaintext"># Binary search: the array MUST be sorted
FUNCTION binarySearch (arr, target)
BEGIN FUNCTION
    SET low TO 0
    SET high TO LENGTH(arr) - 1

    WHILE low &lt;= high DO
        SET mid TO (low + high) DIV 2

        IF arr[mid] = target THEN
            RETURN mid                 # found at index mid
        ELSE
            IF arr[mid] &lt; target THEN
                SET low TO mid + 1     # search the right half
            ELSE
                SET high TO mid - 1    # search the left half
            END IF
        END IF
    END WHILE

    RETURN -1                          # not found
END FUNCTION

# Using it
SET sortedList TO [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
SEND 'Enter number to find: ' TO DISPLAY
RECEIVE searchFor FROM (INTEGER) KEYBOARD

SET position TO binarySearch (sortedList, searchFor)
IF position = -1 THEN
    SEND searchFor &amp; ' was not found' TO DISPLAY
ELSE
    SEND searchFor &amp; ' found at index ' &amp; position TO DISPLAY
END IF</code></pre>
</div>

<h3>Example 6: Count Word Occurrences</h3>
<div class="example-box">
<pre><code class="language-plaintext"># Count how many times a word appears in a sentence
FUNCTION countWord (sentence, word)
BEGIN FUNCTION
    SET count TO 0

    FOR i FROM 0 TO LENGTH(sentence) - LENGTH(word) DO
        SET match TO TRUE

        # Compare the word with the letters starting at position i
        FOR j FROM 0 TO LENGTH(word) - 1 DO
            IF sentence[i + j] &lt;&gt; word[j] THEN
                SET match TO FALSE
            END IF
        END FOR

        IF match = TRUE THEN
            SET count TO count + 1
        END IF
    END FOR

    RETURN count
END FUNCTION

# Using it (capital and small letters count as different)
SET text TO 'the cat sat on the mat. the cat was happy.'
SEND 'Times found: ' &amp; countWord (text, 'the') TO DISPLAY      # 3</code></pre>
</div>

<div class="tip-box">
    <strong>Pseudocode Best Practices:</strong>
    <ul>
        <li>Use meaningful variable names (totalScore not ts)</li>
        <li>Indent code inside loops and IF statements</li>
        <li>Add comments to explain complex logic</li>
        <li>Use UPPERCASE for keywords</li>
        <li>Use SET … TO to store a value (= is only for comparing)</li>
        <li>Always close structures (END IF, END WHILE, END FOR)</li>
        <li>Keep lines reasonably short</li>
    </ul>
</div>
            `
        },
        'Decomposition': {
            content: `
<h2>Decomposition</h2>
<div class="definition-box">
    <strong>Decomposition:</strong> Breaking down a complex problem into smaller, more manageable sub-problems.
</div>

<h3>Why Use Decomposition?</h3>
<ul>
    <li>Makes complex problems easier to understand</li>
    <li>Allows team members to work on different parts</li>
    <li>Makes testing easier (test each part separately)</li>
    <li>Allows code reuse</li>
</ul>

<h3>Example: Building a Game</h3>
<div class="example-box">
    <p><strong>Main Problem:</strong> Create a quiz game</p>
    <p><strong>Sub-problems:</strong></p>
    <ul>
        <li>Display questions</li>
        <li>Get user input</li>
        <li>Check answers</li>
        <li>Calculate score</li>
        <li>Show results</li>
    </ul>
</div>

<div class="tip-box">
    <strong>Key Point:</strong> Each sub-problem should be small enough to solve easily, but still complete a meaningful task.
</div>
            `
        },
        'Abstraction': {
            content: `
<h2>Abstraction</h2>
<div class="definition-box">
    <strong>Abstraction:</strong> Removing unnecessary details to focus on what's important for solving the problem.
</div>

<h3>Types of Abstraction</h3>
<ul>
    <li><strong>Data Abstraction:</strong> Hiding how data is stored (e.g., using a list without knowing memory addresses)</li>
    <li><strong>Procedural Abstraction:</strong> Using functions without knowing their internal code</li>
</ul>

<h3>Real-World Example</h3>
<div class="example-box">
    <p><strong>London Tube Map:</strong></p>
    <ul>
        <li>Shows: stations, lines, connections</li>
        <li>Hides: actual distances, geographical locations, tunnel depths</li>
    </ul>
    <p>The unnecessary details are abstracted away!</p>
</div>

<h3>Programming Example</h3>
<pre><code class="language-python"># We use print() without knowing HOW it works
print("Hello")  # Abstraction!</code></pre>

<div class="tip-box">
    <strong>Exam Tip:</strong> Abstraction = hiding complexity. Decomposition = breaking into parts. They work together!
</div>
            `
        }
    },

    'programming': {
        'Data Types': {
            content: `
<h2>Data Types</h2>
<div class="definition-box">
    <strong>Data Type:</strong> Defines what kind of data can be stored in a variable and what operations can be performed on it. Choosing the correct data type is essential for efficient programs.
</div>

<h3>Why Do Data Types Matter?</h3>
<ul>
    <li><strong>Memory efficiency:</strong> Different types use different amounts of storage</li>
    <li><strong>Correct operations:</strong> You can't do maths on text!</li>
    <li><strong>Error prevention:</strong> Catches mistakes before they cause problems</li>
    <li><strong>Program clarity:</strong> Makes code easier to understand</li>
</ul>

<h3>The Five Main Data Types</h3>
<table class="notes-table">
    <tr><th>Data Type</th><th>Description</th><th>Examples</th><th>Memory</th></tr>
    <tr><td><strong>Integer</strong></td><td>Whole numbers (positive, negative, or zero)</td><td>-5, 0, 42, 1000</td><td>2-4 bytes</td></tr>
    <tr><td><strong>Real/Float</strong></td><td>Numbers with decimal points</td><td>3.14, -0.5, 99.99</td><td>4-8 bytes</td></tr>
    <tr><td><strong>Boolean</strong></td><td>Only two values: True or False</td><td>True, False</td><td>1 bit</td></tr>
    <tr><td><strong>Character</strong></td><td>A single letter, digit, or symbol</td><td>'A', '7', '@', ' '</td><td>1-2 bytes</td></tr>
    <tr><td><strong>String</strong></td><td>A sequence of characters (text)</td><td>"Hello", "123", ""</td><td>Varies</td></tr>
</table>

<h3>Detailed Explanations</h3>

<h4>Integer</h4>
<p>Whole numbers with no decimal point. Used for counting, indexing, and calculations where fractions aren't needed.</p>
<pre><code class="language-python">age = 16
quantity = 100
temperature = -5
score = 0</code></pre>

<h4>Real/Float</h4>
<p>Numbers that can have decimal places. Used for measurements, money, scientific calculations.</p>
<pre><code class="language-python">price = 19.99
pi = 3.14159
percentage = 85.5
weight = 72.3</code></pre>

<h4>Boolean</h4>
<p>Can only be True or False. Used for yes/no decisions, flags, and conditions.</p>
<pre><code class="language-python">isLoggedIn = True
gameOver = False
hasWon = True
isValid = False</code></pre>

<h4>Character</h4>
<p>A single character - letter, digit, symbol, or space. Usually enclosed in single quotes.</p>
<pre><code class="language-python">grade = 'A'
initial = 'J'
symbol = '@'
digit = '7'    # Note: '7' is a character, 7 is an integer!</code></pre>

<h4>String</h4>
<p>A sequence of zero or more characters. Used for text, names, messages. Enclosed in quotes.</p>
<pre><code class="language-python">name = "Alice Smith"
message = "Hello, World!"
empty = ""
number_as_text = "42"    # This is text, not a number!</code></pre>

<div class="tip-box">
    <strong>Common Mistakes:</strong>
    <ul>
        <li><code>"7"</code> is a STRING, but <code>7</code> is an INTEGER - they're different!</li>
        <li>You cannot add <code>"5" + 3</code> directly (string + integer)</li>
        <li>Boolean True/False is not the same as the strings "True"/"False"</li>
    </ul>
</div>
            `
        },
        'Variables & Constants': {
            content: `
<h2>Variables and Constants</h2>

<div class="definition-box">
    <strong>Variable:</strong> A named storage location in memory whose value CAN change during program execution. Think of it as a labeled box that can hold different things at different times.
</div>

<div class="definition-box">
    <strong>Constant:</strong> A named storage location whose value is set once and CANNOT be changed. Like a sealed container - once you put something in, it stays there.
</div>

<h3>Variables in Action</h3>
<pre><code class="language-python"># Variables can change
score = 0           # Start at 0
score = score + 10  # Now it's 10
score = score + 5   # Now it's 15
print(score)        # Outputs: 15

# The same variable holds different values at different times
playerName = "Alice"
playerName = "Bob"  # Changed to Bob
print(playerName)   # Outputs: Bob</code></pre>

<h3>Constants in Action</h3>
<pre><code class="language-python"># Constants should NOT change (by convention, use UPPERCASE)
PI = 3.14159
VAT_RATE = 0.20
MAX_LIVES = 3
SCHOOL_NAME = "Riverside Academy"

# Use them in calculations
circumference = 2 * PI * radius
priceWithVAT = price * (1 + VAT_RATE)</code></pre>

<h3>Naming Rules</h3>
<table class="notes-table">
    <tr><th>Rule</th><th>Valid ✓</th><th>Invalid ✗</th></tr>
    <tr><td>Must start with a letter or underscore</td><td>score, _count</td><td>1stPlace, 99bottles</td></tr>
    <tr><td>Can contain letters, numbers, underscores</td><td>player1, total_score</td><td>player-1, total score</td></tr>
    <tr><td>No spaces allowed</td><td>firstName</td><td>first name</td></tr>
    <tr><td>No special characters</td><td>email_address</td><td>email@address</td></tr>
    <tr><td>Case-sensitive</td><td>Score ≠ score</td><td>-</td></tr>
</table>

<h3>Good Naming Practice</h3>
<div class="example-box">
    <h4>Bad Names vs Good Names</h4>
    <pre><code class="language-python"># BAD - unclear what they mean
x = 16
y = 75.5
z = True

# GOOD - descriptive and meaningful
age = 16
averageScore = 75.5
isGameOver = True</code></pre>
</div>

<h3>Why Use Constants?</h3>
<ul>
    <li><strong>Prevents accidental changes:</strong> Can't accidentally modify PI to 4</li>
    <li><strong>Self-documenting:</strong> MAX_PLAYERS is clearer than just 4</li>
    <li><strong>Easy updates:</strong> Change the constant once, updates everywhere</li>
    <li><strong>No "magic numbers":</strong> Avoid unexplained values in code</li>
</ul>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Use meaningful names - the examiner should understand what data is stored</li>
        <li>Constants are typically written in UPPERCASE_WITH_UNDERSCORES</li>
        <li>Variables typically use camelCase or snake_case</li>
        <li>In exam pseudocode, use SET … TO to store a value. The = sign is only for comparing</li>
    </ul>
</div>
            `
        },
        'Operators': {
            content: `
<h2>Operators</h2>

<h3>Arithmetic Operators</h3>
<table class="notes-table">
    <tr><th>Operator</th><th>Name</th><th>Example</th><th>Result</th></tr>
    <tr><td>+</td><td>Addition</td><td>5 + 3</td><td>8</td></tr>
    <tr><td>-</td><td>Subtraction</td><td>5 - 3</td><td>2</td></tr>
    <tr><td>*</td><td>Multiplication</td><td>5 * 3</td><td>15</td></tr>
    <tr><td>/</td><td>Division</td><td>5 / 2</td><td>2.5</td></tr>
    <tr><td>DIV or //</td><td>Integer Division</td><td>5 DIV 2</td><td>2</td></tr>
    <tr><td>MOD or %</td><td>Modulus (remainder)</td><td>5 MOD 2</td><td>1</td></tr>
    <tr><td>^</td><td>Exponent</td><td>2 ^ 3</td><td>8</td></tr>
</table>

<h3>Comparison Operators</h3>
<table class="notes-table">
    <tr><th>Operator</th><th>Meaning</th></tr>
    <tr><td>=  or ==</td><td>Equal to</td></tr>
    <tr><td>≠ or !=</td><td>Not equal to</td></tr>
    <tr><td>&lt;</td><td>Less than</td></tr>
    <tr><td>&gt;</td><td>Greater than</td></tr>
    <tr><td>&lt;=</td><td>Less than or equal</td></tr>
    <tr><td>&gt;=</td><td>Greater than or equal</td></tr>
</table>

<h3>Logical Operators</h3>
<table class="notes-table">
    <tr><th>Operator</th><th>Meaning</th><th>Example</th></tr>
    <tr><td>AND</td><td>Both must be true</td><td>x > 0 AND x < 10</td></tr>
    <tr><td>OR</td><td>At least one true</td><td>x < 0 OR x > 100</td></tr>
    <tr><td>NOT</td><td>Reverses value</td><td>NOT found</td></tr>
</table>

<div class="tip-box">
    <strong>MOD is useful for:</strong> checking if even (n MOD 2 = 0), extracting digits, cycling through values.
</div>
            `
        },
        'Selection (IF/ELSE)': {
            content: `
<h2>Selection Statements</h2>
<div class="definition-box">
    <strong>Selection:</strong> Making decisions in code - executing different code based on conditions.
</div>

<h3>IF Statement</h3>
<pre><code class="language-plaintext">IF condition THEN
    // code runs if TRUE
ENDIF</code></pre>

<h3>IF-ELSE Statement</h3>
<pre><code class="language-plaintext">IF condition THEN
    // code if TRUE
ELSE
    // code if FALSE
ENDIF</code></pre>

<h3>IF-ELSE IF-ELSE (Nested)</h3>
<pre><code class="language-plaintext">IF score >= 90 THEN
    grade ← "A"
ELSE IF score >= 80 THEN
    grade ← "B"
ELSE IF score >= 70 THEN
    grade ← "C"
ELSE
    grade ← "F"
ENDIF</code></pre>

<h3>CASE/SWITCH Statement</h3>
<pre><code class="language-plaintext">CASE choice OF
    1: OUTPUT "Option 1"
    2: OUTPUT "Option 2"
    3: OUTPUT "Option 3"
    DEFAULT: OUTPUT "Invalid"
ENDCASE</code></pre>

<div class="tip-box">
    <strong>Exam Tip:</strong> Always include ENDIF/ENDCASE. Indent code inside selection statements.
</div>
            `
        },
        'Iteration (Loops)': {
            content: `
<h2>Iteration (Loops)</h2>
<div class="definition-box">
    <strong>Iteration:</strong> Repeating a block of code multiple times. Also called "looping". Essential for processing lists, repeating actions, and automating repetitive tasks.
</div>

<h3>Three Types of Loops</h3>

<h2>1. FOR Loop (Count-Controlled)</h2>
<p>Use when you <strong>know exactly how many times</strong> to repeat.</p>

<pre><code class="language-plaintext">FOR counter FROM startValue TO endValue DO
    # Code to repeat
END FOR</code></pre>

<div class="example-box">
    <h4>Example: Print numbers 1 to 5</h4>
    <pre><code class="language-plaintext">FOR i FROM 1 TO 5 DO
    SEND i TO DISPLAY
END FOR</code></pre>
<pre><code class="language-python"># Python
for i in range(1, 6):    # range stops before the end value
    print(i)

# Output: 1, 2, 3, 4, 5</code></pre>
</div>

<div class="example-box">
    <h4>Example: Countdown from 10</h4>
    <pre><code class="language-plaintext">FOR i FROM 10 TO 1 STEP -1 DO
    SEND i TO DISPLAY
END FOR
SEND 'Blast off!' TO DISPLAY</code></pre>
</div>

<h2>2. WHILE Loop (Pre-Condition)</h2>
<p>Use when you <strong>don't know how many times</strong> to repeat. Checks condition <strong>BEFORE</strong> each iteration. May execute <strong>zero times</strong> if condition is false initially.</p>

<pre><code class="language-plaintext">WHILE condition DO
    # Code to repeat
END WHILE</code></pre>

<div class="example-box">
    <h4>Example: Password entry</h4>
    <pre><code class="language-plaintext">SET password TO ''
WHILE password &lt;&gt; 'secret123' DO
    SEND 'Enter password: ' TO DISPLAY
    RECEIVE password FROM (STRING) KEYBOARD
END WHILE
SEND 'Access granted!' TO DISPLAY</code></pre>
<pre><code class="language-python"># Python
password = ""
while password != "secret123":
    password = input("Enter password: ")
print("Access granted!")</code></pre>
</div>

<h2>3. REPEAT-UNTIL Loop (Post-Condition)</h2>
<p>Checks condition <strong>AFTER</strong> each iteration. Always executes <strong>at least once</strong>.</p>

<pre><code class="language-plaintext">REPEAT
    # Code to repeat
UNTIL condition</code></pre>

<div class="example-box">
    <h4>Example: Menu selection</h4>
    <pre><code class="language-plaintext">REPEAT
    SEND '1. Play Game' TO DISPLAY
    SEND '2. View Scores' TO DISPLAY
    SEND '3. Exit' TO DISPLAY
    SEND 'Enter choice: ' TO DISPLAY
    RECEIVE choice FROM (INTEGER) KEYBOARD
UNTIL choice &gt;= 1 AND choice &lt;= 3</code></pre>
    <p>This guarantees the menu is shown at least once!</p>
</div>

<h3>Comparison Table</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>FOR</th><th>WHILE</th><th>REPEAT-UNTIL</th></tr>
    <tr><td><strong>When to use</strong></td><td>Known iterations</td><td>Unknown iterations</td><td>Unknown, but at least 1</td></tr>
    <tr><td><strong>Condition check</strong></td><td>Automatic counter</td><td>Before (pre-test)</td><td>After (post-test)</td></tr>
    <tr><td><strong>Minimum runs</strong></td><td>0 (if start > end)</td><td>0</td><td>1 (always)</td></tr>
    <tr><td><strong>Example use</strong></td><td>Process all items in array</td><td>Wait for valid input</td><td>Show menu at least once</td></tr>
</table>

<h3>Common Loop Patterns</h3>

<h4>Running Total</h4>
<pre><code class="language-plaintext">SET total TO 0
FOR i FROM 1 TO 5 DO
    RECEIVE number FROM (INTEGER) KEYBOARD
    SET total TO total + number
END FOR
SEND 'Sum is: ' &amp; total TO DISPLAY</code></pre>

<h4>Counting Occurrences</h4>
<pre><code class="language-plaintext">SET count TO 0
FOR i FROM 0 TO LENGTH(list) - 1 DO
    IF list[i] = searchValue THEN
        SET count TO count + 1
    END IF
END FOR
SEND 'Found ' &amp; count &amp; ' occurrences' TO DISPLAY</code></pre>

<div class="tip-box">
    <strong>Avoiding Infinite Loops:</strong>
    <ul>
        <li>WHILE and REPEAT loops need a way to eventually become false/true</li>
        <li>Always ensure the condition can change inside the loop</li>
        <li>Test with small values first</li>
    </ul>
</div>

<p class="warning">⚠️ <strong>Infinite Loop Example (BAD!):</strong><br>
<code>SET x TO 1</code><br>
<code>WHILE x > 0 DO</code> — x is always > 0, never changes!<br>
This will run forever and crash your program!</p>
            `
        },
        'Arrays': {
            content: `
<h2>Arrays</h2>
<div class="definition-box">
    <strong>Array:</strong> A data structure that stores multiple values of the SAME type under ONE name, where each value is accessed by its index (position number). Think of it as a row of numbered boxes.
</div>

<h3>Why Use Arrays?</h3>
<p>Without arrays, storing 100 student scores would need 100 separate variables! Arrays let you store and process large amounts of related data efficiently.</p>

<h3>Key Concepts</h3>
<table class="notes-table">
    <tr><th>Term</th><th>Meaning</th><th>Example</th></tr>
    <tr><td><strong>Index</strong></td><td>Position number (usually starts at 0)</td><td>scores[0] is the first element</td></tr>
    <tr><td><strong>Element</strong></td><td>Individual value stored in the array</td><td>The value 85 at position 2</td></tr>
    <tr><td><strong>Length/Size</strong></td><td>Number of elements in the array</td><td>An array with 5 elements</td></tr>
</table>

<h3>Visual Representation</h3>
<div class="example-box">
    <h4>Array: names = ["Alice", "Bob", "Charlie", "Diana"]</h4>
<pre><code>Index:     0        1        2          3
        ┌────────┬────────┬──────────┬────────┐
        │ Alice  │  Bob   │ Charlie  │ Diana  │
        └────────┴────────┴──────────┴────────┘
        
names[0] = "Alice"     (first element)
names[1] = "Bob"       (second element)
names[2] = "Charlie"   (third element)
names[3] = "Diana"     (fourth element, LAST)
names[4] = ERROR!      (index out of bounds)</code></pre>
</div>

<h3>Declaring and Using Arrays</h3>
<pre><code class="language-python"># Creating arrays
scores = [85, 92, 78, 95, 88]      # Array of 5 integers
names = ["Alice", "Bob", "Charlie"] # Array of 3 strings
empty = []                          # Empty array

# Accessing elements (0-indexed!)
firstScore = scores[0]    # 85
lastScore = scores[4]     # 88

# Changing elements
scores[2] = 80            # Change 78 to 80

# Getting array length
size = len(scores)        # 5</code></pre>

<h3>Looping Through Arrays</h3>
<pre><code class="language-plaintext"># Method 1: using the index
FOR i FROM 0 TO LENGTH(scores) - 1 DO
    SEND scores[i] TO DISPLAY
END FOR

# Method 2: going through each item
FOR EACH score FROM scores DO
    SEND score TO DISPLAY
END FOREACH</code></pre>

<h3>Common Array Operations</h3>

<h4>Find the total/sum</h4>
<pre><code class="language-plaintext">SET total TO 0
FOR i FROM 0 TO LENGTH(scores) - 1 DO
    SET total TO total + scores[i]
END FOR
SEND 'Total: ' &amp; total TO DISPLAY</code></pre>

<h4>Find the average</h4>
<pre><code class="language-plaintext">SET total TO 0
FOR i FROM 0 TO LENGTH(scores) - 1 DO
    SET total TO total + scores[i]
END FOR
SET average TO total / LENGTH(scores)
SEND 'Average: ' &amp; average TO DISPLAY</code></pre>

<h4>Find the maximum</h4>
<pre><code class="language-plaintext">SET max TO scores[0]              # assume the first is the largest
FOR i FROM 1 TO LENGTH(scores) - 1 DO
    IF scores[i] &gt; max THEN
        SET max TO scores[i]
    END IF
END FOR
SEND 'Maximum: ' &amp; max TO DISPLAY</code></pre>

<h3>2D Arrays (Tables/Grids)</h3>
<p>Arrays can have multiple dimensions - like a table with rows and columns.</p>

<div class="example-box">
    <h4>2D Array: A 3x3 grid</h4>
<pre><code>grid = [[1, 2, 3],
        [4, 5, 6],
        [7, 8, 9]]

        Col 0  Col 1  Col 2
Row 0  [  1  ,   2  ,   3  ]
Row 1  [  4  ,   5  ,   6  ]
Row 2  [  7  ,   8  ,   9  ]

grid[0][0] = 1   (row 0, column 0)
grid[1][2] = 6   (row 1, column 2)
grid[2][1] = 8   (row 2, column 1)</code></pre>
</div>

<p class="warning">⚠️ <strong>Common Error - Index Out of Bounds:</strong><br>
If an array has 5 elements (indices 0-4), accessing index 5 causes an error!<br>
Always use <code>LENGTH(array) - 1</code> as the maximum valid index.</p>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Arrays are 0-indexed: first element is at index 0</li>
        <li>Last valid index = LENGTH - 1</li>
        <li>All elements should be the same data type</li>
        <li>Use loops to process arrays - don't write repetitive code</li>
    </ul>
</div>
            `
        },
        'Functions & Procedures': {
            content: `
<h2>Functions and Procedures (Subroutines)</h2>

<div class="definition-box">
    <strong>Subroutine:</strong> A named block of reusable code that performs a specific task. There are two types: procedures and functions.
</div>

<div class="definition-box">
    <strong>Procedure:</strong> A subroutine that performs actions but does NOT return a value. It just DOES something.
</div>

<div class="definition-box">
    <strong>Function:</strong> A subroutine that performs a task AND returns a value. It CALCULATES and gives back a result.
</div>

<h3>The Key Difference</h3>
<table class="notes-table">
    <tr><th>Procedure</th><th>Function</th></tr>
    <tr><td>Does NOT return a value</td><td>ALWAYS returns a value</td></tr>
    <tr><td>Performs an action</td><td>Calculates a result</td></tr>
    <tr><td>Called as a statement</td><td>Called in an expression</td></tr>
    <tr><td>Example: displayMenu()</td><td>Example: calculateArea(5, 3)</td></tr>
</table>

<h3>Procedure Example</h3>
<pre><code class="language-plaintext">PROCEDURE displayWelcome (name)
BEGIN PROCEDURE
    SEND '================================' TO DISPLAY
    SEND '  Welcome, ' &amp; name &amp; '!' TO DISPLAY
    SEND '================================' TO DISPLAY
END PROCEDURE

# Calling the procedure
displayWelcome ('Alice')

# Output:
# ================================
#   Welcome, Alice!
# ================================</code></pre>

<h3>Function Example</h3>
<pre><code class="language-plaintext">FUNCTION calculateArea (length, width)
BEGIN FUNCTION
    SET area TO length * width
    RETURN area
END FUNCTION

# Calling the function and using the value it returns
SET roomArea TO calculateArea (5, 3)
SEND 'The area is: ' &amp; roomArea TO DISPLAY        # The area is: 15

# You can also use it inside a calculation
SET totalArea TO calculateArea (4, 6) + calculateArea (3, 3)
SEND totalArea TO DISPLAY                         # 33</code></pre>

<h3>Parameters vs Arguments</h3>
<div class="example-box">
    <pre><code class="language-plaintext">FUNCTION add (num1, num2)       # num1 and num2 are PARAMETERS
BEGIN FUNCTION                  # (placeholders in the definition)
    RETURN num1 + num2
END FUNCTION

SET result TO add (5, 3)        # 5 and 3 are ARGUMENTS
                                # (the actual values passed in)</code></pre>
</div>

<h3>More Function Examples</h3>

<h4>Check if number is even</h4>
<pre><code class="language-plaintext">FUNCTION isEven (number)
BEGIN FUNCTION
    IF number MOD 2 = 0 THEN
        RETURN TRUE
    ELSE
        RETURN FALSE
    END IF
END FUNCTION

# Using it
IF isEven (7) = TRUE THEN
    SEND 'Even' TO DISPLAY
ELSE
    SEND 'Odd' TO DISPLAY
END IF</code></pre>

<h4>Calculate grade from score</h4>
<pre><code class="language-plaintext">FUNCTION getGrade (score)
BEGIN FUNCTION
    # RETURN ends the function, so each check only
    # happens if the ones above it were false
    IF score &gt;= 90 THEN
        RETURN 'A*'
    END IF
    IF score &gt;= 80 THEN
        RETURN 'A'
    END IF
    IF score &gt;= 70 THEN
        RETURN 'B'
    END IF
    IF score &gt;= 60 THEN
        RETURN 'C'
    END IF
    RETURN 'F'
END FUNCTION

# Using it
SET myGrade TO getGrade (85)
SEND 'Your grade: ' &amp; myGrade TO DISPLAY       # Your grade: A</code></pre>

<h3>Benefits of Using Subroutines</h3>
<ul>
    <li><strong>Reusability:</strong> Write once, use many times</li>
    <li><strong>Readability:</strong> Main program is cleaner and easier to understand</li>
    <li><strong>Testing:</strong> Test each subroutine independently</li>
    <li><strong>Maintenance:</strong> Fix a bug once, fixed everywhere it's used</li>
    <li><strong>Modularity:</strong> Break complex problems into smaller parts</li>
    <li><strong>Teamwork:</strong> Different people can work on different subroutines</li>
</ul>

<div class="tip-box">
    <strong>Remember:</strong>
    <ul>
        <li>Functions RETURN values - use RETURN keyword</li>
        <li>Procedures just DO things - no RETURN (or return nothing)</li>
        <li>Give subroutines descriptive names: calculateTotal, displayMenu, isValid</li>
        <li>Keep subroutines focused on ONE task</li>
    </ul>
</div>
            `
        },
        'Validation Techniques': {
            content: `
<h2>Validation Techniques</h2>
<div class="definition-box">
    <strong>Validation:</strong> Automatic checking by a computer program that data entered is reasonable, sensible, and within acceptable boundaries BEFORE it is processed. Validation checks if data is <em>acceptable</em>, NOT if it is <em>correct</em>.
</div>

<h3>Validation vs Verification - KEY DIFFERENCE!</h3>
<table class="notes-table">
    <tr><th>Validation</th><th>Verification</th></tr>
    <tr><td>Automatic computer check</td><td>Human check</td></tr>
    <tr><td>Checks if data is REASONABLE</td><td>Checks if data is ACCURATE/CORRECT</td></tr>
    <tr><td>Example: Age is a number between 0-120</td><td>Example: User checks their typed email is correct</td></tr>
    <tr><td>Can be wrong but valid (age=25 when really 26)</td><td>Confirms data matches the truth</td></tr>
</table>

<h3>Complete Validation Examples</h3>

<h4>1. Range Check with Retry Loop</h4>
<div class="example-box">
<pre><code class="language-plaintext"># Keep asking until the age is between 0 and 120
FUNCTION getValidAge ()
BEGIN FUNCTION
    REPEAT
        SEND 'Enter your age (0-120): ' TO DISPLAY
        RECEIVE age FROM (INTEGER) KEYBOARD

        IF age &lt; 0 THEN
            SEND 'Error: age cannot be negative' TO DISPLAY
        END IF
        IF age &gt; 120 THEN
            SEND 'Error: age cannot be more than 120' TO DISPLAY
        END IF
    UNTIL age &gt;= 0 AND age &lt;= 120

    RETURN age
END FUNCTION

# Using it
SET userAge TO getValidAge ()
SEND 'Age accepted: ' &amp; userAge TO DISPLAY</code></pre>
</div>

<h4>2. Type Check</h4>
<div class="example-box">
<pre><code class="language-plaintext"># Check that text is a whole number, such as 42 or -7
FUNCTION isWholeNumber (text)
BEGIN FUNCTION
    IF text = '' OR text = '-' THEN
        RETURN FALSE
    END IF

    FOR i FROM 0 TO LENGTH(text) - 1 DO
        IF text[i] &lt; '0' OR text[i] &gt; '9' THEN
            # A minus sign is only allowed at the start
            IF NOT (i = 0 AND text[i] = '-') THEN
                RETURN FALSE
            END IF
        END IF
    END FOR

    RETURN TRUE
END FUNCTION

# Using it
REPEAT
    SEND 'Enter quantity: ' TO DISPLAY
    RECEIVE quantity FROM (STRING) KEYBOARD
    SET valid TO isWholeNumber (quantity)
    IF valid = FALSE THEN
        SEND 'Error: please enter a whole number' TO DISPLAY
    END IF
UNTIL valid = TRUE</code></pre>
</div>

<h4>3. Length Check</h4>
<div class="example-box">
<pre><code class="language-plaintext"># Check that a password has 8 to 20 characters
FUNCTION checkPasswordLength (password)
BEGIN FUNCTION
    IF LENGTH(password) &lt; 8 THEN
        RETURN 'Password must be at least 8 characters'
    END IF
    IF LENGTH(password) &gt; 20 THEN
        RETURN 'Password cannot be more than 20 characters'
    END IF
    RETURN 'Valid'
END FUNCTION

# Check that a UK postcode has 6 to 8 characters
FUNCTION checkPostcodeLength (postcode)
BEGIN FUNCTION
    IF LENGTH(postcode) &lt; 6 OR LENGTH(postcode) &gt; 8 THEN
        RETURN FALSE
    ELSE
        RETURN TRUE
    END IF
END FUNCTION</code></pre>
</div>

<h4>4. Presence Check</h4>
<div class="example-box">
<pre><code class="language-plaintext"># Check that a required field isn't empty
FUNCTION checkPresence (fieldName, value)
BEGIN FUNCTION
    IF value = '' THEN
        SEND fieldName &amp; ' is required and cannot be empty' TO DISPLAY
        RETURN FALSE
    ELSE
        RETURN TRUE
    END IF
END FUNCTION

# Using it in a form
SET nameOk TO checkPresence ('Name', userName)
SET emailOk TO checkPresence ('Email', userEmail)
SET addressOk TO checkPresence ('Address', userAddress)

IF nameOk = TRUE AND emailOk = TRUE AND addressOk = TRUE THEN
    SEND 'Form submitted successfully' TO DISPLAY
END IF</code></pre>
</div>

<h4>5. Format Check (Pattern Matching)</h4>
<div class="example-box">
<pre><code class="language-plaintext"># Email: one @ (not at the start or end), and a dot after it
FUNCTION isValidEmail (email)
BEGIN FUNCTION
    SET atPosition TO -1
    SET dotAfterAt TO FALSE

    FOR i FROM 0 TO LENGTH(email) - 1 DO
        IF email[i] = '@' THEN
            IF atPosition &lt;&gt; -1 THEN
                RETURN FALSE                 # a second @ is not allowed
            END IF
            SET atPosition TO i
        END IF
        IF email[i] = '.' AND atPosition &gt; 0 THEN
            SET dotAfterAt TO TRUE
        END IF
    END FOR

    IF atPosition &gt; 0 AND atPosition &lt; LENGTH(email) - 1 AND dotAfterAt = TRUE THEN
        RETURN TRUE
    ELSE
        RETURN FALSE
    END IF
END FUNCTION

# UK phone number: 11 digits, starting with 0, with no spaces
FUNCTION isValidPhone (phone)
BEGIN FUNCTION
    IF LENGTH(phone) &lt;&gt; 11 THEN
        RETURN FALSE
    END IF
    IF phone[0] &lt;&gt; '0' THEN
        RETURN FALSE
    END IF
    FOR i FROM 0 TO 10 DO
        IF phone[i] &lt; '0' OR phone[i] &gt; '9' THEN
            RETURN FALSE
        END IF
    END FOR
    RETURN TRUE
END FUNCTION

# Date: DD/MM/YYYY (only checks the length and the slashes)
FUNCTION isValidDateFormat (date)
BEGIN FUNCTION
    IF LENGTH(date) &lt;&gt; 10 THEN
        RETURN FALSE
    END IF
    IF date[2] &lt;&gt; '/' OR date[5] &lt;&gt; '/' THEN
        RETURN FALSE
    END IF
    RETURN TRUE
END FUNCTION</code></pre>
</div>

<h4>6. Lookup Check (Table/List Lookup)</h4>
<div class="example-box">
<pre><code class="language-plaintext"># Check that a value is in a list of allowed values
FUNCTION isInList (value, allowed)
BEGIN FUNCTION
    FOR EACH item FROM allowed DO
        IF item = value THEN
            RETURN TRUE
        END IF
    END FOREACH
    RETURN FALSE
END FUNCTION

# Using it
SET countries TO ['UK', 'USA', 'Canada', 'Australia', 'France', 'Germany']
SET titles TO ['Mr', 'Mrs', 'Ms', 'Miss', 'Dr', 'Prof']
SET countryOk TO isInList (country, countries)
SET titleOk TO isInList (title, titles)

# Check that a product code is in a file of 50 records
FUNCTION productExists (productCode)
BEGIN FUNCTION
    SET found TO FALSE
    FOR count FROM 1 TO 50 DO
        READ products.txt record          # record[0] is the product code
        IF record[0] = productCode THEN
            SET found TO TRUE
        END IF
    END FOR
    RETURN found
END FUNCTION</code></pre>
</div>

<h4>7. Check Digit</h4>
<div class="example-box">
<pre><code class="language-plaintext"># A simple check digit: add the digits, then MOD 10
FUNCTION calculateCheckDigit (digits)
BEGIN FUNCTION
    SET total TO 0
    FOR EACH digit FROM digits DO
        SET total TO total + digit
    END FOREACH
    RETURN total MOD 10
END FUNCTION

# Compare the check digit with the one that was entered
FUNCTION isCodeValid (digits, enteredCheck)
BEGIN FUNCTION
    IF calculateCheckDigit (digits) = enteredCheck THEN
        RETURN TRUE
    ELSE
        RETURN FALSE
    END IF
END FUNCTION

# Example: 1 + 2 + 3 + 4 + 5 = 15, and 15 MOD 10 = 5
SET code TO [1, 2, 3, 4, 5]
SEND 'Check digit: ' &amp; calculateCheckDigit (code) TO DISPLAY</code></pre>
</div>

<h3>Complete Validation System Example</h3>
<div class="example-box">
    <h4>User Registration Validation</h4>
<pre><code class="language-plaintext"># Shows a message for each problem and returns how many there were
FUNCTION countErrors (username, email, password, age)
BEGIN FUNCTION
    SET errors TO 0

    # Username: presence, then length
    IF username = '' THEN
        SEND 'Username is required' TO DISPLAY
        SET errors TO errors + 1
    ELSE
        IF LENGTH(username) &lt; 3 OR LENGTH(username) &gt; 20 THEN
            SEND 'Username must be 3 to 20 characters' TO DISPLAY
            SET errors TO errors + 1
        END IF
    END IF

    # Email: format (isValidEmail is in section 5)
    IF isValidEmail (email) = FALSE THEN
        SEND 'Invalid email format' TO DISPLAY
        SET errors TO errors + 1
    END IF

    # Password: length, a number and a capital letter
    SET hasNumber TO FALSE
    SET hasCapital TO FALSE
    FOR EACH character FROM password DO
        IF character &gt;= '0' AND character &lt;= '9' THEN
            SET hasNumber TO TRUE
        END IF
        IF character &gt;= 'A' AND character &lt;= 'Z' THEN
            SET hasCapital TO TRUE
        END IF
    END FOREACH
    IF LENGTH(password) &lt; 8 THEN
        SEND 'Password must be at least 8 characters' TO DISPLAY
        SET errors TO errors + 1
    END IF
    IF hasNumber = FALSE OR hasCapital = FALSE THEN
        SEND 'Password needs a number and a capital letter' TO DISPLAY
        SET errors TO errors + 1
    END IF

    # Age: range
    IF age &lt; 13 OR age &gt; 120 THEN
        SEND 'Age must be between 13 and 120' TO DISPLAY
        SET errors TO errors + 1
    END IF

    RETURN errors
END FUNCTION

# Using it
IF countErrors (username, email, password, age) = 0 THEN
    SEND 'Registration successful!' TO DISPLAY
ELSE
    SEND 'Please fix these problems and try again' TO DISPLAY
END IF</code></pre>
</div>

<div class="tip-box">
    <strong>Validation Best Practices:</strong>
    <ul>
        <li>Validate on input - don't let bad data enter your system</li>
        <li>Combine multiple validation types for thorough checking</li>
        <li>Provide clear error messages telling users what's wrong</li>
        <li>Use loops to retry until valid input is received</li>
        <li>Remember: valid ≠ correct (25 is valid age, but might not be the user's real age)</li>
    </ul>
</div>

<div class="warning">
    <strong>⚠️ Common Exam Mistakes:</strong>
    <ul>
        <li>Confusing validation (automatic check) with verification (human check)</li>
        <li>Not providing retry loops for invalid input</li>
        <li>Missing edge cases (empty strings, boundary values)</li>
        <li>Forgetting that validation can't check if data is true/correct</li>
    </ul>
</div>
            `
        },
        'Validation': {
            content: `
<h2>Validation</h2>
<div class="definition-box">
    <strong>Validation:</strong> Automatic checking by a computer program that data entered is reasonable, sensible, and within acceptable boundaries BEFORE it is processed. Validation checks if data is acceptable, NOT if it is correct.
</div>

<h3>Validation vs Verification - KEY DIFFERENCE!</h3>
<table class="notes-table">
    <tr><th>Validation</th><th>Verification</th></tr>
    <tr><td>Automatic computer check</td><td>Human check</td></tr>
    <tr><td>Checks if data is REASONABLE</td><td>Checks if data is ACCURATE/CORRECT</td></tr>
    <tr><td>Example: Age is a number between 0-120</td><td>Example: User checks their typed email is correct</td></tr>
    <tr><td>Can be wrong but valid (age=25 when really 26)</td><td>Confirms data matches the truth</td></tr>
</table>

<div class="tip-box">
    <strong>Remember:</strong> Validation can check if data is SENSIBLE but NOT if it's CORRECT. An age of 25 passes validation even if the person is actually 26!
</div>

<h2>Types of Validation - LEARN ALL OF THESE!</h2>

<h3>1. Range Check</h3>
<div class="definition-box">
    <strong>Range Check:</strong> Ensures data falls within acceptable minimum and maximum limits.
</div>

<div class="example-box">
    <h4>Examples:</h4>
    <ul>
        <li>Age must be between 0 and 120</li>
        <li>Exam mark must be between 0 and 100</li>
        <li>Month must be between 1 and 12</li>
        <li>Temperature must be between -50 and 60</li>
    </ul>
    
    <h4>Pseudocode:</h4>
<pre><code class="language-plaintext">REPEAT
    SEND 'Enter your age (0-120): ' TO DISPLAY
    RECEIVE age FROM (INTEGER) KEYBOARD
    IF age &lt; 0 OR age &gt; 120 THEN
        SEND 'Invalid! Age must be between 0 and 120' TO DISPLAY
    END IF
UNTIL age &gt;= 0 AND age &lt;= 120</code></pre>
</div>

<h3>2. Type Check</h3>
<div class="definition-box">
    <strong>Type Check:</strong> Ensures data is of the correct data type (integer, string, real, etc.).
</div>

<div class="example-box">
    <h4>Examples:</h4>
    <ul>
        <li>Age must be an integer (whole number)</li>
        <li>Price must be a real number (decimal)</li>
        <li>Name must be a string (text)</li>
        <li>Answer must be Boolean (True/False)</li>
    </ul>
    
    <h4>Pseudocode:</h4>
<pre><code class="language-plaintext">REPEAT
    SEND 'Enter quantity: ' TO DISPLAY
    RECEIVE quantity FROM (STRING) KEYBOARD

    SET valid TO TRUE
    IF quantity = '' THEN
        SET valid TO FALSE
    END IF
    FOR EACH character FROM quantity DO
        IF character &lt; '0' OR character &gt; '9' THEN
            SET valid TO FALSE
        END IF
    END FOREACH

    IF valid = FALSE THEN
        SEND 'Invalid! Please enter a whole number' TO DISPLAY
    END IF
UNTIL valid = TRUE</code></pre>
</div>

<h3>3. Length Check</h3>
<div class="definition-box">
    <strong>Length Check:</strong> Ensures data has the correct number of characters - either exact, minimum, maximum, or a range.
</div>

<div class="example-box">
    <h4>Examples:</h4>
    <ul>
        <li>Password must be at least 8 characters</li>
        <li>UK postcode must be 6-8 characters</li>
        <li>Username must be between 3 and 20 characters</li>
        <li>PIN must be exactly 4 digits</li>
    </ul>
    
    <h4>Pseudocode:</h4>
<pre><code class="language-plaintext">REPEAT
    SEND 'Enter password (minimum 8 characters): ' TO DISPLAY
    RECEIVE password FROM (STRING) KEYBOARD
    IF LENGTH(password) &lt; 8 THEN
        SEND 'Password too short! Must be at least 8 characters' TO DISPLAY
    END IF
UNTIL LENGTH(password) &gt;= 8</code></pre>
</div>

<h3>4. Presence Check</h3>
<div class="definition-box">
    <strong>Presence Check:</strong> Ensures that data has actually been entered and the field is not left empty.
</div>

<div class="example-box">
    <h4>Examples:</h4>
    <ul>
        <li>Name field cannot be empty</li>
        <li>Email address must be provided</li>
        <li>All required fields marked with * must be filled in</li>
    </ul>
    
    <h4>Pseudocode:</h4>
<pre><code class="language-plaintext">REPEAT
    SEND 'Enter your name: ' TO DISPLAY
    RECEIVE name FROM (STRING) KEYBOARD
    IF name = '' THEN
        SEND 'Name cannot be empty! Please enter your name.' TO DISPLAY
    END IF
UNTIL name &lt;&gt; ''</code></pre>
</div>

<h3>5. Format Check (Pattern Check)</h3>
<div class="definition-box">
    <strong>Format Check:</strong> Ensures data matches a specific pattern or format.
</div>

<div class="example-box">
    <h4>Examples:</h4>
    <ul>
        <li>Email must contain @ and a domain (user@example.com)</li>
        <li>UK postcode format: LL## #LL (e.g., SW1A 1AA)</li>
        <li>Date must be DD/MM/YYYY format</li>
        <li>Phone number must start with 0 and be 11 digits</li>
        <li>National Insurance: LL######L (e.g., AB123456C)</li>
    </ul>
    
    <h4>Pseudocode:</h4>
<pre><code class="language-plaintext">REPEAT
    SEND 'Enter email address: ' TO DISPLAY
    RECEIVE email FROM (STRING) KEYBOARD

    SET hasAt TO FALSE
    SET hasDot TO FALSE
    FOR EACH character FROM email DO
        IF character = '@' THEN
            SET hasAt TO TRUE
        END IF
        IF character = '.' THEN
            SET hasDot TO TRUE
        END IF
    END FOREACH

    IF hasAt = FALSE OR hasDot = FALSE THEN
        SEND 'Invalid email format! Must contain @ and a domain' TO DISPLAY
    END IF
UNTIL hasAt = TRUE AND hasDot = TRUE</code></pre>
</div>

<h3>6. Check Digit</h3>
<div class="definition-box">
    <strong>Check Digit:</strong> An extra digit calculated from the other digits and added to the end. Used to detect errors in data entry (especially transposition errors).
</div>

<div class="example-box">
    <h4>Examples:</h4>
    <ul>
        <li>ISBN numbers (book codes) - last digit is check digit</li>
        <li>Barcodes (EAN-13) - includes check digit</li>
        <li>Credit card numbers (Luhn algorithm)</li>
    </ul>
    
    <p><strong>How it works:</strong> When a barcode is scanned, the check digit is recalculated. If it doesn't match the stored check digit, an error has occurred.</p>
</div>

<h3>7. Lookup Check (Table Lookup)</h3>
<div class="definition-box">
    <strong>Lookup Check:</strong> Checks that data exists in a predefined list of acceptable values.
</div>

<div class="example-box">
    <h4>Examples:</h4>
    <ul>
        <li>Country must be from the list of valid countries</li>
        <li>Product code must exist in the database</li>
        <li>Title must be Mr, Mrs, Ms, Miss, or Dr</li>
        <li>Day must be Monday, Tuesday, Wednesday, etc.</li>
    </ul>
    
    <h4>Pseudocode:</h4>
<pre><code class="language-plaintext">SET validTitles TO ['Mr', 'Mrs', 'Ms', 'Miss', 'Dr']
REPEAT
    SEND 'Enter title (Mr/Mrs/Ms/Miss/Dr): ' TO DISPLAY
    RECEIVE title FROM (STRING) KEYBOARD

    SET found TO FALSE
    FOR EACH validTitle FROM validTitles DO
        IF title = validTitle THEN
            SET found TO TRUE
        END IF
    END FOREACH

    IF found = FALSE THEN
        SEND 'Invalid title! Please choose from the list.' TO DISPLAY
    END IF
UNTIL found = TRUE</code></pre>
</div>

<h3>Summary Table</h3>
<table class="notes-table">
    <tr><th>Validation Type</th><th>What It Checks</th><th>Example</th></tr>
    <tr><td><strong>Range Check</strong></td><td>Value within limits</td><td>Age between 0-120</td></tr>
    <tr><td><strong>Type Check</strong></td><td>Correct data type</td><td>Age must be integer</td></tr>
    <tr><td><strong>Length Check</strong></td><td>Correct number of characters</td><td>Password 8-20 chars</td></tr>
    <tr><td><strong>Presence Check</strong></td><td>Data has been entered</td><td>Name field not empty</td></tr>
    <tr><td><strong>Format Check</strong></td><td>Correct pattern/format</td><td>Email contains @</td></tr>
    <tr><td><strong>Check Digit</strong></td><td>Calculated digit matches</td><td>Barcode check digit</td></tr>
    <tr><td><strong>Lookup Check</strong></td><td>Value in allowed list</td><td>Country from list</td></tr>
</table>

<h3>Combining Validation Checks</h3>
<div class="example-box">
    <h4>Complete validation for a password</h4>
<pre><code class="language-plaintext">FUNCTION validatePassword (password)
BEGIN FUNCTION
    # Presence check
    IF password = '' THEN
        RETURN 'Password cannot be empty'
    END IF

    # Length check
    IF LENGTH(password) &lt; 8 THEN
        RETURN 'Password must be at least 8 characters'
    END IF
    IF LENGTH(password) &gt; 20 THEN
        RETURN 'Password cannot be more than 20 characters'
    END IF

    # Format check (must contain a number)
    SET hasNumber TO FALSE
    FOR EACH character FROM password DO
        IF character &gt;= '0' AND character &lt;= '9' THEN
            SET hasNumber TO TRUE
        END IF
    END FOREACH
    IF hasNumber = FALSE THEN
        RETURN 'Password must contain at least one number'
    END IF

    RETURN 'Valid'
END FUNCTION</code></pre>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <ol>
        <li>What type of validation would check that a mark is between 0 and 100?</li>
        <li>Which validation type checks that a phone number starts with 07?</li>
        <li>What's the difference between validation and verification?</li>
        <li>Which validation ensures a field isn't left blank?</li>
        <li>Give an example of a lookup validation check.</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>Range check</li>
            <li>Format check (pattern check)</li>
            <li>Validation = automatic computer check if data is reasonable; Verification = human check if data is accurate/correct</li>
            <li>Presence check</li>
            <li>Checking a country is from a valid list of countries, or a product code exists in a database</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know ALL seven types of validation</li>
        <li>Be able to write pseudocode for each validation type</li>
        <li>Remember: Validation checks if data is REASONABLE, not CORRECT</li>
        <li>Often multiple validation checks are combined for one field</li>
        <li>Use REPEAT-UNTIL loops to keep asking until valid data is entered</li>
    </ul>
</div>
            `
        },
        'String Handling': {
            content: `
<h2>String Handling (Paper 2)</h2>
<div class="definition-box">
    <strong>String:</strong> A sequence of characters (text). String handling involves manipulating, searching, and modifying text data - essential for Paper 2 programming.
</div>

<h3>Key String Operations</h3>
<table class="notes-table">
    <tr><th>Operation</th><th>Description</th><th>In Python</th><th>Result</th></tr>
    <tr><td><strong>LENGTH</strong></td><td>Number of characters</td><td>len("Hello")</td><td>5</td></tr>
    <tr><td><strong>SUBSTRING</strong></td><td>Extract part of string</td><td>"Hello"[0:2]</td><td>"He"</td></tr>
    <tr><td><strong>UPPER</strong></td><td>Convert to uppercase</td><td>"Hello".upper()</td><td>"HELLO"</td></tr>
    <tr><td><strong>LOWER</strong></td><td>Convert to lowercase</td><td>"Hello".lower()</td><td>"hello"</td></tr>
    <tr><td><strong>CONCATENATE</strong></td><td>Join strings together</td><td>"Hello" + " World"</td><td>"Hello World"</td></tr>
    <tr><td><strong>ASC</strong></td><td>Get ASCII code</td><td>ord("A")</td><td>65</td></tr>
    <tr><td><strong>CHR</strong></td><td>Get character from code</td><td>chr(65)</td><td>"A"</td></tr>
</table>
<p>Exam pseudocode has <code>LENGTH()</code>, joins strings with <code>&amp;</code> and gets one character with an index, such as <code>word[0]</code>. For the rest, use a loop, or Python.</p>

<h3>Accessing Individual Characters</h3>
<p>Strings are like arrays - each character has an index (starting from 0):</p>
<pre><code class="language-python">text = "Hello"
# Index:  01234

text[0]    # "H" (first character)
text[1]    # "e" (second character)
text[4]    # "o" (last character)
text[-1]   # "o" (last character - Python)
</code></pre>

<h3>Common String Tasks</h3>

<h4>1. Count occurrences of a character</h4>
<pre><code class="language-plaintext">SET text TO 'Hello World'
SET count TO 0
FOR i FROM 0 TO LENGTH(text) - 1 DO
    IF text[i] = 'l' THEN
        SET count TO count + 1
    END IF
END FOR
SEND count TO DISPLAY          # 3</code></pre>

<h4>2. Reverse a string</h4>
<pre><code class="language-plaintext">SET text TO 'Hello'
SET reversed TO ''
FOR i FROM LENGTH(text) - 1 TO 0 STEP -1 DO
    SET reversed TO reversed &amp; text[i]
END FOR
SEND reversed TO DISPLAY       # olleH</code></pre>

<h4>3. Check if palindrome</h4>
<pre><code class="language-plaintext">SET text TO 'radar'
SET reversed TO ''
FOR i FROM LENGTH(text) - 1 TO 0 STEP -1 DO
    SET reversed TO reversed &amp; text[i]
END FOR
IF text = reversed THEN
    SEND 'Palindrome!' TO DISPLAY
ELSE
    SEND 'Not a palindrome' TO DISPLAY
END IF</code></pre>

<h4>4. Extract first name from full name</h4>
<pre><code class="language-plaintext">SET fullName TO 'John Smith'
SET firstName TO ''
SET i TO 0
WHILE i &lt; LENGTH(fullName) AND fullName[i] &lt;&gt; ' ' DO      # stop at the space
    SET firstName TO firstName &amp; fullName[i]
    SET i TO i + 1
END WHILE
SEND firstName TO DISPLAY      # John</code></pre>

<div class="tip-box">
    <strong>Paper 2 Tips:</strong>
    <ul>
        <li>Remember strings are 0-indexed (first character is position 0)</li>
        <li>LENGTH gives total characters, so last index is LENGTH - 1</li>
        <li>Build new strings by concatenating characters one at a time</li>
        <li>Practice reversing, searching, and extracting substrings</li>
    </ul>
</div>
            `
        },
        'Data Structures': {
            content: `
<h2>Data Structures</h2>
<div class="definition-box">
    <strong>Data Structure:</strong> A way of organizing and storing data so it can be accessed and modified efficiently. Different structures suit different tasks.
</div>

<h3>Common Data Structures</h3>
<table class="notes-table">
    <tr><th>Structure</th><th>Description</th><th>Use Cases</th></tr>
    <tr><td><strong>Array</strong></td><td>Fixed-size, indexed collection</td><td>Lists of items, lookup tables</td></tr>
    <tr><td><strong>List</strong></td><td>Dynamic-size, ordered collection</td><td>When size changes frequently</td></tr>
    <tr><td><strong>Stack</strong></td><td>LIFO (Last In, First Out)</td><td>Undo operations, backtracking</td></tr>
    <tr><td><strong>Queue</strong></td><td>FIFO (First In, First Out)</td><td>Print queues, task scheduling</td></tr>
    <tr><td><strong>Dictionary/Map</strong></td><td>Key-value pairs</td><td>Lookups, configurations</td></tr>
    <tr><td><strong>Record</strong></td><td>Collection of related fields</td><td>Database entries, objects</td></tr>
</table>

<h3>1. Arrays</h3>
<div class="example-box">
    <h4>Basic Array Operations</h4>
<pre><code class="language-plaintext"># Create an array
SET scores TO [85, 92, 78, 95, 88]

# Get an item by its index (the first index is 0)
SET first TO scores[0]         # 85
SET lastScore TO scores[4]     # 88

# Change an item
SET scores[2] TO 80            # change 78 to 80

# Get the number of items
SET size TO LENGTH(scores)     # 5

# Go through the array
FOR i FROM 0 TO LENGTH(scores) - 1 DO
    SEND scores[i] TO DISPLAY
END FOR</code></pre>
</div>

<h3>2. 2D Arrays (Tables/Grids)</h3>
<div class="example-box">
    <h4>Working with 2D Arrays</h4>
<pre><code class="language-plaintext"># Create a grid with 3 rows and 3 columns
SET grid TO [[1, 2, 3], [4, 5, 6], [7, 8, 9]]

# Get the item at row 1, column 2
SET value TO grid[1, 2]        # 6

# Display the grid, one row on each line
FOR row FROM 0 TO 2 DO
    SET line TO ''
    FOR col FROM 0 TO 2 DO
        SET line TO line &amp; grid[row, col] &amp; ' '
    END FOR
    SEND line TO DISPLAY
END FOR

# Example: a noughts and crosses board
SET board TO [['X', 'O', 'X'], [' ', 'X', 'O'], ['O', ' ', 'X']]</code></pre>
</div>

<h3>3. Stacks (LIFO)</h3>
<div class="example-box">
    <h4>Stack Operations</h4>
<pre><code class="language-plaintext"># Start with an empty stack
SET stack TO []
SET top TO -1

# PUSH: add to the top
PROCEDURE push (item)
BEGIN PROCEDURE
    SET top TO top + 1
    SET stack[top] TO item
END PROCEDURE

# POP: remove from the top
FUNCTION pop ()
BEGIN FUNCTION
    IF top &lt; 0 THEN
        RETURN 'Stack empty'
    END IF
    SET item TO stack[top]
    SET top TO top - 1
    RETURN item
END FUNCTION

# PEEK: look at the top without removing it
FUNCTION peek ()
BEGIN FUNCTION
    IF top &lt; 0 THEN
        RETURN 'Stack empty'
    END IF
    RETURN stack[top]
END FUNCTION

# Example: an undo feature
push ('Action 1')
push ('Action 2')
push ('Action 3')
SET lastAction TO pop ()       # Action 3
SEND 'Undoing: ' &amp; lastAction TO DISPLAY</code></pre>
</div>

<h3>4. Queues (FIFO)</h3>
<div class="example-box">
    <h4>Queue Operations</h4>
<pre><code class="language-plaintext"># Start with an empty queue
SET queue TO []
SET front TO 0
SET rear TO -1

# ENQUEUE: add to the back
PROCEDURE enqueue (item)
BEGIN PROCEDURE
    SET rear TO rear + 1
    SET queue[rear] TO item
END PROCEDURE

# DEQUEUE: remove from the front
FUNCTION dequeue ()
BEGIN FUNCTION
    IF front &gt; rear THEN
        RETURN 'Queue empty'
    END IF
    SET item TO queue[front]
    SET front TO front + 1
    RETURN item
END FUNCTION

# Example: a print queue
enqueue ('Document1.pdf')
enqueue ('Document2.pdf')
enqueue ('Document3.pdf')

WHILE front &lt;= rear DO
    SET nextDoc TO dequeue ()
    SEND 'Printing: ' &amp; nextDoc TO DISPLAY
END WHILE</code></pre>
</div>

<h3>5. Records (Structures)</h3>
<div class="example-box">
    <h4>Using Records</h4>
<pre><code class="language-plaintext"># One record as an array: ID, first name, last name, age
SET student1 TO ['S001', 'John', 'Smith', 16]
SEND student1[1] &amp; ' ' &amp; student1[2] TO DISPLAY      # John Smith
SEND 'Age: ' &amp; student1[3] TO DISPLAY

# Many records as a 2D array, with one row for each student
SET students TO [['S001', 'John', 'Smith', 16], ['S002', 'Emma', 'Jones', 15]]
SEND students[1, 1] TO DISPLAY                       # Emma</code></pre>
<pre><code class="language-python"># Python: a dictionary lets you give each field a name
student1 = {"studentID": "S001", "firstName": "John", "lastName": "Smith", "age": 16}
print(student1["firstName"], student1["lastName"])
print("Age:", student1["age"])</code></pre>
</div>

<h3>6. Dictionaries (Key-Value Pairs)</h3>
<div class="example-box">
    <h4>Dictionary Operations</h4>
<pre><code class="language-python"># Python (exam pseudocode has no dictionary commands)
phone_book = {
    "Alice": "07123456789",
    "Bob": "07987654321",
    "Charlie": "07555123456"
}

# Look up a value by its key
print("Alice's number:", phone_book["Alice"])

# Check whether a key exists
if "Bob" in phone_book:
    print("Bob's number:", phone_book["Bob"])

# Change a value
phone_book["Alice"] = "07111222333"

# Delete an entry
del phone_book["Charlie"]

# Go through every entry
for name in phone_book:
    print(name, phone_book[name])</code></pre>
</div>

<h3>Choosing the Right Data Structure</h3>
<table class="notes-table">
    <tr><th>Task</th><th>Best Structure</th><th>Why?</th></tr>
    <tr><td>Store fixed list of items</td><td>Array</td><td>Fast index access</td></tr>
    <tr><td>Undo/Redo functionality</td><td>Stack</td><td>LIFO matches undo order</td></tr>
    <tr><td>Process tasks in order</td><td>Queue</td><td>FIFO ensures fairness</td></tr>
    <tr><td>Look up by name/key</td><td>Dictionary</td><td>Fast key-based access</td></tr>
    <tr><td>Store related data together</td><td>Record</td><td>Groups fields logically</td></tr>
    <tr><td>Game board/grid</td><td>2D Array</td><td>Row/column addressing</td></tr>
</table>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Arrays: Remember 0-based indexing!</li>
        <li>Stack: LIFO - like a stack of plates</li>
        <li>Queue: FIFO - like a queue at a shop</li>
        <li>Know when to use each structure</li>
        <li>Be able to implement push/pop, enqueue/dequeue</li>
    </ul>
</div>
            `
        },
        'File Handling': {
            content: `
<h2>File Handling (Paper 2)</h2>
<div class="definition-box">
    <strong>File Handling:</strong> Reading data from files and writing data to files. This allows programs to store data permanently (data persists after program ends).
</div>

<h3>Why Use Files?</h3>
<ul>
    <li><strong>Persistence:</strong> Data survives after program closes</li>
    <li><strong>Large data:</strong> Store more data than fits in memory</li>
    <li><strong>Sharing:</strong> Data can be used by other programs</li>
    <li><strong>Input:</strong> Read data prepared in advance</li>
</ul>

<h3>File Operations</h3>
<table class="notes-table">
    <tr><th>Operation</th><th>Purpose</th></tr>
    <tr><td><strong>OPEN</strong></td><td>Open a file for reading or writing</td></tr>
    <tr><td><strong>READ</strong></td><td>Get data from a file</td></tr>
    <tr><td><strong>WRITE</strong></td><td>Put data into a file</td></tr>
    <tr><td><strong>CLOSE</strong></td><td>Finish using the file</td></tr>
    <tr><td><strong>EOF</strong></td><td>Check for End Of File</td></tr>
</table>

<p>Exam pseudocode only has <code>READ</code> and <code>WRITE</code>, and each one handles a single record. In Python you also open and close the file yourself, and choose a mode.</p>

<h3>File Modes</h3>
<table class="notes-table">
    <tr><th>Mode</th><th>Description</th><th>Behavior</th></tr>
    <tr><td><strong>Read ("r")</strong></td><td>Open for reading only</td><td>File must exist</td></tr>
    <tr><td><strong>Write ("w")</strong></td><td>Open for writing</td><td>Creates new / overwrites existing</td></tr>
    <tr><td><strong>Append ("a")</strong></td><td>Open for appending</td><td>Creates new / adds to end</td></tr>
</table>

<h3>Reading from a File</h3>
<div class="example-box">
    <h4>Read entire file line by line</h4>
<pre><code class="language-plaintext"># Read and display the first 5 records
FOR count FROM 1 TO 5 DO
    READ data.txt record
    SEND record TO DISPLAY
END FOR</code></pre>

<pre><code class="language-python"># Python
file = open("data.txt", "r")
for line in file:
    print(line.strip())  # strip() removes newline
file.close()

# Using 'with' (automatically closes file)
with open("data.txt", "r") as file:
    for line in file:
        print(line.strip())</code></pre>
</div>

<h3>Writing to a File</h3>
<div class="example-box">
    <h4>Write new content (overwrites existing)</h4>
<pre><code class="language-plaintext"># Each WRITE saves one record
WRITE output.txt 'Hello World'
WRITE output.txt 'This is line 2'
WRITE output.txt 'This is line 3'</code></pre>

<pre><code class="language-python"># Python
file = open("output.txt", "w")
file.write("Hello World\\n")
file.write("This is line 2\\n")
file.write("This is line 3\\n")
file.close()</code></pre>
</div>

<h3>Appending to a File</h3>
<div class="example-box">
    <h4>Add to existing file</h4>
<pre><code class="language-python"># Python: "a" adds to the end without deleting
file = open("log.txt", "a")
file.write("New entry\\n")
file.close()</code></pre>
</div>

<h3>Practical Example 1: High Score System</h3>
<div class="example-box">
<pre><code class="language-plaintext"># Save 5 high scores, with one record for each player
PROCEDURE saveScores (names, scores)
BEGIN PROCEDURE
    FOR i FROM 0 TO 4 DO
        WRITE highscores.txt names[i], scores[i]
    END FOR
END PROCEDURE

# Load and display them
PROCEDURE displayScores ()
BEGIN PROCEDURE
    SEND '=== HIGH SCORES ===' TO DISPLAY
    FOR i FROM 0 TO 4 DO
        READ highscores.txt record       # record[0] is the name, record[1] the score
        SEND record[0] &amp; ': ' &amp; record[1] TO DISPLAY
    END FOR
END PROCEDURE</code></pre>
</div>

<h3>Practical Example 2: Process CSV Data</h3>
<div class="example-box">
    <h4>Read student grades from CSV file</h4>
<pre><code class="language-plaintext"># students.txt has 30 records: name, maths, English, science
SET totalMaths TO 0

FOR count FROM 1 TO 30 DO
    READ students.txt record
    SET average TO (record[1] + record[2] + record[3]) / 3
    SEND record[0] &amp; ' average: ' &amp; average TO DISPLAY
    SET totalMaths TO totalMaths + record[1]
END FOR

SEND 'Class maths average: ' &amp; (totalMaths / 30) TO DISPLAY</code></pre>
<pre><code class="language-python"># Python: reading a real CSV file, where every line is text
# Name,Maths,English,Science
# Alice,85,92,78
# Bob,76,88,91
file = open("students.csv", "r")
file.readline()                          # skip the header line

total_maths = 0
count = 0
for line in file:
    parts = line.strip().split(",")      # split the line at each comma
    name = parts[0]
    maths = int(parts[1])                # turn text into numbers
    english = int(parts[2])
    science = int(parts[3])
    print(name, "average:", (maths + english + science) / 3)
    total_maths = total_maths + maths
    count = count + 1
file.close()

print("Class maths average:", total_maths / count)</code></pre>
</div>

<h3>Practical Example 3: Search and Update File</h3>
<div class="example-box">
    <h4>Find and update a record</h4>
<pre><code class="language-plaintext"># scores.txt has 30 records: name, score
PROCEDURE updateScore (targetName, newScore)
BEGIN PROCEDURE
    SET records TO []
    SET found TO FALSE

    # Read every record into an array, changing the right one
    FOR i FROM 0 TO 29 DO
        READ scores.txt record
        IF record[0] = targetName THEN
            SET record[1] TO newScore
            SET found TO TRUE
        END IF
        SET records[i] TO record
    END FOR

    # Write all the records back
    IF found = TRUE THEN
        FOR i FROM 0 TO 29 DO
            WRITE scores.txt records[i, 0], records[i, 1]
        END FOR
        SEND 'Updated successfully' TO DISPLAY
    ELSE
        SEND 'Student not found' TO DISPLAY
    END IF
END PROCEDURE</code></pre>
</div>

<h3>Error Handling</h3>
<div class="example-box">
<pre><code class="language-python"># Python: deal with a missing file instead of crashing
try:
    file = open("data.txt", "r")
    for line in file:
        print(line.strip())
    file.close()
except FileNotFoundError:
    print("Error: File not found")</code></pre>
</div>

<div class="tip-box">
    <strong>Paper 2 Tips:</strong>
    <ul>
        <li>In Python, always close files when finished</li>
        <li>Use READ mode for input, WRITE for output</li>
        <li>APPEND adds to end, WRITE overwrites everything</li>
        <li>In Python, <code>for line in file</code> stops at the end of the file for you</li>
        <li>Each WRITE saves one record. In Python, add \\n to start a new line</li>
        <li>Use split(",") to separate CSV data in Python</li>
        <li>Convert text to numbers with int() when needed</li>
    </ul>
</div>

<div class="warning">
    <strong>⚠️ Common Mistakes:</strong>
    <ul>
        <li>Forgetting to close the file</li>
        <li>Using WRITE when you meant APPEND (data lost!)</li>
        <li>Not handling missing files</li>
        <li>Trying to read more records than the file has</li>
    </ul>
</div>
            `
        },
        'Testing': {
            content: `
<h2>Testing (Paper 2)</h2>
<div class="definition-box">
    <strong>Testing:</strong> The process of checking that a program works correctly, handles errors gracefully, and meets its requirements.
</div>

<h3>Types of Test Data</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th><th>Example (Age 0-120)</th></tr>
    <tr><td><strong>Normal</strong></td><td>Typical, expected valid data</td><td>25, 45, 67</td></tr>
    <tr><td><strong>Boundary</strong></td><td>At the edges of valid range</td><td>0, 1, 119, 120</td></tr>
    <tr><td><strong>Erroneous</strong></td><td>Invalid data that should be rejected</td><td>-5, 150, "abc"</td></tr>
</table>

<h3>Why Each Type Matters</h3>
<ul>
    <li><strong>Normal:</strong> Confirms program works for typical use</li>
    <li><strong>Boundary:</strong> Checks edges work correctly (common source of bugs)</li>
    <li><strong>Erroneous:</strong> Ensures program handles bad input gracefully</li>
</ul>

<h3>Test Table Example</h3>
<p>For a program that accepts ages 18-65:</p>
<table class="notes-table">
    <tr><th>Test #</th><th>Type</th><th>Input</th><th>Expected Output</th></tr>
    <tr><td>1</td><td>Normal</td><td>25</td><td>Accepted</td></tr>
    <tr><td>2</td><td>Normal</td><td>40</td><td>Accepted</td></tr>
    <tr><td>3</td><td>Boundary</td><td>18</td><td>Accepted (minimum)</td></tr>
    <tr><td>4</td><td>Boundary</td><td>65</td><td>Accepted (maximum)</td></tr>
    <tr><td>5</td><td>Boundary</td><td>17</td><td>Rejected (below min)</td></tr>
    <tr><td>6</td><td>Boundary</td><td>66</td><td>Rejected (above max)</td></tr>
    <tr><td>7</td><td>Erroneous</td><td>-5</td><td>Rejected (negative)</td></tr>
    <tr><td>8</td><td>Erroneous</td><td>"abc"</td><td>Rejected (not number)</td></tr>
</table>

<h3>Trace Tables</h3>
<p>Used to track variable values through program execution:</p>
<div class="example-box">
    <h4>Trace table for: total = 0; FOR i = 1 TO 3: total = total + i</h4>
    <table class="notes-table">
        <tr><th>Step</th><th>i</th><th>total</th></tr>
        <tr><td>Start</td><td>-</td><td>0</td></tr>
        <tr><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>2</td><td>2</td><td>3</td></tr>
        <tr><td>3</td><td>3</td><td>6</td></tr>
    </table>
</div>

<div class="tip-box">
    <strong>Paper 2 Tips:</strong>
    <ul>
        <li>Always include ALL THREE types of test data</li>
        <li>Boundary tests should include values just inside AND just outside the range</li>
        <li>Document expected vs actual results</li>
        <li>Use trace tables to find logic errors</li>
    </ul>
</div>
            `
        }
    },

    'data': {
        'Binary Numbers': {
            content: `
<h2>Binary Number System</h2>
<div class="definition-box">
    <strong>Binary:</strong> A base-2 number system using only two digits: 0 and 1. Computers use binary because electronic circuits have two states: ON (1) and OFF (0), like a light switch.
</div>

<h3>Why Binary?</h3>
<ul>
    <li><strong>Electronics:</strong> Circuits are either on or off - perfect for 0 and 1</li>
    <li><strong>Reliability:</strong> Easy to distinguish between two states (less error-prone than 10 voltage levels)</li>
    <li><strong>Simple logic:</strong> All operations can be built from basic AND, OR, NOT gates</li>
    <li><strong>Noise immunity:</strong> Small voltage fluctuations don't change 0 to 1</li>
</ul>

<h3>Place Values (MEMORIZE THIS!)</h3>
<p>Each position in binary is worth 2× the position to its right (powers of 2):</p>

<table class="notes-table">
    <tr><th>Position</th><td>7</td><td>6</td><td>5</td><td>4</td><td>3</td><td>2</td><td>1</td><td>0</td></tr>
    <tr><th>Place Value</th><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr>
    <tr><th>Power of 2</th><td>2⁷</td><td>2⁶</td><td>2⁵</td><td>2⁴</td><td>2³</td><td>2²</td><td>2¹</td><td>2⁰</td></tr>
</table>

<div class="tip-box">
    <strong>Memory trick:</strong> Learn the sequence: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024...<br>
    Each number is double the previous one!
</div>

<h3>Binary to Denary (Decimal) Conversion</h3>
<p>Add up the place values where there's a 1:</p>

<div class="example-box">
    <h4>Convert 10110101 to denary</h4>
<pre><code>Place values: 128  64  32  16   8   4   2   1
Binary:         1   0   1   1   0   1   0   1
                ↓       ↓   ↓       ↓       ↓
              128  +  32 + 16  +  4   +  1  = 181

Answer: 10110101 in binary = 181 in denary</code></pre>
</div>

<div class="example-box">
    <h4>Practice: Convert 01100110 to denary</h4>
<pre><code>Place values: 128  64  32  16   8   4   2   1
Binary:         0   1   1   0   0   1   1   0
                    ↓   ↓           ↓   ↓
                   64 + 32    +    4 + 2  = 102

Answer: 01100110 = 102</code></pre>
</div>

<h3>Denary to Binary Conversion</h3>
<p><strong>Method 1: Repeated Division by 2</strong></p>

<div class="example-box">
    <h4>Convert 45 to binary</h4>
<pre><code>45 ÷ 2 = 22 remainder 1  ↑
22 ÷ 2 = 11 remainder 0  │ Read remainders
11 ÷ 2 = 5  remainder 1  │ from bottom
5  ÷ 2 = 2  remainder 1  │ to top
2  ÷ 2 = 1  remainder 0  │
1  ÷ 2 = 0  remainder 1  ↓

Answer: 45 = 101101 in binary</code></pre>
</div>

<p><strong>Method 2: Place Values (Subtraction Method - FASTER!)</strong></p>
<div class="example-box">
    <h4>Convert 45 to binary using place values</h4>
<pre><code>Place values: 128  64  32  16   8   4   2   1

45 - 128 = -83 ✗ (128 doesn't fit, write 0)
45 - 64  = -19 ✗ (64 doesn't fit, write 0)
45 - 32  = 13  ✓ (32 fits! write 1, continue with 13)
13 - 16  = -3  ✗ (16 doesn't fit, write 0)
13 - 8   = 5   ✓ (8 fits! write 1, continue with 5)
5  - 4   = 1   ✓ (4 fits! write 1, continue with 1)
1  - 2   = -1  ✗ (2 doesn't fit, write 0)
1  - 1   = 0   ✓ (1 fits! write 1, done!)

Binary:       0   0   1   0   1   1   0   1
Answer: 45 = 00101101 in 8-bit binary</code></pre>
</div>

<h3>Key Terms</h3>
<table class="notes-table">
    <tr><th>Term</th><th>Definition</th><th>Example</th></tr>
    <tr><td><strong>Bit</strong></td><td>Single binary digit (0 or 1) - smallest unit</td><td>1</td></tr>
    <tr><td><strong>Nibble</strong></td><td>4 bits (half a byte)</td><td>1010</td></tr>
    <tr><td><strong>Byte</strong></td><td>8 bits - standard unit for storing a character</td><td>10101010</td></tr>
    <tr><td><strong>Kilobyte (KB)</strong></td><td>1,024 bytes (2¹⁰)</td><td>A short email</td></tr>
    <tr><td><strong>Megabyte (MB)</strong></td><td>1,024 KB (2²⁰ bytes)</td><td>An MP3 song</td></tr>
    <tr><td><strong>Gigabyte (GB)</strong></td><td>1,024 MB (2³⁰ bytes)</td><td>A movie file</td></tr>
    <tr><td><strong>Terabyte (TB)</strong></td><td>1,024 GB (2⁴⁰ bytes)</td><td>Large hard drive</td></tr>
</table>

<h3>Maximum Values - IMPORTANT FOR EXAMS!</h3>
<table class="notes-table">
    <tr><th>Bits</th><th>Maximum Value (Unsigned)</th><th>Range</th><th>Formula</th></tr>
    <tr><td>4 bits (nibble)</td><td>15</td><td>0 to 15</td><td>2⁴ - 1</td></tr>
    <tr><td>8 bits (byte)</td><td>255</td><td>0 to 255</td><td>2⁸ - 1</td></tr>
    <tr><td>16 bits</td><td>65,535</td><td>0 to 65,535</td><td>2¹⁶ - 1</td></tr>
    <tr><td>32 bits</td><td>4,294,967,295</td><td>0 to ~4 billion</td><td>2³² - 1</td></tr>
</table>

<div class="tip-box">
    <strong>Quick Formula:</strong> Maximum value for n bits = 2ⁿ - 1<br>
    Example: 8 bits = 2⁸ - 1 = 256 - 1 = 255
</div>

<h2>Two's Complement (Signed Binary)</h2>
<div class="definition-box">
    <strong>Two's Complement:</strong> A method for representing NEGATIVE numbers in binary. The leftmost bit (MSB - Most Significant Bit) indicates the sign: 0 = positive, 1 = negative.
</div>

<h3>Why Two's Complement?</h3>
<ul>
    <li>Allows representation of negative numbers</li>
    <li>Only ONE representation of zero (unlike sign-magnitude)</li>
    <li>Addition and subtraction work the same way as unsigned</li>
</ul>

<h3>Two's Complement Range</h3>
<table class="notes-table">
    <tr><th>Bits</th><th>Range</th><th>Min</th><th>Max</th></tr>
    <tr><td>4 bits</td><td>-8 to +7</td><td>1000 = -8</td><td>0111 = +7</td></tr>
    <tr><td>8 bits</td><td>-128 to +127</td><td>10000000 = -128</td><td>01111111 = +127</td></tr>
</table>

<h3>Converting Positive to Negative (Finding Two's Complement)</h3>
<p><strong>Method: Flip all bits, then add 1</strong></p>

<div class="example-box">
    <h4>Convert +5 to -5 in 8-bit two's complement</h4>
<pre><code>Step 1: Write +5 in binary
        +5 = 00000101

Step 2: Flip ALL bits (0→1, 1→0)
        00000101 → 11111010

Step 3: Add 1
        11111010
      +        1
        --------
        11111011

Answer: -5 = 11111011 in two's complement</code></pre>
</div>

<div class="example-box">
    <h4>Convert +35 to -35 in 8-bit two's complement</h4>
<pre><code>Step 1: +35 = 00100011
Step 2: Flip:  11011100
Step 3: Add 1: 11011101

Answer: -35 = 11011101</code></pre>
</div>

<h3>Reading Two's Complement Numbers</h3>
<p><strong>If MSB is 0:</strong> Read normally (it's positive)<br>
<strong>If MSB is 1:</strong> It's negative - flip and add 1 to find the magnitude</p>

<div class="example-box">
    <h4>What decimal number is 11110011 in two's complement?</h4>
<pre><code>MSB is 1, so it's NEGATIVE

Step 1: Flip all bits
        11110011 → 00001100

Step 2: Add 1
        00001100 + 1 = 00001101

Step 3: Convert to decimal
        00001101 = 8 + 4 + 1 = 13

Answer: 11110011 = -13</code></pre>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <p><strong>Try these yourself:</strong></p>
    <ol>
        <li>Convert 156 to binary</li>
        <li>Convert 10011100 to denary</li>
        <li>What is -20 in 8-bit two's complement?</li>
        <li>What decimal is 11101010 in two's complement?</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>156 = 10011100</li>
            <li>10011100 = 128 + 16 + 8 + 4 = 156</li>
            <li>+20 = 00010100, flip = 11101011, add 1 = 11101100</li>
            <li>Flip 11101010 = 00010101, add 1 = 00010110 = 22, so answer is -22</li>
        </ol>
    </details>
</div>

<div class="warning">
    <strong>⚠️ Common Exam Mistakes:</strong>
    <ul>
        <li>Forgetting to add 1 after flipping bits</li>
        <li>Not checking if the number should be negative (MSB = 1)</li>
        <li>Mixing up unsigned and two's complement ranges</li>
    </ul>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Always state if you're using unsigned or two's complement</li>
        <li>Check your answer by converting back</li>
        <li>In 8-bit two's complement: range is -128 to +127</li>
        <li>The most negative number in 8-bit is 10000000 = -128</li>
    </ul>
</div>
            `
        },
        'Hexadecimal': {
            content: `
<h2>Hexadecimal (Hex)</h2>
<div class="definition-box">
    <strong>Hexadecimal:</strong> A base-16 number system using digits 0-9 and letters A-F. It's used as a human-friendly shorthand for binary because each hex digit represents exactly 4 bits.
</div>

<h3>Hex Digits</h3>
<table class="notes-table">
    <tr><th>Decimal</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr>
    <tr><th>Hex</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr>
    <tr><th>Binary</th><td>0000</td><td>0001</td><td>0010</td><td>0011</td><td>0100</td><td>0101</td><td>0110</td><td>0111</td></tr>
</table>
<table class="notes-table">
    <tr><th>Decimal</th><td>8</td><td>9</td><td>10</td><td>11</td><td>12</td><td>13</td><td>14</td><td>15</td></tr>
    <tr><th>Hex</th><td>8</td><td>9</td><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F</td></tr>
    <tr><th>Binary</th><td>1000</td><td>1001</td><td>1010</td><td>1011</td><td>1100</td><td>1101</td><td>1110</td><td>1111</td></tr>
</table>

<h3>Why Use Hexadecimal?</h3>
<ul>
    <li><strong>Shorter:</strong> 1 hex digit = 4 bits, so FF is shorter than 11111111</li>
    <li><strong>Easier to read:</strong> Humans find A3F2 easier than 1010001111110010</li>
    <li><strong>Error reduction:</strong> Less chance of mistakes when reading/typing</li>
    <li><strong>Direct conversion:</strong> Easy to convert to/from binary</li>
</ul>

<h3>Common Uses of Hexadecimal</h3>
<ul>
    <li><strong>Color codes:</strong> #FF5733 (red=FF, green=57, blue=33)</li>
    <li><strong>MAC addresses:</strong> 00:1A:2B:3C:4D:5E</li>
    <li><strong>Memory addresses:</strong> 0x7FFF0000</li>
    <li><strong>Error codes:</strong> Error 0x80070005</li>
</ul>

<h3>Binary ↔ Hex Conversion</h3>
<p>Split binary into groups of 4 bits (nibbles), convert each group:</p>

<div class="example-box">
    <h4>Binary to Hex: 10101111</h4>
<pre><code>Step 1: Split into nibbles
        1010  1111

Step 2: Convert each nibble
        1010 = 10 = A
        1111 = 15 = F

Answer: 10101111 = AF</code></pre>
</div>

<div class="example-box">
    <h4>Hex to Binary: 3C</h4>
<pre><code>Step 1: Convert each hex digit to 4-bit binary
        3 = 0011
        C = 1100

Step 2: Combine
        3C = 0011 1100

Answer: 3C = 00111100</code></pre>
</div>

<h3>Hex ↔ Denary Conversion</h3>
<div class="example-box">
    <h4>Hex to Denary: 2F</h4>
<pre><code>Hex place values:  16¹  16⁰
                    ↓    ↓
                    2    F (F = 15)

Calculation: (2 × 16) + (15 × 1)
           = 32 + 15
           = 47

Answer: 2F = 47 in denary</code></pre>
</div>

<div class="example-box">
    <h4>Denary to Hex: 200</h4>
<pre><code>200 ÷ 16 = 12 remainder 8
12  ÷ 16 = 0  remainder 12 (C)

Read bottom to top: C8

Answer: 200 = C8 in hex</code></pre>
</div>

<h3>Color Codes Explained</h3>
<div class="example-box">
    <h4>Understanding #FF5733</h4>
<pre><code>#FF5733
 ││││││
 ││││└┴─ Blue:  33 = 51  (out of 255)
 ││└┴─── Green: 57 = 87  (out of 255)
 └┴───── Red:   FF = 255 (out of 255)

This color is mostly red, a bit of green, little blue = Orange!</code></pre>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Memorize hex A=10, B=11, C=12, D=13, E=14, F=15</li>
        <li>When converting binary to hex, pad with zeros to make groups of 4</li>
        <li>Each hex digit is exactly 4 bits - this makes conversion easy</li>
    </ul>
</div>
            `
        },
        'Binary Addition': {
            content: `
<h2>Binary Addition</h2>
<div class="definition-box">
    <strong>Binary Addition:</strong> Adding binary numbers using the same column method as denary, but with only 0 and 1. When the sum exceeds 1, we carry to the next column.
</div>

<h3>Binary Addition Rules - MEMORIZE THESE!</h3>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>Carry In</th><th>Sum</th><th>Carry Out</th></tr>
    <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td></tr>
    <tr><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td></tr>
    <tr><td>1</td><td>1</td><td>0</td><td>0</td><td>1</td></tr>
    <tr><td>0</td><td>0</td><td>1</td><td>1</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
</table>

<div class="tip-box">
    <strong>Simple Rules:</strong>
    <ul>
        <li>0 + 0 = 0</li>
        <li>0 + 1 = 1</li>
        <li>1 + 0 = 1</li>
        <li>1 + 1 = 10 (write 0, carry 1)</li>
        <li>1 + 1 + 1 = 11 (write 1, carry 1)</li>
    </ul>
</div>

<h3>Step-by-Step Method</h3>
<ol>
    <li>Write numbers aligned by the right (ones column)</li>
    <li>Start from the <strong>rightmost column</strong></li>
    <li>Add the digits plus any carry from the previous column</li>
    <li>Write down the sum digit; if sum ≥ 2, carry 1 to the next column</li>
    <li>Move left and repeat until done</li>
</ol>

<h3>Example 1: Simple Addition</h3>
<div class="example-box">
    <h4>Add 0101 (5) + 0011 (3)</h4>
<pre><code>Column:    4   3   2   1
           ↓   ↓   ↓   ↓
           0   1   0   1   (5)
         + 0   0   1   1   (3)
         ─────────────────
Carry:         1   1
         ─────────────────
           1   0   0   0   (8)

Working right to left:
• Column 1: 1 + 1 = 0, carry 1
• Column 2: 0 + 1 + carry(1) = 0, carry 1
• Column 3: 1 + 0 + carry(1) = 0, carry 1
• Column 4: 0 + 0 + carry(1) = 1

Check: 5 + 3 = 8 ✓</code></pre>
</div>

<h3>Example 2: Larger Numbers with Multiple Carries</h3>
<div class="example-box">
    <h4>Add 10110110 (182) + 01101001 (105)</h4>
<pre><code>         1 0 1 1 0 1 1 0   (182)
       + 0 1 1 0 1 0 0 1   (105)
       ─────────────────────
Carry: 1 1 1 1 1 1 1
       ─────────────────────
       1 0 0 0 1 1 1 1 1   (287)

Wait! This needs 9 bits, but we only have 8!
This is OVERFLOW - see below.</code></pre>
</div>

<h3>Example 3: 8-bit Addition (No Overflow)</h3>
<div class="example-box">
    <h4>Add 01100100 (100) + 00011001 (25)</h4>
<pre><code>         0 1 1 0 0 1 0 0   (100)
       + 0 0 0 1 1 0 0 1   (25)
       ─────────────────────
Carry:       1 1
       ─────────────────────
         0 1 1 1 1 1 0 1   (125)

Check: 100 + 25 = 125 ✓
This fits in 8 bits (max 255), so no overflow.</code></pre>
</div>

<h2>Overflow Errors - VERY IMPORTANT!</h2>
<div class="definition-box">
    <strong>Overflow:</strong> Occurs when the result of a calculation is too large to be stored in the available number of bits. The extra bit is lost, giving an incorrect result.
</div>

<h3>When Does Overflow Occur?</h3>
<table class="notes-table">
    <tr><th>Number of Bits</th><th>Maximum Unsigned Value</th><th>Overflow If Result Exceeds</th></tr>
    <tr><td>4 bits</td><td>15</td><td>15</td></tr>
    <tr><td>8 bits</td><td>255</td><td>255</td></tr>
    <tr><td>16 bits</td><td>65,535</td><td>65,535</td></tr>
</table>

<div class="example-box">
    <h4>Overflow Example 1: 4-bit (max 15)</h4>
<pre><code>Add 1100 (12) + 0110 (6)

      1 1 0 0   (12)
    + 0 1 1 0   (6)
    ─────────────
    1 0 0 1 0   (18 needs 5 bits!)

In 4-bit system: Result is 0010 (2) ← WRONG!
The leading 1 is lost.
12 + 6 should equal 18, but we get 2!

OVERFLOW has occurred!</code></pre>
</div>

<div class="example-box">
    <h4>Overflow Example 2: 8-bit (max 255)</h4>
<pre><code>Add 11111111 (255) + 00000001 (1)

      1 1 1 1 1 1 1 1   (255)
    + 0 0 0 0 0 0 0 1   (1)
    ───────────────────
    1 0 0 0 0 0 0 0 0   (256 needs 9 bits!)

In 8-bit system: Result is 00000000 (0) ← WRONG!
255 + 1 should equal 256, but we get 0!

OVERFLOW has occurred!</code></pre>
</div>

<div class="example-box">
    <h4>Overflow Example 3: 8-bit</h4>
<pre><code>Add 11000000 (192) + 01100000 (96)

      1 1 0 0 0 0 0 0   (192)
    + 0 1 1 0 0 0 0 0   (96)
    ───────────────────
    1 0 0 1 0 0 0 0 0   (288 needs 9 bits!)

In 8-bit: Result is 00100000 (32) ← WRONG!
192 + 96 = 288, but we get 32.

OVERFLOW - the 9th bit carrying 256 is lost!</code></pre>
</div>

<h3>How to Detect Overflow</h3>
<ul>
    <li><strong>Check the result:</strong> Is it smaller than either input? Overflow!</li>
    <li><strong>Check the carry:</strong> Is there a carry out of the last bit? Overflow!</li>
    <li><strong>Do the maths:</strong> Would the decimal result exceed maximum value? Overflow!</li>
</ul>

<h3>Real-World Consequences of Overflow</h3>
<div class="example-box">
    <p><strong>Ariane 5 Rocket (1996):</strong> A 64-bit number was converted to 16-bit, causing overflow. The rocket veered off course and self-destructed 37 seconds after launch. Cost: $370 million!</p>
    <p><strong>Pac-Man Kill Screen:</strong> Level counter stored in 8 bits. Level 256 causes overflow, corrupting the screen and making the game unplayable.</p>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <p><strong>Try these (8-bit):</strong></p>
    <ol>
        <li>Add 00110101 + 00101010</li>
        <li>Add 11001010 + 01010101</li>
        <li>Add 11110000 + 00010001</li>
        <li>Which of the above causes overflow?</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>00110101 (53) + 00101010 (42) = 01011111 (95) ✓</li>
            <li>11001010 (202) + 01010101 (85) = 100011111 → 00011111 (31) OVERFLOW! (should be 287)</li>
            <li>11110000 (240) + 00010001 (17) = 100000001 → 00000001 (1) OVERFLOW! (should be 257)</li>
            <li>Questions 2 and 3 cause overflow</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Always work right to left</li>
        <li>Show your carry row clearly</li>
        <li>Check your answer by converting to decimal</li>
        <li>State if overflow has occurred and why</li>
        <li>Remember: overflow = result too big for available bits</li>
    </ul>
</div>

<div class="warning">
    <strong>⚠️ Common Mistakes:</strong>
    <ul>
        <li>Forgetting to add the carry</li>
        <li>Working left to right instead of right to left</li>
        <li>Not recognizing when overflow has occurred</li>
        <li>Writing 2 instead of 10 (0 with carry)</li>
    </ul>
</div>
            `
        },
        'Binary Shifts': {
            content: `
<h2>Binary Shifts</h2>
<div class="definition-box">
    <strong>Binary Shift:</strong> Moving all bits left or right by a certain number of positions. This is a very fast way to multiply or divide by powers of 2.
</div>

<h3>Left Shift (Multiply)</h3>
<p>Shifting left by n positions <strong>multiplies</strong> by 2ⁿ</p>

<div class="example-box">
    <h4>Left shift 00001010 (10) by 1 position</h4>
<pre><code>Before: 0 0 0 0 1 0 1 0  = 10
             ← ← ← ← ← ← ← ←  (shift left)
After:  0 0 0 1 0 1 0 0  = 20

10 × 2 = 20 ✓</code></pre>
</div>

<div class="example-box">
    <h4>Left shift 00000101 (5) by 2 positions</h4>
<pre><code>Before: 0 0 0 0 0 1 0 1  = 5
After:  0 0 0 1 0 1 0 0  = 20

5 × 2² = 5 × 4 = 20 ✓</code></pre>
</div>

<h3>Right Shift (Divide)</h3>
<p>Shifting right by n positions <strong>divides</strong> by 2ⁿ (integer division)</p>

<div class="example-box">
    <h4>Right shift 00010100 (20) by 1 position</h4>
<pre><code>Before: 0 0 0 1 0 1 0 0  = 20
             → → → → → → → →  (shift right)
After:  0 0 0 0 1 0 1 0  = 10

20 ÷ 2 = 10 ✓</code></pre>
</div>

<div class="example-box">
    <h4>Right shift 00011000 (24) by 3 positions</h4>
<pre><code>Before: 0 0 0 1 1 0 0 0  = 24
After:  0 0 0 0 0 0 1 1  = 3

24 ÷ 2³ = 24 ÷ 8 = 3 ✓</code></pre>
</div>

<h3>Summary Table</h3>
<table class="notes-table">
    <tr><th>Shift</th><th>Direction</th><th>Effect</th><th>Example</th></tr>
    <tr><td>Left by 1</td><td>←</td><td>× 2</td><td>5 → 10</td></tr>
    <tr><td>Left by 2</td><td>← ←</td><td>× 4</td><td>5 → 20</td></tr>
    <tr><td>Left by 3</td><td>← ← ←</td><td>× 8</td><td>5 → 40</td></tr>
    <tr><td>Right by 1</td><td>→</td><td>÷ 2</td><td>20 → 10</td></tr>
    <tr><td>Right by 2</td><td>→ →</td><td>÷ 4</td><td>20 → 5</td></tr>
</table>

<p class="warning">⚠️ Right shift performs INTEGER division - remainders are lost. 7 >> 1 = 3 (not 3.5)</p>

<div class="tip-box">
    <strong>Why Use Shifts?</strong>
    <ul>
        <li>Much faster than multiplication/division</li>
        <li>Used in graphics, games, and low-level programming</li>
        <li>Left shift: bits that "fall off" the left are lost</li>
        <li>Right shift: bits that "fall off" the right are lost</li>
    </ul>
</div>
            `
        },
        'Encryption': {
            content: `
<h2>Encryption - Comprehensive Guide</h2>
<div class="definition-box">
    <strong>Encryption:</strong> The process of converting readable data (plaintext) into unreadable scrambled data (ciphertext) using an algorithm and a key. Only someone with the correct key can decrypt and read the original data.
</div>

<h3>Why Encryption Matters</h3>
<ul>
    <li><strong>Privacy:</strong> Protects personal communications and data</li>
    <li><strong>Security:</strong> Prevents unauthorized access to sensitive information</li>
    <li><strong>Integrity:</strong> Ensures data hasn't been tampered with</li>
    <li><strong>Authentication:</strong> Verifies the sender's identity</li>
    <li><strong>Compliance:</strong> Required by laws (GDPR, HIPAA) for certain data</li>
</ul>

<h3>Key Encryption Terms</h3>
<table class="notes-table">
    <tr><th>Term</th><th>Definition</th><th>Example</th></tr>
    <tr><td><strong>Plaintext</strong></td><td>Original readable message</td><td>"HELLO"</td></tr>
    <tr><td><strong>Ciphertext</strong></td><td>Encrypted (scrambled) message</td><td>"KHOOR"</td></tr>
    <tr><td><strong>Key</strong></td><td>Secret value used to encrypt/decrypt</td><td>3 (shift of 3)</td></tr>
    <tr><td><strong>Algorithm</strong></td><td>Method used for encryption</td><td>Caesar cipher, AES</td></tr>
    <tr><td><strong>Encryption</strong></td><td>Plaintext → Ciphertext</td><td>HELLO → KHOOR</td></tr>
    <tr><td><strong>Decryption</strong></td><td>Ciphertext → Plaintext</td><td>KHOOR → HELLO</td></tr>
</table>

<h2>Caesar Cipher - A Classic Example</h2>
<div class="definition-box">
    <strong>Caesar Cipher:</strong> A simple substitution cipher that shifts each letter by a fixed number of positions in the alphabet. Named after Julius Caesar who used it for military messages.
</div>

<div class="example-box">
    <h4>Caesar Cipher with Shift of 3</h4>
<pre><code>Alphabet:   A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
Shifted +3: D E F G H I J K L M N O P Q R S T U V W X Y Z A B C

Encrypting "HELLO":
H → K (H + 3)
E → H (E + 3)
L → O (L + 3)
L → O (L + 3)
O → R (O + 3)

Plaintext:  HELLO
Ciphertext: KHOOR

To decrypt, shift backwards by 3:
K → H, H → E, O → L, O → L, R → O = "HELLO"</code></pre>
</div>

<div class="example-box">
    <h4>Handling Wrap-Around</h4>
<pre><code>What happens when we encrypt 'X' with shift 3?

X → Y → Z → A (wraps around!)

So 'X' + 3 = 'A'
'Y' + 3 = 'B'  
'Z' + 3 = 'C'

Using ASCII: 
newChar = ((oldChar - 65 + shift) MOD 26) + 65

For 'X' (ASCII 88) with shift 3:
((88 - 65 + 3) MOD 26) + 65
= (26 MOD 26) + 65
= 0 + 65
= 65 = 'A' ✓</code></pre>
</div>

<h3>Caesar Cipher Algorithm</h3>
<pre><code class="language-plaintext"># Works on capital letters. Spaces and numbers stay the same.
FUNCTION caesarEncrypt (text, shift)
BEGIN FUNCTION
    SET alphabet TO 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    SET result TO ''

    FOR EACH character FROM text DO
        SET newCharacter TO character
        FOR i FROM 0 TO 25 DO
            IF alphabet[i] = character THEN
                # MOD 26 wraps round from Z back to A
                SET newCharacter TO alphabet[(i + shift) MOD 26]
            END IF
        END FOR
        SET result TO result &amp; newCharacter
    END FOREACH

    RETURN result
END FUNCTION

# Decrypting is shifting on by the rest of the alphabet
FUNCTION caesarDecrypt (text, shift)
BEGIN FUNCTION
    RETURN caesarEncrypt (text, 26 - shift)
END FUNCTION</code></pre>

<h3>Why Caesar Cipher is Weak</h3>
<ul>
    <li><strong>Only 25 possible keys:</strong> Can try all shifts 1-25 (brute force)</li>
    <li><strong>Frequency analysis:</strong> 'E' is most common letter in English - find the most common letter in ciphertext</li>
    <li><strong>Pattern preservation:</strong> Same letter always encrypts to same ciphertext</li>
    <li><strong>No key exchange security:</strong> Both parties need to know the shift</li>
</ul>

<h2>Modern Encryption - Symmetric vs Asymmetric</h2>

<h3>Symmetric Encryption</h3>
<div class="definition-box">
    <strong>Symmetric Encryption:</strong> Uses the SAME key for both encryption and decryption. Fast but requires secure key exchange.
</div>

<div class="example-box">
    <h4>How Symmetric Encryption Works</h4>
<pre><code>Alice wants to send a secret message to Bob:

1. Alice and Bob agree on a shared secret key (e.g., "MySecretKey123")
   
2. Alice encrypts: "Meet at noon" + Key → "X#9mK@pL2..."
   
3. Alice sends ciphertext to Bob
   
4. Bob decrypts: "X#9mK@pL2..." + Key → "Meet at noon"

Problem: How do Alice and Bob securely share the key?
If someone intercepts the key, they can read everything!</code></pre>
</div>

<table class="notes-table">
    <tr><th>Algorithm</th><th>Key Size</th><th>Use Case</th><th>Notes</th></tr>
    <tr><td><strong>AES</strong></td><td>128/192/256 bits</td><td>File encryption, VPNs, HTTPS</td><td>Current gold standard</td></tr>
    <tr><td><strong>DES</strong></td><td>56 bits</td><td>Legacy systems</td><td>Obsolete - too weak</td></tr>
    <tr><td><strong>3DES</strong></td><td>168 bits</td><td>Banking</td><td>Being phased out</td></tr>
</table>

<h3>Asymmetric Encryption (Public Key Cryptography)</h3>
<div class="definition-box">
    <strong>Asymmetric Encryption:</strong> Uses TWO different keys - a public key for encryption and a private key for decryption. Solves the key exchange problem.
</div>

<div class="example-box">
    <h4>How Asymmetric Encryption Works</h4>
<pre><code>1. Bob generates a KEY PAIR:
   - Public key (shared openly): 🔓
   - Private key (kept secret): 🔐
   
2. Bob publishes his public key 🔓 (anyone can see it)

3. Alice encrypts message using Bob's PUBLIC key:
   "Meet at noon" + 🔓 → "X#9mK@pL2..."
   
4. Alice sends ciphertext to Bob

5. Bob decrypts using his PRIVATE key:
   "X#9mK@pL2..." + 🔐 → "Meet at noon"

Key insight: 
- Public key can ONLY encrypt
- Private key can ONLY decrypt
- Even if attacker has the public key, they CANNOT decrypt!</code></pre>
</div>

<table class="notes-table">
    <tr><th>Algorithm</th><th>Key Size</th><th>Use Case</th><th>Notes</th></tr>
    <tr><td><strong>RSA</strong></td><td>2048-4096 bits</td><td>HTTPS, digital signatures, email</td><td>Most widely used</td></tr>
    <tr><td><strong>ECC</strong></td><td>256-384 bits</td><td>Mobile devices, cryptocurrency</td><td>Same security, smaller keys</td></tr>
</table>

<h3>Symmetric vs Asymmetric Comparison</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>Symmetric</th><th>Asymmetric</th></tr>
    <tr><td><strong>Keys</strong></td><td>One shared key</td><td>Public + Private key pair</td></tr>
    <tr><td><strong>Speed</strong></td><td>Very fast</td><td>Slow (100-1000x slower)</td></tr>
    <tr><td><strong>Key exchange</strong></td><td>Difficult (must be secret)</td><td>Easy (public key is public)</td></tr>
    <tr><td><strong>Key size</strong></td><td>128-256 bits</td><td>2048-4096 bits</td></tr>
    <tr><td><strong>Best for</strong></td><td>Encrypting large data</td><td>Key exchange, digital signatures</td></tr>
</table>

<h3>How HTTPS Uses Both</h3>
<div class="example-box">
    <h4>HTTPS: The Best of Both Worlds</h4>
<pre><code>When you visit https://bank.com:

1. ASYMMETRIC: Your browser gets bank's public key (in certificate)
   
2. SYMMETRIC: Browser generates random session key (fast AES key)
   
3. ASYMMETRIC: Browser encrypts session key with bank's public key
   → Sends to bank
   
4. Bank decrypts session key with its private key

5. SYMMETRIC: All further communication uses fast AES encryption
   with the shared session key

Why? Asymmetric is too slow for bulk data.
Use asymmetric to securely share a symmetric key,
then use symmetric for speed!</code></pre>
</div>

<h2>Hashing (Not Encryption!)</h2>
<div class="definition-box">
    <strong>Hashing:</strong> A ONE-WAY function that converts input into a fixed-length string (hash). Unlike encryption, hashing CANNOT be reversed - you can't get the original from the hash.
</div>

<div class="example-box">
    <h4>Hashing Examples</h4>
<pre><code>Input: "password123"
MD5 hash: 482c811da5d5b4bc6d497ffa98491e38
SHA-256: ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f

Input: "password124" (just one character different!)
MD5 hash: 9e60f65c01e371a72fb006df60d1b7f8
SHA-256: 5f78c33274e43fa9de5659265c1d917e25c03722dcb0b8d27db8d5feaa813953

Notice: Completely different output for tiny input change!</code></pre>
</div>

<h3>Uses of Hashing</h3>
<ul>
    <li><strong>Password storage:</strong> Store hash, not actual password</li>
    <li><strong>Data integrity:</strong> Verify files haven't been modified</li>
    <li><strong>Digital signatures:</strong> Sign the hash, not the whole document</li>
    <li><strong>Checksums:</strong> Verify download integrity</li>
</ul>

<h3>Practice Questions</h3>
<div class="example-box">
    <ol>
        <li>Encrypt "ATTACK" using Caesar cipher with shift 5.</li>
        <li>Decrypt "WKLV" using Caesar cipher (shift 3).</li>
        <li>Why is asymmetric encryption used in HTTPS but not for the entire session?</li>
        <li>What is the difference between encryption and hashing?</li>
        <li>A company stores user passwords. Should they encrypt or hash them? Why?</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>A→F, T→Y, T→Y, A→F, C→H, K→P = "FYYFHP"</li>
            <li>W→T, K→H, L→I, V→S = "THIS"</li>
            <li>Asymmetric is too slow for bulk data. HTTPS uses asymmetric encryption only to securely exchange a symmetric key, then uses fast symmetric encryption for all data.</li>
            <li>Encryption is reversible (can decrypt with key). Hashing is one-way (cannot recover original from hash).</li>
            <li>HASH them. If the database is breached, attackers only get hashes, not actual passwords. With encryption, if the key is stolen, all passwords are exposed.</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know Caesar cipher encryption AND decryption</li>
        <li>Remember: Symmetric = same key, Asymmetric = key pair</li>
        <li>Asymmetric is slower but solves key exchange</li>
        <li>Hashing is ONE-WAY - not encryption!</li>
        <li>Passwords should be hashed, not encrypted</li>
    </ul>
</div>
            `
        },

        'Images': {
            content: `
<h2>Image Representation</h2>
<div class="definition-box">
    <strong>Bitmap Image:</strong> A digital image made up of a grid of tiny squares called pixels (picture elements). Each pixel stores color information as binary data. The image is essentially a map of bits.
</div>

<h3>Key Terms - Learn These Definitions!</h3>
<table class="notes-table">
    <tr><th>Term</th><th>Definition</th><th>Example</th></tr>
    <tr><td><strong>Pixel</strong></td><td>Smallest single point in an image - one colored square</td><td>A single dot of color</td></tr>
    <tr><td><strong>Resolution</strong></td><td>Total number of pixels (Width × Height)</td><td>1920 × 1080 = 2,073,600 pixels</td></tr>
    <tr><td><strong>Color Depth</strong></td><td>Number of bits used to represent each pixel's color</td><td>24-bit = 16.7 million colors</td></tr>
    <tr><td><strong>Metadata</strong></td><td>Additional information stored about the image</td><td>Date taken, camera model, GPS location</td></tr>
</table>

<h3>Resolution Explained</h3>
<p>Resolution determines how much detail an image can show:</p>
<table class="notes-table">
    <tr><th>Resolution</th><th>Name</th><th>Total Pixels</th><th>Use</th></tr>
    <tr><td>640 × 480</td><td>VGA</td><td>307,200</td><td>Old monitors, low quality</td></tr>
    <tr><td>1280 × 720</td><td>HD (720p)</td><td>921,600</td><td>Web videos</td></tr>
    <tr><td>1920 × 1080</td><td>Full HD (1080p)</td><td>2,073,600</td><td>TVs, monitors</td></tr>
    <tr><td>3840 × 2160</td><td>4K UHD</td><td>8,294,400</td><td>High-end TVs</td></tr>
    <tr><td>4032 × 3024</td><td>12 MP</td><td>12,192,768</td><td>Smartphone cameras</td></tr>
</table>

<h3>Color Depth Explained</h3>
<p>More bits per pixel = more possible colors:</p>
<table class="notes-table">
    <tr><th>Color Depth</th><th>Colors Available</th><th>Calculation</th><th>Use Case</th></tr>
    <tr><td>1-bit</td><td>2 (black & white)</td><td>2¹ = 2</td><td>Simple line drawings, fax</td></tr>
    <tr><td>4-bit</td><td>16</td><td>2⁴ = 16</td><td>Early computer graphics</td></tr>
    <tr><td>8-bit</td><td>256</td><td>2⁸ = 256</td><td>GIFs, simple graphics</td></tr>
    <tr><td>16-bit</td><td>65,536</td><td>2¹⁶ = 65,536</td><td>High Color displays</td></tr>
    <tr><td>24-bit</td><td>16,777,216</td><td>2²⁴ = 16.7M</td><td>True Color - photos</td></tr>
    <tr><td>32-bit</td><td>16.7M + transparency</td><td>24-bit + 8-bit alpha</td><td>Graphics with transparency</td></tr>
</table>

<h2>FILE SIZE CALCULATIONS - EXAM ESSENTIAL!</h2>

<div class="definition-box">
    <strong>Formula:</strong><br>
    <strong>File Size (bits) = Width × Height × Color Depth</strong><br><br>
    <strong>File Size (bytes) = (Width × Height × Color Depth) ÷ 8</strong>
</div>

<h3>Unit Conversions - MEMORIZE!</h3>
<table class="notes-table">
    <tr><th>Conversion</th><th>Value</th></tr>
    <tr><td>8 bits</td><td>= 1 byte</td></tr>
    <tr><td>1024 bytes</td><td>= 1 Kilobyte (KB)</td></tr>
    <tr><td>1024 KB</td><td>= 1 Megabyte (MB)</td></tr>
    <tr><td>1024 MB</td><td>= 1 Gigabyte (GB)</td></tr>
</table>

<h3>Worked Example 1 - FULL WORKING</h3>
<div class="example-box">
    <h4>Calculate the file size of an 800×600 image with 24-bit color depth</h4>
<pre><code><strong>Step 1: Calculate total pixels</strong>
Total pixels = Width × Height
             = 800 × 600
             = 480,000 pixels

<strong>Step 2: Calculate size in bits</strong>
Size in bits = Total pixels × Color depth
             = 480,000 × 24
             = 11,520,000 bits

<strong>Step 3: Convert bits to bytes</strong>
Size in bytes = 11,520,000 ÷ 8
              = 1,440,000 bytes

<strong>Step 4: Convert bytes to KB</strong>
Size in KB = 1,440,000 ÷ 1024
           = 1,406.25 KB

<strong>Step 5: Convert KB to MB</strong>
Size in MB = 1,406.25 ÷ 1024
           = 1.373 MB (approximately 1.37 MB)

<strong>Answer: The image file size is approximately 1.37 MB (uncompressed)</strong></code></pre>
</div>

<h3>Worked Example 2</h3>
<div class="example-box">
    <h4>Calculate the file size of a 1920×1080 image with 32-bit color</h4>
<pre><code>Step 1: Total pixels = 1920 × 1080 = 2,073,600 pixels

Step 2: Size in bits = 2,073,600 × 32 = 66,355,200 bits

Step 3: Size in bytes = 66,355,200 ÷ 8 = 8,294,400 bytes

Step 4: Size in KB = 8,294,400 ÷ 1024 = 8,100 KB

Step 5: Size in MB = 8,100 ÷ 1024 = 7.91 MB

<strong>Answer: Approximately 7.91 MB</strong></code></pre>
</div>

<h3>Worked Example 3 - Small Image</h3>
<div class="example-box">
    <h4>Calculate the file size of a 100×100 image with 8-bit color</h4>
<pre><code>Total pixels = 100 × 100 = 10,000 pixels
Size in bits = 10,000 × 8 = 80,000 bits
Size in bytes = 80,000 ÷ 8 = 10,000 bytes
Size in KB = 10,000 ÷ 1024 = 9.77 KB

<strong>Answer: Approximately 9.77 KB</strong></code></pre>
</div>

<h3>24-bit True Color Explained</h3>
<p>Each pixel uses 24 bits: 8 bits for Red, 8 bits for Green, 8 bits for Blue (RGB).</p>

<div class="example-box">
    <h4>How 24-bit color works</h4>
<pre><code>24 bits per pixel:
┌────────────┬────────────┬────────────┐
│  8 bits    │   8 bits   │   8 bits   │
│   RED      │   GREEN    │   BLUE     │
│  0-255     │   0-255    │   0-255    │
└────────────┴────────────┴────────────┘

Color Examples:
Pure Red:    R=255, G=0,   B=0   → Hex: #FF0000
Pure Green:  R=0,   G=255, B=0   → Hex: #00FF00
Pure Blue:   R=0,   G=0,   B=255 → Hex: #0000FF
White:       R=255, G=255, B=255 → Hex: #FFFFFF
Black:       R=0,   G=0,   B=0   → Hex: #000000
Yellow:      R=255, G=255, B=0   → Hex: #FFFF00
Orange:      R=255, G=128, B=0   → Hex: #FF8000</code></pre>
</div>

<h3>Quality vs File Size Trade-off</h3>
<table class="notes-table">
    <tr><th>Change</th><th>Effect on Quality</th><th>Effect on File Size</th></tr>
    <tr><td>↑ Resolution</td><td>Better - more detail, sharper</td><td>LARGER file</td></tr>
    <tr><td>↓ Resolution</td><td>Worse - less detail, pixelated</td><td>Smaller file</td></tr>
    <tr><td>↑ Color Depth</td><td>Better - more colors, smoother gradients</td><td>LARGER file</td></tr>
    <tr><td>↓ Color Depth</td><td>Worse - fewer colors, banding</td><td>Smaller file</td></tr>
</table>

<h3>Practice Questions</h3>
<div class="example-box">
    <p><strong>Calculate the file sizes:</strong></p>
    <ol>
        <li>400 × 300 pixels, 8-bit color</li>
        <li>1024 × 768 pixels, 24-bit color</li>
        <li>3000 × 2000 pixels, 16-bit color</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>400 × 300 × 8 = 960,000 bits = 120,000 bytes = 117.19 KB</li>
            <li>1024 × 768 × 24 = 18,874,368 bits = 2,359,296 bytes = 2,304 KB = 2.25 MB</li>
            <li>3000 × 2000 × 16 = 96,000,000 bits = 12,000,000 bytes = 11,718.75 KB = 11.44 MB</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>ALWAYS show your working step by step</li>
        <li>Remember: 8 bits = 1 byte, 1024 bytes = 1 KB, 1024 KB = 1 MB</li>
        <li>File size formula gives UNCOMPRESSED size - actual files may be smaller due to compression</li>
        <li>Double the resolution = 4× the file size (because both width AND height double)</li>
        <li>If asked about metadata, mention it adds to file size but is usually small</li>
    </ul>
</div>

<div class="warning">
    <strong>⚠️ Common Mistakes:</strong>
    <ul>
        <li>Forgetting to divide by 8 when converting bits to bytes</li>
        <li>Using 1000 instead of 1024 for KB/MB conversions</li>
        <li>Not showing working (even if answer is correct)</li>
        <li>Confusing color depth (bits per pixel) with total colors (2^bits)</li>
    </ul>
</div>
            `
        },
        'Sound': {
            content: `
<h2>Sound Representation</h2>
<div class="definition-box">
    <strong>Digital Sound:</strong> Analog sound waves converted to digital data through sampling - measuring the wave's amplitude at regular intervals and storing each measurement as a binary number.
</div>

<h3>Analog vs Digital Sound</h3>
<table class="notes-table">
    <tr><th>Analog Sound</th><th>Digital Sound</th></tr>
    <tr><td>Continuous wave</td><td>Discrete samples (snapshots)</td></tr>
    <tr><td>Natural sound</td><td>Approximation of original</td></tr>
    <tr><td>Degrades when copied</td><td>Perfect copies possible</td></tr>
    <tr><td>Vinyl records, cassettes</td><td>CDs, MP3s, streaming</td></tr>
</table>

<h3>How Sound is Digitized (ADC - Analog to Digital Conversion)</h3>
<ol>
    <li><strong>Sound wave</strong> enters a microphone (analog signal)</li>
    <li>Wave is <strong>sampled</strong> at regular intervals (e.g., 44,100 times per second)</li>
    <li>Each sample's <strong>amplitude is measured</strong> (height of wave)</li>
    <li>Amplitude is <strong>quantized</strong> (rounded to nearest level based on bit depth)</li>
    <li>Each value is converted to a <strong>binary number</strong></li>
    <li>Binary values are <strong>stored</strong> in sequence</li>
</ol>

<h3>Key Terms - MEMORIZE THESE!</h3>
<table class="notes-table">
    <tr><th>Term</th><th>Definition</th><th>Unit</th><th>Typical Values</th></tr>
    <tr><td><strong>Sample Rate</strong></td><td>Number of samples taken per second</td><td>Hz (Hertz)</td><td>CD: 44,100 Hz</td></tr>
    <tr><td><strong>Bit Depth</strong></td><td>Number of bits used for each sample</td><td>bits</td><td>CD: 16-bit</td></tr>
    <tr><td><strong>Bit Rate</strong></td><td>Amount of data processed per second</td><td>kbps</td><td>MP3: 128-320 kbps</td></tr>
    <tr><td><strong>Channels</strong></td><td>Number of separate audio tracks</td><td>-</td><td>1=Mono, 2=Stereo</td></tr>
</table>

<h3>Sample Rate (Sampling Frequency)</h3>
<p>How often we take a "snapshot" of the sound wave. Higher = better quality.</p>

<div class="example-box">
    <h4>Common Sample Rates</h4>
    <table class="notes-table">
        <tr><th>Sample Rate</th><th>Quality</th><th>Use</th></tr>
        <tr><td>8,000 Hz (8 kHz)</td><td>Very low</td><td>Telephone, voice calls</td></tr>
        <tr><td>22,050 Hz (22 kHz)</td><td>Low-Medium</td><td>AM Radio quality</td></tr>
        <tr><td>44,100 Hz (44.1 kHz)</td><td>High (CD quality)</td><td>Music CDs, standard audio</td></tr>
        <tr><td>48,000 Hz (48 kHz)</td><td>High</td><td>DVD, professional video</td></tr>
        <tr><td>96,000 Hz (96 kHz)</td><td>Very High</td><td>High-resolution audio, studios</td></tr>
    </table>
</div>

<div class="tip-box">
    <strong>Nyquist Theorem:</strong> Sample rate must be at least TWICE the highest frequency you want to capture.<br>
    Human hearing: up to ~20,000 Hz (20 kHz)<br>
    Therefore: 44,100 Hz captures everything humans can hear (44,100 > 2 × 20,000)
</div>

<h3>Bit Depth (Sample Resolution)</h3>
<p>How precisely each sample measures the amplitude. More bits = more accurate.</p>

<div class="example-box">
    <h4>Bit Depth Comparison</h4>
    <table class="notes-table">
        <tr><th>Bit Depth</th><th>Amplitude Levels</th><th>Quality</th><th>Use</th></tr>
        <tr><td>8-bit</td><td>256 (2⁸)</td><td>Lo-fi, noisy</td><td>Retro games, voice</td></tr>
        <tr><td>16-bit</td><td>65,536 (2¹⁶)</td><td>CD quality</td><td>Standard music</td></tr>
        <tr><td>24-bit</td><td>16,777,216 (2²⁴)</td><td>Professional</td><td>Studio recording</td></tr>
        <tr><td>32-bit</td><td>4+ billion (2³²)</td><td>Ultra-high</td><td>Professional mixing</td></tr>
    </table>
</div>

<h2>SOUND FILE SIZE CALCULATIONS - EXAM ESSENTIAL!</h2>

<div class="definition-box">
    <strong>Formula:</strong><br>
    <strong>File Size (bits) = Sample Rate × Bit Depth × Channels × Duration (seconds)</strong><br><br>
    <strong>File Size (bytes) = (Sample Rate × Bit Depth × Channels × Duration) ÷ 8</strong>
</div>

<h3>Worked Example 1 - CD Quality Audio</h3>
<div class="example-box">
    <h4>Calculate file size for 30 seconds of CD-quality stereo audio</h4>
<pre><code>Given information:
• Sample rate = 44,100 Hz (CD quality)
• Bit depth = 16 bits (CD quality)
• Channels = 2 (stereo)
• Duration = 30 seconds

<strong>Step 1: Apply the formula</strong>
File size (bits) = Sample Rate × Bit Depth × Channels × Duration
                 = 44,100 × 16 × 2 × 30
                 = 42,336,000 bits

<strong>Step 2: Convert bits to bytes</strong>
File size (bytes) = 42,336,000 ÷ 8
                  = 5,292,000 bytes

<strong>Step 3: Convert bytes to KB</strong>
File size (KB) = 5,292,000 ÷ 1024
               = 5,167.97 KB

<strong>Step 4: Convert KB to MB</strong>
File size (MB) = 5,167.97 ÷ 1024
               = 5.05 MB

<strong>Answer: Approximately 5.05 MB (uncompressed)</strong></code></pre>
</div>

<h3>Worked Example 2 - Phone Call Quality</h3>
<div class="example-box">
    <h4>Calculate file size for 60 seconds of telephone quality mono audio</h4>
<pre><code>Given:
• Sample rate = 8,000 Hz
• Bit depth = 8 bits
• Channels = 1 (mono)
• Duration = 60 seconds

File size (bits) = 8,000 × 8 × 1 × 60
                 = 3,840,000 bits

File size (bytes) = 3,840,000 ÷ 8 = 480,000 bytes

File size (KB) = 480,000 ÷ 1024 = 468.75 KB

<strong>Answer: Approximately 469 KB</strong>

Compare: Same 60 seconds in CD quality stereo would be:
44,100 × 16 × 2 × 60 = 84,672,000 bits = 10.1 MB
That's over 20 times larger!</code></pre>
</div>

<h3>Worked Example 3 - Professional Audio</h3>
<div class="example-box">
    <h4>Calculate file size for a 3-minute song at 48 kHz, 24-bit, stereo</h4>
<pre><code>Given:
• Sample rate = 48,000 Hz
• Bit depth = 24 bits
• Channels = 2 (stereo)
• Duration = 3 minutes = 180 seconds

File size (bits) = 48,000 × 24 × 2 × 180
                 = 414,720,000 bits

File size (bytes) = 414,720,000 ÷ 8 = 51,840,000 bytes

File size (KB) = 51,840,000 ÷ 1024 = 50,625 KB

File size (MB) = 50,625 ÷ 1024 = 49.44 MB

<strong>Answer: Approximately 49.44 MB (uncompressed)</strong>

Note: This is why MP3 compression exists!
An MP3 of this song would be around 3-5 MB.</code></pre>
</div>

<h3>Quality vs File Size Trade-off</h3>
<table class="notes-table">
    <tr><th>Change</th><th>Effect on Quality</th><th>Effect on File Size</th></tr>
    <tr><td>↑ Sample Rate</td><td>Better - captures higher frequencies</td><td>LARGER file</td></tr>
    <tr><td>↓ Sample Rate</td><td>Worse - sounds muffled</td><td>Smaller file</td></tr>
    <tr><td>↑ Bit Depth</td><td>Better - more accurate amplitude</td><td>LARGER file</td></tr>
    <tr><td>↓ Bit Depth</td><td>Worse - more noise, less dynamic range</td><td>Smaller file</td></tr>
    <tr><td>Stereo → Mono</td><td>Worse - no spatial sound</td><td>HALF the size</td></tr>
</table>

<h3>Practice Questions</h3>
<div class="example-box">
    <p><strong>Calculate the file sizes:</strong></p>
    <ol>
        <li>20 seconds of audio at 22,050 Hz, 8-bit, mono</li>
        <li>45 seconds of audio at 44,100 Hz, 16-bit, stereo</li>
        <li>2 minutes of audio at 48,000 Hz, 16-bit, mono</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>22,050 × 8 × 1 × 20 = 3,528,000 bits = 441,000 bytes = 430.66 KB</li>
            <li>44,100 × 16 × 2 × 45 = 63,504,000 bits = 7,938,000 bytes = 7,752.93 KB = 7.57 MB</li>
            <li>48,000 × 16 × 1 × 120 = 92,160,000 bits = 11,520,000 bytes = 11,250 KB = 10.99 MB</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>ALWAYS show full working - even partial working can get marks</li>
        <li>Remember: stereo = 2 channels, mono = 1 channel</li>
        <li>CD quality = 44,100 Hz, 16-bit, stereo (memorize this!)</li>
        <li>Convert minutes to seconds before calculating</li>
        <li>These calculations give UNCOMPRESSED sizes - actual MP3s are much smaller</li>
    </ul>
</div>

<div class="warning">
    <strong>⚠️ Common Mistakes:</strong>
    <ul>
        <li>Forgetting to multiply by number of channels (stereo = ×2)</li>
        <li>Forgetting to convert minutes to seconds</li>
        <li>Dividing by 1000 instead of 1024 for KB/MB</li>
        <li>Confusing sample rate (Hz) with bit rate (kbps)</li>
    </ul>
</div>
            `
        },
        'Compression': {
            content: `
<h2>Compression - Comprehensive Guide</h2>
<div class="definition-box">
    <strong>Compression:</strong> The process of reducing file size by encoding data more efficiently. Compressed files take up less storage space and transfer faster over networks.
</div>

<h3>Why Compress?</h3>
<ul>
    <li><strong>Save storage:</strong> Fit more files on a device (a 4GB movie → 1.5GB)</li>
    <li><strong>Faster transfers:</strong> Quicker downloads and uploads</li>
    <li><strong>Reduce bandwidth:</strong> Use less internet data</li>
    <li><strong>Faster streaming:</strong> Video/music streams without buffering</li>
    <li><strong>Email attachments:</strong> Stay within size limits</li>
</ul>

<h2>Two Types of Compression</h2>

<h3>1. Lossy Compression</h3>
<div class="definition-box">
    <strong>Lossy:</strong> Permanently removes some data that humans are less likely to notice. The original CANNOT be perfectly restored.
</div>

<table class="notes-table">
    <tr><th>Format</th><th>Type</th><th>How It Works</th><th>Typical Reduction</th></tr>
    <tr><td><strong>JPEG</strong></td><td>Images</td><td>Removes fine color details, averages similar colors</td><td>80-95%</td></tr>
    <tr><td><strong>MP3</strong></td><td>Audio</td><td>Removes frequencies humans can't easily hear</td><td>70-90%</td></tr>
    <tr><td><strong>MP4/H.264</strong></td><td>Video</td><td>Stores only changes between frames</td><td>90-98%</td></tr>
    <tr><td><strong>AAC</strong></td><td>Audio</td><td>More efficient than MP3, used in iTunes</td><td>75-90%</td></tr>
</table>

<div class="example-box">
    <h4>JPEG Compression - Practical Example</h4>
<pre><code>Original photo: 24MB (RAW from camera)
      ↓
JPEG Quality 100%: 8MB (minimal loss, hard to see)
      ↓
JPEG Quality 80%: 2MB (slight loss, acceptable for web)
      ↓
JPEG Quality 50%: 500KB (visible artifacts, small file)
      ↓
JPEG Quality 10%: 80KB (very blocky, unusable for printing)</code></pre>
    <p>Lower quality = smaller file = more data permanently lost</p>
</div>

<div class="example-box">
    <h4>MP3 Bit Rate Comparison</h4>
    <table class="notes-table">
        <tr><th>Bit Rate</th><th>File Size (3 min song)</th><th>Quality</th></tr>
        <tr><td>320 kbps</td><td>~7 MB</td><td>Near CD quality</td></tr>
        <tr><td>192 kbps</td><td>~4 MB</td><td>Good quality</td></tr>
        <tr><td>128 kbps</td><td>~3 MB</td><td>Acceptable quality</td></tr>
        <tr><td>64 kbps</td><td>~1.5 MB</td><td>Noticeable quality loss</td></tr>
    </table>
</div>

<h3>2. Lossless Compression</h3>
<div class="definition-box">
    <strong>Lossless:</strong> Reduces file size WITHOUT losing any data. The original CAN be perfectly restored.
</div>

<table class="notes-table">
    <tr><th>Format</th><th>Type</th><th>How It Works</th><th>Typical Reduction</th></tr>
    <tr><td><strong>PNG</strong></td><td>Images</td><td>Finds patterns, stores references</td><td>20-50%</td></tr>
    <tr><td><strong>ZIP/RAR</strong></td><td>Any files</td><td>Dictionary-based compression</td><td>40-80%</td></tr>
    <tr><td><strong>FLAC</strong></td><td>Audio</td><td>Lossless audio codec</td><td>40-60%</td></tr>
    <tr><td><strong>GIF</strong></td><td>Images</td><td>Limited to 256 colors, patterns</td><td>50-70%</td></tr>
</table>

<h3>Lossless Compression Techniques</h3>

<h4>1. Run-Length Encoding (RLE)</h4>
<p>Replaces consecutive repeated values with a count and the value.</p>

<div class="example-box">
    <h4>RLE Example</h4>
<pre><code>Original:    AAAABBBCCDDDDDD
Encoded:     4A3B2C6D

Original:    15 characters
Compressed:  8 characters
Reduction:   47% smaller!

How it works:
AAAA → 4A (4 occurrences of A)
BBB  → 3B (3 occurrences of B)
CC   → 2C (2 occurrences of C)
DDDDDD → 6D (6 occurrences of D)</code></pre>
</div>

<div class="example-box">
    <h4>RLE for Images (Black & White)</h4>
<pre><code>Image row (W=white, B=black):
WWWWWWWBBBWWWWWBBBBBBBB

RLE encoded:
7W3B5W8B

Perfect for simple graphics with large areas of same color.
NOT effective for photos (too many color variations).</code></pre>
</div>

<h4>2. Dictionary-Based Compression (Used in ZIP)</h4>
<p>Builds a dictionary of repeated patterns and replaces them with shorter codes.</p>

<div class="example-box">
    <h4>Dictionary Compression Example</h4>
<pre><code>Original text:
"the cat sat on the mat and the cat ate the rat"

Dictionary built:
1 = "the "
2 = "cat "
3 = "at "

Compressed:
"1 2s3on 1m3and 12ate 1r3"

Repeated phrases replaced with short codes!</code></pre>
</div>

<h4>3. Huffman Coding</h4>
<p>Uses shorter codes for more frequent characters, longer codes for rare ones.</p>

<div class="example-box">
    <h4>Huffman Coding Example</h4>
<pre><code>Text: "AAAAAABBBCCCD"

Character frequency:
A: 6 times (most common)
B: 3 times
C: 3 times
D: 1 time (least common)

Standard ASCII: Each character = 8 bits
Total: 13 × 8 = 104 bits

Huffman codes:
A = 0      (1 bit - most common)
B = 10     (2 bits)
C = 110    (3 bits)
D = 111    (3 bits - least common)

Encoded: 000000 101010 110110110 111
Total: 6 + 6 + 9 + 3 = 24 bits

Compression: 104 bits → 24 bits = 77% smaller!</code></pre>
</div>

<h3>Comparison: Lossy vs Lossless</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>Lossy</th><th>Lossless</th></tr>
    <tr><td><strong>Quality</strong></td><td>Some permanent loss</td><td>Perfect - no loss</td></tr>
    <tr><td><strong>File size</strong></td><td>Much smaller (80-95%)</td><td>Moderately smaller (40-70%)</td></tr>
    <tr><td><strong>Reversible?</strong></td><td>NO - original lost forever</td><td>YES - can restore original</td></tr>
    <tr><td><strong>Best for</strong></td><td>Photos, music, video</td><td>Text, code, important originals</td></tr>
    <tr><td><strong>Repeated compression</strong></td><td>Quality degrades further</td><td>No additional loss</td></tr>
</table>

<h3>When to Use Each Type</h3>
<div class="info-box">
    <h4>Use Lossy When:</h4>
    <ul>
        <li>Sharing photos on social media</li>
        <li>Streaming music or video</li>
        <li>Storage space is critical</li>
        <li>Perfect quality isn't essential</li>
    </ul>
    
    <h4>Use Lossless When:</h4>
    <ul>
        <li>Archiving important documents</li>
        <li>Storing source code</li>
        <li>Professional photo/audio editing (keep originals)</li>
        <li>Medical images, legal documents</li>
        <li>Any data where accuracy is critical</li>
    </ul>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <ol>
        <li>Apply RLE to: WWWWBBBBBWWWBBBB</li>
        <li>Why is lossy compression unsuitable for text documents?</li>
        <li>A photographer wants to archive original photos. Should they use JPEG or PNG? Why?</li>
        <li>Why can lossy compression achieve smaller file sizes than lossless?</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>4W5B3W4B (16 chars → 8 chars)</li>
            <li>Lossy compression removes data permanently. In text, every character matters - removing any would make the document incorrect or unreadable.</li>
            <li>PNG (lossless) - archives should preserve the original exactly. JPEG would permanently lose quality that cannot be recovered.</li>
            <li>Lossy compression permanently discards data that algorithms determine humans won't notice (like inaudible frequencies), allowing much greater reduction than lossless which must keep everything.</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know RLE - be able to encode AND decode</li>
        <li>Remember: Lossy = permanent loss, Lossless = reversible</li>
        <li>JPEG = lossy images, PNG = lossless images</li>
        <li>ZIP files use lossless compression</li>
        <li>Know when to use each type and why</li>
    </ul>
</div>
            `
        },
        'Character Encoding': {
            content: `
<h2>Character Encoding - Complete Guide</h2>
<div class="definition-box">
    <strong>Character Encoding:</strong> A system that assigns unique numeric codes to characters (letters, digits, symbols) so computers can store, process, and display text. Without encoding, computers couldn't understand or display text.
</div>

<h3>Why Do We Need Character Encoding?</h3>
<p>Computers only understand binary (0s and 1s). Character encoding provides a standardized mapping:</p>
<div class="example-box">
<pre><code>Character → Numeric Code → Binary

'A' → 65 → 01000001
'B' → 66 → 01000010
'a' → 97 → 01100001
'1' → 49 → 00110001
'@' → 64 → 01000000</code></pre>
</div>

<h2>ASCII - American Standard Code for Information Interchange</h2>

<div class="definition-box">
    <strong>ASCII:</strong> A 7-bit character encoding standard that represents 128 characters including English letters, digits, punctuation, and control codes. Developed in 1963, it became the foundation for text computing.
</div>

<h3>ASCII Character Ranges - MEMORIZE THESE!</h3>
<table class="notes-table">
    <tr><th>Range</th><th>Decimal</th><th>What It Contains</th><th>Examples</th></tr>
    <tr><td>Control codes</td><td>0-31</td><td>Non-printable control characters</td><td>Tab (9), Newline (10), Carriage Return (13)</td></tr>
    <tr><td>Space</td><td>32</td><td>Space character</td><td>' '</td></tr>
    <tr><td>Symbols</td><td>33-47</td><td>Punctuation and symbols</td><td>! " # $ % & ' ( ) * + , - . /</td></tr>
    <tr><td>Digits</td><td>48-57</td><td>Numbers 0-9</td><td>'0'=48, '9'=57</td></tr>
    <tr><td>Symbols</td><td>58-64</td><td>More punctuation</td><td>: ; < = > ? @</td></tr>
    <tr><td>Uppercase</td><td>65-90</td><td>A-Z</td><td>'A'=65, 'Z'=90</td></tr>
    <tr><td>Symbols</td><td>91-96</td><td>Brackets, backslash</td><td>[ \\ ] ^ _ \`</td></tr>
    <tr><td>Lowercase</td><td>97-122</td><td>a-z</td><td>'a'=97, 'z'=122</td></tr>
    <tr><td>Symbols</td><td>123-126</td><td>Braces, tilde</td><td>{ | } ~</td></tr>
    <tr><td>Delete</td><td>127</td><td>Delete control code</td><td>DEL</td></tr>
</table>

<h3>Key ASCII Values to Memorize</h3>
<div class="example-box">
<pre><code>UPPERCASE LETTERS:
'A' = 65    'B' = 66    'C' = 67    ...    'Z' = 90

LOWERCASE LETTERS:
'a' = 97    'b' = 98    'c' = 99    ...    'z' = 122

DIGITS (as characters!):
'0' = 48    '1' = 49    '2' = 50    ...    '9' = 57

IMPORTANT OTHERS:
Space = 32
'@' = 64
'\n' (newline) = 10

KEY RELATIONSHIP:
Uppercase to lowercase: ADD 32
'A' (65) + 32 = 'a' (97)
'B' (66) + 32 = 'b' (98)</code></pre>
</div>

<h3>ASCII Conversion Examples</h3>
<div class="example-box">
    <h4>Text to ASCII</h4>
<pre><code>"Hi!" in ASCII:
'H' = 72
'i' = 105
'!' = 33

Binary: 01001000 01101001 00100001</code></pre>

    <h4>ASCII to Text</h4>
<pre><code>72 101 108 108 111 = ?

72 = 'H'
101 = 'e'
108 = 'l'
108 = 'l'
111 = 'o'

Answer: "Hello"</code></pre>
</div>

<h3>ASCII Tricks for Programming</h3>
<div class="example-box">
    <h4>Useful Conversions</h4>
<pre><code>// Convert uppercase to lowercase (add 32)
char lower = 'A' + 32;  // = 'a'

// Convert lowercase to uppercase (subtract 32)  
char upper = 'a' - 32;  // = 'A'

// Convert character digit to actual number (subtract 48)
int num = '5' - 48;  // = 5 (the number)
// OR: int num = '5' - '0';  // = 5

// Check if character is uppercase
if (char >= 65 AND char <= 90) then uppercase

// Check if character is a digit
if (char >= 48 AND char <= 57) then digit</code></pre>
</div>

<h3>ASCII Limitations</h3>
<ul>
    <li>Only 128 characters (7 bits)</li>
    <li>English alphabet only - no accents (é, ü, ñ)</li>
    <li>No support for other languages (Chinese, Arabic, Japanese)</li>
    <li>No emojis or special symbols</li>
</ul>

<h2>Unicode - The Universal Solution</h2>

<div class="definition-box">
    <strong>Unicode:</strong> A universal character encoding standard that supports over 149,000 characters from virtually all world writing systems, plus symbols, emojis, and historical scripts.
</div>

<h3>Unicode Encodings</h3>
<table class="notes-table">
    <tr><th>Encoding</th><th>Bits per Character</th><th>Features</th><th>Use Case</th></tr>
    <tr><td><strong>UTF-8</strong></td><td>8-32 (variable)</td><td>ASCII-compatible, efficient for English</td><td>Web pages, most files</td></tr>
    <tr><td><strong>UTF-16</strong></td><td>16-32 (variable)</td><td>Good for Asian languages</td><td>Windows internal, Java</td></tr>
    <tr><td><strong>UTF-32</strong></td><td>32 (fixed)</td><td>Simple but wasteful</td><td>Internal processing</td></tr>
</table>

<h3>UTF-8 - The Most Important Encoding</h3>
<div class="example-box">
    <h4>How UTF-8 Works</h4>
<pre><code>UTF-8 uses variable-length encoding:

ASCII characters (0-127): 1 byte
  'A' = 01000001 (same as ASCII!)

Latin extended (128-2047): 2 bytes
  'é' = 11000011 10101001

Asian characters (2048-65535): 3 bytes
  '中' = 11100100 10111000 10101101

Emojis and rare symbols: 4 bytes
  '😀' = 11110000 10011111 10011000 10000000</code></pre>
    <p><strong>Advantage:</strong> English text is exactly the same size as ASCII, but you can still include any character!</p>
</div>

<h3>ASCII vs Unicode Comparison</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>ASCII</th><th>Unicode (UTF-8)</th></tr>
    <tr><td><strong>Bits</strong></td><td>7 bits (usually stored as 8)</td><td>8-32 bits (variable)</td></tr>
    <tr><td><strong>Characters</strong></td><td>128</td><td>149,000+</td></tr>
    <tr><td><strong>Languages</strong></td><td>English only</td><td>All world languages</td></tr>
    <tr><td><strong>Symbols</strong></td><td>Basic punctuation</td><td>Math, music, arrows, emojis</td></tr>
    <tr><td><strong>Emojis</strong></td><td>❌ No</td><td>✓ Yes 😀 🎉 🚀</td></tr>
    <tr><td><strong>File size (English)</strong></td><td>1 byte per character</td><td>1 byte per character (same)</td></tr>
    <tr><td><strong>Compatibility</strong></td><td>Subset of Unicode</td><td>Includes all ASCII</td></tr>
</table>

<h3>Why Unicode is Essential</h3>
<div class="example-box">
    <h4>The Same Message in Different Languages</h4>
<pre><code>English: Hello World
Chinese: 你好世界
Arabic: مرحبا بالعالم
Japanese: こんにちは世界
Russian: Привет мир
Emoji: 👋🌍

ASCII can only display the first line!
Unicode (UTF-8) can display ALL of them.</code></pre>
</div>

<h3>Character Encoding in Practice</h3>
<div class="example-box">
    <h4>HTML Encoding Declaration</h4>
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;  &lt;!-- Tells browser to use UTF-8 --&gt;
&lt;/head&gt;
&lt;body&gt;
    &lt;p&gt;Hello! 你好! مرحبا! 😀&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    <p>Without the charset declaration, non-ASCII characters might display as ??????? or garbage symbols!</p>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <ol>
        <li>What is the ASCII code for 'Z'?</li>
        <li>Convert "CAT" to ASCII decimal values.</li>
        <li>What character has ASCII code 97?</li>
        <li>How would you convert 'b' to 'B' using ASCII codes?</li>
        <li>Why is Unicode necessary when we already have ASCII?</li>
        <li>What is the ASCII code for the digit character '7'? (Not the number 7)</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>'Z' = 90</li>
            <li>'C' = 67, 'A' = 65, 'T' = 84 → "CAT" = 67, 65, 84</li>
            <li>97 = 'a' (lowercase a)</li>
            <li>Subtract 32: 'b' (98) - 32 = 66 = 'B'</li>
            <li>ASCII only has 128 characters and only supports English. Unicode supports all world languages, symbols, and emojis - essential for international communication.</li>
            <li>'7' = 55 (characters 0-9 are ASCII 48-57)</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Memorize: 'A'=65, 'a'=97, '0'=48, Space=32</li>
        <li>Uppercase + 32 = lowercase</li>
        <li>Character digit - 48 = actual number</li>
        <li>ASCII = 128 chars, English only</li>
        <li>Unicode = 149,000+ chars, all languages</li>
        <li>UTF-8 is ASCII-compatible for first 128 characters</li>
    </ul>
</div>
            `
        }
    },

    'computers': {
        'Von Neumann Architecture': {
            content: `
<h2>Von Neumann Architecture</h2>
<div class="definition-box">
    <strong>Von Neumann Architecture:</strong> A computer design where programs and data are stored in the SAME memory and share the same bus system. This is the foundation of virtually all modern computers.
</div>

<h3>Key Principle: Stored Program Concept</h3>
<p>Instructions are stored in memory just like data. This means:</p>
<ul>
    <li>Programs can be changed without rewiring the hardware</li>
    <li>Programs can modify themselves</li>
    <li>The same hardware can run different programs</li>
</ul>

<h3>Main Components</h3>
<table class="notes-table">
    <tr><th>Component</th><th>Purpose</th></tr>
    <tr><td><strong>CPU</strong></td><td>Processes all instructions and data</td></tr>
    <tr><td><strong>Memory (RAM)</strong></td><td>Stores programs AND data currently in use</td></tr>
    <tr><td><strong>Input Devices</strong></td><td>Get data into the computer (keyboard, mouse)</td></tr>
    <tr><td><strong>Output Devices</strong></td><td>Send data out (monitor, printer, speakers)</td></tr>
    <tr><td><strong>Storage</strong></td><td>Permanent storage (HDD, SSD)</td></tr>
    <tr><td><strong>Buses</strong></td><td>Connect all components together</td></tr>
</table>

<h3>The Three Buses</h3>
<table class="notes-table">
    <tr><th>Bus</th><th>Purpose</th><th>Direction</th></tr>
    <tr><td><strong>Address Bus</strong></td><td>Carries memory addresses</td><td>One-way (CPU → Memory)</td></tr>
    <tr><td><strong>Data Bus</strong></td><td>Carries actual data</td><td>Two-way (bidirectional)</td></tr>
    <tr><td><strong>Control Bus</strong></td><td>Carries control signals (read/write)</td><td>Two-way</td></tr>
</table>

<div class="example-box">
    <h4>How the buses work together</h4>
    <p>To READ data from memory:</p>
    <ol>
        <li>CPU puts address on <strong>address bus</strong></li>
        <li>CPU sends "read" signal on <strong>control bus</strong></li>
        <li>Memory sends data back on <strong>data bus</strong></li>
    </ol>
</div>

<h3>Von Neumann Bottleneck</h3>
<p class="warning">⚠️ <strong>Limitation:</strong> Because data and instructions share the same bus, only one can be transferred at a time. This creates a bottleneck that limits processing speed.</p>

<div class="tip-box">
    <strong>Exam Tip:</strong> Remember that Von Neumann = shared memory for data AND instructions. The bottleneck occurs because they share the same pathway.
</div>
            `
        },
        'CPU Components': {
            content: `
<h2>CPU Components</h2>
<div class="definition-box">
    <strong>CPU (Central Processing Unit):</strong> The "brain" of the computer that fetches, decodes, and executes instructions. All processing and calculations happen here. Also called the processor.
</div>

<h3>Main Components of the CPU</h3>
<table class="notes-table">
    <tr><th>Component</th><th>Full Name</th><th>Purpose</th></tr>
    <tr><td><strong>ALU</strong></td><td>Arithmetic Logic Unit</td><td>Performs ALL calculations (+, -, ×, ÷) and logic operations (AND, OR, NOT, comparisons)</td></tr>
    <tr><td><strong>CU</strong></td><td>Control Unit</td><td>Manages the FDE cycle, decodes instructions, coordinates data flow between components</td></tr>
    <tr><td><strong>Registers</strong></td><td>-</td><td>Tiny, ultra-fast storage locations inside the CPU for immediate use</td></tr>
    <tr><td><strong>Cache</strong></td><td>-</td><td>Small, very fast memory between CPU and RAM - stores frequently used data</td></tr>
    <tr><td><strong>Clock</strong></td><td>-</td><td>Generates timing pulses that synchronize all CPU operations</td></tr>
</table>

<h3>The ALU in Detail</h3>
<div class="definition-box">
    <strong>ALU (Arithmetic Logic Unit):</strong> The part of the CPU that performs mathematical and logical operations.
</div>

<p><strong>Arithmetic Operations:</strong></p>
<ul>
    <li>Addition (+)</li>
    <li>Subtraction (-)</li>
    <li>Multiplication (×)</li>
    <li>Division (÷)</li>
</ul>

<p><strong>Logical Operations:</strong></p>
<ul>
    <li>AND, OR, NOT, XOR</li>
    <li>Comparisons (equal, greater than, less than)</li>
    <li>Binary shifts</li>
</ul>

<h3>The Control Unit in Detail</h3>
<div class="definition-box">
    <strong>Control Unit (CU):</strong> The component that manages and coordinates all CPU activities. It doesn't process data itself but tells other parts what to do.
</div>

<p><strong>Functions of the Control Unit:</strong></p>
<ul>
    <li>Fetches instructions from memory</li>
    <li>Decodes instructions to determine what operation is needed</li>
    <li>Controls the timing of operations</li>
    <li>Sends control signals to other components</li>
    <li>Manages data flow between CPU and memory</li>
</ul>

<h2>CPU Registers - MUST KNOW FOR EXAMS!</h2>

<div class="definition-box">
    <strong>Register:</strong> A small, extremely fast storage location inside the CPU. Registers hold data that is being immediately processed. Much faster than RAM!
</div>

<h3>Key Registers and Their Functions</h3>
<table class="notes-table">
    <tr><th>Register</th><th>Full Name</th><th>Purpose</th><th>Memory Aid</th></tr>
    <tr><td><strong>PC</strong></td><td>Program Counter</td><td>Holds the address of the NEXT instruction to fetch</td><td>"Points" to next instruction</td></tr>
    <tr><td><strong>MAR</strong></td><td>Memory Address Register</td><td>Holds the address currently being accessed in memory</td><td>"Address" is in the name</td></tr>
    <tr><td><strong>MDR</strong></td><td>Memory Data Register</td><td>Holds the data being read from OR written to memory</td><td>"Data" is in the name</td></tr>
    <tr><td><strong>CIR</strong></td><td>Current Instruction Register</td><td>Holds the instruction currently being decoded/executed</td><td>"Current" = right now</td></tr>
    <tr><td><strong>ACC</strong></td><td>Accumulator</td><td>Stores results from ALU calculations</td><td>"Accumulates" results</td></tr>
</table>

<div class="example-box">
    <h4>How Registers Work Together</h4>
<pre><code>To fetch and execute "ADD 5":

1. PC contains address 100 (next instruction location)
2. PC value copied to MAR (MAR = 100)
3. Memory at address 100 is read
4. Instruction "ADD 5" copied to MDR
5. MDR contents copied to CIR (CIR = "ADD 5")
6. PC incremented (PC = 101 for next time)
7. CU decodes "ADD 5" 
8. ALU adds 5 to ACC value
9. Result stored in ACC</code></pre>
</div>

<h3>Visual Summary of Registers</h3>
<pre><code>┌─────────────────────────────────────────────────────┐
│                        CPU                          │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐         │
│  │   PC    │    │   MAR   │    │   MDR   │         │
│  │ Address │───→│ Address │───→│  Data   │←──┐     │
│  │ of next │    │  to     │    │  to/from│   │     │
│  │  instr  │    │ access  │    │ memory  │   │     │
│  └─────────┘    └─────────┘    └─────────┘   │     │
│       │                              │       │     │
│       │         ┌─────────┐          │       │     │
│       │         │   CIR   │←─────────┘       │     │
│       │         │ Current │                  │     │
│       │         │ Instr.  │                  │     │
│       │         └────┬────┘                  │     │
│       │              │ Decode                │     │
│       │              ↓                       │     │
│       │         ┌─────────┐    ┌─────────┐   │     │
│       │         │   CU    │    │   ALU   │   │     │
│       │         │ Control │───→│  Math   │   │     │
│       │         │  Unit   │    │  Logic  │   │     │
│       │         └─────────┘    └────┬────┘   │     │
│       │                             │        │     │
│       │         ┌─────────┐         │        │     │
│       │         │   ACC   │←────────┘        │     │
│       │         │ Results │─────────────────→│     │
│       │         └─────────┘                  │     │
│       │                                      │     │
└───────┼──────────────────────────────────────┼─────┘
        │                                      │
        ↓                                      ↓
   ┌────────────────────────────────────────────────┐
   │                  MEMORY (RAM)                  │
   └────────────────────────────────────────────────┘</code></pre>

<h2>CPU Performance Factors</h2>

<h3>Three Main Factors Affecting CPU Performance</h3>
<table class="notes-table">
    <tr><th>Factor</th><th>What It Is</th><th>Effect on Performance</th></tr>
    <tr><td><strong>Clock Speed</strong></td><td>Number of cycles per second (measured in GHz)</td><td>Higher = more instructions per second = faster</td></tr>
    <tr><td><strong>Number of Cores</strong></td><td>Number of independent processing units</td><td>More cores = better multitasking, parallel processing</td></tr>
    <tr><td><strong>Cache Size</strong></td><td>Amount of fast memory on the CPU chip</td><td>Larger = fewer slow RAM accesses = faster</td></tr>
</table>

<h3>Clock Speed Explained</h3>
<div class="definition-box">
    <strong>Clock Speed:</strong> The number of instruction cycles the CPU can perform per second. Measured in Hertz (Hz), typically GigaHertz (GHz) for modern CPUs.
</div>

<div class="example-box">
    <p><strong>A 3.5 GHz CPU:</strong></p>
    <ul>
        <li>3.5 GHz = 3,500,000,000 cycles per second</li>
        <li>3.5 billion "ticks" of the clock every second</li>
        <li>Each cycle can perform part of an instruction</li>
    </ul>
</div>

<h3>Cores Explained</h3>
<div class="definition-box">
    <strong>Core:</strong> An independent processing unit within the CPU. Each core can execute instructions separately.
</div>

<ul>
    <li><strong>Single-core:</strong> Can only do one thing at a time</li>
    <li><strong>Dual-core:</strong> 2 cores - can run 2 tasks simultaneously</li>
    <li><strong>Quad-core:</strong> 4 cores - common in modern computers</li>
    <li><strong>Octa-core:</strong> 8 cores - found in high-end systems</li>
</ul>

<div class="tip-box">
    <strong>Important:</strong> More cores doesn't always mean faster! Software must be designed to use multiple cores (parallel processing). A single-threaded program won't benefit from extra cores.
</div>

<h3>Cache Explained</h3>
<div class="definition-box">
    <strong>Cache:</strong> Very fast memory located on or near the CPU chip. Stores copies of frequently accessed data from RAM.
</div>

<table class="notes-table">
    <tr><th>Cache Level</th><th>Size</th><th>Speed</th><th>Location</th></tr>
    <tr><td><strong>L1 Cache</strong></td><td>Smallest (32-64KB)</td><td>Fastest</td><td>On CPU core</td></tr>
    <tr><td><strong>L2 Cache</strong></td><td>Medium (256KB-1MB)</td><td>Fast</td><td>On CPU</td></tr>
    <tr><td><strong>L3 Cache</strong></td><td>Largest (4-50MB)</td><td>Slower than L1/L2</td><td>Shared between cores</td></tr>
</table>

<h3>Practice Questions</h3>
<div class="example-box">
    <ol>
        <li>What is stored in the Program Counter?</li>
        <li>Which register holds the instruction currently being executed?</li>
        <li>What is the purpose of the ALU?</li>
        <li>Name three factors that affect CPU performance.</li>
        <li>What's the difference between the MAR and MDR?</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>The address of the NEXT instruction to be fetched</li>
            <li>The Current Instruction Register (CIR)</li>
            <li>To perform arithmetic calculations and logic operations</li>
            <li>Clock speed, number of cores, cache size</li>
            <li>MAR holds memory ADDRESSES, MDR holds the actual DATA</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know ALL register names and their specific purposes</li>
        <li>PC holds NEXT instruction address, CIR holds CURRENT instruction</li>
        <li>MAR = Address, MDR = Data (the clue is in the names!)</li>
        <li>Be able to explain how clock speed, cores, and cache affect performance</li>
    </ul>
</div>
            `
        },
        'Fetch-Decode-Execute Cycle': {
            content: `
<h2>Fetch-Decode-Execute Cycle</h2>
<div class="definition-box">
    <strong>FDE Cycle:</strong> The continuous cycle the CPU uses to process every instruction. It fetches an instruction from memory, decodes what it means, then executes it. This repeats billions of times per second.
</div>

<h3>The Three Stages</h3>

<h2>1. FETCH</h2>
<p>Get the next instruction from memory:</p>
<ol>
    <li><strong>PC → MAR:</strong> Copy address from Program Counter to Memory Address Register</li>
    <li><strong>Memory lookup:</strong> Find the instruction at that address</li>
    <li><strong>Memory → MDR:</strong> Copy instruction to Memory Data Register</li>
    <li><strong>MDR → CIR:</strong> Copy instruction to Current Instruction Register</li>
    <li><strong>PC + 1:</strong> Increment Program Counter to point to next instruction</li>
</ol>

<h2>2. DECODE</h2>
<p>Work out what the instruction means:</p>
<ol>
    <li>Control Unit examines the instruction in CIR</li>
    <li>Splits instruction into <strong>opcode</strong> (what to do) and <strong>operand</strong> (data/address)</li>
    <li>Determines which circuits/components are needed</li>
</ol>

<h2>3. EXECUTE</h2>
<p>Carry out the instruction:</p>
<ol>
    <li>The relevant CPU component performs the operation</li>
    <li>ALU does calculations if needed</li>
    <li>Results stored in accumulator or memory</li>
    <li>Cycle repeats with next instruction</li>
</ol>

<div class="example-box">
    <h4>Example: ADD 5 instruction</h4>
<pre><code>FETCH:
  PC contains address 100
  Instruction "ADD 5" fetched from address 100
  PC incremented to 101

DECODE:
  CU decodes: "Add the value 5 to the accumulator"

EXECUTE:
  ALU performs: ACC = ACC + 5
  Result stored in accumulator</code></pre>
</div>

<h3>Visual Summary</h3>
<pre><code>┌─────────────────────────────────────────┐
│              FDE CYCLE                   │
│                                          │
│   ┌─────────┐                           │
│   │  FETCH  │ ← Get instruction         │
│   └────┬────┘                           │
│        ↓                                │
│   ┌─────────┐                           │
│   │ DECODE  │ ← Understand it           │
│   └────┬────┘                           │
│        ↓                                │
│   ┌─────────┐                           │
│   │ EXECUTE │ ← Do it                   │
│   └────┬────┘                           │
│        │                                │
│        └──────── Repeat ────────→       │
└─────────────────────────────────────────┘</code></pre>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know the order: Fetch → Decode → Execute</li>
        <li>PC is incremented during FETCH stage</li>
        <li>This cycle repeats continuously while computer is running</li>
        <li>Each cycle processes ONE instruction</li>
    </ul>
</div>
            `
        },
        'Primary Storage': {
            content: `
<h2>Primary Storage (Main Memory)</h2>
<div class="definition-box">
    <strong>Primary Storage:</strong> Memory that is directly accessible by the CPU. It holds data and instructions currently being used. Fast but limited in size.
</div>

<h3>Types of Primary Storage</h3>

<h4>RAM (Random Access Memory)</h4>
<ul>
    <li><strong>Volatile:</strong> Loses data when power is turned off</li>
    <li><strong>Read/Write:</strong> Can read and write data</li>
    <li><strong>Fast access:</strong> CPU can access any location directly</li>
    <li><strong>Purpose:</strong> Stores running programs and data in use</li>
</ul>

<h4>ROM (Read Only Memory)</h4>
<ul>
    <li><strong>Non-volatile:</strong> Keeps data when power is off</li>
    <li><strong>Read only:</strong> Cannot be easily modified</li>
    <li><strong>Purpose:</strong> Stores boot instructions (BIOS/UEFI)</li>
    <li><strong>Permanent:</strong> Written during manufacturing</li>
</ul>

<h3>Comparison Table</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>RAM</th><th>ROM</th></tr>
    <tr><td><strong>Volatile?</strong></td><td>Yes - loses data</td><td>No - keeps data</td></tr>
    <tr><td><strong>Speed</strong></td><td>Fast</td><td>Fast</td></tr>
    <tr><td><strong>Read/Write</strong></td><td>Both</td><td>Read only</td></tr>
    <tr><td><strong>Contents</strong></td><td>Programs, user data</td><td>Boot instructions</td></tr>
    <tr><td><strong>Size</strong></td><td>4GB - 64GB typical</td><td>Small (few MB)</td></tr>
</table>

<h3>Virtual Memory</h3>
<div class="definition-box">
    <strong>Virtual Memory:</strong> Uses part of the hard drive as if it were RAM when physical RAM is full.
</div>
<ul>
    <li>Allows running more programs than RAM can hold</li>
    <li>Much slower than real RAM (hard drive speed)</li>
    <li>Swaps data between RAM and disk</li>
</ul>

<div class="tip-box">
    <strong>Key Point:</strong> RAM is volatile (temporary), ROM is non-volatile (permanent). Both are primary storage with fast CPU access.
</div>
            `
        },
        'Secondary Storage': {
            content: `
<h2>Secondary Storage</h2>
<div class="definition-box">
    <strong>Secondary Storage:</strong> Non-volatile storage that keeps data permanently, even when powered off. Larger capacity but slower than primary storage.
</div>

<h3>Types of Secondary Storage</h3>

<h4>1. Magnetic Storage</h4>
<p><strong>Hard Disk Drive (HDD)</strong></p>
<ul>
    <li>Spinning magnetic platters with read/write heads</li>
    <li>High capacity (1TB - 20TB)</li>
    <li>Relatively cheap per GB</li>
    <li>Slower than SSD, mechanical parts can fail</li>
</ul>

<h4>2. Solid State Storage</h4>
<p><strong>Solid State Drive (SSD)</strong></p>
<ul>
    <li>No moving parts - uses flash memory chips</li>
    <li>Much faster than HDD</li>
    <li>More expensive per GB</li>
    <li>More durable, silent, lower power</li>
</ul>

<p><strong>USB Flash Drive</strong></p>
<ul>
    <li>Portable solid state storage</li>
    <li>Small capacity (8GB - 256GB typical)</li>
    <li>Good for transferring files</li>
</ul>

<h4>3. Optical Storage</h4>
<p><strong>CD, DVD, Blu-ray</strong></p>
<ul>
    <li>Data stored using laser marks on disc</li>
    <li>CD: ~700MB, DVD: ~4.7GB, Blu-ray: ~25GB</li>
    <li>Good for distributing software, movies</li>
    <li>Becoming less common</li>
</ul>

<h3>Comparison Table</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Speed</th><th>Capacity</th><th>Cost/GB</th><th>Durability</th></tr>
    <tr><td><strong>HDD</strong></td><td>Slow</td><td>Very High</td><td>Low</td><td>Medium</td></tr>
    <tr><td><strong>SSD</strong></td><td>Fast</td><td>High</td><td>Medium</td><td>High</td></tr>
    <tr><td><strong>USB</strong></td><td>Medium</td><td>Low</td><td>Medium</td><td>High</td></tr>
    <tr><td><strong>Optical</strong></td><td>Slow</td><td>Low</td><td>Very Low</td><td>Medium</td></tr>
</table>

<h3>Cloud Storage</h3>
<ul>
    <li>Data stored on remote servers via internet</li>
    <li>Accessible from anywhere with internet</li>
    <li>Examples: Google Drive, Dropbox, iCloud</li>
    <li>Requires internet connection</li>
</ul>

<div class="tip-box">
    <strong>Exam Tip:</strong> Know the differences between storage types, their speeds, capacities, and appropriate uses.
</div>
            `
        },
        'System Software': {
            content: `
<h2>System Software</h2>
<div class="definition-box">
    <strong>System Software:</strong> Software that manages and controls computer hardware, providing a platform for application software to run. The most important is the Operating System.
</div>

<h3>Operating System (OS)</h3>
<p>The main system software that manages all computer resources.</p>

<h4>Key Functions of an OS:</h4>
<table class="notes-table">
    <tr><th>Function</th><th>Description</th></tr>
    <tr><td><strong>Memory Management</strong></td><td>Allocates RAM to programs, manages virtual memory</td></tr>
    <tr><td><strong>Processor Management</strong></td><td>Schedules which programs use the CPU and when</td></tr>
    <tr><td><strong>File Management</strong></td><td>Organizes files and folders, controls read/write access</td></tr>
    <tr><td><strong>I/O Management</strong></td><td>Handles input/output devices (keyboard, printer)</td></tr>
    <tr><td><strong>Security</strong></td><td>User accounts, passwords, access permissions</td></tr>
    <tr><td><strong>User Interface</strong></td><td>GUI (graphical) or CLI (command line) for user interaction</td></tr>
</table>

<h3>Types of User Interface</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th><th>Example</th></tr>
    <tr><td><strong>GUI</strong></td><td>Graphical - windows, icons, menus</td><td>Windows, macOS</td></tr>
    <tr><td><strong>CLI</strong></td><td>Command Line - text commands</td><td>Terminal, Command Prompt</td></tr>
    <tr><td><strong>Menu</strong></td><td>List of options to select</td><td>ATM machines</td></tr>
</table>

<h3>Examples of Operating Systems</h3>
<ul>
    <li><strong>Desktop:</strong> Windows, macOS, Linux</li>
    <li><strong>Mobile:</strong> Android, iOS</li>
    <li><strong>Server:</strong> Windows Server, Linux</li>
</ul>

<div class="tip-box">
    <strong>Key Point:</strong> The OS acts as an intermediary between the user, applications, and hardware. Without it, you couldn't use the computer!
</div>
            `
        },
        'Utility Software': {
            content: `
<h2>Utility Software</h2>
<div class="definition-box">
    <strong>Utility Software:</strong> Programs designed to help maintain, optimize, and secure a computer system. They perform specific tasks to keep the system running smoothly.
</div>

<h3>Common Utility Programs</h3>
<table class="notes-table">
    <tr><th>Utility</th><th>Purpose</th></tr>
    <tr><td><strong>Antivirus</strong></td><td>Detects and removes malware, viruses, trojans</td></tr>
    <tr><td><strong>Firewall</strong></td><td>Monitors and filters network traffic</td></tr>
    <tr><td><strong>Disk Defragmenter</strong></td><td>Reorganizes fragmented files on HDD for faster access</td></tr>
    <tr><td><strong>Backup Software</strong></td><td>Creates copies of files for recovery</td></tr>
    <tr><td><strong>File Compression</strong></td><td>Reduces file size (ZIP, RAR)</td></tr>
    <tr><td><strong>Disk Cleanup</strong></td><td>Removes temporary and unnecessary files</td></tr>
    <tr><td><strong>Encryption</strong></td><td>Scrambles data to protect it</td></tr>
</table>

<h3>Defragmentation Explained</h3>
<div class="example-box">
    <p>When files are saved and deleted, fragments get scattered across the disk:</p>
<pre><code>Before defrag: [A1][B1][--][A2][C1][B2][A3][--]
                (file A is in 3 separate pieces!)

After defrag:  [A1][A2][A3][B1][B2][C1][--][--]
                (file A is now together - faster to read!)</code></pre>
</div>

<p><strong>Note:</strong> SSDs don't need defragmentation - it can actually reduce their lifespan!</p>

<h3>Backup Types</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th></tr>
    <tr><td><strong>Full Backup</strong></td><td>Copies ALL files (takes longest, uses most space)</td></tr>
    <tr><td><strong>Incremental</strong></td><td>Only files changed since last backup</td></tr>
    <tr><td><strong>Differential</strong></td><td>Files changed since last FULL backup</td></tr>
</table>

<div class="tip-box">
    <strong>Exam Tip:</strong> Know the difference between system software (OS, utilities) and application software (Word, games, browsers). System software manages the computer; applications are used by users to do tasks.
</div>
            `
        },
        'Logic Gates': {
            content: `
<h2>Logic Gates</h2>
<div class="definition-box">
    <strong>Logic Gate:</strong> An electronic circuit that performs a Boolean (true/false) operation on one or more binary inputs to produce a single binary output. They are the building blocks of all digital circuits.
</div>

<h3>The Six Main Logic Gates</h3>

<h4>1. AND Gate</h4>
<p>Output is 1 only if ALL inputs are 1 (both must be true)</p>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A AND B</th></tr>
    <tr><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>0</td></tr>
    <tr><td>1</td><td>0</td><td>0</td></tr>
    <tr><td>1</td><td>1</td><td>1</td></tr>
</table>
<p><strong>Real-world:</strong> Both switches must be ON for light to work</p>

<h4>2. OR Gate</h4>
<p>Output is 1 if ANY input is 1 (at least one must be true)</p>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A OR B</th></tr>
    <tr><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>1</td></tr>
    <tr><td>1</td><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>1</td><td>1</td></tr>
</table>
<p><strong>Real-world:</strong> Either switch can turn the light on</p>

<h4>3. NOT Gate (Inverter)</h4>
<p>Output is the OPPOSITE of input (flips the value)</p>
<table class="notes-table">
    <tr><th>A</th><th>NOT A</th></tr>
    <tr><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>0</td></tr>
</table>

<h4>4. NAND Gate (NOT AND)</h4>
<p>Opposite of AND - output is 0 only if ALL inputs are 1</p>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A NAND B</th></tr>
    <tr><td>0</td><td>0</td><td>1</td></tr>
    <tr><td>0</td><td>1</td><td>1</td></tr>
    <tr><td>1</td><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>1</td><td>0</td></tr>
</table>

<h4>5. NOR Gate (NOT OR)</h4>
<p>Opposite of OR - output is 1 only if ALL inputs are 0</p>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A NOR B</th></tr>
    <tr><td>0</td><td>0</td><td>1</td></tr>
    <tr><td>0</td><td>1</td><td>0</td></tr>
    <tr><td>1</td><td>0</td><td>0</td></tr>
    <tr><td>1</td><td>1</td><td>0</td></tr>
</table>

<h4>6. XOR Gate (Exclusive OR)</h4>
<p>Output is 1 if inputs are DIFFERENT</p>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A XOR B</th></tr>
    <tr><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>1</td></tr>
    <tr><td>1</td><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>1</td><td>0</td></tr>
</table>
<p><strong>Real-world:</strong> Two-way light switch - either switch changes state</p>

<h3>Memory Tricks</h3>
<div class="tip-box">
    <ul>
        <li><strong>AND:</strong> Both must be 1 (A AND B)</li>
        <li><strong>OR:</strong> At least one is 1 (A OR B)</li>
        <li><strong>XOR:</strong> Exactly one is 1 (one but not both)</li>
        <li><strong>NAND/NOR:</strong> Just invert AND/OR results</li>
    </ul>
</div>
            `
        },
        'Translators': {
            content: `
<h2>Translators</h2>
<div class="definition-box">
    <strong>Translator:</strong> Software that converts source code (human-readable) into machine code (binary that CPU can execute). Without translators, we'd have to write in binary!
</div>

<h3>Three Types of Translators</h3>

<h4>1. Compiler</h4>
<div class="definition-box">
    Translates the ENTIRE source code into machine code at once, creating an executable file.
</div>
<ul>
    <li>Translates whole program before running</li>
    <li>Creates standalone executable file (.exe)</li>
    <li>Shows all errors after compilation</li>
    <li><strong>Examples:</strong> C, C++, Java (to bytecode)</li>
</ul>

<h4>2. Interpreter</h4>
<div class="definition-box">
    Translates and executes code LINE BY LINE, without creating an executable file.
</div>
<ul>
    <li>Translates one line, executes it, moves to next</li>
    <li>No executable file created</li>
    <li>Stops at the first error encountered</li>
    <li><strong>Examples:</strong> Python, JavaScript, Ruby</li>
</ul>

<h4>3. Assembler</h4>
<div class="definition-box">
    Translates assembly language (low-level) into machine code. One assembly instruction = one machine instruction.
</div>
<ul>
    <li>Simple 1-to-1 translation</li>
    <li>Assembly is CPU-specific</li>
    <li><strong>Examples:</strong> NASM, MASM</li>
</ul>

<h3>Compiler vs Interpreter Comparison</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>Compiler</th><th>Interpreter</th></tr>
    <tr><td><strong>Translation</strong></td><td>Whole program at once</td><td>Line by line</td></tr>
    <tr><td><strong>Speed (running)</strong></td><td>Fast (already compiled)</td><td>Slower (translates each time)</td></tr>
    <tr><td><strong>Speed (developing)</strong></td><td>Slower (must recompile)</td><td>Faster (run immediately)</td></tr>
    <tr><td><strong>Executable file</strong></td><td>Yes - can share easily</td><td>No - need source + interpreter</td></tr>
    <tr><td><strong>Error detection</strong></td><td>All errors at end</td><td>Stops at first error</td></tr>
    <tr><td><strong>Memory</strong></td><td>More (stores executable)</td><td>Less (no executable)</td></tr>
    <tr><td><strong>Best for</strong></td><td>Finished software</td><td>Development/testing</td></tr>
</table>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li><strong>Compiler:</strong> Fast to RUN, slow to DEVELOP (must recompile)</li>
        <li><strong>Interpreter:</strong> Slow to RUN, fast to DEVELOP (test immediately)</li>
        <li>Compiled code can be distributed without source code</li>
        <li>Interpreted code needs the interpreter installed</li>
    </ul>
</div>
            `
        }
    },

    'networks': {
        'Network Types (LAN/WAN)': {
            content: `
<h2>Network Types</h2>
<div class="definition-box">
    <strong>Network:</strong> Two or more devices connected together to share resources and communicate.
</div>

<h3>LAN - Local Area Network</h3>
<div class="definition-box">
    A network covering a small geographical area, typically a single building or campus. Usually owned and managed by one organization.
</div>

<ul>
    <li><strong>Coverage:</strong> Small area (room, building, campus)</li>
    <li><strong>Speed:</strong> High speed (100 Mbps - 10 Gbps)</li>
    <li><strong>Ownership:</strong> Privately owned</li>
    <li><strong>Cost:</strong> Lower setup and maintenance</li>
    <li><strong>Examples:</strong> School network, office network, home network</li>
</ul>

<h3>WAN - Wide Area Network</h3>
<div class="definition-box">
    A network covering a large geographical area, connecting multiple LANs across cities, countries, or the world.
</div>

<ul>
    <li><strong>Coverage:</strong> Large area (cities, countries, global)</li>
    <li><strong>Speed:</strong> Generally slower than LAN</li>
    <li><strong>Ownership:</strong> Often uses third-party infrastructure (ISPs)</li>
    <li><strong>Cost:</strong> Higher (leased lines, more equipment)</li>
    <li><strong>Examples:</strong> The Internet, bank networks across branches</li>
</ul>

<h3>Comparison Table</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>LAN</th><th>WAN</th></tr>
    <tr><td><strong>Size</strong></td><td>Small (building)</td><td>Large (countries/global)</td></tr>
    <tr><td><strong>Speed</strong></td><td>Fast (1-10 Gbps)</td><td>Slower (variable)</td></tr>
    <tr><td><strong>Latency</strong></td><td>Low</td><td>Higher</td></tr>
    <tr><td><strong>Ownership</strong></td><td>Private/single org</td><td>Multiple orgs/public</td></tr>
    <tr><td><strong>Setup cost</strong></td><td>Lower</td><td>Higher</td></tr>
    <tr><td><strong>Hardware</strong></td><td>Switches, cables</td><td>Routers, leased lines</td></tr>
</table>

<h3>Other Network Types</h3>
<ul>
    <li><strong>PAN (Personal Area Network):</strong> Very small, around one person (Bluetooth devices)</li>
    <li><strong>MAN (Metropolitan Area Network):</strong> City-wide network</li>
    <li><strong>WLAN (Wireless LAN):</strong> LAN using Wi-Fi</li>
</ul>

<div class="tip-box">
    <strong>Exam Tip:</strong> The Internet is the largest WAN - it connects millions of smaller networks worldwide.
</div>
            `
        },
        'Network Topologies': {
            content: `
<h2>Network Topologies</h2>
<div class="definition-box">
    <strong>Topology:</strong> The arrangement or layout of devices (nodes) in a network - how they are connected to each other.
</div>

<h3>Star Topology</h3>
<p>All devices connect to a central switch or hub.</p>
<pre><code>        [PC]    [PC]
           \\    /
        [Switch/Hub]
           /    \\
        [PC]   [Printer]</code></pre>

<h4>Advantages:</h4>
<ul>
    <li>If one cable fails, only that device is affected</li>
    <li>Easy to add new devices</li>
    <li>Easy to find faults</li>
    <li>Good performance - no collisions</li>
</ul>

<h4>Disadvantages:</h4>
<ul>
    <li>Central switch is a single point of failure</li>
    <li>Requires more cable than bus topology</li>
    <li>More expensive (need central device)</li>
</ul>

<h3>Bus Topology</h3>
<p>All devices connect to a single main cable (backbone).</p>
<pre><code>    [PC]---[PC]---[PC]---[PC]
       \\    |     |    /
    ════════════════════════  (backbone cable)
        |         |
      [PC]     [Printer]</code></pre>

<h4>Advantages:</h4>
<ul>
    <li>Cheap - uses less cable</li>
    <li>Easy to install for small networks</li>
    <li>No central device needed</li>
</ul>

<h4>Disadvantages:</h4>
<ul>
    <li>If backbone fails, entire network fails</li>
    <li>Limited cable length</li>
    <li>Collisions occur with heavy traffic</li>
    <li>Hard to troubleshoot</li>
</ul>

<h3>Mesh Topology</h3>
<p>Every device connects to every other device.</p>

<h4>Advantages:</h4>
<ul>
    <li>Very reliable - multiple paths available</li>
    <li>No single point of failure</li>
    <li>If one link fails, data takes another route</li>
</ul>

<h4>Disadvantages:</h4>
<ul>
    <li>Expensive - lots of cables needed</li>
    <li>Complex to set up and maintain</li>
    <li>Impractical for large networks</li>
</ul>

<h3>Comparison Table</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>Star</th><th>Bus</th><th>Mesh</th></tr>
    <tr><td><strong>Cost</strong></td><td>Medium</td><td>Low</td><td>High</td></tr>
    <tr><td><strong>Reliability</strong></td><td>Good</td><td>Poor</td><td>Excellent</td></tr>
    <tr><td><strong>Scalability</strong></td><td>Easy</td><td>Limited</td><td>Complex</td></tr>
    <tr><td><strong>Single failure point</strong></td><td>Central switch</td><td>Backbone</td><td>None</td></tr>
</table>

<div class="tip-box">
    <strong>Most Common:</strong> Star topology is used in most modern LANs because it balances cost, reliability, and ease of management.
</div>
            `
        },
        'Network Hardware': {
            content: `
<h2>Network Hardware</h2>
<div class="definition-box">
    <strong>Network Hardware:</strong> Physical devices required to create, connect, and manage computer networks.
</div>

<h3>Key Network Devices</h3>
<table class="notes-table">
    <tr><th>Device</th><th>Purpose</th><th>Layer</th></tr>
    <tr><td><strong>NIC</strong></td><td>Network Interface Card - connects device to network</td><td>Physical</td></tr>
    <tr><td><strong>Switch</strong></td><td>Connects devices in a LAN, sends data to specific device</td><td>Data Link</td></tr>
    <tr><td><strong>Router</strong></td><td>Connects different networks, directs traffic between them</td><td>Network</td></tr>
    <tr><td><strong>Hub</strong></td><td>Connects devices, broadcasts to all (outdated)</td><td>Physical</td></tr>
    <tr><td><strong>WAP</strong></td><td>Wireless Access Point - provides Wi-Fi</td><td>Data Link</td></tr>
    <tr><td><strong>Modem</strong></td><td>Converts digital ↔ analog signals for internet</td><td>Physical</td></tr>
</table>

<h3>Switch vs Hub vs Router</h3>
<table class="notes-table">
    <tr><th>Device</th><th>Intelligence</th><th>Traffic</th></tr>
    <tr><td><strong>Hub</strong></td><td>None - "dumb" device</td><td>Broadcasts to ALL ports</td></tr>
    <tr><td><strong>Switch</strong></td><td>Learns MAC addresses</td><td>Sends to SPECIFIC port</td></tr>
    <tr><td><strong>Router</strong></td><td>Uses IP addresses</td><td>Routes between NETWORKS</td></tr>
</table>

<h3>Transmission Media</h3>
<ul>
    <li><strong>Ethernet Cable (Cat5/6):</strong> Copper wires, up to 1 Gbps</li>
    <li><strong>Fiber Optic:</strong> Light pulses, very fast, long distance</li>
    <li><strong>Wireless (Wi-Fi):</strong> Radio waves, convenient but slower</li>
</ul>

<div class="tip-box">
    <strong>Remember:</strong> Switches work within a LAN, Routers connect different networks (like your home to the internet).
</div>
            `
        },
        'Protocols': {
            content: `
<h2>Network Protocols</h2>
<div class="definition-box">
    <strong>Protocol:</strong> A set of rules that govern how data is transmitted, received, and formatted over a network. Protocols ensure devices from different manufacturers can communicate with each other.
</div>

<h3>Why Protocols Are Essential</h3>
<ul>
    <li><strong>Standardization:</strong> Devices from different manufacturers can communicate</li>
    <li><strong>Data formatting:</strong> Both sender and receiver understand the data structure</li>
    <li><strong>Error handling:</strong> Errors can be detected and corrected</li>
    <li><strong>Flow control:</strong> Sender doesn't overwhelm a slower receiver</li>
    <li><strong>Routing:</strong> Data finds the correct path to its destination</li>
    <li><strong>Security:</strong> Data can be encrypted and authenticated</li>
</ul>

<h2>TCP/IP Model - ESSENTIAL FOR EXAMS!</h2>
<div class="definition-box">
    <strong>TCP/IP Model:</strong> A four-layer model that defines how data is transmitted across networks. It's the foundation of the Internet.
</div>

<h3>The Four TCP/IP Layers</h3>
<table class="notes-table">
    <tr><th>Layer</th><th>Name</th><th>Purpose</th><th>Key Protocols</th><th>Data Unit</th></tr>
    <tr><td><strong>4</strong></td><td>Application</td><td>User-facing services and applications</td><td>HTTP, HTTPS, FTP, SMTP, POP3, IMAP, DNS</td><td>Data</td></tr>
    <tr><td><strong>3</strong></td><td>Transport</td><td>End-to-end communication, reliability</td><td>TCP, UDP</td><td>Segment</td></tr>
    <tr><td><strong>2</strong></td><td>Internet</td><td>Addressing and routing between networks</td><td>IP, ICMP</td><td>Packet</td></tr>
    <tr><td><strong>1</strong></td><td>Network Access</td><td>Physical transmission of data</td><td>Ethernet, Wi-Fi</td><td>Frame</td></tr>
</table>

<h3>Layer 4: Application Layer</h3>
<p>The layer closest to the user. Provides services that applications use to communicate.</p>

<table class="notes-table">
    <tr><th>Protocol</th><th>Full Name</th><th>Purpose</th><th>Port</th></tr>
    <tr><td><strong>HTTP</strong></td><td>HyperText Transfer Protocol</td><td>Web page requests (unencrypted)</td><td>80</td></tr>
    <tr><td><strong>HTTPS</strong></td><td>HTTP Secure</td><td>Encrypted web traffic (uses SSL/TLS)</td><td>443</td></tr>
    <tr><td><strong>FTP</strong></td><td>File Transfer Protocol</td><td>Uploading/downloading files</td><td>21</td></tr>
    <tr><td><strong>SMTP</strong></td><td>Simple Mail Transfer Protocol</td><td>SENDING emails</td><td>25/587</td></tr>
    <tr><td><strong>POP3</strong></td><td>Post Office Protocol v3</td><td>RECEIVING emails (downloads to device)</td><td>110</td></tr>
    <tr><td><strong>IMAP</strong></td><td>Internet Message Access Protocol</td><td>RECEIVING emails (keeps on server)</td><td>143</td></tr>
    <tr><td><strong>DNS</strong></td><td>Domain Name System</td><td>Converts domain names to IP addresses</td><td>53</td></tr>
</table>

<div class="example-box">
    <h4>HTTP vs HTTPS</h4>
    <table class="notes-table">
        <tr><th>HTTP</th><th>HTTPS</th></tr>
        <tr><td>Unencrypted - data sent as plain text</td><td>Encrypted - data scrambled</td></tr>
        <tr><td>Can be intercepted and read</td><td>Cannot be read even if intercepted</td></tr>
        <tr><td>http://example.com</td><td>https://example.com (padlock icon)</td></tr>
        <tr><td>OK for non-sensitive pages</td><td>Essential for logins, payments, personal data</td></tr>
    </table>
</div>

<div class="example-box">
    <h4>Email Protocols: SMTP vs POP3 vs IMAP</h4>
    <table class="notes-table">
        <tr><th>Protocol</th><th>Direction</th><th>Where Emails Stored</th><th>Best For</th></tr>
        <tr><td><strong>SMTP</strong></td><td>Outgoing (sending)</td><td>N/A - just sends</td><td>All email sending</td></tr>
        <tr><td><strong>POP3</strong></td><td>Incoming (receiving)</td><td>Downloaded to your device, deleted from server</td><td>Single device, offline access</td></tr>
        <tr><td><strong>IMAP</strong></td><td>Incoming (receiving)</td><td>Stays on server, synced to devices</td><td>Multiple devices, webmail</td></tr>
    </table>
    <p><strong>Real example:</strong> When you send an email, SMTP is used. When you read it on your phone and laptop, IMAP keeps them in sync.</p>
</div>

<h3>Layer 3: Transport Layer</h3>
<p>Manages end-to-end communication between applications.</p>

<table class="notes-table">
    <tr><th>Protocol</th><th>Full Name</th><th>Features</th><th>Use Cases</th></tr>
    <tr><td><strong>TCP</strong></td><td>Transmission Control Protocol</td><td>Reliable, ordered delivery, error checking, slower</td><td>Web pages, email, file transfer</td></tr>
    <tr><td><strong>UDP</strong></td><td>User Datagram Protocol</td><td>Fast, no reliability guarantee, no ordering</td><td>Video streaming, gaming, VoIP</td></tr>
</table>

<div class="example-box">
    <h4>TCP vs UDP</h4>
    <table class="notes-table">
        <tr><th>TCP</th><th>UDP</th></tr>
        <tr><td>Connection-oriented (handshake first)</td><td>Connectionless (just sends)</td></tr>
        <tr><td>Guarantees delivery</td><td>No delivery guarantee</td></tr>
        <tr><td>Checks for errors, re-sends lost data</td><td>No error correction</td></tr>
        <tr><td>Data arrives in order</td><td>Data may arrive out of order</td></tr>
        <tr><td>Slower but reliable</td><td>Faster but unreliable</td></tr>
        <tr><td>Web browsing, email, downloads</td><td>Live streaming, online gaming</td></tr>
    </table>
    <p><strong>Analogy:</strong> TCP is like sending a signed letter (confirmed delivery). UDP is like shouting across a room (fast but might be missed).</p>
</div>

<h3>Layer 2: Internet Layer</h3>
<p>Handles addressing and routing of data packets between networks.</p>

<div class="definition-box">
    <strong>IP (Internet Protocol):</strong> Responsible for addressing packets with source and destination IP addresses, and routing them across networks.
</div>

<h4>IP Addresses</h4>
<table class="notes-table">
    <tr><th>Version</th><th>Format</th><th>Example</th><th>Addresses Available</th></tr>
    <tr><td><strong>IPv4</strong></td><td>32-bit, 4 octets</td><td>192.168.1.1</td><td>~4.3 billion</td></tr>
    <tr><td><strong>IPv6</strong></td><td>128-bit, 8 groups</td><td>2001:0db8:85a3:0000:0000:8a2e:0370:7334</td><td>~340 undecillion</td></tr>
</table>

<h3>Layer 1: Network Access Layer</h3>
<p>Deals with the physical transmission of data over the network medium.</p>

<ul>
    <li><strong>Ethernet:</strong> Wired network protocol for LANs</li>
    <li><strong>Wi-Fi (802.11):</strong> Wireless network protocol</li>
    <li>Uses <strong>MAC addresses</strong> to identify devices on local network</li>
</ul>

<h3>MAC Address</h3>
<div class="definition-box">
    <strong>MAC Address (Media Access Control):</strong> A unique physical address assigned to every network interface card (NIC). Permanent and set during manufacturing.
</div>

<ul>
    <li><strong>Format:</strong> 48-bit, written in hexadecimal</li>
    <li><strong>Example:</strong> 00:1A:2B:3C:4D:5E or 00-1A-2B-3C-4D-5E</li>
    <li><strong>First 3 pairs:</strong> Manufacturer ID</li>
    <li><strong>Last 3 pairs:</strong> Unique device ID</li>
    <li>Used for communication within a LAN</li>
</ul>

<h3>IP Address vs MAC Address</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>IP Address</th><th>MAC Address</th></tr>
    <tr><td><strong>Layer</strong></td><td>Internet (Layer 2)</td><td>Network Access (Layer 1)</td></tr>
    <tr><td><strong>Assigned</strong></td><td>By network/DHCP</td><td>By manufacturer (permanent)</td></tr>
    <tr><td><strong>Can change?</strong></td><td>Yes</td><td>No (hardcoded)</td></tr>
    <tr><td><strong>Scope</strong></td><td>Global (across internet)</td><td>Local (within LAN)</td></tr>
    <tr><td><strong>Format</strong></td><td>192.168.1.1</td><td>00:1A:2B:3C:4D:5E</td></tr>
</table>

<h3>How Data Travels Through the Layers</h3>
<div class="example-box">
    <h4>Sending a web page request</h4>
<pre><code>1. APPLICATION: Browser creates HTTP request for webpage
                ↓ Add application data
2. TRANSPORT:   TCP breaks data into segments, adds port numbers
                ↓ Add segment header
3. INTERNET:    IP adds source/destination IP addresses
                ↓ Add packet header  
4. NETWORK:     Ethernet adds MAC addresses, converts to signals
                ↓ Add frame header
5. PHYSICAL:    Electrical signals sent over cable/wireless

At the receiving end, this process is REVERSED.</code></pre>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <ol>
        <li>Which protocol would you use to send an email?</li>
        <li>What's the difference between POP3 and IMAP?</li>
        <li>Why might you choose UDP over TCP?</li>
        <li>What is the purpose of DNS?</li>
        <li>At which layer does the router operate?</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>SMTP (Simple Mail Transfer Protocol)</li>
            <li>POP3 downloads emails to device and deletes from server; IMAP keeps emails on server and syncs across devices</li>
            <li>When speed is more important than reliability, e.g., live streaming or gaming</li>
            <li>To convert domain names (like google.com) to IP addresses (like 142.250.185.46)</li>
            <li>Internet layer (Layer 2) - routers use IP addresses</li>
        </ol>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know ALL protocols and their purposes (HTTP, HTTPS, FTP, SMTP, POP3, IMAP)</li>
        <li>Remember: SMTP = Sending, POP3/IMAP = Receiving</li>
        <li>HTTPS = HTTP + encryption (SSL/TLS)</li>
        <li>TCP = reliable but slow, UDP = fast but unreliable</li>
        <li>MAC addresses are permanent, IP addresses can change</li>
    </ul>
</div>
            `
        },
        'TCP/IP Layers': {
            content: `
<h2>TCP/IP Model - Deep Dive</h2>
<div class="definition-box">
    <strong>TCP/IP Model:</strong> A four-layer conceptual framework that standardizes how data is packaged, addressed, transmitted, routed, and received across networks. It's the backbone of the Internet.
</div>

<h3>Layer 4: Application Layer</h3>
<p>The topmost layer where users interact with network services. Protocols at this layer define how applications communicate.</p>

<div class="example-box">
    <h4>Practical Example: Loading a Webpage</h4>
<pre><code>1. You type "www.google.com" in your browser
2. DNS converts domain name → IP address (142.250.185.46)
3. Browser sends HTTP/HTTPS request to that IP
4. Server sends back HTML, CSS, JavaScript
5. Browser renders the webpage

Protocols used: DNS (port 53), HTTPS (port 443)</code></pre>
</div>

<h4>Key Application Layer Protocols</h4>
<table class="notes-table">
    <tr><th>Protocol</th><th>Port</th><th>What It Does</th><th>Real-World Example</th></tr>
    <tr><td><strong>HTTP</strong></td><td>80</td><td>Transfers web pages (unencrypted)</td><td>Loading a basic website</td></tr>
    <tr><td><strong>HTTPS</strong></td><td>443</td><td>Secure web transfer (encrypted)</td><td>Online banking, shopping</td></tr>
    <tr><td><strong>FTP</strong></td><td>21</td><td>File upload/download</td><td>Uploading website files to server</td></tr>
    <tr><td><strong>SMTP</strong></td><td>25/587</td><td>Send emails</td><td>Your email app sending a message</td></tr>
    <tr><td><strong>DNS</strong></td><td>53</td><td>Domain name → IP address</td><td>google.com → 142.250.185.46</td></tr>
    <tr><td><strong>DHCP</strong></td><td>67/68</td><td>Automatic IP address assignment</td><td>Your device getting an IP when joining Wi-Fi</td></tr>
</table>

<h3>Layer 3: Transport Layer</h3>
<p>Manages end-to-end communication, ensuring data arrives complete and in order (or quickly if using UDP).</p>

<h4>TCP vs UDP - Detailed Comparison</h4>
<table class="notes-table">
    <tr><th>Feature</th><th>TCP</th><th>UDP</th></tr>
    <tr><td><strong>Connection</strong></td><td>Connection-oriented (3-way handshake)</td><td>Connectionless (fire and forget)</td></tr>
    <tr><td><strong>Reliability</strong></td><td>Guaranteed delivery with acknowledgments</td><td>No guarantee - packets may be lost</td></tr>
    <tr><td><strong>Speed</strong></td><td>Slower due to overhead</td><td>Faster - minimal overhead</td></tr>
</table>

<div class="example-box">
    <h4>TCP Three-Way Handshake</h4>
<pre><code>Client                    Server
   |-------- SYN ----------->|   "Hello, can we connect?"
   |<------ SYN-ACK ---------|   "Yes, I acknowledge"
   |-------- ACK ----------->|   "Great, let's start!"
   |====== DATA FLOW =======>|   Connection established</code></pre>
</div>

<div class="example-box">
    <h4>When to Use TCP vs UDP</h4>
    <table class="notes-table">
        <tr><th>Use TCP For:</th><th>Use UDP For:</th></tr>
        <tr><td>Web browsing, Email, File downloads</td><td>Live streaming, Gaming, Voice calls</td></tr>
    </table>
</div>

<h3>Layer 2: Internet Layer</h3>
<p>Handles logical addressing (IP addresses) and routing packets between different networks.</p>

<h4>IP Addressing</h4>
<table class="notes-table">
    <tr><th>IPv4</th><th>IPv6</th></tr>
    <tr><td>32-bit: 192.168.1.1</td><td>128-bit: 2001:0db8:85a3:...</td></tr>
    <tr><td>~4.3 billion addresses</td><td>Virtually unlimited</td></tr>
</table>

<h3>Layer 1: Network Access Layer</h3>
<p>Deals with physical transmission - electrical signals, light pulses, or radio waves.</p>

<table class="notes-table">
    <tr><th>Medium</th><th>Speed</th><th>Use Case</th></tr>
    <tr><td><strong>Ethernet Cable</strong></td><td>1-10 Gbps</td><td>Office networks</td></tr>
    <tr><td><strong>Fiber Optic</strong></td><td>100+ Gbps</td><td>Internet backbone</td></tr>
    <tr><td><strong>Wi-Fi</strong></td><td>~1-10 Gbps</td><td>Wireless networks</td></tr>
</table>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Layer order: Application → Transport → Internet → Network Access</li>
        <li>TCP = reliable, UDP = fast</li>
        <li>IP addresses = logical (can change), MAC addresses = physical (permanent)</li>
    </ul>
</div>
            `
        },
        'Network Security': {
            content: `
<h2>Network Security - Comprehensive Guide</h2>
<div class="definition-box">
    <strong>Network Security:</strong> The policies, practices, and technologies used to protect network infrastructure, data, and communications from unauthorized access and attacks.
</div>

<h3>The CIA Triad</h3>
<table class="notes-table">
    <tr><th>Principle</th><th>Meaning</th><th>Protection Methods</th></tr>
    <tr><td><strong>Confidentiality</strong></td><td>Data only seen by authorized users</td><td>Encryption, access control</td></tr>
    <tr><td><strong>Integrity</strong></td><td>Data hasn't been tampered with</td><td>Hashing, digital signatures</td></tr>
    <tr><td><strong>Availability</strong></td><td>Systems accessible when needed</td><td>Redundancy, backups</td></tr>
</table>

<h3>Common Network Attacks</h3>

<h4>DDoS Attack</h4>
<div class="example-box">
<pre><code>Normal: Server ← 1000 requests/sec = OK ✓
DDoS:   Server ← 10,000,000 requests/sec = CRASH! ✗

Protection: DDoS mitigation services, rate limiting</code></pre>
</div>

<h4>Man-in-the-Middle Attack</h4>
<div class="example-box">
<pre><code>Normal:  You ←→ Bank Website (encrypted)
MITM:    You ←→ Attacker ←→ Bank Website

Protection: HTTPS, certificate verification, VPNs</code></pre>
</div>

<h4>SQL Injection</h4>
<div class="example-box">
<pre><code>Normal login: username='john' AND password='secret'

SQL Injection: username='' OR '1'='1'
→ Always TRUE, bypasses authentication!

Protection: Input validation, parameterized queries</code></pre>
</div>

<h3>Security Technologies</h3>

<h4>Firewalls</h4>
<div class="example-box">
<pre><code>ALLOW: Port 443 (HTTPS)
ALLOW: Port 80 (HTTP)
DENY: Port 23 (Telnet - insecure)
DENY: All other incoming traffic</code></pre>
</div>

<h4>Encryption Types</h4>
<table class="notes-table">
    <tr><th>Type</th><th>How It Works</th><th>Example</th></tr>
    <tr><td><strong>Symmetric</strong></td><td>Same key encrypts and decrypts</td><td>AES - file encryption</td></tr>
    <tr><td><strong>Asymmetric</strong></td><td>Public key encrypts, private key decrypts</td><td>HTTPS, digital signatures</td></tr>
</table>

<h4>VPN (Virtual Private Network)</h4>
<ul>
    <li>Creates encrypted tunnel between your device and VPN server</li>
    <li>Hides your real IP address</li>
    <li>Protects data on public Wi-Fi</li>
</ul>

<h4>Multi-Factor Authentication (MFA)</h4>
<table class="notes-table">
    <tr><th>Factor</th><th>Type</th><th>Examples</th></tr>
    <tr><td><strong>Knowledge</strong></td><td>Something you KNOW</td><td>Password, PIN</td></tr>
    <tr><td><strong>Possession</strong></td><td>Something you HAVE</td><td>Phone, hardware token</td></tr>
    <tr><td><strong>Inherence</strong></td><td>Something you ARE</td><td>Fingerprint, face scan</td></tr>
</table>

<h3>Best Practices</h3>
<div class="info-box">
    <ul>
        <li>Use strong, unique passwords</li>
        <li>Enable MFA wherever possible</li>
        <li>Keep software updated</li>
        <li>Be suspicious of unexpected emails/links</li>
        <li>Use HTTPS websites for sensitive data</li>
        <li>Back up important data regularly</li>
    </ul>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know the CIA triad</li>
        <li>Be able to explain DDoS, MITM, phishing, SQL injection</li>
        <li>Understand symmetric vs asymmetric encryption</li>
        <li>Know the three authentication factors</li>
    </ul>
</div>
            `
        },
        'Security Threats': {
            content: `
<h2>Security Threats</h2>
<div class="definition-box">
    <strong>Security Threat:</strong> Any potential danger that could exploit a vulnerability to harm a computer system, network, or data.
</div>

<h3>Malware (Malicious Software)</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th><th>How It Spreads</th></tr>
    <tr><td><strong>Virus</strong></td><td>Attaches to files, damages system when file is opened</td><td>Email attachments, downloads</td></tr>
    <tr><td><strong>Worm</strong></td><td>Self-replicates across networks without user action</td><td>Network connections</td></tr>
    <tr><td><strong>Trojan</strong></td><td>Disguised as legitimate software, creates backdoor</td><td>Downloads, fake software</td></tr>
    <tr><td><strong>Ransomware</strong></td><td>Encrypts files, demands payment for decryption</td><td>Email, malicious websites</td></tr>
    <tr><td><strong>Spyware</strong></td><td>Secretly monitors and collects user data</td><td>Hidden in software</td></tr>
    <tr><td><strong>Adware</strong></td><td>Displays unwanted advertisements</td><td>Free software bundles</td></tr>
</table>

<h3>Social Engineering</h3>
<p>Attacks that manipulate PEOPLE rather than technology:</p>
<table class="notes-table">
    <tr><th>Attack</th><th>Description</th></tr>
    <tr><td><strong>Phishing</strong></td><td>Fake emails/websites that trick users into revealing passwords or personal info</td></tr>
    <tr><td><strong>Shoulder surfing</strong></td><td>Watching someone enter passwords or PINs</td></tr>
    <tr><td><strong>Pretexting</strong></td><td>Creating a fake scenario to get information</td></tr>
    <tr><td><strong>Baiting</strong></td><td>Leaving infected USB drives for people to find</td></tr>
</table>

<h3>Other Threats</h3>
<table class="notes-table">
    <tr><th>Threat</th><th>Description</th></tr>
    <tr><td><strong>Brute force</strong></td><td>Trying every possible password combination</td></tr>
    <tr><td><strong>SQL injection</strong></td><td>Inserting malicious code into website forms to access databases</td></tr>
    <tr><td><strong>DDoS attack</strong></td><td>Overwhelming a server with traffic to crash it</td></tr>
    <tr><td><strong>Man-in-the-middle</strong></td><td>Intercepting communications between two parties</td></tr>
    <tr><td><strong>Data theft</strong></td><td>Stealing sensitive information</td></tr>
</table>

<div class="example-box">
    <h4>Phishing Example</h4>
    <p>Email: "Your bank account has been compromised! Click here to verify your details."</p>
    <p>Link goes to fake website that looks like your bank but steals your login.</p>
</div>

<div class="tip-box">
    <strong>Remember:</strong> Social engineering targets PEOPLE, not systems. The best technical security can be bypassed if someone is tricked into giving away their password!
</div>
            `
        },
        'Security Prevention': {
            content: `
<h2>Security Prevention</h2>
<div class="definition-box">
    <strong>Defense in Depth:</strong> Using multiple layers of security so that if one layer fails, others still protect the system.
</div>

<h3>Technical Security Measures</h3>
<table class="notes-table">
    <tr><th>Measure</th><th>What It Does</th><th>Protects Against</th></tr>
    <tr><td><strong>Firewall</strong></td><td>Filters incoming/outgoing network traffic based on rules</td><td>Unauthorized access, some malware</td></tr>
    <tr><td><strong>Antivirus</strong></td><td>Detects and removes malicious software</td><td>Viruses, worms, trojans</td></tr>
    <tr><td><strong>Encryption</strong></td><td>Scrambles data so only authorized users can read it</td><td>Data theft, eavesdropping</td></tr>
    <tr><td><strong>Backups</strong></td><td>Creates copies of data for recovery</td><td>Ransomware, data loss</td></tr>
    <tr><td><strong>Updates/Patches</strong></td><td>Fixes security vulnerabilities in software</td><td>Exploits of known bugs</td></tr>
</table>

<h3>Authentication Methods</h3>
<table class="notes-table">
    <tr><th>Method</th><th>Type</th><th>Example</th></tr>
    <tr><td><strong>Password</strong></td><td>Something you KNOW</td><td>Secret phrase</td></tr>
    <tr><td><strong>Token/Phone</strong></td><td>Something you HAVE</td><td>Code sent to phone</td></tr>
    <tr><td><strong>Biometrics</strong></td><td>Something you ARE</td><td>Fingerprint, face scan</td></tr>
</table>

<h3>Two-Factor Authentication (2FA)</h3>
<div class="definition-box">
    <strong>2FA:</strong> Requires TWO different types of verification - something you know PLUS something you have (or are).
</div>
<div class="example-box">
    <p><strong>Example:</strong> Enter password (something you know) + enter code from phone (something you have)</p>
</div>

<h3>Strong Password Guidelines</h3>
<ul>
    <li>At least 8 characters (12+ is better)</li>
    <li>Mix of uppercase, lowercase, numbers, and symbols</li>
    <li>No personal information (name, birthday)</li>
    <li>Different password for each account</li>
    <li>Consider using a password manager</li>
</ul>

<h3>User Training</h3>
<ul>
    <li>Recognize phishing emails</li>
    <li>Don't click suspicious links</li>
    <li>Report security concerns</li>
    <li>Lock computers when away</li>
    <li>Don't share passwords</li>
</ul>

<div class="tip-box">
    <strong>Exam Tip:</strong> Security requires BOTH technical measures (firewalls, encryption) AND human measures (training, policies). Technology alone isn't enough!
</div>
            `
        }
    },

    'bigger-picture': {
        'Environmental Impact': {
            content: `
<h2>Environmental Impact of Computing</h2>

<h3>Energy Consumption</h3>
<ul>
    <li>Data centers use massive amounts of electricity</li>
    <li>Cooling systems required for servers</li>
    <li>Manufacturing devices requires energy and resources</li>
</ul>

<h3>E-Waste</h3>
<div class="definition-box">
    <strong>E-Waste:</strong> Discarded electronic devices that can contain hazardous materials.
</div>
<ul>
    <li>Toxic materials: lead, mercury, cadmium</li>
    <li>Often shipped to developing countries</li>
    <li>Improper disposal contaminates soil/water</li>
</ul>

<h3>Positive Impacts</h3>
<ul>
    <li><strong>Remote working:</strong> Reduces commuting/emissions</li>
    <li><strong>Smart systems:</strong> Optimize energy use</li>
    <li><strong>Paperless offices:</strong> Reduce deforestation</li>
    <li><strong>Video conferencing:</strong> Reduces travel</li>
</ul>

<h3>Solutions</h3>
<ul>
    <li>Recycling programs</li>
    <li>Energy-efficient hardware</li>
    <li>Renewable energy for data centers</li>
    <li>Extending device lifespans</li>
</ul>
            `
        },
        'Ethical Issues': {
            content: `
<h2>Ethical Issues in Computing</h2>

<h3>Privacy</h3>
<ul>
    <li>Companies collecting personal data</li>
    <li>Surveillance cameras and tracking</li>
    <li>Social media data mining</li>
    <li>Right to be forgotten</li>
</ul>

<h3>Digital Divide</h3>
<div class="definition-box">
    Gap between those with access to technology and those without.
</div>
<ul>
    <li>Economic factors</li>
    <li>Geographic location (rural vs urban)</li>
    <li>Age and digital literacy</li>
</ul>

<h3>AI and Automation</h3>
<ul>
    <li>Job displacement</li>
    <li>Algorithmic bias</li>
    <li>Decision-making accountability</li>
    <li>Autonomous weapons concerns</li>
</ul>

<h3>Social Issues</h3>
<ul>
    <li>Cyberbullying</li>
    <li>Screen addiction</li>
    <li>Spread of misinformation</li>
    <li>Echo chambers and polarization</li>
</ul>

<div class="tip-box">
    <strong>Key principle:</strong> Technology itself is neutral - it's how we use it that raises ethical questions.
</div>
            `
        },
        'Copyright & Licensing': {
            content: `
<h2>Copyright and Licensing</h2>

<h3>Copyright</h3>
<div class="definition-box">
    <strong>Copyright:</strong> Legal protection giving creators exclusive rights to their work.
</div>
<ul>
    <li>Automatic - no registration needed</li>
    <li>Covers: software, music, images, text</li>
    <li>Prevents unauthorized copying/distribution</li>
</ul>

<h3>Software Licenses</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th></tr>
    <tr><td><strong>Proprietary</strong></td><td>Paid, closed source, restrictions apply</td></tr>
    <tr><td><strong>Open Source</strong></td><td>Free to use/modify, source code available</td></tr>
    <tr><td><strong>Freeware</strong></td><td>Free to use but not modify</td></tr>
    <tr><td><strong>Shareware</strong></td><td>Free trial, pay for full version</td></tr>
</table>

<h3>Creative Commons</h3>
<p>Flexible licenses for sharing creative work:</p>
<ul>
    <li>BY - Attribution required</li>
    <li>SA - Share-alike (same license)</li>
    <li>NC - Non-commercial only</li>
    <li>ND - No derivatives</li>
</ul>

<div class="tip-box">
    <strong>Piracy is illegal:</strong> Downloading/sharing copyrighted material without permission is a criminal offense.
</div>
            `
        },
        'Artificial Intelligence': {
            content: `
<h2>Artificial Intelligence</h2>
<div class="definition-box">
    <strong>AI:</strong> Computer systems that can perform tasks that normally require human intelligence.
</div>

<h3>Types of AI</h3>
<ul>
    <li><strong>Narrow AI:</strong> Specialized tasks (Siri, chess programs)</li>
    <li><strong>General AI:</strong> Human-level intelligence (theoretical)</li>
    <li><strong>Machine Learning:</strong> Systems that improve from experience</li>
</ul>

<h3>Applications</h3>
<table class="notes-table">
    <tr><th>Field</th><th>Examples</th></tr>
    <tr><td>Healthcare</td><td>Disease diagnosis, drug discovery</td></tr>
    <tr><td>Transport</td><td>Self-driving cars, traffic prediction</td></tr>
    <tr><td>Finance</td><td>Fraud detection, trading algorithms</td></tr>
    <tr><td>Entertainment</td><td>Recommendations, game AI</td></tr>
</table>

<h3>Concerns</h3>
<ul>
    <li>Job displacement</li>
    <li>Privacy implications</li>
    <li>Bias in algorithms</li>
    <li>Accountability for AI decisions</li>
    <li>Security risks</li>
</ul>

<div class="tip-box">
    <strong>Key point:</strong> AI augments human capabilities but raises important ethical questions about control and responsibility.
</div>
            `
        },
        'Automation & Robotics': {
            content: `
<h2>Automation & Robotics</h2>
<div class="definition-box">
    <strong>Automation:</strong> Using technology to perform tasks with minimal human intervention.
</div>

<h3>Types of Automation</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th><th>Example</th></tr>
    <tr><td><strong>Fixed</strong></td><td>Repetitive, unchanging tasks</td><td>Assembly line welding</td></tr>
    <tr><td><strong>Programmable</strong></td><td>Can be reprogrammed for different tasks</td><td>CNC machines</td></tr>
    <tr><td><strong>Flexible</strong></td><td>Adapts in real-time</td><td>Warehouse robots</td></tr>
</table>

<h3>Robots in Society</h3>
<ul>
    <li><strong>Manufacturing:</strong> Assembly, welding, painting cars</li>
    <li><strong>Healthcare:</strong> Surgical robots, patient care</li>
    <li><strong>Domestic:</strong> Vacuum cleaners, lawn mowers</li>
    <li><strong>Exploration:</strong> Space rovers, deep sea drones</li>
    <li><strong>Military:</strong> Bomb disposal, drones</li>
</ul>

<h3>Advantages of Automation</h3>
<ul>
    <li>Faster and more efficient</li>
    <li>Consistent quality (no human error)</li>
    <li>Can work 24/7 without breaks</li>
    <li>Can work in dangerous environments</li>
    <li>Reduces long-term costs</li>
</ul>

<h3>Disadvantages of Automation</h3>
<ul>
    <li>Job losses - unemployment</li>
    <li>High initial cost</li>
    <li>Requires skilled maintenance</li>
    <li>Lacks human judgment/creativity</li>
    <li>Technical failures can halt production</li>
</ul>

<div class="tip-box">
    <strong>Key Issue:</strong> Balance between efficiency gains and social impact on employment.
</div>
            `
        },
        'Digital Currency': {
            content: `
<h2>Digital Currency & Blockchain</h2>
<div class="definition-box">
    <strong>Digital Currency:</strong> Electronic money that exists only digitally, with no physical form like coins or notes.
</div>

<h3>Types of Digital Currency</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th><th>Example</th></tr>
    <tr><td><strong>Cryptocurrency</strong></td><td>Decentralized, uses blockchain</td><td>Bitcoin, Ethereum</td></tr>
    <tr><td><strong>Central Bank Digital</strong></td><td>Government-issued digital money</td><td>Digital Yuan</td></tr>
    <tr><td><strong>Virtual Currency</strong></td><td>Used in specific platforms</td><td>Game credits</td></tr>
</table>

<h3>Blockchain Technology</h3>
<div class="definition-box">
    <strong>Blockchain:</strong> A distributed ledger that records transactions across many computers, making it nearly impossible to alter.
</div>

<h4>How Blockchain Works:</h4>
<ol>
    <li>Transaction is requested</li>
    <li>Transaction broadcast to network of computers</li>
    <li>Network validates the transaction</li>
    <li>Transaction added to a "block"</li>
    <li>Block added to the chain (permanent record)</li>
</ol>

<h3>Advantages</h3>
<ul>
    <li>Decentralized - no single point of control</li>
    <li>Transparent - all transactions visible</li>
    <li>Secure - cryptographically protected</li>
    <li>Fast international transfers</li>
    <li>Lower transaction fees</li>
</ul>

<h3>Disadvantages</h3>
<ul>
    <li>Volatile value (prices fluctuate wildly)</li>
    <li>Used for illegal transactions</li>
    <li>Environmental impact (energy for mining)</li>
    <li>Not widely accepted</li>
    <li>No consumer protection</li>
</ul>

<div class="tip-box">
    <strong>Key Point:</strong> Blockchain has uses beyond currency - supply chain tracking, voting systems, digital identity.
</div>
            `
        }
    },

    'databases': {
        'Database Concepts': {
            content: `
<h2>Database Concepts</h2>
<div class="definition-box">
    <strong>Database:</strong> An organized collection of structured data, stored electronically. Databases allow efficient storage, retrieval, and management of large amounts of data.
</div>

<h3>Why Use Databases?</h3>
<ul>
    <li>Store large amounts of data efficiently</li>
    <li>Multiple users can access simultaneously</li>
    <li>Easy to search and filter data</li>
    <li>Reduce data redundancy (duplication)</li>
    <li>Maintain data integrity and consistency</li>
</ul>

<h3>Database vs Spreadsheet</h3>
<table class="notes-table">
    <tr><th>Feature</th><th>Database</th><th>Spreadsheet</th></tr>
    <tr><td><strong>Data volume</strong></td><td>Millions of records</td><td>Thousands of rows</td></tr>
    <tr><td><strong>Multiple users</strong></td><td>Yes, simultaneously</td><td>Limited</td></tr>
    <tr><td><strong>Data relationships</strong></td><td>Links between tables</td><td>Limited</td></tr>
    <tr><td><strong>Data integrity</strong></td><td>Strong validation</td><td>Basic</td></tr>
    <tr><td><strong>Complexity</strong></td><td>Requires training</td><td>Easy to use</td></tr>
</table>

<h3>Key Database Terms</h3>
<table class="notes-table">
    <tr><th>Term</th><th>Definition</th><th>Example</th></tr>
    <tr><td><strong>Table</strong></td><td>Collection of related data in rows/columns</td><td>Students table</td></tr>
    <tr><td><strong>Record (Row)</strong></td><td>Single entry in a table</td><td>One student's data</td></tr>
    <tr><td><strong>Field (Column)</strong></td><td>Single piece of data</td><td>StudentName, Age</td></tr>
    <tr><td><strong>Primary Key</strong></td><td>Unique identifier for each record</td><td>StudentID</td></tr>
    <tr><td><strong>Foreign Key</strong></td><td>Links to primary key in another table</td><td>ClassID in Students</td></tr>
</table>

<h3>Example Database Structure</h3>
<div class="example-box">
    <h4>Students Table</h4>
<pre><code>| StudentID | FirstName | LastName | ClassID | Age |
|-----------|-----------|----------|---------|-----|
| S001      | John      | Smith    | C1      | 15  |
| S002      | Emma      | Jones    | C2      | 16  |
| S003      | Ali       | Khan     | C1      | 15  |

Primary Key: StudentID (unique for each student)
Foreign Key: ClassID (links to Classes table)</code></pre>
</div>

<div class="tip-box">
    <strong>Exam Tip:</strong> Primary keys must be UNIQUE and NOT NULL. They identify each record distinctly.
</div>
            `
        },
        'Primary & Foreign Keys': {
            content: `
<h2>Primary & Foreign Keys</h2>

<h3>Primary Key</h3>
<div class="definition-box">
    <strong>Primary Key:</strong> A field (or combination of fields) that uniquely identifies each record in a table. No two records can have the same primary key value.
</div>

<h4>Rules for Primary Keys:</h4>
<ul>
    <li><strong>Unique:</strong> No duplicates allowed</li>
    <li><strong>Not Null:</strong> Must have a value (cannot be empty)</li>
    <li><strong>Unchanging:</strong> Should not change over time</li>
    <li><strong>Simple:</strong> Preferably a single field</li>
</ul>

<h4>Good vs Bad Primary Keys:</h4>
<table class="notes-table">
    <tr><th>Good ✓</th><th>Bad ✗</th><th>Why?</th></tr>
    <tr><td>StudentID</td><td>Name</td><td>Names can be duplicated</td></tr>
    <tr><td>ISBN</td><td>BookTitle</td><td>Titles can repeat</td></tr>
    <tr><td>OrderNumber</td><td>OrderDate</td><td>Many orders same day</td></tr>
    <tr><td>NationalInsuranceNo</td><td>PhoneNumber</td><td>Phone numbers change</td></tr>
</table>

<h3>Foreign Key</h3>
<div class="definition-box">
    <strong>Foreign Key:</strong> A field in one table that links to the primary key of another table. It creates a relationship between two tables.
</div>

<h3>Example: School Database</h3>
<div class="example-box">
<pre><code>CLASSES Table                    STUDENTS Table
+---------+------------+         +-----------+-----------+---------+
| ClassID | ClassName  |         | StudentID | Name      | ClassID |
+---------+------------+         +-----------+-----------+---------+
| C1      | 10A        |         | S001      | John      | C1      |
| C2      | 10B        |    ←──  | S002      | Emma      | C2      |
| C3      | 11A        |    Link | S003      | Ali       | C1      |
+---------+------------+         +-----------+-----------+---------+
Primary Key: ClassID             Primary Key: StudentID
                                 Foreign Key: ClassID

The ClassID in STUDENTS links to ClassID in CLASSES
This tells us which class each student is in.</code></pre>
</div>

<h3>Why Use Foreign Keys?</h3>
<ul>
    <li><strong>Links tables:</strong> Creates relationships between data</li>
    <li><strong>Reduces redundancy:</strong> Store class info once, reference it many times</li>
    <li><strong>Data integrity:</strong> Can't add student to non-existent class</li>
    <li><strong>Easier updates:</strong> Change class name in one place</li>
</ul>

<div class="tip-box">
    <strong>Remember:</strong> Foreign key in one table → Primary key in another table. This creates the link!
</div>
            `
        },
        'SQL Queries': {
            content: `
<h2>SQL Queries</h2>
<div class="definition-box">
    <strong>SQL (Structured Query Language):</strong> The standard language for interacting with relational databases. Used to create, read, update, and delete data (CRUD operations).
</div>

<h3>The Four Main SQL Commands (CRUD)</h3>
<table class="notes-table">
    <tr><th>Operation</th><th>SQL Command</th><th>Purpose</th></tr>
    <tr><td><strong>Create</strong></td><td>INSERT</td><td>Add new records</td></tr>
    <tr><td><strong>Read</strong></td><td>SELECT</td><td>Retrieve data</td></tr>
    <tr><td><strong>Update</strong></td><td>UPDATE</td><td>Modify existing records</td></tr>
    <tr><td><strong>Delete</strong></td><td>DELETE</td><td>Remove records</td></tr>
</table>

<h2>SELECT - Retrieving Data</h2>
<p>The most common SQL command - gets data from tables.</p>

<h3>Basic SELECT Syntax</h3>
<pre><code class="language-sql">SELECT column1, column2, ...
FROM TableName
WHERE condition
ORDER BY column ASC/DESC;</code></pre>

<h3>SELECT Examples</h3>
<div class="example-box">
<pre><code class="language-sql">-- Get ALL columns from ALL students
SELECT * FROM Students

-- Get specific columns only
SELECT FirstName, LastName, Age FROM Students

-- Get students with a condition
SELECT * FROM Students WHERE Age > 16

-- Get students in a specific class
SELECT * FROM Students WHERE Class = "10A"

-- Get students sorted by name (A-Z)
SELECT * FROM Students ORDER BY LastName ASC

-- Get students sorted by age (highest first)
SELECT * FROM Students ORDER BY Age DESC

-- Combine conditions with AND
SELECT * FROM Students 
WHERE Age >= 16 AND Class = "10A"

-- Combine conditions with OR
SELECT * FROM Students 
WHERE Class = "10A" OR Class = "10B"</code></pre>
</div>

<h3>SQL Keywords for SELECT</h3>
<table class="notes-table">
    <tr><th>Keyword</th><th>Purpose</th><th>Example</th></tr>
    <tr><td><strong>SELECT</strong></td><td>Choose which columns to display</td><td>SELECT Name, Age</td></tr>
    <tr><td><strong>FROM</strong></td><td>Choose which table</td><td>FROM Students</td></tr>
    <tr><td><strong>WHERE</strong></td><td>Filter rows (condition)</td><td>WHERE Age > 16</td></tr>
    <tr><td><strong>AND</strong></td><td>Both conditions must be true</td><td>WHERE Age > 16 AND Class = "10A"</td></tr>
    <tr><td><strong>OR</strong></td><td>Either condition can be true</td><td>WHERE Class = "10A" OR Class = "10B"</td></tr>
    <tr><td><strong>ORDER BY</strong></td><td>Sort results</td><td>ORDER BY Name ASC</td></tr>
    <tr><td><strong>ASC</strong></td><td>Ascending order (A-Z, 0-9)</td><td>ORDER BY Age ASC</td></tr>
    <tr><td><strong>DESC</strong></td><td>Descending order (Z-A, 9-0)</td><td>ORDER BY Age DESC</td></tr>
    <tr><td><strong>*</strong></td><td>All columns</td><td>SELECT * FROM Students</td></tr>
</table>

<h3>Comparison Operators</h3>
<table class="notes-table">
    <tr><th>Operator</th><th>Meaning</th><th>Example</th></tr>
    <tr><td>=</td><td>Equal to</td><td>WHERE Class = "10A"</td></tr>
    <tr><td><> or !=</td><td>Not equal to</td><td>WHERE Status <> "Absent"</td></tr>
    <tr><td>></td><td>Greater than</td><td>WHERE Age > 15</td></tr>
    <tr><td><</td><td>Less than</td><td>WHERE Score < 50</td></tr>
    <tr><td>>=</td><td>Greater than or equal</td><td>WHERE Age >= 18</td></tr>
    <tr><td><=</td><td>Less than or equal</td><td>WHERE Price <= 100</td></tr>
    <tr><td>LIKE</td><td>Pattern matching</td><td>WHERE Name LIKE "J%"</td></tr>
    <tr><td>BETWEEN</td><td>Within a range</td><td>WHERE Age BETWEEN 16 AND 18</td></tr>
    <tr><td>IN</td><td>Matches any value in list</td><td>WHERE Class IN ("10A", "10B", "10C")</td></tr>
</table>

<h3>Wildcards with LIKE</h3>
<table class="notes-table">
    <tr><th>Wildcard</th><th>Meaning</th><th>Example</th><th>Matches</th></tr>
    <tr><td>%</td><td>Any number of characters</td><td>LIKE "J%"</td><td>John, Jane, James</td></tr>
    <tr><td>%</td><td>Any number of characters</td><td>LIKE "%son"</td><td>Johnson, Wilson</td></tr>
    <tr><td>%</td><td>Any number of characters</td><td>LIKE "%an%"</td><td>Daniel, Fran, Andrew</td></tr>
    <tr><td>_</td><td>Exactly one character</td><td>LIKE "J___"</td><td>John, Jane (4 letters)</td></tr>
</table>

<h2>INSERT - Adding New Records</h2>
<p>Adds new rows to a table.</p>

<h3>INSERT Syntax</h3>
<pre><code class="language-sql">INSERT INTO TableName (column1, column2, ...)
VALUES (value1, value2, ...);</code></pre>

<h3>INSERT Examples</h3>
<div class="example-box">
<pre><code class="language-sql">-- Insert a new student (specifying columns)
INSERT INTO Students (StudentID, FirstName, LastName, Age, Class)
VALUES ("S100", "Emma", "Watson", 16, "10B");

-- Insert when adding all columns in order
INSERT INTO Students
VALUES ("S101", "Tom", "Holland", 17, "11A");

-- Insert multiple records
INSERT INTO Students (StudentID, FirstName, LastName, Age, Class)
VALUES 
    ("S102", "Chris", "Evans", 16, "10A"),
    ("S103", "Robert", "Downey", 17, "11B");</code></pre>
</div>

<h2>UPDATE - Modifying Existing Records</h2>
<p>Changes data in existing rows.</p>

<h3>UPDATE Syntax</h3>
<pre><code class="language-sql">UPDATE TableName
SET column1 = value1, column2 = value2, ...
WHERE condition;</code></pre>

<div class="warning">
    <strong>⚠️ WARNING:</strong> Always use WHERE with UPDATE! Without it, ALL records will be updated!
</div>

<h3>UPDATE Examples</h3>
<div class="example-box">
<pre><code class="language-sql">-- Update a specific student's age
UPDATE Students
SET Age = 17
WHERE StudentID = "S100";

-- Update multiple fields
UPDATE Students
SET Age = 18, Class = "12A"
WHERE StudentID = "S100";

-- Update all students in a class
UPDATE Students
SET Class = "11A"
WHERE Class = "10A";

-- Increase all prices by 10%
UPDATE Products
SET Price = Price * 1.10;

-- DANGEROUS - updates ALL records!
UPDATE Students
SET Class = "10A";    -- Missing WHERE!</code></pre>
</div>

<h2>DELETE - Removing Records</h2>
<p>Removes rows from a table.</p>

<h3>DELETE Syntax</h3>
<pre><code class="language-sql">DELETE FROM TableName
WHERE condition;</code></pre>

<div class="warning">
    <strong>⚠️ WARNING:</strong> Always use WHERE with DELETE! Without it, ALL records will be deleted!
</div>

<h3>DELETE Examples</h3>
<div class="example-box">
<pre><code class="language-sql">-- Delete a specific student
DELETE FROM Students
WHERE StudentID = "S100";

-- Delete all students in a class
DELETE FROM Students
WHERE Class = "10A";

-- Delete students over 18
DELETE FROM Students
WHERE Age > 18;

-- DANGEROUS - deletes ALL records!
DELETE FROM Students;    -- Missing WHERE!</code></pre>
</div>

<h2>Putting It All Together - Example Queries</h2>

<div class="example-box">
    <h4>Given this Students table:</h4>
<pre><code>| StudentID | FirstName | LastName | Age | Class | Score |
|-----------|-----------|----------|-----|-------|-------|
| S001      | John      | Smith    | 15  | 10A   | 78    |
| S002      | Emma      | Jones    | 16  | 10B   | 92    |
| S003      | Ali       | Khan     | 15  | 10A   | 65    |
| S004      | Sarah     | Wilson   | 17  | 11A   | 88    |
| S005      | James     | Brown    | 16  | 10B   | 71    |</code></pre>

    <h4>Query Examples:</h4>
<pre><code class="language-sql">-- 1. Find all students in class 10A
SELECT * FROM Students WHERE Class = "10A";
-- Returns: John Smith, Ali Khan

-- 2. Find students aged 16 or over, sorted by score
SELECT FirstName, LastName, Score FROM Students
WHERE Age >= 16
ORDER BY Score DESC;
-- Returns: Emma (92), Sarah (88), James (71)

-- 3. Find students whose name starts with 'J'
SELECT * FROM Students WHERE FirstName LIKE "J%";
-- Returns: John Smith, James Brown

-- 4. Add a new student
INSERT INTO Students (StudentID, FirstName, LastName, Age, Class, Score)
VALUES ("S006", "Mia", "Taylor", 15, "10A", 85);

-- 5. Update Ali's score to 70
UPDATE Students SET Score = 70 WHERE StudentID = "S003";

-- 6. Delete students with score below 70
DELETE FROM Students WHERE Score < 70;</code></pre>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <p>Using the Students table above, write SQL queries to:</p>
    <ol>
        <li>Find all students aged 15</li>
        <li>Find students with scores between 70 and 90</li>
        <li>Find all students sorted by LastName alphabetically</li>
        <li>Update James Brown's class to "11A"</li>
        <li>Delete the student with StudentID "S005"</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
<pre><code class="language-sql">-- 1
SELECT * FROM Students WHERE Age = 15;

-- 2
SELECT * FROM Students WHERE Score >= 70 AND Score <= 90;
-- OR: SELECT * FROM Students WHERE Score BETWEEN 70 AND 90;

-- 3
SELECT * FROM Students ORDER BY LastName ASC;

-- 4
UPDATE Students SET Class = "11A" WHERE FirstName = "James" AND LastName = "Brown";
-- OR: UPDATE Students SET Class = "11A" WHERE StudentID = "S005";

-- 5
DELETE FROM Students WHERE StudentID = "S005";</code></pre>
    </details>
</div>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>SQL keywords are usually written in UPPERCASE (but not required)</li>
        <li>Text values need quotes: "John" or 'John'</li>
        <li>Numbers don't need quotes: 16</li>
        <li>* means "all columns"</li>
        <li>Always use WHERE with UPDATE and DELETE to avoid changing all records!</li>
        <li>End statements with semicolon ; (good practice)</li>
    </ul>
</div>

<div class="warning">
    <strong>⚠️ Common Mistakes:</strong>
    <ul>
        <li>Forgetting WHERE in UPDATE/DELETE (changes ALL records!)</li>
        <li>Using = instead of LIKE for pattern matching</li>
        <li>Forgetting quotes around text values</li>
        <li>Wrong order of keywords (SELECT...FROM...WHERE...ORDER BY)</li>
    </ul>
</div>
            `
        },
        'Data Validation in Databases': {
            content: `
<h2>Data Validation in Databases</h2>
<div class="definition-box">
    <strong>Validation:</strong> Rules applied to database fields to ensure data entered is reasonable and appropriate.
</div>

<h3>Validation Types in Databases</h3>
<table class="notes-table">
    <tr><th>Type</th><th>Description</th><th>Example</th></tr>
    <tr><td><strong>Presence Check</strong></td><td>Field cannot be left empty</td><td>CustomerName required</td></tr>
    <tr><td><strong>Range Check</strong></td><td>Value must be within limits</td><td>Age between 0-120</td></tr>
    <tr><td><strong>Type Check</strong></td><td>Data must be correct type</td><td>Age must be integer</td></tr>
    <tr><td><strong>Length Check</strong></td><td>Text must be certain length</td><td>Postcode max 8 chars</td></tr>
    <tr><td><strong>Format Check</strong></td><td>Must match pattern</td><td>Email contains @</td></tr>
    <tr><td><strong>Lookup Check</strong></td><td>Must exist in another table</td><td>ClassID must exist</td></tr>
</table>

<h3>Field Properties</h3>
<table class="notes-table">
    <tr><th>Property</th><th>Purpose</th></tr>
    <tr><td><strong>Data Type</strong></td><td>Integer, Text, Date, Boolean, etc.</td></tr>
    <tr><td><strong>Field Size</strong></td><td>Maximum characters allowed</td></tr>
    <tr><td><strong>Required</strong></td><td>Yes/No - presence check</td></tr>
    <tr><td><strong>Default Value</strong></td><td>Automatic value if none entered</td></tr>
    <tr><td><strong>Validation Rule</strong></td><td>Custom rule (e.g., >0 AND <100)</td></tr>
    <tr><td><strong>Input Mask</strong></td><td>Format template</td></tr>
</table>

<h3>Referential Integrity</h3>
<div class="definition-box">
    <strong>Referential Integrity:</strong> Ensures relationships between tables remain valid. You cannot add a foreign key value that doesn't exist as a primary key in the related table.
</div>

<div class="example-box">
    <p><strong>Example:</strong> If ClassID "C5" doesn't exist in the Classes table, you cannot add a student with ClassID = "C5" in the Students table.</p>
</div>

<div class="tip-box">
    <strong>Key Point:</strong> Validation ensures data QUALITY. Without it, databases fill with errors that cause problems later.
</div>
            `
        }
    },

    'web-development': {
        'HTML Basics': {
            content: `
<h2>HTML Basics</h2>
<div class="definition-box">
    <strong>HTML (HyperText Markup Language):</strong> The standard language for creating web pages. HTML defines the structure and content of a webpage using tags.
</div>

<h3>HTML Document Structure</h3>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
  &lt;head&gt;
    &lt;title&gt;Page Title&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;h1&gt;Main Heading&lt;/h1&gt;
    &lt;p&gt;This is a paragraph.&lt;/p&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>

<h3>Common HTML Tags</h3>
<table class="notes-table">
    <tr><th>Tag</th><th>Purpose</th><th>Example</th></tr>
    <tr><td><strong>&lt;h1&gt; - &lt;h6&gt;</strong></td><td>Headings (h1 largest)</td><td>&lt;h1&gt;Title&lt;/h1&gt;</td></tr>
    <tr><td><strong>&lt;p&gt;</strong></td><td>Paragraph</td><td>&lt;p&gt;Text here&lt;/p&gt;</td></tr>
    <tr><td><strong>&lt;a&gt;</strong></td><td>Hyperlink</td><td>&lt;a href="url"&gt;Click&lt;/a&gt;</td></tr>
    <tr><td><strong>&lt;img&gt;</strong></td><td>Image</td><td>&lt;img src="pic.jpg"&gt;</td></tr>
    <tr><td><strong>&lt;ul&gt; / &lt;ol&gt;</strong></td><td>Lists (unordered/ordered)</td><td>&lt;ul&gt;&lt;li&gt;Item&lt;/li&gt;&lt;/ul&gt;</td></tr>
    <tr><td><strong>&lt;table&gt;</strong></td><td>Table</td><td>&lt;table&gt;&lt;tr&gt;&lt;td&gt;&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;</td></tr>
    <tr><td><strong>&lt;div&gt;</strong></td><td>Division/container</td><td>&lt;div&gt;Content&lt;/div&gt;</td></tr>
    <tr><td><strong>&lt;br&gt;</strong></td><td>Line break</td><td>Line 1&lt;br&gt;Line 2</td></tr>
</table>

<h3>Attributes</h3>
<p>Tags can have attributes that provide additional information:</p>
<pre><code class="language-html">&lt;!-- Link with href attribute --&gt;
&lt;a href="https://google.com"&gt;Visit Google&lt;/a&gt;

&lt;!-- Image with src and alt attributes --&gt;
&lt;img src="photo.jpg" alt="Description of image"&gt;

&lt;!-- Element with id and class --&gt;
&lt;div id="header" class="container"&gt;Content&lt;/div&gt;</code></pre>

<h3>HTML Form Elements</h3>
<pre><code class="language-html">&lt;form action="submit.php" method="POST"&gt;
  &lt;label&gt;Name:&lt;/label&gt;
  &lt;input type="text" name="username"&gt;
  
  &lt;label&gt;Password:&lt;/label&gt;
  &lt;input type="password" name="pass"&gt;
  
  &lt;label&gt;Age:&lt;/label&gt;
  &lt;input type="number" name="age"&gt;
  
  &lt;button type="submit"&gt;Submit&lt;/button&gt;
&lt;/form&gt;</code></pre>

<div class="tip-box">
    <strong>Remember:</strong>
    <ul>
        <li>Tags usually come in pairs: &lt;p&gt;...&lt;/p&gt;</li>
        <li>Some tags are self-closing: &lt;img&gt;, &lt;br&gt;</li>
        <li>HTML defines STRUCTURE, CSS defines STYLE</li>
    </ul>
</div>
            `
        },
        'CSS Basics': {
            content: `
<h2>CSS Basics</h2>
<div class="definition-box">
    <strong>CSS (Cascading Style Sheets):</strong> A language used to describe the presentation and styling of HTML documents. CSS controls colors, fonts, layout, and more.
</div>

<h3>Ways to Add CSS</h3>
<table class="notes-table">
    <tr><th>Method</th><th>Example</th><th>Best For</th></tr>
    <tr><td><strong>Inline</strong></td><td>&lt;p style="color:red"&gt;</td><td>Single element</td></tr>
    <tr><td><strong>Internal</strong></td><td>&lt;style&gt; in &lt;head&gt;</td><td>Single page</td></tr>
    <tr><td><strong>External</strong></td><td>&lt;link rel="stylesheet"&gt;</td><td>Whole website</td></tr>
</table>

<h3>CSS Syntax</h3>
<pre><code class="language-css">selector {
    property: value;
    property: value;
}

/* Example */
h1 {
    color: blue;
    font-size: 24px;
    text-align: center;
}</code></pre>

<h3>CSS Selectors</h3>
<table class="notes-table">
    <tr><th>Selector</th><th>Example</th><th>Selects</th></tr>
    <tr><td><strong>Element</strong></td><td>p { }</td><td>All &lt;p&gt; elements</td></tr>
    <tr><td><strong>Class</strong></td><td>.intro { }</td><td>Elements with class="intro"</td></tr>
    <tr><td><strong>ID</strong></td><td>#header { }</td><td>Element with id="header"</td></tr>
    <tr><td><strong>Multiple</strong></td><td>h1, h2, p { }</td><td>All h1, h2, and p</td></tr>
</table>

<h3>Common CSS Properties</h3>
<pre><code class="language-css">/* Text styling */
color: red;              /* Text color */
font-size: 16px;         /* Text size */
font-family: Arial;      /* Font */
text-align: center;      /* Alignment */

/* Box styling */
background-color: yellow;
border: 1px solid black;
padding: 10px;           /* Inside spacing */
margin: 20px;            /* Outside spacing */

/* Size */
width: 200px;
height: 100px;</code></pre>

<h3>Colors in CSS</h3>
<pre><code class="language-css">/* Named colors */
color: red;
color: blue;

/* Hexadecimal */
color: #FF0000;     /* Red */
color: #00FF00;     /* Green */

/* RGB */
color: rgb(255, 0, 0);   /* Red */</code></pre>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Classes use . (dot): .myclass</li>
        <li>IDs use # (hash): #myid</li>
        <li>IDs should be unique, classes can be reused</li>
        <li>External CSS is best for larger websites</li>
    </ul>
</div>
            `
        }
    },

    'boolean-logic': {
        'Boolean Expressions': {
            content: `
<h2>Boolean Expressions</h2>
<div class="definition-box">
    <strong>Boolean Expression:</strong> An expression that evaluates to either TRUE (1) or FALSE (0). Used in programming conditions, logic circuits, and digital systems. Named after mathematician George Boole.
</div>

<h3>Boolean Operators</h3>
<table class="notes-table">
    <tr><th>Operator</th><th>Symbols</th><th>Description</th><th>Result is TRUE when...</th></tr>
    <tr><td><strong>AND</strong></td><td>∧ or · or &&</td><td>Logical conjunction</td><td>BOTH inputs are TRUE</td></tr>
    <tr><td><strong>OR</strong></td><td>∨ or + or ||</td><td>Logical disjunction</td><td>AT LEAST ONE input is TRUE</td></tr>
    <tr><td><strong>NOT</strong></td><td>¬ or ! or ‾ (overline)</td><td>Logical negation</td><td>Input is FALSE</td></tr>
    <tr><td><strong>XOR</strong></td><td>⊕</td><td>Exclusive OR</td><td>Inputs are DIFFERENT</td></tr>
    <tr><td><strong>NAND</strong></td><td>NOT AND</td><td>Negated AND</td><td>NOT both TRUE</td></tr>
    <tr><td><strong>NOR</strong></td><td>NOT OR</td><td>Negated OR</td><td>BOTH inputs are FALSE</td></tr>
</table>

<h3>Writing Boolean Expressions</h3>
<div class="example-box">
    <h4>Different notations:</h4>
    <table class="notes-table">
        <tr><th>Expression</th><th>Mathematical</th><th>Programming</th></tr>
        <tr><td>A AND B</td><td>A ∧ B or A · B</td><td>A && B</td></tr>
        <tr><td>A OR B</td><td>A ∨ B or A + B</td><td>A || B</td></tr>
        <tr><td>NOT A</td><td>¬A or Ā</td><td>!A or NOT A</td></tr>
        <tr><td>A XOR B</td><td>A ⊕ B</td><td>A ^ B</td></tr>
    </table>
</div>

<h3>Order of Operations (Precedence)</h3>
<p>When evaluating Boolean expressions without brackets, follow this order:</p>
<ol>
    <li><strong>Brackets ()</strong> - highest priority, evaluate first</li>
    <li><strong>NOT</strong></li>
    <li><strong>AND</strong></li>
    <li><strong>XOR</strong></li>
    <li><strong>OR</strong> - lowest priority, evaluate last</li>
</ol>

<div class="example-box">
    <h4>Evaluate: A OR B AND NOT C, where A=1, B=1, C=1</h4>
<pre><code>Step 1: NOT C = NOT 1 = 0         (NOT first)
Step 2: B AND 0 = 1 AND 0 = 0     (AND second)
Step 3: A OR 0 = 1 OR 0 = 1       (OR last)

Answer: 1 (TRUE)</code></pre>
</div>

<div class="example-box">
    <h4>Evaluate: (A OR B) AND NOT C, where A=0, B=1, C=0</h4>
<pre><code>Step 1: (A OR B) = (0 OR 1) = 1   (Brackets first)
Step 2: NOT C = NOT 0 = 1         (NOT second)
Step 3: 1 AND 1 = 1               (AND last)

Answer: 1 (TRUE)</code></pre>
</div>

<h2>Boolean Laws and Identities</h2>

<h3>Basic Laws</h3>
<table class="notes-table">
    <tr><th>Law</th><th>AND Form</th><th>OR Form</th></tr>
    <tr><td><strong>Identity</strong></td><td>A AND 1 = A</td><td>A OR 0 = A</td></tr>
    <tr><td><strong>Null</strong></td><td>A AND 0 = 0</td><td>A OR 1 = 1</td></tr>
    <tr><td><strong>Idempotent</strong></td><td>A AND A = A</td><td>A OR A = A</td></tr>
    <tr><td><strong>Complement</strong></td><td>A AND NOT A = 0</td><td>A OR NOT A = 1</td></tr>
    <tr><td><strong>Double Negation</strong></td><td colspan="2">NOT (NOT A) = A</td></tr>
    <tr><td><strong>Commutative</strong></td><td>A AND B = B AND A</td><td>A OR B = B OR A</td></tr>
    <tr><td><strong>Associative</strong></td><td>(A AND B) AND C = A AND (B AND C)</td><td>(A OR B) OR C = A OR (B OR C)</td></tr>
</table>

<h2>De Morgan's Laws - VERY IMPORTANT!</h2>

<div class="definition-box">
    <strong>De Morgan's Laws:</strong> Two rules for converting between AND and OR expressions by using NOT. Essential for simplifying Boolean expressions.
</div>

<h3>The Two Laws</h3>
<table class="notes-table">
    <tr><th>Law</th><th>Formula</th><th>In Words</th></tr>
    <tr><td><strong>First Law</strong></td><td>NOT (A AND B) = (NOT A) OR (NOT B)</td><td>"NOT both" = "either NOT"</td></tr>
    <tr><td><strong>Second Law</strong></td><td>NOT (A OR B) = (NOT A) AND (NOT B)</td><td>"NOT either" = "both NOT"</td></tr>
</table>

<div class="tip-box">
    <strong>Memory Trick:</strong> "Break the line, change the sign"<br>
    When you push NOT through brackets:<br>
    • AND becomes OR<br>
    • OR becomes AND<br>
    • Each term gets inverted
</div>

<h3>De Morgan's Examples</h3>
<div class="example-box">
    <h4>Example 1: Simplify NOT (A AND B)</h4>
<pre><code>Using De Morgan's First Law:
NOT (A AND B) = (NOT A) OR (NOT B)

Verification with truth table:
A | B | A AND B | NOT(A AND B) | NOT A | NOT B | (NOT A) OR (NOT B)
0 | 0 |    0    |      1       |   1   |   1   |         1
0 | 1 |    0    |      1       |   1   |   0   |         1
1 | 0 |    0    |      1       |   0   |   1   |         1
1 | 1 |    1    |      0       |   0   |   0   |         0

Both columns match! ✓</code></pre>
</div>

<div class="example-box">
    <h4>Example 2: Simplify NOT (P OR Q)</h4>
<pre><code>Using De Morgan's Second Law:
NOT (P OR Q) = (NOT P) AND (NOT Q)

Real-world meaning:
"It's NOT raining OR snowing" 
means
"It's NOT raining AND it's NOT snowing"</code></pre>
</div>

<div class="example-box">
    <h4>Example 3: Simplify NOT ((NOT A) AND B)</h4>
<pre><code>Step 1: Apply De Morgan's First Law
NOT ((NOT A) AND B) = (NOT (NOT A)) OR (NOT B)

Step 2: Apply Double Negation
(NOT (NOT A)) = A

Final answer: A OR (NOT B)</code></pre>
</div>

<h2>Simplification Techniques</h2>

<h3>Using Boolean Laws to Simplify</h3>
<div class="example-box">
    <h4>Simplify: A AND (A OR B)</h4>
<pre><code>Using Absorption Law:
A AND (A OR B) = A

Proof:
If A = 0: 0 AND (0 OR B) = 0 AND B = 0 = A ✓
If A = 1: 1 AND (1 OR B) = 1 AND 1 = 1 = A ✓</code></pre>
</div>

<div class="example-box">
    <h4>Simplify: (A AND B) OR (A AND NOT B)</h4>
<pre><code>Step 1: Factor out A (Distributive Law)
= A AND (B OR NOT B)

Step 2: Apply Complement Law (B OR NOT B = 1)
= A AND 1

Step 3: Apply Identity Law
= A

Final answer: A</code></pre>
</div>

<div class="example-box">
    <h4>Simplify: NOT A AND NOT B OR NOT A AND B</h4>
<pre><code>Step 1: Factor out NOT A
= NOT A AND (NOT B OR B)

Step 2: Apply Complement Law (NOT B OR B = 1)
= NOT A AND 1

Step 3: Apply Identity Law
= NOT A

Final answer: NOT A</code></pre>
</div>

<h3>Practice Questions</h3>
<div class="example-box">
    <ol>
        <li>Evaluate: (1 AND 0) OR (NOT 0)</li>
        <li>Simplify using De Morgan: NOT (X OR Y)</li>
        <li>Simplify: A OR (NOT A AND B)</li>
        <li>What is NOT (NOT (P AND Q))?</li>
        <li>Evaluate: NOT (1 AND 1) OR 0</li>
    </ol>
    <details>
        <summary>Click for answers</summary>
        <ol>
            <li>(1 AND 0) OR (NOT 0) = 0 OR 1 = 1</li>
            <li>NOT (X OR Y) = (NOT X) AND (NOT Y)</li>
            <li>A OR (NOT A AND B) = A OR B (Absorption Law)</li>
            <li>NOT (NOT (P AND Q)) = P AND Q (Double Negation)</li>
            <li>NOT (1 AND 1) OR 0 = NOT 1 OR 0 = 0 OR 0 = 0</li>
        </ol>
    </details>
</div>

<h3>Boolean in Programming</h3>
<pre><code class="language-plaintext">SET age TO 18
SET hasLicense TO TRUE
SET hasCar TO FALSE

# AND: both must be true
IF age &gt;= 17 AND hasLicense = TRUE THEN
    SEND 'Can drive' TO DISPLAY
END IF

# OR: at least one must be true
IF hasCar = TRUE OR hasLicense = TRUE THEN
    SEND 'Has a car or a license' TO DISPLAY
END IF

# NOT: reverses the condition
IF NOT (hasCar = TRUE) THEN
    SEND 'Needs to get a car' TO DISPLAY
END IF

# Combining them
IF (age &gt;= 17 AND hasLicense = TRUE) OR age &gt;= 21 THEN
    SEND 'Can rent a car' TO DISPLAY
END IF</code></pre>

<div class="tip-box">
    <strong>Exam Tips:</strong>
    <ul>
        <li>Know De Morgan's Laws by heart - they come up frequently!</li>
        <li>Remember order of precedence: NOT, then AND, then OR</li>
        <li>Use brackets to make expressions clearer</li>
        <li>Verify your simplifications with a truth table if unsure</li>
        <li>A AND NOT A always = 0, A OR NOT A always = 1</li>
    </ul>
</div>
            `
        },
        'Truth Tables': {
            content: `
<h2>Truth Tables</h2>
<div class="definition-box">
    <strong>Truth Table:</strong> A table showing all possible input combinations and their corresponding outputs for a Boolean expression or logic circuit.
</div>

<h3>How to Create a Truth Table</h3>
<ol>
    <li>List all input variables</li>
    <li>Calculate number of rows: 2ⁿ (where n = number of inputs)</li>
    <li>List all possible combinations (count in binary)</li>
    <li>Calculate output for each combination</li>
</ol>

<h3>Basic Truth Tables</h3>

<h4>NOT (1 input = 2 rows)</h4>
<table class="notes-table">
    <tr><th>A</th><th>NOT A</th></tr>
    <tr><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>0</td></tr>
</table>

<h4>AND (2 inputs = 4 rows)</h4>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A AND B</th></tr>
    <tr><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>0</td></tr>
    <tr><td>1</td><td>0</td><td>0</td></tr>
    <tr><td>1</td><td>1</td><td>1</td></tr>
</table>

<h4>OR (2 inputs = 4 rows)</h4>
<table class="notes-table">
    <tr><th>A</th><th>B</th><th>A OR B</th></tr>
    <tr><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>1</td></tr>
    <tr><td>1</td><td>0</td><td>1</td></tr>
    <tr><td>1</td><td>1</td><td>1</td></tr>
</table>

<h3>Complex Expression Example</h3>
<div class="example-box">
    <h4>Truth table for: (A AND B) OR (NOT C)</h4>
    <table class="notes-table">
        <tr><th>A</th><th>B</th><th>C</th><th>A AND B</th><th>NOT C</th><th>Output</th></tr>
        <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
        <tr><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>0</td><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
        <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
        <tr><td>1</td><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>1</td><td>1</td><td>0</td><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
    </table>
    <p>3 inputs = 2³ = 8 rows</p>
</div>

<div class="tip-box">
    <strong>Exam Tip:</strong> When filling in input columns, use binary counting: 000, 001, 010, 011, 100, 101, 110, 111
</div>
            `
        }
    },

    'exam-tips': {
        'Command Words': {
            content: `
<h2>📝 Command Words</h2>
<p>The first word of most questions tells you <strong>what kind of answer earns the marks</strong>. Pearson publishes the list of command words used in the 4CP0 papers, and each word always means the same thing. Learn them and you'll never write a description when the examiner wanted an explanation.</p>

<div class="definition-box">
    <strong>The golden rule:</strong> the command word and the number of marks together tell you how much to write. "State" for 1 mark is a few words. "Explain" for 4 marks is two points, each with a reason.
</div>

<h3>Short answers: recall</h3>
<table class="data-table">
    <tr><th>Command word</th><th>What to do</th><th>Example</th></tr>
    <tr><td><strong>State</strong> / <strong>Give</strong></td><td>Recall one or more facts. No explanation needed.</td><td>State the purpose of the ALU.</td></tr>
    <tr><td><strong>Name</strong></td><td>Recall one piece of information, often from a diagram, algorithm or process.</td><td>Name the variable used as a counter.</td></tr>
    <tr><td><strong>Identify</strong></td><td>Pick out key information, usually from something you're given.</td><td>Identify the line that contains a logic error.</td></tr>
    <tr><td><strong>State what is meant by</strong></td><td>Give the meaning of a term. Usually 1 or 2 marks.</td><td>State what is meant by abstraction.</td></tr>
    <tr><td><strong>Give a reason / reasons</strong></td><td>A statement has been made: just say why.</td><td>Give a reason why the image is compressed.</td></tr>
</table>
<div class="tip-box">
    <strong>💡 No "Define":</strong> it isn't one of the 4CP0 command words. The question will say "State what is meant by…" instead. Answer with what the term is, plus what it does or why it's used.
</div>

<h3>Developed answers</h3>
<div class="info-box">
    <h4>Describe</h4>
    <p>Give an account of something in developed, linked statements. You don't need to give reasons.</p>
    <div class="example-box">
        <strong>Q:</strong> Describe how a bubble sort puts a list into order. (3 marks)<br>
        <strong>Answer:</strong> It compares each pair of neighbouring items and swaps them if they are in the wrong order. It works through the whole list like this in passes. It stops when a pass makes no swaps.
    </div>
</div>
<div class="info-box">
    <h4>Explain</h4>
    <p>Every point needs a justification. At least one mark is always for the reasoning, so a list of facts can't get full marks. Link each point to its reason with "because", "so" or "which means".</p>
    <div class="example-box">
        <strong>Q:</strong> Explain why a laptop uses a solid state drive rather than a hard disk drive. (2 marks)<br>
        <strong>Answer:</strong> A solid state drive has no moving parts (1), so it is less likely to be damaged when the laptop is carried around or dropped (1).
    </div>
</div>
<div class="info-box">
    <h4>Compare</h4>
    <p>Give similarities and/or differences. Each point must mention <strong>both</strong> things. You don't need a conclusion.</p>
    <div class="example-box">
        <strong>Q:</strong> Compare RAM and ROM. (2 marks)<br>
        <strong>Answer:</strong> RAM is volatile, whereas ROM keeps its contents when the power is off (1). RAM can be written to while the computer runs, whereas ROM is read-only (1).
    </div>
</div>

<h3>Extended answers (usually 6 marks)</h3>
<table class="data-table">
    <tr><th>Command word</th><th>What to do</th></tr>
    <tr><td><strong>Discuss</strong></td><td>Identify the issue, explore all sides of it, and reason through it. Cover benefits and drawbacks, applied to the scenario.</td></tr>
    <tr><td><strong>Evaluate</strong></td><td>Review the information, weigh strengths against weaknesses using evidence, and reach a supported judgement.</td></tr>
    <tr><td><strong>Assess</strong></td><td>Consider all the factors, decide which matter most, and come to a conclusion where needed.</td></tr>
    <tr><td><strong>Analyse</strong></td><td>Examine the parts of something in detail.</td></tr>
</table>
<p>See <strong>Extended Answers</strong> for how to plan and write these.</p>

<h3>Doing words: calculations, code and diagrams</h3>
<table class="data-table">
    <tr><th>Command word</th><th>What to do</th></tr>
    <tr><td><strong>Calculate</strong></td><td>Work out a number. Show your working and include the unit if there is one.</td></tr>
    <tr><td><strong>Convert</strong></td><td>Change a value from one representation to another, e.g. binary to hexadecimal.</td></tr>
    <tr><td><strong>Complete</strong></td><td>Fill in a table, diagram or algorithm you have been given.</td></tr>
    <tr><td><strong>Write</strong> / <strong>Construct</strong> / <strong>Create</strong></td><td>Produce code, pseudocode, a logic statement or another artefact using correct notation.</td></tr>
    <tr><td><strong>Amend</strong></td><td>Change, add, remove or rearrange parts of code or a diagram.</td></tr>
    <tr><td><strong>Draw</strong></td><td>Produce a diagram, such as a flowchart, labelled so its meaning is clear.</td></tr>
    <tr><td><strong>Perform</strong></td><td>Carry out a process or algorithm, such as a merge sort, showing the stages.</td></tr>
    <tr><td><strong>Predict</strong></td><td>Give the result you expect, such as the output of some code.</td></tr>
    <tr><td><strong>Deduce</strong></td><td>Reach a conclusion from the information you're given.</td></tr>
    <tr><td><strong>Devise</strong></td><td>Plan a method or procedure from ideas you already know.</td></tr>
    <tr><td><strong>Identify and justify</strong> / <strong>State and justify</strong></td><td>Make a choice, then give reasons for that choice.</td></tr>
</table>

<div class="warning">
    <strong>⚠️ The most common mistake:</strong> describing when the question says explain. If there's no "because" or "so" in your answer to an Explain question, add one.
</div>
            `
        },
        'Exam Technique': {
            content: `
<h2>⏱️ Exam Technique</h2>
<p>Pearson Edexcel International GCSE Computer Science (4CP0) has two papers. Each is worth 50% of your grade.</p>

<table class="data-table">
    <tr><th></th><th>Paper 1: Principles of Computer Science</th><th>Paper 2: Application of Computational Thinking</th></tr>
    <tr><td><strong>Time</strong></td><td>2 hours</td><td>3 hours</td></tr>
    <tr><td><strong>Marks</strong></td><td>80</td><td>80</td></tr>
    <tr><td><strong>Type</strong></td><td>Written paper: multiple-choice, short answers, longer answers and extended answers</td><td>Practical: you solve problems by writing, testing and amending code on a computer, in Python, C# or Java</td></tr>
    <tr><td><strong>Pace</strong></td><td>About 1½ minutes per mark</td><td>About 2¼ minutes per mark</td></tr>
    <tr><td><strong>Code</strong></td><td>Code in questions uses Pearson's pseudocode, but you can answer in any clear form</td><td>A pseudocode reference document is provided</td></tr>
</table>
<p>All questions are compulsory on both papers.</p>

<h3>Before you write anything</h3>
<div class="info-box">
    <ul>
        <li><strong>Circle the command word</strong> and underline the key words of the scenario.</li>
        <li><strong>Check the marks:</strong> they tell you how many separate points the examiner expects.</li>
        <li><strong>Use the scenario:</strong> if the question is about a hospital, your answer should be about the hospital.</li>
    </ul>
</div>

<h3>Paper 1 tips</h3>
<div class="tip-box">
    <ul>
        <li><strong>Multiple choice:</strong> decide your answer before reading the options, then find it. Never leave one blank.</li>
        <li><strong>Calculations:</strong> write every step and the unit (see Calculation Questions).</li>
        <li><strong>Algorithms:</strong> answer in pseudocode, a flowchart or program code, whichever you write most accurately.</li>
        <li><strong>6-mark questions:</strong> spend a minute planning first (see Extended Answers).</li>
        <li>Keep to time. A question worth 2 marks shouldn't take 10 minutes.</li>
    </ul>
</div>

<h3>Paper 2 tips</h3>
<div class="tip-box">
    <ul>
        <li><strong>Read the whole task first</strong>, including any code you're given, before you start typing.</li>
        <li><strong>Get something running early</strong>, then improve it. Code that runs and does part of the job shows what you can do; code that won't run makes that much harder.</li>
        <li><strong>Test as you go</strong> with normal, boundary and erroneous data taken from the task.</li>
        <li><strong>Read error messages:</strong> they tell you the line and the type of error.</li>
        <li><strong>Use the names in the question</strong> for variables, files and subprograms.</li>
        <li><strong>Make your code readable</strong> with comments, descriptive names and indentation: it's part of the specification.</li>
        <li>Save your work often.</li>
    </ul>
</div>

<h3>If you're stuck</h3>
<div class="warning">
    <ul>
        <li><strong>Move on and come back.</strong> A blank now could be 3 marks later.</li>
        <li><strong>Write what you do know:</strong> correct working earns marks even if the final answer is wrong.</li>
        <li><strong>Reread the question:</strong> the scenario often contains the clue.</li>
    </ul>
</div>
            `
        },
        'Answer Templates': {
            content: `
<h2>🧩 Answer Templates</h2>
<p>Most answers follow a handful of patterns. Use these sentence frames until they come naturally.</p>

<div class="info-box">
    <h4>Explain (2 marks)</h4>
    <p><em>[Point]</em> <strong>so / because</strong> <em>[the reason or consequence]</em>.</p>
    <div class="example-box">"Data in RAM is lost when the power goes off, <strong>so</strong> work must be saved to secondary storage to keep it."</div>
</div>
<div class="info-box">
    <h4>Explain (4 marks)</h4>
    <p><em>[Point 1]</em> <strong>so</strong> <em>[reason 1]</em>. <strong>Also,</strong> <em>[point 2]</em>, <strong>which means</strong> <em>[reason 2]</em>.</p>
    <div class="example-box">"Each core can process instructions independently, <strong>so</strong> more instructions can be processed at the same time. <strong>Also,</strong> a larger cache holds more frequently used data, <strong>which means</strong> the CPU has to fetch from slower RAM less often."</div>
</div>
<div class="info-box">
    <h4>Compare</h4>
    <p><em>[Thing A does X]</em>, <strong>whereas</strong> <em>[thing B does Y]</em>. Repeat for each mark.</p>
    <div class="example-box">"A compiler translates the whole program before it runs, <strong>whereas</strong> an interpreter translates and runs it one line at a time."</div>
</div>
<div class="info-box">
    <h4>Describe a process</h4>
    <p><em>First</em> … <em>then</em> … <em>if</em> … <em>otherwise</em> … <em>this repeats until</em> …</p>
    <div class="example-box">"<em>First</em> the middle item is compared with the target. <em>If</em> it matches, the search stops. <em>Otherwise</em> the half that cannot contain the target is discarded, and <em>this repeats until</em> the item is found or no items are left."</div>
</div>
<div class="info-box">
    <h4>Identify and justify</h4>
    <p><em>[Your choice]</em>. <strong>This is because</strong> <em>[a reason linked to the scenario]</em>.</p>
    <div class="example-box">"Star topology. <strong>This is because</strong> if one cable fails only that computer is affected, so the rest of the office can keep working."</div>
</div>
<div class="info-box">
    <h4>State what is meant by</h4>
    <p><em>[Term]</em> is <em>[what it is]</em> + <em>[what it does or why it's used]</em>.</p>
    <div class="example-box">"Abstraction is removing unnecessary detail from a problem, so that you can focus on the parts that matter."</div>
</div>

<div class="tip-box">
    <strong>Linking words that earn marks:</strong> because · so · therefore · which means · as a result · whereas · however · on the other hand · overall
</div>
            `
        },
        'Calculation Questions': {
            content: `
<h2>🧮 Calculation Questions</h2>
<p>Calculations are some of the most reliable marks on Paper 1 if you follow a method. The command word is usually <strong>Calculate</strong> (show your working and give the unit) or <strong>Convert</strong>.</p>

<h3>The formulas</h3>
<table class="data-table">
    <tr><th>What</th><th>Formula</th></tr>
    <tr><td>Image file size (bits)</td><td>width × height × colour depth</td></tr>
    <tr><td>Sound file size (bits)</td><td>sample rate × bit depth × seconds (× 2 for stereo)</td></tr>
    <tr><td>Number of colours</td><td>2<sup>colour depth</sup></td></tr>
    <tr><td>Transfer time (seconds)</td><td>file size in bits ÷ speed in bits per second</td></tr>
    <tr><td>Bits → bytes</td><td>÷ 8</td></tr>
    <tr><td>Bytes → KiB → MiB → GiB → TiB</td><td>÷ 1,024 at each step</td></tr>
    <tr><td>Bytes → kB → MB → GB → TB</td><td>÷ 1,000 at each step</td></tr>
</table>

<h3>The method</h3>
<div class="info-box">
    <ol>
        <li>Write the formula.</li>
        <li>Put the numbers in.</li>
        <li>Work out the answer in bits.</li>
        <li>Convert to the unit asked for, one step at a time.</li>
        <li>Write the unit.</li>
    </ol>
</div>

<div class="example-box">
    <h4>Worked example</h4>
    <p><strong>Q:</strong> A stereo sound clip lasts 10 seconds. It is sampled at 48,000 Hz with a bit depth of 16 bits. Calculate the file size in kibibytes (KiB). (3 marks)</p>
    <p>48,000 × 16 × 10 × 2 = 15,360,000 bits<br>
    15,360,000 ÷ 8 = 1,920,000 bytes<br>
    1,920,000 ÷ 1,024 = <strong>1,875 KiB</strong></p>
</div>

<h3>Conversions at a glance</h3>
<table class="data-table">
    <tr><th>Conversion</th><th>Method</th></tr>
    <tr><td>Binary → denary</td><td>Write 128 64 32 16 8 4 2 1 above the bits and add the values that have a 1.</td></tr>
    <tr><td>Denary → binary</td><td>Take away the biggest place value that fits and write 1; otherwise write 0. Give all 8 bits.</td></tr>
    <tr><td>Binary → hexadecimal</td><td>Split into groups of 4 from the right, convert each group, and write 10–15 as A–F.</td></tr>
    <tr><td>Hexadecimal → binary</td><td>Each hex digit becomes 4 bits.</td></tr>
    <tr><td>Negative number → two's complement</td><td>Write the positive value, flip every bit, then add 1. Check: the left bit is worth −128.</td></tr>
</table>

<div class="warning">
    <h4>Where marks are lost</h4>
    <ul>
        <li>Forgetting ÷ 8 (bits to bytes), or × 8 (bytes to bits) in transfer-time questions.</li>
        <li>Using 1,000 for KiB or MiB (they use 1,024), or 1,024 for kB or MB (they use 1,000).</li>
        <li>Forgetting × 2 for stereo, or forgetting to change minutes into seconds.</li>
        <li>Leaving out the unit.</li>
    </ul>
</div>

<div class="tip-box">
    <strong>🔢 Practise until it's automatic:</strong> calculation drills give you endless new questions on binary, hex, file sizes, transfer times and more, and every answer shows the working.
    <div style="margin-top: 10px;"><button class="btn btn-primary btn-small" onclick="GamesView.playDrills('speed-run')">⚡ Start a calculation drill</button></div>
</div>
            `
        },
        'Algorithm & Code Questions': {
            content: `
<h2>🧑‍💻 Algorithm &amp; Code Questions</h2>
<p>Paper 1 asks you to read, complete, correct and write algorithms. Paper 2 asks you to write and test real programs. The same skills earn the marks in both.</p>

<h3>Reading an algorithm</h3>
<div class="info-box">
    <ul>
        <li>Work out what each variable is for and write its purpose beside it.</li>
        <li>Use a <strong>trace table</strong>: one column for each variable plus one for output, and a new row every time a value changes.</li>
        <li>"State the purpose of this algorithm" wants its overall job ("it finds the largest value in the array"), not a line-by-line description.</li>
    </ul>
</div>

<h3>Finding and fixing errors</h3>
<div class="info-box">
    <ul>
        <li><strong>Syntax error:</strong> breaks the rules of the language, such as a missing bracket or a misspelt keyword. The program won't run.</li>
        <li><strong>Logic error:</strong> the program runs but gives the wrong result, such as &lt; instead of &lt;=, or a total reset inside a loop.</li>
        <li><strong>Runtime error:</strong> the program crashes while running, such as dividing by zero or using an index outside the array.</li>
        <li>When you're asked to correct an error, give the <strong>line number</strong> and the <strong>corrected line</strong>.</li>
    </ul>
</div>

<h3>Writing an algorithm: the checklist</h3>
<div class="tip-box">
    <ol>
        <li><strong>Initialise</strong> totals, counters and flags <em>before</em> any loop.</li>
        <li><strong>Input</strong> what the question says, using the names it uses.</li>
        <li>Choose the right <strong>loop</strong>: FOR when you know how many times, WHILE or REPEAT … UNTIL when you don't.</li>
        <li>Put <strong>selection</strong> conditions in the right order and check the boundary values.</li>
        <li><strong>Output</strong> exactly what is asked, in the right place: inside or after the loop.</li>
    </ol>
</div>

<div class="example-box">
    <h4>Worked example</h4>
    <p><strong>Q:</strong> Write an algorithm that inputs 20 temperatures and outputs the highest. (4 marks)</p>
<pre><code>RECEIVE temp FROM (REAL) KEYBOARD
SET highest TO temp
FOR i FROM 2 TO 20 DO
    RECEIVE temp FROM (REAL) KEYBOARD
    IF temp &gt; highest THEN
        SET highest TO temp
    END IF
END FOR
SEND highest TO DISPLAY</code></pre>
    <p>A mark scheme for this would typically reward: starting "highest" from the first value, a loop that runs the right number of times, comparing and updating inside the loop, and outputting the result after the loop.</p>
</div>

<h3>Paper 2: programming on a computer</h3>
<div class="info-box">
    <ul>
        <li>Run your code often. Fix the first error message first, because later errors are often caused by it.</li>
        <li>Test with the values in the question, then with boundary and erroneous values.</li>
        <li>When you're asked to amend code you've been given, change only what's needed and keep the existing names.</li>
        <li>Use comments to explain your logic, especially if you couldn't finish a part.</li>
    </ul>
</div>
            `
        },
        'Extended Answers': {
            content: `
<h2>✍️ Extended Answers</h2>
<p>Questions that start with <strong>Discuss</strong>, <strong>Evaluate</strong> or <strong>Assess</strong> and are worth around 6 marks are marked as a whole, against levels, rather than one mark per point. The examiner is asking: how much do you know, how well do you explain it, and is your answer balanced and about the scenario?</p>

<table class="data-table">
    <tr><th>A top-level answer…</th><th>A low-level answer…</th></tr>
    <tr><td>makes several relevant points and explains each one</td><td>lists a few points without explaining them</td></tr>
    <tr><td>considers both sides</td><td>is one-sided</td></tr>
    <tr><td>uses the scenario throughout</td><td>is general and could be about anything</td></tr>
    <tr><td>ends with a supported judgement (Evaluate, Assess)</td><td>has no conclusion, or one with no reason</td></tr>
</table>

<h3>A plan that works (spend a minute on it)</h3>
<div class="info-box">
    <ol>
        <li><strong>Circle</strong> the command word and the scenario.</li>
        <li><strong>Jot down</strong> two or three points for each side.</li>
        <li><strong>Write</strong> one short paragraph per point: the point, then its explanation, then a link to the scenario.</li>
        <li><strong>Conclude:</strong> which side is stronger, and why. This is essential for Evaluate and Assess, and it helps in Discuss.</li>
    </ol>
</div>

<div class="example-box">
    <h4>Worked example</h4>
    <p><strong>Q:</strong> A town council wants to replace its paper parking permits with a smartphone app. Discuss the impact of this change. (6 marks)</p>
    <p>The app would be more convenient for many drivers, because they could renew a permit at any time without visiting the council office, and wardens could check permits instantly. The council would also save money and paper, because permits would no longer need printing and posting.</p>
    <p>However, not every resident has a smartphone or feels confident using apps, particularly some older people, so they could be left out unless a paper or phone option is kept. The app would also collect personal data such as names, car details and locations, so the council must keep it secure and use it only for parking, or it could be misused or stolen in a cyber attack.</p>
    <p>Overall, the app would benefit most residents and reduce costs, but only if the council keeps an alternative for people without smartphones and protects the data it collects.</p>
    <p><em>Why this would score well: each point is explained ("because…", "so…"), both sides are covered (convenience and cost against inclusion and privacy), every point is about the council and its residents, and the conclusion is supported.</em></p>
</div>

<div class="warning">
    <strong>⚠️ Avoid:</strong> bullet-point lists, one-word points ("cheaper", "faster"), and writing everything you know about the topic without linking it to the scenario.
</div>
            `
        },
        'Mark Scheme Advice': {
            content: `
<h2>📋 How Answers Are Marked</h2>
<p>Knowing how examiners mark helps you write answers that collect every available mark.</p>

<h3>Point-marked questions (most questions)</h3>
<div class="info-box">
    <ul>
        <li>The mark scheme lists acceptable points, and each correct point earns a mark, up to the total.</li>
        <li>There are often more possible points than marks ("any two from…"), so you don't need all of them.</li>
        <li>Your points must be <strong>different</strong>. The same idea in different words only scores once.</li>
        <li>In <strong>Explain</strong> questions, marks often come in linked pairs: a point, then its justification.</li>
    </ul>
</div>
<div class="example-box">
    <h4>Example: Explain one advantage of using a constant. (2 marks)</h4>
    <p><strong>1 mark:</strong> "The value only has to be changed in one place."<br>
    <strong>2 marks:</strong> "The value only has to be changed in one place, <strong>so</strong> every part of the program that uses it is updated and none are missed."</p>
</div>

<h3>Levels-marked questions (extended answers)</h3>
<p>Discuss, Evaluate and Assess questions worth around 6 marks are judged as a whole against level descriptions. These reward your knowledge, how well your points are explained and applied to the scenario, and a supported conclusion where one is needed. See <strong>Extended Answers</strong>.</p>

<h3>Calculations and code</h3>
<div class="info-box">
    <ul>
        <li><strong>Method marks:</strong> correct working can earn marks even when the final answer is wrong, so always show it.</li>
        <li>If you make an early slip but use your wrong value correctly afterwards, you can often still earn the later marks.</li>
        <li>On Paper 1, written code is marked on its logic, not exact syntax. On Paper 2 your program has to run, so syntax matters.</li>
    </ul>
</div>

<h3>What loses marks</h3>
<div class="warning">
    <ul>
        <li><strong>Vague words:</strong> "faster", "better", "easier", "more efficient", with no detail of what or why.</li>
        <li><strong>Brand names</strong> instead of technical terms, such as a product name instead of "cloud storage".</li>
        <li><strong>Contradictions:</strong> if you give a right answer and a wrong one, you may get neither.</li>
        <li><strong>Ignoring the scenario</strong> in the question.</li>
        <li><strong>Repeating the question</strong> back as your answer.</li>
    </ul>
</div>

<h3>Poor answer vs good answer</h3>
<div class="example-box">
    <h4>Explain why programmers use hexadecimal instead of binary. (2 marks)</h4>
    <p><strong>Poor (0–1 marks):</strong> "Hex is easier."</p>
    <p><strong>Good (2 marks):</strong> "Hex is much shorter than binary because each hex digit represents 4 bits, so it is quicker for people to read and write and they make fewer mistakes."</p>
</div>
            `
        },
        'Common Mistakes': {
            content: `
<h2>⚠️ Common Mistakes to Avoid</h2>
<p>Learn from the most common errors students make in International GCSE Computer Science exams.</p>

<h3>Theory Mistakes</h3>

<div class="warning">
    <h4>❌ RAM vs ROM Confusion</h4>
    <p><strong>Mistake:</strong> Saying RAM stores permanent data or ROM is volatile.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>RAM:</strong> Volatile (loses data when power off), read/write, stores running programs</li>
        <li><strong>ROM:</strong> Non-volatile (keeps data), read-only, stores boot instructions</li>
    </ul>
</div>

<div class="warning">
    <h4>❌ Compiler vs Interpreter</h4>
    <p><strong>Mistake:</strong> Mixing up which one creates executable files.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>Compiler:</strong> Translates entire program at once → Creates executable → Faster to run</li>
        <li><strong>Interpreter:</strong> Translates line by line → No executable → Easier to debug</li>
    </ul>
</div>

<div class="warning">
    <h4>❌ Lossy vs Lossless Compression</h4>
    <p><strong>Mistake:</strong> Not knowing when to use each type.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>Lossy:</strong> Permanently removes data, smaller files, for images/audio (JPEG, MP3)</li>
        <li><strong>Lossless:</strong> No data lost, can restore original, for text/important files (PNG, ZIP)</li>
    </ul>
</div>

<h3>Binary & Hex Mistakes</h3>

<div class="warning">
    <h4>❌ Left Shift vs Right Shift</h4>
    <p><strong>Mistake:</strong> Forgetting which shift multiplies and which divides.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>Left shift:</strong> ×2 (bits move left, adds zero on right)</li>
        <li><strong>Right shift:</strong> ÷2 (bits move right, loses rightmost bit)</li>
    </ul>
</div>

<div class="warning">
    <h4>❌ Binary Overflow</h4>
    <p><strong>Mistake:</strong> Not recognizing when a result is too large.</p>
    <p><strong>Remember:</strong> 8 bits can only store 0-255. If your answer exceeds this, overflow has occurred!</p>
</div>

<div class="warning">
    <h4>❌ Hex Conversion Errors</h4>
    <p><strong>Mistake:</strong> Forgetting that A=10, B=11... F=15</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li>Split binary into groups of 4 from the right</li>
        <li>A=10, B=11, C=12, D=13, E=14, F=15</li>
    </ul>
</div>

<h3>Programming Mistakes</h3>

<div class="warning">
    <h4>❌ Arrays Start at 0</h4>
    <p><strong>Mistake:</strong> Thinking the first element is at index 1.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li>First element = index 0</li>
        <li>Array of 5 elements has indices 0, 1, 2, 3, 4</li>
    </ul>
</div>

<div class="warning">
    <h4>❌ MOD vs DIV</h4>
    <p><strong>Mistake:</strong> Confusing remainder with quotient.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>DIV:</strong> Integer division (whole number only) → 7 DIV 3 = 2</li>
        <li><strong>MOD:</strong> Remainder after division → 7 MOD 3 = 1</li>
    </ul>
</div>

<div class="warning">
    <h4>❌ WHILE vs REPEAT-UNTIL</h4>
    <p><strong>Mistake:</strong> Forgetting which runs at least once.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>WHILE:</strong> Checks condition BEFORE → might never run</li>
        <li><strong>REPEAT-UNTIL:</strong> Checks condition AFTER → always runs at least once</li>
    </ul>
</div>

<h3>Algorithm Mistakes</h3>

<div class="warning">
    <h4>❌ Binary Search Requirements</h4>
    <p><strong>Mistake:</strong> Forgetting that binary search needs sorted data.</p>
    <p><strong>Remember:</strong> Binary search ONLY works on sorted data. Always check if data is sorted first!</p>
</div>

<div class="warning">
    <h4>❌ Sorting Algorithm Confusion</h4>
    <p><strong>Mistake:</strong> Mixing up bubble sort and merge sort processes.</p>
    <table class="data-table">
        <tr>
            <th>Bubble Sort</th>
            <th>Merge Sort</th>
        </tr>
        <tr>
            <td>Compares adjacent pairs</td>
            <td>Divides list in half</td>
        </tr>
        <tr>
            <td>Swaps if wrong order</td>
            <td>Merges sorted sublists</td>
        </tr>
        <tr>
            <td>O(n²) - slower</td>
            <td>O(n log n) - faster</td>
        </tr>
    </table>
</div>

<h3>Network Mistakes</h3>

<div class="warning">
    <h4>❌ LAN vs WAN</h4>
    <p><strong>Mistake:</strong> Not knowing the key differences.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>LAN:</strong> Small area (building), fast, private, own hardware</li>
        <li><strong>WAN:</strong> Large area (countries), slower, often uses public infrastructure</li>
    </ul>
</div>

<div class="warning">
    <h4>❌ Switch vs Router</h4>
    <p><strong>Mistake:</strong> Treating them as the same device.</p>
    <p><strong>Remember:</strong></p>
    <ul>
        <li><strong>Switch:</strong> Connects devices within a LAN, uses MAC addresses</li>
        <li><strong>Router:</strong> Connects different networks, uses IP addresses</li>
    </ul>
</div>

<h3>Exam Technique Mistakes</h3>

<div class="warning">
    <h4>❌ Not Reading the Question</h4>
    <p>Always check:</p>
    <ul>
        <li>Command word (describe, explain, compare...)</li>
        <li>Number of marks (how many points needed?)</li>
        <li>Context (relate to the scenario given)</li>
    </ul>
</div>

<div class="warning">
    <h4>❌ Writing Too Little</h4>
    <p>For a 4-mark question, you need approximately 4 valid points. One-word answers rarely get full marks!</p>
</div>

<div class="tip-box">
    <h4>✅ Quick Checklist Before Moving On</h4>
    <ul>
        <li>Did I answer what was asked?</li>
        <li>Did I give enough points for the marks?</li>
        <li>Did I explain (give reasons) if required?</li>
        <li>Did I use technical vocabulary?</li>
        <li>Did I relate to the scenario if given?</li>
    </ul>
</div>
            `
        }
    }
};
