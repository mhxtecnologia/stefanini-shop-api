import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CartRepository } from '@domain/cart/repositories/cart.repository';
import { Cart, CartItem, Product } from '@domain/cart/entities/cart.entity';
import type { Prisma } from '../../../../generated/prisma';

const PRODUCT_FIELDS = {
  id: true,
  status: true,
  name: true,
  price: true,
  promotion: true,
  stock: true,
} as const;

type ProductRow = Prisma.ProductsGetPayload<{ select: typeof PRODUCT_FIELDS }>;
type ItemRow = Prisma.CartItemGetPayload<{
  include: { product: { select: typeof PRODUCT_FIELDS } };
}>;

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    status: row.status,
    name: row.name,
    price: Number(row.price),
    promotion: row.promotion ? Number(row.promotion) : null,
    stock: row.stock ?? null,
  };
}

function toItem(row: ItemRow): CartItem {
  return {
    id: row.id,
    cart_id: row.cart_id,
    product_id: row.product_id,
    product: toProduct(row.product),
    quantity: row.quantity,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

@Injectable()
export class CartPrismaRepository implements CartRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByClientId(clientId: number): Promise<Cart | null> {
    const cart = await this.prisma.cart.findUnique({
      where: { client_id: clientId },
      include: {
        items: {
          include: { product: { select: PRODUCT_FIELDS } },
          orderBy: { created_at: 'asc' },
        },
      },
    });
    if (!cart) return null;

    return {
      id: cart.id,
      client_id: cart.client_id,
      items: cart.items.map(toItem),
      created_at: cart.created_at,
      updated_at: cart.updated_at ?? null,
    };
  }

  async getOrCreateCart(clientId: number): Promise<Cart> {
    // client_id é unique: o upsert não cria carrinho duplicado em corrida.
    const cart = await this.prisma.cart.upsert({
      where: { client_id: clientId },
      create: { client_id: clientId },
      update: {},
    });
    return {
      id: cart.id,
      client_id: cart.client_id,
      items: [],
      created_at: cart.created_at,
      updated_at: cart.updated_at ?? null,
    };
  }

  async findCartItem(cartId: number, productId: number): Promise<CartItem | null> {
    const item = await this.prisma.cartItem.findUnique({
      where: { cart_id_product_id: { cart_id: cartId, product_id: productId } },
      include: { product: { select: PRODUCT_FIELDS } },
    });
    return item ? toItem(item) : null;
  }

  async setItemQuantity(cartId: number, productId: number, quantity: number): Promise<void> {
    await this.prisma.cartItem.upsert({
      where: { cart_id_product_id: { cart_id: cartId, product_id: productId } },
      create: { cart_id: cartId, product_id: productId, quantity },
      update: { quantity },
    });
  }

  async removeItemFromCart(itemId: number): Promise<void> {
    await this.prisma.cartItem.delete({ where: { id: itemId } });
  }
}
