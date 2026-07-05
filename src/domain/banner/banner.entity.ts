import { randomUUID } from "crypto";
import { DomainValidationException } from "../exceptions";

export interface BannerProps {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

/** A promotional banner shown on the storefront. */
export class Banner {
  private constructor(private readonly props: BannerProps) {}

  get id(): string {
    return this.props.id;
  }
  get title(): string {
    return this.props.title;
  }
  get imageUrl(): string {
    return this.props.imageUrl;
  }
  get linkUrl(): string | null {
    return this.props.linkUrl;
  }
  get isActive(): boolean {
    return this.props.isActive;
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
    title: string;
    imageUrl: string;
    linkUrl?: string | null;
    isActive?: boolean;
    sortOrder?: number;
    createdBy: string;
  }): Banner {
    const now = new Date();
    return new Banner({
      id: randomUUID(),
      title: Banner.normalizeTitle(input.title),
      imageUrl: Banner.requireNonEmpty(input.imageUrl, "imageUrl"),
      linkUrl: Banner.normalizeText(input.linkUrl),
      isActive: input.isActive ?? true,
      sortOrder: Banner.validateSortOrder(input.sortOrder ?? 0),
      createdAt: now,
      createdBy: input.createdBy,
      updatedAt: now,
      updatedBy: input.createdBy,
    });
  }

  static reconstitute(props: BannerProps): Banner {
    return new Banner({ ...props });
  }

  update(
    changes: {
      title?: string;
      imageUrl?: string;
      linkUrl?: string | null;
      isActive?: boolean;
      sortOrder?: number;
    },
    updatedBy: string,
  ): void {
    if (changes.title !== undefined) {
      this.props.title = Banner.normalizeTitle(changes.title);
    }
    if (changes.imageUrl !== undefined) {
      this.props.imageUrl = Banner.requireNonEmpty(
        changes.imageUrl,
        "imageUrl",
      );
    }
    if (changes.linkUrl !== undefined) {
      this.props.linkUrl = Banner.normalizeText(changes.linkUrl);
    }
    if (changes.isActive !== undefined) {
      this.props.isActive = changes.isActive;
    }
    if (changes.sortOrder !== undefined) {
      this.props.sortOrder = Banner.validateSortOrder(changes.sortOrder);
    }
    this.props.updatedBy = updatedBy;
    this.props.updatedAt = new Date();
  }

  private static normalizeTitle(title: string): string {
    const trimmed = title?.trim() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException("Banner title must not be empty");
    }
    return trimmed;
  }

  private static requireNonEmpty(value: string, field: string): string {
    const trimmed = value?.trim() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException(`Banner ${field} must not be empty`);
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

  private static validateSortOrder(value: number): number {
    if (!Number.isInteger(value) || value < 0) {
      throw new DomainValidationException(
        "Banner sortOrder must be a non-negative integer",
      );
    }
    return value;
  }
}
