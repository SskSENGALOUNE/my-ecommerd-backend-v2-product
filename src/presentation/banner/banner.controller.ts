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
import { CreateBannerDto } from "./dto/create-banner.dto";
import { UpdateBannerDto } from "./dto/update-banner.dto";
import { BannerResponseDto } from "./dto/banner-response.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { UserRole } from "../../domain/auth/user-role.enum";
import { Banner } from "../../domain/banner/banner.entity";
import {
  CreateBannerCommand,
  UpdateBannerCommand,
  DeleteBannerCommand,
} from "../../application/banner/commands";
import {
  GetAllBannersQuery,
  GetBannerByIdQuery,
} from "../../application/banner/queries";

@ApiTags("banners")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@Controller({ path: "banners", version: "1" })
export class BannerController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: "List all banners" })
  @ApiResponse({ status: 200, type: [BannerResponseDto] })
  async findAll(): Promise<BannerResponseDto[]> {
    const banners = await this.queryBus.execute<GetAllBannersQuery, Banner[]>(
      new GetAllBannersQuery(),
    );
    return banners.map(BannerResponseDto.fromDomain);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a banner by ID" })
  @ApiParam({ name: "id", description: "Banner UUID", type: "string" })
  @ApiResponse({ status: 200, type: BannerResponseDto })
  @ApiResponse({ status: 404, description: "Banner not found." })
  async findOne(@Param("id") id: string): Promise<BannerResponseDto> {
    const banner = await this.queryBus.execute<GetBannerByIdQuery, Banner>(
      new GetBannerByIdQuery(id),
    );
    return BannerResponseDto.fromDomain(banner);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a banner" })
  @ApiResponse({ status: 201, type: BannerResponseDto })
  async create(
    @Body() dto: CreateBannerDto,
    @CurrentUser("sub") userId: string,
  ): Promise<BannerResponseDto> {
    const banner = await this.commandBus.execute<CreateBannerCommand, Banner>(
      new CreateBannerCommand(
        dto.title,
        dto.imageUrl,
        userId,
        dto.linkUrl,
        dto.isActive,
        dto.sortOrder,
      ),
    );
    return BannerResponseDto.fromDomain(banner);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a banner" })
  @ApiParam({ name: "id", description: "Banner UUID", type: "string" })
  @ApiResponse({ status: 200, type: BannerResponseDto })
  @ApiResponse({ status: 404, description: "Banner not found." })
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateBannerDto,
    @CurrentUser("sub") userId: string,
  ): Promise<BannerResponseDto> {
    const banner = await this.commandBus.execute<UpdateBannerCommand, Banner>(
      new UpdateBannerCommand(
        id,
        userId,
        dto.title,
        dto.imageUrl,
        dto.linkUrl,
        dto.isActive,
        dto.sortOrder,
      ),
    );
    return BannerResponseDto.fromDomain(banner);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a banner" })
  @ApiParam({ name: "id", description: "Banner UUID", type: "string" })
  @ApiResponse({ status: 204, description: "Deleted." })
  @ApiResponse({ status: 404, description: "Banner not found." })
  async remove(@Param("id") id: string): Promise<void> {
    await this.commandBus.execute<DeleteBannerCommand, void>(
      new DeleteBannerCommand(id),
    );
  }
}
