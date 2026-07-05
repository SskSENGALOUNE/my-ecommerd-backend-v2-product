import { ProductVariant } from "./product-variant.entity";
import { DomainValidationException } from "../exceptions";

describe("ProductVariant entity", () => {
  const base = { productId: "p-1", sku: "sku-1", createdBy: "u" };

  it("uppercases + trims the SKU", () => {
    const v = ProductVariant.create({ ...base, sku: "  abc-1 " });
    expect(v.sku).toBe("ABC-1");
  });

  it("defaults price to null (inherit product price) and stock to 0", () => {
    const v = ProductVariant.create(base);
    expect(v.price).toBeNull();
    expect(v.stock).toBe(0);
  });

  it("accepts a numeric price and stock", () => {
    const v = ProductVariant.create({ ...base, price: 19.99, stock: 5 });
    expect(v.price).toBe(19.99);
    expect(v.stock).toBe(5);
  });

  it("rejects an empty SKU", () => {
    expect(() => ProductVariant.create({ ...base, sku: "  " })).toThrow(
      DomainValidationException,
    );
  });

  it("rejects a negative price", () => {
    expect(() => ProductVariant.create({ ...base, price: -1 })).toThrow(
      DomainValidationException,
    );
  });

  it("rejects a non-integer or negative stock", () => {
    expect(() => ProductVariant.create({ ...base, stock: -3 })).toThrow(
      DomainValidationException,
    );
    expect(() => ProductVariant.create({ ...base, stock: 1.5 })).toThrow(
      DomainValidationException,
    );
  });

  it("normalizes blank colorId/size to null on update", () => {
    const v = ProductVariant.create({ ...base, colorId: "c-1", size: "M" });
    v.update({ colorId: "  ", size: "" }, "u2");
    expect(v.colorId).toBeNull();
    expect(v.size).toBeNull();
    expect(v.updatedBy).toBe("u2");
  });
});
