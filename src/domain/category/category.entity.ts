import { randomUUID } from "crypto";
import { DomainValidationException } from "../exceptions";

export interface CategoryProps {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

/**
 * Rich domain entity for Category. Categories form a tree via `parentId`
 * (a root category has `parentId === null`).
 *
 * State is private and only changed through behaviour (`create`, `update`,
 * `moveTo`) so the entity can guarantee its own invariants. Persistence reads
 * rebuild it via `reconstitute`; persistence writes read it through getters.
 */
export class Category {
  private constructor(private readonly props: CategoryProps) {}

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get slug(): string {
    return this.props.slug;
  }

  get description(): string | null {
    return this.props.description;
  }

  get parentId(): string | null {
    return this.props.parentId;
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

  /** Create a brand-new Category. The entity owns its identity. */
  static create(input: {
    name: string;
    slug?: string | null;
    description?: string | null;
    parentId?: string | null;
    createdBy: string;
  }): Category {
    const now = new Date();
    const name = Category.normalizeName(input.name);
    return new Category({
      id: randomUUID(),
      name,
      slug: Category.normalizeSlug(input.slug, name),
      description: Category.normalizeDescription(input.description),
      parentId: Category.normalizeParentId(input.parentId),
      createdAt: now,
      createdBy: input.createdBy,
      updatedAt: now,
      updatedBy: input.createdBy,
    });
  }

  /** Rebuild an entity from already-persisted data (no invariants re-checked). */
  static reconstitute(props: CategoryProps): Category {
    return new Category({ ...props });
  }

  /** Apply a partial update, bumping the audit fields. */
  update(
    changes: {
      name?: string;
      slug?: string;
      description?: string | null;
      parentId?: string | null;
    },
    updatedBy: string,
  ): void {
    if (changes.name !== undefined) {
      this.props.name = Category.normalizeName(changes.name);
    }
    if (changes.slug !== undefined) {
      this.props.slug = Category.normalizeSlug(changes.slug, this.props.name);
    }
    if (changes.description !== undefined) {
      this.props.description = Category.normalizeDescription(
        changes.description,
      );
    }
    if (changes.parentId !== undefined) {
      const nextParent = Category.normalizeParentId(changes.parentId);
      if (nextParent === this.props.id) {
        throw new DomainValidationException(
          "A category cannot be its own parent",
        );
      }
      this.props.parentId = nextParent;
    }
    this.touch(updatedBy);
  }

  private touch(updatedBy: string): void {
    this.props.updatedBy = updatedBy;
    this.props.updatedAt = new Date();
  }

  private static normalizeName(name: string): string {
    const trimmed = name?.trim() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException("Category name must not be empty");
    }
    return trimmed;
  }

  /** Slugify: lower-case, collapse non-alphanumerics to single hyphens. */
  private static normalizeSlug(
    slug: string | null | undefined,
    fallbackFrom: string,
  ): string {
    const source =
      slug !== undefined && slug !== null && slug.trim().length > 0
        ? slug
        : fallbackFrom;
    const normalized = source
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (normalized.length === 0) {
      throw new DomainValidationException(
        "Category slug must contain at least one alphanumeric character",
      );
    }
    return normalized;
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

  private static normalizeParentId(parentId?: string | null): string | null {
    if (parentId === undefined || parentId === null) {
      return null;
    }
    const trimmed = parentId.trim();
    return trimmed.length === 0 ? null : trimmed;
  }
}
