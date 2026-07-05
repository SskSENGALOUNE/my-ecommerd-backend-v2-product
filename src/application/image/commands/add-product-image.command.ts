export class AddProductImageCommand {
  constructor(
    public readonly productId: string,
    public readonly filename: string,
    public readonly contentType: string,
    public readonly size: number,
    public readonly body: Buffer,
    public readonly createdBy: string,
    public readonly alt?: string | null,
    public readonly isPrimary?: boolean,
    public readonly sortOrder?: number,
  ) {}
}
