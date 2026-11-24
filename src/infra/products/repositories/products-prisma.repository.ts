import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { ProductsRepository } from '@domain/products/repositories/products.repository';
import { ProductEntity } from '@domain/products/entities/products.entity';
import type { Products } from '../../../../generated/prisma';

/** Converte a linha do Prisma (Decimal) para a entidade de domínio (number). */
function toEntity(row: Products): ProductEntity {
  return {
    id: row.id,
    status: row.status,
    name: row.name,
    price: Number(row.price),
    promotion: row.promotion ? Number(row.promotion) : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    category_id: row.category_id,
    photo: row.photo,
    description: row.description,
    stock: row.stock,
  };
}

@Injectable()
export class ProductsPrismaRepository implements ProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findProductById(id: number): Promise<ProductEntity | null> {
    const row = await this.prisma.products.findUnique({ where: { id } });
    return row ? toEntity(row) : null;
  }

  async findActiveProducts(): Promise<ProductEntity[]> {
    // Usa o índice em status; o catálogo de demonstração é pequeno, sem paginação.
    const rows = await this.prisma.products.findMany({
      where: { status: true },
      orderBy: { created_at: 'desc' },
      take: 100,
    });
    return rows.map(toEntity);
  }
}
