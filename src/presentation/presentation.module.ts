import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { ProductModule } from "./product/product.module";
import { CategoryModule } from "./category/category.module";
import { CatalogModule } from "./catalog/catalog.module";
import { ShopModule } from "./shop/shop.module";
import { BannerModule } from "./banner/banner.module";
import { ApplicationModule } from "../application/application.module";

@Module({
  imports: [
    CqrsModule,
    ApplicationModule,
    ProductModule,
    CategoryModule,
    CatalogModule,
    ShopModule,
    BannerModule,
  ],
  exports: [
    ProductModule,
    CategoryModule,
    CatalogModule,
    ShopModule,
    BannerModule,
  ],
})
export class PresentationModule {}
