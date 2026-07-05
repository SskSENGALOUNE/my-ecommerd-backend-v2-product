import { randomUUID } from "crypto";
import { DomainValidationException } from "../exceptions";

export interface ProductProps {
  id: string;
  name: string;
  description: string | null;
  sku: string;
  price: number;
  stock: number;
  isActive: boolean;
  categoryId: string | null;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

/**
 * Rich domain entity for Product.
 *
 * State is private and only changed through behaviour (`create`, `update`,
 * `adjustStock`, `activate`/`deactivate`) so the entity can guarantee its own
 * invariants. Persistence reads rebuild it via `reconstitute`; persistence
 * writes read it through the public getters.
 */
export class Product {
  private constructor(private readonly props: ProductProps) {}

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string | null {
    return this.props.description;
  }

  get sku(): string {
    return this.props.sku;
  }

  get price(): number {
    return this.props.price;
  }

  get stock(): number {
    return this.props.stock;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get categoryId(): string | null {
    return this.props.categoryId;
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

  /** Create a brand-new Product. The entity owns its identity. */
  static create(input: {
    name: string;
    description?: string | null;
    sku: string;
    price: number;
    stock?: number;
    categoryId?: string | null;
    createdBy: string;
  }): Product {
    const now = new Date();
    return new Product({
      id: randomUUID(),
      name: Product.normalizeName(input.name),
      description: Product.normalizeDescription(input.description),
      sku: Product.normalizeSku(input.sku),
      price: Product.validatePrice(input.price),
      stock: Product.validateStock(input.stock ?? 0),
      isActive: true,
      categoryId: Product.normalizeCategoryId(input.categoryId),
      createdAt: now,
      createdBy: input.createdBy,
      updatedAt: now,
      updatedBy: input.createdBy,
    });
  }

  /** Rebuild an entity from already-persisted data (no invariants re-checked). */
  static reconstitute(props: ProductProps): Product {
    return new Product({ ...props });
  }

  /** Apply a partial update, bumping the audit fields. */
  update(
    changes: {
      name?: string;
      description?: string | null;
      sku?: string;
      price?: number;
      stock?: number;
      isActive?: boolean;
      categoryId?: string | null;
    },
    updatedBy: string,
  ): void {
    if (changes.name !== undefined) {
      this.props.name = Product.normalizeName(changes.name);
    }
    if (changes.description !== undefined) {
      this.props.description = Product.normalizeDescription(
        changes.description,
      );
    }
    if (changes.sku !== undefined) {
      this.props.sku = Product.normalizeSku(changes.sku);
    }
    if (changes.price !== undefined) {
      this.props.price = Product.validatePrice(changes.price);
    }
    if (changes.stock !== undefined) {
      this.props.stock = Product.validateStock(changes.stock);
    }
    if (changes.isActive !== undefined) {
      this.props.isActive = changes.isActive;
    }
    if (changes.categoryId !== undefined) {
      this.props.categoryId = Product.normalizeCategoryId(changes.categoryId);
    }
    this.touch(updatedBy);
  }

  /** Increase or decrease stock by a delta; never allows it to go negative. */
  adjustStock(delta: number, updatedBy: string): void {
    const next = this.props.stock + delta;
    if (next < 0) {
      throw new DomainValidationException(
        `Insufficient stock: cannot reduce ${this.props.stock} by ${Math.abs(delta)}`,
      );
    }
    this.props.stock = next;
    this.touch(updatedBy);
  }

  activate(updatedBy: string): void {
    this.props.isActive = true;
    this.touch(updatedBy);
  }

  deactivate(updatedBy: string): void {
    this.props.isActive = false;
    this.touch(updatedBy);
  }

  private touch(updatedBy: string): void {
    this.props.updatedBy = updatedBy;
    this.props.updatedAt = new Date();
  }

  private static normalizeName(name: string): string {
    const trimmed = name?.trim() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException("Product name must not be empty");
    }
    return trimmed;
  }

  private static normalizeSku(sku: string): string {
    const trimmed = sku?.trim().toUpperCase() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException("Product SKU must not be empty");
    }
    return trimmed;
  }

  private static normalizeDescription(
    description?: string | null,
  ): string | null {
    if (description === undefined || description === null) {
      return null;
    }
    const trimmed = description.trim();
    return trimmed.length === 0 ? null : trimmed;
  }

  private static validatePrice(price: number): number {
    if (typeof price !== "number" || Number.isNaN(price) || price < 0) {
      throw new DomainValidationException(
        "Product price must be a non-negative number",
      );
    }
    return price;
  }

  private static normalizeCategoryId(
    categoryId?: string | null,
  ): string | null {
    if (categoryId === undefined || categoryId === null) {
      return null;
    }
    const trimmed = categoryId.trim();
    return trimmed.length === 0 ? null : trimmed;
  }

  private static validateStock(stock: number): number {
    if (!Number.isInteger(stock) || stock < 0) {
      throw new DomainValidationException(
        "Product stock must be a non-negative integer",
      );
    }
    return stock;
  }
}
