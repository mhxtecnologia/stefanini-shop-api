import { Injectable } from '@nestjs/common';
import { ProductsRepository } from '@domain/products/repositories/products.repository';
import { ProductOutputDto, toProductOutput } from '@application/products/dtos/product-output.dto';

@Injectable()
export class FindProductByIdUseCase {
  constructor(private readonly productsRepo: ProductsRepository) {}

  /** Produto inativo é tratado como inexistente para o cliente da loja. */
  async execute(id: number): Promise<ProductOutputDto | null> {
    const product = await this.productsRepo.findProductById(id);
    if (!product || !product.status) return null;
    return toProductOutput(product);
  }
}
