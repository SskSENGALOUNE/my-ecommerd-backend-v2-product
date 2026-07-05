import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

export class ReserveStockItemDto {
  @ApiProperty({ description: "Product UUID", example: "prod-123" })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({ description: "Units to reserve", example: 2 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class ReserveStockDto {
  @ApiProperty({ type: [ReserveStockItemDto], description: "Lines to reserve" })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ReserveStockItemDto)
  items: ReserveStockItemDto[];
}
