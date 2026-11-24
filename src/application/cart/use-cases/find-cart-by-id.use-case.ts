import { Injectable } from '@nestjs/common';
import { CartRepository } from '@domain/cart/repositories/cart.repository';
import { FindCartResponseDto } from '@application/cart/dtos/find-cart-response.dto';
import { IFindCartById } from '@application/cart/interfaces/find-cart-by-id.interface';

/** Reais → centavos inteiros: somar float acumula erro (0,1 + 0,2 ≠ 0,3). */
const toCents = (value: number) => Math.round(value * 100);
const toReais = (cents: number) => cents / 100;

@Injectable()
export class FindCartByIdUseCase implements IFindCartById {
  constructor(private readonly cartRepository: CartRepository) {}

  async execute(clientId: number): Promise<FindCartResponseDto> {
    const cart = await this.cartRepository.findByClientId(clientId);
    // Cliente sem carrinho recebe um carrinho vazio, não um 404.
    if (!cart) return { id: null, client_id: clientId, items: [], total_cart_value: 0 };

    let totalCents = 0;
    const items = cart.items.map((item) => {
      // Preço promocional vale quando existe e é menor que o preço cheio.
      const { price, promotion } = item.product;
      const unitCents = toCents(promotion != null && promotion < price ? promotion : price);
      const lineCents = unitCents * item.quantity;
      totalCents += lineCents;

      return {
        id: item.id,
        product_id: item.product_id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: toReais(unitCents),
        total_price: toReais(lineCents),
      };
    });

    return {
      id: cart.id,
      client_id: cart.client_id,
      items,
      total_cart_value: toReais(totalCents),
    };
  }
}
