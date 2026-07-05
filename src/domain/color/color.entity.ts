import { randomUUID } from "crypto";
import { DomainValidationException } from "../exceptions";

export interface ColorProps {
  id: string;
  name: string;
  hexCode: string;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

/** A reusable colour swatch that product variants can reference. */
export class Color {
  private constructor(private readonly props: ColorProps) {}

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get hexCode(): string {
    return this.props.hexCode;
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
    name: string;
    hexCode: string;
    createdBy: string;
  }): Color {
    const now = new Date();
    return new Color({
      id: randomUUID(),
      name: Color.normalizeName(input.name),
      hexCode: Color.normalizeHex(input.hexCode),
      createdAt: now,
      createdBy: input.createdBy,
      updatedAt: now,
      updatedBy: input.createdBy,
    });
  }

  static reconstitute(props: ColorProps): Color {
    return new Color({ ...props });
  }

  update(
    changes: { name?: string; hexCode?: string },
    updatedBy: string,
  ): void {
    if (changes.name !== undefined) {
      this.props.name = Color.normalizeName(changes.name);
    }
    if (changes.hexCode !== undefined) {
      this.props.hexCode = Color.normalizeHex(changes.hexCode);
    }
    this.props.updatedBy = updatedBy;
    this.props.updatedAt = new Date();
  }

  private static normalizeName(name: string): string {
    const trimmed = name?.trim() ?? "";
    if (trimmed.length === 0) {
      throw new DomainValidationException("Color name must not be empty");
    }
    return trimmed;
  }

  private static normalizeHex(hex: string): string {
    const trimmed = hex?.trim() ?? "";
    if (!/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
      throw new DomainValidationException(
        "Color hexCode must be a #RRGGBB hex string",
      );
    }
    return trimmed.toLowerCase();
  }
}
