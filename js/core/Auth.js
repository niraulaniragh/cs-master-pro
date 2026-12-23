/**
 * Auth.js - Accounts: sign up, log in, log out
 *
 * Accounts are saved online (Cloud.js), so the same email and password work in
 * any browser. Each browser also keeps its own copy, which makes the site fast
 * and lets people who have logged in there before carry on without internet.
 * AccountSync.js keeps the progress in both places the same.
 *
 * The demo accounts, and every account while cloud-config.js is empty, live only
 * in this browser.
 */

const Auth = {
    // Storage keys
    USERS_KEY: 'csmaster_users',
    SESSION_KEY: 'csmaster_session',
    RATE_LIMIT_KEY: 'csmaster_rate_limit',
    
    // Rate limiting config
    MAX_FAILED_ATTEMPTS: 5,
    LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes in milliseconds
    
    // Session config
    // Stay logged in for 30 days after your last visit. It used to be 12 hours,
    // which logged students out every day.
    SESSION_DURATION: 30 * 24 * 60 * 60 * 1000,
    SESSION_REFRESH_THRESHOLD: 29 * 24 * 60 * 60 * 1000, // extend at most once a day
    
    /**
     * Initialize auth module
     */
    init: () => {
        console.log('🔐 Auth module initialized');
        // Ensure users storage exists
        try {
            if (!localStorage.getItem(Auth.USERS_KEY)) {
                localStorage.setItem(Auth.USERS_KEY, JSON.stringify({}));
            }
            // Validate existing session on init
            Auth.validateSession();
        } catch (error) {
            console.error('Failed to initialize Auth storage:', error);
        }
    },

    /**
     * Generate a cryptographically secure session token
     */
    generateSessionToken: () => {
        try {
            const array = new Uint8Array(32);
            crypto.getRandomValues(array);
            return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
        } catch (error) {
            console.warn('crypto.getRandomValues not available, using fallback');
            let token = '';
            for (let i = 0; i < 64; i++) {
                token += Math.floor(Math.random() * 16).toString(16);
            }
            return token;
        }
    },

    /**
     * Get all registered users
     */
    getUsers: () => {
        try {
            const data = localStorage.getItem(Auth.USERS_KEY);
            if (!data) return {};
            const parsed = JSON.parse(data);
            return typeof parsed === 'object' && parsed !== null ? parsed : {};
        } catch (error) {
            console.error('Error loading users:', error);
            return {};
        }
    },

    /**
     * Save users to storage
     */
    saveUsers: (users) => {
        if (!users || typeof users !== 'object') {
            console.error('Invalid users data');
            return false;
        }
        try {
            localStorage.setItem(Auth.USERS_KEY, JSON.stringify(users));
            return true;
        } catch (error) {
            console.error('Error saving users:', error);
            return false;
        }
    },

    /**
     * Generate a random salt for password hashing
     */
    generateSalt: () => {
        try {
            const array = new Uint8Array(16);
            crypto.getRandomValues(array);
            return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
        } catch (error) {
            // Fallback for older browsers
            console.warn('crypto.getRandomValues not available, using fallback');
            let salt = '';
            for (let i = 0; i < 32; i++) {
                salt += Math.floor(Math.random() * 16).toString(16);
            }
            return salt;
        }
    },

    /**
     * Hash password using SHA-256 with Web Crypto API
     * @param {string} password - The password to hash
     * @param {string} salt - The salt to use (generates new one if not provided)
     * @returns {Promise<{hash: string, salt: string}>}
     */
    hashPassword: async (password, salt = null) => {
        if (!password || typeof password !== 'string') {
            throw new Error('Invalid password');
        }
        
        if (!salt) {
            salt = Auth.generateSalt();
        }
        
        try {
            const data = new TextEncoder().encode(password + salt);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hash = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
            return { hash, salt };
        } catch (error) {
            console.error('Error hashing password:', error);
            // Fallback to legacy hash if Web Crypto fails
            return { hash: Auth.legacyHashPassword(password + salt), salt };
        }
    },

    /**
     * Verify password against stored hash
     * @param {string} password - The password to verify
     * @param {string} storedHash - The stored hash
     * @param {string} salt - The salt used for hashing
     * @returns {Promise<boolean>}
     */
    verifyPassword: async (password, storedHash, salt) => {
        if (!password || !storedHash) return false;
        
        try {
            const { hash } = await Auth.hashPassword(password, salt);
            return hash === storedHash;
        } catch (error) {
            console.error('Error verifying password:', error);
            return false;
        }
    },

    /**
     * Legacy hash function for backward compatibility with old accounts
     * DO NOT USE FOR NEW PASSWORDS - use hashPassword() instead
     */
    legacyHashPassword: (password) => {
        if (!password || typeof password !== 'string') return '';
        
        let hash = 0;
        const str = password + 'CSMasterPro_2024';
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(16);
    },

    /**
     * Validate email format
     */
    isValidEmail: (email) => {
        if (!email || typeof email !== 'string') return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email.trim());
    },

    /**
     * Validate password strength (min 8 chars, at least 1 number)
     */
    isValidPassword: (password) => {
        if (!password || typeof password !== 'string') return false;
        if (password.length < 8) return false;
        if (!/\d/.test(password)) return false;
        return true;
    },

    /**
     * Sanitize username (alphanumeric + underscore only, max 20 chars)
     */
    sanitizeUsername: (username) => {
        if (!username || typeof username !== 'string') return '';
        // Remove any characters that aren't alphanumeric or underscore
        return username.replace(/[^a-zA-Z0-9_]/g, '').substring(0, 20);
    },

    /**
     * Validate username format
     */
    isValidUsername: (username) => {
        if (!username || typeof username !== 'string') return false;
        // Check length (3-20 characters)
        if (username.length < 3 || username.length > 20) return false;
        // Check format (alphanumeric + underscore only)
        if (!/^[a-zA-Z0-9_]+$/.test(username)) return false;
        return true;
    },

    /**
     * Get rate limit data for an email
     */
    getRateLimitData: () => {
        try {
            const data = localStorage.getItem(Auth.RATE_LIMIT_KEY);
            if (!data) return {};
            const parsed = JSON.parse(data);
            return typeof parsed === 'object' && parsed !== null ? parsed : {};
        } catch (error) {
            console.error('Error loading rate limit data:', error);
            return {};
        }
    },

    /**
     * Save rate limit data
     */
    saveRateLimitData: (data) => {
        if (!data || typeof data !== 'object') return false;
        try {
            localStorage.setItem(Auth.RATE_LIMIT_KEY, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving rate limit data:', error);
            return false;
        }
    },

    /**
     * Check if account is locked due to failed attempts
     */
    isAccountLocked: (email) => {
        if (!email || typeof email !== 'string') return false;
        
        const data = Auth.getRateLimitData();
        const normalizedEmail = email.toLowerCase().trim();
        const record = data[normalizedEmail];
        
        if (!record) return false;
        
        // Check if lockout has expired
        if (record.lockedUntil && Date.now() > record.lockedUntil) {
            // Reset the record
            delete data[normalizedEmail];
            Auth.saveRateLimitData(data);
            return false;
        }
        
        return record.lockedUntil && Date.now() < record.lockedUntil;
    },

    /**
     * Record a failed login attempt
     */
    recordFailedAttempt: (email) => {
        if (!email || typeof email !== 'string') return 0;
        
        const data = Auth.getRateLimitData();
        const normalizedEmail = email.toLowerCase().trim();
        
        if (!data[normalizedEmail]) {
            data[normalizedEmail] = { attempts: 0, lastAttempt: null, lockedUntil: null };
        }
        
        // Failed attempts are forgotten after the lockout period, so a few
        // typos spread over weeks no longer lock the account
        const rec = data[normalizedEmail];
        const stillLocked = rec.lockedUntil && Date.now() < rec.lockedUntil;
        if (!stillLocked && rec.lastAttempt && Date.now() - rec.lastAttempt > Auth.LOCKOUT_DURATION) {
            rec.attempts = 0;
            rec.lockedUntil = null;
        }
        
        data[normalizedEmail].attempts++;
        data[normalizedEmail].lastAttempt = Date.now();
        
        // Lock account if too many attempts
        if (data[normalizedEmail].attempts >= Auth.MAX_FAILED_ATTEMPTS) {
            data[normalizedEmail].lockedUntil = Date.now() + Auth.LOCKOUT_DURATION;
        }
        
        Auth.saveRateLimitData(data);
        return data[normalizedEmail].attempts;
    },

    /**
     * Clear failed attempts on successful login
     */
    clearFailedAttempts: (email) => {
        if (!email || typeof email !== 'string') return;
        
        const data = Auth.getRateLimitData();
        const normalizedEmail = email.toLowerCase().trim();
        delete data[normalizedEmail];
        Auth.saveRateLimitData(data);
    },

    /**
     * Get remaining lockout time in minutes
     */
    getRemainingLockoutTime: (email) => {
        if (!email || typeof email !== 'string') return 0;
        
        const data = Auth.getRateLimitData();
        const normalizedEmail = email.toLowerCase().trim();
        const record = data[normalizedEmail];
        
        if (!record || !record.lockedUntil) return 0;
        
        const remaining = record.lockedUntil - Date.now();
        return Math.max(0, Math.ceil(remaining / 60000)); // Convert to minutes
    },

    // ==================== ONLINE ACCOUNTS ====================

    /** Can this email have an online account? (never the demo accounts) */
    canGoOnline: (email) => typeof AccountSync !== 'undefined' && AccountSync.canGoOnline(email),

    /** Accounts in this browser with this email or username */
    findAccounts: (typed) => {
        const input = String(typed || '').toLowerCase().trim();
        const users = Auth.getUsers();
        if (users[input]) return [{ email: input, user: users[input] }];
        // Older versions removed spaces and symbols from usernames at sign-up,
        // so also try the input without them.
        const cleaned = Auth.sanitizeUsername(input).toLowerCase();
        const named = (test) => Object.entries(users)
            .filter(([, u]) => u && u.username && test(String(u.username).toLowerCase()))
            .map(([email, user]) => ({ email, user }));
        const exact = named(n => n === input);
        return exact.length || cleaned.length < 3 ? exact : named(n => n === cleaned);
    },

    /** Is this the password of the copy in this browser? (new and old formats) */
    checkPassword: async (user, password) => {
        if (!user || !password) return false;
        if (user.passwordSalt) return Auth.verifyPassword(password, user.passwordHash, user.passwordSalt);
        return !!user.passwordHash && Auth.legacyHashPassword(password) === user.passwordHash;
    },

    /** Save the password (scrambled) with the copy in this browser */
    setLocalPassword: async (email, password) => {
        const { hash, salt } = await Auth.hashPassword(password);
        const users = Auth.getUsers(); // read again after the wait
        if (!users[email]) return false;
        users[email].passwordHash = hash;
        users[email].passwordSalt = salt;
        return Auth.saveUsers(users);
    },

    /** Count a wrong password and say how many tries are left */
    wrongPassword: (email, known) => {
        const attempts = Auth.recordFailedAttempt(email);
        const remaining = Auth.MAX_FAILED_ATTEMPTS - attempts;
        if (remaining <= 0) {
            return { success: false, code: 'locked', error: `Too many failed attempts. Try again in ${Math.ceil(Auth.LOCKOUT_DURATION / 60000)} minutes, or reset your password.` };
        }
        return {
            success: false,
            code: known ? 'wrong_password' : 'not_found',
            error: known
                ? `Incorrect password. ${remaining} ${remaining === 1 ? 'try' : 'tries'} left before a 15-minute pause.`
                : 'That email and password don\'t match an account. Check them, or press "Forgot password?". If you made your account in another browser before 23 December 2026, open this site there once and choose "Save it online" first.'
        };
    },

    /** Build this browser's copy of an account from its online copy */
    fromOnline: (email, uid, doc) => {
        const read = (k) => {
            try { const v = JSON.parse((doc && doc.data && doc.data[k]) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
        };
        const about = read('about');
        let name = Auth.isValidUsername(about.username) ? about.username : Auth.sanitizeUsername(email.split('@')[0]);
        if (!Auth.isValidUsername(name)) name = `${name}_student`.slice(0, 20);
        const teacher = about.accountType === 'teacher';
        const user = {
            id: about.id || uid,
            username: name,
            email,
            accountType: teacher ? 'teacher' : 'student',
            createdAt: about.createdAt || new Date().toISOString(),
            cloudUid: uid,
            profile: { xp: 0, level: 1, totalCorrect: 0, totalAnswered: 0, achievements: [], streak: 0, ...read('profile') },
            ...(teacher ? { classrooms: [], school: about.school || '' } : { joinedClassrooms: [] })
        };
        if (about.avatarColor) user.avatarColor = about.avatarColor;
        if (about.avatarEmoji) user.avatarEmoji = about.avatarEmoji;
        return user;
    },

    /** The online service can't be reached right now (as opposed to "wrong password") */
    isUnreachable: (e) => ['offline', 'server', 'quota', 'off', 'bad-request'].includes(e && e.code),

    /**
     * Log in online. user is this browser's copy, if there is one.
     * Returns a result, or null when the service can't be reached but this
     * browser has a copy to check instead.
     */
    loginOnline: async (email, user, password) => {
        let login;
        try {
            login = await Cloud.logIn(email, password);
        } catch (e) {
            if (Auth.isUnreachable(e)) return user ? null : { success: false, code: e.code, error: Cloud.explain(e) };
            if (e.code !== 'credentials') return { success: false, code: e.code, error: Cloud.explain(e) };
            // An account from before online accounts existed: it goes online now
            if (!user || user.cloudUid || !(await Auth.checkPassword(user, password))) return Auth.wrongPassword(email, !!user);
            try {
                login = await Cloud.signUp(email, password);
            } catch (e2) {
                if (e2.code === 'email-exists') {
                    return { success: false, code: 'other_password', error: 'This email has an online account with a different password. Log in with that one, or press "Forgot password?" to choose a new password.' };
                }
                return null; // log in here now, and offer to save it online later
            }
        }

        const newHere = !user;
        if (newHere) {
            // First time in this browser: bring the account and its progress here
            let doc;
            try {
                doc = await Cloud.get(`accounts/${login.uid}`, { as: login });
            } catch (e) {
                return { success: false, code: e.code, error: `Your password is right, but your progress couldn't be loaded. ${Cloud.explain(e)}` };
            }
            const copy = Auth.fromOnline(email, login.uid, doc);
            const users = Auth.getUsers();
            users[email] = copy;
            if (!Auth.saveUsers(users)) return { success: false, error: "This browser's storage is full, so your account couldn't be opened here." };
            AccountSync.adopt(email, login.uid, copy.username, doc);
        }
        // Keep this browser's copy of the password right, for logging in without internet
        const current = Auth.getUsers()[email];
        if (!current.passwordSalt || !(await Auth.checkPassword(current, password))) await Auth.setLocalPassword(email, password);
        const users = Auth.getUsers();
        users[email].cloudUid = login.uid;
        Auth.saveUsers(users);
        Cloud.remember(email, login);
        return { success: true, user: users[email], newHere };
    },

    /**
     * Save the logged-in account online, or connect it again after its password
     * was changed in another browser.
     */
    goOnline: async (password) => {
        const session = Auth.getSession();
        const user = session && Auth.getUsers()[session.email];
        if (!user || !Auth.canGoOnline(session.email)) return { success: false, error: 'Please log in first.' };
        const email = session.email;
        if (!password) return { success: false, error: 'Type your password.' };
        if (Auth.isAccountLocked(email)) return { success: false, error: `Too many tries. Wait ${Auth.getRemainingLockoutTime(email)} minutes and try again.` };
        const r = await Auth.loginOnline(email, user, password);
        if (r === null) return { success: false, error: 'You seem to be offline. Check the internet connection and try again.' };
        if (r.success) Auth.clearFailedAttempts(email);
        return r;
    },

    /**
     * Register a new user
     */
    register: async (username, email, password, accountType = 'student') => {
        try {
            // Don't quietly change the name people typed: they would later try to
            // log in with a name that doesn't exist ("Sam Lee" used to become "SamLee").
            const typedUsername = (username || '').toString().trim();
            const sanitizedUsername = Auth.sanitizeUsername(typedUsername);
            if (sanitizedUsername !== typedUsername || !Auth.isValidUsername(sanitizedUsername)) {
                const suggestion = Auth.sanitizeUsername(typedUsername.replace(/[\s.\-]+/g, '_'));
                const hint = suggestion.length >= 3 && suggestion !== typedUsername ? ` Try "${suggestion}".` : '';
                return { success: false, error: 'Usernames must be 3–20 characters and use only letters, numbers and _ (no spaces).' + hint };
            }
            
            if (!Auth.isValidEmail(email)) {
                return { success: false, error: 'Please enter a valid email address' };
            }
            
            if (!Auth.isValidPassword(password)) {
                return { success: false, error: 'Password must be at least 8 characters with at least 1 number' };
            }
            
            if (!['student', 'teacher'].includes(accountType)) {
                return { success: false, error: 'Invalid account type' };
            }

            const users = Auth.getUsers();
            const normalizedEmail = email.toLowerCase().trim();

            // Check if email already exists
            if (users[normalizedEmail]) {
                return { success: false, error: 'An account with this email already exists' };
            }

            // Check if username is taken
            const usernameTaken = Object.values(users).some(u => 
                u && u.username && u.username.toLowerCase() === sanitizedUsername.toLowerCase()
            );
            if (usernameTaken) {
                return { success: false, error: 'This username is already taken' };
            }

            // Online first: the same email can't be used twice, and the account works in every browser
            let online = null;
            if (Auth.canGoOnline(normalizedEmail)) {
                try {
                    online = await Cloud.signUp(normalizedEmail, password);
                } catch (e) {
                    if (e.code === 'email-exists') {
                        return { success: false, code: 'email_exists', error: 'An account with this email already exists. Press "Log in" and use its password, or "Forgot password?" if you don\'t remember it.' };
                    }
                    if (!Auth.isUnreachable(e)) return { success: false, code: e.code, error: Cloud.explain(e) };
                    // No connection: keep it in this browser, and offer to save it online later
                }
            }

            // Hash password with salt
            const { hash, salt } = await Auth.hashPassword(password);

            // Create user
            const newUser = {
                id: Date.now().toString(36) + Math.random().toString(36).substring(2),
                username: sanitizedUsername,
                email: normalizedEmail,
                passwordHash: hash,
                passwordSalt: salt,
                accountType: accountType,
                ...(online ? { cloudUid: online.uid } : {}),
                createdAt: new Date().toISOString(),
                profile: {
                    xp: 0,
                    level: 1,
                    totalCorrect: 0,
                    totalAnswered: 0,
                    achievements: [],
                    streak: 0,
                    lastActive: new Date().toISOString()
                },
                // Teacher-specific fields
                ...(accountType === 'teacher' ? {
                    classrooms: [],
                    school: ''
                } : {}),
                // Student-specific fields
                ...(accountType === 'student' ? {
                    joinedClassrooms: []
                } : {})
            };

            const all = Auth.getUsers(); // read again after the waits
            all[normalizedEmail] = newUser;
            if (!Auth.saveUsers(all)) {
                return { success: false, error: "This browser's storage is full, so the account couldn't be saved." };
            }

            // Auto-login after registration
            Auth.createSession(newUser);
            if (online) {
                Cloud.remember(normalizedEmail, online);
                try { await AccountSync.createOnline(newUser, online); } catch (e) { console.warn('Auth: the online copy will be made on the next page load', e && e.code); }
            }

            return { success: true, user: newUser, online: !!online };
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, error: 'An error occurred during registration' };
        }
    },

    /**
     * Login user (accepts email or username)
     */
    login: async (emailOrUsername, password) => {
        try {
            if (!emailOrUsername || !password) {
                return { success: false, error: 'Please enter your email and password' };
            }

            const typed = String(emailOrUsername).trim();
            const input = typed.toLowerCase();
            const found = Auth.findAccounts(input);
            let { email: userEmail, user } = found[0] || { email: input, user: null };
            if (found.length > 1) {
                // Two people in this browser share a username: the password tells them apart
                for (const f of found) {
                    if (await Auth.checkPassword(f.user, password)) { userEmail = f.email; user = f.user; break; }
                }
            }

            // Check rate limiting
            if (Auth.isAccountLocked(userEmail)) {
                const remaining = Auth.getRemainingLockoutTime(userEmail);
                return { success: false, code: 'locked', error: `Too many failed attempts. Try again in ${remaining} minute${remaining === 1 ? '' : 's'}, or reset your password.` };
            }

            const online = Auth.canGoOnline(userEmail);
            if (!user && online && !Auth.isValidEmail(input)) {
                return {
                    success: false,
                    code: 'use_email',
                    error: `"${typed}" hasn't logged in on this device before. Use your email address the first time: it works in any browser.`
                };
            }

            if (online) {
                const r = await Auth.loginOnline(userEmail, user, password);
                if (r && !r.success) return r;
                if (r) user = r.user;
                else if (!(await Auth.checkPassword(user, password))) return Auth.wrongPassword(userEmail, true);
            } else {
                if (!user) {
                    Auth.recordFailedAttempt(input);
                    return { success: false, code: 'not_found', error: 'There is no account with that email or username in this browser.' };
                }
                if (!(await Auth.checkPassword(user, password))) return Auth.wrongPassword(userEmail, true);
            }

            // Clear failed attempts on successful login
            Auth.clearFailedAttempts(userEmail);
            if (!user.passwordSalt) await Auth.setLocalPassword(userEmail, password); // very old accounts

            // Update last active
            const users = Auth.getUsers();
            user = users[userEmail];
            if (!user.profile) {
                user.profile = {};
            }
            user.profile.lastActive = new Date().toISOString();
            Auth.saveUsers(users);

            // Create session
            Auth.createSession(user);

            return { success: true, user };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: 'Something went wrong while logging in. Please try again.' };
        }
    },

    /**
     * Create session with secure token and expiry
     */
    createSession: (user) => {
        if (!user || !user.email) {
            console.error('Invalid user for session creation');
            return false;
        }
        
        try {
            const now = Date.now();
            const sessionToken = Auth.generateSessionToken();
            const session = {
                userId: user.id || '',
                email: user.email,
                username: user.username || 'User',
                accountType: user.accountType || 'student',
                loginTime: new Date().toISOString(),
                createdAt: now,
                expiresAt: now + Auth.SESSION_DURATION,
                sessionToken: sessionToken,
                rememberMe: true
            };
            
            // Store session token hash in user record for validation
            const users = Auth.getUsers();
            if (users[user.email]) {
                users[user.email].activeSessionToken = sessionToken;
                users[user.email].sessionCreatedAt = now;
                Auth.saveUsers(users);
            }
            
            localStorage.setItem(Auth.SESSION_KEY, JSON.stringify(session));
            return true;
        } catch (error) {
            console.error('Error creating session:', error);
            return false;
        }
    },

    /**
     * Validate session integrity and expiry
     */
    validateSession: () => {
        try {
            const sessionData = localStorage.getItem(Auth.SESSION_KEY);
            if (!sessionData) return null;
            
            const session = JSON.parse(sessionData);
            if (!session || typeof session !== 'object') {
                Auth.clearSessionData();
                return null;
            }
            
            const now = Date.now();
            
            // Check session expiry
            if (session.expiresAt && now > session.expiresAt) {
                console.log('🔐 Session expired');
                Auth.clearSessionData();
                // Show user-friendly message
                if (typeof Toast !== 'undefined' && Toast.show) {
                    Toast.show('Your session has expired. Please log in again.', 'warning');
                }
                // Show login modal after a brief delay
                setTimeout(() => {
                    if (typeof AuthModal !== 'undefined' && AuthModal.show) {
                        AuthModal.show('login');
                    }
                }, 500);
                return null;
            }
            
            // Validate session token against stored user record
            if (session.email && session.sessionToken) {
                const users = Auth.getUsers();
                const user = users[session.email];
                if (!user) {
                    console.log('🔐 Session account no longer exists');
                    Auth.clearSessionData();
                    // Show user-friendly message
                    if (typeof Toast !== 'undefined' && Toast.show) {
                        Toast.show('You have been logged out. Please log in again.', 'warning');
                    }
                    setTimeout(() => {
                        if (typeof AuthModal !== 'undefined' && AuthModal.show) {
                            AuthModal.show('login');
                        }
                    }, 500);
                    return null;
                }
                if (user.activeSessionToken !== session.sessionToken) {
                    // Something saved an older copy of the account list. Everything
                    // lives in this browser, so re-attach the session instead of
                    // logging the student out at random.
                    user.activeSessionToken = session.sessionToken;
                    Auth.saveUsers(users);
                }
            }
            
            // Refresh session if close to expiry
            if (session.expiresAt && (session.expiresAt - now) < Auth.SESSION_REFRESH_THRESHOLD) {
                session.expiresAt = now + Auth.SESSION_DURATION;
                localStorage.setItem(Auth.SESSION_KEY, JSON.stringify(session));
                console.log('🔐 Session refreshed');
            }
            
            return session;
        } catch (error) {
            console.error('Error validating session:', error);
            Auth.clearSessionData();
            return null;
        }
    },

    /**
     * Get current session (with validation)
     */
    getSession: () => {
        return Auth.validateSession();
    },

    /**
     * Check if user is logged in
     */
    isLoggedIn: () => {
        return Auth.getSession() !== null;
    },

    /**
     * Get current user
     */
    getCurrentUser: () => {
        const session = Auth.getSession();
        if (!session || !session.email) return null;

        const users = Auth.getUsers();
        return users[session.email] || null;
    },

    /**
     * Clear all session-related data from storage
     */
    clearSessionData: () => {
        try {
            // Clear from localStorage
            localStorage.removeItem(Auth.SESSION_KEY);
            // Clear from sessionStorage as fallback
            sessionStorage.removeItem(Auth.SESSION_KEY);
            // Clear any cached auth data
            sessionStorage.removeItem('csmaster_auth_cache');
        } catch (error) {
            console.error('Error clearing session data:', error);
        }
    },

    /**
     * Logout user - comprehensive cleanup
     */
    logout: () => {
        try {
            // Get session before clearing to invalidate server-side token
            const session = Auth.getSession();
            
            // Invalidate session token in user record
            if (session && session.email) {
                const users = Auth.getUsers();
                if (users[session.email]) {
                    delete users[session.email].activeSessionToken;
                    delete users[session.email].sessionCreatedAt;
                    Auth.saveUsers(users);
                }
                // The next person at this computer can't use this online login
                if (typeof Cloud !== 'undefined') Cloud.forget(session.email);
            }
            
            // Clear all session data
            Auth.clearSessionData();
            
            // Clear any sensitive cached data
            sessionStorage.clear();
            
            // Reset app state
            if (typeof AppState !== 'undefined' && typeof AppState.resetState === 'function') {
                AppState.resetState();
            }
            
            console.log('🔐 Logout complete');
            return true;
        } catch (error) {
            console.error('Error during logout:', error);
            // Force clear even on error
            try {
                localStorage.removeItem(Auth.SESSION_KEY);
                sessionStorage.clear();
            } catch (e) {
                // Ignore
            }
            return false;
        }
    },

    /**
     * Update user profile
     */
    updateProfile: (updates) => {
        if (!updates || typeof updates !== 'object') return false;
        
        const session = Auth.getSession();
        if (!session || !session.email) return false;

        try {
            const users = Auth.getUsers();
            const user = users[session.email];
            
            if (!user) return false;

            // Ensure profile exists
            if (!user.profile) {
                user.profile = {};
            }

            // Merge profile updates
            user.profile = { ...user.profile, ...updates };
            return Auth.saveUsers(users);
        } catch (error) {
            console.error('Error updating profile:', error);
            return false;
        }
    },

    /**
     * Get user profile
     */
    getProfile: () => {
        const user = Auth.getCurrentUser();
        return user && user.profile ? user.profile : null;
    },

    /**
     * Save user progress (syncs with AppState)
     */
    saveProgress: (state, options = {}) => {
        if (!state || typeof state !== 'object') return false;
        
        const session = Auth.getSession();
        if (!session || !session.email) return false;

        try {
            const users = Auth.getUsers();
            const user = users[session.email];
            
            if (!user) return false;

            // Merge into the saved profile instead of replacing it (replacing it
            // dropped goals, topic progress and settings). XP and totals never go
            // down here, so an out-of-date copy of the page can't wipe progress,
            // unless progress is being reset on purpose (options.allowDecrease).
            const prev = user.profile && typeof user.profile === 'object' ? user.profile : {};
            const keepHigher = (key, fallback) => {
                const now = typeof state[key] === 'number' ? state[key] : fallback;
                const before = typeof prev[key] === 'number' ? prev[key] : fallback;
                return options.allowDecrease ? now : Math.max(now, before);
            };
            const achievements = Array.isArray(state.achievements) ? state.achievements : [];
            const prevAchievements = Array.isArray(prev.achievements) ? prev.achievements : [];
            user.profile = {
                ...prev,
                xp: keepHigher('xp', 0),
                level: keepHigher('level', 1),
                totalCorrect: keepHigher('totalCorrect', 0),
                totalAnswered: keepHigher('totalAnswered', 0),
                achievements: options.allowDecrease ? achievements : Array.from(new Set([...prevAchievements, ...achievements])),
                streak: typeof state.streak === 'number' ? state.streak : (prev.streak || 0),
                topicProgress: state.topicProgress && typeof state.topicProgress === 'object' ? state.topicProgress : (prev.topicProgress || {}),
                settings: state.settings && typeof state.settings === 'object' ? state.settings : (prev.settings || {}),
                lastActive: new Date().toISOString()
            };

            return Auth.saveUsers(users);
        } catch (error) {
            console.error('Error saving progress:', error);
            return false;
        }
    },

    /**
     * Forgotten password, for an account that was never saved online. (Online
     * accounts get an email instead: Cloud.sendReset.) A student can set a new
     * password here by confirming the account's email and username together.
     * Teacher accounts are excluded because they hold class data.
     */
    resetPasswordOnDevice: async (email, username, newPassword) => {
        try {
            const key = (email || '').toString().toLowerCase().trim();
            const typed = (username || '').toString().trim().toLowerCase();
            const user = Auth.getUsers()[key];
            const name = user && user.username ? String(user.username).toLowerCase() : '';
            if (!user || !typed || (name !== typed && name !== Auth.sanitizeUsername(typed).toLowerCase())) {
                return { success: false, error: "That email and username don't belong to the same account in this browser." };
            }
            if (user.accountType === 'teacher') {
                return { success: false, error: "For safety, teacher passwords can't be reset here. Import your account backup file instead, or create a new account." };
            }
            if (!Auth.isValidPassword(newPassword)) {
                return { success: false, error: 'Your new password needs at least 8 characters, including a number.' };
            }
            const { hash, salt } = await Auth.hashPassword(newPassword);
            const users = Auth.getUsers(); // read again after the await
            if (!users[key]) return { success: false, error: 'Account not found' };
            users[key].passwordHash = hash;
            users[key].passwordSalt = salt;
            Auth.saveUsers(users);
            Auth.clearFailedAttempts(key);
            Auth.createSession(users[key]);
            if (Auth.canGoOnline(key)) { try { await Auth.goOnline(newPassword); } catch (e) { /* offered again later */ } }
            return { success: true, user: Auth.getUsers()[key] || users[key] };
        } catch (error) {
            console.error('Password reset error:', error);
            return { success: false, error: 'Something went wrong. Please try again.' };
        }
    },

    /**
     * Delete account
     */
    deleteAccount: async (password) => {
        try {
            const session = Auth.getSession();
            if (!session || !session.email) {
                return { success: false, error: 'Not logged in' };
            }

            const users = Auth.getUsers();
            const user = users[session.email];

            if (!user) {
                return { success: false, error: 'User not found' };
            }

            if (user.cloudUid && Auth.canGoOnline(session.email)) {
                try {
                    await AccountSync.deleteOnline(password);
                } catch (e) {
                    if (e.code === 'credentials') return { success: false, error: 'Incorrect password' };
                    if (e.code === 'offline') return { success: false, error: 'You need an internet connection to delete your account, because it is also saved online.' };
                    return { success: false, error: Cloud.explain(e) };
                }
            } else if (!(await Auth.checkPassword(user, password))) {
                return { success: false, error: 'Incorrect password' };
            }

            const email = session.email;
            Auth.logout();
            const left = Auth.getUsers();
            delete left[email];
            Auth.saveUsers(left);
            if (typeof UserStorage !== 'undefined') UserStorage.removeAllFor(email, user.username);

            return { success: true };
        } catch (error) {
            console.error('Error deleting account:', error);
            return { success: false, error: 'An error occurred while deleting account' };
        }
    },

    /**
     * Change password (invalidates all other sessions)
     */
    changePassword: async (currentPassword, newPassword) => {
        try {
            const session = Auth.getSession();
            if (!session || !session.email) {
                return { success: false, error: 'Not logged in' };
            }

            const users = Auth.getUsers();
            const user = users[session.email];

            if (!user) {
                return { success: false, error: 'User not found' };
            }

            if (!Auth.isValidPassword(newPassword)) {
                return { success: false, error: 'New password must be at least 8 characters with at least 1 number' };
            }

            if (user.cloudUid && Auth.canGoOnline(session.email)) {
                // The online password is the one that counts
                try {
                    Cloud.remember(session.email, await Cloud.changePassword(session.email, currentPassword, newPassword));
                } catch (e) {
                    if (e.code === 'credentials') return { success: false, error: 'Current password is incorrect' };
                    if (e.code === 'offline') return { success: false, error: 'You need an internet connection to change your password.' };
                    return { success: false, error: Cloud.explain(e) };
                }
            } else if (!(await Auth.checkPassword(user, currentPassword))) {
                return { success: false, error: 'Current password is incorrect' };
            }

            // Hash new password with new salt
            const { hash, salt } = await Auth.hashPassword(newPassword);
            const latest = Auth.getUsers(); // read again after the waits
            const mine = latest[session.email];
            if (!mine) return { success: false, error: 'User not found' };
            mine.passwordHash = hash;
            mine.passwordSalt = salt;
            mine.passwordChangedAt = Date.now();
            
            // Invalidate all sessions by clearing active token
            delete mine.activeSessionToken;
            delete mine.sessionCreatedAt;
            
            Auth.saveUsers(latest);
            
            // Create new session for current user
            Auth.createSession(mine);

            return { success: true };
        } catch (error) {
            console.error('Error changing password:', error);
            return { success: false, error: 'An error occurred while changing password' };
        }
    },
    
    /**
     * Check if current user is a teacher
     */
    isTeacher: () => {
        const session = Auth.getSession();
        return session && session.accountType === 'teacher';
    },
    
    /**
     * Check if current user is a student
     */
    isStudent: () => {
        const session = Auth.getSession();
        return session && session.accountType === 'student';
    },
    
    /**
     * Get account type
     */
    getAccountType: () => {
        const session = Auth.getSession();
        return session && session.accountType ? session.accountType : 'student';
    },
    
    /**
     * Get user by ID
     */
    getUserById: (userId) => {
        if (!userId) return null;
        
        try {
            const users = Auth.getUsers();
            return Object.values(users).find(u => u && u.id === userId) || null;
        } catch (error) {
            console.error('Error getting user by ID:', error);
            return null;
        }
    },
    
    /**
     * Update user data directly
     */
    updateUser: (email, updates) => {
        if (!email || !updates || typeof updates !== 'object') return false;
        
        try {
            const users = Auth.getUsers();
            const normalizedEmail = email.toLowerCase().trim();
            
            if (users[normalizedEmail]) {
                users[normalizedEmail] = { ...users[normalizedEmail], ...updates };
                return Auth.saveUsers(users);
            }
            return false;
        } catch (error) {
            console.error('Error updating user:', error);
            return false;
        }
    }
};
