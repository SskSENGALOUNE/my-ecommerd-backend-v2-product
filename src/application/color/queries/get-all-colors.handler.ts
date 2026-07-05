import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetAllColorsQuery } from "./get-all-colors.query";
import type { IColorRepository } from "../../../domain/color/color.repository";
import { COLOR_REPOSITORY } from "../../../domain/color/color.repository";
import type { Color } from "../../../domain/color/color.entity";

@QueryHandler(GetAllColorsQuery)
export class GetAllColorsHandler implements IQueryHandler<GetAllColorsQuery> {
  constructor(
    @Inject(COLOR_REPOSITORY)
    private readonly repository: IColorRepository,
  ) {}

  async execute(): Promise<Color[]> {
    return this.repository.findAll();
  }
}
