import { Client } from '@domain/clients/entities/client.entity';

export interface CreateClientData {
  full_name: string;
  display_name: string;
  email: string;
  password: string;
}

export abstract class ClientsRepository {
  abstract findByEmail(email: string): Promise<Client | null>;
  /** Devolve null quando o e-mail já existe (violação da unique). */
  abstract create(data: CreateClientData): Promise<Client | null>;
}
