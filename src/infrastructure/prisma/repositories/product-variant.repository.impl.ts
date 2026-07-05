import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { IProductVariantRepository } from "../../../domain/variant/product-variant.repository";
import { ProductVariant } from "../../../domain/variant/product-variant.entity";
import { ProductVariantMapper } from "../mappers/product-variant.mapper";

@Injectable()
export class ProductVariantRepositoryImpl implements IProductVariantRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(entity: ProductVariant): Promise<ProductVariant> {
    const model = await this.prisma.productVariant.create({
      data: ProductVariantMapper.toCreateInput(entity),
    });
    return ProductVariantMapper.toDomain(model);
  }

  async findById(id: string): Promise<ProductVariant | null> {
    const model = await this.prisma.productVariant.findUnique({
      where: { id },
    });
    return model ? ProductVariantMapper.toDomain(model) : null;
  }

  async findBySku(sku: string): Promise<ProductVariant | null> {
    const model = await this.prisma.productVariant.findUnique({
      where: { sku },
    });
    return model ? ProductVariantMapper.toDomain(model) : null;
  }

  async findByProductId(productId: string): Promise<ProductVariant[]> {
    const models = await this.prisma.productVariant.findMany({
      where: { productId },
      orderBy: { createdAt: "asc" },
    });
    return models.map(ProductVariantMapper.toDomain);
  }

  async update(entity: ProductVariant): Promise<ProductVariant> {
    const model = await this.prisma.productVariant.update({
      where: { id: entity.id },
      data: ProductVariantMapper.toUpdateInput(entity),
    });
    return ProductVariantMapper.toDomain(model);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.productVariant.delete({ where: { id } });
  }
}
