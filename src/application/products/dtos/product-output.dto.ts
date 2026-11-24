import { ApiProperty } from '@nestjs/swagger';
import { ProductEntity } from '@domain/products/entities/products.entity';

export class ProductOutputDto {
  @ApiProperty({ example: 1 }) id: number;
  @ApiProperty({ example: 'Wireless Headphones' }) name: string;
  @ApiProperty({ example: 899.99, description: 'Price in BRL' }) price: number;
  @ApiProperty({ example: 799.99, nullable: true }) promotion: number | null;
  @ApiProperty({ nullable: true }) description: string | null;
  @ApiProperty({ nullable: true }) photo: string | null;
  @ApiProperty({ nullable: true, description: 'null = unlimited stock' }) stock: number | null;
  @ApiProperty({ nullable: true }) category_id: number | null;
}

export function toProductOutput(product: ProductEntity): ProductOutputDto {
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    promotion: product.promotion ?? null,
    description: product.description ?? null,
    photo: product.photo ?? null,
    stock: product.stock ?? null,
    category_id: product.category_id ?? null,
  };
}
