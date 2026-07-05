import { IsOptional, IsString, IsUUID, ValidateIf } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateCategoryDto {
  @ApiPropertyOptional({ description: "Category name", example: "Electronics" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: "URL-friendly slug (unique)",
    example: "electronics",
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({
    description: "Category description",
    example: "Phones, laptops and gadgets",
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description:
      "Parent category ID. Send null to move the category to the root level.",
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((o: UpdateCategoryDto) => o.parentId !== null)
  @IsUUID()
  parentId?: string | null;
}
