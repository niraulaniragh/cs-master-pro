# Online accounts and classes (Firebase)

Accounts, progress and classes are saved in a free Google Firebase project, so
people can log in from any browser and a teacher's laptop and students' phones
see the same classes. It was set up on 23 December 2026.

- Project: `cs-master-pro` → https://console.firebase.google.com/project/cs-master-pro
- Plan: Spark (free, no card). Never needs "Upgrade".
- Log-in: Authentication → Email/Password. Google stores the passwords.
- Database: Firestore, Standard edition, location `eur3` (Europe).
- Playing with friends: Realtime Database in Belgium, and Authentication → Anonymous
  (a guest ID for each device, deleted by itself after 30 days).

## Files

| File | What it does |
|---|---|
| `js/core/cloud-config.js` | Which project to use. Empty values switch online accounts off. |
| `js/core/Cloud.js` | Talks to Firebase (log-in and database). |
| `js/core/AccountSync.js` | Keeps an account's progress the same in every browser. |
| `js/core/Auth.js` | Sign up, log in, change password, delete account. |
| `js/core/ClassStore.js`, `Classroom.js`, `Assignment.js` | Classes and homework. |
| `js/core/LiveGame.js` | Live games a teacher hosts for a class. |
| `js/arena/ArenaOnline.js` | Lobbies, to play with friends. |
| `firestore.rules` | Who may read and change accounts and classes. |
| `database.rules.json` | Who may read and change lobbies. |

**If a rules file changes**, publish it by hand: deploying the website does not
update the rules. Replace everything in the console with the file and press Publish.

- `firestore.rules` → Firestore Database → Rules
- `database.rules.json` → Realtime Database → Rules

## Good to know

- Free daily limit: 50,000 reads and 20,000 writes. If it is ever reached,
  progress stays in each browser and is saved online the next day.
  Usage: Firestore Database → Usage. As a rough guide, one live game with 30
  students uses about 4,000 reads and 400 writes, so about ten a day fit.
- Someone forgot their password: they press "Forgot password?" and get an email.
  You can also send it from Authentication → Users → ⋮ → Reset password.
- Accounts made before 23 December 2026 go online when their owner opens the
  site in the old browser and types their password once ("Save it online").
- To delete someone's account for them: Authentication → Users → ⋮ → Delete
  account, then Firestore → `accounts` → the document with the same User UID.
- The demo accounts are never saved online.

## Playing with friends

- Free limits: 100 devices connected at the same time and 10 GB of data a month.
  A match uses about 2 to 10 MB for each friend. If the 10 GB run out, playing with
  friends stops until the next month. Accounts and classes go on as normal, and so
  does playing against the computer. Usage: Realtime Database → Usage.
- A lobby is deleted when it closes. One that lost its connection is deleted the next
  time the game opens on the device that made it. To clear out old ones by hand:
  Realtime Database → Data → point at `arena` → the bin. Do it when nobody is playing.
- Guests can't use classes or accounts: both rules files check that.
