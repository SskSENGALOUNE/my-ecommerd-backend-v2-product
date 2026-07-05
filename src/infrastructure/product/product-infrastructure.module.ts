import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { ProductRepositoryImpl } from "../prisma/repositories/product.repository.impl";
import { PRODUCT_REPOSITORY } from "../../domain/product/product.repository";
import { AuthInfrastructureModule } from "../auth/auth-infrastructure.module";

@Module({
  imports: [PrismaModule, AuthInfrastructureModule],
  providers: [
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepositoryImpl,
    },
  ],
  // Re-export AuthInfrastructureModule so presentation modules get TOKEN_VERIFIER
  // through the single infra import they already have (keeps the accepted
  // presentation→infrastructure violation at exactly one edge).
  exports: [PRODUCT_REPOSITORY, AuthInfrastructureModule],
})
export class ProductInfrastructureModule {}
