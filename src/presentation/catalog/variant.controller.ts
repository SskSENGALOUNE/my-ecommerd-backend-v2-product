import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { CreateVariantDto } from "./dto/create-variant.dto";
import { UpdateVariantDto } from "./dto/update-variant.dto";
import { VariantResponseDto } from "./dto/variant-response.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { UserRole } from "../../domain/auth/user-role.enum";
import { ProductVariant } from "../../domain/variant/product-variant.entity";
import {
  CreateVariantCommand,
  UpdateVariantCommand,
  DeleteVariantCommand,
} from "../../application/variant/commands";
import { GetVariantsByProductQuery } from "../../application/variant/queries";

@ApiTags("variants")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiParam({ name: "productId", description: "Product UUID", type: "string" })
@Controller({ path: "products/:productId/variants", version: "1" })
export class VariantController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: "List variants of a product" })
  @ApiResponse({ status: 200, type: [VariantResponseDto] })
  @ApiResponse({ status: 404, description: "Product not found." })
  async findAll(
    @Param("productId") productId: string,
  ): Promise<VariantResponseDto[]> {
    const variants = await this.queryBus.execute<
      GetVariantsByProductQuery,
      ProductVariant[]
    >(new GetVariantsByProductQuery(productId));
    return variants.map(VariantResponseDto.fromDomain);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a variant" })
  @ApiResponse({ status: 201, type: VariantResponseDto })
  @ApiResponse({ status: 404, description: "Product or color not found." })
  @ApiResponse({ status: 409, description: "Variant SKU already exists." })
  async create(
    @Param("productId") productId: string,
    @Body() dto: CreateVariantDto,
    @CurrentUser("sub") userId: string,
  ): Promise<VariantResponseDto> {
    const variant = await this.commandBus.execute<
      CreateVariantCommand,
      ProductVariant
    >(
      new CreateVariantCommand(
        productId,
        dto.sku,
        userId,
        dto.colorId,
        dto.size,
        dto.price,
        dto.stock,
      ),
    );
    return VariantResponseDto.fromDomain(variant);
  }

  @Patch(":vid")
  @ApiOperation({ summary: "Update a variant" })
  @ApiParam({ name: "vid", description: "Variant UUID", type: "string" })
  @ApiResponse({ status: 200, type: VariantResponseDto })
  @ApiResponse({ status: 404, description: "Variant or color not found." })
  @ApiResponse({ status: 409, description: "Variant SKU already exists." })
  async update(
    @Param("productId") productId: string,
    @Param("vid") vid: string,
    @Body() dto: UpdateVariantDto,
    @CurrentUser("sub") userId: string,
  ): Promise<VariantResponseDto> {
    const variant = await this.commandBus.execute<
      UpdateVariantCommand,
      ProductVariant
    >(
      new UpdateVariantCommand(
        productId,
        vid,
        userId,
        dto.colorId,
        dto.size,
        dto.sku,
        dto.price,
        dto.stock,
      ),
    );
    return VariantResponseDto.fromDomain(variant);
  }

  @Delete(":vid")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a variant" })
  @ApiParam({ name: "vid", description: "Variant UUID", type: "string" })
  @ApiResponse({ status: 204, description: "Deleted." })
  @ApiResponse({ status: 404, description: "Variant not found." })
  async remove(
    @Param("productId") productId: string,
    @Param("vid") vid: string,
  ): Promise<void> {
    await this.commandBus.execute<DeleteVariantCommand, void>(
      new DeleteVariantCommand(productId, vid),
    );
  }
}
