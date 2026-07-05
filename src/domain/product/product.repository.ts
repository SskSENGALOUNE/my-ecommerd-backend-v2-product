import { Product } from "./product.entity";

/**
 * Domain port: speaks the Product entity only. Infrastructure adapters are
 * responsible for mapping to/from their own persistence shape.
 */
export interface IProductRepository {
  create(entity: Product): Promise<Product>;
  findById(id: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  findAll(): Promise<Product[]>;
  findPaginated(params: PaginationParams): Promise<PaginatedResult<Product>>;
  /** Public storefront listing: only active products, with optional filters. */
  findActivePaginated(
    params: ShopProductFilter,
  ): Promise<PaginatedResult<Product>>;
  update(entity: Product): Promise<Product>;
  delete(id: string): Promise<void>;
}

export interface PaginationParams {
  skip: number;
  take: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ShopProductFilter extends PaginationParams {
  categoryId?: string;
  search?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
}

export const PRODUCT_REPOSITORY = Symbol("PRODUCT_REPOSITORY");
