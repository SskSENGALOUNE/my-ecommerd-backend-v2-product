import { ApiProperty } from "@nestjs/swagger";
import { Category } from "../../../domain/category/category.entity";

export class CategoryResponseDto {
  @ApiProperty({
    description: "Unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({ description: "Category name", example: "Electronics" })
  name: string;

  @ApiProperty({ description: "URL-friendly slug", example: "electronics" })
  slug: string;

  @ApiProperty({
    description: "Category description",
    example: "Phones, laptops and gadgets",
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: "Parent category ID (null for a root category)",
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
  })
  parentId: string | null;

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

  static fromDomain(entity: Category): CategoryResponseDto {
    const dto = new CategoryResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.slug = entity.slug;
    dto.description = entity.description;
    dto.parentId = entity.parentId;
    dto.createdAt = entity.createdAt;
    dto.createdBy = entity.createdBy;
    dto.updatedAt = entity.updatedAt;
    dto.updatedBy = entity.updatedBy;
    return dto;
  }
}
