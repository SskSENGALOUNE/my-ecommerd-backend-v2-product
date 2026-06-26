import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ProductInfrastructureModule } from './product/product-infrastructure.module';

@Module({
  imports: [PrismaModule, ProductInfrastructureModule],
  exports: [PrismaModule, ProductInfrastructureModule],
})
export class InfrastructureModule {}
