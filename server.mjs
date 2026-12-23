import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const files = new Map();
for (const [file, type] of Object.entries({
  'index.html': 'text/html',
  'style.css': 'text/css',
  'app.mjs': 'text/javascript',
  'library.mjs': 'text/javascript',
  'icons.svg': 'image/svg+xml',
  'sans.ttf': 'font/ttf',
})) {
  const path = file === 'index.html' ? '/' : '/' + file;
  files.set(path, {
    type,
    data: readFileSync(new URL('./public/' + file, import.meta.url)),
  });
}

createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const asset = files.get(request.url.split('?')[0]);
  if (!asset) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': asset.type,
    'Content-Security-Policy':
      "default-src 'self'; connect-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(asset.data);
}).listen(Number(process.env.PORT || 4173), '0.0.0.0');
