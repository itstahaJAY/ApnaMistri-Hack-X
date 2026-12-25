import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

import { Refused } from './errors.mjs';

const MB = 1024 * 1024;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.ttf': 'font/ttf',
};
/** Pages run only their own files, and no other website can put them in a frame. */
const PAGE_RULES = {
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
};

async function readBody(request, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) throw new Refused('Too large', 413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function readJson(request, limit = MB) {
  const body = await readBody(request, limit);
  try {
    return JSON.parse(body.toString('utf8'));
  } catch {
    throw new Refused('Invalid JSON', 400);
  }
}

export async function readFormData(request, limit = 25 * MB) {
  const body = await readBody(request, limit);
  try {
    const headers = { 'Content-Type': request.headers['content-type'] ?? '' };
    return await new Response(body, { headers }).formData();
  } catch {
    throw new Refused('Invalid form', 400);
  }
}

export const sendJson = (response, status, body, headers = {}) =>
  response
    .writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    })
    .end(JSON.stringify(body));

export const sendImage = (response, { bytes, type }, cache) =>
  response
    .writeHead(200, {
      'Content-Type': type,
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
    })
    .end(bytes);

/** Sends `path` ("" is index.html) from `folder`. Only the file types of a page go out. */
export async function sendPage(response, folder, path) {
  const name = path || 'index.html';
  const type = TYPES[extname(name)];
  const isSafe = /^([\w-]+\/)?[\w-]+\.\w+$/.test(name);
  const file = new URL(name, folder);
  if (!isSafe || !type || !existsSync(file)) throw new Refused('Not found', 404);
  const body = await readFile(file);
  response
    .writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      ...(type === TYPES['.html'] && PAGE_RULES),
    })
    .end(body);
}

export const readCookie = (request, name) =>
  request.headers.cookie
    ?.split(/;\s*/)
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
