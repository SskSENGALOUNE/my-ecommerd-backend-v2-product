import { ApiProperty } from "@nestjs/swagger";
import { Category } from "../../../domain/category/category.entity";

export class ShopCategoryDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty() slug: string;
  @ApiProperty({ nullable: true }) parentId: string | null;

  static fromDomain(entity: Category): ShopCategoryDto {
    const dto = new ShopCategoryDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.slug = entity.slug;
    dto.parentId = entity.parentId;
    return dto;
  }
}
