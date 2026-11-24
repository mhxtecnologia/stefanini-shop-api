import { Controller, Get, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { ProductOutputDto } from '@application/products/dtos/product-output.dto';
import { FindProductByIdUseCase } from '@application/products/use-cases/find-product-by-id.use-case';
import { ListActiveProductsUseCase } from '@application/products/use-cases/list-active-products.use-case';

@ApiTags('Products')
@Controller('api/products')
export class ProductsController {
  constructor(
    private readonly findProductById: FindProductByIdUseCase,
    private readonly listActiveProducts: ListActiveProductsUseCase,
  ) {}

  @Get()
  @ApiOkResponse({ type: ProductOutputDto, isArray: true })
  async list(): Promise<{ products: ProductOutputDto[] }> {
    return { products: await this.listActiveProducts.execute() };
  }

  @Get(':id')
  @ApiOkResponse({ type: ProductOutputDto })
  @ApiNotFoundResponse({ description: 'Product not found or inactive' })
  async findById(@Param('id', ParseIntPipe) id: number): Promise<{ product: ProductOutputDto }> {
    const product = await this.findProductById.execute(id);
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return { product };
  }
}
