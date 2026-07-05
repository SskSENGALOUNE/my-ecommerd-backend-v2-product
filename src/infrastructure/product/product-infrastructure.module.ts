import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { ProductRepositoryImpl } from "../prisma/repositories/product.repository.impl";
import { PRODUCT_REPOSITORY } from "../../domain/product/product.repository";
import { AuthInfrastructureModule } from "../auth/auth-infrastructure.module";
import { CategoryInfrastructureModule } from "../category/category-infrastructure.module";
import { EventInfrastructureModule } from "../events/event-infrastructure.module";

@Module({
  imports: [
    PrismaModule,
    AuthInfrastructureModule,
    CategoryInfrastructureModule,
    EventInfrastructureModule,
  ],
  providers: [
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepositoryImpl,
    },
  ],
  // Re-export AuthInfrastructureModule so presentation modules get TOKEN_VERIFIER
  // through the single infra import they already have (keeps the accepted
  // presentation→infrastructure violation at exactly one edge). Also re-export
  // CategoryInfrastructureModule so the product command handlers can inject
  // CATEGORY_REPOSITORY to validate a product's category assignment, and
  // EventInfrastructureModule so they can publish domain events (EVENT_PUBLISHER).
  exports: [
    PRODUCT_REPOSITORY,
    AuthInfrastructureModule,
    CategoryInfrastructureModule,
    EventInfrastructureModule,
  ],
})
export class ProductInfrastructureModule {}
