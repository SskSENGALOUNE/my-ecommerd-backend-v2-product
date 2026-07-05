import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { CreateColorCommand } from "./create-color.command";
import type { IColorRepository } from "../../../domain/color/color.repository";
import { COLOR_REPOSITORY } from "../../../domain/color/color.repository";
import { Color } from "../../../domain/color/color.entity";
import { ConflictDomainException } from "../../../domain/exceptions";

@CommandHandler(CreateColorCommand)
export class CreateColorHandler implements ICommandHandler<CreateColorCommand> {
  constructor(
    @Inject(COLOR_REPOSITORY)
    private readonly repository: IColorRepository,
  ) {}

  async execute(command: CreateColorCommand): Promise<Color> {
    const color = Color.create({
      name: command.name,
      hexCode: command.hexCode,
      createdBy: command.createdBy,
    });

    const existing = await this.repository.findByName(color.name);
    if (existing) {
      throw new ConflictDomainException(
        `Color "${color.name}" already exists`,
        { name: color.name },
      );
    }

    return this.repository.create(color);
  }
}
