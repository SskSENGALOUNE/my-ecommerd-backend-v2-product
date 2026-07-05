import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { CategoryRepositoryImpl } from "../prisma/repositories/category.repository.impl";
import { CATEGORY_REPOSITORY } from "../../domain/category/category.repository";
import { AuthInfrastructureModule } from "../auth/auth-infrastructure.module";

@Module({
  imports: [PrismaModule, AuthInfrastructureModule],
  providers: [
    {
      provide: CATEGORY_REPOSITORY,
      useClass: CategoryRepositoryImpl,
    },
  ],
  // Re-export AuthInfrastructureModule so presentation modules get TOKEN_VERIFIER
  // through the single infra import they already have (keeps the accepted
  // presentation→infrastructure violation at exactly one edge — matches the
  // product-infrastructure house pattern).
  exports: [CATEGORY_REPOSITORY, AuthInfrastructureModule],
})
export class CategoryInfrastructureModule {}
