/**
 * TeacherView.js - Teacher dashboard
 *
 * Overview of every class, a requests inbox (join / switch / leave),
 * and a page per class: students, topic progress, requests, assignments
 * and settings. Live games are hosted from here too.
 */
const TeacherView = {
    currentTab: 'classes',
    openCode: null,
    classTab: 'students',
    sortKey: 'username',
    sortDir: 1,
    filter: '',
    _off: null,
    _poll: null,
    _busy: false,

    // ---------- small helpers ----------
    esc: (s) => (typeof Helpers !== 'undefined' && Helpers.escapeHtml ? Helpers.escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]))),
    id: (s) => String(s || '').replace(/[^A-Za-z0-9_-]/g, ''),
    ago: (iso) => {
        const t = iso ? new Date(iso).getTime() : NaN;
        if (isNaN(t)) return '—';
        const s = Math.max(0, (Date.now() - t) / 1000);
        if (s < 90) return 'just now';
        if (s < 3600) return `${Math.round(s / 60)} min ago`;
        if (s < 86400) return `${Math.round(s / 3600)} h ago`;
        if (s < 86400 * 14) return `${Math.round(s / 86400)} days ago`;
        return new Date(t).toLocaleDateString();
    },
    activeWithin: (m, days) => {
        const t = m && m.lastActive ? new Date(m.lastActive).getTime() : NaN;
        return !isNaN(t) && Date.now() - t < days * 86400e3;
    },
    SHORT: { 'introduction': 'Intro', 'problem-solving': 'Problems', 'programming': 'Coding', 'data': 'Data', 'computers': 'Systems',
        'networks': 'Networks', 'databases': 'Databases', 'web-development': 'Web', 'boolean-logic': 'Logic', 'bigger-picture': 'Big picture', 'exam-tips': 'Exam tips' },
    pct: (c, a) => (a > 0 ? Math.round((c / a) * 100) : null),
    topics: () => (typeof TOPICS !== 'undefined' && Array.isArray(TOPICS) ? TOPICS : []),
    sectionCount: (t) => (typeof NOTES !== 'undefined' && NOTES[t] ? Object.keys(NOTES[t]).length : 0),
    totalSections: () => TeacherView.topics().reduce((n, t) => n + TeacherView.sectionCount(t.id), 0),
    toast: (msg, type = 'info') => { if (typeof Toast !== 'undefined') Toast.show(msg, type); },
    copy: (text, msg) => {
        if (typeof Helpers !== 'undefined' && Helpers.copyWithToast) Helpers.copyWithToast(text, msg);
        else { try { navigator.clipboard.writeText(text); TeacherView.toast(msg || 'Copied!', 'success'); } catch (e) { /* ignore */ } }
    },

    // ---------- page ----------
    render: () => {
        try {
            if (typeof Auth === 'undefined' || !Auth.isTeacher()) {
                return `
                    <div class="teacher-view">
                        <div class="access-denied">
                            <span class="denied-icon">🔒</span>
                            <h2>Teacher Access Only</h2>
                            <p>This area is for teacher accounts only.</p>
                            <button class="btn btn-primary" onclick="Router.navigate('home')">Go Home</button>
                        </div>
                    </div>`;
            }
            return `<div class="teacher-view tv" id="tv-root">${TeacherView.renderShell()}</div>`;
        } catch (error) {
            console.error('TeacherView render error:', error);
            return `
                <div class="teacher-view">
                    <div class="error-state">
                        <span class="error-icon">⚠️</span>
                        <h2>Unable to load Teacher Dashboard</h2>
                        <p>Please try refreshing the page.</p>
                        <button class="btn btn-primary" onclick="location.reload()">Refresh</button>
                    </div>
                </div>`;
        }
    },

    renderShell: () => {
        const classes = Classroom.getTeacherClassrooms();
        const students = classes.reduce((n, c) => n + c.students.length, 0);
        const active = classes.reduce((n, c) => n + c.students.filter(m => TeacherView.activeWithin(m, 7)).length, 0);
        const pending = Classroom.pendingRequests();
        const at = Classroom.cache().teacher.at;
        const online = Classroom.online();
        const demo = typeof ClassStore !== 'undefined' && ClassStore.demo();
        const status = Classroom.needsAccount()
            ? '<span class="tv-dot"></span>Your account is only saved in this browser'
            : online
            ? `<span class="tv-dot on"></span>Online classes${at ? ` · updated ${TeacherView.ago(new Date(at).toISOString())}` : ''}`
            : `<span class="tv-dot"></span>${demo ? 'Demo classes (sample data)' : 'Saved in this browser only'}`;
        const t = TeacherView.currentTab;
        return `
            <header class="tv-head">
                <div>
                    <h1>Teacher dashboard</h1>
                    <p class="tv-sub">${status}</p>
                </div>
                <div class="tv-head-actions">
                    <button class="btn btn-secondary" onclick="TeacherView.reload()" title="Load the latest changes"><i class="fas fa-rotate"></i> Refresh</button>
                    <button class="btn btn-primary" onclick="TeacherView.showCreateClassroom()"><i class="fas fa-plus"></i> Create class</button>
                </div>
            </header>
            <div class="tv-stats">
                ${TeacherView.stat('fa-chalkboard', classes.length, classes.length === 1 ? 'Class' : 'Classes')}
                ${TeacherView.stat('fa-user-graduate', students, students === 1 ? 'Student' : 'Students')}
                ${TeacherView.stat('fa-bolt', active, 'Active this week')}
                ${TeacherView.stat('fa-inbox', pending.length, pending.length === 1 ? 'Request waiting' : 'Requests waiting', pending.length ? 'hot' : '')}
            </div>
            ${Classroom.needsAccount() ? `
                <div class="tv-note">
                    <i class="fas fa-cloud-arrow-up"></i>
                    <div><b>Save your account online to use classes.</b> Then students can join from their own phones and laptops, and you can open your classes on any computer.</div>
                    <button class="btn btn-small btn-primary" onclick="TeacherView.goOnline()">Save it online</button>
                </div>` : ''}
            ${!online && !demo ? `
                <div class="tv-note">
                    <i class="fas fa-circle-info"></i>
                    <div><b>Online classes aren't switched on for this website yet.</b> Classes made now only work in this browser, so students on their own phones or laptops can't find them.</div>
                </div>` : ''}
            ${online && Classroom.deviceOnlyClasses().length ? `
                <div class="tv-note">
                    <i class="fas fa-cloud-arrow-up"></i>
                    <div><b>${Classroom.deviceOnlyClasses().length} class${Classroom.deviceOnlyClasses().length === 1 ? ' is' : 'es are'} saved only on this computer</b> from before online classes. Put them online to get new codes that work on every device.</div>
                    <button class="btn btn-small btn-primary" onclick="TeacherView.moveOnline()">Put online</button>
                </div>` : ''}
            ${pending.length && !TeacherView.openCode ? TeacherView.renderInbox(pending) : ''}
            ${TeacherView.openCode ? '' : `
            <nav class="tv-tabs" role="tablist">
                ${TeacherView.tab('classes', 'fa-chalkboard', `Classes (${classes.length})`, t)}
                ${TeacherView.tab('assignments', 'fa-list-check', 'Assignments', t)}
                ${TeacherView.tab('games', 'fa-gamepad', 'Live games', t)}
            </nav>`}
            <div class="teacher-content" id="teacher-content">${TeacherView.renderContent()}</div>`;
    },

    stat: (icon, n, label, cls = '') => `
        <div class="tv-stat ${cls}"><i class="fas ${icon}"></i><b>${n}</b><span>${label}</span></div>`,
    tab: (key, icon, label, cur) => `
        <button class="tv-tab ${cur === key ? 'active' : ''}" role="tab" aria-selected="${cur === key}" onclick="TeacherView.switchTab('${key}')"><i class="fas ${icon}"></i> ${label}</button>`,

    renderInbox: (pending) => `
        <section class="tv-inbox" aria-label="Requests waiting">
            <h3><i class="fas fa-inbox"></i> Waiting for you</h3>
            ${pending.slice(0, 6).map(r => TeacherView.requestRow(r, true)).join('')}
            ${pending.length > 6 ? `<p class="tv-muted">and ${pending.length - 6} more inside the classes.</p>` : ''}
        </section>`,

    requestText: (r) => {
        const who = `<b>${TeacherView.esc(r.username || 'A student')}</b>`;
        if (r.type === 'join') return `${who} wants to join`;
        if (r.type === 'switch') return `${who} wants to move to <b>${TeacherView.esc(r.toName || 'another class')}</b>`;
        return `${who} wants to leave the class`;
    },
    requestRow: (r, showClass) => `
        <div class="tv-req" data-req="${TeacherView.id(r.code)}-${TeacherView.id(r.uid)}">
            <span class="tv-req-ico ${r.type}"><i class="fas ${r.type === 'join' ? 'fa-user-plus' : r.type === 'switch' ? 'fa-right-left' : 'fa-door-open'}"></i></span>
            <div class="tv-req-text">
                <div>${TeacherView.requestText(r)}</div>
                <small>${showClass ? `${TeacherView.esc(r.className)} · ` : ''}${TeacherView.ago(r.createdAt)}</small>
            </div>
            <div class="tv-req-btns">
                <button class="btn btn-small btn-secondary" onclick="TeacherView.decide('${TeacherView.id(r.code)}','${TeacherView.id(r.uid)}',false,this)">Decline</button>
                <button class="btn btn-small btn-primary" onclick="TeacherView.decide('${TeacherView.id(r.code)}','${TeacherView.id(r.uid)}',true,this)">Approve</button>
            </div>
        </div>`,

    renderContent: () => {
        try {
            if (TeacherView.openCode) return TeacherView.renderClassPage();
            if (TeacherView.currentTab === 'assignments') return TeacherView.renderAllAssignments();
            if (TeacherView.currentTab === 'games') return TeacherView.renderActiveGames();
            return TeacherView.renderClassrooms();
        } catch (error) {
            console.error('Error rendering teacher content:', error);
            return '<div class="error-message">Error loading content</div>';
        }
    },

    renderClassrooms: () => {
        const classes = Classroom.getTeacherClassrooms();
        if (!classes.length) {
            const loading = !Classroom.cache().teacher.at && ClassStore.uid();
            return `
                <div class="empty-state tv-empty">
                    <span class="empty-icon"><i class="fas fa-chalkboard-user"></i></span>
                    <h3>${loading ? 'Loading your classes…' : 'Create your first class'}</h3>
                    ${loading ? '' : `<p>You'll get a 6-character code and an invite link to share with students. You'll see their progress here.</p>
                    <button class="btn btn-primary" onclick="TeacherView.showCreateClassroom()">Create class</button>`}
                </div>`;
        }
        return `<div class="tv-grid">${classes.map(TeacherView.classCard).join('')}</div>`;
    },

    classStats: (c) => {
        const ms = c.students || [];
        let a = 0, k = 0;
        ms.forEach(m => { a += m.answered || 0; k += m.correct || 0; });
        return {
            n: ms.length,
            active: ms.filter(m => TeacherView.activeWithin(m, 7)).length,
            acc: TeacherView.pct(k, a),
            pending: (c.requests || []).filter(r => r.status === 'pending').length
        };
    },

    classCard: (c) => {
        const s = TeacherView.classStats(c);
        const code = TeacherView.id(c.code);
        return `
            <article class="tv-card" data-code="${code}">
                <div class="tv-card-top">
                    <h3>${TeacherView.esc(c.name)}</h3>
                    ${s.pending ? `<span class="tv-badge" title="Requests waiting">${s.pending} waiting</span>` : ''}
                </div>
                <p class="tv-card-desc">${TeacherView.esc(c.description || (c.settings.approveJoins ? 'New students need your approval' : 'Students join with the code'))}</p>
                <div class="tv-code">
                    <span>Code</span><b class="tv-code-val">${TeacherView.esc(c.code)}</b>
                    <button class="tv-icon-btn" onclick="TeacherView.copy('${code}','Class code copied')" title="Copy code" aria-label="Copy code"><i class="fas fa-copy"></i></button>
                    <button class="tv-icon-btn" onclick="TeacherView.copy(Classroom.inviteLink('${code}'),'Invite link copied')" title="Copy invite link" aria-label="Copy invite link"><i class="fas fa-link"></i></button>
                </div>
                <div class="tv-card-stats">
                    <span><b>${s.n}</b> student${s.n === 1 ? '' : 's'}</span>
                    <span><b>${s.active}</b> active this week</span>
                    <span><b>${s.acc === null ? '—' : s.acc + '%'}</b> accuracy</span>
                </div>
                <div class="tv-card-actions">
                    <button class="btn btn-small btn-primary" onclick="TeacherView.viewClassroom('${code}')">Open class</button>
                    <button class="btn btn-small btn-secondary" onclick="TeacherView.presentCode('${code}')"><i class="fas fa-display"></i> Show code</button>
                    <button class="btn btn-small btn-secondary" onclick="TeacherView.hostGameForClassroom('${code}')"><i class="fas fa-gamepad"></i> Host game</button>
                </div>
            </article>`;
    },

    // ---------- one class ----------
    viewClassroom: (code) => {
        const c = Classroom.get(code);
        if (!c) { TeacherView.toast('That class could not be found. Press Refresh to reload your classes.', 'error'); return; }
        TeacherView.openCode = c.code;
        TeacherView.classTab = (c.requests || []).some(r => r.status === 'pending') ? 'requests' : 'students';
        TeacherView.filter = '';
        TeacherView.paint();
        try { document.getElementById('tv-root')?.scrollIntoView({ block: 'start' }); } catch (e) { /* ignore */ }
    },
    closeClass: () => { TeacherView.openCode = null; TeacherView.paint(); },
    setClassTab: (t) => {
        TeacherView.classTab = t;
        TeacherView.paintContent();
        if (t === 'assignments') TeacherView.loadClassAssignments(TeacherView.openCode);
    },

    renderClassPage: () => {
        const c = Classroom.get(TeacherView.openCode);
        if (!c) { TeacherView.openCode = null; return TeacherView.renderClassrooms(); }
        const s = TeacherView.classStats(c);
        const code = TeacherView.id(c.code);
        const t = TeacherView.classTab;
        const sub = (key, label) => `<button class="tv-tab ${t === key ? 'active' : ''}" role="tab" aria-selected="${t === key}" onclick="TeacherView.setClassTab('${key}')">${label}</button>`;
        let body = '';
        if (t === 'progress') body = TeacherView.renderProgress(c);
        else if (t === 'requests') body = TeacherView.renderRequests(c);
        else if (t === 'assignments') body = TeacherView.renderClassAssignments(c);
        else if (t === 'settings') body = TeacherView.renderSettings(c);
        else body = TeacherView.renderRoster(c);
        return `
            <div class="tv-class" data-code="${code}">
                <div class="tv-class-head">
                    <button class="btn btn-small btn-secondary" onclick="TeacherView.closeClass()"><i class="fas fa-arrow-left"></i> All classes</button>
                    <div class="tv-class-title">
                        <h2>${TeacherView.esc(c.name)}</h2>
                        <div class="tv-code">
                            <span>Code</span><b class="tv-code-val">${TeacherView.esc(c.code)}</b>
                            <button class="tv-icon-btn" onclick="TeacherView.copy('${code}','Class code copied')" title="Copy code" aria-label="Copy code"><i class="fas fa-copy"></i></button>
                            <button class="tv-icon-btn" onclick="TeacherView.copy(Classroom.inviteLink('${code}'),'Invite link copied')" title="Copy invite link" aria-label="Copy invite link"><i class="fas fa-link"></i></button>
                            <button class="tv-icon-btn" onclick="TeacherView.presentCode('${code}')" title="Show the code big for the class" aria-label="Show code on screen"><i class="fas fa-display"></i></button>
                        </div>
                    </div>
                </div>
                <nav class="tv-tabs tv-subtabs" role="tablist">
                    ${sub('students', `Students (${s.n})`)}
                    ${sub('progress', 'Progress')}
                    ${sub('requests', `Requests${s.pending ? ` <span class="tv-badge">${s.pending}</span>` : ''}`)}
                    ${sub('assignments', 'Assignments')}
                    ${sub('settings', 'Settings')}
                </nav>
                <div class="tv-class-body">${body}</div>
            </div>`;
    },

    accOf: (m) => TeacherView.pct(m.correct || 0, m.answered || 0),

    renderRoster: (c) => {
        const ms = (c.students || []).slice();
        if (!ms.length) {
            return `
                <div class="tv-empty small">
                    <p><b>No students yet.</b> Share the code <b class="tv-code-val">${TeacherView.esc(c.code)}</b> or the invite link. Students open the website, log in, press <b>Join class</b> and type the code.</p>
                    <button class="btn btn-primary btn-small" onclick="TeacherView.copy(Classroom.inviteLink('${TeacherView.id(c.code)}'),'Invite link copied')"><i class="fas fa-link"></i> Copy invite link</button>
                </div>`;
        }
        const total = TeacherView.totalSections() || 1;
        const key = TeacherView.sortKey, dir = TeacherView.sortDir;
        const val = (m) => {
            if (key === 'acc') { const p = TeacherView.accOf(m); return p === null ? -1 : p; }
            if (key === 'lastActive') return m.lastActive ? new Date(m.lastActive).getTime() : 0;
            if (key === 'username') return String(m.username || '').toLowerCase();
            return m[key] || 0;
        };
        ms.sort((a, b) => { const x = val(a), y = val(b); return (x > y ? 1 : x < y ? -1 : 0) * dir; });
        const f = TeacherView.filter.trim().toLowerCase();
        const shown = f ? ms.filter(m => String(m.username || '').toLowerCase().includes(f)) : ms;
        const quiet = ms.filter(m => !TeacherView.activeWithin(m, 7));
        const struggling = ms.filter(m => (m.answered || 0) >= 20 && (TeacherView.accOf(m) || 0) < 50);
        const th = (k, label) => `<th><button class="tv-sort ${key === k ? 'on' : ''}" onclick="TeacherView.sortBy('${k}')">${label}${key === k ? (dir > 0 ? ' ▲' : ' ▼') : ''}</button></th>`;
        return `
            ${quiet.length || struggling.length ? `
                <div class="tv-flags">
                    ${quiet.length ? `<span class="tv-flag warn"><i class="fas fa-moon"></i> Not seen for a week: ${quiet.slice(0, 5).map(m => TeacherView.esc(m.username)).join(', ')}${quiet.length > 5 ? ` +${quiet.length - 5}` : ''}</span>` : ''}
                    ${struggling.length ? `<span class="tv-flag bad"><i class="fas fa-life-ring"></i> Under 50% right: ${struggling.slice(0, 5).map(m => TeacherView.esc(m.username)).join(', ')}${struggling.length > 5 ? ` +${struggling.length - 5}` : ''}</span>` : ''}
                </div>` : ''}
            <div class="tv-toolbar">
                <input type="search" class="tv-search" placeholder="Find a student" value="${TeacherView.esc(TeacherView.filter)}" oninput="TeacherView.filterRoster(this.value)" aria-label="Find a student">
                <button class="btn btn-small btn-secondary" onclick="TeacherView.exportCsv('${TeacherView.id(c.code)}')"><i class="fas fa-file-csv"></i> Download spreadsheet</button>
            </div>
            <div class="tv-table-wrap">
                <table class="tv-table">
                    <thead><tr>
                        ${th('username', 'Student')}${th('level', 'Level')}${th('xp', 'XP')}${th('streak', 'Day streak')}${th('acc', 'Right')}${th('answered', 'Answered')}${th('read', 'Notes read')}${th('videos', 'Videos')}${th('lastActive', 'Last seen')}<th><span class="sr-only">Actions</span></th>
                    </tr></thead>
                    <tbody>
                        ${shown.map(m => {
                            const p = TeacherView.accOf(m);
                            const uid = TeacherView.id(m.uid || m._id);
                            return `<tr>
                                <td class="tv-name">${TeacherView.esc(m.username || 'Student')}${m.private ? ' <span class="tv-muted" title="This student switched off Share Progress in Settings">(not sharing progress)</span>' : ''}</td>
                                <td>${m.level || 1}</td>
                                <td>${(m.xp || 0).toLocaleString()}</td>
                                <td>${m.streak ? `🔥 ${m.streak}` : '—'}</td>
                                <td>${p === null ? '—' : `<span class="tv-pill ${p >= 75 ? 'good' : p >= 50 ? 'ok' : 'bad'}">${p}%</span>`}</td>
                                <td>${m.answered || 0}</td>
                                <td><span class="tv-mini"><span style="width:${Math.min(100, Math.round(((m.read || 0) / total) * 100))}%"></span></span> ${m.read || 0}</td>
                                <td>${m.videos || 0}</td>
                                <td class="${TeacherView.activeWithin(m, 7) ? '' : 'tv-muted'}">${TeacherView.ago(m.lastActive)}</td>
                                <td><button class="tv-icon-btn danger" onclick="TeacherView.removeStudent('${TeacherView.id(c.code)}','${uid}')" title="Remove from class" aria-label="Remove ${TeacherView.esc(m.username)}"><i class="fas fa-user-minus"></i></button></td>
                            </tr>`;
                        }).join('')}
                        ${!shown.length ? `<tr><td colspan="10" class="tv-muted">No student matches "${TeacherView.esc(f)}".</td></tr>` : ''}
                    </tbody>
                </table>
            </div>
            <p class="tv-muted tv-foot">Progress updates when each student uses the site. "Right" is the share of practice questions answered correctly.</p>`;
    },
    sortBy: (k) => {
        if (TeacherView.sortKey === k) TeacherView.sortDir *= -1;
        else { TeacherView.sortKey = k; TeacherView.sortDir = k === 'username' ? 1 : -1; }
        TeacherView.paintContent();
    },
    filterRoster: (v) => {
        TeacherView.filter = v;
        const box = document.querySelector('.tv-class-body');
        const c = Classroom.get(TeacherView.openCode);
        if (!box || !c) return;
        box.innerHTML = TeacherView.renderRoster(c);
        const input = box.querySelector('.tv-search');
        if (input) { input.focus(); input.setSelectionRange(v.length, v.length); }
    },

    topicStats: (c) => {
        const ms = c.students || [];
        return TeacherView.topics().map(t => {
            let a = 0, k = 0, r = 0, v = 0, tried = 0;
            ms.forEach(m => {
                const x = (m.topics || {})[t.id];
                if (!x) return;
                a += x.a || 0; k += x.c || 0; r += x.r || 0; v += x.v || 0;
                if ((x.a || 0) > 0) tried++;
            });
            const sections = TeacherView.sectionCount(t.id);
            return {
                id: t.id, name: t.name, answered: a, acc: TeacherView.pct(k, a), tried,
                readPct: sections && ms.length ? Math.min(100, Math.round((r / (sections * ms.length)) * 100)) : 0,
                videos: v
            };
        });
    },

    renderProgress: (c) => {
        const ms = c.students || [];
        if (!ms.length) return `<div class="tv-empty small"><p>Progress shows here once students join and start revising.</p></div>`;
        const stats = TeacherView.topicStats(c);
        const weak = stats.filter(s => s.acc !== null && s.answered >= 10).sort((a, b) => a.acc - b.acc).slice(0, 3);
        const tone = (p) => (p === null ? 'none' : p >= 75 ? 'good' : p >= 50 ? 'ok' : 'bad');
        const topics = TeacherView.topics();
        return `
            ${weak.length ? `
                <div class="tv-weak">
                    <h3><i class="fas fa-crosshairs"></i> Topics to work on</h3>
                    <div class="tv-weak-list">
                        ${weak.map(w => `
                            <div class="tv-weak-item">
                                <b>${TeacherView.esc(w.name)}</b>
                                <span class="tv-pill ${tone(w.acc)}">${w.acc}% right</span>
                                <button class="btn btn-small btn-secondary" onclick="AssignmentView.showCreateAssignment('${TeacherView.id(c.code)}','${TeacherView.id(w.id)}')">Set homework</button>
                            </div>`).join('')}
                    </div>
                </div>` : ''}
            <div class="tv-topics">
                ${stats.map(s => `
                    <div class="tv-topic">
                        <div class="tv-topic-name">${TeacherView.esc(s.name)}</div>
                        <div class="tv-bar" title="${s.acc === null ? 'No answers yet' : s.acc + '% right'}"><span class="${tone(s.acc)}" style="width:${s.acc || 0}%"></span></div>
                        <div class="tv-topic-nums">
                            <span>${s.acc === null ? '—' : s.acc + '% right'}</span>
                            <span>${s.answered} answers</span>
                            <span>${s.readPct}% of notes read</span>
                            <span>${s.videos} videos</span>
                        </div>
                    </div>`).join('')}
            </div>
            <h3 class="tv-h3">Each student by topic <small class="tv-muted">(% right)</small></h3>
            <div class="tv-table-wrap">
                <table class="tv-table tv-heat">
                    <thead><tr><th>Student</th>${topics.map(t => `<th title="${TeacherView.esc(t.name)}">${TeacherView.esc(TeacherView.SHORT[t.id] || t.name.split(' ')[0])}</th>`).join('')}</tr></thead>
                    <tbody>
                        ${ms.map(m => `<tr><td class="tv-name">${TeacherView.esc(m.username)}</td>${topics.map(t => {
                            const x = (m.topics || {})[t.id];
                            const p = x ? TeacherView.pct(x.c || 0, x.a || 0) : null;
                            return `<td><span class="tv-cell ${tone(p)}" title="${TeacherView.esc(t.name)}: ${p === null ? 'not tried yet' : p + '% of ' + x.a}">${p === null ? '·' : p}</span></td>`;
                        }).join('')}</tr>`).join('')}
                    </tbody>
                </table>
            </div>`;
    },

    renderRequests: (c) => {
        const reqs = c.requests || [];
        const pending = reqs.filter(r => r.status === 'pending').map(r => ({ ...r, code: c.code, uid: r.uid || r._id }));
        const done = reqs.filter(r => r.status !== 'pending').sort((a, b) => String(b.decidedAt).localeCompare(String(a.decidedAt))).slice(0, 8);
        return `
            <p class="tv-muted tv-lead">Students in this class must ask you before they switch to another class or leave.${c.settings.approveJoins ? ' New students also wait for you to accept them.' : ''}</p>
            ${pending.length ? pending.map(r => TeacherView.requestRow(r, false)).join('') : '<div class="tv-empty small"><p>No requests waiting.</p></div>'}
            ${done.length ? `
                <h3 class="tv-h3">Recently answered</h3>
                <ul class="tv-done">
                    ${done.map(r => `<li><i class="fas ${r.status === 'approved' ? 'fa-check' : 'fa-xmark'}"></i> ${TeacherView.requestText(r)} · <span class="tv-muted">${r.status === 'approved' ? 'approved' : 'declined'} ${TeacherView.ago(r.decidedAt)}</span></li>`).join('')}
                </ul>` : ''}`;
    },

    renderSettings: (c) => {
        const code = TeacherView.id(c.code);
        const tg = (key, label, hint) => `
            <label class="tv-toggle">
                <input type="checkbox" ${c.settings[key] ? 'checked' : ''} onchange="TeacherView.saveSetting('${code}','${key}',this.checked,this)">
                <span class="tv-switch" aria-hidden="true"></span>
                <span><b>${label}</b><small>${hint}</small></span>
            </label>`;
        return `
            <div class="tv-settings">
                <section>
                    <h3 class="tv-h3">Class details</h3>
                    <label class="tv-field">Name<input id="tv-set-name" type="text" maxlength="50" value="${TeacherView.esc(c.name)}"></label>
                    <label class="tv-field">Description<textarea id="tv-set-desc" rows="2" maxlength="500">${TeacherView.esc(c.description)}</textarea></label>
                    <button class="btn btn-primary btn-small" onclick="TeacherView.saveDetails('${code}',this)">Save details</button>
                </section>
                <section>
                    <h3 class="tv-h3">Joining and leaving</h3>
                    ${tg('allowJoin', 'Accept new students', 'Turn off when everyone has joined to stop new people using the code.')}
                    ${tg('approveJoins', 'Approve new students first', 'New students wait in Requests until you accept them.')}
                    ${tg('showLeaderboard', 'Class leaderboard', 'Students can see classmates ranked by XP.')}
                    <p class="tv-muted">Switching to another class or leaving always needs your approval.</p>
                </section>
                <section class="tv-danger">
                    <h3 class="tv-h3">Delete class</h3>
                    <p class="tv-muted">Removes the class, its students' membership, requests and assignments. Students keep their own progress.</p>
                    <button class="btn btn-danger btn-small" onclick="TeacherView.deleteClass('${code}',this)">Delete this class</button>
                </section>
            </div>`;
    },

    // ---------- class assignments ----------
    renderClassAssignments: (c) => {
        const list = Assignment.cachedFor(c.code);
        const code = TeacherView.id(c.code);
        return `
            <div class="tv-toolbar">
                <p class="tv-muted">Homework quizzes from the question bank. Students see them on their home page.</p>
                <button class="btn btn-primary btn-small" onclick="AssignmentView.showCreateAssignment('${code}')"><i class="fas fa-plus"></i> New assignment</button>
            </div>
            <div id="tv-assign-list">${TeacherView.assignmentList(list, c, false)}</div>`;
    },
    assignmentList: (list, c, showClass) => {
        if (!list.length) return `<div class="tv-empty small"><p>No assignments yet.</p></div>`;
        return list.map(a => {
            const cls = c || Classroom.get(a.classroomCode) || {};
            const n = (cls.students || []).length;
            const due = a.settings && a.settings.dueDate;
            const topic = (TeacherView.topics().find(t => t.id === a.topic) || {}).name || 'All topics';
            const code = TeacherView.id(a.classroomCode), id = TeacherView.id(a.id);
            return `
                <article class="tv-assign ${a.status !== 'active' ? 'closed' : ''}">
                    <div class="tv-assign-main">
                        <h4>${TeacherView.esc(a.title)} ${a.status !== 'active' ? '<span class="tv-pill none">Closed</span>' : ''}</h4>
                        <div class="tv-assign-meta">
                            ${showClass ? `<span><i class="fas fa-chalkboard"></i> ${TeacherView.esc(cls.name || a.classroomName || '')}</span>` : ''}
                            <span><i class="fas fa-book"></i> ${TeacherView.esc(topic)}</span>
                            <span><i class="fas fa-circle-question"></i> ${(a.questions || []).length} questions</span>
                            <span><i class="fas fa-calendar"></i> ${due ? 'Due ' + new Date(due + 'T12:00').toLocaleDateString() : 'No due date'}</span>
                            ${n ? `<span class="tv-assign-done" data-assign="${id}">…/${n} done</span>` : ''}
                        </div>
                    </div>
                    <div class="tv-assign-btns">
                        <button class="btn btn-small btn-primary" onclick="AssignmentView.viewResults('${code}','${id}')">Results</button>
                        <button class="btn btn-small btn-secondary" onclick="AssignmentView.editAssignment('${code}','${id}')">Edit</button>
                        <button class="tv-icon-btn danger" onclick="AssignmentView.deleteAssignment('${code}','${id}')" title="Delete assignment" aria-label="Delete assignment"><i class="fas fa-trash"></i></button>
                    </div>
                </article>`;
        }).join('');
    },
    loadClassAssignments: async (code, force) => {
        const r = await Assignment.listForClass(code, { force });
        const box = document.getElementById('tv-assign-list');
        if (!box || TeacherView.openCode !== code) return;
        box.innerHTML = r.success || (r.assignments || []).length ? TeacherView.assignmentList(r.assignments || [], Classroom.get(code), false) : `<div class="tv-empty small"><p>${TeacherView.esc(r.error)}</p></div>`;
        TeacherView.fillDoneCounts(code, r.assignments || []);
    },
    fillDoneCounts: async (code, list) => {
        for (const a of list.slice(0, 12)) {
            const r = await Assignment.results(code, a.id);
            const el = document.querySelector(`.tv-assign-done[data-assign="${TeacherView.id(a.id)}"]`);
            if (!el || !r.success) continue;
            const n = (Classroom.get(code) || {}).students ? Classroom.get(code).students.length : 0;
            const avg = r.results.length ? Math.round(r.results.reduce((x, y) => x + (y.bestScore || 0), 0) / r.results.length) : null;
            el.textContent = `${r.results.length}/${n} done${avg === null ? '' : ` · average best ${avg}%`}`;
        }
    },
    renderAllAssignments: () => {
        const classes = Classroom.getTeacherClassrooms();
        if (!classes.length) return `<div class="tv-empty small"><p>Create a class first, then set assignments for it.</p></div>`;
        const list = classes.flatMap(c => Assignment.cachedFor(c.code));
        setTimeout(() => TeacherView.loadAllAssignments(), 0);
        return `
            <div class="tv-toolbar">
                <p class="tv-muted">Every assignment in all your classes.</p>
                <button class="btn btn-primary btn-small" onclick="AssignmentView.showCreateAssignment('')"><i class="fas fa-plus"></i> New assignment</button>
            </div>
            <div id="tv-assign-all">${TeacherView.assignmentList(list, null, true)}</div>`;
    },
    loadAllAssignments: async (force) => {
        const r = await Assignment.teacherAll({ force });
        const box = document.getElementById('tv-assign-all');
        if (!box) return;
        box.innerHTML = TeacherView.assignmentList(r.assignments, null, true) + (r.success ? '' : `<p class="tv-muted">${TeacherView.esc(r.error)}</p>`);
        const byClass = {};
        r.assignments.forEach(a => { (byClass[a.classroomCode] = byClass[a.classroomCode] || []).push(a); });
        Object.keys(byClass).forEach(code => TeacherView.fillDoneCounts(code, byClass[code]));
    },

    // ---------- actions ----------
    busy: (btn, on) => {
        if (!btn) return;
        btn.disabled = on;
        btn.classList.toggle('is-busy', on);
    },

    decide: async (code, uid, yes, btn) => {
        const row = btn && btn.closest('.tv-req');
        row && row.querySelectorAll('button').forEach(b => { b.disabled = true; });
        const r = yes ? await Classroom.approve(code, uid) : await Classroom.deny(code, uid);
        if (r.success) {
            const name = (r.request && r.request.username) || 'The student';
            const type = r.request && r.request.type;
            TeacherView.toast(yes
                ? (type === 'join' ? `${name} is now in the class` : type === 'switch' ? `${name} can move to the new class` : `${name} has left the class`)
                : `Request from ${name} declined`, yes ? 'success' : 'info');
        } else {
            TeacherView.toast(r.error, 'error');
        }
        TeacherView.paint();
    },

    removeStudent: async (code, uid) => {
        const c = Classroom.get(code);
        const m = c && c.students.find(x => (x.uid || x._id) === uid);
        if (!(await Ask.confirm({ title: `Remove ${m ? m.username : 'this student'}?`, message: `They leave "${c ? c.name : 'the class'}". They can join again with the code.`, ok: 'Remove', danger: true }))) return;
        const r = await Classroom.removeStudent(code, uid);
        TeacherView.toast(r.success ? 'Student removed' : r.error, r.success ? 'info' : 'error');
        TeacherView.paint();
    },

    saveSetting: async (code, key, value, input) => {
        TeacherView.busy(input, true);
        const r = await Classroom.updateSettings(code, { [key]: value });
        TeacherView.busy(input, false);
        if (!r.success) { input.checked = !value; TeacherView.toast(r.error, 'error'); return; }
        TeacherView.toast('Saved', 'success');
    },

    saveDetails: async (code, btn) => {
        TeacherView.busy(btn, true);
        const r = await Classroom.updateClass(code, {
            name: document.getElementById('tv-set-name').value,
            description: document.getElementById('tv-set-desc').value
        });
        TeacherView.busy(btn, false);
        TeacherView.toast(r.success ? 'Class details saved' : r.error, r.success ? 'success' : 'error');
        if (r.success) TeacherView.paint();
    },

    deleteClass: async (code, btn) => {
        const c = Classroom.get(code);
        if (!c) return;
        const typed = await Ask.prompt({ title: `Delete "${c.name}"?`, danger: true, ok: 'Delete class', placeholder: c.code,
            message: `This deletes the class, its requests and assignments for everyone. It can't be undone.\n\nType the class code ${c.code} to confirm.`,
            check: (v) => (Classroom.normalizeCode(v) === c.code ? '' : `Type ${c.code} exactly to delete.`) });
        if (typed === null) return;
        TeacherView.busy(btn, true);
        const r = await Classroom.delete(code);
        TeacherView.busy(btn, false);
        if (r.success) {
            TeacherView.openCode = null;
            TeacherView.toast('Class deleted', 'info');
            TeacherView.paint();
        } else {
            TeacherView.toast(r.error, 'error');
        }
    },

    moveOnline: async () => {
        if (!(await Classroom.ready())) return;
        const list = Classroom.deviceOnlyClasses();
        if (!(await Ask.confirm({ title: `Put ${list.length} class${list.length === 1 ? '' : 'es'} online?`, message: 'Each gets a new code. Students must join again with the new code.', ok: 'Put online', icon: 'fa-cloud-arrow-up' }))) return;
        const r = await Classroom.moveDeviceClassesOnline();
        if (r.success) {
            TeacherView.toast(`Done. New codes: ${r.made.map(m => `${m.name} ${m.to}`).join(', ')}`, 'success');
        } else {
            TeacherView.toast(r.error, 'error');
        }
        TeacherView.paint();
    },

    exportCsv: (code) => {
        const c = Classroom.get(code);
        if (!c) return;
        const topics = TeacherView.topics();
        const q = (v) => {
            let s = String(v == null ? '' : v);
            if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formulas
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const head = ['Student', 'Level', 'XP', 'Day streak', 'Answered', 'Correct', '% right', 'Notes read', 'Videos watched', 'Last seen', 'Joined',
            ...topics.map(t => `${t.name} % right`)];
        const rows = c.students.map(m => [
            m.username, m.level || 1, m.xp || 0, m.streak || 0, m.answered || 0, m.correct || 0,
            TeacherView.accOf(m) === null ? '' : TeacherView.accOf(m), m.read || 0, m.videos || 0,
            m.lastActive ? new Date(m.lastActive).toLocaleString() : '', m.joinedAt ? new Date(m.joinedAt).toLocaleDateString() : '',
            ...topics.map(t => { const x = (m.topics || {})[t.id]; const p = x ? TeacherView.pct(x.c || 0, x.a || 0) : null; return p === null ? '' : p; })
        ]);
        const csv = [head, ...rows].map(r => r.map(q).join(',')).join('\r\n');
        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${c.name.replace(/[^\w\- ]+/g, '').trim() || 'class'} progress ${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    },

    presentCode: (code) => {
        const c = Classroom.get(code);
        if (!c) return;
        const link = Classroom.inviteLink(c.code);
        const site = link.replace(/^https?:\/\//, '').replace(/\?.*$/, '').replace(/\/$/, '');
        Modal.show({
            title: c.name,
            content: `
                <div class="tv-present">
                    <p class="tv-present-step">1. Go to <b>${TeacherView.esc(site)}</b> and log in</p>
                    <p class="tv-present-step">2. Press <b>Join class</b> and type</p>
                    <div class="tv-present-code" aria-label="Class code ${c.code.split('').join(' ')}">${c.code.split('').map(ch => `<span>${TeacherView.esc(ch)}</span>`).join('')}</div>
                    <p class="tv-muted">Or open the invite link: <span class="tv-link">${TeacherView.esc(link)}</span></p>
                </div>`,
            footer: `
                <button class="btn btn-secondary" id="tv-present-copy"><i class="fas fa-link"></i> Copy invite link</button>
                <button class="btn btn-primary" id="tv-present-close">Done</button>`,
            className: 'modal-large tv-present-modal'
        });
        setTimeout(() => {
            document.getElementById('tv-present-copy')?.addEventListener('click', () => TeacherView.copy(link, 'Invite link copied'));
            document.getElementById('tv-present-close')?.addEventListener('click', Modal.close);
        }, 0);
    },

    goOnline: async () => {
        if (await Classroom.ready()) await TeacherView.reload();
    },

    showCreateClassroom: async () => {
        if (!(await Classroom.ready('Classes need an online account, so your students can join from their own devices.'))) return;
        Modal.show({
            title: 'Create a class',
            content: `
                <form id="create-classroom-form" class="modal-form" onsubmit="return false">
                    <div class="form-group">
                        <label for="classroom-name">Class name *</label>
                        <input type="text" id="classroom-name" placeholder="e.g. 10A Computer Science" required minlength="3" maxlength="50">
                    </div>
                    <div class="form-group">
                        <label for="classroom-desc">Description (optional)</label>
                        <textarea id="classroom-desc" placeholder="e.g. Tuesday and Thursday group" rows="2" maxlength="500"></textarea>
                    </div>
                    <label class="tv-toggle">
                        <input type="checkbox" id="classroom-approve">
                        <span class="tv-switch" aria-hidden="true"></span>
                        <span><b>Approve new students first</b><small>Otherwise anyone with the code joins straight away. Switching class always needs your approval.</small></span>
                    </label>
                </form>`,
            footer: `
                <button class="btn btn-secondary" id="modal-cancel">Cancel</button>
                <button class="btn btn-primary" id="modal-create">Create class</button>`
        });
        setTimeout(() => {
            const nameEl = document.getElementById('classroom-name');
            nameEl?.focus();
            document.getElementById('modal-cancel')?.addEventListener('click', Modal.close);
            const go = async () => {
                const btn = document.getElementById('modal-create');
                TeacherView.busy(btn, true);
                const r = await Classroom.create(nameEl.value, document.getElementById('classroom-desc').value, {
                    approveJoins: document.getElementById('classroom-approve').checked
                });
                TeacherView.busy(btn, false);
                if (r.success) {
                    Modal.close();
                    TeacherView.toast(`Class created. Code: ${r.classroom.code}`, 'success');
                    TeacherView.currentTab = 'classes';
                    TeacherView.paint();
                    TeacherView.presentCode(r.classroom.code);
                } else {
                    TeacherView.toast(r.error, 'error');
                }
            };
            document.getElementById('modal-create')?.addEventListener('click', go);
            nameEl?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
        }, 0);
    },

    switchTab: (tab) => {
        TeacherView.currentTab = tab;
        TeacherView.openCode = null;
        TeacherView.paint();
    },

    // ---------- drawing and updates ----------
    paint: () => {
        const root = document.getElementById('tv-root');
        if (!root) return;
        const y = window.scrollY;
        root.innerHTML = TeacherView.renderShell();
        window.scrollTo(0, y);
        if (TeacherView.openCode && TeacherView.classTab === 'assignments') TeacherView.loadClassAssignments(TeacherView.openCode);
    },
    paintContent: () => {
        const box = document.getElementById('teacher-content');
        if (box) box.innerHTML = TeacherView.renderContent();
    },
    refresh: () => TeacherView.paint(),

    reload: async () => {
        if (TeacherView._busy) return;
        TeacherView._busy = true;
        const btn = document.querySelector('.tv-head-actions .btn-secondary');
        btn && btn.classList.add('is-busy');
        const r = await Classroom.refreshTeacher({ force: true });
        TeacherView._busy = false;
        if (!r.success) TeacherView.toast(r.error, 'error');
        TeacherView.paint();
        if (TeacherView.currentTab === 'assignments' && !TeacherView.openCode) TeacherView.loadAllAssignments(true);
    },

    init: () => {
        if (typeof Auth === 'undefined' || !Auth.isTeacher()) return;
        if (TeacherView._off) TeacherView._off();
        TeacherView._off = typeof EventBus !== 'undefined' ? EventBus.on('classroom:changed', (e) => {
            if (e && e.role === 'student') return;
            // Don't redraw under someone typing in the settings form
            const a = document.activeElement;
            if (a && a.closest && a.closest('.tv-settings, .tv-toolbar') && /INPUT|TEXTAREA/.test(a.tagName)) return;
            TeacherView.paint();
        }) : null;
        Classroom.refreshTeacher({ force: true }).then(r => {
            if (!r.success) TeacherView.toast(r.error, 'error');
            TeacherView.paint();
        });
        if (TeacherView._poll) clearInterval(TeacherView._poll);
        // Requests every minute (cheap); everything else every 5 minutes or on Refresh
        TeacherView._poll = setInterval(() => {
            if (document.hidden || !document.getElementById('tv-root')) return;
            if (Date.now() - (Classroom.cache().teacher.at || 0) > 5 * 60 * 1000) Classroom.refreshTeacher({ force: true }).catch(() => {});
            else Classroom.refreshRequests().catch(() => {});
        }, 60 * 1000);
    },

    cleanup: () => {
        if (TeacherView.lobbyPollInterval) { clearInterval(TeacherView.lobbyPollInterval); TeacherView.lobbyPollInterval = null; }
        if (TeacherView._poll) { clearInterval(TeacherView._poll); TeacherView._poll = null; }
        if (TeacherView._off) { TeacherView._off(); TeacherView._off = null; }
    },

    // ==================== LIVE GAMES (run on one device) ====================

    renderActiveGames: () => {
        try {
            const currentUser = typeof Auth !== 'undefined' && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
            const allGames = typeof Classroom !== 'undefined' ? Classroom.getAvailableGames() : [];
            const games = Array.isArray(allGames) ? allGames.filter(g => g.hostId === currentUser?.id) : [];
            
            const escapeHtml = (str) => {
                if (typeof Helpers !== 'undefined' && Helpers.escapeHtml) {
                    return Helpers.escapeHtml(str);
                }
                return String(str || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
            };
            
            if (games.length === 0) {
                return `
                    <div class="empty-state">
                        <span class="empty-icon">🎮</span>
                    <h3>No Active Games</h3>
                    <p>Host a game from one of your classrooms!</p>
                </div>
            `;
        }
        
        return `
            <div class="games-list">
                ${games.map(game => `
                    <div class="game-item ${game.status || 'waiting'}">
                        <div class="game-info">
                            <h4>${TeacherView.getGameTitle(game.gameType)}</h4>
                            <p>Classroom: ${escapeHtml(game.classroomName || 'Unknown')}</p>
                            <div class="game-join-code">
                                <span class="code-label">Join Code:</span>
                                <span class="code-value">${escapeHtml(game.joinCode || '')}</span>
                                <button class="btn btn-tiny" onclick="Helpers.copyWithToast('${escapeHtml(game.joinCode || '')}')">📋</button>
                            </div>
                            <span class="game-status status-${game.status || 'waiting'}">${game.status || 'waiting'}</span>
                        </div>
                        <div class="game-players">
                            <span>${Array.isArray(game.players) ? game.players.length : 0} player${(game.players?.length || 0) !== 1 ? 's' : ''}</span>
                        </div>
                        <div class="game-actions">
                            <button class="btn btn-small btn-secondary" onclick="TeacherView.showGameJoinCode(typeof Classroom !== 'undefined' ? Classroom.getGame('${game.id}') : null)">
                                📺 Show Code
                            </button>
                            ${game.status === 'waiting' ? `
                                <button class="btn btn-small btn-primary" onclick="TeacherView.launchGame('${game.id}')">
                                    Start Game
                                </button>
                            ` : `
                                <button class="btn btn-small btn-secondary" onclick="TeacherView.viewGame('${game.id}')">
                                    View
                                </button>
                            `}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        } catch (error) {
            console.error('Error rendering active games:', error);
            return '<div class="error-message">Failed to load games</div>';
        }
    },
    
    getGameTitle: (gameType) => {
        const titles = {
            'race': '🏎️ Car Race',
            'crypto': '🔐 Vault Breaker',
            'tower': '🛡️ Firewall Defense',
            'factory': '🏭 Factory',
            'gold': '💰 Code Miner',
            'speedrun': '⚡ Speed Run',
            'battle': '⚔️ Battle Mode'
        };
        return titles[gameType] || gameType || 'Unknown Game';
    },

    hostGameForClassroom: (code) => {
        const classroom = Classroom.get(code);
        if (!classroom) return;
        
        Modal.show({
            title: '🎮 Host a Game',
            content: `
                <div class="host-game-form">
                    <p>Hosting game for: <strong>${Helpers.escapeHtml(classroom.name)}</strong></p>
                    
                    <div class="form-group">
                        <label>Game Type</label>
                        <div class="game-type-grid">
                            <button type="button" class="game-type-btn active" data-type="race" onclick="TeacherView.selectGameType('race', this)">
                                <span class="type-icon">🏎️</span>
                                <span class="type-name">Car Race</span>
                                <span class="type-desc">Race to finish!</span>
                            </button>
                            <button type="button" class="game-type-btn" data-type="crypto" onclick="TeacherView.selectGameType('crypto', this)">
                                <span class="type-icon">🔐</span>
                                <span class="type-name">Vault Breaker</span>
                                <span class="type-desc">Hack the vault!</span>
                            </button>
                            <button type="button" class="game-type-btn" data-type="tower" onclick="TeacherView.selectGameType('tower', this)">
                                <span class="type-icon">🛡️</span>
                                <span class="type-name">Firewall Defense</span>
                                <span class="type-desc">Stop the malware!</span>
                            </button>
                            <button type="button" class="game-type-btn" data-type="factory" onclick="TeacherView.selectGameType('factory', this)">
                                <span class="type-icon">🏭</span>
                                <span class="type-name">Factory</span>
                                <span class="type-desc">Build & produce!</span>
                            </button>
                            <button type="button" class="game-type-btn" data-type="gold" onclick="TeacherView.selectGameType('gold', this)">
                                <span class="type-icon">💰</span>
                                <span class="type-name">Code Miner</span>
                                <span class="type-desc">Mine for gold!</span>
                            </button>
                            <button type="button" class="game-type-btn" data-type="speedrun" onclick="TeacherView.selectGameType('speedrun', this)">
                                <span class="type-icon">⚡</span>
                                <span class="type-name">Speed Run</span>
                                <span class="type-desc">Answer fast!</span>
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="game-topic">Topic</label>
                        <select id="game-topic">
                            <option value="all">All Topics</option>
                            ${TOPICS.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="game-questions">Number of Questions</label>
                        <select id="game-questions">
                            <option value="5">5 questions</option>
                            <option value="10" selected>10 questions</option>
                            <option value="15">15 questions</option>
                            <option value="20">20 questions</option>
                        </select>
                    </div>
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" id="modal-host-cancel">Cancel</button>
                <button class="btn btn-primary" id="modal-host-start">Create Game</button>
            `
        });
        
        TeacherView.selectedGameType = 'race';
        
        setTimeout(() => {
            document.getElementById('modal-host-cancel')?.addEventListener('click', Modal.close);
            document.getElementById('modal-host-start')?.addEventListener('click', () => {
                const topic = document.getElementById('game-topic').value;
                const questionCount = parseInt(document.getElementById('game-questions').value);
                
                const result = Classroom.hostGame(code, TeacherView.selectedGameType, {
                    topic,
                    questionCount
                });
                
                if (result.success) {
                    Modal.close();
                    // Show the join code screen
                    TeacherView.showGameJoinCode(result.game);
                } else {
                    Toast.show(result.error, 'error');
                }
            });
        }, 0);
    },
    
    // Display large join code for students
    showGameJoinCode: (game) => {
        Modal.show({
            title: `${TeacherView.getGameTitle(game.gameType)}`,
            content: `
                <div class="game-join-code-display">
                    <p class="join-instruction">Students: Join at</p>
                    <div class="join-url">csmasterpro.lol</div>
                    
                    <div class="join-code-mega">
                        <span class="code-label-small">Game Code</span>
                        <div class="mega-code">${game.joinCode}</div>
                    </div>
                    
                    <div class="waiting-players">
                        <div class="spinner-dots">
                            <span></span><span></span><span></span>
                        </div>
                        <p>Waiting for players to join...</p>
                        <div class="player-count" id="player-count-display">
                            <span class="count-number">${game.players.length}</span>
                            <span class="count-label">players joined</span>
                        </div>
                    </div>
                    
                    <div class="joined-players" id="joined-players-list">
                        ${game.players.map(p => `<span class="player-tag">${Helpers.escapeHtml(p.username)}</span>`).join('')}
                    </div>
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" id="cancel-game-btn">Cancel Game</button>
                <button class="btn btn-primary btn-large" id="start-game-btn" ${game.players.length === 0 ? 'disabled' : ''}>
                    🚀 Start Game
                </button>
            `,
            className: 'modal-fullscreen modal-game-lobby'
        });
        
        // Poll for new players
        TeacherView.lobbyGameId = game.id;
        TeacherView.lobbyPollInterval = setInterval(() => {
            TeacherView.updateLobbyPlayers(game.id);
        }, 1000);
        
        setTimeout(() => {
            document.getElementById('cancel-game-btn')?.addEventListener('click', () => {
                clearInterval(TeacherView.lobbyPollInterval);
                // Delete the game
                const games = Classroom.getActiveGames();
                delete games[game.id];
                Classroom.saveActiveGames(games);
                Modal.close();
                Toast.show('Game cancelled', 'info');
            });
            
            document.getElementById('start-game-btn')?.addEventListener('click', () => {
                clearInterval(TeacherView.lobbyPollInterval);
                Modal.close();
                TeacherView.launchGame(game.id);
            });
        }, 0);
    },
    
    updateLobbyPlayers: (gameId) => {
        const game = Classroom.getGame(gameId);
        if (!game) return;
        
        const countEl = document.getElementById('player-count-display');
        const listEl = document.getElementById('joined-players-list');
        const startBtn = document.getElementById('start-game-btn');
        
        if (countEl) {
            countEl.innerHTML = `
                <span class="count-number">${game.players.length}</span>
                <span class="count-label">players joined</span>
            `;
        }
        
        if (listEl) {
            listEl.innerHTML = game.players.map(p => `<span class="player-tag">${Helpers.escapeHtml(p.username)}</span>`).join('');
        }
        
        if (startBtn) {
            startBtn.disabled = game.players.length === 0;
        }
    },
    
    launchGame: (gameId) => {
        const game = Classroom.getGame(gameId);
        if (!game) return;
        
        // Close the modal first
        Modal.close();
        
        // Update game status
        game.status = 'playing';
        game.startedAt = new Date().toISOString();
        const games = Classroom.getActiveGames();
        games[gameId] = game;
        Classroom.saveActiveGames(games);
        
        Toast.show('Game started!', 'success');
        
        // Small delay to ensure modal is fully closed
        setTimeout(() => {
            // Launch appropriate game
            switch(game.gameType) {
                case 'race':
                    CarRace.startAsHost(game);
                    break;
                case 'crypto':
                    CryptoHack.startAsHost(game);
                    break;
                case 'tower':
                    TowerDefense.startAsHost(game);
                    break;
                case 'factory':
                    Factory.startAsHost(game);
                    break;
                case 'gold':
                    GoldQuest.startAsHost(game);
                    break;
                default:
                    Toast.show('Game type not implemented yet', 'warning');
            }
        }, 100);
    },
    
    lobbyGameId: null,
    lobbyPollInterval: null,
    
    selectedGameType: 'race',
    
    selectGameType: (type, btn) => {
        TeacherView.selectedGameType = type;
        document.querySelectorAll('.game-type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    },
    
    startHostedGame: (gameId) => {
        const result = Classroom.startGame(gameId);
        if (result.success) {
            Toast.show('Game started!', 'success');
            TeacherView.refresh();
            
            // Navigate to game
            const game = result.game;
            if (game.gameType === 'race') {
                CarRace.startAsHost(game);
            }
        } else {
            Toast.show(result.error, 'error');
        }
    },
    
    viewGame: (gameId) => {
        const game = Classroom.getGame(gameId);
        if (game && game.gameType === 'race') {
            CarRace.startAsHost(game);
        }
    }
};
