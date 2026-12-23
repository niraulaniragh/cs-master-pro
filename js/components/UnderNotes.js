/**
 * UnderNotes.js - one advert at the end of the notes, below Previous and Next.
 *
 * SWITCHED OFF. While CLIENT is empty, the site shows no adverts and doesn't contact
 * any advertising company. ADVERTS.md says what has to be done before it goes on.
 *
 * The rules it keeps, because most readers are under 18:
 *  - only under the notes: never in quizzes, games, exam papers, classes or the log-in
 *  - one per page, with "Advert" written on it, away from the buttons
 *  - every request tells Google the reader is a child, and asks for adverts that
 *    aren't based on what somebody did before
 */
const UnderNotes = (() => {
    'use strict';
    const CLIENT = '';          // the publisher number from AdSense, like ca-pub-1234567890123456
    const UNIT = '';            // the number of the advert unit, like 1234567890

    const isOn = /^ca-pub-\d{10,20}$/.test(CLIENT) && /^\d{4,20}$/.test(UNIT);
    let loaded = false, blocked = false;
    const load = () => {
        if (loaded) return;
        loaded = true;
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.requestNonPersonalizedAds = 1;
        const s = document.createElement('script');
        s.async = true; s.crossOrigin = 'anonymous';
        s.onerror = () => { blocked = true; document.querySelectorAll('.under-notes').forEach(el => el.remove()); };        // an ad blocker, or offline: leave no empty box
        s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
        document.head.appendChild(s);
    };

    // Called by LearnView every time it shows some notes
    const show = (box) => {
        if (!isOn || blocked || !box) return;
        const el = document.createElement('aside');
        el.className = 'under-notes'; el.setAttribute('aria-label', 'Advert');
        el.innerHTML = `<small>Advert</small><ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENT}" data-ad-slot="${UNIT}" data-ad-format="auto" data-full-width-responsive="false" data-tag-for-age-treatment="1"></ins>`;
        box.appendChild(el);
        load();
        try { window.adsbygoogle.push({}); } catch (e) { el.remove(); }
    };

    return { isOn, show };
})();
