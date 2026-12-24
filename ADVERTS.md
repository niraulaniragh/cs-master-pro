# Adverts

**No adverts are shown yet.** Since 24 December 2026 Google's AdSense code is on the
pages, so Google can check the site.

## What is on the site now

- **Google's code** is in the `<head>` of `index.html`, `privacy.html`, `terms.html`,
  `cookies.html` and every page under `/notes/` (`scripts/build-notes.js` copies it from
  `index.html`). It isn't on pages without content of their own, such as the error page.
- With it, every visitor's browser contacts Google, but nothing is shown. The line above it
  asks for adverts that aren't based on what somebody did before.
- **`ads.txt`** says which AdSense account may sell adverts on this site.
- **One place is ready:** the end of the notes, below Previous and Next
  (`js/components/UnderNotes.js`). It stays empty until `UNIT` has a number. Adverts are
  never meant to be in quizzes, games, exam papers, classes or the log-in.

## In AdSense

1. **Sites**, csmasterpro.lol, "AdSense code snippet": tick the box, **Verify**, then
   **Request review**. The review takes from a few days to four weeks.
2. **Keep Auto ads off.** When they are on, Google picks the places itself, and that can be
   in a quiz, a game or next to the log-in.
3. **Privacy & messaging:** make the message for visitors in Europe, with a "Do not
   consent" button.

## Before an advert goes on, in this order

1. **Google approves the site.** You must be 18 to have an AdSense account. Under 18, a
   parent or guardian can use their own Google account, and the money goes to them.
2. **The message for Europe is on** (see above).
3. **The site moves to another host.** GitHub Pages isn't meant for running a business.

## The day it goes on

- Make one display advert unit in AdSense and put its number into `UNIT` in `UnderNotes.js`.
- Add the advert to the pages under `/notes/` too (`scripts/build-notes.js`): those are the
  ones people find with Google. Mark it as for young readers, like the one in `UnderNotes.js`.
- Try it. If an advert stays empty, look at the security line (Content-Security-Policy) of
  `index.html` first: it lists Google's advert addresses, and Google can change them.
- Change the texts that say no ads are shown yet: `privacy.html` (part 7) and `cookies.html`
  (parts 3 and 5).

## Good to know

- Tests that open the site by themselves must block Google's advert addresses. AdSense
  doesn't allow visits made by programs.
- To take the code off again: remove the "Google AdSense" lines from the four pages and
  from `scripts/build-notes.js`, delete `ads.txt`, and change the texts back.

## Links

- Connecting a site: https://support.google.com/adsense/answer/7584263
- Who can have an account: https://support.google.com/adsense/answer/9724
- Adverts for children: https://support.google.com/adsense/answer/3248194
- Non-personalised adverts: https://support.google.com/adsense/answer/9042142
- The message for Europe: https://support.google.com/adsense/answer/10960768
- What the privacy policy must say: https://support.google.com/adsense/answer/1348695
- What GitHub Pages is for: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
