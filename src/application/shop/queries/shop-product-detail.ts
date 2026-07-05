import type { Product } from "../../../domain/product/product.entity";
import type { Category } from "../../../domain/category/category.entity";
import type { ProductVariant } from "../../../domain/variant/product-variant.entity";
import type { ProductImage } from "../../../domain/image/product-image.entity";

/** Composed storefront view of a single product. */
export interface ShopProductDetail {
  product: Product;
  category: Category | null;
  variants: ProductVariant[];
  images: ProductImage[];
}
