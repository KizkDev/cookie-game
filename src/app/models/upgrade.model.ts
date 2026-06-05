export type UpgradeEffect = 'click' | 'building';

export interface UpgradeDef {
  id: string;
  name: string;
  icon: string;
  cost: number;
  description: string;
  effect: UpgradeEffect;
  target?: string;
  multiplier: number;
  unlockCookies?: number;
  unlockBuilding?: { id: string; count: number };
}
