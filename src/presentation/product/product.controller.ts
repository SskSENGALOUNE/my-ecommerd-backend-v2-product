import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { ProductResponseDto } from "./dto/product-response.dto";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { PaginatedResponse } from "../common/dto/paginated-response.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { UserRole } from "../../domain/auth/user-role.enum";
import {
  CreateProductCommand,
  UpdateProductCommand,
  DeleteProductCommand,
} from "../../application/product/commands";
import {
  GetProductByIdQuery,
  GetAllProductsQuery,
} from "../../application/product/queries";

@ApiTags("products")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@Controller({ path: "products", version: "1" })
export class ProductController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new product" })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: 201,
    description: "The product has been successfully created.",
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request." })
  @ApiResponse({ status: 409, description: "SKU already exists." })
  async create(
    @Body() dto: CreateProductDto,
    @CurrentUser("sub") userId: string,
  ): Promise<ProductResponseDto> {
    const command = new CreateProductCommand(
      dto.name,
      dto.sku,
      dto.price,
      userId,
      dto.description,
      dto.stock,
      dto.categoryId,
    );
    const created = await this.commandBus.execute(command);
    return ProductResponseDto.fromDomain(created);
  }

  @Get()
  @ApiOperation({ summary: "List products (paginated)" })
  @ApiResponse({ status: 200, description: "Paginated list of products." })
  async findAll(
    @Query() pagination: PaginationQueryDto,
  ): Promise<PaginatedResponse<ProductResponseDto>> {
    const query = new GetAllProductsQuery(
      pagination.page,
      pagination.limit,
      pagination.sortBy,
      pagination.sortOrder,
    );
    const result = await this.queryBus.execute(query);
    return PaginatedResponse.build(
      result.items.map(ProductResponseDto.fromDomain),
      result.total,
      pagination.page,
      pagination.limit,
    );
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a product by ID" })
  @ApiParam({ name: "id", description: "Product UUID", type: "string" })
  @ApiResponse({
    status: 200,
    description: "Return the product.",
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: "Product not found." })
  async findOne(@Param("id") id: string): Promise<ProductResponseDto> {
    const query = new GetProductByIdQuery(id);
    const result = await this.queryBus.execute(query);
    return ProductResponseDto.fromDomain(result);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update a product" })
  @ApiParam({ name: "id", description: "Product UUID", type: "string" })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    status: 200,
    description: "The product has been successfully updated.",
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: "Product not found." })
  @ApiResponse({ status: 409, description: "SKU already exists." })
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser("sub") userId: string,
  ): Promise<ProductResponseDto> {
    const command = new UpdateProductCommand(
      id,
      userId,
      dto.name,
      dto.description,
      dto.sku,
      dto.price,
      dto.stock,
      dto.isActive,
      dto.categoryId,
    );
    const updated = await this.commandBus.execute(command);
    return ProductResponseDto.fromDomain(updated);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a product" })
  @ApiParam({ name: "id", description: "Product UUID", type: "string" })
  @ApiResponse({
    status: 204,
    description: "The product has been successfully deleted.",
  })
  @ApiResponse({ status: 404, description: "Product not found." })
  async remove(@Param("id") id: string): Promise<void> {
    const command = new DeleteProductCommand(id);
    await this.commandBus.execute(command);
  }
}
