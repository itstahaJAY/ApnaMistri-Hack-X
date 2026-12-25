import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password.normalize('NFKC'), salt, 32, COST);
  return `scrypt:${salt.toString('base64url')}:${key.toString('base64url')}`;
}

const nobody = hashPassword(randomBytes(16).toString('hex'));

/** Takes as long for an account that does not exist (`hash` is undefined) as for one that does. */
export async function verifyPassword(password, hash) {
  const [, salt, key] = (hash ?? (await nobody)).split(':');
  const given = await derive(
    password.normalize('NFKC'),
    Buffer.from(salt, 'base64url'),
    32,
    COST,
  );
  return timingSafeEqual(given, Buffer.from(key, 'base64url')) && hash !== undefined;
}
