import { Color as PrismaColor, Prisma } from "@prisma/client";
import { Color } from "../../../domain/color/color.entity";

export class ColorMapper {
  static toDomain(model: PrismaColor): Color {
    return Color.reconstitute({
      id: model.id,
      name: model.name,
      hexCode: model.hexCode,
      createdAt: model.createdAt,
      createdBy: model.createdBy,
      updatedAt: model.updatedAt,
      updatedBy: model.updatedBy,
    });
  }

  static toCreateInput(entity: Color): Prisma.ColorCreateInput {
    return {
      id: entity.id,
      name: entity.name,
      hexCode: entity.hexCode,
      createdBy: entity.createdBy,
      updatedBy: entity.updatedBy,
    };
  }

  static toUpdateInput(entity: Color): Prisma.ColorUpdateInput {
    return {
      name: entity.name,
      hexCode: entity.hexCode,
      updatedBy: entity.updatedBy,
    };
  }
}
