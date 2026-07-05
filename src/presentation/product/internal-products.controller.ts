import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiExcludeController,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { CommandBus } from "@nestjs/cqrs";
import { ReserveStockDto } from "./dto/reserve-stock.dto";
import { ReservedProductResponseDto } from "./dto/reserved-product-response.dto";
import { InternalApiGuard } from "../auth/guards/internal-api.guard";
import {
  ReserveStockCommand,
  ReservedProduct,
} from "../../application/product/commands";

/**
 * Internal service-to-service endpoints. Guarded by a shared internal API key,
 * not a user JWT — only other backend services (order-service at checkout) call
 * these, so they are hidden from the public Swagger docs.
 */
@ApiTags("internal")
@ApiExcludeController()
@UseGuards(InternalApiGuard)
@Controller({ path: "internal/products", version: "1" })
export class InternalProductsController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post("reserve")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      "Reserve stock for a checkout (validate + decrement, return snapshots)",
  })
  @ApiResponse({ status: 200, type: [ReservedProductResponseDto] })
  @ApiResponse({ status: 404, description: "A product was not found." })
  @ApiResponse({ status: 422, description: "Inactive or insufficient stock." })
  async reserve(
    @Body() dto: ReserveStockDto,
  ): Promise<ReservedProductResponseDto[]> {
    const reserved = await this.commandBus.execute<
      ReserveStockCommand,
      ReservedProduct[]
    >(new ReserveStockCommand(dto.items));
    return reserved.map((r) => ReservedProductResponseDto.from(r));
  }
}
