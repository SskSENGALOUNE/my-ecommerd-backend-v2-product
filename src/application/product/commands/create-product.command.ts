export class CreateProductCommand {
  constructor(
    public readonly name: string,
    public readonly sku: string,
    public readonly price: number,
    public readonly createdBy: string,
    public readonly description?: string | null,
    public readonly stock?: number,
    public readonly categoryId?: string | null,
  ) {}
}
