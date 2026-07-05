import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { BannerRepositoryImpl } from "../prisma/repositories/banner.repository.impl";
import { BANNER_REPOSITORY } from "../../domain/banner/banner.repository";
import { AuthInfrastructureModule } from "../auth/auth-infrastructure.module";

/**
 * Wires the banner bounded context. Re-exports AuthInfrastructureModule so the
 * presentation layer gets TOKEN_VERIFIER through its single infra import
 * (house pattern).
 */
@Module({
  imports: [PrismaModule, AuthInfrastructureModule],
  providers: [{ provide: BANNER_REPOSITORY, useClass: BannerRepositoryImpl }],
  exports: [BANNER_REPOSITORY, AuthInfrastructureModule],
})
export class BannerInfrastructureModule {}
