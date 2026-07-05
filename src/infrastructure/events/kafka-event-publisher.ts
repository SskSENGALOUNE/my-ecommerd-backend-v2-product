import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Kafka, Producer } from "kafkajs";
import {
  DomainEvent,
  IEventPublisher,
} from "../../domain/events/event-publisher";
import type { AppConfig } from "../../config/app.config";

/**
 * Kafka implementation of the event-publisher port. When `KAFKA_ENABLED` is
 * false the publisher is a no-op (logs at debug), so the service runs fine in
 * environments without a broker. Events are keyed by the aggregate id and sent
 * to a "<aggregate>-events" topic (e.g. product.created -> "product-events").
 */
@Injectable()
export class KafkaEventPublisher
  implements IEventPublisher, OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(KafkaEventPublisher.name);
  private readonly cfg: AppConfig["kafka"];
  private producer: Producer | null = null;
  private connected = false;

  constructor(private readonly config: ConfigService) {
    this.cfg = this.config.get<AppConfig>("app")!.kafka;
  }

  async onModuleInit(): Promise<void> {
    if (!this.cfg.enabled) {
      this.logger.log("Kafka disabled — events will be dropped (no-op).");
      return;
    }
    try {
      const kafka = new Kafka({
        clientId: this.cfg.clientId,
        brokers: this.cfg.brokers,
      });
      this.producer = kafka.producer();
      await this.producer.connect();
      this.connected = true;
      this.logger.log(
        `Kafka producer connected (${this.cfg.brokers.join(",")})`,
      );
    } catch (err) {
      this.logger.warn(
        `Kafka producer failed to connect: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.producer && this.connected) {
      await this.producer.disconnect().catch(() => undefined);
    }
  }

  async publish(event: DomainEvent): Promise<void> {
    if (!this.cfg.enabled || !this.producer || !this.connected) {
      this.logger.debug(`(skipped) ${event.type} ${event.key}`);
      return;
    }
    const topic = `${event.type.split(".")[0]}-events`;
    try {
      await this.producer.send({
        topic,
        messages: [{ key: event.key, value: JSON.stringify(event) }],
      });
    } catch (err) {
      // Publishing must never break the request that triggered it.
      this.logger.warn(
        `Failed to publish ${event.type}: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }
}
