import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { Prisma } from "@prisma/client";
import {
  IProductRepository,
  PaginationParams,
  PaginatedResult,
  ShopProductFilter,
} from "../../../domain/product/product.repository";
import { Product } from "../../../domain/product/product.entity";
import { ProductMapper } from "../mappers/product.mapper";

@Injectable()
export class ProductRepositoryImpl implements IProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(entity: Product): Promise<Product> {
    const model = await this.prisma.product.create({
      data: ProductMapper.toCreateInput(entity),
    });
    return ProductMapper.toDomain(model);
  }

  async findById(id: string): Promise<Product | null> {
    const model = await this.prisma.product.findUnique({ where: { id } });
    return model ? ProductMapper.toDomain(model) : null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const model = await this.prisma.product.findUnique({ where: { sku } });
    return model ? ProductMapper.toDomain(model) : null;
  }

  async findAll(): Promise<Product[]> {
    const models = await this.prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });
    return models.map(ProductMapper.toDomain);
  }

  async findPaginated(
    params: PaginationParams,
  ): Promise<PaginatedResult<Product>> {
    const orderBy = {
      [params.sortBy ?? "createdAt"]: params.sortOrder ?? "desc",
    };

    const [models, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        skip: params.skip,
        take: params.take,
        orderBy,
      }),
      this.prisma.product.count(),
    ]);

    return { items: models.map(ProductMapper.toDomain), total };
  }

  async findActivePaginated(
    params: ShopProductFilter,
  ): Promise<PaginatedResult<Product>> {
    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(params.categoryId ? { categoryId: params.categoryId } : {}),
      ...(params.search
        ? { name: { contains: params.search, mode: "insensitive" } }
        : {}),
    };

    const orderBy = {
      [params.sortBy ?? "createdAt"]: params.sortOrder ?? "desc",
    };

    const [models, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip: params.skip,
        take: params.take,
        orderBy,
      }),
      this.prisma.product.count({ where }),
    ]);

    return { items: models.map(ProductMapper.toDomain), total };
  }

  async update(entity: Product): Promise<Product> {
    const model = await this.prisma.product.update({
      where: { id: entity.id },
      data: ProductMapper.toUpdateInput(entity),
    });
    return ProductMapper.toDomain(model);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.product.delete({ where: { id } });
  }
}
