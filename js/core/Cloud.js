/**
 * Cloud.js - Small client for the online classroom database (Firebase)
 *
 * Uses the Firebase REST APIs directly (no SDK download):
 *  - Identity Toolkit: each site account gets its own anonymous Firebase user.
 *    Its refresh token is saved with the account (csmaster_cloud_auth, per user),
 *    so the account backup file carries the same online identity to a new device.
 *  - Cloud Firestore: documents are read and written with that user's ID token,
 *    so the security rules in firestore.rules decide what each person may do.
 *
 * Only class data goes online: class names, usernames, progress numbers,
 * requests and assignment results. Emails and passwords never leave the device.
 */
const Cloud = (() => {
    'use strict';

    const AUTH_KEY = 'csmaster_cloud_auth';
    // hosts can be swapped for local test servers (CLOUD_CONFIG.hosts); normal sites leave it out
    const host = (k, d) => ((cfg().hosts && cfg().hosts[k]) || d);
    const IDT = () => host('identity', 'https://identitytoolkit.googleapis.com/v1');
    const STS = () => host('token', 'https://securetoken.googleapis.com/v1');
    const FS = () => host('firestore', 'https://firestore.googleapis.com/v1');
    const TIMEOUT_MS = 15000;

    const cfg = () => (typeof CLOUD_CONFIG !== 'undefined' && CLOUD_CONFIG) || {};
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
    const errorCode = (status, body) => {
        const s = (body && body.error && (body.error.status || body.error.message)) || '';
        if (status === 404 || s === 'NOT_FOUND') return 'not-found';
        if (status === 409 || s === 'ALREADY_EXISTS' || s === 'ABORTED') return 'exists';
        if (status === 403 || s === 'PERMISSION_DENIED') return 'denied';
        if (status === 401 || s === 'UNAUTHENTICATED') return 'auth';
        if (s === 'FAILED_PRECONDITION') return 'precondition';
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
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctl ? setTimeout(() => ctl.abort(), TIMEOUT_MS) : null;
        let res;
        try {
            res = await fetch(url, { ...opts, cache: 'no-store', signal: ctl ? ctl.signal : undefined });
        } catch (e) {
            setStatus('offline');
            throw new CloudError('offline', 'Could not reach the online classroom service');
        } finally {
            if (timer) clearTimeout(timer);
        }
        let body = null;
        try {
            const text = await res.text();
            body = text ? JSON.parse(text) : null;
        } catch (e) { body = null; }
        if (!res.ok) {
            const code = errorCode(res.status, body);
            if (code !== 'not-found' && code !== 'exists' && code !== 'denied') setStatus(code === 'quota' ? 'quota' : 'error');
            throw new CloudError(code, (body && body.error && body.error.message) || `HTTP ${res.status}`, res.status);
        }
        setStatus('ok');
        return body;
    };

    // ---------- Identity (one anonymous Firebase user per site account) ----------
    const accountEmail = () => {
        try {
            const u = typeof Auth !== 'undefined' && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
            if (u && u.email) return String(u.email).toLowerCase();
            const s = JSON.parse(localStorage.getItem('csmaster_session') || 'null');
            return s && s.email ? String(s.email).toLowerCase() : '';
        } catch (e) { return ''; }
    };
    const loadAuth = () => {
        try {
            const a = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
            return a && typeof a === 'object' && a.uid ? a : null;
        } catch (e) { return null; }
    };
    const saveAuth = (a) => {
        try { localStorage.setItem(AUTH_KEY, JSON.stringify(a)); } catch (e) { /* storage full */ }
    };

    let inflight = null;
    let inflightFor = '';
    const signIn = async () => {
        const key = encodeURIComponent(cfg().apiKey);
        let a = loadAuth();
        if (a && a.idToken && a.exp > Date.now() + 120000) return a;
        if (a && a.refreshToken) {
            try {
                const r = await http(`${STS()}/token?key=${key}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refreshToken)
                });
                a = {
                    uid: r.user_id || a.uid,
                    refreshToken: r.refresh_token || a.refreshToken,
                    idToken: r.id_token,
                    exp: Date.now() + (Number(r.expires_in) || 3600) * 1000,
                    createdAt: a.createdAt || new Date().toISOString()
                };
                saveAuth(a);
                return a;
            } catch (e) {
                // Network trouble: keep the saved identity and try again later
                if (e.code === 'offline' || e.code === 'server' || e.code === 'quota') throw e;
                // The online user was deleted or its token revoked: start a new one below
                console.warn('Cloud: saved sign-in no longer works, creating a new one', e.message);
            }
        }
        const r = await http(`${IDT()}/accounts:signUp?key=${key}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ returnSecureToken: true })
        });
        a = {
            uid: r.localId,
            refreshToken: r.refreshToken,
            idToken: r.idToken,
            exp: Date.now() + (Number(r.expiresIn) || 3600) * 1000,
            createdAt: new Date().toISOString()
        };
        saveAuth(a);
        return a;
    };

    const session = async () => {
        if (!enabled()) throw new CloudError('off', 'Online classrooms are not switched on');
        const who = accountEmail();
        if (!who) throw new CloudError('auth', 'Log in first');
        if (inflight && inflightFor === who) return inflight;
        inflightFor = who;
        inflight = signIn();
        try { return await inflight; } finally { inflight = null; }
    };

    const authed = async (method, url, body, retried, keepalive) => {
        const a = await session();
        try {
            return await http(url, {
                method,
                keepalive: !!keepalive,
                headers: { 'Authorization': 'Bearer ' + a.idToken, 'Content-Type': 'application/json' },
                body: body === undefined ? undefined : JSON.stringify(body)
            });
        } catch (e) {
            if (e.code === 'auth' && !retried) {
                a.exp = 0;
                saveAuth(a);
                return authed(method, url, body, true, keepalive);
            }
            throw e;
        }
    };

    // ---------- Documents ----------
    const clean = (path) => String(path).split('/').map(encodeURIComponent).join('/');

    const get = async (path) => {
        try {
            return fromDoc(await authed('GET', `${base()}/${clean(path)}`));
        } catch (e) {
            if (e.code === 'not-found') return null;
            throw e;
        }
    };

    // Create only if it doesn't exist yet. Returns false if it already exists.
    const create = async (path, data) => {
        const i = String(path).lastIndexOf('/');
        const coll = path.slice(0, i), id = path.slice(i + 1);
        try {
            await authed('POST', `${base()}/${clean(coll)}?documentId=${encodeURIComponent(id)}`, { fields: encFields(data) });
            return true;
        } catch (e) {
            if (e.code === 'exists') return false;
            throw e;
        }
    };

    // Write fields. With a mask only those fields change; without one the document is replaced.
    const set = async (path, data, mask, opts = {}) => {
        const q = Array.isArray(mask) && mask.length
            ? '?' + mask.map(f => 'updateMask.fieldPaths=' + encodeURIComponent(f)).join('&')
            : '';
        return fromDoc(await authed('PATCH', `${base()}/${clean(path)}${q}`, { fields: encFields(data) }, false, !!opts.keepalive));
    };

    const remove = async (path) => {
        try {
            await authed('DELETE', `${base()}/${clean(path)}`);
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
            if (Array.isArray(o.mask)) w.updateMask = { fieldPaths: o.mask };
            if (o.exists !== undefined) w.currentDocument = { exists: !!o.exists };
            return w;
        });
        for (let i = 0; i < writes.length; i += 450) {
            await authed('POST', `${base()}:commit`, { writes: writes.slice(i, i + 450) }, false, !!opts.keepalive);
        }
        return true;
    };

    const uid = () => {
        if (!enabled() || !accountEmail()) return '';
        const a = loadAuth();
        return a ? a.uid : '';
    };

    const ensureUid = async () => (await session()).uid;

    // A friendly sentence for errors shown to people
    const explain = (e) => {
        const code = e && e.code;
        if (code === 'offline') return 'You seem to be offline. Check the internet connection and try again.';
        if (code === 'denied') return "You don't have permission to do that.";
        if (code === 'quota') return 'The class service is busy today. Please try again later.';
        if (code === 'off') return 'Online classes are not switched on for this site yet.';
        if (code === 'auth') return 'Please log in again.';
        return 'Something went wrong talking to the class service. Please try again.';
    };

    return {
        AUTH_KEY,
        enabled,
        status: () => (enabled() ? lastStatus : 'off'),
        uid,
        ensureUid,
        get,
        create,
        set,
        remove,
        list,
        where,
        commit,
        explain,
        CloudError,
        _enc: enc,
        _dec: dec
    };
})();
