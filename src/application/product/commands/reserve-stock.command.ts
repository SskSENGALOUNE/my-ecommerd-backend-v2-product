export interface ReserveStockItem {
  productId: string;
  quantity: number;
}

export class ReserveStockCommand {
  constructor(public readonly items: ReserveStockItem[]) {}
}
