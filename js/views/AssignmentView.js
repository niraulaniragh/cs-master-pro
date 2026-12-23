/**
 * AssignmentView.js - Homework screens
 * Teachers: create, edit, close and see results.
 * Students: see their class's assignments, take them and review answers.
 */
const AssignmentView = {
    currentAssignment: null,
    attemptData: null,
    currentQuestion: 0,
    answers: [],
    startTime: null,
    timerInterval: null,
    submitting: false,

    esc: (s) => TeacherView.esc(s),
    id: (s) => String(s || '').replace(/[^A-Za-z0-9_-]/g, ''),
    topicName: (id) => ((typeof TOPICS !== 'undefined' ? TOPICS : []).find(t => t.id === id) || {}).name || 'All topics',
    mmss: (secs) => `${Math.floor((secs || 0) / 60)}:${String((secs || 0) % 60).padStart(2, '0')}`,
    dueText: (due) => (due ? new Date(due + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : ''),

    // Kept for older callers: the teacher dashboard draws the lists now
    renderTeacherAssignments: () => TeacherView.renderAllAssignments(),

    // ==================== TEACHERS ====================

    showCreateAssignment: (classroomCode = '', topic = '') => {
        const classes = Classroom.getTeacherClassrooms();
        if (!classes.length) { Toast.show('Create a class first', 'warning'); return; }
        const pick = classroomCode || (classes.length === 1 ? classes[0].code : '');
        const nextWeek = new Date(Date.now() + 7 * 86400e3).toISOString().slice(0, 10);
        Modal.show({
            title: 'New assignment',
            content: `
                <form id="create-assignment-form" class="assignment-form" onsubmit="return false">
                    <div class="form-group">
                        <label for="assign-classroom">Class *</label>
                        <select id="assign-classroom" required>
                            <option value="">Choose a class…</option>
                            ${classes.map(c => `<option value="${AssignmentView.id(c.code)}" ${c.code === pick ? 'selected' : ''}>${AssignmentView.esc(c.name)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="assign-title">Title *</label>
                        <input type="text" id="assign-title" maxlength="100" placeholder="e.g. Week 3 quiz: binary and hex" value="${topic ? AssignmentView.esc(AssignmentView.topicName(topic) + ' practice') : ''}">
                    </div>
                    <div class="form-group">
                        <label for="assign-desc">Instructions</label>
                        <textarea id="assign-desc" rows="2" maxlength="1000" placeholder="e.g. Read the notes and watch the videos first"></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="assign-topic">Topic</label>
                            <select id="assign-topic">
                                <option value="all">All topics</option>
                                ${(typeof TOPICS !== 'undefined' ? TOPICS : []).map(t => `<option value="${AssignmentView.id(t.id)}" ${t.id === topic ? 'selected' : ''}>${AssignmentView.esc(t.name)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="assign-questions">Questions</label>
                            <select id="assign-questions">
                                ${[5, 10, 15, 20, 25].map(n => `<option value="${n}" ${n === 10 ? 'selected' : ''}>${n} questions</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="assign-time">Time limit</label>
                            <select id="assign-time">
                                <option value="0">No limit</option>
                                ${[10, 15, 20, 30, 45, 60].map(n => `<option value="${n}">${n} minutes</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="assign-pass">Pass mark</label>
                            <select id="assign-pass">
                                ${[50, 60, 70, 80].map(n => `<option value="${n}" ${n === 60 ? 'selected' : ''}>${n}%</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="assign-attempts">Attempts</label>
                            <select id="assign-attempts">
                                <option value="1">1 attempt</option>
                                <option value="2">2 attempts</option>
                                <option value="3" selected>3 attempts</option>
                                <option value="5">5 attempts</option>
                                <option value="0">Unlimited</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="assign-due">Due date</label>
                            <input type="date" id="assign-due" value="${nextWeek}">
                        </div>
                    </div>
                    <div class="form-group checkboxes">
                        <label class="checkbox-label"><input type="checkbox" id="assign-show-answers" checked> Show the right answers after they submit</label>
                        <label class="checkbox-label"><input type="checkbox" id="assign-shuffle" checked> Shuffle the questions</label>
                    </div>
                </form>`,
            footer: `
                <button class="btn btn-secondary" id="assign-cancel">Cancel</button>
                <button class="btn btn-primary" id="assign-create">Create assignment</button>`,
            className: 'modal-large'
        });
        setTimeout(() => {
            document.getElementById('assign-cancel')?.addEventListener('click', Modal.close);
            document.getElementById('assign-create')?.addEventListener('click', AssignmentView.handleCreateAssignment);
            document.getElementById('assign-title')?.focus();
        }, 0);
    },

    handleCreateAssignment: async () => {
        const v = (id) => document.getElementById(id);
        const code = v('assign-classroom').value;
        if (!code) { Toast.show('Choose a class', 'error'); return; }
        const btn = v('assign-create');
        TeacherView.busy(btn, true);
        const r = await Assignment.create(code, {
            title: v('assign-title').value,
            description: v('assign-desc').value,
            topic: v('assign-topic').value,
            questionCount: v('assign-questions').value,
            timeLimit: v('assign-time').value,
            passingScore: v('assign-pass').value,
            maxAttempts: v('assign-attempts').value,
            dueDate: v('assign-due').value || null,
            showAnswers: v('assign-show-answers').checked,
            shuffleQuestions: v('assign-shuffle').checked
        });
        TeacherView.busy(btn, false);
        if (!r.success) { Toast.show(r.error, 'error'); return; }
        Modal.close();
        Toast.show('Assignment set. Students will see it on their home page.', 'success');
        AssignmentView.redrawTeacher(code);
    },

    redrawTeacher: (code) => {
        if (TeacherView.openCode && TeacherView.openCode === code && TeacherView.classTab === 'assignments') TeacherView.loadClassAssignments(code, true);
        else if (!TeacherView.openCode && TeacherView.currentTab === 'assignments') TeacherView.loadAllAssignments(true);
    },

    editAssignment: (code, id) => {
        const a = Assignment.cachedFor(code).find(x => x.id === id);
        if (!a) { Toast.show('Press Refresh and try again', 'error'); return; }
        Modal.show({
            title: 'Edit assignment',
            content: `
                <form class="assignment-form" onsubmit="return false">
                    <div class="form-group"><label for="edit-title">Title</label><input type="text" id="edit-title" maxlength="100" value="${AssignmentView.esc(a.title)}"></div>
                    <div class="form-group"><label for="edit-desc">Instructions</label><textarea id="edit-desc" rows="2" maxlength="1000">${AssignmentView.esc(a.description || '')}</textarea></div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="edit-status">Status</label>
                            <select id="edit-status">
                                <option value="active" ${a.status === 'active' ? 'selected' : ''}>Open: students can take it</option>
                                <option value="closed" ${a.status !== 'active' ? 'selected' : ''}>Closed: hidden from students</option>
                            </select>
                        </div>
                        <div class="form-group"><label for="edit-due">Due date</label><input type="date" id="edit-due" value="${AssignmentView.esc((a.settings && a.settings.dueDate) || '')}"></div>
                    </div>
                </form>`,
            footer: `
                <button class="btn btn-secondary" id="edit-cancel">Cancel</button>
                <button class="btn btn-primary" id="edit-save">Save changes</button>`
        });
        setTimeout(() => {
            document.getElementById('edit-cancel')?.addEventListener('click', Modal.close);
            document.getElementById('edit-save')?.addEventListener('click', async (e) => {
                TeacherView.busy(e.currentTarget, true);
                const r = await Assignment.update(code, id, {
                    title: document.getElementById('edit-title').value,
                    description: document.getElementById('edit-desc').value,
                    status: document.getElementById('edit-status').value,
                    dueDate: document.getElementById('edit-due').value || null
                });
                if (!r.success) { TeacherView.busy(e.currentTarget, false); Toast.show(r.error, 'error'); return; }
                Modal.close();
                Toast.show('Assignment saved', 'success');
                AssignmentView.redrawTeacher(code);
            });
        }, 0);
    },

    deleteAssignment: async (code, id) => {
        const a = Assignment.cachedFor(code).find(x => x.id === id);
        if (!(await Ask.confirm({ title: 'Delete assignment?', message: `"${a ? a.title : 'This assignment'}" and all its results will be deleted.`, ok: 'Delete', danger: true }))) return;
        const r = await Assignment.delete(code, id);
        Toast.show(r.success ? 'Assignment deleted' : r.error, r.success ? 'info' : 'error');
        AssignmentView.redrawTeacher(code);
    },

    viewResults: async (code, id) => {
        const a = Assignment.cachedFor(code).find(x => x.id === id);
        const cls = Classroom.get(code);
        if (!a || !cls) return;
        Modal.show({
            title: `Results: ${AssignmentView.esc(a.title)}`,
            content: '<div class="tv-empty small"><p>Loading results…</p></div>',
            footer: '<button class="btn btn-primary" id="close-submissions">Close</button>',
            className: 'modal-large'
        });
        setTimeout(() => document.getElementById('close-submissions')?.addEventListener('click', Modal.close), 0);
        const r = await Assignment.results(code, id);
        const box = document.querySelector('.modal-body') || document.querySelector('.modal-content');
        if (!box) return;
        if (!r.success) { box.innerHTML = `<p>${AssignmentView.esc(r.error)}</p>`; return; }
        const done = r.results;
        const doneIds = new Set(done.map(x => x.uid || x._id));
        const missing = (cls.students || []).filter(m => !doneIds.has(m.uid || m._id));
        const avg = done.length ? Math.round(done.reduce((x, y) => x + (y.bestScore || 0), 0) / done.length) : null;
        const pass = (a.settings && a.settings.passingScore) || 60;
        const passed = done.filter(x => (x.bestScore || 0) >= pass).length;
        box.innerHTML = `
            <div class="submissions-view">
                <div class="tv-stats">
                    ${TeacherView.stat('fa-user-check', `${done.length}/${(cls.students || []).length}`, 'Handed in')}
                    ${TeacherView.stat('fa-chart-simple', avg === null ? '—' : avg + '%', 'Average best score')}
                    ${TeacherView.stat('fa-flag-checkered', passed, `Passed (${pass}%+)`)}
                </div>
                ${done.length ? `
                <div class="tv-table-wrap">
                    <table class="tv-table">
                        <thead><tr><th>Student</th><th>Best</th><th>Latest</th><th>Attempts</th><th>Time</th><th>Handed in</th></tr></thead>
                        <tbody>
                            ${done.map(x => `<tr>
                                <td class="tv-name">${AssignmentView.esc(x.username)}</td>
                                <td><span class="tv-pill ${(x.bestScore || 0) >= pass ? 'good' : 'bad'}">${x.bestScore || 0}%</span></td>
                                <td>${x.lastScore || 0}%</td>
                                <td>${x.attempts || 1}</td>
                                <td>${AssignmentView.mmss(x.timeSpent)}</td>
                                <td>${TeacherView.ago(x.submittedAt)}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>` : '<p class="tv-muted">Nobody has handed it in yet.</p>'}
                ${missing.length ? `<p class="tv-muted"><b>Not handed in yet:</b> ${missing.map(m => AssignmentView.esc(m.username)).join(', ')}</p>` : ''}
            </div>`;
    },

    // ==================== STUDENTS ====================

    /** The student's assignment list (used on the home page class card) */
    renderStudentList: (list) => {
        if (!list.length) return '<p class="cl-muted">No homework right now. 🎉</p>';
        return `<div class="cl-assign-list">${list.map(a => {
            const done = a.attempts > 0;
            const pass = (a.settings && a.settings.passingScore) || 60;
            const due = a.settings && a.settings.dueDate;
            const max = (a.settings && a.settings.maxAttempts) || 0;
            const id = AssignmentView.id(a.id);
            return `
                <div class="cl-assign ${done ? 'done' : ''} ${a.overdue && !done ? 'late' : ''}">
                    <div class="cl-assign-text">
                        <b>${AssignmentView.esc(a.title)}</b>
                        <small>${(a.questions || []).length} questions · ${AssignmentView.esc(AssignmentView.topicName(a.topic))}${due ? ` · ${a.overdue ? 'was due' : 'due'} ${AssignmentView.dueText(due)}` : ''}${a.settings && a.settings.timeLimit ? ` · ${a.settings.timeLimit} min` : ''}</small>
                        ${a.description ? `<small class="cl-assign-desc">${AssignmentView.esc(a.description)}</small>` : ''}
                    </div>
                    <div class="cl-assign-side">
                        ${done ? `<span class="tv-pill ${a.bestScore >= pass ? 'good' : 'bad'}">Best ${a.bestScore}%</span>` : '<span class="tv-pill none">To do</span>'}
                        ${a.canAttempt ? `<button class="btn btn-small btn-primary" onclick="AssignmentView.startAssignment('${id}')">${done ? 'Try again' : 'Start'}</button>` : '<span class="cl-muted">No tries left</span>'}
                        ${done && a.lastSubmission && a.lastSubmission.results ? `<button class="btn btn-small btn-secondary" onclick="AssignmentView.viewMySubmission('${id}')">Answers</button>` : ''}
                        ${max ? `<small class="cl-muted">${a.attempts}/${max} tries</small>` : ''}
                    </div>
                </div>`;
        }).join('')}</div>`;
    },
    renderStudentAssignments: () => AssignmentView.renderStudentList(Assignment.getStudentAssignments()),

    startAssignment: (id) => {
        const r = Assignment.startAttempt(id);
        if (!r.success) { Toast.show(r.error, 'error'); return; }
        AssignmentView.currentAssignment = r.assignment;
        AssignmentView.attemptData = { attemptNumber: r.attemptNumber, questions: r.assignment.questionData };
        AssignmentView.currentQuestion = 0;
        AssignmentView.answers = new Array(r.assignment.questionData.length).fill(null);
        AssignmentView.startTime = Date.now();
        AssignmentView.submitting = false;
        AssignmentView.renderAssignmentAttempt();
        if (r.assignment.settings && r.assignment.settings.timeLimit > 0) AssignmentView.startTimer(r.assignment.settings.timeLimit);
        try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    },

    renderAssignmentAttempt: () => {
        const a = AssignmentView.currentAssignment;
        const qs = AssignmentView.attemptData.questions;
        const cur = AssignmentView.currentQuestion;
        const q = qs[cur];
        const main = document.getElementById('main-content');
        if (!main) return;
        main.innerHTML = `
            <div class="assignment-attempt">
                <div class="attempt-header">
                    <div class="attempt-info">
                        <h2>${AssignmentView.esc(a.title)}</h2>
                        <span class="attempt-progress">Question ${cur + 1} of ${qs.length}</span>
                    </div>
                    <div class="attempt-controls">
                        ${a.settings.timeLimit > 0 ? `<div class="timer" id="assignment-timer"><i class="fas fa-clock"></i> <span id="timer-display">--:--</span></div>` : ''}
                        <button class="btn btn-small btn-danger" onclick="AssignmentView.confirmExit()">Exit</button>
                    </div>
                </div>
                <div class="question-nav">
                    ${qs.map((x, i) => `<button class="q-nav-btn ${i === cur ? 'current' : ''} ${AssignmentView.answers[i] !== null ? 'answered' : ''}" onclick="AssignmentView.goToQuestion(${i})" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}
                </div>
                <div class="attempt-question">
                    <div class="question-text">${AssignmentView.esc(q.question)}</div>
                    <div class="question-options">
                        ${q.options.map((opt, i) => `
                            <button class="option-btn ${AssignmentView.answers[cur] === i ? 'selected' : ''}" onclick="AssignmentView.selectAnswer(${i})">
                                <span class="option-letter">${String.fromCharCode(65 + i)}</span>
                                <span class="option-text">${AssignmentView.esc(opt)}</span>
                            </button>`).join('')}
                    </div>
                </div>
                <div class="attempt-footer">
                    <button class="btn btn-secondary" onclick="AssignmentView.prevQuestion()" ${cur === 0 ? 'disabled' : ''}>← Previous</button>
                    ${cur === qs.length - 1
                        ? `<button class="btn btn-primary" onclick="AssignmentView.submitAssignment()">Hand it in</button>`
                        : `<button class="btn btn-primary" onclick="AssignmentView.nextQuestion()">Next →</button>`}
                </div>
            </div>`;
    },

    selectAnswer: (i) => {
        AssignmentView.answers[AssignmentView.currentQuestion] = i;
        if (AssignmentView.currentQuestion < AssignmentView.attemptData.questions.length - 1) {
            setTimeout(() => { AssignmentView.currentQuestion++; AssignmentView.renderAssignmentAttempt(); }, 220);
        }
        AssignmentView.renderAssignmentAttempt();
    },
    goToQuestion: (i) => { AssignmentView.currentQuestion = i; AssignmentView.renderAssignmentAttempt(); },
    prevQuestion: () => { if (AssignmentView.currentQuestion > 0) { AssignmentView.currentQuestion--; AssignmentView.renderAssignmentAttempt(); } },
    nextQuestion: () => {
        if (AssignmentView.currentQuestion < AssignmentView.attemptData.questions.length - 1) { AssignmentView.currentQuestion++; AssignmentView.renderAssignmentAttempt(); }
    },

    startTimer: (minutes) => {
        const end = Date.now() + minutes * 60 * 1000;
        const tick = () => {
            const left = Math.max(0, Math.round((end - Date.now()) / 1000));
            const el = document.getElementById('timer-display');
            if (el) {
                el.textContent = AssignmentView.mmss(left);
                if (left <= 60) el.parentElement.classList.add('warning');
            }
            if (left <= 0) {
                AssignmentView.cleanup();
                Toast.show("Time's up! Handing it in…", 'warning');
                AssignmentView.submitAssignment(true);
            }
        };
        tick();
        AssignmentView.timerInterval = setInterval(tick, 1000);
    },

    confirmExit: async () => {
        if (await Ask.confirm({ title: 'Leave this assignment?', message: "Your answers so far won't be saved.", ok: 'Leave', cancel: 'Keep going', danger: true })) {
            AssignmentView.cleanup();
            Router.navigate('home');
        }
    },

    submitAssignment: async (force) => {
        if (AssignmentView.submitting) return;
        const unanswered = AssignmentView.answers.filter(a => a === null).length;
        if (!force && unanswered > 0 && !(await Ask.confirm({ title: 'Hand it in?', message: `You haven't answered ${unanswered} question${unanswered === 1 ? '' : 's'}.`, ok: 'Hand it in', cancel: 'Go back' }))) return;
        AssignmentView.submitting = true;
        AssignmentView.cleanup();
        const secs = Math.floor((Date.now() - AssignmentView.startTime) / 1000);
        const order = AssignmentView.attemptData.questions.map(q => q.id);
        const r = await Assignment.submit(AssignmentView.currentAssignment.id, AssignmentView.answers, secs, order);
        AssignmentView.submitting = false;
        if (!r.success) { Toast.show(r.error, 'error'); Router.navigate('home'); return; }
        if (!r.saved) Toast.show(`Your score is saved on this device but didn't reach your teacher: ${r.error}`, 'warning');
        const fresh = Assignment.getStudentAssignments().find(a => a.id === AssignmentView.currentAssignment.id);
        if (fresh) AssignmentView.currentAssignment = { ...AssignmentView.currentAssignment, canAttempt: fresh.canAttempt };
        AssignmentView.showResults(r.submission, r.xpEarned);
        try { Classroom.syncProgress({ force: true }); } catch (e) { /* optional */ }
    },

    showResults: (sub, xpEarned) => {
        const a = AssignmentView.currentAssignment;
        const pass = sub.passed;
        const qs = AssignmentView.attemptData.questions;
        const main = document.getElementById('main-content');
        if (!main) return;
        main.innerHTML = `
            <div class="assignment-results">
                <div class="results-header ${pass ? 'passed' : 'failed'}">
                    <span class="result-icon">${pass ? '🎉' : '📚'}</span>
                    <h1>${pass ? 'Well done!' : 'Keep practising!'}</h1>
                    <p>${AssignmentView.esc(a.title)}</p>
                </div>
                <div class="results-score">
                    <div class="score-circle ${pass ? 'passed' : 'failed'}">
                        <span class="score-value">${sub.score}%</span>
                        <span class="score-label">${sub.correct}/${sub.total} correct</span>
                    </div>
                </div>
                <div class="results-stats">
                    <div class="result-stat"><span class="stat-icon">⏱️</span><span class="stat-value">${AssignmentView.mmss(sub.timeSpent)}</span><span class="stat-label">Time</span></div>
                    <div class="result-stat"><span class="stat-icon">🎯</span><span class="stat-value">${pass ? 'PASS' : 'NOT YET'}</span><span class="stat-label">Pass mark ${a.settings.passingScore}%</span></div>
                    ${xpEarned ? `<div class="result-stat"><span class="stat-icon">⭐</span><span class="stat-value">+${xpEarned}</span><span class="stat-label">XP</span></div>` : ''}
                </div>
                ${sub.results ? `
                    <div class="results-breakdown">
                        <h3>Your answers</h3>
                        <div class="breakdown-list">
                            ${sub.results.map((r, i) => {
                                const q = qs.find(x => x && x.id === r.questionId) || qs[i] || { options: [] };
                                return `
                                <div class="breakdown-item ${r.isCorrect ? 'correct' : 'wrong'}">
                                    <div class="breakdown-header"><span class="q-num">Q${i + 1}</span><span class="q-status">${r.isCorrect ? '✓' : '✗'}</span></div>
                                    <p class="q-text">${AssignmentView.esc(r.question)}</p>
                                    ${!r.isCorrect ? `<p class="q-answer">Your answer: <span class="wrong-ans">${AssignmentView.esc(q.options[r.userAnswer] ?? 'No answer')}</span><br>Right answer: <span class="correct-ans">${AssignmentView.esc(q.options[r.correctAnswer] ?? '')}</span></p>` : ''}
                                    ${r.explanation ? `<p class="q-explanation">${AssignmentView.esc(r.explanation)}</p>` : ''}
                                </div>`;
                            }).join('')}
                        </div>
                    </div>` : '<p class="cl-muted" style="text-align:center">Your teacher will go through the answers with you.</p>'}
                <div class="results-actions">
                    <button class="btn btn-secondary" onclick="Router.navigate('home')">Back to home</button>
                    ${a.canAttempt ? `<button class="btn btn-primary" onclick="AssignmentView.startAssignment('${AssignmentView.id(a.id)}')">Try again</button>` : ''}
                </div>
            </div>`;
        try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    },

    viewMySubmission: (id) => {
        const a = Assignment.getStudentAssignments().find(x => x.id === id);
        const sub = Assignment.getStudentSubmission(id);
        if (!a || !sub) { Toast.show('Your answers are saved on the device you used for this assignment', 'info'); return; }
        const byId = {};
        (typeof QUESTIONS !== 'undefined' ? QUESTIONS : []).forEach(q => { if (q) byId[q.id] = q; });
        AssignmentView.currentAssignment = a;
        AssignmentView.attemptData = { questions: (sub.order || a.questions || []).map(qid => byId[qid]).filter(Boolean) };
        AssignmentView.showResults(sub, 0);
    },

    cleanup: () => {
        if (AssignmentView.timerInterval) {
            clearInterval(AssignmentView.timerInterval);
            AssignmentView.timerInterval = null;
        }
    }
};
