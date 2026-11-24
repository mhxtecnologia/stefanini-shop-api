import { ScryptPasswordHasher } from '@infra/auth/services/scrypt-password-hasher';

describe('ScryptPasswordHasher', () => {
  const hasher = new ScryptPasswordHasher();

  it('verifies the original password and rejects others', async () => {
    const hashed = await hasher.hash('s3cret-password');

    await expect(hasher.verify('s3cret-password', hashed)).resolves.toBe(true);
    await expect(hasher.verify('S3cret-password', hashed)).resolves.toBe(false);
  });

  it('uses a random salt, so equal passwords get different hashes', async () => {
    const [a, b] = await Promise.all([hasher.hash('same'), hasher.hash('same')]);
    expect(a).not.toEqual(b);
    expect(a).toMatch(/^scrypt\$16384\$8\$1\$/);
  });

  it('rejects malformed hashes instead of throwing', async () => {
    await expect(hasher.verify('x', 'not-a-hash')).resolves.toBe(false);
  });
});
