import { randomUUID } from "crypto";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { AddProductImageCommand } from "./add-product-image.command";
import type { IProductImageRepository } from "../../../domain/image/product-image.repository";
import { PRODUCT_IMAGE_REPOSITORY } from "../../../domain/image/product-image.repository";
import type { IProductRepository } from "../../../domain/product/product.repository";
import { PRODUCT_REPOSITORY } from "../../../domain/product/product.repository";
import type { IFileStorage } from "../../../domain/storage/file-storage";
import { FILE_STORAGE } from "../../../domain/storage/file-storage";
import { ProductImage } from "../../../domain/image/product-image.entity";
import { NotFoundDomainException } from "../../../domain/exceptions";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

@CommandHandler(AddProductImageCommand)
export class AddProductImageHandler implements ICommandHandler<AddProductImageCommand> {
  constructor(
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly images: IProductImageRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly products: IProductRepository,
    @Inject(FILE_STORAGE)
    private readonly storage: IFileStorage,
  ) {}

  async execute(command: AddProductImageCommand): Promise<ProductImage> {
    const product = await this.products.findById(command.productId);
    if (!product) {
      throw NotFoundDomainException.forResource("Product", command.productId);
    }

    const key = `products/${command.productId}/${randomUUID()}.${this.extension(
      command.filename,
      command.contentType,
    )}`;

    const url = await this.storage.upload({
      key,
      body: command.body,
      contentType: command.contentType,
      size: command.size,
    });

    try {
      if (command.isPrimary) {
        await this.images.clearPrimary(command.productId);
      }

      const image = ProductImage.create({
        productId: command.productId,
        url,
        objectKey: key,
        alt: command.alt,
        isPrimary: command.isPrimary,
        sortOrder: command.sortOrder,
        createdBy: command.createdBy,
      });

      return await this.images.create(image);
    } catch (err) {
      // Compensate: the object was uploaded but the DB row failed — remove it.
      await this.storage.remove(key).catch(() => undefined);
      throw err;
    }
  }

  private extension(filename: string, contentType: string): string {
    const fromMime = EXT_BY_MIME[contentType];
    if (fromMime) {
      return fromMime;
    }
    const dot = filename.lastIndexOf(".");
    const ext =
      dot >= 0
        ? filename
            .slice(dot + 1)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "")
        : "";
    return ext.length > 0 ? ext : "bin";
  }
}
