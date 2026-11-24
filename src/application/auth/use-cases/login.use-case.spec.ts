import { UnauthorizedException } from '@nestjs/common';
import { ClientsRepository } from '@domain/clients/repositories/clients.repository';
import { AccessTokenIssuer } from '@application/auth/ports/access-token-issuer';
import { LoginUseCase } from '@application/auth/use-cases/login.use-case';
import { ScryptPasswordHasher } from '@infra/auth/services/scrypt-password-hasher';

const hasher = new ScryptPasswordHasher();

async function setup(options: { exists?: boolean; active?: boolean } = {}) {
  const client =
    options.exists === false
      ? null
      : {
          id: 1,
          status: options.active ?? true,
          email: 'ana@example.com',
          full_name: 'Ana Souza',
          display_name: 'Ana',
          password: await hasher.hash('correct-password'),
          created_at: new Date(),
        };
  const clients = { findByEmail: jest.fn().mockResolvedValue(client) };
  const tokens = { issue: jest.fn().mockResolvedValue('signed.jwt.token') };
  const useCase = new LoginUseCase(
    clients as unknown as ClientsRepository,
    hasher,
    tokens as unknown as AccessTokenIssuer,
  );
  return { useCase, tokens };
}

describe('LoginUseCase', () => {
  it('issues a token for valid credentials', async () => {
    const { useCase, tokens } = await setup();

    await expect(
      useCase.execute({ email: 'ana@example.com', password: 'correct-password' }),
    ).resolves.toEqual({ access_token: 'signed.jwt.token', token_type: 'Bearer' });
    expect(tokens.issue).toHaveBeenCalledWith({ sub: 1, email: 'ana@example.com' });
  });

  it.each([
    ['wrong password', {}, 'wrong-password'],
    ['unknown email', { exists: false }, 'correct-password'],
    ['inactive account', { active: false }, 'correct-password'],
  ])('rejects %s with the same generic error', async (_, options, password) => {
    const { useCase, tokens } = await setup(options);

    const attempt = useCase.execute({ email: 'ana@example.com', password });
    await expect(attempt).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(attempt).rejects.toThrow('Invalid email or password');
    expect(tokens.issue).not.toHaveBeenCalled();
  });
});
