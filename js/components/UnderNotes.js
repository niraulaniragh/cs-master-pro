/**
 * UnderNotes.js - one advert at the end of the notes, below Previous and Next.
 *
 * SWITCHED OFF. While UNIT is empty, there is no advert. Google's own code is already in
 * the <head> of the pages, so Google can check the site. ADVERTS.md says what has to be
 * done before an advert goes on.
 *
 * The rules it keeps, because most readers are under 18:
 *  - only under the notes: never in quizzes, games, exam papers, classes or the log-in
 *  - one per page, with "Advert" written on it, away from the buttons
 *  - every request tells Google the reader is a child, and asks for adverts that
 *    aren't based on what somebody did before
 */
const UnderNotes = (() => {
    'use strict';
    const CLIENT = 'ca-pub-1489902319810257';       // our number at AdSense
    const UNIT = '';                                // the number of the advert unit, like 1234567890

    const isOn = /^ca-pub-\d{10,20}$/.test(CLIENT) && /^\d{4,20}$/.test(UNIT);
    let blocked = false;
    // An ad blocker, or no internet: leave no empty box. Google's code sets "loaded" when it arrives
    const tidy = () => setTimeout(() => {
        if (window.adsbygoogle && window.adsbygoogle.loaded) return;
        blocked = true;
        document.querySelectorAll('.under-notes').forEach(el => el.remove());
    }, 4000);

    // Called by LearnView every time it shows some notes
    const show = (box) => {
        if (!isOn || blocked || !box) return;
        const el = document.createElement('aside');
        el.className = 'under-notes'; el.setAttribute('aria-label', 'Advert');
        el.innerHTML = `<small>Advert</small><ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENT}" data-ad-slot="${UNIT}" data-ad-format="auto" data-full-width-responsive="false" data-tag-for-age-treatment="1"></ins>`;
        box.appendChild(el);
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { el.remove(); return; }
        tidy();
    };

    return { isOn, show };
})();
