import { Injectable } from '@nestjs/common';
import { ProductsRepository } from '@domain/products/repositories/products.repository';
import { ProductOutputDto, toProductOutput } from '@application/products/dtos/product-output.dto';

@Injectable()
export class ListActiveProductsUseCase {
  constructor(private readonly productsRepo: ProductsRepository) {}

  async execute(): Promise<ProductOutputDto[]> {
    const products = await this.productsRepo.findActiveProducts();
    return products.map(toProductOutput);
  }
}
