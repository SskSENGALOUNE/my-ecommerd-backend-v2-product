import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsInt,
  IsOptional,
  IsUUID,
  Min,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateProductDto {
  @ApiProperty({ description: "Product name", example: "Wireless Mouse" })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: "Stock keeping unit (unique)",
    example: "WM-001",
  })
  @IsNotEmpty()
  @IsString()
  sku: string;

  @ApiProperty({ description: "Unit price", example: 29.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({
    description: "Product description",
    example: "Ergonomic wireless mouse with USB receiver",
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Initial stock quantity", example: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({
    description: "Category ID to assign this product to",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
