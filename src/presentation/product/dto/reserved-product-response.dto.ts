import { ApiProperty } from "@nestjs/swagger";
import { ReservedProduct } from "../../../application/product/commands/reserve-stock.handler";

export class ReservedProductResponseDto {
  @ApiProperty({ example: "prod-123" })
  productId: string;

  @ApiProperty({ example: "Wireless Mouse" })
  name: string;

  @ApiProperty({
    description: "Authoritative current unit price",
    example: 29.99,
  })
  unitPrice: number;

  @ApiProperty({ example: 2 })
  quantity: number;

  static from(reserved: ReservedProduct): ReservedProductResponseDto {
    const dto = new ReservedProductResponseDto();
    dto.productId = reserved.productId;
    dto.name = reserved.name;
    dto.unitPrice = reserved.unitPrice;
    dto.quantity = reserved.quantity;
    return dto;
  }
}
