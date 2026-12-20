/**
 * IconSwap.js - line icons instead of emoji in the interface
 *
 * The screens were written with emoji as icons ("🎮 Games", a 📚 tile). As each
 * screen is drawn, this swaps them for Font Awesome line icons so every page
 * shares one clean icon style:
 *   - an element that holds only an emoji (tiles, card icons) shows the icon
 *   - headings drop decorative emoji
 *   - buttons, tabs, labels and lines of text get the icon in front
 *   - a trailing emoji ("Start Quiz 🚀") is dropped
 * Notes text, quiz questions, code, avatars and the games themselves are left
 * exactly as written.
 */
const IconSwap = (() => {
    'use strict';

    // Emoji -> Font Awesome (solid) icon. Several emoji share an icon.
    const MAP = {
        '📝': 'pen-to-square', '📚': 'book', '🎯': 'bullseye', '🏆': 'trophy', '✅': 'circle-check',
        '🔥': 'fire', '📊': 'chart-column', '🎉': 'star', '⚠': 'triangle-exclamation', '⚡': 'bolt',
        '🔄': 'rotate', '🎮': 'gamepad', '⭐': 'star', '🏫': 'school', '📋': 'clipboard-list',
        '💡': 'lightbulb', '⚔': 'hand-fist', '🚀': 'rocket', '💰': 'coins', '📅': 'calendar-days',
        '👑': 'crown', '📖': 'book-open', '🐍': 'worm', '🌍': 'earth-europe', '🔒': 'lock',
        '👩‍🏫': 'chalkboard-user', '👨‍🏫': 'chalkboard-user', '🧑‍🏫': 'chalkboard-user', '👩': 'user',
        '🔐': 'lock', '📄': 'file-lines', '👋': 'hand', '❌': 'circle-xmark', '🔊': 'volume-high',
        '📈': 'chart-line', '🌟': 'star', '🎓': 'graduation-cap', '👤': 'user', '👈': 'hand-point-left',
        '👉': 'hand-point-right', '👆': 'hand-point-up', '📤': 'upload', '📥': 'download',
        '💻': 'laptop-code', '🔧': 'wrench', '🏎': 'flag-checkered', '🧠': 'brain', '⏱': 'stopwatch',
        '⏰': 'clock', '💪': 'dumbbell', '💯': 'medal', '💎': 'gem', '🐉': 'dragon', '🌱': 'seedling',
        '🎒': 'user-graduate', '🎨': 'palette', '🔍': 'magnifying-glass', '👁': 'eye',
        '🛡': 'shield-halved', '🏭': 'industry', '🔢': 'calculator', '✏': 'pencil', '🎖': 'medal',
        '▶': 'play', '🏠': 'house', '🗂': 'folder-open', '❓': 'circle-question', '🔔': 'bell',
        '♿': 'universal-access', '💾': 'floppy-disk', '🗑': 'trash-can', '🔑': 'key', '📁': 'folder',
        '➕': 'plus', '➡': 'arrow-right', '🖼': 'image', '👾': 'bug', '🎲': 'dice',
        '🥇': 'medal gold', '🥈': 'medal silver', '🥉': 'medal bronze', '🔖': 'bookmark',
        '☕': 'mug-hot', '🔇': 'volume-xmark', '🗺': 'map', '🏹': 'bullseye', '🔬': 'microscope',
        '🧭': 'compass', '🚗': 'car', '📂': 'folder-open', '🔤': 'font', '📦': 'box', '🔀': 'shuffle',
        '📺': 'tv', '✍': 'pen', '⏭': 'forward-step', '👍': 'thumbs-up', '📌': 'thumbtack',
        '⚙': 'gear', '🔷': 'shapes', '⛏': 'gem', '🕹': 'gamepad', '🏅': 'medal', '🗡': 'hand-fist',
        '😕': 'face-frown', '🧪': 'flask', '💥': 'burst', '📱': 'mobile-screen',
        '✨': 'wand-magic-sparkles', '🙈': 'eye-slash', '🍅': 'clock', '🗓': 'calendar',
        '🧩': 'puzzle-piece', '🖥': 'desktop', '🌐': 'globe', '🗄': 'database', '🔣': 'hashtag',
        '🍪': 'cookie-bite', '🃏': 'clone', '🎴': 'clone', '📆': 'calendar-days', '🧮': 'calculator',
        '📶': 'signal', '💬': 'comment', '🎬': 'clapperboard', '🔗': 'link', '🧾': 'receipt',
        '📎': 'paperclip', '🏁': 'flag-checkered', '⌨': 'keyboard', '🖱': 'computer-mouse',
        '💿': 'compact-disc', '📡': 'satellite-dish', '🔌': 'plug', '🤖': 'robot', '👥': 'users',
        '🧑': 'user', '👨': 'user', '🏃': 'person-running', '😀': 'face-smile', '😊': 'face-smile',
        '🙂': 'face-smile', '🎁': 'gift', '🔓': 'lock-open', '❤': 'heart', '💔': 'heart-crack',
        '⬆': 'arrow-up', '⬇': 'arrow-down', '🌙': 'moon', '☀': 'sun', '🖨': 'print', '📷': 'camera',
        '🎵': 'music', '🔉': 'volume-low', '📣': 'bullhorn', '📢': 'bullhorn', '🧱': 'cubes',
        '🪙': 'coins', '🗃': 'box-archive', '⬅': 'arrow-left', '↩': 'arrow-rotate-left',
        '⏳': 'hourglass-half', '⌛': 'hourglass', '🔁': 'repeat', '✋': 'hand', '👏': 'hands-clapping',
        '🤝': 'handshake', '📍': 'location-dot', '🧹': 'broom', '🔎': 'magnifying-glass', '🗝': 'key',
        '🧑‍💻': 'laptop-code', '👨‍💻': 'laptop-code', '👩‍💻': 'laptop-code', '🎤': 'microphone',
        '🔋': 'battery-full', '💤': 'bed', '🚫': 'ban', '⛔': 'ban'
    };

    // Typographic symbols that stay as text (ticks, crosses, arrows, bullets)
    const KEEP = new Set(['✓', '✔', '✕', '✖', '✗', '✘', '←', '→', '↑', '↓', '↔', '↕', '©', '®', '™',
        '•', '★', '☆', '▲', '▼', '◀', '►', '◆', '◇', '○', '●', '■', '□', '♥', '♦', '♣', '♠', '‼', '⁉', '〰']);

    const SEQ = '\\p{Extended_Pictographic}(?:\\uFE0F|[\\u{1F3FB}-\\u{1F3FF}])?(?:\\u200D\\p{Extended_Pictographic}(?:\\uFE0F|[\\u{1F3FB}-\\u{1F3FF}])?)*';
    const HAS = new RegExp(SEQ, 'u');
    const ONLY = new RegExp(`^(?:${SEQ})$`, 'u');
    const LEAD = new RegExp(`^(\\s*)(${SEQ})\\s*`, 'u');
    const TRAIL = new RegExp(`\\s*(${SEQ})(\\s*)$`, 'u');

    // Left exactly as written: the games, code, notes text, questions and avatars.
    const SKIP = [
        '.game-modal', '.arcade-modal', '.arc-modal', '#gj-why', '.gj-review',
        'code', 'pre', 'kbd', 'samp', 'textarea', 'script', 'style', 'svg', '[contenteditable]',
        '.notes-content', '.question-text', '.quiz-question', '.option-text', '.flashcard',
        '.pp-question-text', '[class*="avatar"]', '.avatar-option', '.emoji-picker', '.emoji-grid',
        '.emoji-btn', '.no-icons', '.vl-player', '.vl-card',
        '.hljs', '.katex'
    ].join(',');
    // ...except these labels inside the notes
    const ALLOW = '.nl-label, .nl-box > h3, .nl-box > h4, .nl-exam-head, .nl-picture, .nl-tip, .nl-reveal, .nl-retry, .nl-tip-label, .notes-breadcrumb';
    const HEADINGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LEGEND']);
    const TEXT_ONLY = new Set(['OPTION', 'OPTGROUP', 'TITLE', 'TEXTAREA']);

    const keyOf = (seq) => seq.replace(/️|[\u{1F3FB}-\u{1F3FF}]/gu, '');
    const nameFor = (seq) => {
        const k = keyOf(seq);
        if (MAP[k]) return MAP[k];
        const first = [...k][0];
        return MAP[first] || null;
    };
    const kept = (seq) => KEEP.has(keyOf(seq));

    const icon = (name) => {
        const i = document.createElement('i');
        const [base, ...extra] = name.split(' ');
        i.className = `ui-ico fa-solid fa-${base}${extra.length ? ' ' + extra.join(' ') : ''}`;
        i.setAttribute('aria-hidden', 'true');
        return i;
    };

    const skipped = (el) => !!el.closest(SKIP) && !el.closest(ALLOW);

    const swapText = (node) => {
        const el = node.parentElement;
        if (!el || skipped(el)) return;
        let text = node.nodeValue;
        if (!HAS.test(text)) return;
        const trimmed = text.trim();

        // 1. An element that holds nothing but an emoji: show the icon there
        if (ONLY.test(trimmed) && !kept(trimmed)) {
            if (TEXT_ONLY.has(el.tagName)) { node.nodeValue = ''; return; }
            const name = nameFor(trimmed);
            if (!name) return; // unknown emoji in an icon slot: leave it
            const alone = [...el.childNodes].every(n => n === node || (n.nodeType === 3 && !n.nodeValue.trim()));
            const ico = icon(name);
            if (alone) {
                el.classList.add('ui-ico-slot');
                // An icon-only button still needs a name for screen readers
                const btn = el.closest('button, a, [role="button"]');
                if (btn && !btn.getAttribute('aria-label') && !btn.getAttribute('title') && !btn.textContent.replace(trimmed, '').trim()) {
                    btn.setAttribute('aria-label', name.split(' ')[0].replace(/-/g, ' '));
                }
            }
            node.replaceWith(ico);
            return;
        }

        const heading = HEADINGS.has(el.tagName) || !!el.closest('h1, h2, h3, h4, h5, h6');
        const textOnly = TEXT_ONLY.has(el.tagName);

        // 2. Leading emoji: an icon in front (or nothing, in headings)
        const icons = [];
        let m;
        while ((m = text.match(LEAD)) && !kept(m[2])) {
            if (!heading && !textOnly) {
                const name = nameFor(m[2]);
                if (name) icons.push(icon(name));
            }
            text = m[1] + text.slice(m[0].length);
        }
        // 3. Trailing emoji: dropped
        while ((m = text.match(TRAIL)) && !kept(m[1])) {
            text = text.slice(0, text.length - m[0].length) + m[2];
        }
        if (text === node.nodeValue) return;
        if (icons.length && text && !/^\s/.test(text)) text = ' ' + text;
        node.nodeValue = text;
        icons.forEach(ico => node.parentNode.insertBefore(ico, node));
    };

    const process = (root) => {
        if (!root) return;
        if (root.nodeType === 3) { swapText(root); return; }
        if (root.nodeType !== 1) return;
        if (root.closest && skipped(root) && !root.querySelector(ALLOW)) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: (n) => HAS.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
        });
        const found = [];
        while (walker.nextNode()) found.push(walker.currentNode);
        found.forEach(swapText);
    };

    let observer = null;
    const start = () => {
        if (observer || typeof MutationObserver === 'undefined') return;
        process(document.body);
        // Runs before the browser paints, so emoji never flash on screen
        observer = new MutationObserver((records) => {
            for (const r of records) {
                if (r.type === 'characterData') { swapText(r.target); continue; }
                r.addedNodes.forEach(process);
            }
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    };

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
        else start();
    }

    return { process, start, MAP };
})();
