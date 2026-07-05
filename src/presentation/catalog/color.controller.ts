import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { CreateColorDto } from "./dto/create-color.dto";
import { ColorResponseDto } from "./dto/color-response.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { UserRole } from "../../domain/auth/user-role.enum";
import { Color } from "../../domain/color/color.entity";
import {
  CreateColorCommand,
  DeleteColorCommand,
} from "../../application/color/commands";
import { GetAllColorsQuery } from "../../application/color/queries";

@ApiTags("colors")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@Controller({ path: "colors", version: "1" })
export class ColorController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: "List all colours" })
  @ApiResponse({ status: 200, type: [ColorResponseDto] })
  async findAll(): Promise<ColorResponseDto[]> {
    const colors = await this.queryBus.execute<GetAllColorsQuery, Color[]>(
      new GetAllColorsQuery(),
    );
    return colors.map(ColorResponseDto.fromDomain);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a colour" })
  @ApiResponse({ status: 201, type: ColorResponseDto })
  @ApiResponse({ status: 409, description: "Color name already exists." })
  async create(
    @Body() dto: CreateColorDto,
    @CurrentUser("sub") userId: string,
  ): Promise<ColorResponseDto> {
    const color = await this.commandBus.execute<CreateColorCommand, Color>(
      new CreateColorCommand(dto.name, dto.hexCode, userId),
    );
    return ColorResponseDto.fromDomain(color);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a colour" })
  @ApiResponse({ status: 204, description: "Deleted." })
  @ApiResponse({ status: 404, description: "Color not found." })
  async remove(@Param("id") id: string): Promise<void> {
    await this.commandBus.execute<DeleteColorCommand, void>(
      new DeleteColorCommand(id),
    );
  }
}
