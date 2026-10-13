import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';

const test = process.argv.includes('--test');
const root = path.resolve(test ? 'apps/web/dist-test' : 'apps/web/dist');
const port = Number(process.env.PORT || (test ? 4322 : 4321));
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
};
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const reference = url.pathname.startsWith('/_reference/');
      const base = reference ? path.resolve('reference') : root;
      let file = path.resolve(
        base,
        '.' +
          decodeURIComponent(reference ? url.pathname.slice('/_reference'.length) : url.pathname),
      );
      if (!file.startsWith(base + path.sep) && file !== base) {
        res.writeHead(403);
        res.end();
        return;
      }
      let status = 200;
      try {
        if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html');
      } catch {
        file = path.join(root, '404.html');
        status = 404;
      }
      const data = await fs.readFile(file);
      res.writeHead(status, {
        'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "frame-ancestors 'none'",
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  })
  .listen(port, '127.0.0.1', () => console.log('Static built site: http://127.0.0.1:' + port));
