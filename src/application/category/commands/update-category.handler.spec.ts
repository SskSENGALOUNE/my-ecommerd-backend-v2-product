import { UpdateCategoryHandler } from "./update-category.handler";
import { UpdateCategoryCommand } from "./update-category.command";
import { Category } from "../../../domain/category/category.entity";
import { ICategoryRepository } from "../../../domain/category/category.repository";
import {
  BusinessRuleViolationException,
  NotFoundDomainException,
} from "../../../domain/exceptions";

function makeCategory(id: string, parentId: string | null, slug: string) {
  const now = new Date();
  return Category.reconstitute({
    id,
    name: id,
    slug,
    description: null,
    parentId,
    createdAt: now,
    createdBy: "u",
    updatedAt: now,
    updatedBy: "u",
  });
}

/** In-memory fake repository driven by a map of id -> Category. */
function fakeRepo(categories: Category[]): ICategoryRepository {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  return {
    create: jest.fn(),
    findById: jest.fn(async (id: string) => byId.get(id) ?? null),
    findBySlug: jest.fn(async (slug: string) => bySlug.get(slug) ?? null),
    findChildren: jest.fn(),
    findAll: jest.fn(),
    findPaginated: jest.fn(),
    update: jest.fn(async (c: Category) => c),
    delete: jest.fn(),
  };
}

describe("UpdateCategoryHandler", () => {
  it("throws NotFound when the category does not exist", async () => {
    const handler = new UpdateCategoryHandler(fakeRepo([]));
    await expect(
      handler.execute(new UpdateCategoryCommand("missing", "u")),
    ).rejects.toBeInstanceOf(NotFoundDomainException);
  });

  it("forbids setting a category as its own parent", async () => {
    const a = makeCategory("A", null, "a");
    const handler = new UpdateCategoryHandler(fakeRepo([a]));
    await expect(
      handler.execute(new UpdateCategoryCommand("A", "u", undefined, undefined, undefined, "A")),
    ).rejects.toBeInstanceOf(BusinessRuleViolationException);
  });

  it("throws NotFound when the new parent does not exist", async () => {
    const a = makeCategory("A", null, "a");
    const handler = new UpdateCategoryHandler(fakeRepo([a]));
    await expect(
      handler.execute(new UpdateCategoryCommand("A", "u", undefined, undefined, undefined, "ghost")),
    ).rejects.toBeInstanceOf(NotFoundDomainException);
  });

  it("prevents a cycle: moving A under its own descendant B", async () => {
    // A is root; B's parent is A (B is a child of A).
    const a = makeCategory("A", null, "a");
    const b = makeCategory("B", "A", "b");
    const handler = new UpdateCategoryHandler(fakeRepo([a, b]));
    // Trying to re-parent A under B would form a cycle.
    await expect(
      handler.execute(new UpdateCategoryCommand("A", "u", undefined, undefined, undefined, "B")),
    ).rejects.toBeInstanceOf(BusinessRuleViolationException);
  });

  it("updates and saves on a valid re-parent", async () => {
    const a = makeCategory("A", null, "a");
    const b = makeCategory("B", null, "b");
    const repo = fakeRepo([a, b]);
    const handler = new UpdateCategoryHandler(repo);
    const result = await handler.execute(
      new UpdateCategoryCommand("B", "u2", "B new", undefined, undefined, "A"),
    );
    expect(result.parentId).toBe("A");
    expect(repo.update).toHaveBeenCalledTimes(1);
  });
});
