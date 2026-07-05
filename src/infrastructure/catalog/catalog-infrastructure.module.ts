import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { ProductInfrastructureModule } from "../product/product-infrastructure.module";
import { ColorRepositoryImpl } from "../prisma/repositories/color.repository.impl";
import { ProductVariantRepositoryImpl } from "../prisma/repositories/product-variant.repository.impl";
import { ProductImageRepositoryImpl } from "../prisma/repositories/product-image.repository.impl";
import { MinioStorageAdapter } from "../storage/minio-storage.adapter";
import { COLOR_REPOSITORY } from "../../domain/color/color.repository";
import { PRODUCT_VARIANT_REPOSITORY } from "../../domain/variant/product-variant.repository";
import { PRODUCT_IMAGE_REPOSITORY } from "../../domain/image/product-image.repository";
import { FILE_STORAGE } from "../../domain/storage/file-storage";

/**
 * Wires the catalog bounded context (colours, variants, images) plus the object
 * storage adapter. Re-exports ProductInfrastructureModule so catalog handlers
 * can inject PRODUCT_REPOSITORY (to validate the owning product) and the
 * presentation layer gets TOKEN_VERIFIER — keeping catalog's presentation→infra
 * dependency at a single edge (house pattern).
 */
@Module({
  imports: [PrismaModule, ProductInfrastructureModule],
  providers: [
    { provide: COLOR_REPOSITORY, useClass: ColorRepositoryImpl },
    {
      provide: PRODUCT_VARIANT_REPOSITORY,
      useClass: ProductVariantRepositoryImpl,
    },
    { provide: PRODUCT_IMAGE_REPOSITORY, useClass: ProductImageRepositoryImpl },
    { provide: FILE_STORAGE, useClass: MinioStorageAdapter },
  ],
  exports: [
    COLOR_REPOSITORY,
    PRODUCT_VARIANT_REPOSITORY,
    PRODUCT_IMAGE_REPOSITORY,
    FILE_STORAGE,
    ProductInfrastructureModule,
  ],
})
export class CatalogInfrastructureModule {}
