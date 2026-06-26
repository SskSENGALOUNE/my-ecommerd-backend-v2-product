import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ProductController } from './product.controller';
import { ApplicationModule } from '../../application/application.module';
import { ProductInfrastructureModule } from '../../infrastructure/product/product-infrastructure.module';
import {
  CreateProductHandler,
  UpdateProductHandler,
  DeleteProductHandler,
} from '../../application/product/commands';
import {
  GetProductByIdHandler,
  GetAllProductsHandler,
} from '../../application/product/queries';

const CommandHandlers = [
  CreateProductHandler,
  UpdateProductHandler,
  DeleteProductHandler,
];

const QueryHandlers = [GetProductByIdHandler, GetAllProductsHandler];

@Module({
  imports: [CqrsModule, ApplicationModule, ProductInfrastructureModule],
  controllers: [ProductController],
  providers: [...CommandHandlers, ...QueryHandlers],
})
export class ProductModule {}
