import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { GetShopCategoriesQuery } from "./get-shop-categories.query";
import type { ICategoryRepository } from "../../../domain/category/category.repository";
import { CATEGORY_REPOSITORY } from "../../../domain/category/category.repository";
import type { Category } from "../../../domain/category/category.entity";

@QueryHandler(GetShopCategoriesQuery)
export class GetShopCategoriesHandler implements IQueryHandler<GetShopCategoriesQuery> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
  ) {}

  async execute(): Promise<Category[]> {
    return this.categories.findAll();
  }
}
