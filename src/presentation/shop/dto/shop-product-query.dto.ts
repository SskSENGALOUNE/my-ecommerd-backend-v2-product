import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID } from "class-validator";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class ShopProductQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: "Filter by category ID", format: "uuid" })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ description: "Search by product name" })
  @IsOptional()
  @IsString()
  search?: string;
}
