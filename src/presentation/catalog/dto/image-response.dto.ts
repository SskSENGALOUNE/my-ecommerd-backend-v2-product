import { ApiProperty } from "@nestjs/swagger";
import { ProductImage } from "../../../domain/image/product-image.entity";

export class ImageResponseDto {
  @ApiProperty({ example: "123e4567-e89b-12d3-a456-426614174000" })
  id: string;

  @ApiProperty({ example: "123e4567-e89b-12d3-a456-426614174000" })
  productId: string;

  @ApiProperty({
    example: "http://localhost:9000/product-images/products/…/x.png",
  })
  url: string;

  @ApiProperty({ nullable: true, example: "Front view" })
  alt: string | null;

  @ApiProperty({ example: true })
  isPrimary: boolean;

  @ApiProperty({ example: 0 })
  sortOrder: number;

  @ApiProperty({ example: "2026-01-05T10:30:00.000Z" })
  createdAt: Date;

  static fromDomain(entity: ProductImage): ImageResponseDto {
    const dto = new ImageResponseDto();
    dto.id = entity.id;
    dto.productId = entity.productId;
    dto.url = entity.url;
    dto.alt = entity.alt;
    dto.isPrimary = entity.isPrimary;
    dto.sortOrder = entity.sortOrder;
    dto.createdAt = entity.createdAt;
    return dto;
  }
}
