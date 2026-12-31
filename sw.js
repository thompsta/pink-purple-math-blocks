// Increment the revision whenever any precached asset changes.
const CACHE = "pink-purple-math-v1-20261231";
const PREFIX = "pink-purple-math-";
const ASSETS = ["./", "./index.html", "./src/styles.css", "./src/app.js", "./src/engine.js",
  "./src/storage.js", "./src/blocks.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  // Only intercept our precached application shell. Old versions remain coherent
  // until their tabs close; navigation can recover offline at the app's base URL.
  if (event.request.mode === "navigate") {
    event.respondWith(caches.open(CACHE).then(cache=>cache.match("./index.html")).then(hit=>hit||fetch(event.request)));
  } else {
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));
  }
});
