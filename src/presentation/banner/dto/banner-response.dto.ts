import { ApiProperty } from "@nestjs/swagger";
import { Banner } from "../../../domain/banner/banner.entity";

export class BannerResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty() imageUrl: string;
  @ApiProperty({ nullable: true }) linkUrl: string | null;
  @ApiProperty() isActive: boolean;
  @ApiProperty() sortOrder: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  static fromDomain(entity: Banner): BannerResponseDto {
    const dto = new BannerResponseDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.imageUrl = entity.imageUrl;
    dto.linkUrl = entity.linkUrl;
    dto.isActive = entity.isActive;
    dto.sortOrder = entity.sortOrder;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    return dto;
  }
}
