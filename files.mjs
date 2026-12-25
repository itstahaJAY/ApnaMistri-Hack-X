/**
 * The photos people send. They are kept in folders for now; on Azure this file is the only one that
 * has to change, to Blob Storage.
 */
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Refused } from './errors.mjs';

/** `document` holds CNIC photos. Only the admin routes may read it. */
const FOLDERS = { chat: 'photos', profile: 'profile-photos', document: 'documents' };
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** Looks at the file itself: its name and the type the sender claims can be anything. */
function imageType(bytes) {
  const starts = (text, at = 0) => bytes.toString('latin1', at, at + text.length) === text;
  if (starts('\xff\xd8\xff')) return 'jpg';
  if (starts('\x89PNG\r\n\x1a\n')) return 'png';
  if (starts('RIFF') && starts('WEBP', 8)) return 'webp';
  return null;
}

export function openFiles(dataDir) {
  const pathOf = (kind, name) => {
    if (!/^[\w-]+\.(jpg|png|webp)$/.test(name)) throw new Refused('Photo not found', 404);
    return join(dataDir, FOLDERS[kind], name);
  };
  return {
    /** Saves an image under a name nobody can guess, and returns that name. */
    async save(kind, bytes) {
      const type = imageType(bytes);
      if (!type) throw new Refused('Choose a JPG, PNG or WebP photo', 400);
      if (bytes.length > MAX_IMAGE_BYTES) throw new Refused('This photo is too large', 413);
      const name = `${randomUUID()}.${type}`;
      await mkdir(join(dataDir, FOLDERS[kind]), { recursive: true });
      await writeFile(pathOf(kind, name), bytes);
      return name;
    },
    async read(kind, name) {
      try {
        return { bytes: await readFile(pathOf(kind, name)), type: TYPES[name.split('.')[1]] };
      } catch (error) {
        if (error.code === 'ENOENT') throw new Refused('Photo not found', 404);
        throw error;
      }
    },
    async remove(kind, name) {
      if (name) await rm(pathOf(kind, name), { force: true });
    },
  };
}
