import { ConflictException, Injectable } from '@nestjs/common';
import { ClientsRepository } from '@domain/clients/repositories/clients.repository';
import { PasswordHasher } from '@application/auth/ports/password-hasher';
import { ClientProfileDto, RegisterClientDto } from '@application/auth/dtos/auth.dto';

@Injectable()
export class RegisterClientUseCase {
  constructor(
    private readonly clients: ClientsRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(dto: RegisterClientDto): Promise<ClientProfileDto> {
    const client = await this.clients.create({
      full_name: dto.full_name,
      display_name: dto.display_name,
      email: dto.email,
      password: await this.hasher.hash(dto.password),
    });
    // A unique do e-mail decide a corrida entre dois cadastros iguais.
    if (!client) throw new ConflictException('Email already registered');

    return {
      id: client.id,
      full_name: client.full_name,
      display_name: client.display_name,
      email: client.email,
    };
  }
}
