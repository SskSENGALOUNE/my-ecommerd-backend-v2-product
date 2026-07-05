import { Color } from "./color.entity";
import { DomainValidationException } from "../exceptions";

describe("Color entity", () => {
  it("creates a valid color and lowercases the hex", () => {
    const c = Color.create({ name: "Black", hexCode: "#00FF00", createdBy: "u" });
    expect(c.name).toBe("Black");
    expect(c.hexCode).toBe("#00ff00");
  });

  it.each(["000000", "#fff", "#12345g", "#1234567", "red"])(
    "rejects invalid hex %s",
    (hex) => {
      expect(() =>
        Color.create({ name: "x", hexCode: hex, createdBy: "u" }),
      ).toThrow(DomainValidationException);
    },
  );

  it("rejects an empty name", () => {
    expect(() =>
      Color.create({ name: "  ", hexCode: "#000000", createdBy: "u" }),
    ).toThrow(DomainValidationException);
  });

  it("updates name/hex and validates on update", () => {
    const c = Color.create({ name: "Black", hexCode: "#000000", createdBy: "u" });
    c.update({ hexCode: "#ABCDEF" }, "u2");
    expect(c.hexCode).toBe("#abcdef");
    expect(() => c.update({ hexCode: "nope" }, "u2")).toThrow(
      DomainValidationException,
    );
  });
});
