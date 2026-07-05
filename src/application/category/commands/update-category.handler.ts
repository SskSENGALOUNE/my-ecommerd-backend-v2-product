import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { UpdateCategoryCommand } from "./update-category.command";
import type { ICategoryRepository } from "../../../domain/category/category.repository";
import { CATEGORY_REPOSITORY } from "../../../domain/category/category.repository";
import { Category } from "../../../domain/category/category.entity";
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  NotFoundDomainException,
} from "../../../domain/exceptions";

@CommandHandler(UpdateCategoryCommand)
export class UpdateCategoryHandler implements ICommandHandler<UpdateCategoryCommand> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repository: ICategoryRepository,
  ) {}

  async execute(command: UpdateCategoryCommand): Promise<Category> {
    const category = await this.repository.findById(command.id);

    if (!category) {
      throw NotFoundDomainException.forResource("Category", command.id);
    }

    // A category may not be re-parented under itself or one of its descendants
    // (that would create a cycle in the tree).
    if (command.parentId !== undefined && command.parentId !== null) {
      if (command.parentId === category.id) {
        throw new BusinessRuleViolationException(
          "A category cannot be its own parent",
        );
      }
      const parent = await this.repository.findById(command.parentId);
      if (!parent) {
        throw NotFoundDomainException.forResource("Category", command.parentId);
      }
      await this.assertNotDescendant(category.id, command.parentId);
    }

    category.update(
      {
        name: command.name,
        slug: command.slug,
        description: command.description,
        parentId: command.parentId,
      },
      command.updatedBy,
    );

    // Guard slug uniqueness only when it actually changed.
    const existing = await this.repository.findBySlug(category.slug);
    if (existing && existing.id !== category.id) {
      throw new ConflictDomainException(
        `Category with slug ${category.slug} already exists`,
        { slug: category.slug },
      );
    }

    return this.repository.update(category);
  }

  /** Walk up from `candidateParentId` to make sure `categoryId` is not an ancestor. */
  private async assertNotDescendant(
    categoryId: string,
    candidateParentId: string,
  ): Promise<void> {
    let cursor: string | null = candidateParentId;
    while (cursor) {
      if (cursor === categoryId) {
        throw new BusinessRuleViolationException(
          "Cannot move a category under one of its own descendants",
        );
      }
      const node = await this.repository.findById(cursor);
      cursor = node?.parentId ?? null;
    }
  }
}
