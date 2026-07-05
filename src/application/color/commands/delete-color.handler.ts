import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { DeleteColorCommand } from "./delete-color.command";
import type { IColorRepository } from "../../../domain/color/color.repository";
import { COLOR_REPOSITORY } from "../../../domain/color/color.repository";
import { NotFoundDomainException } from "../../../domain/exceptions";

@CommandHandler(DeleteColorCommand)
export class DeleteColorHandler implements ICommandHandler<DeleteColorCommand> {
  constructor(
    @Inject(COLOR_REPOSITORY)
    private readonly repository: IColorRepository,
  ) {}

  async execute(command: DeleteColorCommand): Promise<void> {
    const existing = await this.repository.findById(command.id);
    if (!existing) {
      throw NotFoundDomainException.forResource("Color", command.id);
    }
    // Variants referencing this colour are detached (color_id -> NULL) by the FK.
    await this.repository.delete(command.id);
  }
}
