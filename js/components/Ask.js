/**
 * Ask.js - The site's own "Are you sure?" dialogs, instead of the browser's pop-ups
 *
 *   if (await Ask.confirm({ title: 'Log out?', message: '…', ok: 'Log out' })) { … }
 *   await Ask.alert({ title: 'Saved', message: '…' });
 *   const text = await Ask.prompt({ title: '…', message: '…', placeholder: '…' }); // null if cancelled
 *     type: 'password' hides what is typed. check(text) returns a problem to show, or '' if it's
 *     fine; it may take a moment (async), and busy is shown while it does.
 *
 * Works on top of anything (full-screen games, other windows), traps focus,
 * Esc cancels, Enter confirms. Messages are plain text.
 */
const Ask = (() => {
    'use strict';

    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const paras = (s) => String(s == null ? '' : s).split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
    let open = 0;
    const stack = [];

    const show = (kind, o = {}) => new Promise((resolve) => {
        const opts = typeof o === 'string' ? { message: o } : (o || {});
        const prev = document.activeElement;
        const wrap = document.createElement('div');
        wrap.className = 'ask-overlay';
        const icon = opts.icon || (opts.danger ? 'fa-triangle-exclamation' : kind === 'alert' ? 'fa-circle-info' : 'fa-circle-question');
        const id = 'ask-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const secret = kind === 'prompt' && opts.type === 'password';
        const boxTag = secret ? 'form' : 'div';
        wrap.innerHTML = `
            <${boxTag} class="ask-box ${opts.danger ? 'danger' : ''}" role="${kind === 'alert' ? 'alertdialog' : 'dialog'}" aria-modal="true" aria-labelledby="${id}-t" aria-describedby="${id}-m">
                <div class="ask-icon" aria-hidden="true"><i class="fas ${esc(icon)}"></i></div>
                <h3 class="ask-title" id="${id}-t">${esc(opts.title || (kind === 'alert' ? 'Notice' : 'Are you sure?'))}</h3>
                <div class="ask-msg" id="${id}-m">${paras(opts.message || '')}</div>
                ${secret && opts.user ? `<input type="text" name="username" autocomplete="username" value="${esc(opts.user)}" hidden>` : ''}
                ${kind === 'prompt' ? `<input class="ask-input ${secret ? 'is-password' : ''}" type="${secret ? 'password' : 'text'}" autocomplete="${secret ? 'current-password' : 'off'}" spellcheck="false" placeholder="${esc(opts.placeholder || '')}" value="${esc(opts.value || '')}" aria-label="${esc(opts.label || opts.title || 'Answer')}">
                    <div class="ask-err" role="status" aria-live="polite"></div>` : ''}
                <div class="ask-btns">
                    ${kind === 'alert' ? '' : `<button type="button" class="btn btn-secondary ask-no">${esc(opts.cancel || 'Cancel')}</button>`}
                    <button type="button" class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'} ask-yes">${esc(opts.ok || (kind === 'alert' ? 'OK' : 'Yes'))}</button>
                </div>
            </${boxTag}>`;
        document.body.appendChild(wrap);
        stack.push(wrap);
        open++;
        document.documentElement.classList.add('ask-open');
        const box = wrap.querySelector('.ask-box');
        const yes = wrap.querySelector('.ask-yes');
        const no = wrap.querySelector('.ask-no');
        const input = wrap.querySelector('.ask-input');
        const err = wrap.querySelector('.ask-err');
        requestAnimationFrame(() => wrap.classList.add('in'));

        const done = (value) => {
            window.removeEventListener('keydown', onKey, true);
            const at = stack.indexOf(wrap);
            if (at >= 0) stack.splice(at, 1);
            wrap.classList.remove('in');
            setTimeout(() => wrap.remove(), 160);
            open = Math.max(0, open - 1);
            if (!open) document.documentElement.classList.remove('ask-open');
            try { if (prev && prev.focus && prev.isConnected) prev.focus(); } catch (e) { /* ignore */ }
            resolve(value);
        };
        let checking = false;
        const accept = async () => {
            if (checking) return;
            if (kind !== 'prompt') { done(kind === 'alert' ? undefined : true); return; }
            const v = input.value;
            if (typeof opts.check === 'function') {
                let problem = opts.check(v);
                if (problem && typeof problem.then === 'function') {
                    checking = true;
                    yes.disabled = true;
                    err.classList.add('is-info');
                    err.textContent = opts.busy || 'Checking…';
                    try { problem = await problem; } catch (e) { problem = 'Something went wrong. Please try again.'; }
                    checking = false;
                    yes.disabled = false;
                    err.classList.remove('is-info');
                    err.textContent = '';
                    if (!wrap.isConnected || stack.indexOf(wrap) < 0) return; // cancelled meanwhile
                }
                if (problem) { err.textContent = problem; input.focus(); input.select(); return; }
            }
            done(v);
        };
        const cancel = () => done(kind === 'prompt' ? null : kind === 'alert' ? undefined : false);
        const onKey = (e) => {
            if (!wrap.isConnected || stack[stack.length - 1] !== wrap) return;
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); return; }
            if (e.key === 'Enter' && (e.target === input || !e.target.closest || !e.target.closest('button'))) { e.preventDefault(); e.stopPropagation(); accept(); return; }
            if (e.key === 'Tab') {
                const f = [...box.querySelectorAll('button, input')];
                const i = f.indexOf(document.activeElement);
                e.preventDefault();
                f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
                return;
            }
            // keep the site's one-key shortcuts and game keys from firing underneath
            if (e.target !== input) e.stopPropagation();
        };
        window.addEventListener('keydown', onKey, true);
        if (secret) box.addEventListener('submit', (e) => { e.preventDefault(); accept(); });
        yes.addEventListener('click', accept);
        if (no) no.addEventListener('click', cancel);
        wrap.addEventListener('mousedown', (e) => { if (e.target === wrap && kind !== 'alert') cancel(); });
        input && input.addEventListener('input', () => { err.textContent = ''; });
        setTimeout(() => {
            if (input) { input.focus(); input.select(); }
            else if (opts.danger && no) no.focus(); // the safe choice is focused for risky actions
            else yes.focus();
        }, 30);
    });

    return {
        confirm: (o) => show('confirm', o),
        alert: (o) => show('alert', o),
        prompt: (o) => show('prompt', o),
        isOpen: () => open > 0
    };
})();
