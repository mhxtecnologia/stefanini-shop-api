import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma';
import { PrismaService } from '@infra/prisma/prisma.service';
import { Client } from '@domain/clients/entities/client.entity';
import {
  ClientsRepository,
  CreateClientData,
} from '@domain/clients/repositories/clients.repository';

@Injectable()
export class ClientsPrismaRepository implements ClientsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<Client | null> {
    return this.prisma.clients.findUnique({ where: { email } });
  }

  async create(data: CreateClientData): Promise<Client | null> {
    try {
      return await this.prisma.clients.create({ data });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return null;
      }
      throw error;
    }
  }
}
