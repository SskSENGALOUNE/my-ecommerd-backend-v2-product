import { Color } from "./color.entity";

export interface IColorRepository {
  create(entity: Color): Promise<Color>;
  findById(id: string): Promise<Color | null>;
  findByName(name: string): Promise<Color | null>;
  findAll(): Promise<Color[]>;
  update(entity: Color): Promise<Color>;
  delete(id: string): Promise<void>;
}

export const COLOR_REPOSITORY = Symbol("COLOR_REPOSITORY");
