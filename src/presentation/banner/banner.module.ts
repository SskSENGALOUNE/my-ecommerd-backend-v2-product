import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { BannerController } from "./banner.controller";
import { ApplicationModule } from "../../application/application.module";
import { BannerInfrastructureModule } from "../../infrastructure/banner/banner-infrastructure.module";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import {
  CreateBannerHandler,
  UpdateBannerHandler,
  DeleteBannerHandler,
} from "../../application/banner/commands";
import {
  GetAllBannersHandler,
  GetBannerByIdHandler,
} from "../../application/banner/queries";

const CommandHandlers = [
  CreateBannerHandler,
  UpdateBannerHandler,
  DeleteBannerHandler,
];

const QueryHandlers = [GetAllBannersHandler, GetBannerByIdHandler];

@Module({
  imports: [CqrsModule, ApplicationModule, BannerInfrastructureModule],
  controllers: [BannerController],
  providers: [...CommandHandlers, ...QueryHandlers, JwtAuthGuard, RolesGuard],
})
export class BannerModule {}
