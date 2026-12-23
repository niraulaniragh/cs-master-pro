/**
 * python.js - run a Python program and get what it prints
 *
 *   const { output, error } = await PythonRunner.run('print("Hello")');
 *
 * error is '' when the program worked, otherwise a message to show. The Python
 * engine (Skulpt) is only downloaded the first time a program is run.
 */
const PythonRunner = (() => {
    const RUN_MS = 5000;    // longest a program may take
    const LOAD_MS = 30000;  // longest to wait for the engine on a slow connection

    let worker = null;
    let ready = null;       // resolves once the worker can take programs
    let current = null;     // the program running now
    let nextId = 1;

    const stop = () => {
        if (worker) worker.terminate();
        worker = null;
        ready = null;
    };

    const start = () => {
        if (ready) return ready;
        ready = new Promise((resolve, reject) => {
            const fail = () => { clearTimeout(timer); stop(); reject(new Error('load')); };
            const timer = setTimeout(fail, LOAD_MS);
            const url = 'js/workers/python-worker.js';
            worker = new Worker(typeof window.versioned === 'function' ? window.versioned(url) : url);
            worker.onmessage = ({ data }) => {
                if (data.ready) { clearTimeout(timer); resolve(); return; }
                if (current && data.id === current.id) current.done({ output: data.output, error: data.error });
            };
            worker.onerror = () => {
                if (current) current.done({ output: '', error: 'Something went wrong while running this program.' });
                fail();
            };
        });
        return ready;
    };

    const run = async (code) => {
        if (current) return { output: '', error: 'A program is already running.' };
        const job = { id: nextId++ };
        current = job;
        try {
            await start();
            return await new Promise((resolve) => {
                const timer = setTimeout(() => {
                    stop();
                    job.done({ output: '', error: `Stopped after ${RUN_MS / 1000} seconds. Is there a loop that never ends?` });
                }, RUN_MS);
                job.done = (result) => { clearTimeout(timer); resolve(result); };
                worker.postMessage({ id: job.id, code });
            });
        } catch (e) {
            stop();
            return { output: '', error: "Python couldn't load. Check your internet connection and try again." };
        } finally {
            current = null;
        }
    };

    return { run };
})();
