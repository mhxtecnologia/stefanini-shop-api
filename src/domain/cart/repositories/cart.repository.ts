import { Cart, CartItem } from '@domain/cart/entities/cart.entity';

export abstract class CartRepository {
  abstract findByClientId(clientId: number): Promise<Cart | null>;
  /** Idempotente: dois pedidos simultâneos do mesmo cliente resultam num único carrinho. */
  abstract getOrCreateCart(clientId: number): Promise<Cart>;
  abstract findCartItem(cartId: number, productId: number): Promise<CartItem | null>;
  /** Cria o item ou ajusta a quantidade, numa única operação (upsert). */
  abstract setItemQuantity(cartId: number, productId: number, quantity: number): Promise<void>;
  abstract removeItemFromCart(itemId: number): Promise<void>;
}
