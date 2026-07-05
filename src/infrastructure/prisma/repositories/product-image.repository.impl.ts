import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { IProductImageRepository } from "../../../domain/image/product-image.repository";
import { ProductImage } from "../../../domain/image/product-image.entity";
import { ProductImageMapper } from "../mappers/product-image.mapper";

@Injectable()
export class ProductImageRepositoryImpl implements IProductImageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(entity: ProductImage): Promise<ProductImage> {
    const model = await this.prisma.productImage.create({
      data: ProductImageMapper.toCreateInput(entity),
    });
    return ProductImageMapper.toDomain(model);
  }

  async findById(id: string): Promise<ProductImage | null> {
    const model = await this.prisma.productImage.findUnique({ where: { id } });
    return model ? ProductImageMapper.toDomain(model) : null;
  }

  async findByProductId(productId: string): Promise<ProductImage[]> {
    const models = await this.prisma.productImage.findMany({
      where: { productId },
      orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
    });
    return models.map(ProductImageMapper.toDomain);
  }

  async clearPrimary(productId: string): Promise<void> {
    await this.prisma.productImage.updateMany({
      where: { productId, isPrimary: true },
      data: { isPrimary: false },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.productImage.delete({ where: { id } });
  }
}
