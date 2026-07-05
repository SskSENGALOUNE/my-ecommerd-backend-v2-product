import { DomainEvent } from "../../domain/events/event-publisher";
import { Product } from "../../domain/product/product.entity";

export interface ProductEventPayload {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  isActive: boolean;
  categoryId: string | null;
}

/** Build a product lifecycle event (created/updated) from the entity. */
export function productEvent(
  type: string,
  product: Product,
): DomainEvent<ProductEventPayload> {
  return {
    type,
    key: product.id,
    occurredAt: new Date(),
    payload: {
      id: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      stock: product.stock,
      isActive: product.isActive,
      categoryId: product.categoryId,
    },
  };
}

/** Build a product.deleted event (only the id is known post-delete). */
export function productDeletedEvent(
  type: string,
  id: string,
): DomainEvent<{ id: string }> {
  return { type, key: id, occurredAt: new Date(), payload: { id } };
}
