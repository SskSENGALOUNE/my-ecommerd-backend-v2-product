import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ConfigService } from "@nestjs/config";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { UploadImageDto } from "./dto/upload-image.dto";
import { ImageResponseDto } from "./dto/image-response.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { UserRole } from "../../domain/auth/user-role.enum";
import { ProductImage } from "../../domain/image/product-image.entity";
import { DomainValidationException } from "../../domain/exceptions";
import type { AppConfig } from "../../config/app.config";
import {
  AddProductImageCommand,
  DeleteProductImageCommand,
} from "../../application/image/commands";
import { GetProductImagesQuery } from "../../application/image/queries";

/** Minimal shape of a multer upload — avoids a hard @types/multer dependency. */
interface UploadedImageFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@ApiTags("images")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiParam({ name: "productId", description: "Product UUID", type: "string" })
@Controller({ path: "products/:productId/images", version: "1" })
export class ImageController {
  private readonly maxBytes: number;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    config: ConfigService,
  ) {
    this.maxBytes = config.get<AppConfig>("app")!.minio.maxBytes;
  }

  @Get()
  @ApiOperation({ summary: "List images of a product" })
  @ApiResponse({ status: 200, type: [ImageResponseDto] })
  async findAll(
    @Param("productId") productId: string,
  ): Promise<ImageResponseDto[]> {
    const images = await this.queryBus.execute<
      GetProductImagesQuery,
      ProductImage[]
    >(new GetProductImagesQuery(productId));
    return images.map(ImageResponseDto.fromDomain);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor("file"))
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      required: ["file"],
      properties: {
        file: { type: "string", format: "binary" },
        alt: { type: "string" },
        isPrimary: { type: "boolean" },
        sortOrder: { type: "integer" },
      },
    },
  })
  @ApiOperation({ summary: "Upload a product image (multipart)" })
  @ApiResponse({ status: 201, type: ImageResponseDto })
  @ApiResponse({ status: 404, description: "Product not found." })
  @ApiResponse({ status: 422, description: "Missing/invalid image file." })
  async upload(
    @Param("productId") productId: string,
    @UploadedFile() file: UploadedImageFile | undefined,
    @Body() dto: UploadImageDto,
    @CurrentUser("sub") userId: string,
  ): Promise<ImageResponseDto> {
    this.assertValidFile(file);

    const image = await this.commandBus.execute<
      AddProductImageCommand,
      ProductImage
    >(
      new AddProductImageCommand(
        productId,
        file.originalname,
        file.mimetype,
        file.size,
        file.buffer,
        userId,
        dto.alt,
        dto.isPrimary === "true",
        dto.sortOrder,
      ),
    );
    return ImageResponseDto.fromDomain(image);
  }

  @Delete(":imageId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a product image" })
  @ApiParam({ name: "imageId", description: "Image UUID", type: "string" })
  @ApiResponse({ status: 204, description: "Deleted." })
  @ApiResponse({ status: 404, description: "Image not found." })
  async remove(
    @Param("productId") productId: string,
    @Param("imageId") imageId: string,
  ): Promise<void> {
    await this.commandBus.execute<DeleteProductImageCommand, void>(
      new DeleteProductImageCommand(productId, imageId),
    );
  }

  private assertValidFile(
    file: UploadedImageFile | undefined,
  ): asserts file is UploadedImageFile {
    if (!file) {
      throw new DomainValidationException("An image file is required");
    }
    if (!file.mimetype.startsWith("image/")) {
      throw new DomainValidationException("Only image files are allowed");
    }
    if (file.size > this.maxBytes) {
      throw new DomainValidationException(
        `Image exceeds the maximum size of ${this.maxBytes} bytes`,
      );
    }
  }
}
