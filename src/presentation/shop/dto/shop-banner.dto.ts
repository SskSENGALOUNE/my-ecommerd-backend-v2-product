import { ApiProperty } from "@nestjs/swagger";
import { Banner } from "../../../domain/banner/banner.entity";

export class ShopBannerDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty() imageUrl: string;
  @ApiProperty({ nullable: true }) linkUrl: string | null;
  @ApiProperty() sortOrder: number;

  static fromDomain(entity: Banner): ShopBannerDto {
    const dto = new ShopBannerDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.imageUrl = entity.imageUrl;
    dto.linkUrl = entity.linkUrl;
    dto.sortOrder = entity.sortOrder;
    return dto;
  }
}
