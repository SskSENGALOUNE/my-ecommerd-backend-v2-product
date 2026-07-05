import { randomUUID } from "crypto";
import { DomainValidationException } from "../exceptions";

export interface ProductVariantProps {
  id: string;
  productId: string;
  colorId: string | null;
  size: string | null;
  sku: string;
  price: number | null;
  stock: number;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

/**
 * A concrete purchasable variation of a product (a specific size/colour/SKU).
 * `price` may be null to inherit the parent product's price.
 */
export class ProductVariant {
  private constructor(private readonly props: ProductVariantProps) {}

  get id(): string {
    return this.props.id;
  }
  get productId(): string {
    return this.props.productId;
  }
  get colorId(): string | null {
    return this.props.colorId;
  }
  get size(): string | null {
    return this.props.size;
  }
  get sku(): string {
    return this.props.sku;
  }
  get price(): number | null {
    return this.props.price;
  }
  get stock(): number {
    return this.props.stock;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get createdBy(): string {
    return this.props.createdBy;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
  get updatedBy(): string {
    return this.props.updatedBy;
  }

  static create(input: {
    productId: string;
    sku: string;
    colorId?: string | null;
    size?: string | null;
    price?: number | null;
    stock?: number;
    createdBy: string;
  }): ProductVariant {
    const now = new Date();
    return new ProductVariant({
      id: randomUUID(),
      productId: input.productId,
      colorId: ProductVariant.normalizeId(input.colorId),
      size: ProductVariant.normalizeText(input.size),
      sku: ProductVariant.normalizeSku(input.sku),
      price: ProductVariant.validatePrice(input.price),
      stock: ProductVariant.validateStock(input.stock ?? 0),
      createdAt: now,
      createdBy: input.createdBy,
      updatedAt: now,
      updatedBy: input.createdBy,
    });
  }

  static reconstitute(props: ProductVariantProps): ProductVariant {
    return new ProductVariant({ ...props });
  }

  update(
    changes: {
      colorId?: string | null;
      size?: string | null;
      sku?: string;
      price?: number | null;
      stock?: number;
    },
    updatedBy: string,
  ): void {
    if (changes.colorId !== undefined) {
      this.props.colorId = ProductVariant.normalizeId(changes.colorId);
    }
    if (changes.size !== undefined) {
      this.props.size = ProductVariant.normalizeText(changes.size);
    }
    if (changes.sku !== undefined) {
      this.props.sku = ProductVariant.normalizeSku(changes.sku);
    }
    if (changes.price !== undefined) {
      this.props.price = ProductVariant.validatePrice(changes.price);
    }
    if (changes.stock !== undefined) {
      this.props.stock = ProductVariant.validateStock(changes.stock);
    }
    this.props.updatedBy = updatedBy;
    this.props.updatedAt = new Date();
  }

  private static normalizeSku(sku: string): string {
    const trimmed = sku?.trim().toUpperCase() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException("Variant SKU must not be empty");
    }
    return trimmed;
  }

  private static normalizeText(value?: string | null): string | null {
    if (value === undefined || value === null) {
      return null;
    }
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }

  private static normalizeId(value?: string | null): string | null {
    if (value === undefined || value === null) {
      return null;
    }
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }

  private static validatePrice(price?: number | null): number | null {
    if (price === undefined || price === null) {
      return null;
    }
    if (typeof price !== "number" || Number.isNaN(price) || price < 0) {
      throw new DomainValidationException(
        "Variant price must be a non-negative number",
      );
    }
    return price;
  }

  private static validateStock(stock: number): number {
    if (!Number.isInteger(stock) || stock < 0) {
      throw new DomainValidationException(
        "Variant stock must be a non-negative integer",
      );
    }
    return stock;
  }
}
