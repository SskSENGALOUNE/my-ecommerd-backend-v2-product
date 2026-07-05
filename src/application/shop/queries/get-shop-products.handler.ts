import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetShopProductsQuery } from "./get-shop-products.query";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import type { PaginatedResult } from "../../../domain/product/product.repository";
import type { Product } from "../../../domain/product/product.entity";

@QueryHandler(GetShopProductsQuery)
export class GetShopProductsHandler implements IQueryHandler<GetShopProductsQuery> {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly products: IProductRepository,
  ) {}

  async execute(
    query: GetShopProductsQuery,
  ): Promise<PaginatedResult<Product>> {
    return this.products.findActivePaginated({
      skip: query.skip,
      take: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      categoryId: query.categoryId,
      search: query.search,
    });
  }
}
