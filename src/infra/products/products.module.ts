import { Module } from '@nestjs/common';

import { FindProductByIdUseCase } from '@application/products/use-cases/find-product-by-id.use-case';
import { ListActiveProductsUseCase } from '@application/products/use-cases/list-active-products.use-case';
import { ProductsRepository } from '@domain/products/repositories/products.repository';
import { ProductsController } from '@infra/products/controllers/products.controller';
import { ProductsPrismaRepository } from '@infra/products/repositories/products-prisma.repository';

@Module({
  controllers: [ProductsController],
  providers: [
    FindProductByIdUseCase,
    ListActiveProductsUseCase,
    // Inversão de dependência: o caso de uso depende da abstração, o módulo escolhe o Prisma.
    { provide: ProductsRepository, useClass: ProductsPrismaRepository },
  ],
  exports: [ProductsRepository],
})
export class ProductsModule {}
