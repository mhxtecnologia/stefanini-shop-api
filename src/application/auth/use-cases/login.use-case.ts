import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ClientsRepository } from '@domain/clients/repositories/clients.repository';
import { PasswordHasher } from '@application/auth/ports/password-hasher';
import { AccessTokenIssuer } from '@application/auth/ports/access-token-issuer';
import { AccessTokenDto, LoginDto } from '@application/auth/dtos/auth.dto';

/**
 * Hash de uma senha qualquer, verificado quando o e-mail não existe: o tempo de resposta fica
 * igual nos dois casos e não revela quais e-mails estão cadastrados.
 */
const DUMMY_HASH =
  'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly clients: ClientsRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: AccessTokenIssuer,
  ) {}

  async execute(dto: LoginDto): Promise<AccessTokenDto> {
    const client = await this.clients.findByEmail(dto.email);
    const valid = await this.hasher.verify(dto.password, client?.password ?? DUMMY_HASH);

    // Mesma mensagem para e-mail inexistente, senha errada e conta inativa.
    if (!client || !valid || !client.status) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const access_token = await this.tokens.issue({ sub: client.id, email: client.email });
    return { access_token, token_type: 'Bearer' };
  }
}
