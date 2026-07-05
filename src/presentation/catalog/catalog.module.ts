import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { ColorController } from "./color.controller";
import { VariantController } from "./variant.controller";
import { ImageController } from "./image.controller";
import { ApplicationModule } from "../../application/application.module";
import { CatalogInfrastructureModule } from "../../infrastructure/catalog/catalog-infrastructure.module";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import {
  CreateColorHandler,
  DeleteColorHandler,
} from "../../application/color/commands";
import { GetAllColorsHandler } from "../../application/color/queries";
import {
  CreateVariantHandler,
  UpdateVariantHandler,
  DeleteVariantHandler,
} from "../../application/variant/commands";
import { GetVariantsByProductHandler } from "../../application/variant/queries";
import {
  AddProductImageHandler,
  DeleteProductImageHandler,
} from "../../application/image/commands";
import { GetProductImagesHandler } from "../../application/image/queries";

const CommandHandlers = [
  CreateColorHandler,
  DeleteColorHandler,
  CreateVariantHandler,
  UpdateVariantHandler,
  DeleteVariantHandler,
  AddProductImageHandler,
  DeleteProductImageHandler,
];

const QueryHandlers = [
  GetAllColorsHandler,
  GetVariantsByProductHandler,
  GetProductImagesHandler,
];

@Module({
  imports: [CqrsModule, ApplicationModule, CatalogInfrastructureModule],
  controllers: [ColorController, VariantController, ImageController],
  providers: [...CommandHandlers, ...QueryHandlers, JwtAuthGuard, RolesGuard],
})
export class CatalogModule {}
