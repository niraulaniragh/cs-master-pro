# Switching on online classes (free Firebase)

Classes, join/switch/leave requests, homework and class progress are saved in a
free Google Firebase database, so a teacher's laptop and students' phones see
the same classes. Until it is set up, classes work only in the browser where
they were made.

Free "Spark" plan: no card needed. It allows 50,000 reads and 20,000 writes a
day, which is plenty for several classes.

## Steps (about 5 minutes)

1. Open https://console.firebase.google.com and sign in with your Google account.
2. **Create a project** → name it, for example, `cs-master-pro` → you can turn
   Google Analytics **off** → Create.
3. Left menu **Build → Authentication** → Get started → **Sign-in method** tab →
   **Anonymous** → Enable → Save.
   (Students still log in with their site account. This only gives each
   account a private online ID; no emails or passwords go to Google.)
4. Left menu **Build → Firestore Database** → Create database → pick a location
   close to your students (for example `eur3 (europe-west)`) → **Start in
   production mode** → Create.
5. In Firestore open the **Rules** tab, delete what is there, paste everything
   from the file `firestore.rules` in this folder, and press **Publish**.
6. Click the gear icon → **Project settings** → General → "Your apps" → the
   web icon `</>` → nickname `CS Master Pro` → Register app (no hosting).
   Copy the two values `apiKey` and `projectId`.
7. Put them in `js/core/cloud-config.js` (or send them to Claude to do it):

   ```js
   const CLOUD_CONFIG = {
       apiKey: 'AIza…',
       projectId: 'cs-master-pro-xxxxx'
   };
   ```

These two values are not secret: every Firebase website shows them. The rules
from step 5 decide who may read or change what.

## What goes online

Class names and descriptions, the teacher's and students' **usernames**, each
student's progress numbers (XP, level, streak, questions answered and correct,
notes read, videos watched, per topic), join/switch/leave requests and homework
scores. Emails and passwords stay on each person's device.

Update the privacy page to say this before switching it on.

## Good to know

- Accounts still live on each device. To use the same account (and the same
  classes) on another computer, use **Settings → Back up my account**, then **Restore a backup** on the other device.
- Live hosted games (Car Race etc.) still run on one device.
