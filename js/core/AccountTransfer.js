/**
 * AccountTransfer.js - move an account to another device, or keep a backup.
 *
 * Accounts are normally saved online (AccountSync.js), so they work in any
 * browser. This packs one account and its progress into a file as an extra
 * backup; opening the file from the login window (or Settings > Data) adds the
 * account to that browser.
 */
const AccountTransfer = {
    KIND: 'cs-master-pro-account',
    VERSION: 3,
    MAX_FILE_BYTES: 5 * 1024 * 1024,
    PER_NAME_PREFIXES: ['csmaster_speedrun_pb_', 'csmaster_arcade_stats_', 'csmaster_bytearena_'],

    /** The logged-in account and its saved data, ready to write to a file. */
    build: () => {
        if (typeof Auth === 'undefined' || typeof UserStorage === 'undefined') return null;
        const current = Auth.getCurrentUser();
        if (!current) return null;

        // Save the latest progress first so the file is up to date
        try {
            if (typeof AppState !== 'undefined' && typeof AppState.getState === 'function') {
                Auth.saveProgress(AppState.getState('user'));
            }
        } catch (e) { /* keep going with what is saved */ }

        const user = Auth.getUsers()[current.email] || current;
        const account = { ...user };
        delete account.activeSessionToken;
        delete account.sessionCreatedAt;
        delete account.cloudUid;

        const data = {};
        UserStorage.PER_USER.forEach(key => {
            if (UserStorage.DEVICE_ONLY.has(key)) return; // never put a login in a file
            const value = UserStorage.raw.get(UserStorage.scopedKey(key, user.email));
            if (value !== null) data[key] = value;
        });
        AccountTransfer.PER_NAME_PREFIXES.forEach(prefix => {
            const value = UserStorage.raw.get(prefix + user.username);
            if (value !== null) data[prefix + '{username}'] = value;
        });

        return {
            kind: AccountTransfer.KIND,
            version: AccountTransfer.VERSION,
            exportedAt: new Date().toISOString(),
            account,
            data
        };
    },

    /** Download a backup file of the logged-in account. */
    download: () => {
        const backup = AccountTransfer.build();
        if (!backup) {
            if (typeof Toast !== 'undefined') Toast.show('Log in first, then you can back up your account.', 'info');
            return false;
        }
        const date = new Date().toISOString().split('T')[0];
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cs-master-pro-${backup.account.username}-${date}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        if (typeof Toast !== 'undefined') {
            Toast.show('Backup saved. Keep the file somewhere safe: it holds your account and progress.', 'success');
        }
        return true;
    },

    /** Ask for a file and return its parsed contents. */
    pickFile: () => new Promise((resolve, reject) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.addEventListener('change', () => {
            const file = input.files && input.files[0];
            if (!file) { reject(new Error('No file was chosen.')); return; }
            if (file.size > AccountTransfer.MAX_FILE_BYTES) {
                reject(new Error("That file is too big to be a CS Master Pro backup."));
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                try { resolve(JSON.parse(reader.result)); }
                catch (e) { reject(new Error("That file isn't a CS Master Pro backup.")); }
            };
            reader.onerror = () => reject(new Error('The file could not be read.'));
            reader.readAsText(file);
        });
        input.click();
    }),

    /** Add the account in a backup to this device. Returns { username, email }. */
    restore: async (obj) => {
        if (obj && obj.kind === AccountTransfer.KIND) return AccountTransfer.restoreAccount(obj);
        if (obj && obj.data && typeof obj.data === 'object') return AccountTransfer.restoreOldBackup(obj);
        throw new Error("That file isn't a CS Master Pro backup.");
    },

    /** Only accept account records that look like ones this site creates. */
    cleanAccount: (acc) => {
        if (!acc || typeof acc !== 'object') return null;
        const email = String(acc.email || '').toLowerCase().trim();
        const username = String(acc.username || '');
        if (!Auth.isValidEmail(email) || !Auth.isValidUsername(username)) return null;
        if (typeof acc.passwordHash !== 'string' || !acc.passwordHash) return null;
        const clean = { ...acc, email, username };
        clean.accountType = acc.accountType === 'teacher' ? 'teacher' : 'student';
        delete clean.activeSessionToken;
        delete clean.sessionCreatedAt;
        delete clean.cloudUid;
        return clean;
    },

    restoreAccount: async (obj) => {
        const acc = AccountTransfer.cleanAccount(obj.account);
        if (!acc) throw new Error('This backup file is incomplete or damaged.');

        const users = Auth.getUsers();
        const clash = Object.entries(users).find(([email, u]) =>
            email !== acc.email && u && u.username && String(u.username).toLowerCase() === acc.username.toLowerCase());
        if (clash) throw new Error(`A different account called "${acc.username}" already uses this device.`);

        const existing = users[acc.email];
        const oldXP = existing && existing.profile ? (existing.profile.xp || 0) : 0;
        const newXP = acc.profile ? (acc.profile.xp || 0) : 0;
        if (existing && oldXP > newXP &&
            !(await Ask.confirm({ title: 'Replace this account?', danger: true, ok: 'Replace it', cancel: 'Keep this one',
                message: `This device already has ${acc.username} with more XP (${oldXP} here, ${newXP} in the file).\n\nReplace it with the copy from the file?` }))) {
            throw new Error('Import cancelled. Nothing was changed.');
        }

        // Stays the same online account
        if (existing && existing.cloudUid) acc.cloudUid = existing.cloudUid;
        users[acc.email] = acc;
        if (!Auth.saveUsers(users)) throw new Error("The account couldn't be saved. This browser's storage may be full.");

        const data = obj.data && typeof obj.data === 'object' ? obj.data : {};
        for (const [key, value] of Object.entries(data)) {
            if (typeof value !== 'string' || UserStorage.DEVICE_ONLY.has(key)) continue;
            if (UserStorage.PER_USER.has(key)) {
                UserStorage.raw.set(UserStorage.scopedKey(key, acc.email), value);
            } else {
                const prefix = AccountTransfer.PER_NAME_PREFIXES.find(p => key === p + '{username}');
                if (prefix) UserStorage.raw.set(prefix + acc.username, value);
            }
        }
        return { username: acc.username, email: acc.email };
    },

    /** Files from the old "Export Data" button held every saved item of the old device. */
    restoreOldBackup: (obj) => {
        const data = obj.data;
        const incoming = data.users && typeof data.users === 'object' ? data.users : {};
        const users = Auth.getUsers();
        const taken = new Set(Object.values(users).map(u => u && u.username ? String(u.username).toLowerCase() : ''));
        let first = null;
        for (const value of Object.values(incoming)) {
            const acc = AccountTransfer.cleanAccount(value);
            if (!acc || users[acc.email] || taken.has(acc.username.toLowerCase())) continue;
            users[acc.email] = acc;
            taken.add(acc.username.toLowerCase());
            if (!first) first = acc;
        }
        if (first) Auth.saveUsers(users);

        const ownerEmail = obj.userProfile && obj.userProfile.email
            ? String(obj.userProfile.email).toLowerCase().trim()
            : (first ? first.email : null);
        const owner = ownerEmail ? users[ownerEmail] : null;
        if (!owner) throw new Error('No account was found in this file.');

        for (const [shortKey, value] of Object.entries(data)) {
            const key = 'csmaster_' + shortKey;
            if (!UserStorage.PER_USER.has(key)) continue;
            const scoped = UserStorage.scopedKey(key, owner.email);
            if (UserStorage.raw.get(scoped) === null) {
                UserStorage.raw.set(scoped, typeof value === 'string' ? value : JSON.stringify(value));
            }
        }
        return { username: owner.username, email: owner.email };
    }
};

if (typeof window !== 'undefined') {
    window.AccountTransfer = AccountTransfer;
}
