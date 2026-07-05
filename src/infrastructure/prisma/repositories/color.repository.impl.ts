import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { IColorRepository } from "../../../domain/color/color.repository";
import { Color } from "../../../domain/color/color.entity";
import { ColorMapper } from "../mappers/color.mapper";

@Injectable()
export class ColorRepositoryImpl implements IColorRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(entity: Color): Promise<Color> {
    const model = await this.prisma.color.create({
      data: ColorMapper.toCreateInput(entity),
    });
    return ColorMapper.toDomain(model);
  }

  async findById(id: string): Promise<Color | null> {
    const model = await this.prisma.color.findUnique({ where: { id } });
    return model ? ColorMapper.toDomain(model) : null;
  }

  async findByName(name: string): Promise<Color | null> {
    const model = await this.prisma.color.findUnique({ where: { name } });
    return model ? ColorMapper.toDomain(model) : null;
  }

  async findAll(): Promise<Color[]> {
    const models = await this.prisma.color.findMany({
      orderBy: { name: "asc" },
    });
    return models.map(ColorMapper.toDomain);
  }

  async update(entity: Color): Promise<Color> {
    const model = await this.prisma.color.update({
      where: { id: entity.id },
      data: ColorMapper.toUpdateInput(entity),
    });
    return ColorMapper.toDomain(model);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.color.delete({ where: { id } });
  }
}
