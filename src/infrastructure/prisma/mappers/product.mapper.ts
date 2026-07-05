import { Product as PrismaProduct, Prisma } from "@prisma/client";
import { Product } from "../../../domain/product/product.entity";

/**
 * Translates between the Prisma persistence model and the Product domain
 * entity. Keeps Prisma types out of the domain and application layers.
 */
export class ProductMapper {
  static toDomain(model: PrismaProduct): Product {
    return Product.reconstitute({
      id: model.id,
      name: model.name,
      description: model.description,
      sku: model.sku,
      price: model.price,
      stock: model.stock,
      isActive: model.isActive,
      categoryId: model.categoryId,
      createdAt: model.createdAt,
      createdBy: model.createdBy,
      updatedAt: model.updatedAt,
      updatedBy: model.updatedBy,
    });
  }

  static toCreateInput(entity: Product): Prisma.ProductCreateInput {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      sku: entity.sku,
      price: entity.price,
      stock: entity.stock,
      isActive: entity.isActive,
      category: entity.categoryId
        ? { connect: { id: entity.categoryId } }
        : undefined,
      createdBy: entity.createdBy,
      updatedBy: entity.updatedBy,
    };
  }

  static toUpdateInput(entity: Product): Prisma.ProductUpdateInput {
    return {
      name: entity.name,
      description: entity.description,
      sku: entity.sku,
      price: entity.price,
      stock: entity.stock,
      isActive: entity.isActive,
      category: entity.categoryId
        ? { connect: { id: entity.categoryId } }
        : { disconnect: true },
      updatedBy: entity.updatedBy,
    };
  }
}
