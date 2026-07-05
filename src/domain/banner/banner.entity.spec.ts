import { Banner } from "./banner.entity";
import { DomainValidationException } from "../exceptions";

describe("Banner entity", () => {
  const base = { title: "Sale", imageUrl: "http://x/b.png", createdBy: "u" };

  it("creates with defaults (active, sortOrder 0, linkUrl null)", () => {
    const b = Banner.create(base);
    expect(b.isActive).toBe(true);
    expect(b.sortOrder).toBe(0);
    expect(b.linkUrl).toBeNull();
  });

  it("keeps provided linkUrl/isActive/sortOrder", () => {
    const b = Banner.create({
      ...base,
      linkUrl: "/sale",
      isActive: false,
      sortOrder: 3,
    });
    expect(b.linkUrl).toBe("/sale");
    expect(b.isActive).toBe(false);
    expect(b.sortOrder).toBe(3);
  });

  it("rejects empty title or imageUrl", () => {
    expect(() => Banner.create({ ...base, title: "  " })).toThrow(
      DomainValidationException,
    );
    expect(() => Banner.create({ ...base, imageUrl: "" })).toThrow(
      DomainValidationException,
    );
  });

  it("rejects a negative sortOrder", () => {
    expect(() => Banner.create({ ...base, sortOrder: -1 })).toThrow(
      DomainValidationException,
    );
  });

  it("updates fields and can clear linkUrl", () => {
    const b = Banner.create({ ...base, linkUrl: "/x" });
    b.update({ isActive: false, linkUrl: null }, "u2");
    expect(b.isActive).toBe(false);
    expect(b.linkUrl).toBeNull();
    expect(b.updatedBy).toBe("u2");
  });
});
