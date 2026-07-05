import { ApiProperty } from "@nestjs/swagger";
import { Product } from "../../../domain/product/product.entity";

export class ProductResponseDto {
  @ApiProperty({
    description: "Unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({ description: "Product name", example: "Wireless Mouse" })
  name: string;

  @ApiProperty({
    description: "Product description",
    example: "Ergonomic wireless mouse with USB receiver",
    nullable: true,
  })
  description: string | null;

  @ApiProperty({ description: "Stock keeping unit", example: "WM-001" })
  sku: string;

  @ApiProperty({ description: "Unit price", example: 29.99 })
  price: number;

  @ApiProperty({ description: "Stock quantity", example: 100 })
  stock: number;

  @ApiProperty({ description: "Whether the product is active", example: true })
  isActive: boolean;

  @ApiProperty({
    description: "Assigned category ID (null if uncategorized)",
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
  })
  categoryId: string | null;

  @ApiProperty({
    description: "Creation timestamp",
    example: "2026-01-05T10:30:00.000Z",
  })
  createdAt: Date;

  @ApiProperty({
    description: "User ID who created this record",
    example: "user-123",
  })
  createdBy: string;

  @ApiProperty({
    description: "Last update timestamp",
    example: "2026-01-05T12:45:00.000Z",
  })
  updatedAt: Date;

  @ApiProperty({
    description: "User ID who last updated this record",
    example: "user-456",
  })
  updatedBy: string;

  static fromDomain(entity: Product): ProductResponseDto {
    const dto = new ProductResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.description = entity.description;
    dto.sku = entity.sku;
    dto.price = entity.price;
    dto.stock = entity.stock;
    dto.isActive = entity.isActive;
    dto.categoryId = entity.categoryId;
    dto.createdAt = entity.createdAt;
    dto.createdBy = entity.createdBy;
    dto.updatedAt = entity.updatedAt;
    dto.updatedBy = entity.updatedBy;
    return dto;
  }
}
