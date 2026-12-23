/**
 * note-pages.js - makes the quick checks on the public notes pages (/notes/...) work.
 * scripts/build-notes.js writes the questions: data-right marks the right answer.
 */
document.querySelectorAll('.check .q').forEach((q) => {
    const why = q.querySelector('.why'), text = why.textContent;
    q.addEventListener('click', (e) => {
        const chosen = e.target.closest('button');
        if (!chosen || q.classList.contains('done')) return;
        const right = 'right' in chosen.dataset, word = document.createElement('b');
        q.classList.add('done');
        q.querySelectorAll('button').forEach((b) => {
            b.setAttribute('aria-disabled', 'true');
            if ('right' in b.dataset) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', ' <small>Right answer</small>'); }
            else if (b === chosen) { b.classList.add('wrong'); b.insertAdjacentHTML('beforeend', ' <small>Your answer</small>'); }
        });
        word.textContent = right ? 'Correct! ' : 'Not quite. ';
        why.textContent = text; why.prepend(word); why.classList.toggle('good', right); why.hidden = false;
    });
});
