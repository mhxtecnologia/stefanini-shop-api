import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CartRepository } from '@domain/cart/repositories/cart.repository';
import { ProductsRepository } from '@domain/products/repositories/products.repository';
import { ProductEntity } from '@domain/products/entities/products.entity';
import {
  InsertItemCartUseCase,
  MAX_QUANTITY_PER_ITEM,
} from '@application/cart/use-cases/insert-item-cart.use-case';

const product = (overrides: Partial<ProductEntity> = {}): ProductEntity => ({
  id: 7,
  status: true,
  name: 'Keyboard',
  price: 459,
  created_at: new Date(),
  stock: null,
  ...overrides,
});

function setup(productRow: ProductEntity | null, currentQuantity?: number) {
  const cartRepository = {
    getOrCreateCart: jest.fn().mockResolvedValue({ id: 1, client_id: 42, items: [] }),
    findCartItem: jest
      .fn()
      .mockResolvedValue(currentQuantity ? { id: 3, quantity: currentQuantity } : null),
    setItemQuantity: jest.fn(),
  };
  const productsRepository = { findProductById: jest.fn().mockResolvedValue(productRow) };
  const useCase = new InsertItemCartUseCase(
    cartRepository as unknown as CartRepository,
    productsRepository as unknown as ProductsRepository,
  );
  return { useCase, cartRepository };
}

describe('InsertItemCartUseCase', () => {
  it('adds a new product with quantity 1', async () => {
    const { useCase, cartRepository } = setup(product());

    await useCase.execute(42, 7);

    expect(cartRepository.getOrCreateCart).toHaveBeenCalledWith(42);
    expect(cartRepository.setItemQuantity).toHaveBeenCalledWith(1, 7, 1);
  });

  it('increments the quantity of a product already in the cart', async () => {
    const { useCase, cartRepository } = setup(product(), 2);

    await useCase.execute(42, 7);

    expect(cartRepository.setItemQuantity).toHaveBeenCalledWith(1, 7, 3);
  });

  it.each([null, product({ status: false })])(
    'rejects missing or inactive product',
    async (row) => {
      const { useCase, cartRepository } = setup(row);

      await expect(useCase.execute(42, 7)).rejects.toBeInstanceOf(NotFoundException);
      expect(cartRepository.getOrCreateCart).not.toHaveBeenCalled();
    },
  );

  it('rejects a product out of stock', async () => {
    const { useCase } = setup(product({ stock: 0 }));

    await expect(useCase.execute(42, 7)).rejects.toThrow('Product out of stock');
  });

  it('rejects going above the available stock', async () => {
    const { useCase, cartRepository } = setup(product({ stock: 3 }), 3);

    await expect(useCase.execute(42, 7)).rejects.toBeInstanceOf(BadRequestException);
    expect(cartRepository.setItemQuantity).not.toHaveBeenCalled();
  });

  it('caps the quantity per item even with unlimited stock', async () => {
    const { useCase } = setup(product({ stock: null }), MAX_QUANTITY_PER_ITEM);

    await expect(useCase.execute(42, 7)).rejects.toBeInstanceOf(BadRequestException);
  });
});
