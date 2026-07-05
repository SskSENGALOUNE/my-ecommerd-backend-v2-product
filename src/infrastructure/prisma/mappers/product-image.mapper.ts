import { ProductImage as PrismaImage, Prisma } from "@prisma/client";
import { ProductImage } from "../../../domain/image/product-image.entity";

export class ProductImageMapper {
  static toDomain(model: PrismaImage): ProductImage {
    return ProductImage.reconstitute({
      id: model.id,
      productId: model.productId,
      url: model.url,
      objectKey: model.objectKey,
      alt: model.alt,
      isPrimary: model.isPrimary,
      sortOrder: model.sortOrder,
      createdAt: model.createdAt,
      createdBy: model.createdBy,
      updatedAt: model.updatedAt,
      updatedBy: model.updatedBy,
    });
  }

  static toCreateInput(entity: ProductImage): Prisma.ProductImageCreateInput {
    return {
      id: entity.id,
      product: { connect: { id: entity.productId } },
      url: entity.url,
      objectKey: entity.objectKey,
      alt: entity.alt,
      isPrimary: entity.isPrimary,
      sortOrder: entity.sortOrder,
      createdBy: entity.createdBy,
      updatedBy: entity.updatedBy,
    };
  }
}
