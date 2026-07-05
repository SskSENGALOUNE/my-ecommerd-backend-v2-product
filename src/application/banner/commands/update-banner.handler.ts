import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { UpdateBannerCommand } from "./update-banner.command";
import type { IBannerRepository } from "../../../domain/banner/banner.repository";
import { BANNER_REPOSITORY } from "../../../domain/banner/banner.repository";
import { Banner } from "../../../domain/banner/banner.entity";
import { NotFoundDomainException } from "../../../domain/exceptions";

@CommandHandler(UpdateBannerCommand)
export class UpdateBannerHandler implements ICommandHandler<UpdateBannerCommand> {
  constructor(
    @Inject(BANNER_REPOSITORY)
    private readonly repository: IBannerRepository,
  ) {}

  async execute(command: UpdateBannerCommand): Promise<Banner> {
    const banner = await this.repository.findById(command.id);
    if (!banner) {
      throw NotFoundDomainException.forResource("Banner", command.id);
    }

    banner.update(
      {
        title: command.title,
        imageUrl: command.imageUrl,
        linkUrl: command.linkUrl,
        isActive: command.isActive,
        sortOrder: command.sortOrder,
      },
      command.updatedBy,
    );

    return this.repository.update(banner);
  }
}
