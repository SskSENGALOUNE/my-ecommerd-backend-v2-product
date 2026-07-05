import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { IBannerRepository } from "../../../domain/banner/banner.repository";
import { Banner } from "../../../domain/banner/banner.entity";
import { BannerMapper } from "../mappers/banner.mapper";

@Injectable()
export class BannerRepositoryImpl implements IBannerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(entity: Banner): Promise<Banner> {
    const model = await this.prisma.banner.create({
      data: BannerMapper.toCreateInput(entity),
    });
    return BannerMapper.toDomain(model);
  }

  async findById(id: string): Promise<Banner | null> {
    const model = await this.prisma.banner.findUnique({ where: { id } });
    return model ? BannerMapper.toDomain(model) : null;
  }

  async findAll(): Promise<Banner[]> {
    const models = await this.prisma.banner.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return models.map(BannerMapper.toDomain);
  }

  async findActive(): Promise<Banner[]> {
    const models = await this.prisma.banner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return models.map(BannerMapper.toDomain);
  }

  async update(entity: Banner): Promise<Banner> {
    const model = await this.prisma.banner.update({
      where: { id: entity.id },
      data: BannerMapper.toUpdateInput(entity),
    });
    return BannerMapper.toDomain(model);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.banner.delete({ where: { id } });
  }
}
