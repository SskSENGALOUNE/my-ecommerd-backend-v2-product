import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { ReserveStockCommand } from "./reserve-stock.command";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { Product } from "../../../domain/product/product.entity";
import {
  BusinessRuleViolationException,
  NotFoundDomainException,
} from "../../../domain/exceptions";

/** A snapshot of a product returned after its stock is reserved. */
export interface ReservedProduct {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

/** Stock reserved by a checkout is attributed to this pseudo-user in the audit fields. */
const RESERVED_BY = "checkout";

/**
 * Reserves stock for a checkout: validates every line (exists, active, enough
 * stock) *before* mutating anything, then decrements all of them. Returns the
 * authoritative name + price for each product so the caller can snapshot them
 * onto the order. Not a DB transaction, but it never leaves a partial decrement
 * on a validation failure.
 */
@CommandHandler(ReserveStockCommand)
export class ReserveStockHandler implements ICommandHandler<ReserveStockCommand> {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly products: IProductRepository,
  ) {}

  async execute(command: ReserveStockCommand): Promise<ReservedProduct[]> {
    if (!command.items || command.items.length === 0) {
      throw new BusinessRuleViolationException(
        "Cannot reserve stock for an empty item list",
      );
    }

    // Load + validate everything first so a bad line aborts before any write.
    const loaded: { product: Product; quantity: number }[] = [];
    for (const item of command.items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new BusinessRuleViolationException(
          `Invalid quantity for product ${item.productId}`,
        );
      }
      const product = await this.products.findById(item.productId);
      if (!product) {
        throw NotFoundDomainException.forResource("Product", item.productId);
      }
      if (!product.isActive) {
        throw new BusinessRuleViolationException(
          `Product ${product.name} is not available`,
          { productId: product.id },
        );
      }
      if (product.stock < item.quantity) {
        throw new BusinessRuleViolationException(
          `Insufficient stock for ${product.name}: ${product.stock} left, ${item.quantity} requested`,
          { productId: product.id, available: product.stock },
        );
      }
      loaded.push({ product, quantity: item.quantity });
    }

    // All good — decrement and persist.
    const reserved: ReservedProduct[] = [];
    for (const { product, quantity } of loaded) {
      product.adjustStock(-quantity, RESERVED_BY);
      await this.products.update(product);
      reserved.push({
        productId: product.id,
        name: product.name,
        unitPrice: product.price,
        quantity,
      });
    }
    return reserved;
  }
}
