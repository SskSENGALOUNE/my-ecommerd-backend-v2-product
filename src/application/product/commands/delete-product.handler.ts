import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { DeleteProductCommand } from './delete-product.command';
import type { IProductRepository } from '../../../domain/product/product.repository';
import { PRODUCT_REPOSITORY } from '../../../domain/product/product.repository';
import { NotFoundDomainException } from '../../../domain/exceptions';

@CommandHandler(DeleteProductCommand)
export class DeleteProductHandler
  implements ICommandHandler<DeleteProductCommand>
{
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
  ) {}

  async execute(command: DeleteProductCommand): Promise<void> {
    const existing = await this.repository.findById(command.id);

    if (!existing) {
      throw NotFoundDomainException.forResource('Product', command.id);
    }

    await this.repository.delete(command.id);
  }
}
