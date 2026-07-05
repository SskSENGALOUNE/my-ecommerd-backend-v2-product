export class UpdateVariantCommand {
  constructor(
    public readonly productId: string,
    public readonly id: string,
    public readonly updatedBy: string,
    public readonly colorId?: string | null,
    public readonly size?: string | null,
    public readonly sku?: string,
    public readonly price?: number | null,
    public readonly stock?: number,
  ) {}
}
