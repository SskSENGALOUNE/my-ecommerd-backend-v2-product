import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { DeleteVariantCommand } from "./delete-variant.command";
import type { IProductVariantRepository } from "../../../domain/variant/product-variant.repository";
import { PRODUCT_VARIANT_REPOSITORY } from "../../../domain/variant/product-variant.repository";
import { NotFoundDomainException } from "../../../domain/exceptions";

@CommandHandler(DeleteVariantCommand)
export class DeleteVariantHandler implements ICommandHandler<DeleteVariantCommand> {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async execute(command: DeleteVariantCommand): Promise<void> {
    const variant = await this.variants.findById(command.id);
    if (!variant || variant.productId !== command.productId) {
      throw NotFoundDomainException.forResource("ProductVariant", command.id);
    }
    await this.variants.delete(command.id);
  }
}
