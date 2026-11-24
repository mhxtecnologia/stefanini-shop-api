import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { PasswordHasher } from '@application/auth/ports/password-hasher';

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;

// Parâmetros recomendados pela OWASP para scrypt (N=2^14, r=8, p=1).
const N = 16_384;
const R = 8;
const P = 1;
const KEY_LENGTH = 64;
const MAX_MEM = 64 * 1024 * 1024;

/**
 * Hash com scrypt nativo do Node (sem dependência nativa extra). Formato autodescritivo
 * `scrypt$N$r$p$salt$hash`, para poder subir os parâmetros no futuro sem invalidar senhas antigas.
 */
@Injectable()
export class ScryptPasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await scrypt(plain, salt, KEY_LENGTH, { N, r: R, p: P, maxmem: MAX_MEM });
    return ['scrypt', N, R, P, salt.toString('base64url'), key.toString('base64url')].join('$');
  }

  async verify(plain: string, hashed: string): Promise<boolean> {
    const [algorithm, n, r, p, salt, key] = hashed.split('$');
    if (algorithm !== 'scrypt' || !salt || !key) return false;

    const expected = Buffer.from(key, 'base64url');
    const actual = await scrypt(plain, Buffer.from(salt, 'base64url'), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem: MAX_MEM,
    });
    return timingSafeEqual(actual, expected);
  }
}
