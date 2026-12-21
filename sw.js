// アストレギア：アプリとしてインストールするためのサービスワーカー
// いつもは最新のファイルをネットから取り、つながらないときだけ前に読んだものを使います。
const CACHE = "astregia-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // 同じサイトの GET だけ扱う（Firebase などのオンライン通信はそのまま通す）
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // 音声の途中読み込み（Range）はそのまま通す
  if (req.headers.has("range")) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
