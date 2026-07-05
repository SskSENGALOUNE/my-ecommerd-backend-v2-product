import { randomUUID } from "crypto";
import { DomainValidationException } from "../exceptions";

export interface ProductImageProps {
  id: string;
  productId: string;
  url: string;
  objectKey: string;
  alt: string | null;
  isPrimary: boolean;
  sortOrder: number;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

/**
 * An image belonging to a product. `objectKey` is the storage key (e.g. MinIO
 * object name) used to delete the underlying file; `url` is the public URL.
 */
export class ProductImage {
  private constructor(private readonly props: ProductImageProps) {}

  get id(): string {
    return this.props.id;
  }
  get productId(): string {
    return this.props.productId;
  }
  get url(): string {
    return this.props.url;
  }
  get objectKey(): string {
    return this.props.objectKey;
  }
  get alt(): string | null {
    return this.props.alt;
  }
  get isPrimary(): boolean {
    return this.props.isPrimary;
  }
  get sortOrder(): number {
    return this.props.sortOrder;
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
    url: string;
    objectKey: string;
    alt?: string | null;
    isPrimary?: boolean;
    sortOrder?: number;
    createdBy: string;
  }): ProductImage {
    const now = new Date();
    return new ProductImage({
      id: randomUUID(),
      productId: input.productId,
      url: ProductImage.requireNonEmpty(input.url, "url"),
      objectKey: ProductImage.requireNonEmpty(input.objectKey, "objectKey"),
      alt: ProductImage.normalizeText(input.alt),
      isPrimary: input.isPrimary ?? false,
      sortOrder: input.sortOrder ?? 0,
      createdAt: now,
      createdBy: input.createdBy,
      updatedAt: now,
      updatedBy: input.createdBy,
    });
  }

  static reconstitute(props: ProductImageProps): ProductImage {
    return new ProductImage({ ...props });
  }

  private static requireNonEmpty(value: string, field: string): string {
    const trimmed = value?.trim() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException(
        `Product image ${field} must not be empty`,
      );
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
}
