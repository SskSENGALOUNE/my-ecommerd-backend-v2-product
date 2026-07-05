import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { UpdateVariantCommand } from "./update-variant.command";
import type { IProductVariantRepository } from "../../../domain/variant/product-variant.repository";
import { PRODUCT_VARIANT_REPOSITORY } from "../../../domain/variant/product-variant.repository";
import type { IColorRepository } from "../../../domain/color/color.repository";
import { COLOR_REPOSITORY } from "../../../domain/color/color.repository";
import { ProductVariant } from "../../../domain/variant/product-variant.entity";
import {
  ConflictDomainException,
  NotFoundDomainException,
} from "../../../domain/exceptions";

@CommandHandler(UpdateVariantCommand)
export class UpdateVariantHandler implements ICommandHandler<UpdateVariantCommand> {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
    @Inject(COLOR_REPOSITORY)
    private readonly colors: IColorRepository,
  ) {}

  async execute(command: UpdateVariantCommand): Promise<ProductVariant> {
    const variant = await this.variants.findById(command.id);
    if (!variant || variant.productId !== command.productId) {
      throw NotFoundDomainException.forResource("ProductVariant", command.id);
    }

    if (command.colorId !== undefined && command.colorId !== null) {
      const color = await this.colors.findById(command.colorId);
      if (!color) {
        throw NotFoundDomainException.forResource("Color", command.colorId);
      }
    }

    if (command.sku !== undefined) {
      const normalized = command.sku.trim().toUpperCase();
      if (normalized !== variant.sku) {
        const clash = await this.variants.findBySku(normalized);
        if (clash && clash.id !== variant.id) {
          throw new ConflictDomainException(
            `Variant with SKU ${normalized} already exists`,
            { sku: normalized },
          );
        }
      }
    }

    variant.update(
      {
        colorId: command.colorId,
        size: command.size,
        sku: command.sku,
        price: command.price,
        stock: command.stock,
      },
      command.updatedBy,
    );

    return this.variants.update(variant);
  }
}
