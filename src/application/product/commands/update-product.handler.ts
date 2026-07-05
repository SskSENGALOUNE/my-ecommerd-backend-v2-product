import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { UpdateProductCommand } from "./update-product.command";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import { Product } from "../../../domain/product/product.entity";
import type { ICategoryRepository } from "../../../domain/category/category.repository";
import { CATEGORY_REPOSITORY } from "../../../domain/category/category.repository";
import type { IEventPublisher } from "../../../domain/events/event-publisher";
import {
  EVENT_PUBLISHER,
  ProductEventType,
} from "../../../domain/events/event-publisher";
import { productEvent } from "../product.events";
import {
  ConflictDomainException,
  NotFoundDomainException,
} from "../../../domain/exceptions";

@CommandHandler(UpdateProductCommand)
export class UpdateProductHandler implements ICommandHandler<UpdateProductCommand> {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
    @Inject(EVENT_PUBLISHER)
    private readonly events: IEventPublisher,
  ) {}

  async execute(command: UpdateProductCommand): Promise<Product> {
    const product = await this.repository.findById(command.id);

    if (!product) {
      throw NotFoundDomainException.forResource("Product", command.id);
    }

    // When (re)assigning a category, it must reference an existing one.
    if (command.categoryId !== undefined && command.categoryId !== null) {
      const category = await this.categories.findById(command.categoryId);
      if (!category) {
        throw NotFoundDomainException.forResource(
          "Category",
          command.categoryId,
        );
      }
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
        categoryId: command.categoryId,
      },
      command.updatedBy,
    );

    const updated = await this.repository.update(product);
    await this.events.publish(productEvent(ProductEventType.Updated, updated));
    return updated;
  }
}
