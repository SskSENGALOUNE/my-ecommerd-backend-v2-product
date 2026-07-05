import {
  IsString,
  IsNumber,
  IsInt,
  IsOptional,
  IsBoolean,
  IsUUID,
  Min,
  ValidateIf,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateProductDto {
  @ApiPropertyOptional({
    description: "Product name",
    example: "Wireless Mouse",
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: "Stock keeping unit (unique)",
    example: "WM-001",
  })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiPropertyOptional({ description: "Unit price", example: 29.99 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({
    description: "Product description",
    example: "Ergonomic wireless mouse with USB receiver",
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Stock quantity", example: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({
    description: "Whether the product is active",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description:
      "Category ID to assign this product to. Send null to detach it from any category.",
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((o: UpdateProductDto) => o.categoryId !== null)
  @IsUUID()
  categoryId?: string | null;
}
