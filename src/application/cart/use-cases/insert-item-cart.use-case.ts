import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CartRepository } from '@domain/cart/repositories/cart.repository';
import { ProductsRepository } from '@domain/products/repositories/products.repository';
import { IInsertItemCart } from '@application/cart/interfaces/insert-item-cart.interface';

/** Teto por item: evita carrinho com quantidades absurdas. */
export const MAX_QUANTITY_PER_ITEM = 99;

@Injectable()
export class InsertItemCartUseCase implements IInsertItemCart {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async execute(clientId: number, productId: number): Promise<void> {
    const product = await this.productsRepository.findProductById(productId);
    if (!product || !product.status) {
      throw new NotFoundException('Product not found or inactive');
    }

    const cart = await this.cartRepository.getOrCreateCart(clientId);
    const existing = await this.cartRepository.findCartItem(cart.id, productId);
    const quantity = (existing?.quantity ?? 0) + 1;

    // stock null = estoque ilimitado.
    if (product.stock != null && quantity > product.stock) {
      throw new BadRequestException(
        product.stock <= 0 ? 'Product out of stock' : 'Requested quantity exceeds available stock',
      );
    }
    if (quantity > MAX_QUANTITY_PER_ITEM) {
      throw new BadRequestException(`Maximum of ${MAX_QUANTITY_PER_ITEM} units per item`);
    }

    await this.cartRepository.setItemQuantity(cart.id, productId, quantity);
  }
}
