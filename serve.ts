// serve.ts — tiny static server for local play: serves game/ on :8080.
// Compatible with Bun, Deno and Node (uses node:http only).
//   bun serve.ts   |   deno run --allow-net --allow-read serve.ts   |   node serve.ts
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

const ROOT = join((import.meta as unknown as { dirname?: string; dir?: string }).dirname
  ?? (import.meta as unknown as { dir?: string }).dir ?? '.', 'game');
const PORT = 8080;
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};

createServer((req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const path = normalize(join(ROOT, rel));
    if (!path.startsWith(ROOT) || !existsSync(path) || statSync(path).isDirectory()) {
      res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream' });
    res.end(readFileSync(path));
  } catch {
    res.writeHead(500, { 'content-type': 'text/plain' }); res.end('error');
  }
}).listen(PORT, () => console.log(`STARWARD ATLAS at http://localhost:${PORT}/`));
