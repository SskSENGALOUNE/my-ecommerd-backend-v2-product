import { ProductVariant } from "./product-variant.entity";

export interface IProductVariantRepository {
  create(entity: ProductVariant): Promise<ProductVariant>;
  findById(id: string): Promise<ProductVariant | null>;
  findBySku(sku: string): Promise<ProductVariant | null>;
  findByProductId(productId: string): Promise<ProductVariant[]>;
  update(entity: ProductVariant): Promise<ProductVariant>;
  delete(id: string): Promise<void>;
}

export const PRODUCT_VARIANT_REPOSITORY = Symbol("PRODUCT_VARIANT_REPOSITORY");
