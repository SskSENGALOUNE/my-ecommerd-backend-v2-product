import { Category as PrismaCategory, Prisma } from "@prisma/client";
import { Category } from "../../../domain/category/category.entity";

/**
 * Translates between the Prisma persistence model and the Category domain
 * entity. Keeps Prisma types out of the domain and application layers.
 */
export class CategoryMapper {
  static toDomain(model: PrismaCategory): Category {
    return Category.reconstitute({
      id: model.id,
      name: model.name,
      slug: model.slug,
      description: model.description,
      parentId: model.parentId,
      createdAt: model.createdAt,
      createdBy: model.createdBy,
      updatedAt: model.updatedAt,
      updatedBy: model.updatedBy,
    });
  }

  static toCreateInput(entity: Category): Prisma.CategoryCreateInput {
    return {
      id: entity.id,
      name: entity.name,
      slug: entity.slug,
      description: entity.description,
      parent: entity.parentId
        ? { connect: { id: entity.parentId } }
        : undefined,
      createdBy: entity.createdBy,
      updatedBy: entity.updatedBy,
    };
  }

  static toUpdateInput(entity: Category): Prisma.CategoryUpdateInput {
    return {
      name: entity.name,
      slug: entity.slug,
      description: entity.description,
      parent: entity.parentId
        ? { connect: { id: entity.parentId } }
        : { disconnect: true },
      updatedBy: entity.updatedBy,
    };
  }
}
