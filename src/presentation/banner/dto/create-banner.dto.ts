import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateBannerDto {
  @ApiProperty({ description: "Banner title", example: "Summer Sale" })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: "Image URL",
    example: "https://cdn.example.com/banners/summer.png",
  })
  @IsNotEmpty()
  @IsString()
  imageUrl: string;

  @ApiPropertyOptional({
    description: "Click-through URL (absolute or relative)",
    example: "/sale",
  })
  @IsOptional()
  @IsString()
  linkUrl?: string;

  @ApiPropertyOptional({
    description: "Whether the banner is active",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: "Display order", example: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
