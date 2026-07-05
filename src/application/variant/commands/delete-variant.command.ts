export class DeleteVariantCommand {
  constructor(
    public readonly productId: string,
    public readonly id: string,
  ) {}
}
