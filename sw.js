/* Dumb Luck Golf service worker - offline shell, never cache Supabase */
const CACHE = 'dlg-golf-v333-grind';
// v8.20+: include the exact ?v= URLs index.html requests (cache-first lookups match the full URL incl. query)
const PRECACHE = [
  './', './classic.html', './3d-test.html', './3d.html',
  './manifest.webmanifest?v=89', './install.js?v=grind333', './clubhouse.css?v=1', './polish.css?v=1',
  './sunday.css?v=2', './round-menu.css?v=d1fe4dc', './links-vignette.svg?v=1',
  './scorecards/afterhours.svg?v=d1fe4dc',
  './scorecards/concretejungle.svg?v=d1fe4dc',
  './scorecards/coralcliffs.svg?v=d1fe4dc',
  './scorecards/highroller.svg?v=d1fe4dc',
  './scorecards/magnoliapines.svg?v=d1fe4dc',
  './scorecards/unfairgrounds.svg?v=d1fe4dc',
  './quick3/tour.css?v=tour319b', './quick3/tour.js?v=tour319b', './quick3/queue.js?v=tour319b', './quick3/rank.js?v=tour319b',
  './quick3/social.js?v=affd2db87', './quick3/quick.js?v=tour319b', './quick3/quick.css?v=duel6df5', './quick3/playoff.js?v=duel6df5', './quick3/deck.webp',
  './quick3/afterhours.webp', './quick3/concretejungle.webp', './quick3/coralcliffs.webp',
  './quick3/countryclub.webp', './quick3/highroller.webp', './quick3/magnoliapines.webp', './quick3/unfairgrounds.webp',
  './grind.css?v=grind333', './grind.js?v=grind333', './panel.js?v=grind333',
  './streetwear.js?v=grind333', './golf-audio.js?v=311', './camo-angles.webp',
  './three.r160.min.js', './shop.html', './shop/catalog.js?v=1', './shop/catalog.js',
  './shop/collection.js', './shop/collection.css', './shop/camo-snapback-ig-720.webp?v=8102',
  './invitational.html',
  './invitational-hero.webp',
  './invitational-announcement.jpg',
  './manifest.webmanifest',
  './manifest.webmanifest?v=81',
  './manifest.webmanifest?v=88',
  './favicon.ico?v=88',
  './favicon-48.png?v=88',
  './favicon-96.png?v=88',
  './icon-192.png?v=88',
  './icon-512.png?v=88',
  './icon-192-maskable.png?v=88',
  './icon-512-maskable.png?v=88',
  './apple-touch-icon.png?v=88',
  './og-image.png',
  './shop/lucky-marker-front.webp?v=848',
  './shop/lucky-marker-back.webp?v=848',
  './shop/lucky-marker-front-720.webp?v=850',
  './shop/lucky-marker-back-720.webp?v=850',
  './shop/crest-112.webp?v=850',
  './audio/pure-shots.wav?v=309',
  './audio/regular-shots.wav?v=310',
  './audio/putting.wav?v=311',
  './gallery-audio.js?v=313', './audio/gallery.mp3?v=313',
  './audio/crowd-murmur.mp3?v=180',
  './audio/crowd-ooh.mp3?v=182',
  './audio/crowd-groan.mp3?v=182',
  './audio/cc0/good-shot-applause.mp3?v=239',
  './audio/cc0/exceptional-or-win-roar.mp3?v=239',
  './audio/cc0/close-call-candidate.mp3?v=239',
  './audio/cc0/miss-candidate.mp3?v=239',
  './audio/cc0/quiet-ambience.mp3?v=239',
  './audio/cc0/menu-tick_001.mp3?v=239'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('dlg-golf-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

function isSupabase(url) {
  return /supabase\.co/i.test(url) || /\/rest\/v1\//i.test(url);
}

function isAnalytics(url) {
  return /sentry-cdn\.com|ingest\.us\.sentry\.io|us\.i\.posthog\.com|us-assets\.i\.posthog\.com/i.test(url);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = req.url;
  if (isAnalytics(url)) return; // Sentry + PostHog: never cache or intercept
  if (req.method !== 'GET' || new URL(url).origin !== self.location.origin) return;
  if (isSupabase(url)) return; // network only - never cache leaderboard traffic

  const dest = req.destination;
  const isNav = req.mode === 'navigate' || dest === 'document';
  const isHtml = isNav || /\.html(\?|$)/i.test(url) || /\/$/.test(new URL(url).pathname);

  if (isHtml) {
    // network-first for HTML / navigations so updates show up
    e.respondWith(
      fetch(req).then((res) => {
        if (!res.ok || res.redirected) return res;
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(new URL(url).pathname, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req,{ignoreSearch:true}).then((r) => r || caches.match('./')))
    );
    return;
  }

  // cache-first for static assets
  e.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
