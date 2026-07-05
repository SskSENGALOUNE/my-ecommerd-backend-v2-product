export class CreateVariantCommand {
  constructor(
    public readonly productId: string,
    public readonly sku: string,
    public readonly createdBy: string,
    public readonly colorId?: string | null,
    public readonly size?: string | null,
    public readonly price?: number | null,
    public readonly stock?: number,
  ) {}
}
