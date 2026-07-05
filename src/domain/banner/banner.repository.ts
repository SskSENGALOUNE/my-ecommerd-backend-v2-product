import { Banner } from "./banner.entity";

export interface IBannerRepository {
  create(entity: Banner): Promise<Banner>;
  findById(id: string): Promise<Banner | null>;
  findAll(): Promise<Banner[]>;
  /** Active banners ordered by sortOrder — for the public storefront. */
  findActive(): Promise<Banner[]>;
  update(entity: Banner): Promise<Banner>;
  delete(id: string): Promise<void>;
}

export const BANNER_REPOSITORY = Symbol("BANNER_REPOSITORY");
