import { ApiProperty } from "@nestjs/swagger";
import { ProductVariant } from "../../../domain/variant/product-variant.entity";

export class VariantResponseDto {
  @ApiProperty({ example: "123e4567-e89b-12d3-a456-426614174000" })
  id: string;

  @ApiProperty({ example: "123e4567-e89b-12d3-a456-426614174000" })
  productId: string;

  @ApiProperty({
    nullable: true,
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  colorId: string | null;

  @ApiProperty({ nullable: true, example: "M" })
  size: string | null;

  @ApiProperty({ example: "TSHIRT-BLK-M" })
  sku: string;

  @ApiProperty({
    nullable: true,
    description: "Variant price; null inherits the product price",
    example: 19.99,
  })
  price: number | null;

  @ApiProperty({ example: 42 })
  stock: number;

  @ApiProperty({ example: "2026-01-05T10:30:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2026-01-05T12:45:00.000Z" })
  updatedAt: Date;

  static fromDomain(entity: ProductVariant): VariantResponseDto {
    const dto = new VariantResponseDto();
    dto.id = entity.id;
    dto.productId = entity.productId;
    dto.colorId = entity.colorId;
    dto.size = entity.size;
    dto.sku = entity.sku;
    dto.price = entity.price;
    dto.stock = entity.stock;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    return dto;
  }
}
