import { AddProductImageHandler } from "./add-product-image.handler";
import { AddProductImageCommand } from "./add-product-image.command";
import { Product } from "../../../domain/product/product.entity";
import { ProductImage } from "../../../domain/image/product-image.entity";
import { IProductImageRepository } from "../../../domain/image/product-image.repository";
import { IProductRepository } from "../../../domain/product/product.repository";
import { IFileStorage } from "../../../domain/storage/file-storage";
import { NotFoundDomainException } from "../../../domain/exceptions";

const aProduct = () =>
  Product.create({ name: "P", sku: "SKU-1", price: 10, createdBy: "u" });

function mocks(product: Product | null) {
  const images: jest.Mocked<IProductImageRepository> = {
    create: jest.fn(async (img: ProductImage) => img),
    findById: jest.fn(),
    findByProductId: jest.fn(),
    clearPrimary: jest.fn(async () => undefined),
    delete: jest.fn(),
  };
  const products: jest.Mocked<IProductRepository> = {
    create: jest.fn(),
    findById: jest.fn(async () => product),
    findBySku: jest.fn(),
    findAll: jest.fn(),
    findPaginated: jest.fn(),
    findActivePaginated: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const storage: jest.Mocked<IFileStorage> = {
    upload: jest.fn(async () => "http://minio/product-images/x.png"),
    remove: jest.fn(async () => undefined),
  };
  return { images, products, storage };
}

const cmd = (isPrimary = true) =>
  new AddProductImageCommand(
    "prod-1",
    "front.png",
    "image/png",
    123,
    Buffer.from("x"),
    "user-1",
    "alt text",
    isPrimary,
    0,
  );

describe("AddProductImageHandler", () => {
  it("throws NotFound and never uploads when the product is missing", async () => {
    const { images, products, storage } = mocks(null);
    const handler = new AddProductImageHandler(images, products, storage);
    await expect(handler.execute(cmd())).rejects.toBeInstanceOf(
      NotFoundDomainException,
    );
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it("uploads, clears the previous primary, and persists the image", async () => {
    const { images, products, storage } = mocks(aProduct());
    const handler = new AddProductImageHandler(images, products, storage);
    const result = await handler.execute(cmd(true));
    expect(storage.upload).toHaveBeenCalledTimes(1);
    expect(images.clearPrimary).toHaveBeenCalledWith("prod-1");
    expect(result.url).toBe("http://minio/product-images/x.png");
    expect(result.isPrimary).toBe(true);
  });

  it("does not clear primary when isPrimary is false", async () => {
    const { images, products, storage } = mocks(aProduct());
    const handler = new AddProductImageHandler(images, products, storage);
    await handler.execute(cmd(false));
    expect(images.clearPrimary).not.toHaveBeenCalled();
  });

  it("compensates by removing the uploaded object when the DB write fails", async () => {
    const { images, products, storage } = mocks(aProduct());
    images.create.mockRejectedValueOnce(new Error("db down"));
    const handler = new AddProductImageHandler(images, products, storage);

    await expect(handler.execute(cmd(false))).rejects.toThrow("db down");

    // the exact key was passed to upload; the same key must be removed
    const uploadedKey = storage.upload.mock.calls[0][0].key;
    expect(storage.remove).toHaveBeenCalledWith(uploadedKey);
  });
});
