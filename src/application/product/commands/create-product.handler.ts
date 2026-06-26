import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateProductCommand } from './create-product.command';
import type { IProductRepository } from '../../../domain/product/product.repository';
import { PRODUCT_REPOSITORY } from '../../../domain/product/product.repository';
import { Product } from '../../../domain/product/product.entity';
import { ConflictDomainException } from '../../../domain/exceptions';

@CommandHandler(CreateProductCommand)
export class CreateProductHandler
  implements ICommandHandler<CreateProductCommand>
{
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
  ) {}

  async execute(command: CreateProductCommand): Promise<Product> {
    const product = Product.create({
      name: command.name,
      description: command.description,
      sku: command.sku,
      price: command.price,
      stock: command.stock,
      createdBy: command.createdBy,
    });

    const existing = await this.repository.findBySku(product.sku);
    if (existing) {
      throw new ConflictDomainException(
        `Product with SKU ${product.sku} already exists`,
        { sku: product.sku },
      );
    }

    return this.repository.create(product);
  }
}
