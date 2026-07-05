import { IsNotEmpty, IsString, Matches } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateColorDto {
  @ApiProperty({
    description: "Color name (unique)",
    example: "Midnight Black",
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: "Hex code #RRGGBB", example: "#000000" })
  @IsString()
  @Matches(/^#[0-9a-fA-F]{6}$/, {
    message: "hexCode must be a #RRGGBB hex string",
  })
  hexCode: string;
}
