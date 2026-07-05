import { Module } from "@nestjs/common";
import { KafkaEventPublisher } from "./kafka-event-publisher";
import { EVENT_PUBLISHER } from "../../domain/events/event-publisher";

@Module({
  providers: [{ provide: EVENT_PUBLISHER, useClass: KafkaEventPublisher }],
  exports: [EVENT_PUBLISHER],
})
export class EventInfrastructureModule {}
