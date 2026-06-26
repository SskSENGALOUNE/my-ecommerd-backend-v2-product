import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ProductRepositoryImpl } from '../prisma/repositories/product.repository.impl';
import { PRODUCT_REPOSITORY } from '../../domain/product/product.repository';

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepositoryImpl,
    },
  ],
  exports: [PRODUCT_REPOSITORY],
})
export class ProductInfrastructureModule {}
