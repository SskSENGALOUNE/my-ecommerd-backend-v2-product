import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { CreateVariantCommand } from "./create-variant.command";
import type { IProductVariantRepository } from "../../../domain/variant/product-variant.repository";
import { PRODUCT_VARIANT_REPOSITORY } from "../../../domain/variant/product-variant.repository";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import type { IColorRepository } from "../../../domain/color/color.repository";
import { COLOR_REPOSITORY } from "../../../domain/color/color.repository";
import { ProductVariant } from "../../../domain/variant/product-variant.entity";
import {
  ConflictDomainException,
  NotFoundDomainException,
} from "../../../domain/exceptions";

@CommandHandler(CreateVariantCommand)
export class CreateVariantHandler implements ICommandHandler<CreateVariantCommand> {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly products: IProductRepository,
    @Inject(COLOR_REPOSITORY)
    private readonly colors: IColorRepository,
  ) {}

  async execute(command: CreateVariantCommand): Promise<ProductVariant> {
    const product = await this.products.findById(command.productId);
    if (!product) {
      throw NotFoundDomainException.forResource("Product", command.productId);
    }

    const variant = ProductVariant.create({
      productId: command.productId,
      sku: command.sku,
      colorId: command.colorId,
      size: command.size,
      price: command.price,
      stock: command.stock,
      createdBy: command.createdBy,
    });

    if (variant.colorId) {
      const color = await this.colors.findById(variant.colorId);
      if (!color) {
        throw NotFoundDomainException.forResource("Color", variant.colorId);
      }
    }

    const clash = await this.variants.findBySku(variant.sku);
    if (clash) {
      throw new ConflictDomainException(
        `Variant with SKU ${variant.sku} already exists`,
        { sku: variant.sku },
      );
    }

    return this.variants.create(variant);
  }
}
