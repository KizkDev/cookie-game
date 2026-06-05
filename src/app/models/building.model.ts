export interface BuildingDef {
  id: string;
  name: string;
  icon: string;
  baseCost: number;
  baseRate: number;
  description: string;
  flavorText: string;
}

export interface BuildingState {
  id: string;
  count: number;
}
