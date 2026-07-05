import { ProductVariant as PrismaVariant, Prisma } from "@prisma/client";
import { ProductVariant } from "../../../domain/variant/product-variant.entity";

export class ProductVariantMapper {
  static toDomain(model: PrismaVariant): ProductVariant {
    return ProductVariant.reconstitute({
      id: model.id,
      productId: model.productId,
      colorId: model.colorId,
      size: model.size,
      sku: model.sku,
      price: model.price,
      stock: model.stock,
      createdAt: model.createdAt,
      createdBy: model.createdBy,
      updatedAt: model.updatedAt,
      updatedBy: model.updatedBy,
    });
  }

  static toCreateInput(
    entity: ProductVariant,
  ): Prisma.ProductVariantCreateInput {
    return {
      id: entity.id,
      product: { connect: { id: entity.productId } },
      color: entity.colorId ? { connect: { id: entity.colorId } } : undefined,
      size: entity.size,
      sku: entity.sku,
      price: entity.price,
      stock: entity.stock,
      createdBy: entity.createdBy,
      updatedBy: entity.updatedBy,
    };
  }

  static toUpdateInput(
    entity: ProductVariant,
  ): Prisma.ProductVariantUpdateInput {
    return {
      color: entity.colorId
        ? { connect: { id: entity.colorId } }
        : { disconnect: true },
      size: entity.size,
      sku: entity.sku,
      price: entity.price,
      stock: entity.stock,
      updatedBy: entity.updatedBy,
    };
  }
}
