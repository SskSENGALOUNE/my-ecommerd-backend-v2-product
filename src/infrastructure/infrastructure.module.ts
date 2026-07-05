import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { ProductInfrastructureModule } from "./product/product-infrastructure.module";
import { CategoryInfrastructureModule } from "./category/category-infrastructure.module";
import { CatalogInfrastructureModule } from "./catalog/catalog-infrastructure.module";
import { BannerInfrastructureModule } from "./banner/banner-infrastructure.module";
import { EventInfrastructureModule } from "./events/event-infrastructure.module";

@Module({
  imports: [
    PrismaModule,
    ProductInfrastructureModule,
    CategoryInfrastructureModule,
    CatalogInfrastructureModule,
    BannerInfrastructureModule,
    EventInfrastructureModule,
  ],
  exports: [
    PrismaModule,
    ProductInfrastructureModule,
    CategoryInfrastructureModule,
    CatalogInfrastructureModule,
    BannerInfrastructureModule,
    EventInfrastructureModule,
  ],
})
export class InfrastructureModule {}
