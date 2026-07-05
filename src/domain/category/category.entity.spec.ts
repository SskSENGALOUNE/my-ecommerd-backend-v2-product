import { Category } from "./category.entity";
import { DomainValidationException } from "../exceptions";

describe("Category entity", () => {
  const base = { name: "Electronics", createdBy: "user-1" };

  it("auto-generates a slug from the name when none is given", () => {
    const c = Category.create({ name: "Home & Garden!", createdBy: "u" });
    expect(c.slug).toBe("home-garden");
  });

  it("normalizes an explicit slug (lowercase, hyphenated)", () => {
    const c = Category.create({ ...base, slug: "My Cool Slug" });
    expect(c.slug).toBe("my-cool-slug");
  });

  it("rejects an empty name", () => {
    expect(() => Category.create({ name: "   ", createdBy: "u" })).toThrow(
      DomainValidationException,
    );
  });

  it("rejects a slug with no alphanumerics", () => {
    expect(() =>
      Category.create({ name: "ok", slug: "!!!", createdBy: "u" }),
    ).toThrow(DomainValidationException);
  });

  it("treats a blank parentId as root (null)", () => {
    const c = Category.create({ ...base, parentId: "  " });
    expect(c.parentId).toBeNull();
  });

  it("keeps a provided parentId", () => {
    const c = Category.create({ ...base, parentId: "parent-1" });
    expect(c.parentId).toBe("parent-1");
  });

  it("forbids making a category its own parent on update", () => {
    const c = Category.create(base);
    expect(() => c.update({ parentId: c.id }, "u2")).toThrow(
      DomainValidationException,
    );
  });

  it("applies partial updates and bumps updatedBy", () => {
    const c = Category.create(base);
    c.update({ name: "Gadgets", description: "  desc  " }, "user-2");
    expect(c.name).toBe("Gadgets");
    expect(c.description).toBe("desc");
    expect(c.updatedBy).toBe("user-2");
  });

  it("reconstitutes without re-validating", () => {
    const now = new Date();
    const c = Category.reconstitute({
      id: "id-1",
      name: "X",
      slug: "x",
      description: null,
      parentId: null,
      createdAt: now,
      createdBy: "u",
      updatedAt: now,
      updatedBy: "u",
    });
    expect(c.id).toBe("id-1");
    expect(c.slug).toBe("x");
  });
});
