import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [manifestRaw, serviceWorker, offlinePage, bootstrap, rootRoute] = await Promise.all([
  readFile("public/manifest.webmanifest", "utf8"),
  readFile("public/sw.js", "utf8"),
  readFile("public/offline.html", "utf8"),
  readFile("src/components/pwa/PwaBootstrap.tsx", "utf8"),
  readFile("src/routes/__root.tsx", "utf8"),
]);

const manifest = JSON.parse(manifestRaw);
assert.equal(manifest.start_url, "/app/chat", "PWA should open the assistant");
assert.equal(manifest.scope, "/", "PWA scope should cover VYRON routes");
assert.equal(manifest.display, "standalone", "PWA should use standalone display");
assert.ok(manifest.icons.some((icon) => icon.src === "/pwa-icon.svg"), "PWA icon should be registered");

assert.match(serviceWorker, /request\.mode\s*===\s*"navigate"/, "navigation requests should have an explicit offline policy");
assert.match(serviceWorker, /fetch\(request\)\.catch/, "navigation should use the network first");
assert.match(serviceWorker, /cache\.match\(OFFLINE_URL\)/, "offline navigation should use the cached offline page");
for (const privatePrefix of ["/api/", "/auth/", "/dashboard/", "/app/", "/admin/"]) {
  assert.ok(
    serviceWorker.includes(`url.pathname.startsWith("${privatePrefix}")`),
    `service worker must exclude private route prefix ${privatePrefix}`,
  );
}
assert.match(serviceWorker, /request\.destination/, "only static asset destinations should be cached");
assert.doesNotMatch(serviceWorker, /cache\.put\(request,\s*response\.clone\(\)\);\s*\}\)\s*\.catch/, "do not cache failed requests");

assert.match(bootstrap, /navigator\.serviceWorker\.register\("\/sw\.js"/, "PWA bootstrap should register the service worker");
assert.match(bootstrap, /beforeinstallprompt/, "Chromium install prompt should be supported");
assert.match(bootstrap, /Add to Home Screen/, "iOS manual install guidance should be present");
assert.match(rootRoute, /rel: "manifest", href: "\/manifest\.webmanifest"/, "root document should link the PWA manifest");
assert.match(rootRoute, /<PwaBootstrap \/>/, "PWA bootstrap should mount at the root");

assert.match(offlinePage, /not stored in this offline cache/i, "offline page should explain private data is not cached");
assert.match(offlinePage, /location\.reload\(\)/, "offline page should offer a retry control");

console.log("PWA safety checks: 15 assertions passed.");
