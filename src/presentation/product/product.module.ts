import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { ProductController } from "./product.controller";
import { InternalProductsController } from "./internal-products.controller";
import { ApplicationModule } from "../../application/application.module";
import { ProductInfrastructureModule } from "../../infrastructure/product/product-infrastructure.module";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { InternalApiGuard } from "../auth/guards/internal-api.guard";
import {
  CreateProductHandler,
  UpdateProductHandler,
  DeleteProductHandler,
  ReserveStockHandler,
} from "../../application/product/commands";
import {
  GetProductByIdHandler,
  GetAllProductsHandler,
} from "../../application/product/queries";

const CommandHandlers = [
  CreateProductHandler,
  UpdateProductHandler,
  DeleteProductHandler,
  ReserveStockHandler,
];

const QueryHandlers = [GetProductByIdHandler, GetAllProductsHandler];

@Module({
  imports: [CqrsModule, ApplicationModule, ProductInfrastructureModule],
  controllers: [ProductController, InternalProductsController],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    JwtAuthGuard,
    RolesGuard,
    InternalApiGuard,
  ],
})
export class ProductModule {}
