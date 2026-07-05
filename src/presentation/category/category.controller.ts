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
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import { CategoryResponseDto } from "./dto/category-response.dto";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { PaginatedResponse } from "../common/dto/paginated-response.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { UserRole } from "../../domain/auth/user-role.enum";
import {
  CreateCategoryCommand,
  UpdateCategoryCommand,
  DeleteCategoryCommand,
} from "../../application/category/commands";
import {
  GetCategoryByIdQuery,
  GetAllCategoriesQuery,
} from "../../application/category/queries";

@ApiTags("categories")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@Controller({ path: "categories", version: "1" })
export class CategoryController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new category" })
  @ApiBody({ type: CreateCategoryDto })
  @ApiResponse({
    status: 201,
    description: "The category has been successfully created.",
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request." })
  @ApiResponse({ status: 404, description: "Parent category not found." })
  @ApiResponse({ status: 409, description: "Slug already exists." })
  async create(
    @Body() dto: CreateCategoryDto,
    @CurrentUser("sub") userId: string,
  ): Promise<CategoryResponseDto> {
    const command = new CreateCategoryCommand(
      dto.name,
      userId,
      dto.slug,
      dto.description,
      dto.parentId,
    );
    const created = await this.commandBus.execute(command);
    return CategoryResponseDto.fromDomain(created);
  }

  @Get()
  @ApiOperation({ summary: "List categories (paginated)" })
  @ApiResponse({ status: 200, description: "Paginated list of categories." })
  async findAll(
    @Query() pagination: PaginationQueryDto,
  ): Promise<PaginatedResponse<CategoryResponseDto>> {
    const query = new GetAllCategoriesQuery(
      pagination.page,
      pagination.limit,
      pagination.sortBy,
      pagination.sortOrder,
    );
    const result = await this.queryBus.execute(query);
    return PaginatedResponse.build(
      result.items.map(CategoryResponseDto.fromDomain),
      result.total,
      pagination.page,
      pagination.limit,
    );
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a category by ID" })
  @ApiParam({ name: "id", description: "Category UUID", type: "string" })
  @ApiResponse({
    status: 200,
    description: "Return the category.",
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: "Category not found." })
  async findOne(@Param("id") id: string): Promise<CategoryResponseDto> {
    const query = new GetCategoryByIdQuery(id);
    const result = await this.queryBus.execute(query);
    return CategoryResponseDto.fromDomain(result);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update a category" })
  @ApiParam({ name: "id", description: "Category UUID", type: "string" })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiResponse({
    status: 200,
    description: "The category has been successfully updated.",
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: "Category (or parent) not found." })
  @ApiResponse({ status: 409, description: "Slug already exists." })
  @ApiResponse({
    status: 422,
    description: "Invalid parent (would form a cycle).",
  })
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser("sub") userId: string,
  ): Promise<CategoryResponseDto> {
    const command = new UpdateCategoryCommand(
      id,
      userId,
      dto.name,
      dto.slug,
      dto.description,
      dto.parentId,
    );
    const updated = await this.commandBus.execute(command);
    return CategoryResponseDto.fromDomain(updated);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a category" })
  @ApiParam({ name: "id", description: "Category UUID", type: "string" })
  @ApiResponse({
    status: 204,
    description: "The category has been successfully deleted.",
  })
  @ApiResponse({ status: 404, description: "Category not found." })
  async remove(@Param("id") id: string): Promise<void> {
    const command = new DeleteCategoryCommand(id);
    await this.commandBus.execute(command);
  }
}
