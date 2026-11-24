import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { FindCartResponseDto } from '@application/cart/dtos/find-cart-response.dto';
import { InsertItemCartDto } from '@application/cart/dtos/insert-item-cart.dto';
import { FindCartByIdUseCase } from '@application/cart/use-cases/find-cart-by-id.use-case';
import { InsertItemCartUseCase } from '@application/cart/use-cases/insert-item-cart.use-case';
import { RemoveItemCartUseCase } from '@application/cart/use-cases/remove-item-cart.use-case';
import { JwtAuthGuard } from '@infra/auth/jwt-auth.guard';
import { CurrentUser } from '@infra/auth/user.decorator';

/** O dono do carrinho vem sempre do token, nunca do corpo da requisição. */
@ApiTags('Cart')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@UseGuards(JwtAuthGuard)
@Controller('api/cart')
export class CartController {
  constructor(
    private readonly findCart: FindCartByIdUseCase,
    private readonly insertItem: InsertItemCartUseCase,
    private readonly removeItem: RemoveItemCartUseCase,
  ) {}

  @Get()
  @ApiOkResponse({ type: FindCartResponseDto })
  async get(@CurrentUser('sub') clientId: number): Promise<{ cart: FindCartResponseDto }> {
    return { cart: await this.findCart.execute(clientId) };
  }

  @Post('items')
  @ApiOkResponse({ type: FindCartResponseDto, description: 'Updated cart' })
  @ApiBadRequestResponse({ description: 'Out of stock or quantity limit reached' })
  @ApiNotFoundResponse({ description: 'Product not found or inactive' })
  @HttpCode(HttpStatus.OK)
  async add(
    @CurrentUser('sub') clientId: number,
    @Body() { product_id }: InsertItemCartDto,
  ): Promise<{ cart: FindCartResponseDto }> {
    await this.insertItem.execute(clientId, product_id);
    // Devolve o carrinho atualizado: o front não precisa de uma segunda requisição.
    return { cart: await this.findCart.execute(clientId) };
  }

  @Delete('items/:productId')
  @ApiOkResponse({ type: FindCartResponseDto, description: 'Updated cart' })
  @ApiNotFoundResponse({ description: 'Cart or item not found' })
  async remove(
    @CurrentUser('sub') clientId: number,
    @Param('productId', ParseIntPipe) productId: number,
  ): Promise<{ cart: FindCartResponseDto }> {
    await this.removeItem.execute(clientId, productId);
    return { cart: await this.findCart.execute(clientId) };
  }
}
