/**
 * ClassStore.js - Where class data is kept
 *
 * Online (Cloud.js → Firebase) once cloud-config.js has the project settings,
 * otherwise in this browser, using exactly the same document layout:
 *
 *   classrooms/{code}                         the class (teacher writes)
 *   classrooms/{code}/members/{uid}           one student and their progress
 *   classrooms/{code}/requests/{uid}          join / switch / leave requests
 *   classrooms/{code}/assignments/{id}        homework set by the teacher
 *   classrooms/{code}/assignments/{id}/results/{uid}
 *   users/{uid}                               which class a person is in
 *
 * The demo accounts always stay on this device.
 */
const ClassStore = (() => {
    'use strict';

    const DB_KEY = 'csmaster_class_db';

    const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
    const idOf = (path) => String(path).split('/').pop();
    const load = () => {
        try {
            const o = JSON.parse(localStorage.getItem(DB_KEY) || '{}');
            return o && typeof o === 'object' ? o : {};
        } catch (e) { return {}; }
    };
    const save = (db) => {
        try { localStorage.setItem(DB_KEY, JSON.stringify(db)); return true; } catch (e) { return false; }
    };
    const getField = (o, path) => String(path).split('.').reduce((v, k) => (v && typeof v === 'object' ? v[k] : undefined), o);
    const setField = (o, path, value) => {
        const keys = String(path).split('.');
        let cur = o;
        keys.slice(0, -1).forEach(k => {
            if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
            cur = cur[k];
        });
        const last = keys[keys.length - 1];
        if (value === undefined) delete cur[last]; else cur[last] = clone(value);
    };
    const out = (path, d) => (d ? { ...clone(d), _id: idOf(path) } : null);

    // ---------- documents in this browser ----------
    const local = {
        kind: 'local',
        get: async (path) => out(path, load()[path]),
        getAll: async (paths) => { const db = load(); return paths.map(p => out(p, db[p])); },
        create: async (path, data) => {
            const db = load();
            if (db[path]) return false;
            db[path] = clone(data);
            save(db);
            return true;
        },
        set: async (path, data, mask) => {
            const db = load();
            if (Array.isArray(mask) && mask.length) {
                const cur = db[path] ? db[path] : {};
                mask.forEach(f => setField(cur, f, getField(data, f)));
                db[path] = cur;
            } else {
                db[path] = clone(data);
            }
            save(db);
            return out(path, db[path]);
        },
        remove: async (path) => {
            const db = load();
            delete db[path];
            save(db);
            return true;
        },
        list: async (coll) => {
            const db = load();
            const depth = coll.split('/').length + 1;
            return Object.keys(db)
                .filter(k => k.startsWith(coll + '/') && k.split('/').length === depth)
                .map(k => out(k, db[k]));
        },
        where: async (collId, field, value, parent) => {
            const db = load();
            const prefix = parent ? `${parent}/${collId}/` : `${collId}/`;
            const depth = prefix.split('/').length;
            return Object.keys(db)
                .filter(k => k.startsWith(prefix) && k.split('/').length === depth && getField(db[k], field) === value)
                .map(k => out(k, db[k]));
        },
        commit: async (ops) => {
            const db = load();
            const missing = ops.find(o => o.set && o.exists === true && !db[o.set]);
            if (missing) {
                const e = new Error('Document not found: ' + missing.set);
                e.code = 'not-found';
                throw e;
            }
            const taken = ops.find(o => o.set && o.exists === false && db[o.set]);
            if (taken) {
                const e = new Error('Document already exists: ' + taken.set);
                e.code = 'exists';
                throw e;
            }
            ops.forEach(o => {
                if (o.del) { delete db[o.del]; return; }
                if (Array.isArray(o.mask)) {
                    const cur = db[o.set] ? db[o.set] : {};
                    o.mask.forEach(f => setField(cur, f, getField(o.data, f)));
                    db[o.set] = cur;
                } else {
                    db[o.set] = clone(o.data);
                }
            });
            save(db);
            return true;
        },
        // Everything at once (used to move old data and by tests)
        _all: () => load(),
        _write: (path, data) => { const db = load(); db[path] = clone(data); save(db); }
    };

    // Only the demo accounts themselves. (This used to follow a "demo mode" switch
    // that stayed on after the demo, so a real teacher's classes were never put online.)
    const demo = () => {
        try { return UserStorage.isDemo(UserStorage.account()); } catch (e) { return false; }
    };
    const online = () => typeof Cloud !== 'undefined' && Cloud.enabled() && !demo();
    const current = () => (online() ? Cloud : local);

    const localUid = () => {
        try {
            const u = typeof Auth !== 'undefined' && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
            return u && u.id ? 'local_' + u.id : '';
        } catch (e) { return ''; }
    };
    const uid = () => (online() ? Cloud.uid() : localUid());
    const ensureUid = async () => (online() ? Cloud.ensureUid() : localUid());

    const explain = (e) => {
        if (online() && typeof Cloud !== 'undefined') return Cloud.explain(e);
        return 'Something went wrong saving class data in this browser. Please try again.';
    };

    return { local, online, demo, current, uid, ensureUid, localUid, explain, DB_KEY };
})();
