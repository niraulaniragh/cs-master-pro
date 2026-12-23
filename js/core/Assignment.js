/**
 * Assignment.js - Homework set by a teacher for one class
 *
 * Stored with the class in ClassStore (online when the site is connected):
 *   classrooms/{code}/assignments/{id}              set by the teacher
 *   classrooms/{code}/assignments/{id}/results/{uid} each student's best and latest score
 *
 * Questions come from the site's question bank, so only their ids are saved.
 * A student's full answer breakdown stays on their device (csmaster_my_submissions).
 */
const Assignment = {
    ASSIGNMENTS_KEY: 'csmaster_assignments', // old one-device format, moved on start
    SUBMISSIONS_KEY: 'csmaster_submissions',
    MINE_KEY: 'csmaster_my_submissions',
    STUDENT_CACHE_KEY: 'csmaster_assign_cache',

    MIN_TITLE_LENGTH: 3,
    MAX_TITLE_LENGTH: 100,
    MAX_DESCRIPTION_LENGTH: 1000,
    MIN_QUESTIONS: 1,
    MAX_QUESTIONS: 50,
    MAX_ATTEMPTS: 10,
    MAX_TIME_LIMIT: 180,
    REFRESH_MS: 2 * 60 * 1000,

    _teacher: {}, // code -> { list, at }

    init: () => {
        try { Assignment.migrateLegacy(); } catch (e) { console.warn('Assignment: could not move old assignments', e); }
    },

    sanitize: (str, maxLength = 200) => {
        if (!str || typeof str !== 'string') return '';
        return str.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().substring(0, maxLength);
    },
    json: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } },
    store: () => ClassStore.current(),
    /** Homework and results come from other people's browsers: keep only what fits (see Classroom) */
    cleanTask: (a) => {
        const C = Classroom, g = a.settings && typeof a.settings === 'object' ? a.settings : {};
        return {
            id: C.key(a._id || a.id), _id: C.key(a._id || a.id), title: C.str(a.title, 120) || 'Assignment',
            description: typeof a.description === 'string' ? a.description.slice(0, 1000) : '',
            type: 'quiz', topic: C.key(a.topic) || 'all', status: a.status === 'closed' ? 'closed' : 'active',
            questions: (Array.isArray(a.questions) ? a.questions : []).filter(q => typeof q === 'number' || typeof q === 'string').slice(0, 60),
            createdAt: C.date(a.createdAt), teacherUid: C.key(a.teacherUid), teacherName: C.str(a.teacherName, 30), classroomName: C.str(a.classroomName),
            settings: {
                questionCount: C.num(g.questionCount, 60), timeLimit: C.num(g.timeLimit, 600), passingScore: C.num(g.passingScore, 100), maxAttempts: C.num(g.maxAttempts, 999),
                showAnswers: g.showAnswers !== false, shuffleQuestions: g.shuffleQuestions !== false,
                dueDate: typeof g.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(g.dueDate) ? g.dueDate.slice(0, 10) : null
            }
        };
    },
    cleanResult: (r) => {
        if (!r) return null;
        const C = Classroom;
        return {
            uid: C.key(r._id || r.uid), username: C.str(r.username, 30) || 'Student', attempts: C.num(r.attempts, 9999),
            bestScore: C.num(r.bestScore, 100), lastScore: C.num(r.lastScore, 100), correct: C.num(r.correct, 999), total: C.num(r.total, 999), passed: r.passed === true,
            timeSpent: C.num(r.timeSpent), submittedAt: C.date(r.submittedAt),
            history: (Array.isArray(r.history) ? r.history : []).slice(-10).map(h => ({ score: C.num(h && h.score, 100), at: C.date(h && h.at) }))
        };
    },
    path: (code, id) => `classrooms/${code}/assignments${id ? '/' + id : ''}`,
    newId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8),

    generateQuestions: (settings) => {
        try {
            if (typeof QUESTIONS === 'undefined' || !Array.isArray(QUESTIONS)) return [];
            let pool = QUESTIONS.filter(q => q && q.id !== undefined && Array.isArray(q.options));
            if (settings && settings.topic && settings.topic !== 'all') pool = pool.filter(q => q.topic === settings.topic);
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            return pool.slice(0, (settings && settings.questionCount) || 10).map(q => q.id);
        } catch (e) {
            return [];
        }
    },

    clean: (data) => {
        const num = (v, d, lo, hi) => { const n = parseInt(v, 10); return Math.min(Math.max(isNaN(n) ? d : n, lo), hi); };
        const title = Assignment.sanitize(data.title, Assignment.MAX_TITLE_LENGTH);
        if (title.length < Assignment.MIN_TITLE_LENGTH) return { error: `Titles need at least ${Assignment.MIN_TITLE_LENGTH} characters` };
        const attempts = parseInt(data.maxAttempts, 10);
        const due = data.dueDate && /^\d{4}-\d{2}-\d{2}/.test(data.dueDate) ? String(data.dueDate).slice(0, 10) : null;
        return {
            value: {
                title,
                description: Assignment.sanitize(data.description || '', Assignment.MAX_DESCRIPTION_LENGTH),
                topic: typeof data.topic === 'string' ? data.topic : 'all',
                settings: {
                    questionCount: num(data.questionCount, 10, Assignment.MIN_QUESTIONS, Assignment.MAX_QUESTIONS),
                    timeLimit: num(data.timeLimit, 0, 0, Assignment.MAX_TIME_LIMIT),
                    passingScore: num(data.passingScore, 60, 0, 100),
                    maxAttempts: attempts === 0 || attempts >= 999 ? 0 : num(attempts, 3, 1, Assignment.MAX_ATTEMPTS), // 0 = unlimited
                    showAnswers: data.showAnswers !== false,
                    shuffleQuestions: data.shuffleQuestions !== false,
                    dueDate: due
                }
            }
        };
    },

    // ==================== TEACHERS ====================

    create: async (code, data) => {
        const cls = typeof Classroom !== 'undefined' ? Classroom.get(code) : null;
        if (!Classroom.isTeacher() || !Classroom.teaches(cls)) return { success: false, error: 'Choose one of your classes first' };
        const c = Assignment.clean(data || {});
        if (c.error) return { success: false, error: c.error };
        const questions = Assignment.generateQuestions({ topic: c.value.topic, questionCount: c.value.settings.questionCount });
        if (!questions.length) return { success: false, error: 'There are no questions for that topic yet. Pick another topic.' };
        const id = Assignment.newId();
        const doc = {
            id, ...c.value, type: 'quiz', questions, status: 'active',
            createdAt: new Date().toISOString(),
            teacherUid: cls.teacherUid, teacherName: cls.teacherName, classroomName: cls.name
        };
        doc.settings.questionCount = questions.length;
        try {
            await Assignment.store().set(Assignment.path(cls.code, id), doc);
            delete Assignment._teacher[cls.code];
            return { success: true, assignment: { ...doc, classroomCode: cls.code } };
        } catch (e) {
            return { success: false, error: ClassStore.explain(e) };
        }
    },

    update: async (code, id, updates = {}) => {
        const cls = Classroom.get(code);
        if (!Classroom.isTeacher() || !Classroom.teaches(cls)) return { success: false, error: 'Only the class teacher can change this' };
        try {
            const s = Assignment.store();
            const cur = await s.get(Assignment.path(cls.code, id));
            if (!cur) return { success: false, error: 'This assignment no longer exists' };
            const next = Classroom.strip(cur);
            if (updates.title !== undefined) {
                const t = Assignment.sanitize(updates.title, Assignment.MAX_TITLE_LENGTH);
                if (t.length < Assignment.MIN_TITLE_LENGTH) return { success: false, error: `Titles need at least ${Assignment.MIN_TITLE_LENGTH} characters` };
                next.title = t;
            }
            if (updates.description !== undefined) next.description = Assignment.sanitize(updates.description, Assignment.MAX_DESCRIPTION_LENGTH);
            if (updates.status && ['active', 'closed'].includes(updates.status)) next.status = updates.status;
            if (updates.dueDate !== undefined) next.settings = { ...next.settings, dueDate: updates.dueDate ? String(updates.dueDate).slice(0, 10) : null };
            next.updatedAt = new Date().toISOString();
            await s.set(Assignment.path(cls.code, id), next);
            delete Assignment._teacher[cls.code];
            return { success: true, assignment: next };
        } catch (e) {
            return { success: false, error: ClassStore.explain(e) };
        }
    },

    delete: async (code, id) => {
        const cls = Classroom.get(code);
        if (!Classroom.isTeacher() || !Classroom.teaches(cls)) return { success: false, error: 'Only the class teacher can delete this' };
        try {
            const s = Assignment.store();
            const results = await s.list(`${Assignment.path(cls.code, id)}/results`);
            await s.commit([
                ...results.map(r => ({ del: `${Assignment.path(cls.code, id)}/results/${r._id}` })),
                { del: Assignment.path(cls.code, id) }
            ]);
            delete Assignment._teacher[cls.code];
            return { success: true };
        } catch (e) {
            return { success: false, error: ClassStore.explain(e) };
        }
    },

    /** Teacher: assignments of one class, newest first */
    listForClass: async (code, opts = {}) => {
        const k = Classroom.normalizeCode(code);
        const hit = Assignment._teacher[k];
        if (!opts.force && hit && Date.now() - hit.at < Assignment.REFRESH_MS) return { success: true, assignments: hit.list };
        try {
            const cls = Classroom.get(k);
            const list = (await Assignment.store().list(Assignment.path(k))).map(Assignment.cleanTask)
                .map(a => ({ ...a, classroomCode: k, classroomName: (cls && cls.name) || a.classroomName || '' }))
                .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
            Assignment._teacher[k] = { list, at: Date.now() };
            return { success: true, assignments: list };
        } catch (e) {
            return { success: false, error: ClassStore.explain(e), assignments: hit ? hit.list : [] };
        }
    },

    /** Teacher: every assignment of every class */
    teacherAll: async (opts = {}) => {
        const classes = Classroom.getTeacherClassrooms();
        const lists = await Promise.all(classes.map(c => Assignment.listForClass(c.code, opts)));
        const failed = lists.find(l => !l.success);
        const all = lists.flatMap(l => l.assignments || []).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        return { success: !failed, error: failed && failed.error, assignments: all };
    },
    cachedFor: (code) => ((Assignment._teacher[Classroom.normalizeCode(code)] || {}).list || []),

    /** Teacher: every student's result for one assignment */
    results: async (code, id) => {
        try {
            const list = (await Assignment.store().list(`${Assignment.path(Classroom.normalizeCode(code), id)}/results`)).map(Assignment.cleanResult);
            return { success: true, results: list.sort((a, b) => (b.bestScore || 0) - (a.bestScore || 0)) };
        } catch (e) {
            return { success: false, error: ClassStore.explain(e), results: [] };
        }
    },

    // ==================== STUDENTS ====================

    studentCache: () => Assignment.json(Assignment.STUDENT_CACHE_KEY, { code: '', list: [], at: 0 }),
    mine: () => Assignment.json(Assignment.MINE_KEY, {}),

    /** Quick read for views: the student's class assignments with their own progress */
    getStudentAssignments: () => {
        const cls = typeof Classroom !== 'undefined' ? Classroom.myClass() : null;
        const cache = Assignment.studentCache();
        if (!cls || cache.code !== cls.code) return [];
        const mine = Assignment.mine();
        const today = new Date().toISOString().slice(0, 10);
        return (cache.list || []).filter(a => a.status === 'active').map(a => {
            const r = a.myResult || null;
            const max = (a.settings && a.settings.maxAttempts) || 0;
            const attempts = r ? r.attempts || 0 : 0;
            const due = a.settings && a.settings.dueDate;
            return {
                ...a,
                attempts,
                bestScore: r ? r.bestScore : null,
                lastSubmission: mine[a.id] || null,
                overdue: !!(due && due < today),
                canAttempt: (!max || attempts < max)
            };
        }).sort((x, y) => {
            if (!x.attempts !== !y.attempts) return x.attempts ? 1 : -1;
            const dx = (x.settings && x.settings.dueDate) || '9999', dy = (y.settings && y.settings.dueDate) || '9999';
            return dx.localeCompare(dy) || String(y.createdAt).localeCompare(String(x.createdAt));
        });
    },

    refreshStudent: async (opts = {}) => {
        const cls = typeof Classroom !== 'undefined' ? Classroom.myClass() : null;
        if (!cls) return { success: true, assignments: [] };
        const cache = Assignment.studentCache();
        if (!opts.force && cache.code === cls.code && Date.now() - (cache.at || 0) < Assignment.REFRESH_MS) {
            return { success: true, cached: true, assignments: Assignment.getStudentAssignments() };
        }
        try {
            const s = Assignment.store();
            const me = ClassStore.uid();
            const list = (await s.list(Assignment.path(cls.code))).map(Assignment.cleanTask).filter(a => a.status === 'active');
            const mine = me && list.length ? await s.getAll(list.map(a => `${Assignment.path(cls.code, a.id)}/results/${me}`)) : [];
            list.forEach((a, i) => {
                a.classroomCode = cls.code;
                a.classroomName = cls.name;
                a.myResult = Assignment.cleanResult(mine[i]);
            });
            const before = JSON.stringify(cache.list || []);
            const next = { code: cls.code, list, at: Date.now() };
            localStorage.setItem(Assignment.STUDENT_CACHE_KEY, JSON.stringify(next));
            if (before !== JSON.stringify(list)) Classroom.emit({ role: 'student', assignments: true });
            return { success: true, assignments: Assignment.getStudentAssignments() };
        } catch (e) {
            return { success: false, error: ClassStore.explain(e), assignments: Assignment.getStudentAssignments() };
        }
    },

    get: (id) => {
        const s = Assignment.getStudentAssignments().find(a => a.id === id);
        if (s) return s;
        for (const k of Object.keys(Assignment._teacher)) {
            const a = (Assignment._teacher[k].list || []).find(x => x.id === id);
            if (a) return a;
        }
        return null;
    },

    startAttempt: (id) => {
        const a = Assignment.getStudentAssignments().find(x => x.id === id);
        if (!a) return { success: false, error: 'This assignment is no longer available' };
        if (!a.canAttempt) return { success: false, error: "You've used all your attempts for this assignment" };
        if (typeof QUESTIONS === 'undefined' || !Array.isArray(QUESTIONS)) return { success: false, error: 'The questions have not loaded yet. Try again in a moment.' };
        const byId = {};
        QUESTIONS.forEach(q => { if (q) byId[q.id] = q; });
        let qs = (a.questions || []).map(qid => byId[qid]).filter(Boolean).map(q => ({ ...q }));
        if (!qs.length) return { success: false, error: 'No questions are available for this assignment' };
        if (a.settings && a.settings.shuffleQuestions !== false) {
            for (let i = qs.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [qs[i], qs[j]] = [qs[j], qs[i]];
            }
        }
        return { success: true, assignment: { ...a, questionData: qs }, attemptNumber: (a.attempts || 0) + 1 };
    },

    /**
     * Mark and save an attempt.
     * answers[i] is the option picked for questionIds[i] (the order the student saw).
     */
    submit: async (id, answers, timeSpent, questionIds) => {
        const a = Assignment.getStudentAssignments().find(x => x.id === id);
        if (!a) return { success: false, error: 'This assignment is no longer available' };
        const byId = {};
        (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) ? QUESTIONS : []).forEach(q => { if (q) byId[q.id] = q; });
        const order = Array.isArray(questionIds) && questionIds.length ? questionIds : (a.questions || []);
        let correct = 0;
        const results = order.map((qid, i) => {
            const q = byId[qid];
            if (!q) return null;
            const pick = Array.isArray(answers) ? answers[i] : null;
            const ok = pick === q.answer;
            if (ok) correct++;
            return { questionId: qid, userAnswer: pick === undefined ? null : pick, correctAnswer: q.answer, isCorrect: ok, question: q.question || '', explanation: q.explanation || '' };
        }).filter(Boolean);
        const total = results.length || 1;
        const score = Math.round((correct / total) * 100);
        const pass = (a.settings && a.settings.passingScore) || 60;
        const at = new Date().toISOString();
        const secs = Math.max(0, Math.floor(Number(timeSpent) || 0));
        const submission = {
            assignmentId: id, correct, total, score, passed: score >= pass, timeSpent: secs, submittedAt: at,
            results: a.settings && a.settings.showAnswers === false ? null : results,
            order
        };
        // Keep the full breakdown on this device
        const mine = Assignment.mine();
        mine[id] = submission;
        try { localStorage.setItem(Assignment.MINE_KEY, JSON.stringify(mine)); } catch (e) { /* storage full */ }

        const prev = a.myResult || {};
        const result = {
            uid: ClassStore.uid(), username: Classroom.username(),
            attempts: (prev.attempts || 0) + 1,
            bestScore: Math.max(prev.bestScore || 0, score),
            lastScore: score, correct, total, passed: (prev.passed || false) || score >= pass,
            timeSpent: secs, submittedAt: at,
            history: [...(Array.isArray(prev.history) ? prev.history : []), { score, at }].slice(-10)
        };
        let saved = true, error = '';
        try {
            const me = await ClassStore.ensureUid();
            result.uid = me;
            await Assignment.store().set(`${Assignment.path(a.classroomCode, id)}/results/${me}`, result);
            const cache = Assignment.studentCache();
            const item = (cache.list || []).find(x => x.id === id);
            if (item) { item.myResult = result; localStorage.setItem(Assignment.STUDENT_CACHE_KEY, JSON.stringify(cache)); }
        } catch (e) {
            saved = false;
            error = ClassStore.explain(e);
        }
        const xpEarned = Math.round(10 + score / 10);
        try { if (typeof AppState !== 'undefined' && AppState.addXP) AppState.addXP(xpEarned); } catch (e) { /* optional */ }
        return { success: true, saved, error, submission, xpEarned };
    },

    getStudentSubmission: (id) => Assignment.mine()[id] || null,

    // ==================== OLD ONE-DEVICE ASSIGNMENTS ====================

    migrateLegacy: () => {
        const old = Assignment.json(Assignment.ASSIGNMENTS_KEY, {});
        if (!old || typeof old !== 'object' || !Object.keys(old).length) return 0;
        const subs = Object.values(Assignment.json(Assignment.SUBMISSIONS_KEY, {}) || {});
        const L = ClassStore.local;
        let moved = 0;
        Object.values(old).forEach(a => {
            if (!a || !a.id || !a.classroomCode) return;
            const code = Classroom.normalizeCode(a.classroomCode);
            const base = `classrooms/${code}/assignments/${a.id}`;
            L._write(base, {
                id: a.id, title: a.title || 'Assignment', description: a.description || '', type: 'quiz',
                topic: (a.settings && a.settings.topic) || 'all', questions: a.questions || [], status: a.status === 'closed' ? 'closed' : 'active',
                createdAt: a.createdAt || new Date().toISOString(), teacherUid: 'local_' + a.teacherId, teacherName: a.teacherName || 'Teacher',
                settings: Assignment.clean({ title: a.title || 'Assignment', ...(a.settings || {}) }).value.settings
            });
            const best = {};
            subs.filter(s => s && s.assignmentId === a.id).forEach(s => {
                const b = best[s.studentId] || { uid: 'local_' + s.studentId, username: s.studentName || 'Student', attempts: 0, bestScore: 0, history: [] };
                b.attempts++;
                b.bestScore = Math.max(b.bestScore, s.score || 0);
                b.lastScore = s.score || 0; b.correct = s.correct || 0; b.total = s.total || 0;
                b.passed = b.passed || !!s.passed; b.timeSpent = s.timeSpent || 0; b.submittedAt = s.submittedAt;
                b.history.push({ score: s.score || 0, at: s.submittedAt });
                best[s.studentId] = b;
            });
            Object.values(best).forEach(b => L._write(`${base}/results/${b.uid}`, b));
            moved++;
        });
        localStorage.setItem(Assignment.ASSIGNMENTS_KEY, '{}');
        localStorage.setItem(Assignment.SUBMISSIONS_KEY, '{}');
        return moved;
    }
};

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => Assignment.init());
    else Assignment.init();
}
