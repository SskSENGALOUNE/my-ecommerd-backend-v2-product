import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateIf,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateVariantDto {
  @ApiPropertyOptional({
    description: "Color ID (null to detach)",
    format: "uuid",
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((o: UpdateVariantDto) => o.colorId !== null)
  @IsUUID()
  colorId?: string | null;

  @ApiPropertyOptional({ description: "Size label", example: "L" })
  @IsOptional()
  @IsString()
  size?: string;

  @ApiPropertyOptional({
    description: "Variant SKU (unique)",
    example: "TSHIRT-BLK-L",
  })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiPropertyOptional({
    description: "Price override (null inherits product price)",
    example: 21.99,
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((o: UpdateVariantDto) => o.price !== null)
  @IsNumber()
  @Min(0)
  price?: number | null;

  @ApiPropertyOptional({ description: "Stock quantity", example: 80 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;
}
