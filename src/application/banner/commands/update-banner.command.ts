export class UpdateBannerCommand {
  constructor(
    public readonly id: string,
    public readonly updatedBy: string,
    public readonly title?: string,
    public readonly imageUrl?: string,
    public readonly linkUrl?: string | null,
    public readonly isActive?: boolean,
    public readonly sortOrder?: number,
  ) {}
}
