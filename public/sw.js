/*
 * ProgressPal CS50 Edition — offline service worker (Module 17).
 *
 * Dependency-free, production-only. It makes the app cold-start offline after a
 * single successful online production load by caching the app shell and the
 * build's hashed boot assets during install ("install-time discovery"), then
 * serving them from cache when the network is unavailable.
 *
 * Local-first is preserved: this worker only caches static, same-origin app
 * assets. It never touches IndexedDB / Dexie — learner data lives only there.
 *
 * Versioning contract: CACHE_VERSION is bumped by hand with the package
 * version, and tests/architecture/serviceWorker.test.ts fails certification if
 * they drift apart. Activation purges every earlier ProgressPal cache, so a
 * version bump is the wholesale-reset mechanism for a poisoned cache.
 *
 * Builds can change without a package/cache-version bump. Refresh the boot set
 * from each successful navigation's exact HTML before replacing the offline
 * shell. Failed or interrupted asset caching leaves the previous shell usable;
 * older hashed assets remain until the next normal cache-version purge. This
 * requires neither build stamping nor access to learner data.
 *
 * Packaged assets (Epic E owner decision 2026-10-03). Programme content is
 * versioned, content-addressed and same-origin; its exporter writes the list
 * CONTENT_LIST_URL, and every listed file is cached at install (and refreshed
 * on navigation), so content works offline after installation. The pinned
 * Python runtime is large and needed only for some exercises: the build
 * writes RUNTIME_LIST_URL, and a listed runtime file is cached the first time
 * it is fetched successfully online. Only files named in those lists are ever
 * stored, and only with the exact type their extension requires, so a 200
 * HTML rewrite can never be cached under an asset URL.
 */

const CACHE_PREFIX = 'progresspal-cache-';
const CACHE_VERSION = 'progresspal-cache-v1.10.0';
const SHELL_URL = '/index.html';
// Fixed, unhashed same-origin files: the profile avatars, the programme badge
// art, and the web app manifest with every icon it or the shell links, so an
// installed app that launches offline still resolves its own manifest and
// icons. A cache-version bump refreshes them.
const STATIC_ASSET_URLS = [
  '/assets/character-profile.png',
  '/assets/avatars/avatar-auburn-braid.png',
  '/assets/avatars/avatar-short-curls.png',
  '/assets/avatars/avatar-wavy-bob.png',
  '/assets/activity/activity-general.png',
  '/assets/activity/activity-running.png',
  '/assets/activity/activity-walking.png',
  '/assets/activity/activity-pushups.png',
  '/assets/activity/activity-squats.png',
  '/assets/activity/activity-cycling.png',
  '/assets/activity/activity-complete.png',
  '/assets/badges/p2-change-calculator.webp',
  '/assets/badges/p2-code-reader.webp',
  '/assets/badges/p2-coffee-change.webp',
  '/assets/badges/p2-error-reader.webp',
  '/assets/badges/p2-foundation-checkpoint.webp',
  '/assets/badges/p2-recall-foundations.webp',
  '/assets/badges/p2-values-checkpoint.webp',
  '/assets/badges/activity-hello-overworld.webp',
  '/assets/badges/activity-push-to-main.webp',
  '/assets/badges/activity-leg-day-compiler.webp',
  '/assets/badges/activity-cache-me-outside.webp',
  '/assets/badges/activity-runtime-ranger.webp',
  '/assets/badges/activity-cycle-of-power.webp',
  '/assets/badges/activity-full-stack-adventurer.webp',
  '/assets/badges/activity-merge-quest.webp',
  '/assets/badges/activity-build-passed.webp',
  '/assets/badges/activity-fork-your-path.webp',
  '/assets/badges/activity-warm-reboot.webp',
  '/assets/badges/activity-long-term-support.webp',
  '/assets/badges/rpg-badge-first-step.webp',
  '/assets/badges/rpg-badge-scratch-initiate.webp',
  '/assets/badges/rpg-badge-pointer-survivor.webp',
  '/assets/badges/rpg-badge-python-shift.webp',
  '/assets/badges/rpg-badge-browser-builder.webp',
  '/assets/badges/rpg-badge-flask-route-maker.webp',
  '/assets/badges/rpg-badge-course-complete.webp',
  '/assets/badges/rpg-badge-data-structure-builder.webp',
  '/assets/badges/rpg-badge-query-builder.webp',
  '/assets/badges/rpg-badge-bug-hunter.webp',
  '/assets/badges/rpg-badge-final-project-mvp.webp',
  '/assets/badges/rpg-badge-final-project-shipped.webp',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];
const CONTENT_LIST_URL = '/content/offline.json';
const RUNTIME_LIST_URL = '/runtime/offline.json';
const PACKAGED_TYPES = {
  '.json': ['application/json'],
  '.js': ['text/javascript', 'application/javascript'],
  '.mjs': ['text/javascript', 'application/javascript'],
  '.wasm': ['application/wasm'],
  '.zip': ['application/zip', 'application/x-zip-compressed'],
};
let latestNavigation = 0;
let pendingShellWrite = Promise.resolve();

/**
 * Extract every same-origin boot asset the supplied production HTML
 * references (entry script, stylesheet, and the modulepreload links Vite emits
 * for the static vendor chunks). Because the app has no lazy/dynamic route
 * chunks, this is the complete set needed to boot.
 */
async function discoverBootAssets(response) {
  if (!response.ok || getContentType(response) !== 'text/html') {
    throw new Error('Service worker did not receive an HTML app shell.');
  }

  const html = await response.text();
  const assetUrls = new Set();

  for (const match of html.matchAll(
    /\b(?:src|href)=["'](\/assets\/[A-Za-z0-9._-]+\.(?:js|css))["']/g,
  )) {
    assetUrls.add(match[1]);
  }

  if (
    ![...assetUrls].some((url) => url.endsWith('.js')) ||
    ![...assetUrls].some((url) => url.endsWith('.css'))
  ) {
    throw new Error('Service worker did not find a complete boot set.');
  }
  return Array.from(assetUrls);
}

function getContentType(response) {
  return response.headers
    .get('Content-Type')
    ?.split(';')[0]
    .trim()
    .toLowerCase();
}

function isValidBootAsset(response, assetUrl) {
  const contentType = getContentType(response);
  const validType = assetUrl.endsWith('.css')
    ? contentType === 'text/css'
    : contentType === 'text/javascript' ||
      contentType === 'application/javascript';

  return (
    response.status === 200 &&
    !response.redirected &&
    (!response.url ||
      response.url === new URL(assetUrl, self.location.origin).href) &&
    validType
  );
}

function packagedExtension(assetUrl) {
  return assetUrl.slice(assetUrl.lastIndexOf('.')).toLowerCase();
}

function isValidPackagedAsset(response, assetUrl) {
  const allowed = PACKAGED_TYPES[packagedExtension(assetUrl)] ?? [];

  return (
    response.status === 200 &&
    !response.redirected &&
    (!response.url ||
      response.url === new URL(assetUrl, self.location.origin).href) &&
    allowed.includes(getContentType(response))
  );
}

/**
 * The validated asset paths a packaged-asset list names (same origin only).
 * The list itself must be the exact JSON response for its own URL.
 */
async function readPackagedList(response, listUrl, folders) {
  if (!isValidPackagedAsset(response, listUrl)) {
    throw new Error('Service worker received an invalid packaged-asset list.');
  }

  const list = await response.clone().json();
  const assets = Array.isArray(list?.assets) ? list.assets : [];

  if (
    !assets.every(
      (assetUrl) =>
        typeof assetUrl === 'string' &&
        // Vite's hashed file names are mixed case (the Python worker script).
        /^\/[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(assetUrl) &&
        !assetUrl.includes('..') &&
        folders.some((folder) => assetUrl.startsWith(folder)),
    )
  ) {
    throw new Error('Service worker received an invalid packaged-asset list.');
  }

  return assets;
}

/** Caches every listed content asset; stores the list only when all are cached. */
async function cachePackagedContent(cache) {
  const listResponse = await fetch(CONTENT_LIST_URL, { cache: 'no-cache' });
  const assets = await readPackagedList(listResponse, CONTENT_LIST_URL, [
    '/content/',
  ]);
  const missing = await Promise.all(
    assets.map(async (assetUrl) => {
      const cached = await cache.match(assetUrl, { ignoreVary: true });
      if (cached && isValidPackagedAsset(cached, assetUrl)) {
        return null;
      }

      const response = await fetch(assetUrl, { cache: 'no-cache' });
      if (!isValidPackagedAsset(response, assetUrl)) {
        throw new Error('Service worker received an invalid content asset.');
      }
      return { assetUrl, response };
    }),
  );

  await Promise.all(
    missing.map((asset) =>
      asset === null ? undefined : cache.put(asset.assetUrl, asset.response),
    ),
  );
  await cache.put(CONTENT_LIST_URL, listResponse);
}

/** Stores the runtime list (not the runtime) when the build ships one. */
async function cacheRuntimeList(cache) {
  const response = await fetch(RUNTIME_LIST_URL, { cache: 'no-cache' });

  if (response.status === 404) {
    return;
  }

  await readPackagedList(response, RUNTIME_LIST_URL, ['/runtime/', '/assets/']);
  await cache.put(RUNTIME_LIST_URL, response);
}

/**
 * A listed runtime file missing from the cache is fetched once and stored only
 * if it has the exact type its extension requires. Anything not listed is
 * answered from the network and never stored.
 */
async function fetchListedRuntimeAsset(cache, pathname) {
  const list = await cache.match(RUNTIME_LIST_URL, { ignoreVary: true });

  if (!list) {
    return null;
  }

  const assets = await readPackagedList(list, RUNTIME_LIST_URL, [
    '/runtime/',
    '/assets/',
  ]);

  if (!assets.includes(pathname)) {
    return null;
  }

  const response = await fetch(pathname);

  if (isValidPackagedAsset(response, pathname)) {
    await cache.put(pathname, response.clone());
  }

  return response;
}

async function cacheBootAssets(cache, shellResponse) {
  const bootAssets = await discoverBootAssets(shellResponse);
  const missing = await Promise.all(
    bootAssets.map(async (assetUrl) => {
      const cached = await cache.match(assetUrl, { ignoreVary: true });
      if (cached && isValidBootAsset(cached, assetUrl)) {
        return null;
      }

      const response = await fetch(assetUrl, { cache: 'no-cache' });
      if (!isValidBootAsset(response, assetUrl)) {
        throw new Error('Service worker received an invalid boot asset.');
      }
      return { assetUrl, response };
    }),
  );

  // Validate every fetched asset before storing any. A failed put can leave
  // extra hashed assets, but callers never publish their shell until all puts
  // succeed. In particular, a 200 HTML rewrite cannot poison a JS/CSS entry.
  await Promise.all(
    missing.map((asset) =>
      asset === null ? undefined : cache.put(asset.assetUrl, asset.response),
    ),
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      const response = await fetch(SHELL_URL, { cache: 'no-cache' });
      await cacheBootAssets(cache, response.clone());
      await cache.addAll([...STATIC_ASSET_URLS]);
      await cachePackagedContent(cache);
      await cacheRuntimeList(cache);
      await cache.put('/', response.clone());
      await cache.put(SHELL_URL, response);

      // Only take over once the boot set is fully cached.
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      // Purge ONLY ProgressPal-owned caches: keys under our prefix that are not
      // the current version. Legacy ProgressPal versions (e.g. the pre-1.3
      // 'progresspal-cache-v1') match the prefix and are cleaned up, while any
      // unrelated same-origin caches — belonging to other tooling or a future
      // sibling app — are left untouched.
      await Promise.all(
        keys
          .filter(
            (key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION,
          )
          .map((key) => caches.delete(key)),
      );

      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  // Navigations: network-first so an online app always gets fresh HTML, falling
  // back to the cached shell so any route cold-starts offline (the client-side
  // router then resolves the actual route).
  if (request.mode === 'navigate') {
    const navigation = ++latestNavigation;
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok && navigation === latestNavigation) {
            // Refresh the cached shell with the fresh HTML. This lives in its
            // OWN nested try/catch: a rejected cache.put (e.g. storage pressure
            // or quota errors) must NOT fall into the offline catch below,
            // which would wrongly replace a fresh network response with the
            // stale cached shell.
            try {
              const cache = await caches.open(CACHE_VERSION);
              await cacheBootAssets(cache, response.clone());
              // The new build's packaged content precedes its shell, as at
              // install: a failure here skips the shell write, so an
              // interrupted update keeps the previous complete generation
              // offline instead of a new shell without its content.
              await cachePackagedContent(cache);
              // Ignore older responses and serialize commits: an earlier
              // cache.put already in flight must finish before a newer write.
              const writeShell = () => {
                if (navigation === latestNavigation) {
                  return cache.put(SHELL_URL, response.clone());
                }
              };
              pendingShellWrite = pendingShellWrite.then(
                writeShell,
                writeShell,
              );
              await pendingShellWrite;
              // The runtime list follows, best effort: the runtime itself is
              // cached on first use, never as part of the shell.
              await cacheRuntimeList(cache).catch(() => undefined);
            } catch {
              // Shell refresh is best-effort; the fresh response still wins.
            }
          }

          return response;
        } catch {
          const cache = await caches.open(CACHE_VERSION);
          // ignoreVary/ignoreSearch so a precached shell is served regardless of
          // request headers (e.g. a CORS `Origin`) or query strings.
          const cachedShell = await cache.match(SHELL_URL, {
            ignoreSearch: true,
            ignoreVary: true,
          });

          if (cachedShell) {
            return cachedShell;
          }

          throw new Error('Offline and no cached shell is available.');
        }
      })(),
    );
    return;
  }

  // Same-origin static files: cache-first for the exact resources discovered
  // and cached during install or a validated navigation. Other cache misses go
  // to the network but are never added opportunistically: a 200 HTML SPA rewrite
  // must not be cached under the requested script URL.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      // ignoreVary so a precached hashed asset is served even though the runtime
      // request carries headers the install-time fetch did not (notably a CORS
      // `Origin` header on crossorigin module scripts, which otherwise makes the
      // match honor the response `Vary` header and intermittently miss offline).
      const cached = await cache.match(request, { ignoreVary: true });

      if (cached) {
        return cached;
      }

      const listed = await fetchListedRuntimeAsset(cache, url.pathname).catch(
        () => null,
      );

      if (listed) {
        return listed;
      }

      const response = await fetch(request);

      return response;
    })(),
  );
});
