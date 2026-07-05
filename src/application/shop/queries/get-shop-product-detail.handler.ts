import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetShopProductDetailQuery } from "./get-shop-product-detail.query";
import { ShopProductDetail } from "./shop-product-detail";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import type { ICategoryRepository } from "../../../domain/category/category.repository";
import { CATEGORY_REPOSITORY } from "../../../domain/category/category.repository";
import type { IProductVariantRepository } from "../../../domain/variant/product-variant.repository";
import { PRODUCT_VARIANT_REPOSITORY } from "../../../domain/variant/product-variant.repository";
import type { IProductImageRepository } from "../../../domain/image/product-image.repository";
import { PRODUCT_IMAGE_REPOSITORY } from "../../../domain/image/product-image.repository";
import { NotFoundDomainException } from "../../../domain/exceptions";

@QueryHandler(GetShopProductDetailQuery)
export class GetShopProductDetailHandler implements IQueryHandler<GetShopProductDetailQuery> {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly products: IProductRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly images: IProductImageRepository,
  ) {}

  async execute(query: GetShopProductDetailQuery): Promise<ShopProductDetail> {
    const product = await this.products.findById(query.id);

    // Inactive products are invisible to the storefront — treat as not found.
    if (!product || !product.isActive) {
      throw NotFoundDomainException.forResource("Product", query.id);
    }

    const [category, variants, images] = await Promise.all([
      product.categoryId
        ? this.categories.findById(product.categoryId)
        : Promise.resolve(null),
      this.variants.findByProductId(product.id),
      this.images.findByProductId(product.id),
    ]);

    return { product, category, variants, images };
  }
}
