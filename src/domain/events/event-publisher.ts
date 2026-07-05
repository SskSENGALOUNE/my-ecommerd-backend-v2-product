/** A domain event to broadcast to other services. */
export interface DomainEvent<T = unknown> {
  /** Logical event name, e.g. "product.created". */
  type: string;
  /** Partition/ordering key (usually the aggregate id). */
  key: string;
  payload: T;
  occurredAt: Date;
}

/**
 * Domain port for publishing events to a message bus (Kafka). Infrastructure
 * provides the adapter; keeps kafkajs out of domain/application.
 */
export interface IEventPublisher {
  publish(event: DomainEvent): Promise<void>;
}

export const EVENT_PUBLISHER = Symbol("EVENT_PUBLISHER");

/** Well-known event types emitted by this service. */
export const ProductEventType = {
  Created: "product.created",
  Updated: "product.updated",
  Deleted: "product.deleted",
} as const;
