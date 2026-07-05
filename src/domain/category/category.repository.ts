import { Category } from "./category.entity";
import {
  PaginatedResult,
  PaginationParams,
} from "../product/product.repository";

/**
 * Domain port: speaks the Category entity only. Infrastructure adapters are
 * responsible for mapping to/from their own persistence shape.
 */
export interface ICategoryRepository {
  create(entity: Category): Promise<Category>;
  findById(id: string): Promise<Category | null>;
  findBySlug(slug: string): Promise<Category | null>;
  findChildren(parentId: string): Promise<Category[]>;
  findAll(): Promise<Category[]>;
  findPaginated(params: PaginationParams): Promise<PaginatedResult<Category>>;
  update(entity: Category): Promise<Category>;
  delete(id: string): Promise<void>;
}

export const CATEGORY_REPOSITORY = Symbol("CATEGORY_REPOSITORY");
