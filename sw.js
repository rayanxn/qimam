// Service worker: keeps a copy of the game on the device so it opens without
// internet. vite.config.js fills in the two placeholders at build time.
// Not used while developing (npm run dev).

const VERSION = "b3789d53fa03";
const FILES = ["assets/balloons-arabia-Cv32RSau.webp","assets/balloons-math-4OxDylv_.webp","assets/balloons-science-DvDEIfzq.webp","assets/baloo-bhaijaan-2-arabic-wght-normal-CRcpK9-Q.woff2","assets/baloo-bhaijaan-2-latin-ext-wght-normal-CVnLRR-E.woff2","assets/baloo-bhaijaan-2-latin-wght-normal-Dg-XQwW0.woff2","assets/baloo-bhaijaan-2-vietnamese-wght-normal-BbBSjvDu.woff2","assets/catch-arabia-C4-sRKB-.webp","assets/catch-math-Cic57D3U.webp","assets/catch-science-CYxHMMKT.webp","assets/index-Cjp9yeSy.js","assets/index-DqvIL2BR.css","assets/memory-arabia-DIJfTqun.webp","assets/memory-math-DE_C2MHT.webp","assets/memory-science-BvrWpf8B.webp","assets/race-arabia-DnIMWNFF.webp","assets/race-math-Cygqyt5r.webp","assets/race-science-Djr3gO1E.webp","assets/readex-pro-arabic-wght-normal-DiwT_uOQ.woff2","assets/readex-pro-latin-ext-wght-normal-CsYMu49W.woff2","assets/readex-pro-latin-wght-normal--ekFhJJC.woff2","assets/readex-pro-vietnamese-wght-normal-Do5Nl5oc.woff2","assets/river-arabia-TsoDB5We.webp","assets/river-math-B4RmvOcS.webp","assets/river-science-BYnfiuA4.webp","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","./","manifest.webmanifest"];

const CACHE = `qimam-${VERSION}`;
const HOME = new URL('./', self.location).href;

self.addEventListener('install', (event) => {
  // 'reload' skips the browser's own cache, so the saved copy always matches this version.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(requests))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith('qimam-') && key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

// The page itself: the newest copy when online, the saved one when offline or
// when the connection is too slow to be useful. 'no-cache' makes the browser
// check with the server every time, so a newly published version shows up on
// the very next visit instead of after the host's ten-minute cache runs out.
function freshPage(request) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('slow')), 4000);
    fetch(request.url, { cache: 'no-cache' }).then(
      (response) => {
        clearTimeout(timer);
        resolve(response);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      freshPage(request).catch(async () => (await caches.match(HOME)) ?? fetch(request)),
    );
    return;
  }

  // Everything else has its content in its file name, so a saved copy never goes stale.
  event.respondWith(caches.match(request).then((saved) => saved ?? fetch(request)));
});
