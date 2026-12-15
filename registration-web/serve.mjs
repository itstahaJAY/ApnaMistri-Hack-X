/**
 * Shows the registration page on this computer and on phones in the same Wi-Fi, for demos.
 * It only hands out the files of the page and receives nothing. Start: npm run registration
 */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';

/** The app opens this port too, see src/utils/openRegistration.ts. */
const PORT = 8090;
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/language.js': ['language.js', 'text/javascript; charset=utf-8'],
  '/script.js': ['script.js', 'text/javascript; charset=utf-8'],
  '/assets/header-texture.jpg': ['assets/header-texture.jpg', 'image/jpeg'],
  '/assets/parchment-bg.jpg': ['assets/parchment-bg.jpg', 'image/jpeg'],
  '/assets/InterTight_400Regular.ttf': ['assets/InterTight_400Regular.ttf', 'font/ttf'],
  '/assets/InterTight_600SemiBold.ttf': ['assets/InterTight_600SemiBold.ttf', 'font/ttf'],
  '/assets/InterTight_700Bold.ttf': ['assets/InterTight_700Bold.ttf', 'font/ttf'],
};

const server = createServer(async (request, response) => {
  const file = FILES[new URL(request.url, 'http://localhost').pathname];
  if (request.method !== 'GET' || !file) {
    response.writeHead(404).end();
    return;
  }
  const [name, type] = file;
  const body = await readFile(new URL(name, import.meta.url));
  response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(body);
});

server.on('error', (error) => {
  console.error(
    error.code === 'EADDRINUSE'
      ? `Port ${PORT} is already in use. The registration page is probably running already.`
      : error,
  );
  process.exit(1);
});
server.listen(PORT, () => {
  console.log('Registration page is running:');
  console.log(`  This computer: http://localhost:${PORT}`);
  for (const { address, family, internal } of Object.values(networkInterfaces()).flat()) {
    if (family === 'IPv4' && !internal) console.log(`  Phone (same Wi-Fi): http://${address}:${PORT}`);
  }
});
