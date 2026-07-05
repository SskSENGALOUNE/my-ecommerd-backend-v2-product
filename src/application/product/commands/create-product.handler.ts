import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { CreateProductCommand } from "./create-product.command";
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

@CommandHandler(CreateProductCommand)
export class CreateProductHandler implements ICommandHandler<CreateProductCommand> {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
    @Inject(EVENT_PUBLISHER)
    private readonly events: IEventPublisher,
  ) {}

  async execute(command: CreateProductCommand): Promise<Product> {
    const product = Product.create({
      name: command.name,
      description: command.description,
      sku: command.sku,
      price: command.price,
      stock: command.stock,
      categoryId: command.categoryId,
      createdBy: command.createdBy,
    });

    if (product.categoryId) {
      const category = await this.categories.findById(product.categoryId);
      if (!category) {
        throw NotFoundDomainException.forResource(
          "Category",
          product.categoryId,
        );
      }
    }

    const existing = await this.repository.findBySku(product.sku);
    if (existing) {
      throw new ConflictDomainException(
        `Product with SKU ${product.sku} already exists`,
        { sku: product.sku },
      );
    }

    const created = await this.repository.create(product);
    await this.events.publish(productEvent(ProductEventType.Created, created));
    return created;
  }
}
