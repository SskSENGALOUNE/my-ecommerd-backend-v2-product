import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { CreateCategoryCommand } from "./create-category.command";
import type { ICategoryRepository } from "../../../domain/category/category.repository";
import { CATEGORY_REPOSITORY } from "../../../domain/category/category.repository";
import { Category } from "../../../domain/category/category.entity";
import {
  ConflictDomainException,
  NotFoundDomainException,
} from "../../../domain/exceptions";

@CommandHandler(CreateCategoryCommand)
export class CreateCategoryHandler implements ICommandHandler<CreateCategoryCommand> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repository: ICategoryRepository,
  ) {}

  async execute(command: CreateCategoryCommand): Promise<Category> {
    const category = Category.create({
      name: command.name,
      slug: command.slug,
      description: command.description,
      parentId: command.parentId,
      createdBy: command.createdBy,
    });

    // Parent, when supplied, must reference an existing category.
    if (category.parentId) {
      const parent = await this.repository.findById(category.parentId);
      if (!parent) {
        throw NotFoundDomainException.forResource(
          "Category",
          category.parentId,
        );
      }
    }

    const existing = await this.repository.findBySlug(category.slug);
    if (existing) {
      throw new ConflictDomainException(
        `Category with slug ${category.slug} already exists`,
        { slug: category.slug },
      );
    }

    return this.repository.create(category);
  }
}
