import {
  IsBooleanString,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiPropertyOptional } from "@nestjs/swagger";

/**
 * Multipart form fields that accompany the uploaded `file`. Values arrive as
 * strings; `isPrimary`/`sortOrder` are coerced by the pipe.
 *
 * NOTE: the binary `file` field is intentionally NOT declared here — it is
 * consumed by multer via `@UploadedFile()`, and including it as a DTO property
 * makes the global `forbidNonWhitelisted` ValidationPipe reject the request
 * ("property file should not exist"). It is documented via `@ApiBody` on the
 * controller instead.
 */
export class UploadImageDto {
  @ApiPropertyOptional({ description: "Alt text", example: "Front view" })
  @IsOptional()
  @IsString()
  alt?: string;

  @ApiPropertyOptional({
    description: "Mark as the primary image",
    example: "true",
  })
  @IsOptional()
  @IsBooleanString()
  isPrimary?: string;

  @ApiPropertyOptional({ description: "Sort order", example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
