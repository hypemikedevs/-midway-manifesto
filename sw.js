// Private previews and production may share an origin with another edition.
const prefix =
  "midway-monsters@" + new URL(self.registration.scope).pathname + ":";
const version = prefix + "3.6.2-lakefront";
const assets = [
  "./",
  "index.html",
  "art/loop.webp",
  "art/stadium-loop.webp",
  "art/downtown-loop.webp",
  "style.css",
  "app.js",
  "intel.js",
  "intel.css",
  "data/services.json",
  "data/inbox.json",
  "data/finals.json",
  "visuals.js",
  "art/hunt.webp",
  "game.js",
  "arcade.js",
  "chug.js",
  "grater.js",
  "art/grind.webp",
  "arcade.css",
  "audio.js",
  "manifest.webmanifest",
  "icon180.png",
  "icon192.png",
  "icon512.png",
  "cover.jpg",
  ...Array.from({ length: 6 }, (_, i) => "page" + (i + 1) + ".jpg"),
  "art/anton.ttf",
  "apple-touch-icon.png",
  "edition.css",
  "issue.js",
  "lake.js",
  "art/chug.mp4",
  "art/champ.webp",
  "art/clinch.webp",
  "art/grated.webp",
  "vendor/flip.js",
  "data/portraits.json",
  "data/profiles.json",
  "art/stadium.mp4",
  ...Array.from({ length: 6 }, (_, i) => "art/story" + i + ".webp"),
  ...Array.from({ length: 3 }, (_, i) => "art/music" + i + ".mp3"),
  ...["arrival", 0, 1, 2, 3, "scene0", "scene1", "scene2"].map(
    (f) => "art/" + f + ".webp",
  ),
  ...["club", "week", "edition-2026-12-25"].map((f) => "data/" + f + ".json"),
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          assets.map(
            (path) =>
              new Request(new URL(path, self.registration.scope), {
                cache: "reload",
              }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.destination === "image" &&
    e.request.url.startsWith("https://static.clubs.nfl.com/image/")
  ) {
    e.respondWith(
      (async () => {
        const cache = await caches.open(version);
        const hit = await cache.match(e.request);
        if (hit) return hit;
        const photo = await fetch(e.request);
        if (photo.ok || photo.type === "opaque")
          await cache.put(e.request, photo.clone()).catch(() => {});
        return photo;
      })(),
    );
    return;
  }
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches.open(version).then(async (cache) => {
        const hit = await cache.match(e.request, { ignoreSearch: true });
        if (!hit) return fetch(e.request);
        const range = e.request.headers
          .get("range")
          ?.match(/^bytes=(\d+)-(\d*)$/);
        if (!range) return hit;
        const data = await hit.blob(),
          start = Number(range[1]),
          end = Math.min(Number(range[2] || data.size - 1), data.size - 1);
        if (start > end) return new Response(null, { status: 416 });
        return new Response(data.slice(start, end + 1), {
          status: 206,
          headers: {
            "Content-Type": data.type,
            "Content-Length": end - start + 1,
            "Content-Range": `bytes ${start}-${end}/${data.size}`,
            "Accept-Ranges": "bytes",
          },
        });
      }),
    );
});
