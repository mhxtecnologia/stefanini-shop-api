import { Global, Module } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';

/** Uma única instância do PrismaClient (um pool de conexões) para a aplicação inteira. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
