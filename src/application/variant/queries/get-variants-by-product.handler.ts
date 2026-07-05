import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetVariantsByProductQuery } from "./get-variants-by-product.query";
import type { IProductVariantRepository } from "../../../domain/variant/product-variant.repository";
import { PRODUCT_VARIANT_REPOSITORY } from "../../../domain/variant/product-variant.repository";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import type { ProductVariant } from "../../../domain/variant/product-variant.entity";
import { NotFoundDomainException } from "../../../domain/exceptions";

@QueryHandler(GetVariantsByProductQuery)
export class GetVariantsByProductHandler implements IQueryHandler<GetVariantsByProductQuery> {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly products: IProductRepository,
  ) {}

  async execute(query: GetVariantsByProductQuery): Promise<ProductVariant[]> {
    const product = await this.products.findById(query.productId);
    if (!product) {
      throw NotFoundDomainException.forResource("Product", query.productId);
    }
    return this.variants.findByProductId(query.productId);
  }
}
