import { ApiProperty } from "@nestjs/swagger";
import { Product } from "../../../domain/product/product.entity";
import { Category } from "../../../domain/category/category.entity";
import { ProductVariant } from "../../../domain/variant/product-variant.entity";
import { ProductImage } from "../../../domain/image/product-image.entity";
import { ShopProductDetail } from "../../../application/shop/queries";

/** Lightweight list item for the storefront product grid. */
export class ShopProductListItemDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true }) description: string | null;
  @ApiProperty() price: number;
  @ApiProperty({ nullable: true }) categoryId: string | null;

  static fromDomain(entity: Product): ShopProductListItemDto {
    const dto = new ShopProductListItemDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.description = entity.description;
    dto.price = entity.price;
    dto.categoryId = entity.categoryId;
    return dto;
  }
}

class ShopCategoryRefDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty() slug: string;

  static fromDomain(entity: Category): ShopCategoryRefDto {
    const dto = new ShopCategoryRefDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.slug = entity.slug;
    return dto;
  }
}

class ShopVariantDto {
  @ApiProperty() id: string;
  @ApiProperty() sku: string;
  @ApiProperty({ nullable: true }) size: string | null;
  @ApiProperty({ nullable: true }) colorId: string | null;
  @ApiProperty({ nullable: true }) price: number | null;
  @ApiProperty() stock: number;

  static fromDomain(entity: ProductVariant): ShopVariantDto {
    const dto = new ShopVariantDto();
    dto.id = entity.id;
    dto.sku = entity.sku;
    dto.size = entity.size;
    dto.colorId = entity.colorId;
    dto.price = entity.price;
    dto.stock = entity.stock;
    return dto;
  }
}

class ShopImageDto {
  @ApiProperty() id: string;
  @ApiProperty() url: string;
  @ApiProperty({ nullable: true }) alt: string | null;
  @ApiProperty() isPrimary: boolean;
  @ApiProperty() sortOrder: number;

  static fromDomain(entity: ProductImage): ShopImageDto {
    const dto = new ShopImageDto();
    dto.id = entity.id;
    dto.url = entity.url;
    dto.alt = entity.alt;
    dto.isPrimary = entity.isPrimary;
    dto.sortOrder = entity.sortOrder;
    return dto;
  }
}

/** Full storefront product detail: product + category + variants + images. */
export class ShopProductDetailDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true }) description: string | null;
  @ApiProperty() price: number;
  @ApiProperty({ type: ShopCategoryRefDto, nullable: true })
  category: ShopCategoryRefDto | null;
  @ApiProperty({ type: [ShopVariantDto] }) variants: ShopVariantDto[];
  @ApiProperty({ type: [ShopImageDto] }) images: ShopImageDto[];

  static fromDetail(detail: ShopProductDetail): ShopProductDetailDto {
    const dto = new ShopProductDetailDto();
    dto.id = detail.product.id;
    dto.name = detail.product.name;
    dto.description = detail.product.description;
    dto.price = detail.product.price;
    dto.category = detail.category
      ? ShopCategoryRefDto.fromDomain(detail.category)
      : null;
    dto.variants = detail.variants.map(ShopVariantDto.fromDomain);
    dto.images = detail.images.map(ShopImageDto.fromDomain);
    return dto;
  }
}
