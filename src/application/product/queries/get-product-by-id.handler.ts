import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetProductByIdQuery } from './get-product-by-id.query';
import type { IProductRepository } from '../../../domain/product/product.repository';
import { PRODUCT_REPOSITORY } from '../../../domain/product/product.repository';
import { Product } from '../../../domain/product/product.entity';
import { NotFoundDomainException } from '../../../domain/exceptions';

@QueryHandler(GetProductByIdQuery)
export class GetProductByIdHandler
  implements IQueryHandler<GetProductByIdQuery>
{
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
  ) {}

  async execute(query: GetProductByIdQuery): Promise<Product> {
    const result = await this.repository.findById(query.id);

    if (!result) {
      throw NotFoundDomainException.forResource('Product', query.id);
    }

    return result;
  }
}
