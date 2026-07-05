import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { DeleteProductImageCommand } from "./delete-product-image.command";
import type { IProductImageRepository } from "../../../domain/image/product-image.repository";
import { PRODUCT_IMAGE_REPOSITORY } from "../../../domain/image/product-image.repository";
import type { IFileStorage } from "../../../domain/storage/file-storage";
import { FILE_STORAGE } from "../../../domain/storage/file-storage";
import { NotFoundDomainException } from "../../../domain/exceptions";

@CommandHandler(DeleteProductImageCommand)
export class DeleteProductImageHandler implements ICommandHandler<DeleteProductImageCommand> {
  constructor(
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly images: IProductImageRepository,
    @Inject(FILE_STORAGE)
    private readonly storage: IFileStorage,
  ) {}

  async execute(command: DeleteProductImageCommand): Promise<void> {
    const image = await this.images.findById(command.imageId);
    if (!image || image.productId !== command.productId) {
      throw NotFoundDomainException.forResource(
        "ProductImage",
        command.imageId,
      );
    }

    await this.images.delete(image.id);
    // Best-effort removal of the underlying object; row is already gone.
    await this.storage.remove(image.objectKey).catch(() => undefined);
  }
}
