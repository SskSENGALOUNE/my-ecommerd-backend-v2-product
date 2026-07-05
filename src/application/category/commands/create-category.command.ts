export class CreateCategoryCommand {
  constructor(
    public readonly name: string,
    public readonly createdBy: string,
    public readonly slug?: string | null,
    public readonly description?: string | null,
    public readonly parentId?: string | null,
  ) {}
}
