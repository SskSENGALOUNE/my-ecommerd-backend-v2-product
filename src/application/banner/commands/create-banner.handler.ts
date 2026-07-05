import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { CreateBannerCommand } from "./create-banner.command";
import type { IBannerRepository } from "../../../domain/banner/banner.repository";
import { BANNER_REPOSITORY } from "../../../domain/banner/banner.repository";
import { Banner } from "../../../domain/banner/banner.entity";

@CommandHandler(CreateBannerCommand)
export class CreateBannerHandler implements ICommandHandler<CreateBannerCommand> {
  constructor(
    @Inject(BANNER_REPOSITORY)
    private readonly repository: IBannerRepository,
  ) {}

  async execute(command: CreateBannerCommand): Promise<Banner> {
    const banner = Banner.create({
      title: command.title,
      imageUrl: command.imageUrl,
      linkUrl: command.linkUrl,
      isActive: command.isActive,
      sortOrder: command.sortOrder,
      createdBy: command.createdBy,
    });
    return this.repository.create(banner);
  }
}
