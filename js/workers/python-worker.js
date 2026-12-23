/**
 * python-worker.js - runs a student's Python program with Skulpt.
 *
 * It runs here, away from the page, so a program that never ends can't freeze
 * the website: js/utils/python.js stops this worker when it takes too long.
 *
 * In:  { id, code }
 * Out: { ready } once loaded, then { id, output, error } for each program
 */
/* global Sk, importScripts */
importScripts('../vendor/skulpt/skulpt.min.js', '../vendor/skulpt/skulpt-stdlib.js');

const MAX_OUTPUT = 20000; // characters: a runaway loop must not fill the page

/** Skulpt words a few errors in the old Python 2 way: use Python 3's words */
const explain = (e) => {
    let text = e && e.toString ? e.toString() : String(e);
    let line = '';
    text = text.replace(/ on line (\d+)$/, (m, n) => { line = n; return ''; });
    text = text
        .replace(/integer division or modulo by zero/, 'division by zero')
        .replace(/cannot concatenate 'str' and '(\w+)' objects/, 'can only join text (str) to text, not $1. Try str() around the number')
        .replace(/^(SyntaxError|IndentationError): bad (input|token.*)$/, "$1: Python can't read this line. Look for a missing colon, bracket or quote, or the wrong indentation");
    return line ? `${text} (line ${line})` : text;
};

self.onmessage = async ({ data }) => {
    let output = '';
    let error = '';
    let full = false;
    Sk.configure({
        __future__: Sk.python3,
        output: (text) => {
            if (full) return;
            output += text;
            if (output.length > MAX_OUTPUT) {
                output = output.slice(0, MAX_OUTPUT) + '\n… (too much output to show)';
                full = true;
            }
        },
        read: (file) => {
            const files = Sk.builtinFiles && Sk.builtinFiles.files;
            if (!files || files[file] === undefined) throw new Error(`File not found: '${file}'`);
            return files[file];
        },
        inputfun: () => { throw new Sk.builtin.NotImplementedError("input() doesn't work here. Put the value in a variable instead"); }
    });
    try {
        await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, String(data.code), true));
    } catch (e) {
        error = explain(e);
    }
    self.postMessage({ id: data.id, output, error });
};

self.postMessage({ ready: true });
