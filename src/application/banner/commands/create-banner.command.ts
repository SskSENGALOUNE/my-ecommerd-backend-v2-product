export class CreateBannerCommand {
  constructor(
    public readonly title: string,
    public readonly imageUrl: string,
    public readonly createdBy: string,
    public readonly linkUrl?: string | null,
    public readonly isActive?: boolean,
    public readonly sortOrder?: number,
  ) {}
}
