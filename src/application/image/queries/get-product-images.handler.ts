import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetProductImagesQuery } from "./get-product-images.query";
import type { IProductImageRepository } from "../../../domain/image/product-image.repository";
import { PRODUCT_IMAGE_REPOSITORY } from "../../../domain/image/product-image.repository";
import type { ProductImage } from "../../../domain/image/product-image.entity";

@QueryHandler(GetProductImagesQuery)
export class GetProductImagesHandler implements IQueryHandler<GetProductImagesQuery> {
  constructor(
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly images: IProductImageRepository,
  ) {}

  async execute(query: GetProductImagesQuery): Promise<ProductImage[]> {
    return this.images.findByProductId(query.productId);
  }
}
