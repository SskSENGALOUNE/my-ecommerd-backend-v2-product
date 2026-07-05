import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetAllBannersQuery } from "./get-all-banners.query";
import type { IBannerRepository } from "../../../domain/banner/banner.repository";
import { BANNER_REPOSITORY } from "../../../domain/banner/banner.repository";
import type { Banner } from "../../../domain/banner/banner.entity";

@QueryHandler(GetAllBannersQuery)
export class GetAllBannersHandler implements IQueryHandler<GetAllBannersQuery> {
  constructor(
    @Inject(BANNER_REPOSITORY)
    private readonly repository: IBannerRepository,
  ) {}

  async execute(): Promise<Banner[]> {
    return this.repository.findAll();
  }
}
