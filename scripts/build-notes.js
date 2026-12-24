#!/usr/bin/env node
/**
 * build-notes.js - makes the public pages of the notes. deploy.sh runs it every time.
 *
 *   /notes/                      every topic and section
 *   /notes/<topic>/              one topic
 *   /notes/<topic>/<section>/    one section: the same text as in the Learn page
 *   /sitemap.xml                 the list of pages for Google
 *   /404.html                    what people see at an address that doesn't exist
 *
 * Don't change those files by hand: the next deploy writes them again. The text comes
 * from js/data/, the look from styles/note-pages.css, the quick checks from js/note-pages.js.
 *
 * It also writes the welcome page (js/views/LandingView.js) into <main> of index.html. Google and
 * visitors can then read it when some of the site's many scripts are slow or never arrive.
 *
 *   node scripts/build-notes.js
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SITE = 'https://csmasterpro.lol';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const EXAM = 'Edexcel International GCSE Computer Science (4CP0)';

// ---------- the notes ----------
const FILES = ['js/data/topics.js', 'js/data/questions.js', 'js/data/notes.js', 'js/data/notes-4cp0.js', 'js/data/learn-1.js', 'js/data/learn-2.js', 'js/data/learn-3.js', 'js/data/learn-4.js', 'js/components/NotesLearn.js', 'js/utils/helpers.js', 'js/views/GamesView.js', 'js/views/LandingView.js'];
const quiet = () => {}, box = { console: { log: quiet, warn: quiet, error: console.error }, document: { addEventListener: quiet } };
box.window = box;
vm.createContext(box);
vm.runInContext(`${FILES.map(read).join('\n;\n')}\n;window.__site = { TOPICS, NOTES, NOTES_LEARN, NotesLearn, LandingView, notePage, pageName };`, box);
const { TOPICS, NOTES, NOTES_LEARN, NotesLearn, LandingView, notePage, pageName } = box.__site;
const topics = TOPICS.map(t => ({ ...t, url: notePage(t.id), sections: Object.keys(NOTES[t.id] || {}).map(name => ({ name, url: notePage(t.id, name), note: NOTES[t.id][name], extra: (NOTES_LEARN[t.id] || {})[name] || null })) })).filter(t => t.sections.length);
const all = topics.flatMap(t => t.sections.map(s => ({ ...s, topic: t })));
const extra = (s) => s.note.content.includes('<strong>Extra topic:</strong>');       // useful to know, but not in the exam
{ const seen = new Set(); for (const s of all) { if (seen.has(s.url)) throw new Error(`Two sections would get the address ${s.url}`); seen.add(s.url); } }

// ---------- small helpers ----------
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (html) => String(html).replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const mark = (f) => `/${f}?v=${crypto.createHash('sha256').update(read(f)).digest('hex').slice(0, 10)}`;       // changes only when the file does
// The start of a text, cut at the end of a sentence if there is one, else at a word
const start = (text, max) => {
    const t = plain(text); if (t.length <= max) return t;
    const cut = t.slice(0, max + 1), stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
    return stop > max * 0.45 ? cut.slice(0, stop + 1) : `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:(–-]+$/, '')}…`;
};
const summary = (s, max) => {
    if (s.extra && s.extra.simple) return start(s.extra.simple, max);
    const c = s.note.content.replace(/<h[1-4][\s\S]*?<\/h[1-4]>/g, ''), first = c.match(/<(p|div class="definition-box")[^>]*>([\s\S]*?)<\/(p|div)>/);
    return start(first ? first[2] : c, max);
};

// Two sections can start with the same sentence, but Google wants a different description for each page
const described = new Set();
const describe = (s) => { let d = summary(s, 158); if (described.has(d)) d = start(`${s.name}: ${plain(d)}`, 158); described.add(d); return d; };

// ---------- the text of a section ----------
// Colours for code, so nothing has to be downloaded to show them
const WORDS = {
    python: /^(and|as|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|not|or|pass|return|True|try|while|with)$/,
    sql: /^(SELECT|FROM|WHERE|AND|OR|NOT|ORDER|BY|ASC|DESC|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|INNER|LEFT|RIGHT|ON|LIKE|IN|BETWEEN|CREATE|TABLE|PRIMARY|FOREIGN|KEY|REFERENCES|INTEGER|VARCHAR|DISTINCT|COUNT|SUM|AVG|GROUP|NULL|AS)$/i
};
const paint = (code, lang) => {
    const words = WORDS[lang]; if (!words || /<[a-z/]/i.test(code)) return code;
    const text = code.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const part = lang === 'sql' ? /(--[^\n]*)|('[^'\n]*'|"[^"\n]*")|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)/g : /(#[^\n]*)|(f?"[^"\n]*"|f?'[^'\n]*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)/g;
    let out = '', at = 0;
    for (const m of text.matchAll(part)) {
        const kind = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : words.test(m[4]) ? 'k' : '';
        out += esc(text.slice(at, m.index)) + (kind ? `<i class="${kind}">${esc(m[0])}</i>` : esc(m[0])); at = m.index + m[0].length;
    }
    return out + esc(text.slice(at));
};
const body = (s) => {
    const used = new Set(['note']), heads = [];
    const html = s.note.content
        .replace(/<div style="[^"]*"><button class="btn[^"]*" onclick="[^"]*">[\s\S]*?<\/button><\/div>/g, '')         // buttons that only work inside the site
        .replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/g, (_, tag, more, text) => {
            let id = pageName(plain(text)) || 'part'; while (used.has(id)) id += '-2'; used.add(id); heads.push({ tag, id, text: plain(text) });
            return `<${tag} id="${id}"${more.replace(/\s+id="[^"]*"/, '')}>${text}</${tag}>`;
        })
        .replace(/<code class="language-(\w+)">([\s\S]*?)<\/code>/g, (_, lang, code) => `<code>${paint(code, lang)}</code>`)
        .replace(/<table/g, '<div class="wide"><table').replace(/<\/table>/g, '</table></div>').trim();
    const left = html.match(/<[^>]+\s(?:on\w+|style)="|<script|<iframe|href="javascript:/i);
    if (left) throw new Error(`"${s.name}" has something the public page can't show: ${left[0]}`);
    return { html, heads };
};
const contents = (heads) => {
    const h2 = heads.filter(h => h.tag === 'h2'), list = h2.length >= 3 ? h2 : heads.slice(1);
    return list.length < 3 ? '' : `<nav class="contents" aria-label="On this page"><h2>On this page</h2><ul>${list.map(h => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ul></nav>`;
};
const simple = (x) => (x && x.simple ? `<section class="simple"><h2>In simple words</h2><p>${x.simple}</p>${x.picture ? `<p class="picture"><b>Picture it:</b> ${x.picture}</p>` : ''}</section>` : '');
const keyPoints = (list) => (Array.isArray(list) && list.length ? `<section class="keys"><h2>Key points to remember</h2><ul>${list.map(p => `<li>${p}</li>`).join('')}</ul></section>` : '');
const mistakes = (x) => (x && x.mistakes && x.mistakes.length ? `<section class="mistakes"><h2>Common mistakes</h2><ul>${x.mistakes.map(m => `<li>${m}</li>`).join('')}</ul></section>` : '');
const check = (x) => (x && x.check && x.check.length ? `<section class="check"><h2>Quick check</h2>${x.check.map((c, i) => `
        <div class="q"><p id="q${i + 1}"><b>${i + 1}.</b> ${esc(c.q)}</p><div class="opts" role="group" aria-labelledby="q${i + 1}">${NotesLearn.order(c.q).map(o => `<button type="button"${o === c.a ? ' data-right' : ''}>${esc(c.o[o])}</button>`).join('')}</div><p class="why" role="status" hidden>${esc(c.why)}</p></div>`).join('')}
    </section>` : '');
const exam = (x) => {
    const e = x && x.exam; if (!e) return '';
    const hint = NotesLearn.HINTS[e.cmd], long = NotesLearn.LEVELLED.includes(e.cmd) && e.marks >= 6;
    const how = long ? 'Long answers like this are marked as a whole, by level. Use these points as a guide.' : e.points.length > e.marks ? `Any ${e.marks} of these points score, up to ${e.marks} marks.` : 'One mark for each point.';
    return `<section class="exam"><h2>Exam practice <span>${e.marks} mark${e.marks === 1 ? '' : 's'}</span></h2><p class="ask">${NotesLearn.withCommand(e.q, e.cmd).replace(/class="nl-cmd"/g, 'class="cmd"')}</p>${e.qcode ? `<pre><code>${esc(e.qcode)}</code></pre>` : ''}${hint ? `<p class="hint"><b>${esc(e.cmd)}</b> means: ${esc(hint)}</p>` : ''}
        <details><summary>Show the mark scheme</summary><p>${how}</p><ul>${e.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><h3>Model answer</h3><p>${esc(e.model)}</p>${e.code ? `<pre><code>${esc(e.code)}</code></pre>` : ''}<p class="tip"><b>Examiner tip:</b> ${esc(e.tip)}</p></details></section>`;
};

// ---------- the page around it ----------
const index = read('index.html'), icon = index.match(/<link rel="icon" href="([^"]+)"/)[1];
const logo = index.match(/<div class="brand-logo">\s*(<svg[\s\S]*?<\/svg>)/)[1].replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').replace(/width="44" height="44"/, 'width="38" height="38"');
const CSS = mark('styles/note-pages.css'), JS = mark('js/note-pages.js');
const POLICY = "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";
// Google's ad code, copied from index.html (see ADVERTS.md), and the addresses it needs. The error page doesn't get it
const ADS = index.match(/<!-- Google AdSense[^>]*-->\s*<script>([^<]*)<\/script>\s*(<script async src="https:\/\/pagead2[^>]*><\/script>)/);
if (!ADS) throw new Error('index.html has no Google AdSense code to copy');
const FROM = index.match(/connect-src [^;]*?(https:\/\/\*\.googlesyndication\.com[^;]*?) https:\/\/csi/)[1], FIRST = `'sha256-${crypto.createHash('sha256').update(ADS[1]).digest('base64')}'`;
const ADS_POLICY = POLICY.replace("style-src 'self'", `script-src 'self' ${FIRST} ${FROM}; style-src 'self' 'unsafe-inline'`).replace('data:;', `data: ${FROM} https://www.google.com https://www.gstatic.com;`).replace("connect-src 'none';", `connect-src ${FROM} https://csi.gstatic.com; frame-src ${FROM} https://www.google.com;`);
const data = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const trail = (list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });
const page = ({ url, title, description, main, side = '', json = [], hidden = false, script = false }) => `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${hidden ? POLICY : ADS_POLICY}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CS Master Pro">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}/icons/share.png">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#060913">
<link rel="icon" href="${icon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400;500;600;700&amp;family=JetBrains+Mono:wght@400;600&amp;display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&amp;text=CS%20MasterPRO&amp;display=swap">
<link rel="stylesheet" href="${CSS}">${script ? `
<script src="${JS}" defer></script>` : ''}${json.map(j => `\n${data(j)}`).join('')}${hidden ? '' : `\n<script>${ADS[1]}</script>\n${ADS[2]}`}
</head>
<body>
<a class="skip" href="#note">Skip to the text</a>
<header class="top"><div class="in"><a class="brand" href="/" aria-label="CS Master Pro, home page">${logo}<span>CS Master</span><b>PRO</b></a><nav aria-label="Main"><a href="/notes/"${url === '/notes/' ? ' aria-current="page"' : ''}>All notes</a><a class="btn" href="/">Quizzes and games</a></nav></div></header>
<div class="in page${side ? ' two' : ''}">
<main id="note">
${main}
</main>${side ? `\n${side}` : ''}
</div>
<footer class="foot"><div class="in"><p><b>CS Master Pro</b> · Free revision for ${EXAM}. An independent site, not affiliated with Pearson Edexcel.</p><nav aria-label="Legal"><a href="/privacy.html">Privacy policy</a><a href="/terms.html">Terms of service</a><a href="/cookies.html">Cookie policy</a></nav></div></footer>
</body>
</html>
`;
const deep = (url) => url.replace(/^\/notes\//, '/#learn/').replace(/\/$/, '');         // the same section inside the site
const more = (what, app) => `<section class="more"><div><h2>Now practise it</h2><p>Quizzes, flashcards and games on ${esc(what)}. Free, on your phone or laptop.</p></div><a class="btn" href="${app}">Practise it in CS Master Pro</a></section>`;
const step = (cls, word, s) => (s ? `<a class="${cls}" href="${s.url}"><small>${word}</small>${esc(s.name)}</a>` : '<span></span>');

// ---------- write everything ----------
const files = new Map(), listed = [];
const add = (url, o) => { files.set(`${url.slice(1)}index.html`, page({ url, ...o })); listed.push(url); };
const inExam = all.filter(s => !extra(s)).length;
const about = { '@type': 'Organization', name: 'CS Master Pro', url: `${SITE}/` };

add('/notes/', {
    title: 'International GCSE Computer Science Notes | Edexcel 4CP0',
    description: `Free revision notes for ${EXAM}: ${inExam} short sections with worked examples, common mistakes and exam questions. No account needed.`,
    json: [trail([['Notes', '/notes/']])],
    main: `<h1>International GCSE Computer Science notes</h1>
<p class="lead">Free notes for every part of the Edexcel specification (4CP0): ${inExam} short sections with worked examples, common mistakes and exam questions, and ${all.length - inExam} on extra topics. You don't need an account.</p>
<div class="topics">${topics.map(t => `
<section><h2><a href="${t.url}">${esc(t.name)}</a></h2><p>${esc(t.description)}${t.sections.every(extra) ? '. Extra: not in the exam' : ''}</p><ul>${t.sections.map(s => `<li><a href="${s.url}">${esc(s.name)}</a></li>`).join('')}</ul></section>`).join('')}
</div>
${more('every topic', '/')}`
});
topics.forEach((t, i) => add(t.url, {
    title: `${t.name} Notes | International GCSE Computer Science${t.sections.every(extra) ? '' : ' (4CP0)'}`,
    description: start(`${t.name} notes for International GCSE Computer Science (4CP0): ${t.description}.`, 165),
    json: [trail([['Notes', '/notes/'], [t.name, t.url]])],
    main: `<nav class="crumbs" aria-label="You are here"><a href="/notes/">Notes</a></nav>
<h1>${esc(t.name)}</h1>
<p class="lead">${esc(t.description)}. ${t.sections.every(extra) ? 'Useful to know, but not part of the Edexcel 4CP0 exam.' : `${t.sections.length} short sections for ${EXAM}.`}</p>
<ol class="cards">${t.sections.map(s => `<li><a href="${s.url}">${esc(s.name)}</a><p>${esc(summary(s, 150))}</p></li>`).join('')}</ol>
${more(t.name, deep(t.url))}
<nav class="steps" aria-label="Other topics">${step('back', 'Previous topic', topics[i - 1])}${step('on', 'Next topic', topics[i + 1])}</nav>`
}));
all.forEach((s, i) => {
    const t = s.topic, x = s.extra, { html, heads } = body(s), paper = /^Paper/.test(t.paper) ? t.paper.replace(' (Practical)', '') : '';
    add(s.url, {
        title: `${s.name} | International GCSE Computer Science Notes${extra(s) ? '' : ' (4CP0)'}`, description: describe(s), script: !!(x && x.check),
        json: [trail([['Notes', '/notes/'], [t.name, t.url], [s.name, s.url]]), { '@context': 'https://schema.org', '@type': 'LearningResource', name: s.name, description: summary(s, 300), url: SITE + s.url, learningResourceType: 'Revision notes', educationalLevel: 'International GCSE', about: ['Computer Science', t.name], inLanguage: 'en-GB', isAccessibleForFree: true, publisher: about }],
        main: `<nav class="crumbs" aria-label="You are here"><a href="/notes/">Notes</a><a href="${t.url}">${esc(t.name)}</a></nav>
<h1>${esc(s.name)}</h1>
<p class="for">${extra(s) ? 'Extra topic, not part of the Edexcel 4CP0 exam' : `${EXAM}${paper ? `, ${paper}` : ''}`}</p>
${[simple(x), contents(heads), `<div class="text">${html}</div>`, keyPoints(s.note.keyPoints), mistakes(x), check(x), exam(x), more(s.name, deep(s.url))].filter(Boolean).join('\n')}
<nav class="steps" aria-label="Other sections">${step('back', 'Previous', all[i - 1])}${step('on', 'Next', all[i + 1])}</nav>`,
        side: `<nav class="side" aria-label="${esc(t.name)}"><h2>${esc(t.name)}</h2><ol>${t.sections.map(o => `<li><a href="${o.url}"${o.name === s.name ? ' aria-current="page"' : ''}>${esc(o.name)}</a></li>`).join('')}</ol><a class="every" href="/notes/">All topics</a></nav>`
    });
});
files.set('404.html', page({ url: '/404.html', hidden: true, title: 'Page not found | CS Master Pro', description: 'This page doesn\'t exist.', main: `<h1>This page doesn't exist</h1><p class="lead">The link may be old, or there's a small mistake in the address.</p><p class="ways"><a class="btn" href="/notes/">See all the notes</a><a class="btn quiet" href="/">Go to the home page</a></p>` }));

// The welcome page, in the page visitors open first
const inMain = /(<main class="main-content" id="main-content" role="main">)[\s\S]*?(<\/main>)/;
if (!inMain.test(index)) throw new Error('index.html has no place for the welcome page');
const welcome = LandingView.render().split('\n').map(line => line.trim()).filter(Boolean).join('\n');
files.set('index.html', index.replace(inMain, (_, open, close) => `${open}
<!-- The welcome page. scripts/build-notes.js writes it here from js/views/LandingView.js -->
${welcome}
        ${close}`));

// The date in the sitemap only changes when the text of a page does
const day = new Date().toISOString().slice(0, 10), words = (page) => (page.match(/<title>[^<]*|<meta name="description"[^>]*|<main[\s\S]*<\/main>/g) || []).join(''), same = (a, b) => words(a) === words(b);
const now = (f) => { try { return read(f); } catch (e) { return ''; } }, dates = new Map([...now('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map(m => [m[1], m[2]]));
const dated = listed.map(url => { const f = `${url.slice(1)}index.html`, old = now(f); return [SITE + url, (old && same(old, files.get(f)) && dates.get(SITE + url)) || day]; });
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${SITE}/</loc></url>
${dated.map(([loc, d]) => `<url><loc>${loc}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);

let changed = 0, gone = 0;
for (const [f, text] of files) { if (now(f) === text) continue; const to = path.join(ROOT, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, text); changed++; }
// Pages of sections that were renamed or taken out. Only index.html files inside notes/ are ever removed
const tidy = (dir) => { for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) { const f = `${dir}/${e.name}`; if (e.isDirectory()) { tidy(f); if (!fs.readdirSync(path.join(ROOT, f)).length) fs.rmdirSync(path.join(ROOT, f)); } else if (e.name === 'index.html' && !files.has(f)) { fs.unlinkSync(path.join(ROOT, f)); gone++; } } };
tidy('notes');
console.log(`✔ Notes pages: ${all.length} sections in ${topics.length} topics, ${changed} files changed${gone ? `, ${gone} old pages removed` : ''}`);
