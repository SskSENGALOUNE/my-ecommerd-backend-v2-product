export class UpdateCategoryCommand {
  constructor(
    public readonly id: string,
    public readonly updatedBy: string,
    public readonly name?: string,
    public readonly slug?: string,
    public readonly description?: string | null,
    public readonly parentId?: string | null,
  ) {}
}
