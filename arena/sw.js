/**
 * sw.js - keeps a copy of Byte Arena on the device, so it opens without internet.
 *
 * It only looks after this page (arena/) and the game's own files. The rest of the
 * website is never kept, so it can't get stuck on an old version. deploy.sh writes
 * the version below; each new one replaces the old copy.
 */
const VERSION = '20261227213249';
const CACHE = `byte-arena-${VERSION}`, FONTS = 'byte-arena-fonts';
const up = (p) => new URL(`../${p}`, self.location).href, here = (p) => new URL(p, self.location).href;
const PAGE = here('./');
const FILES = [
    PAGE, here('manifest.webmanifest'), here('icon-192.png'), here('icon-512.png'), here('icon-180.png'),
    ...['core/cloud-config', 'games/ByteArena', ...['three.min', 'ArenaData', 'ArenaStorm', 'ArenaRules', 'ArenaRoad', 'ArenaMalware', 'ArenaFloor', 'ArenaWords', 'ArenaMenus', 'ArenaSound', 'ArenaPad', 'ArenaShare', 'ArenaOnline', 'ArenaModels', 'ArenaWorld', 'ArenaEffects', 'ArenaView', 'ArenaFlat', 'ArenaGame'].map(n => `arena/${n}`)].map(n => up(`js/${n}.js?v=${VERSION}`)),
    ...['robots', 'things', 'big'].map(n => up(`js/arena/flat-${n}.webp?v=${VERSION}`))
];
const LETTERS = ['https://fonts.googleapis.com/css2?family=Russo+One&display=swap'];

// The letters come from Google Fonts: keep the style sheet and the files it names
const keepFonts = async () => {
    const box = await caches.open(FONTS);
    for (const url of LETTERS) {
        if (await box.match(url)) continue;
        const css = await fetch(url); if (!css.ok) continue;
        const text = await css.clone().text();
        for (const m of text.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)) { const f = await fetch(m[1]); if (f.ok) await box.put(m[1], f); }
        await box.put(url, css);
    }
};
self.addEventListener('install', (e) => {
    self.skipWaiting();
    e.waitUntil((async () => {
        const box = await caches.open(CACHE);
        await box.addAll(FILES.map(url => new Request(url, { cache: 'reload' })));
        await keepFonts().catch(() => { /* plain letters will do */ });
    })());
});
self.addEventListener('activate', (e) => e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('byte-arena-') && k !== CACHE && k !== FONTS) await caches.delete(k);
    await self.clients.claim();
})()));

const kept = async (request) => { const box = await caches.open(CACHE); return (await box.match(request)) || box.match(request, { ignoreSearch: true }); };
// The page itself: the newest one, or the kept one when there's no answer within 3 seconds
const page = async (request) => {
    try { const r = await Promise.race([fetch(request), new Promise((ok, no) => setTimeout(no, 3000))]); if (r && r.ok) return r; } catch (e) { /* offline, or very slow */ }
    return (await caches.open(CACHE)).match(PAGE).then(r => r || fetch(request));
};
// The game's files: the kept copy straight away, while a fresh one is fetched for next time
const file = async (e) => {
    const box = await caches.open(CACHE), mine = await box.match(e.request);
    if (mine) { if (/\.js(\?|$)/.test(e.request.url) && navigator.onLine) e.waitUntil(fetch(e.request, { cache: 'no-cache' }).then(r => (r.ok ? box.put(e.request, r) : null)).catch(() => {})); return mine; }
    try { return await fetch(e.request); } catch (err) { const r = await kept(e.request); if (r) return r; throw err; }
};
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;
    const url = new URL(e.request.url);
    if (e.request.mode === 'navigate') e.respondWith(page(e.request));
    else if (url.origin === self.location.origin) e.respondWith(file(e));
    else if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') e.respondWith(caches.open(FONTS).then(async box => (await box.match(e.request.url)) || fetch(e.request)));
});
