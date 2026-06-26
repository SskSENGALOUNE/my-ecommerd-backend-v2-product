import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetAllProductsQuery } from './get-all-products.query';
import type { IProductRepository } from '../../../domain/product/product.repository';
import { PRODUCT_REPOSITORY } from '../../../domain/product/product.repository';
import type { PaginatedResult } from '../../../domain/product/product.repository';
import type { Product } from '../../../domain/product/product.entity';

@QueryHandler(GetAllProductsQuery)
export class GetAllProductsHandler
  implements IQueryHandler<GetAllProductsQuery>
{
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
  ) {}

  async execute(query: GetAllProductsQuery): Promise<PaginatedResult<Product>> {
    return this.repository.findPaginated({
      skip: query.skip,
      take: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });
  }
}
