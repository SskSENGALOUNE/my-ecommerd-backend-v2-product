import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateProductCommand } from './update-product.command';
import type { IProductRepository } from '../../../domain/product/product.repository';
import { PRODUCT_REPOSITORY } from '../../../domain/product/product.repository';
import { Product } from '../../../domain/product/product.entity';
import {
  ConflictDomainException,
  NotFoundDomainException,
} from '../../../domain/exceptions';

@CommandHandler(UpdateProductCommand)
export class UpdateProductHandler
  implements ICommandHandler<UpdateProductCommand>
{
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
  ) {}

  async execute(command: UpdateProductCommand): Promise<Product> {
    const product = await this.repository.findById(command.id);

    if (!product) {
      throw NotFoundDomainException.forResource('Product', command.id);
    }

    // Guard SKU uniqueness only when it actually changes.
    if (command.sku !== undefined) {
      const normalized = command.sku.trim().toUpperCase();
      if (normalized !== product.sku) {
        const clash = await this.repository.findBySku(normalized);
        if (clash && clash.id !== product.id) {
          throw new ConflictDomainException(
            `Product with SKU ${normalized} already exists`,
            { sku: normalized },
          );
        }
      }
    }

    product.update(
      {
        name: command.name,
        description: command.description,
        sku: command.sku,
        price: command.price,
        stock: command.stock,
        isActive: command.isActive,
      },
      command.updatedBy,
    );

    return this.repository.update(product);
  }
}
