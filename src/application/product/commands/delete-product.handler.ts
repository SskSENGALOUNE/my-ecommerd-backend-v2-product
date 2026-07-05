import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { DeleteProductCommand } from "./delete-product.command";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import type { IEventPublisher } from "../../../domain/events/event-publisher";
import {
  EVENT_PUBLISHER,
  ProductEventType,
} from "../../../domain/events/event-publisher";
import { productDeletedEvent } from "../product.events";
import { NotFoundDomainException } from "../../../domain/exceptions";

@CommandHandler(DeleteProductCommand)
export class DeleteProductHandler implements ICommandHandler<DeleteProductCommand> {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
    @Inject(EVENT_PUBLISHER)
    private readonly events: IEventPublisher,
  ) {}

  async execute(command: DeleteProductCommand): Promise<void> {
    const existing = await this.repository.findById(command.id);

    if (!existing) {
      throw NotFoundDomainException.forResource("Product", command.id);
    }

    await this.repository.delete(command.id);
    await this.events.publish(
      productDeletedEvent(ProductEventType.Deleted, command.id),
    );
  }
}
