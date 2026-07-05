import { ProductImage } from "./product-image.entity";

export interface IProductImageRepository {
  create(entity: ProductImage): Promise<ProductImage>;
  findById(id: string): Promise<ProductImage | null>;
  findByProductId(productId: string): Promise<ProductImage[]>;
  /** Clear the `isPrimary` flag on every image of a product (before setting a new one). */
  clearPrimary(productId: string): Promise<void>;
  delete(id: string): Promise<void>;
}

export const PRODUCT_IMAGE_REPOSITORY = Symbol("PRODUCT_IMAGE_REPOSITORY");
