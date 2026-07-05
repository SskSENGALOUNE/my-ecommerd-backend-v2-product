import { Banner as PrismaBanner, Prisma } from "@prisma/client";
import { Banner } from "../../../domain/banner/banner.entity";

export class BannerMapper {
  static toDomain(model: PrismaBanner): Banner {
    return Banner.reconstitute({
      id: model.id,
      title: model.title,
      imageUrl: model.imageUrl,
      linkUrl: model.linkUrl,
      isActive: model.isActive,
      sortOrder: model.sortOrder,
      createdAt: model.createdAt,
      createdBy: model.createdBy,
      updatedAt: model.updatedAt,
      updatedBy: model.updatedBy,
    });
  }

  static toCreateInput(entity: Banner): Prisma.BannerCreateInput {
    return {
      id: entity.id,
      title: entity.title,
      imageUrl: entity.imageUrl,
      linkUrl: entity.linkUrl,
      isActive: entity.isActive,
      sortOrder: entity.sortOrder,
      createdBy: entity.createdBy,
      updatedBy: entity.updatedBy,
    };
  }

  static toUpdateInput(entity: Banner): Prisma.BannerUpdateInput {
    return {
      title: entity.title,
      imageUrl: entity.imageUrl,
      linkUrl: entity.linkUrl,
      isActive: entity.isActive,
      sortOrder: entity.sortOrder,
      updatedBy: entity.updatedBy,
    };
  }
}
