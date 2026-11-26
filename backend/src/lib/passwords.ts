import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16_384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function derivePasswordHash(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS, (error, result) => {
      if (error) reject(error);
      else resolve(result as Buffer);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return {
    salt,
    hash: await derivePasswordHash(password, salt),
  };
}

export async function verifyPassword(password: string, salt: Buffer, expected: Buffer) {
  const actual = await derivePasswordHash(password, salt);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
