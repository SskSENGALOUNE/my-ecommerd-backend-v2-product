import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetCategoryByIdQuery } from "./get-category-by-id.query";
import type { ICategoryRepository } from "../../../domain/category/category.repository";
import { CATEGORY_REPOSITORY } from "../../../domain/category/category.repository";
import { Category } from "../../../domain/category/category.entity";
import { NotFoundDomainException } from "../../../domain/exceptions";

@QueryHandler(GetCategoryByIdQuery)
export class GetCategoryByIdHandler implements IQueryHandler<GetCategoryByIdQuery> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repository: ICategoryRepository,
  ) {}

  async execute(query: GetCategoryByIdQuery): Promise<Category> {
    const result = await this.repository.findById(query.id);

    if (!result) {
      throw NotFoundDomainException.forResource("Category", query.id);
    }

    return result;
  }
}
