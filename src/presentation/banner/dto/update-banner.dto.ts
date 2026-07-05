import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateBannerDto {
  @ApiPropertyOptional({ description: "Banner title", example: "Summer Sale" })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: "Image URL" })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({
    description: "Click-through URL, absolute or relative (null to clear)",
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((o: UpdateBannerDto) => o.linkUrl !== null)
  @IsString()
  linkUrl?: string | null;

  @ApiPropertyOptional({ description: "Whether the banner is active" })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: "Display order", example: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
