import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateVariantDto {
  @ApiProperty({ description: "Variant SKU (unique)", example: "TSHIRT-BLK-M" })
  @IsNotEmpty()
  @IsString()
  sku: string;

  @ApiPropertyOptional({ description: "Color ID", format: "uuid" })
  @IsOptional()
  @IsUUID()
  colorId?: string;

  @ApiPropertyOptional({ description: "Size label", example: "M" })
  @IsOptional()
  @IsString()
  size?: string;

  @ApiPropertyOptional({
    description: "Price override (null/omit inherits product price)",
    example: 19.99,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ description: "Stock quantity", example: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;
}
