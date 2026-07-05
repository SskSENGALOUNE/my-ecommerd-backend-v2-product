export class UpdateProductCommand {
  constructor(
    public readonly id: string,
    public readonly updatedBy: string,
    public readonly name?: string,
    public readonly description?: string | null,
    public readonly sku?: string,
    public readonly price?: number,
    public readonly stock?: number,
    public readonly isActive?: boolean,
    public readonly categoryId?: string | null,
  ) {}
}
