import { Injectable, NotFoundException } from '@nestjs/common';
import { CartRepository } from '@domain/cart/repositories/cart.repository';
import { IRemoveItemCart } from '@application/cart/interfaces/remove-item-cart.interface';

@Injectable()
export class RemoveItemCartUseCase implements IRemoveItemCart {
  constructor(private readonly cartRepository: CartRepository) {}

  async execute(clientId: number, productId: number): Promise<void> {
    const cart = await this.cartRepository.findByClientId(clientId);
    if (!cart) throw new NotFoundException('Cart not found');

    const cartItem = await this.cartRepository.findCartItem(cart.id, productId);
    if (!cartItem) throw new NotFoundException('Item not found in cart');

    await this.cartRepository.removeItemFromCart(cartItem.id);
  }
}
