// Local preview server for BargainBeacon's app/ folder (Node 22, standard library only).
// `node serve.ts` serves app/ at http://localhost:8080; pass `--port <n>` for another port.
// It only serves files inside app/, sends the MIME types a browser needs, and is a
// development convenience, not a production web server.

import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = resolve(fileURLToPath(new URL("./app", import.meta.url)));

const args = process.argv.slice(2);
const portFlag = args.indexOf("--port");
const port = portFlag !== -1 ? Number(args[portFlag + 1]) : 8080;
if (!Number.isInteger(port) || port <= 0 || port >= 65536) {
  console.error("usage: node serve.ts [--port <1-65535>]");
  process.exit(1);
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

createServer((req, res) => {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "content-type": "text/plain" }).end("bad request");
    return;
  }
  if (pathname.endsWith("/")) pathname += "index.html";

  const target = resolve(join(appRoot, normalize(pathname)));
  if (target !== appRoot && !target.startsWith(appRoot + sep)) {
    res.writeHead(403, { "content-type": "text/plain" }).end("forbidden");
    return;
  }

  let size: number;
  try {
    const stats = statSync(target);
    if (!stats.isFile()) throw new Error("not a file");
    size = stats.size;
  } catch {
    res.writeHead(404, { "content-type": "text/plain" }).end("not found");
    return;
  }

  res.writeHead(200, {
    "content-type": MIME_TYPES[extname(target).toLowerCase()] ?? "application/octet-stream",
    "content-length": size,
    "cache-control": "no-store",
  });
  createReadStream(target).pipe(res);
}).listen(port, "127.0.0.1", () => {
  console.log(`BargainBeacon preview: http://localhost:${port}`);
});
