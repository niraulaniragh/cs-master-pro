/**
 * Cloud.js - Small client for the website's online database (Firebase)
 *
 * Uses the Firebase REST APIs directly (no SDK download):
 *  - Identity Toolkit: online accounts with an email and password. Google checks
 *    and stores the password; this site never sees a copy of it.
 *  - Cloud Firestore: saved progress and classes. Every request carries the
 *    person's login token, so the rules in firestore.rules decide what each
 *    person may read or change.
 *
 * The login token is kept in this browser per account (csmaster_cloud_auth) and
 * removed when the person logs out.
 */
const Cloud = (() => {
    'use strict';

    const AUTH_KEY = 'csmaster_cloud_auth';
    const TIMEOUT_MS = 15000;
    const KEEPALIVE_MAX = 60000; // browsers refuse bigger requests while a page is closing

    // hosts can be swapped for local test servers (CLOUD_CONFIG.hosts); the live site leaves it out
    const cfg = () => (typeof CLOUD_CONFIG !== 'undefined' && CLOUD_CONFIG) || {};
    const host = (k, d) => ((cfg().hosts && cfg().hosts[k]) || d);
    const IDT = () => host('identity', 'https://identitytoolkit.googleapis.com/v1');
    const STS = () => host('token', 'https://securetoken.googleapis.com/v1');
    const FS = () => host('firestore', 'https://firestore.googleapis.com/v1');
    const enabled = () => !!(cfg().apiKey && cfg().projectId) && typeof fetch === 'function';
    const root = () => `projects/${cfg().projectId}/databases/(default)/documents`;
    const base = () => `${FS()}/${root()}`;

    class CloudError extends Error {
        constructor(code, message, status) {
            super(message || code);
            this.name = 'CloudError';
            this.code = code;
            this.status = status || 0;
        }
    }

    // ---------- Firestore value encoding ----------
    const enc = (v) => {
        if (v === null || v === undefined) return { nullValue: null };
        if (typeof v === 'boolean') return { booleanValue: v };
        if (typeof v === 'number') {
            if (!isFinite(v)) return { nullValue: null };
            return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
        }
        if (typeof v === 'string') return { stringValue: v };
        if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
        if (typeof v === 'object') return { mapValue: { fields: encFields(v) } };
        return { stringValue: String(v) };
    };
    const encFields = (o) => {
        const f = {};
        Object.keys(o || {}).forEach(k => { if (o[k] !== undefined) f[k] = enc(o[k]); });
        return f;
    };
    const dec = (v) => {
        if (!v || typeof v !== 'object') return null;
        if ('stringValue' in v) return v.stringValue;
        if ('integerValue' in v) return Number(v.integerValue);
        if ('doubleValue' in v) return Number(v.doubleValue);
        if ('booleanValue' in v) return !!v.booleanValue;
        if ('nullValue' in v) return null;
        if ('timestampValue' in v) return v.timestampValue;
        if ('arrayValue' in v) return ((v.arrayValue && v.arrayValue.values) || []).map(dec);
        if ('mapValue' in v) return decFields(v.mapValue && v.mapValue.fields);
        if ('referenceValue' in v) return v.referenceValue;
        return null;
    };
    const decFields = (f) => {
        const o = {};
        Object.keys(f || {}).forEach(k => { o[k] = dec(f[k]); });
        return o;
    };
    const fromDoc = (d) => (d && d.name) ? { ...decFields(d.fields), _id: d.name.split('/').pop(), _updated: d.updateTime || '' } : null;

    // ---------- HTTP ----------
    // What Google's login service calls a problem -> what this site calls it
    const LOGIN_CODES = [
        [/^EMAIL_EXISTS/, 'email-exists'],
        [/^(INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND|INVALID_PASSWORD|MISSING_PASSWORD)/, 'credentials'],
        [/^TOO_MANY_ATTEMPTS/, 'too-many'],
        [/^USER_DISABLED/, 'disabled'],
        [/^(WEAK_PASSWORD|PASSWORD_DOES_NOT_MEET)/, 'weak-password'],
        [/^(INVALID_EMAIL|MISSING_EMAIL)/, 'bad-email'],
        [/^(TOKEN_EXPIRED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|INVALID_ID_TOKEN|INVALID_GRANT|MISSING_REFRESH_TOKEN|CREDENTIAL_TOO_OLD)/, 'login'],
        [/^(OPERATION_NOT_ALLOWED|ADMIN_ONLY|CONFIGURATION_NOT_FOUND|PROJECT_NOT_FOUND)/, 'off'],
        [/^QUOTA_EXCEEDED|RESET_PASSWORD_EXCEED_LIMIT/, 'quota']
    ];
    const errorCode = (status, body) => {
        const err = (body && body.error) || {};
        const s = err.status || '';
        const m = String(err.message || (typeof err === 'string' ? err : '') || '');
        const known = LOGIN_CODES.find(([re]) => re.test(m));
        if (known) return known[1];
        if (s === 'FAILED_PRECONDITION' || s === 'ABORTED') return 'precondition';
        if (status === 404 || s === 'NOT_FOUND') return 'not-found';
        if (status === 409 || s === 'ALREADY_EXISTS') return 'exists';
        if (status === 403 || s === 'PERMISSION_DENIED') return 'denied';
        if (status === 401 || s === 'UNAUTHENTICATED') return 'auth';
        if (status === 429 || s === 'RESOURCE_EXHAUSTED') return 'quota';
        if (status === 400) return 'bad-request';
        return 'server';
    };

    let lastStatus = 'off';
    const setStatus = (s) => {
        if (s === lastStatus) return;
        lastStatus = s;
        try { if (typeof EventBus !== 'undefined' && EventBus.emit) EventBus.emit('cloud:status', s); } catch (e) { /* optional */ }
    };

    const http = async (url, opts = {}) => {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            setStatus('offline');
            throw new CloudError('offline', 'You are offline');
        }
        const ctl = typeof AbortController !== 'undefined' && !opts.keepalive ? new AbortController() : null;
        const timer = ctl ? setTimeout(() => ctl.abort(), TIMEOUT_MS) : null;
        let res, text;
        try {
            res = await fetch(url, { ...opts, cache: 'no-store', signal: ctl ? ctl.signal : undefined });
            text = await res.text();
        } catch (e) {
            setStatus('offline');
            throw new CloudError('offline', 'Could not reach the online service');
        } finally {
            if (timer) clearTimeout(timer);
        }
        let body = null;
        try { body = text ? JSON.parse(text) : null; } catch (e) { body = null; }
        if (!res.ok) {
            const code = errorCode(res.status, body);
            if (code === 'quota' || code === 'server') setStatus(code === 'quota' ? 'quota' : 'error');
            throw new CloudError(code, (body && body.error && body.error.message) || `HTTP ${res.status}`, res.status);
        }
        setStatus('ok');
        return body;
    };
    const postJSON = (url, body) => http(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const idt = (what, body) => postJSON(`${IDT()}/accounts:${what}?key=${encodeURIComponent(cfg().apiKey)}`, body);
    const needOn = () => { if (!enabled()) throw new CloudError('off', 'Online accounts are not switched on'); };

    // ---------- login tokens, one set per account ----------
    const tidy = (email) => String(email || '').toLowerCase().trim();
    const accountEmail = () => {
        try {
            const s = JSON.parse(localStorage.getItem('csmaster_session') || 'null');
            return s && s.email ? tidy(s.email) : '';
        } catch (e) { return ''; }
    };
    const slot = (email) => UserStorage.scopedKey(AUTH_KEY, tidy(email));
    const recall = (email) => {
        if (!tidy(email)) return null;
        try {
            const a = JSON.parse(UserStorage.raw.get(slot(email)) || 'null');
            return a && typeof a === 'object' && a.uid ? a : null;
        } catch (e) { return null; }
    };
    const remember = (email, a) => {
        try { UserStorage.raw.set(slot(email), JSON.stringify(a)); } catch (e) { /* storage full */ }
    };
    const forget = (email) => { try { UserStorage.raw.remove(slot(email)); } catch (e) { /* ignore */ } };
    const bundle = (r, old = {}) => ({
        uid: r.localId || r.user_id || old.uid,
        idToken: r.idToken || r.id_token,
        refreshToken: r.refreshToken || r.refresh_token || old.refreshToken,
        exp: Date.now() + (Number(r.expiresIn || r.expires_in) || 3600) * 1000
    });

    /** Create an online account. Returns its login tokens. */
    const signUp = async (email, password) => {
        needOn();
        return bundle(await idt('signUp', { email: tidy(email), password, returnSecureToken: true }));
    };
    /** Check an email and password. Returns the login tokens. */
    const logIn = async (email, password) => {
        needOn();
        return bundle(await idt('signInWithPassword', { email: tidy(email), password, returnSecureToken: true }));
    };
    /** Set a new password (checks the current one first). Other browsers must log in again. */
    const changePassword = async (email, current, next) => {
        const a = await logIn(email, current);
        const r = await idt('update', { idToken: a.idToken, password: next, returnSecureToken: true });
        return r.idToken ? bundle(r, a) : logIn(email, next);
    };
    /** Google emails a link to choose a new password. */
    const sendReset = async (email) => {
        needOn();
        const body = { requestType: 'PASSWORD_RESET', email: tidy(email) };
        let back = '';
        try { if (location.protocol === 'https:') back = location.origin + '/'; } catch (e) { /* no link back then */ }
        try {
            await idt('sendOobCode', back ? { ...body, continueUrl: back } : body);
        } catch (e) {
            if (!back || !/CONTINUE_URI|UNAUTHORIZED_DOMAIN/.test(e.message)) throw e;
            await idt('sendOobCode', body);
        }
        return true;
    };
    const deleteUser = async (a) => { await idt('delete', { idToken: a.idToken }); return true; };

    const inflight = new Map();
    const refresh = async (email, a) => {
        let r;
        try {
            r = await http(`${STS()}/token?key=${encodeURIComponent(cfg().apiKey)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refreshToken)
            });
        } catch (e) {
            if (['offline', 'server', 'quota'].includes(e.code)) throw e;
            // The password was changed or the account was deleted somewhere else
            remember(email, { ...a, idToken: '', exp: 0, ended: true });
            throw new CloudError('login', 'Log in again');
        }
        const next = bundle(r, a);
        // Logged out while waiting? Then don't bring the login back.
        if (recall(email)) remember(email, next);
        return next;
    };
    /** A login that is still valid for the account that is logged in here */
    const session = async () => {
        needOn();
        const who = accountEmail();
        if (!who) throw new CloudError('auth', 'Log in first');
        const a = recall(who);
        if (!a) throw new CloudError('connect', 'This account is only saved in this browser');
        if (a.ended) throw new CloudError('login', 'Log in again');
        if (a.idToken && a.exp > Date.now() + 120000) return a;
        if (!inflight.has(who)) inflight.set(who, refresh(who, a).finally(() => inflight.delete(who)));
        return inflight.get(who);
    };

    const authed = async (method, url, body, opts = {}) => {
        const a = opts.as || await session();
        const text = body === undefined ? undefined : JSON.stringify(body);
        try {
            return await http(url, {
                method,
                keepalive: !!opts.keepalive && (!text || text.length < KEEPALIVE_MAX),
                headers: { 'Authorization': 'Bearer ' + a.idToken, 'Content-Type': 'application/json' },
                body: text
            });
        } catch (e) {
            if (e.code === 'auth' && !opts.as && !opts.retried) {
                const who = accountEmail();
                const cur = recall(who);
                if (cur) remember(who, { ...cur, exp: 0 });
                return authed(method, url, body, { ...opts, retried: true });
            }
            throw e;
        }
    };

    // ---------- Documents ----------
    const clean = (path) => String(path).split('/').map(encodeURIComponent).join('/');
    // "data.csmaster_srs" stays as it is; names with other characters are quoted
    const fieldPath = (p) => String(p).split('.').map(k => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : '`' + k.replace(/[\\`]/g, '\\$&') + '`')).join('.');
    const maskQuery = (name, list) => (Array.isArray(list) ? list.map(f => `${name}=${encodeURIComponent(fieldPath(f))}`) : []);
    const query = (parts) => { const q = parts.flat().filter(Boolean); return q.length ? '?' + q.join('&') : ''; };

    /** Read several documents in one go. Each is null if it doesn't exist. */
    const getAll = async (paths, opts = {}) => {
        const names = paths.map(p => `${root()}/${p}`);
        const body = { documents: names };
        if (Array.isArray(opts.mask)) body.mask = { fieldPaths: opts.mask.map(fieldPath) };
        const r = await authed('POST', `${base()}:batchGet`, body, opts);
        const found = {};
        (Array.isArray(r) ? r : []).forEach(x => { if (x && x.found) found[x.found.name] = fromDoc(x.found); });
        return names.map(n => found[n] || null);
    };
    /** Read one document (or only some of its fields). null if it doesn't exist. */
    const get = async (path, opts = {}) => (await getAll([path], opts))[0];

    /** Create only if it doesn't exist yet. Returns false if it already exists. */
    const create = async (path, data, opts = {}) => {
        const i = String(path).lastIndexOf('/');
        const coll = path.slice(0, i), id = path.slice(i + 1);
        try {
            await authed('POST', `${base()}/${clean(coll)}?documentId=${encodeURIComponent(id)}`, { fields: encFields(data) }, opts);
            return true;
        } catch (e) {
            if (e.code === 'exists') return false;
            throw e;
        }
    };

    /**
     * Write fields. With a mask only those fields change; without one the document is replaced.
     * opts.ifUpdated: only write if nobody changed the document since that time.
     * opts.brief: don't send the whole document back.
     */
    const set = async (path, data, mask, opts = {}) => {
        const q = query([
            Array.isArray(mask) && mask.length ? maskQuery('updateMask.fieldPaths', mask) : [],
            opts.brief ? maskQuery('mask.fieldPaths', ['uid']) : [],
            opts.ifUpdated ? 'currentDocument.updateTime=' + encodeURIComponent(opts.ifUpdated) : '',
            opts.exists !== undefined ? 'currentDocument.exists=' + !!opts.exists : ''
        ]);
        return fromDoc(await authed('PATCH', `${base()}/${clean(path)}${q}`, { fields: encFields(data) }, opts));
    };

    const remove = async (path, opts = {}) => {
        try {
            await authed('DELETE', `${base()}/${clean(path)}`, undefined, opts);
        } catch (e) {
            if (e.code !== 'not-found') throw e;
        }
        return true;
    };

    const list = async (collPath, max = 1000) => {
        const out = [];
        let page = '';
        do {
            const r = await authed('GET', `${base()}/${clean(collPath)}?pageSize=300${page ? '&pageToken=' + encodeURIComponent(page) : ''}`);
            ((r && r.documents) || []).forEach(d => { const x = fromDoc(d); if (x) out.push(x); });
            page = r && r.nextPageToken;
        } while (page && out.length < max);
        return out;
    };

    // Simple equality query on one collection (optionally under a parent document)
    const where = async (collId, field, value, parent) => {
        const url = `${base()}${parent ? '/' + clean(parent) : ''}:runQuery`;
        const r = await authed('POST', url, {
            structuredQuery: {
                from: [{ collectionId: collId }],
                where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: enc(value) } },
                limit: 200
            }
        });
        return (Array.isArray(r) ? r : []).filter(x => x && x.document).map(x => fromDoc(x.document));
    };

    // Several writes that succeed or fail together.
    // ops: { set: path, data, mask?, exists? } or { del: path }
    const commit = async (ops, opts = {}) => {
        const writes = ops.map(o => {
            if (o.del) return { delete: `${root()}/${o.del}` };
            const w = { update: { name: `${root()}/${o.set}`, fields: encFields(o.data) } };
            if (Array.isArray(o.mask)) w.updateMask = { fieldPaths: o.mask.map(fieldPath) };
            if (o.exists !== undefined) w.currentDocument = { exists: !!o.exists };
            return w;
        });
        for (let i = 0; i < writes.length; i += 450) {
            await authed('POST', `${base()}:commit`, { writes: writes.slice(i, i + 450) }, opts);
        }
        return true;
    };

    /** This account's online ID ('' while it is only saved in this browser) */
    const uid = () => {
        if (!enabled()) return '';
        const a = recall(accountEmail());
        return a ? a.uid : '';
    };
    const ensureUid = async () => (await session()).uid;
    /** Ask Google again whether this login still counts (fails if the account was deleted) */
    const verify = async () => {
        const who = accountEmail(), a = recall(who);
        if (a) remember(who, { ...a, exp: 0 });
        return session();
    };
    /** The login ended (password changed elsewhere): the person has to log in again */
    const ended = () => { const a = recall(accountEmail()); return !!(a && a.ended); };

    // A friendly sentence for errors shown to people
    const explain = (e) => {
        switch (e && e.code) {
            case 'offline': return 'You seem to be offline. Check the internet connection and try again.';
            case 'denied': return "You don't have permission to do that.";
            case 'quota': return 'The online service has reached its free limit for today. Please try again tomorrow.';
            case 'off': return 'Online accounts are not switched on for this site yet.';
            case 'connect': return "Your account is only saved in this browser. Save it online first (Settings → Account).";
            case 'auth':
            case 'login': return 'Please log out and log in again.';
            case 'email-exists': return 'An account with this email already exists. Log in instead.';
            case 'credentials': return 'That email and password don\'t match an account.';
            case 'too-many': return 'Too many tries. Wait a few minutes, or reset your password.';
            case 'disabled': return 'This account has been switched off. Contact us if you think this is a mistake.';
            case 'weak-password': return 'Choose a longer password (at least 8 characters, with a number).';
            case 'bad-email': return 'Please enter a valid email address.';
            default: return 'Something went wrong online. Please try again.';
        }
    };

    return {
        AUTH_KEY,
        enabled,
        status: () => (enabled() ? lastStatus : 'off'),
        // login
        signUp, logIn, changePassword, sendReset, deleteUser,
        recall, remember, forget, uid, ensureUid, verify, ended,
        // documents
        get, getAll, create, set, remove, list, where, commit,
        explain,
        CloudError,
        _enc: enc,
        _dec: dec
    };
})();
