import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { DeleteCategoryCommand } from "./delete-category.command";
import type { ICategoryRepository } from "../../../domain/category/category.repository";
import { CATEGORY_REPOSITORY } from "../../../domain/category/category.repository";
import { NotFoundDomainException } from "../../../domain/exceptions";

@CommandHandler(DeleteCategoryCommand)
export class DeleteCategoryHandler implements ICommandHandler<DeleteCategoryCommand> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repository: ICategoryRepository,
  ) {}

  async execute(command: DeleteCategoryCommand): Promise<void> {
    const existing = await this.repository.findById(command.id);

    if (!existing) {
      throw NotFoundDomainException.forResource("Category", command.id);
    }

    // Child categories are promoted to roots and assigned products detached
    // (parentId / categoryId -> NULL) by the ON DELETE SET NULL foreign keys.
    await this.repository.delete(command.id);
  }
}
