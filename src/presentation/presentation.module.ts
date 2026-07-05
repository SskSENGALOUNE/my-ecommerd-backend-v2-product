import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { ProductModule } from "./product/product.module";
import { ApplicationModule } from "../application/application.module";

@Module({
  imports: [CqrsModule, ApplicationModule, ProductModule],
  exports: [ProductModule],
})
export class PresentationModule {}
