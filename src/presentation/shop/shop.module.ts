import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { ShopController } from "./shop.controller";
import { ApplicationModule } from "../../application/application.module";
import { CatalogInfrastructureModule } from "../../infrastructure/catalog/catalog-infrastructure.module";
import { BannerInfrastructureModule } from "../../infrastructure/banner/banner-infrastructure.module";
import {
  GetShopProductsHandler,
  GetShopProductDetailHandler,
  GetShopCategoriesHandler,
} from "../../application/shop/queries";
import { GetActiveBannersHandler } from "../../application/banner/queries";

const QueryHandlers = [
  GetShopProductsHandler,
  GetShopProductDetailHandler,
  GetShopCategoriesHandler,
  GetActiveBannersHandler,
];

// Public storefront module — no auth guards. CatalogInfrastructureModule
// supplies the product, category, variant and image repositories;
// BannerInfrastructureModule supplies active banners.
@Module({
  imports: [
    CqrsModule,
    ApplicationModule,
    CatalogInfrastructureModule,
    BannerInfrastructureModule,
  ],
  controllers: [ShopController],
  providers: [...QueryHandlers],
})
export class ShopModule {}
