import { ApiProperty } from "@nestjs/swagger";
import { Color } from "../../../domain/color/color.entity";

export class ColorResponseDto {
  @ApiProperty({ example: "123e4567-e89b-12d3-a456-426614174000" })
  id: string;

  @ApiProperty({ example: "Midnight Black" })
  name: string;

  @ApiProperty({ example: "#000000" })
  hexCode: string;

  @ApiProperty({ example: "2026-01-05T10:30:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2026-01-05T12:45:00.000Z" })
  updatedAt: Date;

  static fromDomain(entity: Color): ColorResponseDto {
    const dto = new ColorResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.hexCode = entity.hexCode;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    return dto;
  }
}
