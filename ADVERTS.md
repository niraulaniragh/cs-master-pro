# Adverts

**Switched off.** The site shows no adverts and doesn't contact any advertising
company. One place is ready: the end of the notes, below Previous and Next
(`js/components/UnderNotes.js`). There are never adverts in quizzes, games, exam
papers, classes or the log-in.

## Before they can go on, in this order

1. **An adult opens a Google AdSense account.** You must be 18. Under 18, a parent
   or guardian can use their own Google account, and the money goes to them. They
   accept Google's terms and type the payment details themselves.
2. **Move the site to another host.** GitHub Pages isn't meant for running a business.
3. **Let Google read the site.** Google looks at the whole site before it says yes,
   and visitors without an account can only open 2 topics (`GuestLimiter.js`). Notes
   should be open to everybody, best with an address of their own for each section.
4. **In AdSense:** add csmasterpro.lol, copy the `ads.txt` line into a file called
   `ads.txt` in this folder, keep Auto ads **off**, switch on the European consent
   message (Privacy & messaging), choose non-personalised adverts, and tell Google
   that the site is for children. Then make one display advert unit.

## The day they go on

- Put the two numbers into `UnderNotes.js`.
- Allow Google's advert addresses in the security line (Content-Security-Policy) of
  `index.html`, and test it.
- Change every text that says there are no adverts: the notice at the bottom of
  `index.html`, "No ads" in `js/views/LandingView.js`, `privacy.html` (parts 2, 4, 5
  and 6) and `cookies.html` (part 3).

## Links

- Who can have an account: https://support.google.com/adsense/answer/9724
- Adverts for children: https://support.google.com/adsense/answer/3248194
- Non-personalised adverts: https://support.google.com/adsense/answer/9042142
- What GitHub Pages is for: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
