/**
 * Classroom.js - Classes for teachers and students
 *
 * Teachers create classes and share a 6-character code (or an invite link).
 * Students join with the code. Once in a class, switching to another class or
 * leaving needs the teacher's approval. Teachers can also ask that new
 * students are approved before they join.
 *
 * Data lives in ClassStore: online (Firebase) when the site is connected,
 * otherwise in this browser. Views read a cached copy straight away and
 * call refresh() to update it; 'classroom:changed' is emitted on EventBus
 * whenever the cached copy changes.
 *
 * Live hosted games (bottom of this file) still run on one device.
 */
const Classroom = {
    CLASSROOMS_KEY: 'csmaster_classrooms', // the old one-device format, moved into ClassStore on start
    ACTIVE_GAMES_KEY: 'csmaster_active_games',
    CACHE_KEY: 'csmaster_class_cache',

    MIN_CLASSROOM_NAME_LENGTH: 3,
    MAX_CLASSROOM_NAME_LENGTH: 50,
    CODE_LENGTH: 6,
    CODE_CHARS: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', // no 0/O or 1/I, so codes are easy to read out
    MAX_STUDENTS_PER_CLASSROOM: 100,
    GAME_EXPIRY_MS: 60 * 60 * 1000,
    STUDENT_REFRESH_MS: 2 * 60 * 1000,
    TEACHER_REFRESH_MS: 90 * 1000,
    BOARD_REFRESH_MS: 10 * 60 * 1000,
    SYNC_MS: 3 * 60 * 1000,
    DEFAULT_SETTINGS: { allowJoin: true, approveJoins: false, showLeaderboard: true },

    // ==================== HELPERS ====================

    user: () => {
        try { return typeof Auth !== 'undefined' && Auth.getCurrentUser ? Auth.getCurrentUser() : null; } catch (e) { return null; }
    },
    isTeacher: () => { try { return typeof Auth !== 'undefined' && !!Auth.isTeacher && Auth.isTeacher(); } catch (e) { return false; } },
    isStudent: () => { try { return typeof Auth !== 'undefined' && !!Auth.isStudent && Auth.isStudent(); } catch (e) { return false; } },
    online: () => typeof ClassStore !== 'undefined' && ClassStore.online(),
    /** Classes are online, but this person's account isn't yet */
    needsAccount: () => Classroom.online() && !!Classroom.user() && ['device', 'login'].includes(AccountSync.state().code),
    /** Before anything that needs an online account. false if the person said "Not now". */
    ready: async (why) => {
        if (!Classroom.needsAccount()) return true;
        return AccountSync.connect({ why: why || 'Classes need an online account, so your teacher and classmates can see the same class.' });
    },
    store: () => ClassStore.current(),
    mode: () => (Classroom.online() ? 'cloud' : 'local'),
    now: () => new Date().toISOString(),

    sanitize: (str, maxLength = 200) => {
        if (!str || typeof str !== 'string') return '';
        return str.replace(/[\u0000-\u001f]/g, ' ').trim().substring(0, maxLength);
    },

    /** "k7mp-2q", " K7 MP 2Q " or a pasted invite link all become "K7MP2Q" */
    normalizeCode: (text) => {
        let s = String(text || '').trim();
        const m = s.match(/[?&#]join=([^&#\s]+)/i);
        if (m) s = decodeURIComponent(m[1]);
        return s.toUpperCase().replace(/[\s\-_.·•]/g, '');
    },

    codeProblem: (code) => {
        if (!code) return 'Type the class code your teacher gave you.';
        if (code.length !== Classroom.CODE_LENGTH || !/^[A-Z0-9]+$/.test(code)) {
            return 'Class codes have 6 letters and numbers, like K7MP2Q.';
        }
        return '';
    },

    generateCode: (existingCodes = null) => {
        const chars = Classroom.CODE_CHARS;
        let code = '';
        for (let attempt = 0; attempt < 20; attempt++) {
            code = '';
            const buf = new Uint32Array(Classroom.CODE_LENGTH);
            try { crypto.getRandomValues(buf); } catch (e) { for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 1e9); }
            for (let i = 0; i < Classroom.CODE_LENGTH; i++) code += chars.charAt(buf[i] % chars.length);
            if (!existingCodes || !existingCodes[code]) break;
        }
        return code;
    },

    inviteLink: (code) => {
        let base = 'https://csmasterpro.lol/';
        try {
            if (location && /^https?:$/.test(location.protocol)) base = location.origin + location.pathname.replace(/[^/]*$/, '');
        } catch (e) { /* use the live address */ }
        return `${base}?join=${encodeURIComponent(code)}`;
    },

    strip: (doc) => {
        if (!doc) return doc;
        const o = { ...doc };
        delete o._id;
        delete o._updated;
        return o;
    },

    // ---------- cleaning ----------
    // Class data comes from other people's browsers and could hold anything, so
    // only text, numbers and dates of the expected kind are let in.
    num: (x, max = 1e9) => { const n = typeof x === 'number' ? x : NaN; return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.round(n))) : 0; },
    str: (x, max = 60) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : ''),
    date: (x) => { const t = typeof x === 'string' ? Date.parse(x) : NaN; return isNaN(t) ? '' : new Date(t).toISOString(); },
    key: (x) => String(x == null ? '' : x).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 128),
    cleanMember: (m) => {
        if (!m) return null;
        const C = Classroom, topics = {};
        Object.entries(m.topics && typeof m.topics === 'object' ? m.topics : {}).slice(0, 40).forEach(([t, x]) => {
            if (/^[a-z0-9-]{2,40}$/.test(t) && x && typeof x === 'object') topics[t] = { r: C.num(x.r), v: C.num(x.v), a: C.num(x.a), c: C.num(x.c) };
        });
        return {
            uid: C.key(m._id || m.uid), username: C.str(m.username, 30) || 'Student', joinedAt: C.date(m.joinedAt), lastActive: C.date(m.lastActive),
            xp: C.num(m.xp), level: Math.max(1, C.num(m.level, 999)), streak: C.num(m.streak, 9999), answered: C.num(m.answered), correct: C.num(m.correct),
            read: C.num(m.read, 9999), videos: C.num(m.videos, 9999), topics, private: m.private === true, onBoard: m.onBoard !== false
        };
    },
    cleanRequest: (r) => {
        if (!r) return null;
        const C = Classroom;
        const o = { uid: C.key(r._id || r.uid), username: C.str(r.username, 30) || 'Student', type: ['join', 'switch', 'leave'].includes(r.type) ? r.type : 'join',
            status: ['pending', 'approved', 'denied'].includes(r.status) ? r.status : 'pending', createdAt: C.date(r.createdAt), fromName: C.str(r.fromName) };
        if (r.to) Object.assign(o, { to: C.key(C.normalizeCode(r.to)).slice(0, 12), toName: C.str(r.toName), toTeacher: C.str(r.toTeacher, 30) });
        if (r.decidedAt) o.decidedAt = C.date(r.decidedAt);
        if (r.moved !== undefined) o.moved = !!r.moved;
        return o;
    },

    vm: (doc, extra = {}) => {
        if (!doc) return null;
        const students = Array.isArray(extra.students) ? extra.students : [];
        const given = doc.settings && typeof doc.settings === 'object' ? doc.settings : {};
        const settings = {};
        Object.keys(Classroom.DEFAULT_SETTINGS).forEach(k => { settings[k] = given[k] === undefined ? Classroom.DEFAULT_SETTINGS[k] : given[k] === true; });
        return {
            code: Classroom.key(doc.code || doc._id),
            name: Classroom.str(doc.name) || 'Class',
            description: Classroom.str(doc.description, 500),
            teacherName: Classroom.str(doc.teacherName, 30) || 'Teacher',
            teacherUid: Classroom.key(doc.teacherUid),
            createdAt: Classroom.date(doc.createdAt),
            settings,
            students,
            requests: Array.isArray(extra.requests) ? extra.requests : [],
            studentCount: students.length,
            where: Classroom.mode()
        };
    },

    teaches: (c) => {
        if (!c) return false;
        const t = c.teacherUid;
        return !!t && (t === ClassStore.uid() || t === ClassStore.localUid());
    },

    emit: (what) => {
        try { if (typeof EventBus !== 'undefined' && EventBus.emit) EventBus.emit('classroom:changed', what || {}); } catch (e) { /* optional */ }
    },

    fail: (error, extra = {}) => ({ success: false, error, ...extra }),
    failFrom: (e) => {
        console.warn('Classroom:', e && (e.code || ''), e && e.message);
        return Classroom.fail(ClassStore.explain(e), { code: e && e.code });
    },

    // ==================== CACHE ====================

    _mem: null,
    emptyCache: () => ({
        mode: Classroom.mode(),
        teacher: { classes: {}, deviceOnly: [], at: 0 },
        student: { classCode: '', cls: null, myRequest: null, joinRequests: [], notices: [], board: [], boardAt: 0, at: 0 },
        sync: { sig: '', at: 0 }
    }),
    cache: () => {
        const who = (Classroom.user() || {}).email || '';
        if (Classroom._mem && Classroom._mem.who === who && Classroom._mem.data.mode === Classroom.mode()) return Classroom._mem.data;
        let data = null;
        try { data = JSON.parse(localStorage.getItem(Classroom.CACHE_KEY) || 'null'); } catch (e) { data = null; }
        if (!data || data.mode !== Classroom.mode()) data = Classroom.emptyCache();
        const def = Classroom.emptyCache();
        data.teacher = { ...def.teacher, ...(data.teacher || {}) };
        data.student = { ...def.student, ...(data.student || {}) };
        data.sync = { ...def.sync, ...(data.sync || {}) };
        Classroom._mem = { who, data };
        return data;
    },
    saveCache: () => {
        const c = Classroom.cache();
        try { localStorage.setItem(Classroom.CACHE_KEY, JSON.stringify(c)); } catch (e) { /* storage full: keep it in memory */ }
    },

    // ---------- quick reads for views (no waiting) ----------
    getTeacherClassrooms: () => {
        if (!Classroom.isTeacher()) return [];
        return Object.values(Classroom.cache().teacher.classes || {})
            .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    },
    getStudentClassrooms: () => {
        if (!Classroom.isStudent()) return [];
        const c = Classroom.cache().student.cls;
        return c ? [c] : [];
    },
    myClass: () => (Classroom.isStudent() ? Classroom.cache().student.cls : null),
    studentState: () => Classroom.cache().student,
    deviceOnlyClasses: () => Classroom.cache().teacher.deviceOnly || [],
    get: (code) => {
        if (!code) return null;
        const k = Classroom.normalizeCode(code);
        const c = Classroom.cache();
        return (c.teacher.classes && c.teacher.classes[k]) || (c.student.cls && c.student.cls.code === k ? c.student.cls : null);
    },
    pendingRequests: () => {
        const out = [];
        Classroom.getTeacherClassrooms().forEach(c => (c.requests || []).forEach(r => {
            if (r.status === 'pending') out.push({ ...r, code: c.code, className: c.name });
        }));
        return out.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    },
    takeNotices: () => {
        const c = Classroom.cache();
        const n = c.student.notices || [];
        if (n.length) { c.student.notices = []; Classroom.saveCache(); }
        return n;
    },

    // ==================== START-UP ====================

    _timer: null,
    init: () => {
        Classroom.captureInvite();
        try { Classroom.migrateLegacy(); } catch (e) { console.warn('Classroom: could not move old classes', e); }
        if (!localStorage.getItem(Classroom.ACTIVE_GAMES_KEY)) localStorage.setItem(Classroom.ACTIVE_GAMES_KEY, '{}');

        if (Classroom._timer) clearInterval(Classroom._timer);
        Classroom._timer = setInterval(() => {
            if (document.hidden) return;
            Classroom.syncProgress().catch(() => {});
        }, 60 * 1000);
        if (!Classroom._visBound) {
            Classroom._visBound = true;
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) Classroom.syncProgress({ soon: true, keepalive: true }).catch(() => {});
                else Classroom.refresh().catch(() => {});
            });
        }
        setTimeout(() => {
            Classroom.refresh().then(() => Classroom.syncProgress()).catch(() => {});
        }, 1200);
    },

    cleanup: () => {
        Classroom._mem = null;
    },

    INVITE_KEY: 'csmaster_join_code',
    /** ?join=CODE in the address: remember it until a student is logged in */
    captureInvite: () => {
        try {
            const q = new URLSearchParams(location.search);
            const raw = q.get('join');
            if (!raw) return;
            const code = Classroom.normalizeCode(raw);
            if (!Classroom.codeProblem(code)) sessionStorage.setItem(Classroom.INVITE_KEY, code);
            q.delete('join');
            const rest = q.toString();
            history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
            setTimeout(() => {
                if (typeof Auth !== 'undefined' && Auth.isLoggedIn && !Auth.isLoggedIn() && typeof Toast !== 'undefined') {
                    Toast.show(`Log in or sign up as a student to join class ${code}.`, 'info', 8000);
                }
            }, 1500);
        } catch (e) { /* ignore */ }
    },
    takeInvite: () => {
        try {
            const code = sessionStorage.getItem(Classroom.INVITE_KEY);
            if (!code) return '';
            if (typeof Auth !== 'undefined' && Auth.isLoggedIn && Auth.isLoggedIn()) sessionStorage.removeItem(Classroom.INVITE_KEY);
            return code;
        } catch (e) { return ''; }
    },

    /** Reload what the person needs (throttled unless force) */
    refresh: async (opts = {}) => {
        if (Classroom.needsAccount()) return { success: true }; // nothing to load yet
        if (Classroom.isTeacher()) return Classroom.refreshTeacher(opts);
        if (Classroom.isStudent()) return Classroom.refreshStudent(opts);
        return { success: true };
    },

    // ==================== TEACHERS ====================

    refreshTeacher: async (opts = {}) => {
        if (!Classroom.isTeacher()) return Classroom.fail('Teacher accounts only');
        const c = Classroom.cache();
        if (!opts.force && Date.now() - (c.teacher.at || 0) < Classroom.TEACHER_REFRESH_MS) return { success: true, cached: true };
        const me = ClassStore.uid();
        const deviceOnly = Classroom.online()
            ? (await ClassStore.local.where('classrooms', 'teacherUid', ClassStore.localUid())).map(d => Classroom.vm(d))
            : [];
        if (!me) {
            // Never used classes online yet: nothing to load
            c.teacher = { classes: {}, deviceOnly, at: Date.now() };
            Classroom.saveCache();
            Classroom.emit({ role: 'teacher' });
            return { success: true };
        }
        try {
            const s = Classroom.store();
            const docs = await s.where('classrooms', 'teacherUid', me);
            const classes = {};
            await Promise.all(docs.map(async (d) => {
                const code = d.code || d._id;
                const [members, requests] = await Promise.all([
                    s.list(`classrooms/${code}/members`),
                    s.list(`classrooms/${code}/requests`)
                ]);
                const students = members.map(Classroom.cleanMember)
                    .sort((a, b) => a.username.localeCompare(b.username, undefined, { sensitivity: 'base' }));
                classes[code] = Classroom.vm(d, { students, requests: requests.map(Classroom.cleanRequest) });
            }));
            const before = JSON.stringify(c.teacher.classes);
            c.teacher = { classes, deviceOnly, at: Date.now() };
            Classroom.saveCache();
            if (before !== JSON.stringify(classes) || opts.force) Classroom.emit({ role: 'teacher' });
            return { success: true };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /** Teacher: reload only the requests of each class (a few reads) */
    refreshRequests: async () => {
        if (!Classroom.isTeacher() || !ClassStore.uid()) return { success: true };
        const c = Classroom.cache();
        const s = Classroom.store();
        let changed = false;
        try {
            await Promise.all(Object.values(c.teacher.classes || {}).map(async (cls) => {
                const reqs = (await s.list(`classrooms/${cls.code}/requests`)).map(Classroom.cleanRequest);
                if (JSON.stringify(reqs) !== JSON.stringify(cls.requests || [])) { cls.requests = reqs; changed = true; }
            }));
        } catch (e) {
            return Classroom.failFrom(e);
        }
        if (changed) { Classroom.saveCache(); Classroom.emit({ role: 'teacher' }); }
        return { success: true, changed };
    },

    create: async (name, description = '', settings = {}) => {
        if (!Classroom.isTeacher()) return Classroom.fail('Only teachers can create classes');
        const user = Classroom.user();
        if (!user) return Classroom.fail('Please log in first');
        const cleanName = Classroom.sanitize(name, Classroom.MAX_CLASSROOM_NAME_LENGTH);
        if (cleanName.length < Classroom.MIN_CLASSROOM_NAME_LENGTH) {
            return Classroom.fail(`Class names need at least ${Classroom.MIN_CLASSROOM_NAME_LENGTH} characters`);
        }
        try {
            const me = await ClassStore.ensureUid();
            const s = Classroom.store();
            const doc = {
                name: cleanName,
                description: Classroom.sanitize(description, 500),
                teacherUid: me,
                teacherName: Classroom.sanitize(user.username || 'Teacher', 30) || 'Teacher',
                createdAt: Classroom.now(),
                settings: {
                    allowJoin: settings.allowJoin !== false,
                    approveJoins: !!settings.approveJoins,
                    showLeaderboard: settings.showLeaderboard !== false
                }
            };
            for (let attempt = 0; attempt < 6; attempt++) {
                const code = Classroom.generateCode();
                const ok = await s.create(`classrooms/${code}`, { ...doc, code });
                if (ok) {
                    const vm = Classroom.vm({ ...doc, code });
                    const c = Classroom.cache();
                    c.teacher.classes = { ...(c.teacher.classes || {}), [code]: vm };
                    Classroom.saveCache();
                    Classroom.emit({ role: 'teacher', created: code });
                    return { success: true, classroom: vm };
                }
            }
            return Classroom.fail('Could not make a unique class code. Please try again.');
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /** Teacher: approve a join, switch or leave request */
    approve: async (code, studentUid) => {
        const cls = Classroom.get(code);
        if (!Classroom.isTeacher() || !Classroom.teaches(cls)) return Classroom.fail('Only the class teacher can do that');
        try {
            const s = Classroom.store();
            const req = Classroom.cleanRequest(await s.get(`classrooms/${cls.code}/requests/${studentUid}`));
            if (!req || req.status !== 'pending') {
                await Classroom.refreshTeacher({ force: true });
                return Classroom.fail('That request was already answered or cancelled.');
            }
            const at = Classroom.now();
            const memberPath = `classrooms/${cls.code}/members/${studentUid}`;
            const newMember = { uid: studentUid, username: req.username || 'Student', joinedAt: at };
            const ops = [];
            let moved = false;
            if (req.type === 'join') {
                if (!(await s.get(memberPath))) ops.push({ set: memberPath, data: newMember });
            } else {
                ops.push({ del: memberPath });
                const target = req.type === 'switch' ? Classroom.get(req.to) : null;
                if (target && Classroom.teaches(target) && target.code !== cls.code) {
                    // Both classes are this teacher's: move the student in one go
                    const tPath = `classrooms/${target.code}/members/${studentUid}`;
                    if (!(await s.get(tPath))) ops.push({ set: tPath, data: newMember });
                    moved = true;
                }
            }
            ops.push({ set: `classrooms/${cls.code}/requests/${studentUid}`, data: { ...Classroom.strip(req), status: 'approved', decidedAt: at, moved } });
            await s.commit(ops);
            await Classroom.refreshTeacher({ force: true });
            return { success: true, request: req };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    deny: async (code, studentUid) => {
        const cls = Classroom.get(code);
        if (!Classroom.isTeacher() || !Classroom.teaches(cls)) return Classroom.fail('Only the class teacher can do that');
        try {
            const s = Classroom.store();
            const req = Classroom.cleanRequest(await s.get(`classrooms/${cls.code}/requests/${studentUid}`));
            if (!req || req.status !== 'pending') {
                await Classroom.refreshTeacher({ force: true });
                return Classroom.fail('That request was already answered or cancelled.');
            }
            await s.set(`classrooms/${cls.code}/requests/${studentUid}`, { ...Classroom.strip(req), status: 'denied', decidedAt: Classroom.now() });
            await Classroom.refreshTeacher({ force: true });
            return { success: true, request: req };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    removeStudent: async (code, studentUid) => {
        const cls = Classroom.get(code);
        if (!Classroom.isTeacher() || !Classroom.teaches(cls)) return Classroom.fail('Only the class teacher can remove students');
        try {
            await Classroom.store().commit([
                { del: `classrooms/${cls.code}/members/${studentUid}` },
                { del: `classrooms/${cls.code}/requests/${studentUid}` }
            ]);
            await Classroom.refreshTeacher({ force: true });
            return { success: true };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    updateSettings: async (code, settings) => {
        return Classroom.updateClass(code, { settings });
    },

    /** Teacher: change name, description and/or settings */
    updateClass: async (code, changes = {}) => {
        const cls = Classroom.get(code);
        if (!Classroom.isTeacher() || !Classroom.teaches(cls)) return Classroom.fail('Only the class teacher can change this class');
        try {
            const s = Classroom.store();
            const doc = await s.get(`classrooms/${cls.code}`);
            if (!doc) return Classroom.fail('This class no longer exists.');
            const next = Classroom.strip(doc);
            const mask = [];
            if (changes.name !== undefined) {
                const n = Classroom.sanitize(changes.name, Classroom.MAX_CLASSROOM_NAME_LENGTH);
                if (n.length < Classroom.MIN_CLASSROOM_NAME_LENGTH) return Classroom.fail(`Class names need at least ${Classroom.MIN_CLASSROOM_NAME_LENGTH} characters`);
                next.name = n; mask.push('name');
            }
            if (changes.description !== undefined) { next.description = Classroom.sanitize(changes.description, 500); mask.push('description'); }
            if (changes.settings && typeof changes.settings === 'object') {
                const allowed = {};
                ['allowJoin', 'approveJoins', 'showLeaderboard'].forEach(k => { if (k in changes.settings) allowed[k] = !!changes.settings[k]; });
                next.settings = { ...Classroom.DEFAULT_SETTINGS, ...(next.settings || {}), ...allowed };
                mask.push('settings');
            }
            if (!mask.length) return { success: true };
            next.updatedAt = Classroom.now(); mask.push('updatedAt');
            await s.set(`classrooms/${cls.code}`, next, mask);
            const c = Classroom.cache();
            if (c.teacher.classes[cls.code]) {
                c.teacher.classes[cls.code] = { ...c.teacher.classes[cls.code], name: next.name, description: next.description, settings: { ...Classroom.DEFAULT_SETTINGS, ...next.settings } };
                Classroom.saveCache();
            }
            Classroom.emit({ role: 'teacher' });
            return { success: true };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /** Remove a class and everything in it */
    eraseClass: async (s, code) => {
        const base = `classrooms/${code}`;
        const [members, requests, assignments, games] = await Promise.all([
            s.list(`${base}/members`), s.list(`${base}/requests`), s.list(`${base}/assignments`), s.list(`${base}/games`)
        ]);
        const ops = [];
        for (const a of assignments) {
            const results = await s.list(`${base}/assignments/${a._id}/results`);
            results.forEach(r => ops.push({ del: `${base}/assignments/${a._id}/results/${r._id}` }));
            ops.push({ del: `${base}/assignments/${a._id}` });
        }
        members.forEach(m => ops.push({ del: `${base}/members/${m._id}` }));
        requests.forEach(r => ops.push({ del: `${base}/requests/${r._id}` }));
        games.forEach(g => ops.push({ del: `${base}/games/${g._id}` }));
        if (ops.length) await s.commit(ops);
        await s.remove(base);
    },

    delete: async (code, opts = {}) => {
        const s = opts.store || Classroom.store();
        const cls = opts.store ? { code } : Classroom.get(code);
        if (!Classroom.isTeacher() || (!opts.store && !Classroom.teaches(cls))) return Classroom.fail('You can only delete your own classes');
        try {
            await Classroom.eraseClass(s, cls.code);
            const c = Classroom.cache();
            if (opts.store) c.teacher.deviceOnly = (c.teacher.deviceOnly || []).filter(x => x.code !== cls.code);
            else delete c.teacher.classes[cls.code];
            Classroom.saveCache();
            Classroom.emit({ role: 'teacher', deleted: cls.code });
            return { success: true };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /** Online only: re-create classes that were saved on this device before */
    moveDeviceClassesOnline: async () => {
        if (!Classroom.online() || !Classroom.isTeacher()) return Classroom.fail('Online classes are not switched on');
        const old = await ClassStore.local.where('classrooms', 'teacherUid', ClassStore.localUid());
        const made = [];
        for (const d of old) {
            const r = await Classroom.create(d.name, d.description, d.settings || {});
            if (!r.success) return { ...r, made };
            made.push({ from: d.code || d._id, to: r.classroom.code, name: r.classroom.name });
            await Classroom.delete(d.code || d._id, { store: ClassStore.local });
        }
        await Classroom.refreshTeacher({ force: true });
        return { success: true, made };
    },

    // ==================== STUDENTS ====================

    username: () => Classroom.sanitize((Classroom.user() || {}).username || 'Student', 30) || 'Student',

    notice: (kind, text) => {
        const c = Classroom.cache();
        c.student.notices = [...(c.student.notices || []), { kind, text, at: Date.now() }].slice(-6);
    },

    saveUserDoc: async (s, me, state) => {
        const doc = { uid: me, classCode: state.classCode || '', requests: Array.from(new Set(state.requests || [])).slice(0, 10), updatedAt: Classroom.now() };
        await s.set(`users/${me}`, doc);
    },

    refreshStudent: async (opts = {}) => {
        if (!Classroom.isStudent()) return Classroom.fail('Student accounts only');
        const c = Classroom.cache();
        if (!opts.force && Date.now() - (c.student.at || 0) < Classroom.STUDENT_REFRESH_MS) return { success: true, cached: true };
        const me = ClassStore.uid();
        if (!me) return { success: true }; // never used classes: nothing to load
        const s = Classroom.store();
        try {
            const u = (await s.get(`users/${me}`)) || { classCode: '', requests: [] };
            let classCode = u.classCode || '';
            const requests = new Set(Array.isArray(u.requests) ? u.requests : []);
            const oldName = (c.student.cls && c.student.cls.name) || 'your class';
            let cls = null;
            let myRequest = null;
            let switchTo = '';

            if (classCode) {
                const base = `classrooms/${classCode}`;
                const [found, mem, asked] = await s.getAll([base, `${base}/members/${me}`, `${base}/requests/${me}`]);
                const doc = Classroom.vm(found), req = Classroom.cleanRequest(asked);
                const name = (doc && doc.name) || oldName;
                if (!doc) {
                    Classroom.notice('closed', `Your class "${name}" was closed by the teacher.`);
                    classCode = '';
                } else if (!mem) {
                    if (req && req.type === 'switch' && req.status === 'approved') {
                        Classroom.notice('approved', `${doc.teacherName} said yes: you're moving to "${req.toName || 'your new class'}".`);
                        switchTo = req.to || '';
                    } else if (req && req.type === 'leave' && req.status === 'approved') {
                        Classroom.notice('approved', `${doc.teacherName} said yes: you have left "${name}".`);
                    } else {
                        Classroom.notice('removed', `You are no longer in "${name}".`);
                    }
                    if (req) await s.remove(`${base}/requests/${me}`);
                    classCode = '';
                } else {
                    cls = doc;
                    if (req && req.status === 'pending') myRequest = { ...Classroom.strip(req), code: classCode };
                    else if (req) {
                        if (req.status === 'denied') {
                            Classroom.notice('denied', req.type === 'switch'
                                ? `${doc.teacherName} said no to moving you to "${req.toName || 'another class'}".`
                                : `${doc.teacherName} said no to you leaving "${doc.name}".`);
                        }
                        await s.remove(`${base}/requests/${me}`);
                    }
                }
            }

            if (switchTo) {
                const r = await Classroom.enterClass(switchTo, { s, me, quiet: true });
                if (r.status === 'joined') { classCode = switchTo; cls = r.classroom; }
                else if (r.status === 'requested') requests.add(switchTo);
                else if (r.error) Classroom.notice('error', r.error);
            }

            const joinRequests = [];
            for (const code of Array.from(requests)) {
                if (code === classCode) { requests.delete(code); continue; }
                const base = `classrooms/${code}`;
                const [found, mem, asked] = await s.getAll([base, `${base}/members/${me}`, `${base}/requests/${me}`]);
                const doc = Classroom.vm(found), req = Classroom.cleanRequest(asked);
                if (doc && mem) {
                    if (!classCode) {
                        classCode = code;
                        cls = doc;
                        Classroom.notice('joined', `${doc.teacherName} accepted you into "${doc.name}". Welcome!`);
                    }
                    if (req) await s.remove(`${base}/requests/${me}`);
                    requests.delete(code);
                } else if (!doc || !req) {
                    requests.delete(code);
                } else if (req.status === 'pending') {
                    joinRequests.push({ ...Classroom.strip(req), code, className: doc.name, teacherName: doc.teacherName });
                } else {
                    if (req.status === 'denied') Classroom.notice('denied', `${doc.teacherName} didn't accept your request to join "${doc.name}".`);
                    await s.remove(`${base}/requests/${me}`);
                    requests.delete(code);
                }
            }

            const changed = classCode !== (u.classCode || '') || requests.size !== (u.requests || []).length;
            if (changed) await Classroom.saveUserDoc(s, me, { classCode, requests: Array.from(requests) });

            const before = JSON.stringify([c.student.classCode, c.student.cls, c.student.myRequest, c.student.joinRequests]);
            if (classCode !== c.student.classCode) { c.student.board = []; c.student.boardAt = 0; }
            Object.assign(c.student, { classCode, cls, myRequest, joinRequests, at: Date.now() });
            Classroom.saveCache();
            const after = JSON.stringify([classCode, cls, myRequest, joinRequests]);
            if (before !== after || (c.student.notices || []).length) Classroom.emit({ role: 'student' });
            return { success: true };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /** Look up a class by code without joining it */
    find: async (codeText) => {
        const code = Classroom.normalizeCode(codeText);
        const problem = Classroom.codeProblem(code);
        if (problem) return Classroom.fail(problem);
        try {
            if (Classroom.online()) await ClassStore.ensureUid();
            const doc = await Classroom.store().get(`classrooms/${code}`);
            if (doc) return { success: true, classroom: Classroom.vm(doc) };
            if (Classroom.online() && (await ClassStore.local.get(`classrooms/${code}`))) {
                return Classroom.fail("That class was made before online classes were switched on, so it only exists on your teacher's computer. Ask your teacher for the class's new code.");
            }
            const hint = /[O0I1]/.test(code) ? ' Tip: class codes never use the letters O or I, or the numbers 0 or 1.' : '';
            return Classroom.fail(`No class has the code ${code}. Check it with your teacher.${hint}`, { code: 'not-found' });
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /**
     * Join with a code. Result status:
     *  'joined'     in the class now
     *  'requested'  the teacher must accept first
     *  'switch'     already in another class: call requestSwitch(code) to ask your teacher
     */
    join: async (codeText) => {
        if (!Classroom.isStudent()) {
            return Classroom.fail(Classroom.isTeacher()
                ? "Teacher accounts can't join classes. Log in with a student account to join."
                : 'Log in or sign up as a student to join a class.');
        }
        const found = await Classroom.find(codeText);
        if (!found.success) return found;
        const target = found.classroom;
        await Classroom.refreshStudent({ force: true });
        const st = Classroom.cache().student;
        if (st.classCode === target.code) return Classroom.fail(`You're already in "${target.name}".`);
        if (!target.settings.allowJoin) return Classroom.fail(`"${target.name}" isn't taking new students right now. Ask your teacher.`);
        if (st.classCode) return { success: false, status: 'switch', from: st.cls, classroom: target };
        if ((st.joinRequests || []).some(r => r.code === target.code)) return { success: true, status: 'requested', classroom: target };
        return Classroom.enterClass(target.code);
    },

    /** Join directly, or send a join request when the teacher approves new students */
    enterClass: async (code, ctx = {}) => {
        try {
            const s = ctx.s || Classroom.store();
            const me = ctx.me || (await ClassStore.ensureUid());
            const base = `classrooms/${code}`;
            const doc = await s.get(base);
            if (!doc) return Classroom.fail('That class no longer exists.');
            const cls = Classroom.vm(doc);
            const u = (await s.get(`users/${me}`)) || {};
            const requests = new Set(Array.isArray(u.requests) ? u.requests : []);
            if (await s.get(`${base}/members/${me}`)) {
                requests.delete(code);
                await Classroom.saveUserDoc(s, me, { classCode: code, requests: Array.from(requests) });
                Classroom.setStudentClass(cls);
                return { success: true, status: 'joined', classroom: cls };
            }
            if (!cls.settings.allowJoin) return Classroom.fail(`"${cls.name}" isn't taking new students right now.`);
            if (cls.settings.approveJoins) {
                await s.remove(`${base}/requests/${me}`);
                await s.create(`${base}/requests/${me}`, {
                    uid: me, username: Classroom.username(), type: 'join', status: 'pending', createdAt: Classroom.now()
                });
                requests.add(code);
                await Classroom.saveUserDoc(s, me, { classCode: u.classCode || '', requests: Array.from(requests) });
                const c = Classroom.cache();
                c.student.joinRequests = [...(c.student.joinRequests || []).filter(r => r.code !== code),
                    { uid: me, type: 'join', status: 'pending', code, className: cls.name, teacherName: cls.teacherName, createdAt: Classroom.now() }];
                Classroom.saveCache();
                Classroom.emit({ role: 'student' });
                return { success: true, status: 'requested', classroom: cls };
            }
            await s.create(`${base}/members/${me}`, { uid: me, joinedAt: Classroom.now(), ...Classroom.progressSnapshot() });
            requests.delete(code);
            await Classroom.saveUserDoc(s, me, { classCode: code, requests: Array.from(requests) });
            Classroom.setStudentClass(cls);
            if (!ctx.quiet) Classroom.syncProgress({ force: true }).catch(() => {});
            return { success: true, status: 'joined', classroom: cls };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    setStudentClass: (cls) => {
        const c = Classroom.cache();
        c.student.classCode = cls ? cls.code : '';
        c.student.cls = cls;
        c.student.myRequest = null;
        c.student.joinRequests = (c.student.joinRequests || []).filter(r => !cls || r.code !== cls.code);
        c.student.board = [];
        c.student.boardAt = 0;
        c.sync = { sig: '', at: Date.now() };
        Classroom.saveCache();
        Classroom.emit({ role: 'student' });
    },

    /** Ask the current teacher to move you to another class */
    requestSwitch: async (toCodeText) => {
        if (!Classroom.isStudent()) return Classroom.fail('Student accounts only');
        const found = await Classroom.find(toCodeText);
        if (!found.success) return found;
        const target = found.classroom;
        const st = Classroom.cache().student;
        if (!st.classCode) return Classroom.join(target.code);
        if (st.classCode === target.code) return Classroom.fail(`You're already in "${target.name}".`);
        if (!target.settings.allowJoin) return Classroom.fail(`"${target.name}" isn't taking new students right now.`);
        return Classroom.sendRequest('switch', { to: target.code, toName: target.name, toTeacher: target.teacherName });
    },

    /** Ask the teacher to let you leave your class */
    requestLeave: async () => {
        if (!Classroom.isStudent()) return Classroom.fail('Student accounts only');
        if (!Classroom.cache().student.classCode) return Classroom.fail("You aren't in a class.");
        return Classroom.sendRequest('leave', {});
    },
    leave: async () => Classroom.requestLeave(),

    sendRequest: async (type, extra) => {
        try {
            const s = Classroom.store();
            const me = await ClassStore.ensureUid();
            const st = Classroom.cache().student;
            const path = `classrooms/${st.classCode}/requests/${me}`;
            await s.remove(path);
            const req = {
                uid: me, username: Classroom.username(), type, status: 'pending',
                fromName: (st.cls && st.cls.name) || '', createdAt: Classroom.now(), ...extra
            };
            await s.create(path, req);
            st.myRequest = { ...req, code: st.classCode };
            Classroom.saveCache();
            Classroom.emit({ role: 'student' });
            return { success: true, status: 'requested', request: st.myRequest };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /** Take back a request that is still waiting */
    cancelRequest: async (code) => {
        try {
            const s = Classroom.store();
            const me = await ClassStore.ensureUid();
            const c = Classroom.cache();
            const k = Classroom.normalizeCode(code || c.student.classCode);
            await s.remove(`classrooms/${k}/requests/${me}`);
            if (k === c.student.classCode) {
                c.student.myRequest = null;
            } else {
                c.student.joinRequests = (c.student.joinRequests || []).filter(r => r.code !== k);
                const u = (await s.get(`users/${me}`)) || {};
                await Classroom.saveUserDoc(s, me, { classCode: u.classCode || c.student.classCode, requests: (u.requests || []).filter(x => x !== k) });
            }
            Classroom.saveCache();
            Classroom.emit({ role: 'student' });
            return { success: true };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    /** Class leaderboard for students (only when the teacher allows it) */
    leaderboard: async (opts = {}) => {
        const c = Classroom.cache();
        const cls = c.student.cls;
        if (!cls || !cls.settings.showLeaderboard) return { success: true, students: [] };
        if (!opts.force && Date.now() - (c.student.boardAt || 0) < Classroom.BOARD_REFRESH_MS) return { success: true, students: c.student.board || [] };
        try {
            const list = await Classroom.store().list(`classrooms/${cls.code}/members`);
            c.student.board = list.map(Classroom.cleanMember).filter(m => m.onBoard || m.uid === ClassStore.uid())
                .map(m => ({ uid: m.uid, username: m.username, xp: m.xp, level: m.level, streak: m.streak }))
                .sort((a, b) => b.xp - a.xp);
            c.student.boardAt = Date.now();
            Classroom.saveCache();
            return { success: true, students: c.student.board };
        } catch (e) {
            return Classroom.failFrom(e);
        }
    },

    // ==================== PROGRESS SHARED WITH THE TEACHER ====================

    _qTopic: null,
    progressSnapshot: () => {
        const json = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
        const topics = {};
        const add = (t, k, n = 1) => {
            if (!t || !/^[a-z0-9-]{2,40}$/.test(t)) return;
            topics[t] = topics[t] || { r: 0, v: 0, a: 0, c: 0 };
            topics[t][k] += n;
        };
        let read = 0, videos = 0;
        Object.keys(json('csmaster_study_read')).forEach(k => { add(k.split('|')[0], 'r'); read++; });
        const w = json('csmaster_video_watched');
        Object.keys(w).forEach(k => { if (w[k] && w[k].done) { add(k.split('|')[0], 'v'); videos++; } });
        try {
            if (typeof SRSSystem !== 'undefined' && typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS)) {
                if (!Classroom._qTopic) {
                    Classroom._qTopic = {};
                    QUESTIONS.forEach(q => { if (q && q.id !== undefined) Classroom._qTopic[q.id] = q.topic; });
                }
                const data = SRSSystem.getData() || {};
                Object.keys(data).forEach(id => {
                    const card = data[id];
                    const t = Classroom._qTopic[id];
                    if (!card || !t) return;
                    add(t, 'a', card.totalReviews || 0);
                    add(t, 'c', card.correctCount || 0);
                });
            }
        } catch (e) { /* optional */ }
        let st = {};
        try { st = (typeof AppState !== 'undefined' && AppState.getState('user')) || {}; } catch (e) { st = {}; }
        let streak = 0;
        try { streak = (typeof StreakSystem !== 'undefined' && StreakSystem.getData().currentStreak) || 0; } catch (e) { streak = 0; }
        const n = (x) => (typeof x === 'number' && isFinite(x) ? Math.max(0, Math.round(x)) : 0);
        const choices = st.settings || {};
        if (choices.shareProgress === false) {
            // Settings → Privacy → "Share Progress" is off: the teacher only sees the name
            return { username: Classroom.username(), xp: 0, level: 1, streak: 0, answered: 0, correct: 0, read: 0, videos: 0, topics: {}, private: true, onBoard: false, lastActive: Classroom.now() };
        }
        return {
            private: false, onBoard: choices.showOnLeaderboard !== false,
            username: Classroom.username(),
            xp: n(st.xp), level: Math.max(1, n(st.level)), streak: n(streak),
            answered: n(st.totalAnswered), correct: n(st.totalCorrect),
            read, videos, topics,
            lastActive: Classroom.now()
        };
    },

    /** Send the student's progress to their class (only when it changed) */
    syncProgress: async (opts = {}) => {
        if (!Classroom.isStudent()) return { success: true };
        const c = Classroom.cache();
        const code = c.student.classCode;
        const me = ClassStore.uid();
        if (!code || !me) return { success: true };
        const snap = Classroom.progressSnapshot();
        const sig = JSON.stringify({ ...snap, lastActive: 0 });
        if (!opts.force && sig === c.sync.sig) return { success: true, same: true };
        if (!opts.force && !opts.soon && Date.now() - (c.sync.at || 0) < Classroom.SYNC_MS) return { success: true, later: true };
        try {
            const data = { uid: me, ...snap };
            await Classroom.store().commit([{ set: `classrooms/${code}/members/${me}`, data, mask: Object.keys(data), exists: true }], { keepalive: !!opts.keepalive });
            c.sync = { sig, at: Date.now() };
            Classroom.saveCache();
            return { success: true };
        } catch (e) {
            if (e && (e.code === 'not-found' || e.code === 'precondition' || e.code === 'denied')) {
                Classroom.refreshStudent({ force: true }).catch(() => {});
            }
            return Classroom.failFrom(e);
        }
    },

    // ==================== OLD ONE-DEVICE CLASSES ====================

    /** Move classes saved by older versions (and the demo) into ClassStore */
    migrateLegacy: () => {
        let old;
        try { old = JSON.parse(localStorage.getItem(Classroom.CLASSROOMS_KEY) || '{}'); } catch (e) { old = {}; }
        if (!old || typeof old !== 'object' || !Object.keys(old).length) return 0;
        const L = ClassStore.local;
        const db = L._all();
        let moved = 0;
        const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
        const ago = (txt) => {
            const m = String(txt || '').match(/(\d+)\s*(m|h|d)/);
            if (!m) return null;
            const mult = { m: 60e3, h: 3600e3, d: 86400e3 }[m[2]];
            return new Date(Date.now() - Number(m[1]) * mult).toISOString();
        };
        const TOPIC_IDS = (typeof TOPICS !== 'undefined' && Array.isArray(TOPICS)) ? TOPICS.map(t => t.id) : [];
        Object.keys(old).forEach(key => {
            const c = old[key];
            if (!c || typeof c !== 'object') return;
            const code = Classroom.normalizeCode(c.code || key);
            if (!code) return;
            const base = `classrooms/${code}`;
            // Replace whatever an earlier import left for this code
            Object.keys(db).forEach(p => { if (p === base || p.startsWith(base + '/')) delete db[p]; });
            const isDemo = key === 'demo-classroom-001' || code === 'DEMO01';
            db[base] = {
                code, name: c.name || 'Class', description: c.description || '',
                teacherUid: 'local_' + c.teacherId, teacherName: c.teacherName || 'Teacher',
                createdAt: c.createdAt || Classroom.now(),
                settings: {
                    allowJoin: !c.settings || c.settings.allowJoin !== false,
                    approveJoins: !!(c.settings && (c.settings.approveJoins || c.settings.requireApproval)),
                    showLeaderboard: !c.settings || c.settings.showLeaderboard !== false
                },
                legacy: true
            };
            (Array.isArray(c.students) ? c.students : []).forEach((s, i) => {
                if (!s || !s.id) return;
                const uid = 'local_' + s.id;
                const stats = s.stats || {};
                const m = {
                    uid, username: s.username || s.name || 'Student',
                    joinedAt: s.joinedAt || c.createdAt || Classroom.now(),
                    xp: s.xp || 0, level: s.level || 1, streak: s.streak || 0,
                    answered: stats.totalAnswers || 0, correct: stats.correctAnswers || 0,
                    read: 0, videos: 0, topics: {},
                    lastActive: ago(s.lastActive) || s.joinedAt || c.createdAt || Classroom.now()
                };
                if (isDemo && TOPIC_IDS.length) {
                    // Believable sample progress for the teacher demo
                    let answered = 0, correct = 0;
                    TOPIC_IDS.forEach((t, j) => {
                        const h = hash(s.id + t);
                        const a = 8 + (h % 40) + Math.round((s.xp || 0) / 900);
                        const skill = 0.45 + ((h >>> 8) % 45) / 100 - (t === 'boolean-logic' || t === 'data' ? 0.12 : 0);
                        const cc = Math.max(0, Math.min(a, Math.round(a * skill)));
                        const secs = (typeof NOTES !== 'undefined' && NOTES[t]) ? Object.keys(NOTES[t]).length : 5;
                        m.topics[t] = { r: Math.min(secs, (h >>> 4) % (secs + 2)), v: Math.min(secs, (h >>> 12) % (secs + 1)), a, c: cc };
                        m.read += m.topics[t].r; m.videos += m.topics[t].v;
                        answered += a; correct += cc;
                    });
                    m.answered = answered; m.correct = correct;
                    if (i % 9 === 5) m.lastActive = new Date(Date.now() - (8 + i) * 86400e3).toISOString();
                    m.demo = true;
                }
                db[`${base}/members/${uid}`] = m;
                if (!isDemo) db[`users/${uid}`] = { uid, classCode: code, requests: [], updatedAt: Classroom.now() };
            });
            if (isDemo) {
                // Two sample requests so the approval flow can be tried
                db[`${base}/requests/local_demo_req1`] = { uid: 'local_demo_req1', username: 'Yara Hassan', type: 'join', status: 'pending', createdAt: new Date(Date.now() - 3600e3).toISOString() };
                const sw = (c.students || [])[3];
                db['classrooms/DEMO02'] = { ...db[base], code: 'DEMO02', name: 'Computer Science 10B', description: 'Second demo class', createdAt: new Date(Date.now() - 20 * 86400e3).toISOString() };
                if (sw) db[`${base}/requests/local_${sw.id}`] = { uid: 'local_' + sw.id, username: sw.name || sw.username || 'Student', type: 'switch', status: 'pending', to: 'DEMO02', toName: 'Computer Science 10B', fromName: c.name, createdAt: new Date(Date.now() - 2 * 3600e3).toISOString() };
            }
            (Array.isArray(c.assignments) ? c.assignments : []).forEach((a, i) => {
                if (!a || !a.id) return;
                const topic = a.topic || 'all';
                const qs = (typeof Assignment !== 'undefined' && Assignment.generateQuestions) ? Assignment.generateQuestions({ topic, questionCount: 10 }) : [];
                db[`${base}/assignments/${a.id}`] = {
                    id: a.id, title: a.title || 'Assignment', description: '', type: 'quiz', topic,
                    questions: qs, status: 'active', createdAt: new Date(Date.now() - (i + 2) * 86400e3).toISOString(),
                    teacherUid: 'local_' + c.teacherId, teacherName: c.teacherName || 'Teacher',
                    settings: { questionCount: qs.length || 10, timeLimit: 0, passingScore: 60, maxAttempts: 3, allowRetry: true, showAnswers: true, shuffleQuestions: true, dueDate: a.dueDate || null }
                };
                const done = Math.min(a.completedCount || 0, (c.students || []).length);
                (c.students || []).slice(0, done).forEach((s, k) => {
                    const score = 45 + (hash(a.id + s.id) % 56);
                    db[`${base}/assignments/${a.id}/results/local_${s.id}`] = {
                        uid: 'local_' + s.id, username: s.name || s.username || 'Student', attempts: 1 + (k % 2),
                        bestScore: score, lastScore: score, correct: Math.round(score / 10), total: 10, passed: score >= 60,
                        timeSpent: 240 + (k * 37) % 400, submittedAt: new Date(Date.now() - (k + 1) * 3 * 3600e3).toISOString()
                    };
                });
            });
            moved++;
        });
        localStorage.setItem(ClassStore.DB_KEY, JSON.stringify(db));
        localStorage.setItem(Classroom.CLASSROOMS_KEY, '{}');
        Classroom._mem = null;
        return moved;
    },

    // ==================== GAME HOSTING ====================
    
    /**
     * Get active games with error handling
     */
    getActiveGames: () => {
        try {
            const data = localStorage.getItem(Classroom.ACTIVE_GAMES_KEY);
            if (!data) return {};
            const parsed = JSON.parse(data);
            return (typeof parsed === 'object' && parsed !== null) ? parsed : {};
        } catch (error) {
            console.error('Error loading active games:', error);
            return {};
        }
    },
    
    /**
     * Save active games
     */
    saveActiveGames: (games) => {
        if (!games || typeof games !== 'object') return false;
        try {
            localStorage.setItem(Classroom.ACTIVE_GAMES_KEY, JSON.stringify(games));
            return true;
        } catch (error) {
            console.error('Error saving active games:', error);
            return false;
        }
    },
    
    /**
     * Host a game in classroom (teacher only)
     */
    hostGame: (classroomCode, gameType, settings = {}) => {
        try {
            if (typeof Auth === 'undefined' || !Auth.isTeacher || !Auth.isTeacher()) {
                return { success: false, error: 'Only teachers can host games' };
            }
            
            const classroom = Classroom.get(classroomCode);
            const user = typeof Auth.getCurrentUser === 'function' ? Auth.getCurrentUser() : null;
            
            if (!classroom || !user || !Classroom.teaches(classroom)) {
                return { success: false, error: 'Classroom not found or unauthorized' };
            }
            
            const gameId = Date.now().toString(36) + Math.random().toString(36).substring(2);
            const games = Classroom.getActiveGames();
            
            // Generate unique join code with collision checking against existing games
            const existingJoinCodes = {};
            Object.values(games).forEach(g => {
                if (g && g.joinCode) existingJoinCodes[g.joinCode] = true;
            });
            const joinCode = Classroom.generateCode(existingJoinCodes);
            
            const game = {
                id: gameId,
                joinCode: joinCode,
                classroomCode: classroomCode,
                classroomName: classroom.name || 'Classroom',
                gameType: gameType || 'race',
                hostId: user.id,
                hostName: user.username || 'Teacher',
                status: 'waiting',
                createdAt: new Date().toISOString(),
                settings: {
                    topic: settings.topic || 'all',
                    difficulty: settings.difficulty || 'mixed',
                    questionCount: Math.min(Math.max(settings.questionCount || 10, 1), 50),
                    ...(settings || {})
                },
                players: [],
                results: []
            };
            
            games[gameId] = game;
            Classroom.saveActiveGames(games);
            
            return { success: true, game };
        } catch (error) {
            console.error('Error hosting game:', error);
            return { success: false, error: 'An error occurred while hosting the game' };
        }
    },
    
    /**
     * Join a hosted game
     */
    joinGame: (gameId) => {
        try {
            const user = typeof Auth !== 'undefined' && typeof Auth.getCurrentUser === 'function' 
                ? Auth.getCurrentUser() : null;
            if (!user) {
                return { success: false, error: 'Not logged in' };
            }
            
            const games = Classroom.getActiveGames();
            const game = games[gameId];
            
            if (!game) {
                return { success: false, error: 'Game not found' };
            }
            
            if (game.status !== 'waiting') {
                return { success: false, error: 'Game has already started' };
            }
            
            // Check if in classroom
            const classroom = Classroom.get(game.classroomCode);
            if (!classroom) {
                return { success: false, error: 'Classroom not found' };
            }
            
            const isTeacher = Classroom.teaches(classroom);
            const isStudent = Classroom.getStudentClassrooms().some(c => c && c.code === classroom.code);
            
            if (!isTeacher && !isStudent) {
                return { success: false, error: 'You are not in this classroom' };
            }
            
            // Ensure players array exists
            if (!Array.isArray(game.players)) {
                game.players = [];
            }
            
            // Check if already joined
            if (game.players.some(p => p && p.id === user.id)) {
                return { success: true, game }; // Already joined
            }
            
            game.players.push({
                id: user.id,
                username: user.username || 'Player',
                ready: false,
                position: 0,
                score: 0,
                correctAnswers: 0,
                wrongAnswers: 0,
                powerups: []
            });
            
            Classroom.saveActiveGames(games);
            
            return { success: true, game };
        } catch (error) {
            console.error('Error joining game:', error);
            return { success: false, error: 'An error occurred while joining the game' };
        }
    },
    
    /**
     * Start a hosted game (teacher only)
     */
    startGame: (gameId) => {
        try {
            if (typeof Auth === 'undefined' || !Auth.isTeacher || !Auth.isTeacher()) {
                return { success: false, error: 'Only teachers can start games' };
            }
            
            const user = typeof Auth.getCurrentUser === 'function' ? Auth.getCurrentUser() : null;
            const games = Classroom.getActiveGames();
            const game = games[gameId];
            
            if (!game || game.hostId !== user.id) {
                return { success: false, error: 'Game not found or unauthorized' };
            }
            
            const playerCount = Array.isArray(game.players) ? game.players.length : 0;
            if (playerCount < 1) {
                return { success: false, error: 'Need at least 1 player to start' };
            }
            
            game.status = 'playing';
            game.startedAt = new Date().toISOString();
            
            Classroom.saveActiveGames(games);
            
            return { success: true, game };
        } catch (error) {
            console.error('Error starting game:', error);
            return { success: false, error: 'An error occurred while starting the game' };
        }
    },
    
    /**
     * Update player state in game
     */
    updatePlayer: (gameId, updates) => {
        try {
            const user = typeof Auth !== 'undefined' && typeof Auth.getCurrentUser === 'function' 
                ? Auth.getCurrentUser() : null;
            if (!user) {
                return { success: false };
            }
            
            const games = Classroom.getActiveGames();
            const game = games[gameId];
            
            if (!game || !Array.isArray(game.players)) {
                return { success: false };
            }
            
            const player = game.players.find(p => p && p.id === user.id);
            if (player && updates && typeof updates === 'object') {
                Object.assign(player, updates);
                Classroom.saveActiveGames(games);
            }
            
            return { success: true, game };
        } catch (error) {
            console.error('Error updating player:', error);
            return { success: false };
        }
    },
    
    /**
     * End a game
     */
    endGame: (gameId) => {
        try {
            const games = Classroom.getActiveGames();
            const game = games[gameId];
            
            if (!game) {
                return { success: false };
            }
            
            game.status = 'finished';
            game.endedAt = new Date().toISOString();
            
            // Sort players by score/position
            if (Array.isArray(game.players)) {
                game.results = [...game.players].sort((a, b) => {
                    if (game.gameType === 'race') {
                        return (b.position || 0) - (a.position || 0) || (b.score || 0) - (a.score || 0);
                    }
                    return (b.score || 0) - (a.score || 0);
                });
            } else {
                game.results = [];
            }
            
            Classroom.saveActiveGames(games);
            
            return { success: true, game };
        } catch (error) {
            console.error('Error ending game:', error);
            return { success: false };
        }
    },
    
    /**
     * Get game by ID
     */
    getGame: (gameId) => {
        if (!gameId) return null;
        const games = Classroom.getActiveGames();
        return games[gameId] || null;
    },
    
    /**
     * Find game by join code
     */
    findGameByCode: (code) => {
        if (!code || typeof code !== 'string') return null;
        
        const games = Classroom.getActiveGames();
        const normalizedCode = code.toUpperCase().trim();
        
        return Object.values(games).find(g => 
            g && g.joinCode === normalizedCode && 
            (g.status === 'waiting' || g.status === 'playing')
        ) || null;
    },
    
    /**
     * Get available games for student's classrooms
     */
    getAvailableGames: () => {
        try {
            const user = typeof Auth !== 'undefined' && typeof Auth.getCurrentUser === 'function' 
                ? Auth.getCurrentUser() : null;
            if (!user) return [];
            
            const games = Classroom.getActiveGames();
            const isTeacher = typeof Auth.isTeacher === 'function' && Auth.isTeacher();
            
            const myClassroomCodes = isTeacher 
                ? Classroom.getTeacherClassrooms().map(c => c.code)
                : Classroom.getStudentClassrooms().map(c => c.code);
            
            return Object.values(games).filter(g => 
                g && myClassroomCodes.includes(g.classroomCode) && 
                (g.status === 'waiting' || g.status === 'playing')
            );
        } catch (error) {
            console.error('Error getting available games:', error);
            return [];
        }
    },
    
    /**
     * Clean up old games
     */
    cleanupGames: () => {
        try {
            const games = Classroom.getActiveGames();
            const cutoffTime = Date.now() - Classroom.GAME_EXPIRY_MS;
            
            let cleaned = 0;
            Object.keys(games).forEach(id => {
                const game = games[id];
                if (game && game.createdAt) {
                    const createdTime = new Date(game.createdAt).getTime();
                    if (!isNaN(createdTime) && createdTime < cutoffTime) {
                        delete games[id];
                        cleaned++;
                    }
                }
            });
            
            if (cleaned > 0) {
                Classroom.saveActiveGames(games);
                console.log(`🧹 Cleaned up ${cleaned} old games`);
            }
        } catch (error) {
            console.error('Error cleaning up games:', error);
        }
    }
};

// Initialize on load
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => Classroom.init());
    } else {
        Classroom.init();
    }
}
