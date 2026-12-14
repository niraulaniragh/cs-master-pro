/**
 * learn-3.js - the "learn it" layer for the notes (part 3 of 4):
 * Computers. Same shape as learn-1.js.
 */
window.NOTES_LEARN = window.NOTES_LEARN || {};

NOTES_LEARN['computers'] = {
    'Computational Models': {
        simple: `A computational model is a way of organising how a problem is processed. <b>Sequential</b>: one instruction after another, in order. <b>Parallel</b>: the problem is split into parts that are processed <b>at the same time</b> by several processors or cores, so it finishes sooner. <b>Multi-agent</b>: many separate agents (programs or devices), each with its own task, act and interact to solve a problem, such as self-driving cars at a junction or a simulation of a crowd.`,
        picture: `Sequential: one cashier serving a queue. Parallel: several cashiers sharing the queue. Multi-agent: a whole team (cashiers, shelf stackers, drivers), each doing their own job but working together.`,
        mistakes: [
            `Thinking parallel processing always helps. If each step needs the result of the previous one, the work can't be split.`,
            `Mixing up parallel and multi-agent. Parallel splits one task; multi-agent has independent agents with their own tasks interacting.`
        ],
        check: [
            { q: `A video is split into frames that 8 cores render at the same time. Which model is this?`, o: [`Sequential`, `Parallel`, `Multi-agent`, `Abstraction`], a: 1, why: `One task split into parts that are processed at the same time is parallel processing.` },
            { q: `Why can't every problem benefit from parallel processing?`, o: [`Some steps need the result of the step before`, `Computers only have one core`, `Parallel processing is always slower`, `It needs more memory than sequential`], a: 0, why: `If each step depends on the previous answer, the steps must run in order, so extra processors can't help.` }
        ],
        exam: {
            cmd: 'Describe', marks: 2,
            q: `Describe the parallel computational model.`,
            points: [`The task is split into smaller parts`, `The parts are processed at the same time by different processors or cores`],
            model: `The task is divided into smaller parts that are processed at the same time by different processors or cores, and the results are combined, so the task is completed sooner.`,
            tip: `To describe a model, say how the work is organised: split up? at the same time? separate agents?`
        }
    },

    'Von Neumann Architecture': {
        simple: `In the Von Neumann model, <b>program instructions and data are stored together in the same main memory</b>: the stored program concept. The CPU fetches instructions from memory one at a time, decodes them and executes them. The CPU contains the control unit, the ALU, registers and the clock, and it is linked to memory by three buses: address, data and control.`,
        picture: `A chef (the CPU) reading one step of a recipe at a time from the same shelf (memory) where the ingredients (data) are kept.`,
        mistakes: [
            `Saying instructions and data are kept in separate memories. The key idea is the same memory.`,
            `Mixing up the three buses (see CPU Components).`
        ],
        check: [
            { q: `What is the stored program concept?`, o: [`Programs are stored on a hard disk`, `Instructions and data are stored in the same main memory`, `Programs are stored inside the CPU`, `Each program has its own memory`], a: 1, why: `Instructions and data share main memory, and the CPU fetches the instructions from there to execute them.` },
            { q: `Which of these is NOT part of the CPU?`, o: [`ALU`, `Control unit`, `Registers`, `RAM`], a: 3, why: `RAM is main memory, outside the CPU. The ALU, the control unit and the registers are inside it.` }
        ],
        exam: {
            cmd: 'Describe', marks: 2,
            q: `Describe the stored program concept.`,
            points: [`Program instructions and data are stored together in main memory`, `The CPU fetches each instruction from memory, then decodes and executes it, one after another`],
            model: `Program instructions are stored in main memory alongside the data. The CPU fetches each instruction from memory, decodes it and executes it, one after another.`,
            tip: `Two facts, two marks: where the program is stored, and how the CPU uses it.`
        }
    },

    'CPU Components': {
        simple: `<b>Control unit (CU)</b>: decodes instructions and sends control signals to coordinate the other parts. <b>ALU</b> (arithmetic/logic unit): does calculations and logic operations, including comparisons. <b>Registers</b>: tiny, extremely fast memory inside the CPU that holds the current instruction, data and addresses. <b>Clock</b>: sends regular pulses that keep everything in step. Buses: the <b>address bus</b> carries memory addresses from the CPU to memory (one way), the <b>data bus</b> carries data and instructions (both ways), and the <b>control bus</b> carries control signals such as read and write.`,
        picture: `In a restaurant kitchen: the CU is the head chef giving orders, the ALU is the cook, the registers are the worktop right beside the cook, and the clock is the rhythm everyone works to.`,
        mistakes: [
            `Saying the ALU controls the CPU. The CU controls; the ALU calculates.`,
            `Saying the address bus is two-way. Addresses only travel from the CPU to memory.`,
            `Thinking registers are large. Each holds just one value.`
        ],
        check: [
            { q: `Which bus carries the memory location the CPU wants to use?`, o: [`Data bus`, `Address bus`, `Control bus`, `USB`], a: 1, why: `The address bus carries the memory address, one way, from the CPU to memory.` },
            { q: `Which component checks whether one number is bigger than another?`, o: [`Control unit`, `ALU`, `Clock`, `Address bus`], a: 1, why: `Comparisons are logic operations, which the arithmetic/logic unit carries out.` }
        ],
        exam: {
            cmd: 'State', marks: 2,
            q: `State the function of (i) the control unit and (ii) the clock.`,
            points: [`Control unit: decodes instructions and sends control signals that coordinate the other components`, `Clock: sends out regular pulses that keep the CPU's operations in step (synchronised)`],
            model: `The control unit decodes instructions and sends signals that coordinate the other components. The clock produces regular pulses that keep all the components working in step.`,
            tip: `One clear sentence per component is enough for "State".`
        }
    },

    'Fetch-Decode-Execute Cycle': {
        simple: `The CPU repeats three stages billions of times a second. <b>Fetch</b>: the address of the next instruction is sent along the address bus, the instruction comes back along the data bus, and the CPU moves on to point at the next instruction. <b>Decode</b>: the control unit works out what the instruction means. <b>Execute</b>: the instruction is carried out, e.g. the ALU does a calculation, or data is read from or written to memory.`,
        picture: `Following a recipe: read the next step (fetch), work out what it means (decode), do it (execute), and repeat.`,
        mistakes: [
            `Mixing up decode (working out what to do) and execute (doing it).`,
            `Getting the buses wrong during fetch: the address goes out on the address bus, and the instruction comes back on the data bus.`
        ],
        check: [
            { q: `In which stage does the control unit work out what an instruction means?`, o: [`Fetch`, `Decode`, `Execute`, `Store`], a: 1, why: `Decoding is interpreting the instruction so the CPU knows what to do.` },
            { q: `During the fetch stage, which bus carries the instruction from memory to the CPU?`, o: [`Address bus`, `Data bus`, `Control bus`, `None`], a: 1, why: `The address goes out on the address bus; the instruction itself comes back on the data bus.` }
        ],
        exam: {
            cmd: 'Describe', marks: 3,
            q: `Describe what happens during the fetch stage of the fetch-decode-execute cycle.`,
            points: [`The address of the next instruction is sent to memory on the address bus`, `A read signal is sent on the control bus`, `The instruction is sent from memory to the CPU on the data bus`, `The CPU updates its record of the next instruction's address (the program counter goes up by 1)`],
            model: `The CPU sends the address of the next instruction to memory along the address bus, with a read signal on the control bus. Memory sends the instruction back to the CPU along the data bus, and the CPU moves on to point to the next instruction.`,
            tip: `Name the bus for every movement. "Data is sent" is vague; "the instruction is sent to the CPU on the data bus" scores.`
        }
    },

    'CPU Performance': {
        simple: `Three factors make a CPU faster. <b>Clock speed</b> (in GHz): more cycles per second, so more instructions are processed per second. <b>Number of cores</b>: each core processes instructions, so more work can be done at the same time, if the software can split it. <b>Cache</b>: very fast memory on or near the CPU holding frequently used data and instructions; a larger cache, and faster types of cache (level 1 is fastest), mean fewer slow trips to RAM.`,
        picture: `A kitchen: a quicker chef (clock speed), more chefs (cores), and a bigger worktop with ingredients within reach (cache).`,
        mistakes: [
            `Saying doubling the cores always doubles the speed. The software must be able to use them.`,
            `Confusing cache with RAM or with secondary storage.`
        ],
        check: [
            { q: `A CPU runs at 3.5 GHz. What does this mean?`, o: [`3.5 billion clock cycles per second`, `3.5 million instructions per year`, `It has 3.5 cores`, `It has 3.5 GB of cache`], a: 0, why: `Giga means billion and hertz means per second: 3.5 billion clock pulses every second.` },
            { q: `Why does more cache improve performance?`, o: [`It holds more programs on disk`, `More data can be reached quickly without going to slower RAM`, `It raises the clock speed`, `It adds more cores`], a: 1, why: `Cache is much faster than RAM. More cache means more of what the CPU needs is close at hand.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain how increasing the number of cores can improve the performance of a CPU.`,
            points: [`Each core can process instructions independently`, `… so more instructions can be processed at the same time (if the program can split its work)`],
            model: `Each core can fetch, decode and execute instructions on its own, so a CPU with more cores can process several instructions at the same time and finish tasks sooner, as long as the software can split the work between the cores.`,
            tip: `Avoid "more cores = more speed". Explain how: instructions processed at the same time.`
        }
    },

    'Primary Storage': {
        simple: `<b>RAM</b> holds the programs and data <b>currently in use</b>. It is fast, can be read and written, and is <b>volatile</b>: it is cleared when the power goes off. <b>ROM</b> is <b>non-volatile</b> and holds instructions that must not change, such as the start-up (boot) program. <b>Cache</b> is a small amount of very fast memory close to the CPU. <b>Virtual memory</b> is part of secondary storage used as extra RAM when RAM is full; it is much slower.`,
        picture: `RAM is your desk (fast, cleared every night). ROM is an instruction sheet glued to the desk. Virtual memory is a storeroom down the corridor.`,
        mistakes: [
            `Saying RAM stores files permanently. It's volatile.`,
            `Saying virtual memory makes a computer faster. It lets more programs run, but swapping data makes things slower.`
        ],
        check: [
            { q: `Which memory keeps its contents when the power is switched off?`, o: [`RAM`, `ROM`, `Cache`, `Registers`], a: 1, why: `ROM is non-volatile, which is why it holds the start-up instructions. RAM, cache and registers are volatile.` },
            { q: `When is virtual memory used?`, o: [`When the CPU overheats`, `When RAM is full`, `When ROM is full`, `When the internet is slow`], a: 1, why: `When RAM runs out, part of secondary storage is used as temporary extra memory.` }
        ],
        exam: {
            cmd: 'Explain', marks: 3,
            q: `Explain why a computer with too little RAM may run slowly.`,
            points: [`RAM fills up when many programs or large files are open`, `Virtual memory on secondary storage is used instead`, `Data has to be swapped between RAM and secondary storage, which is much slower than RAM`],
            model: `When RAM is full, the computer uses virtual memory on secondary storage. Data then has to be swapped between RAM and the much slower secondary storage, so the computer runs slowly.`,
            tip: `This is a chain: RAM full → virtual memory → swapping → slow. Each link is a mark.`
        }
    },

    'Secondary Storage': {
        simple: `Secondary storage keeps data <b>permanently</b> (it's non-volatile). <b>Magnetic</b> (hard disk drives): spinning platters with a moving read/write head; cheap per GB with large capacity, but the moving parts make it slower and easier to damage. <b>Optical</b> (CD, DVD, Blu-ray): a laser reads pits and lands on a disc; cheap and portable, but small capacity and slow. <b>Solid state</b> (SSDs, USB sticks, memory cards): flash memory with no moving parts; fast, tough and silent, but more expensive per GB.`,
        picture: `Magnetic is a record player (spinning disc, moving arm). Optical reads reflections with a laser. Solid state is a grid of switches that stay set.`,
        mistakes: [
            `Saying SSDs are magnetic.`,
            `Choosing storage without using the scenario: portability, durability, capacity, speed and cost.`
        ],
        check: [
            { q: `Which type of storage has no moving parts?`, o: [`Hard disk drive`, `DVD`, `Solid state drive`, `Blu-ray`], a: 2, why: `An SSD uses flash memory chips, with no motor or read head to move.` },
            { q: `A laptop is carried around all day. Why is an SSD a good choice?`, o: [`It's the cheapest per GB`, `It has no moving parts, so it's less likely to be damaged if dropped`, `It stores data magnetically`, `It can only be written once`], a: 1, why: `With no moving parts it's more robust, as well as light and fast, which suits a portable device.` }
        ],
        exam: {
            cmd: 'Identify and justify', marks: 3,
            q: `A photographer needs to keep a 20 TB backup of old photos at home. Identify a suitable type of storage and justify your choice.`,
            points: [`Magnetic (hard disk drive)`, `Large capacity is available (several TB per drive)`, `Low cost per GB compared with solid state; speed doesn't matter much for a backup`],
            model: `Magnetic hard disk drives. They offer a very large capacity at a low cost per gigabyte, and their slower speed doesn't matter for a backup that is rarely used.`,
            tip: `Justify using the scenario: here capacity and cost matter more than speed or toughness.`
        }
    },

    'Cloud Storage': {
        simple: `Cloud storage means saving files on <b>servers owned by another company</b> and reaching them over the internet. Benefits: access from any device, anywhere; easy sharing; automatic backups; and you can buy more space whenever you need it. Drawbacks: you need an internet connection; large files can be slow to upload; there's an ongoing cost; and you rely on the provider's <b>security</b> and on the laws of the country where the data is stored.`,
        picture: `Like keeping your belongings in a storage company's warehouse: you can reach them from anywhere, but you trust the company with the key.`,
        mistakes: [
            `Saying cloud data is "on the internet" or "in the sky". It is on physical servers in data centres.`,
            `Forgetting the security issues: the data is on someone else's servers, which could be hacked, and the provider controls access.`
        ],
        check: [
            { q: `Which is a disadvantage of cloud storage?`, o: [`Files can be reached from any device`, `It needs an internet connection`, `Files can be shared easily`, `It can be backed up automatically`], a: 1, why: `Without an internet connection, you can't reach files stored in the cloud.` },
            { q: `Where is cloud data actually stored?`, o: [`In the user's RAM`, `On servers in a provider's data centre`, `In the router`, `In the CPU's cache`], a: 1, why: `The cloud is real hardware: servers in data centres run by the provider.` }
        ],
        exam: {
            cmd: 'Discuss', marks: 4,
            q: `A school is deciding whether to store students' work in the cloud. Discuss the advantages and disadvantages for the school.`,
            points: [`Advantage: students can reach their work from any device, including at home`, `Advantage: the provider handles backups / the school needs fewer servers of its own`, `Disadvantage: needs a reliable internet connection; no access if it fails`, `Disadvantage: the school relies on the provider to keep students' personal data secure / there is an ongoing cost`],
            model: `Students could reach their work from any device, including at home, and the provider backs it up automatically, so the school needs fewer servers of its own. However, if the internet connection fails, nobody can get to their work. The school would also have to trust the provider to keep students' personal data secure, and pay a subscription every year.`,
            tip: `"Discuss" needs both sides, applied to the scenario (a school and its students' data). A balanced answer beats a long one-sided list.`
        }
    },

    'Embedded Systems': {
        simple: `An <b>embedded system</b> is a small computer <b>built into a larger device</b> to do <b>one dedicated job</b>, such as the controller in a washing machine, microwave, car engine or fitness tracker. It usually has a microprocessor, a small amount of memory with its program stored in ROM or flash, and sensors or actuators. Because it only does one job, it can be small, cheap, reliable and low-power.`,
        picture: `A washing machine's "brain" only ever runs wash programmes, so it can be tiny and cheap.`,
        mistakes: [
            `Calling a smartphone or a laptop an embedded system. They are general-purpose computers.`,
            `Forgetting why they're used: one dedicated task, low cost, low power, small size and reliability.`
        ],
        check: [
            { q: `Which is an embedded system?`, o: [`A desktop PC`, `The controller in a microwave oven`, `A web server`, `A laptop`], a: 1, why: `The microwave's controller does one dedicated job inside a larger device.` },
            { q: `Why do embedded systems usually use little power?`, o: [`They have no processor`, `They only do one specific task, so their hardware can be simple`, `They run on solar power`, `They have no memory`], a: 1, why: `Doing one dedicated job means the hardware can be small and simple, which uses less power and costs less.` }
        ],
        exam: {
            cmd: 'State', marks: 2,
            q: `State two characteristics of an embedded system.`,
            points: [`It performs one dedicated / specific task`, `It is built into a larger device`, `It is small, low-cost and uses little power`, `Its program is usually stored in ROM (firmware), with little or no user interface`],
            model: `It performs one dedicated task, and it is built into a larger device.`,
            tip: `"State two" means two separate short facts. Don't repeat the same idea in different words.`
        }
    },

    'System Software': {
        simple: `<b>System software</b> runs and manages the computer itself; <b>application software</b> lets people do tasks such as writing documents, browsing or playing games. The main system software is the <b>operating system (OS)</b>. It manages <b>files</b> (folders, names, permissions), <b>processes</b> (sharing CPU time and memory between programs, so they can multitask), <b>hardware</b> (communicating with devices through drivers) and the <b>user interface</b> (e.g. a graphical interface or a command line). It also handles security, such as user accounts.`,
        picture: `The OS is a hotel manager: it gives each guest (program) a room (memory) and a turn at reception (CPU time), arranges services (hardware) and keeps the records (files).`,
        mistakes: [
            `Saying an OS "runs the computer" without naming specific jobs.`,
            `Calling a web browser system software. It's application software.`
        ],
        check: [
            { q: `Which of these is application software?`, o: [`An operating system`, `A device driver`, `A spreadsheet program`, `A defragmenter`], a: 2, why: `A spreadsheet helps the user do a task. The others manage the computer.` },
            { q: `How does an OS let several programs seem to run at once on one core?`, o: [`It deletes some programs`, `It gives each process a short turn on the CPU in quick succession`, `It uses the graphics card`, `It closes the user interface`], a: 1, why: `The OS schedules processes and switches between them so fast that it looks simultaneous.` }
        ],
        exam: {
            cmd: 'Describe', marks: 2,
            q: `Describe how an operating system manages processes.`,
            points: [`It decides which process uses the CPU, and for how long (scheduling)`, `It switches rapidly between processes so several seem to run at once (multitasking)`, `It gives each process its own memory so they don't interfere with each other`],
            model: `The operating system schedules processes, giving each one a short amount of CPU time in turn and switching so quickly that several programs seem to run at once. It also gives each process its own memory so they don't interfere with each other.`,
            tip: `Stick to the function named in the question (processes) and say what the OS does. Don't list every OS job.`
        }
    },

    'Utility Software': {
        simple: `<b>Utility software</b> is system software that <b>maintains, protects and tidies</b> the computer. Examples from the spec: <b>file management</b> (organising, copying, repairing and converting files), <b>compression</b>, <b>defragmentation</b> (moving the scattered parts of files on a magnetic hard disk back together so they read faster), <b>backup</b> (copying data so it can be restored if it's lost), and <b>anti-malware</b> (antivirus and anti-spyware, which find and remove malicious software).`,
        picture: `The computer's cleaning and repair kit.`,
        mistakes: [
            `Defragmenting an SSD. It doesn't help (there's no moving read head) and adds wear.`,
            `Mixing up a backup (a separate copy for recovery) with simply saving a file.`
        ],
        check: [
            { q: `Why does defragmentation speed up a hard disk drive?`, o: [`It deletes unused files`, `It puts each file's parts next to each other, so the read head moves less`, `It compresses files`, `It adds more storage`], a: 1, why: `Fragmented files are scattered across the disk. Putting the parts together means the read/write head moves less.` },
            { q: `Which utility protects a computer from viruses and spyware?`, o: [`Defragmenter`, `Backup`, `Anti-malware`, `File manager`], a: 2, why: `Anti-malware software scans for malicious software, then quarantines or removes it.` }
        ],
        exam: {
            cmd: 'Explain', marks: 3,
            q: `Explain how defragmentation can improve the performance of a magnetic hard disk drive.`,
            points: [`Over time, the parts of files end up stored in different places on the disk (fragmented)`, `Defragmentation moves the parts of each file so they are stored together, and groups the free space`, `The read/write head moves less to read a file, so files open faster`],
            model: `As files are saved and deleted, their parts become scattered across the disk. Defragmentation rearranges the data so each file's parts are stored next to each other. The read/write head then moves less to read a file, so files load faster.`,
            tip: `Chain the reasons: scattered → rearranged together → head moves less → faster.`
        }
    },

    'Simulation & Modelling': {
        simple: `A computer <b>model</b> represents a real system with data and rules (variables and formulas); a <b>simulation</b> runs the model to see what happens over time. They're used for weather forecasts, flight simulators, crash tests, traffic planning and predicting how diseases spread. They are safer, cheaper and quicker than real life, and you can test "what if?" situations. But a model is only as good as its rules and data, so the results may not match reality.`,
        picture: `A flight simulator lets pilots practise an engine failure without risking a real plane.`,
        mistakes: [
            `Saying simulations are always accurate. They simplify reality (abstraction!) and depend on their data.`,
            `Not linking the benefit to the scenario: safety for crash tests, cost for aircraft, time for climate.`
        ],
        check: [
            { q: `Why are car crash tests often simulated?`, o: [`Simulations are always perfectly accurate`, `It's cheaper and safer than crashing real cars, and many designs can be tested`, `Real crash tests are illegal`, `Cars can't be tested any other way`], a: 1, why: `Simulations save the cost of real cars and can test many variations quickly and safely.` },
            { q: `What limits the accuracy of a simulation?`, o: [`The size of the screen`, `How good the model's rules and data are`, `The programming language`, `The number of users`], a: 1, why: `A model simplifies reality. If its rules or data are wrong or incomplete, its predictions will be too.` }
        ],
        exam: {
            cmd: 'Explain', marks: 4,
            q: `Explain one advantage and one disadvantage of using a computer simulation to train pilots.`,
            points: [`Advantage: dangerous situations such as an engine failure can be practised`, `… without risk to people or aircraft / much more cheaply than in a real plane`, `Disadvantage: the simulation may not behave exactly like a real aircraft in real conditions`, `… so pilots still need real flying experience`],
            model: `Pilots can practise dangerous emergencies such as an engine failure without any risk to people or to an expensive aircraft. However, the simulation is a simplified model and may not behave exactly like a real plane, so pilots still need experience of real flights.`,
            tip: `Add "so…" or "because…" to each point to earn the second mark.`
        }
    },

    'Logic Gates': {
        simple: `Logic gates are tiny electronic circuits that take binary inputs and give one output. <b>AND</b> outputs 1 only if both inputs are 1. <b>OR</b> outputs 1 if at least one input is 1. <b>NOT</b> reverses its single input. In the exam you need to complete truth tables and write logic statements using AND, OR and NOT.`,
        picture: `AND is two switches in a row (both must be on). OR is two switches side by side (either works). NOT is a light that's on when the switch is off.`,
        mistakes: [
            `Thinking OR gives 0 when both inputs are 1. It gives 1.`,
            `Spending revision time on NAND, NOR and XOR. The 4CP0 spec only lists AND, OR and NOT.`
        ],
        check: [
            { q: `What does AND output when its inputs are 1 and 0?`, o: [`0`, `1`, `Both`, `It depends`], a: 0, why: `AND only outputs 1 when every input is 1.` },
            { q: `What does NOT output when its input is 0?`, o: [`0`, `1`, `Nothing`, `2`], a: 1, why: `NOT reverses the input, so 0 becomes 1.` }
        ],
        exam: {
            cmd: 'Complete', marks: 2,
            q: `An alarm (A) sounds if a window is open (W) and the system is switched on (S): A = W AND S. Complete the truth table.`,
            points: [`All four input combinations listed: 00, 01, 10, 11`, `Output column: 0, 0, 0, 1`],
            model: `Only the last row has both inputs on:`,
            code: `W S | A\n0 0 | 0\n0 1 | 0\n1 0 | 0\n1 1 | 1`,
            tip: `List the inputs in binary counting order so you never miss a row.`
        }
    },

    'Translators': {
        simple: `High-level languages (Python, Java, C#) are English-like, easier to write and work on different computers. Low-level languages (machine code and assembly) give direct control of the hardware and can be very efficient, so they're used for things like device drivers and embedded systems. The CPU only runs machine code, so programs must be translated. A <b>compiler</b> translates the <b>whole program at once</b> into an executable file: it runs fast and the source code isn't needed, but errors are only reported after compiling. An <b>interpreter</b> translates and runs <b>one line at a time</b>: easy to debug, but slower, and the interpreter is needed every time. An <b>assembler</b> translates <b>assembly language</b> into machine code.`,
        picture: `A compiler translates a whole book before anyone reads it. An interpreter is a live translator working sentence by sentence.`,
        mistakes: [
            `Saying an interpreter produces an executable file. It doesn't.`,
            `Saying a compiler finds logic errors. It only reports syntax errors.`,
            `Mixing up the assembler (the translator) and assembly language (the language).`
        ],
        check: [
            { q: `Which translator produces a standalone executable file from a high-level program?`, o: [`Interpreter`, `Compiler`, `A text editor`, `A debugger`], a: 1, why: `A compiler translates the whole program into machine code saved as an executable, which then runs without the compiler.` },
            { q: `Why might a programmer use an interpreter while developing a program?`, o: [`The program runs faster`, `It stops at the line with an error, which makes debugging easier`, `It hides the source code`, `It creates an executable`], a: 1, why: `An interpreter runs code line by line and stops when it reaches an error, so problems are quick to find and fix.` }
        ],
        exam: {
            cmd: 'Explain', marks: 4,
            q: `A company sells a game. Explain why it distributes the game as a compiled program rather than as source code to be interpreted.`,
            points: [`The compiled executable runs without the source code`, `… so customers can't see, copy or change the code (protects the company's work)`, `Compiled programs run faster`, `… because the translation has already been done / customers don't need an interpreter`],
            model: `The compiled executable can be run without the source code, so customers can't read or copy the company's code, which protects its work. It also runs faster, because the translation has already been done, and customers don't need to install an interpreter.`,
            tip: `In translator questions, think about speed, how errors are reported, whether the source code is needed, and who is using it (the developer or a customer).`
        }
    }
};
