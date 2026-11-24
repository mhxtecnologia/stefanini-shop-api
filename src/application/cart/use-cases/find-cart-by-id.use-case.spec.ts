import { CartRepository } from '@domain/cart/repositories/cart.repository';
import { Cart } from '@domain/cart/entities/cart.entity';
import { FindCartByIdUseCase } from '@application/cart/use-cases/find-cart-by-id.use-case';

function item(id: number, price: number, promotion: number | null, quantity: number) {
  return {
    id,
    cart_id: 1,
    product_id: id,
    product: { id, status: true, name: `Product ${id}`, price, promotion, stock: null },
    quantity,
    created_at: new Date(),
    updated_at: new Date(),
  };
}

function setup(cart: Cart | null) {
  const repository = { findByClientId: jest.fn().mockResolvedValue(cart) };
  return new FindCartByIdUseCase(repository as unknown as CartRepository);
}

describe('FindCartByIdUseCase', () => {
  it('returns an empty cart for a client without one', async () => {
    await expect(setup(null).execute(42)).resolves.toEqual({
      id: null,
      client_id: 42,
      items: [],
      total_cart_value: 0,
    });
  });

  it('uses the promotional price only when it is lower', async () => {
    const cart = await setup({
      id: 1,
      client_id: 42,
      items: [item(1, 100, 80, 1), item(2, 100, 120, 1)],
      created_at: new Date(),
      updated_at: null,
    }).execute(42);

    expect(cart.items.map((i) => i.unit_price)).toEqual([80, 100]);
    expect(cart.total_cart_value).toBe(180);
  });

  it('sums in cents, without floating point drift', async () => {
    // Em float, 0.1 * 3 + 0.2 = 0.5000000000000001.
    const cart = await setup({
      id: 1,
      client_id: 42,
      items: [item(1, 0.1, null, 3), item(2, 0.2, null, 1)],
      created_at: new Date(),
      updated_at: null,
    }).execute(42);

    expect(cart.items[0].total_price).toBe(0.3);
    expect(cart.total_cart_value).toBe(0.5);
  });
});
