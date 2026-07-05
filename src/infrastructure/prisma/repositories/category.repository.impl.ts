import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { ICategoryRepository } from "../../../domain/category/category.repository";
import {
  PaginationParams,
  PaginatedResult,
} from "../../../domain/product/product.repository";
import { Category } from "../../../domain/category/category.entity";
import { CategoryMapper } from "../mappers/category.mapper";

@Injectable()
export class CategoryRepositoryImpl implements ICategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(entity: Category): Promise<Category> {
    const model = await this.prisma.category.create({
      data: CategoryMapper.toCreateInput(entity),
    });
    return CategoryMapper.toDomain(model);
  }

  async findById(id: string): Promise<Category | null> {
    const model = await this.prisma.category.findUnique({ where: { id } });
    return model ? CategoryMapper.toDomain(model) : null;
  }

  async findBySlug(slug: string): Promise<Category | null> {
    const model = await this.prisma.category.findUnique({ where: { slug } });
    return model ? CategoryMapper.toDomain(model) : null;
  }

  async findChildren(parentId: string): Promise<Category[]> {
    const models = await this.prisma.category.findMany({
      where: { parentId },
      orderBy: { name: "asc" },
    });
    return models.map(CategoryMapper.toDomain);
  }

  async findAll(): Promise<Category[]> {
    const models = await this.prisma.category.findMany({
      orderBy: { createdAt: "desc" },
    });
    return models.map(CategoryMapper.toDomain);
  }

  async findPaginated(
    params: PaginationParams,
  ): Promise<PaginatedResult<Category>> {
    const orderBy = {
      [params.sortBy ?? "createdAt"]: params.sortOrder ?? "desc",
    };

    const [models, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        skip: params.skip,
        take: params.take,
        orderBy,
      }),
      this.prisma.category.count(),
    ]);

    return { items: models.map(CategoryMapper.toDomain), total };
  }

  async update(entity: Category): Promise<Category> {
    const model = await this.prisma.category.update({
      where: { id: entity.id },
      data: CategoryMapper.toUpdateInput(entity),
    });
    return CategoryMapper.toDomain(model);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({ where: { id } });
  }
}
