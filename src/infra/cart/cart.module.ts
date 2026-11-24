import { Module } from '@nestjs/common';

import { FindCartByIdUseCase } from '@application/cart/use-cases/find-cart-by-id.use-case';
import { InsertItemCartUseCase } from '@application/cart/use-cases/insert-item-cart.use-case';
import { RemoveItemCartUseCase } from '@application/cart/use-cases/remove-item-cart.use-case';
import { CartRepository } from '@domain/cart/repositories/cart.repository';
import { AuthModule } from '@infra/auth/auth.module';
import { CartController } from '@infra/cart/controllers/cart.controller';
import { CartPrismaRepository } from '@infra/cart/repositories/cart.prisma.repository';
import { ProductsModule } from '@infra/products/products.module';

@Module({
  imports: [AuthModule, ProductsModule],
  controllers: [CartController],
  providers: [
    FindCartByIdUseCase,
    InsertItemCartUseCase,
    RemoveItemCartUseCase,
    { provide: CartRepository, useClass: CartPrismaRepository },
  ],
})
export class CartModule {}
