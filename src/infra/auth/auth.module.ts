import { Body, Controller, HttpCode, HttpStatus, Module, Post } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import {
  ApiConflictResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import {
  AccessTokenDto,
  ClientProfileDto,
  LoginDto,
  RegisterClientDto,
} from '@application/auth/dtos/auth.dto';
import { AccessTokenIssuer } from '@application/auth/ports/access-token-issuer';
import { PasswordHasher } from '@application/auth/ports/password-hasher';
import { LoginUseCase } from '@application/auth/use-cases/login.use-case';
import { RegisterClientUseCase } from '@application/auth/use-cases/register-client.use-case';
import { ClientsRepository } from '@domain/clients/repositories/clients.repository';
import { JwtAuthGuard } from '@infra/auth/jwt-auth.guard';
import { JwtAccessTokenIssuer } from '@infra/auth/services/jwt-access-token-issuer';
import { ScryptPasswordHasher } from '@infra/auth/services/scrypt-password-hasher';
import { ClientsPrismaRepository } from '@infra/clients/repositories/clients-prisma.repository';

@ApiTags('Auth')
@Controller('api/auth')
// Limite mais apertado que o global: 10 tentativas por minuto contra força bruta.
@Throttle({ default: { ttl: 60_000, limit: 10 } })
export class AuthController {
  constructor(
    private readonly registerClient: RegisterClientUseCase,
    private readonly login: LoginUseCase,
  ) {}

  @Post('register')
  @ApiOkResponse({ type: ClientProfileDto })
  @ApiConflictResponse({ description: 'Email already registered' })
  register(@Body() dto: RegisterClientDto): Promise<ClientProfileDto> {
    return this.registerClient.execute(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: AccessTokenDto })
  @ApiUnauthorizedResponse({ description: 'Invalid email or password' })
  signIn(@Body() dto: LoginDto): Promise<AccessTokenDto> {
    return this.login.execute(dto);
  }
}

@Module({
  imports: [
    // registerAsync: o segredo é lido depois que o ConfigModule carregou o .env.
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          algorithm: 'HS256',
          // Em segundos; token sem expiração nunca é emitido, nem em desenvolvimento.
          expiresIn: Number(config.get('JWT_EXPIRES_IN_SECONDS', 3600)),
        },
        verifyOptions: { algorithms: ['HS256'] },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    RegisterClientUseCase,
    LoginUseCase,
    JwtAuthGuard,
    { provide: ClientsRepository, useClass: ClientsPrismaRepository },
    { provide: PasswordHasher, useClass: ScryptPasswordHasher },
    { provide: AccessTokenIssuer, useClass: JwtAccessTokenIssuer },
  ],
  exports: [JwtModule, JwtAuthGuard, PasswordHasher],
})
export class AuthModule {}
