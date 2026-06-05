import { Injectable, computed, inject, signal } from '@angular/core';
import { BUILDING_DEFS } from '../data/buildings.data';
import { UPGRADE_DEFS } from '../data/upgrades.data';
import { BuildingState } from '../models/building.model';
import { CryptoService } from './crypto.service';

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly crypto = inject(CryptoService);

  readonly BUILDING_DEFS = BUILDING_DEFS;
  readonly UPGRADE_DEFS = UPGRADE_DEFS;

  readonly cookies = signal(0);
  readonly totalCookies = signal(0);

  readonly buildings = signal<BuildingState[]>(
    BUILDING_DEFS.map(b => ({ id: b.id, count: 0 }))
  );

  readonly purchasedUpgrades = signal<Set<string>>(new Set());

  // ── Computed ─────────────────────────────────────────────────────────

  readonly clickPower = computed(() => {
    let power = 1;
    for (const upg of UPGRADE_DEFS) {
      if (upg.effect === 'click' && this.purchasedUpgrades().has(upg.id)) {
        power *= upg.multiplier;
      }
    }
    return power;
  });

  readonly buildingMultipliers = computed(() => {
    const result: Record<string, number> = {};
    for (const upg of UPGRADE_DEFS) {
      if (upg.effect === 'building' && upg.target && this.purchasedUpgrades().has(upg.id)) {
        result[upg.target] = (result[upg.target] ?? 1) * upg.multiplier;
      }
    }
    return result;
  });

  readonly cookiesPerSecond = computed(() => {
    const mults = this.buildingMultipliers();
    return this.buildings().reduce((sum, b) => {
      const def = BUILDING_DEFS.find(d => d.id === b.id)!;
      const mult = mults[b.id] ?? 1;
      return sum + b.count * def.baseRate * mult;
    }, 0);
  });

  readonly unlockedUpgrades = computed(() => {
    const purchased = this.purchasedUpgrades();
    const total = this.totalCookies();
    const buildingMap = this.buildingMap();

    return UPGRADE_DEFS.filter(upg => {
      if (purchased.has(upg.id)) return false;
      if (upg.unlockCookies !== undefined && total < upg.unlockCookies) return false;
      if (upg.unlockBuilding) {
        const owned = buildingMap[upg.unlockBuilding.id] ?? 0;
        if (owned < upg.unlockBuilding.count) return false;
      }
      return true;
    });
  });

  private readonly buildingMap = computed(() => {
    const map: Record<string, number> = {};
    for (const b of this.buildings()) map[b.id] = b.count;
    return map;
  });

  // ── Actions ──────────────────────────────────────────────────────────

  click(): void {
    const power = this.clickPower();
    this.cookies.update(c => c + power);
    this.totalCookies.update(t => t + power);
  }

  buyBuilding(id: string): boolean {
    const cost = this.buildingCost(id);
    if (this.cookies() < cost) return false;

    this.cookies.update(c => c - cost);
    this.buildings.update(bs =>
      bs.map(b => (b.id === id ? { ...b, count: b.count + 1 } : b))
    );
    return true;
  }

  buyUpgrade(id: string): boolean {
    const upg = UPGRADE_DEFS.find(u => u.id === id);
    if (!upg || this.cookies() < upg.cost || this.purchasedUpgrades().has(id)) return false;

    this.cookies.update(c => c - upg.cost);
    this.purchasedUpgrades.update(s => new Set([...s, id]));
    return true;
  }

  buildingCost(id: string): number {
    const def = BUILDING_DEFS.find(b => b.id === id)!;
    const owned = this.buildingMap()[id] ?? 0;
    return Math.floor(def.baseCost * Math.pow(1.15, owned));
  }

  buildingRate(id: string): number {
    const def = BUILDING_DEFS.find(b => b.id === id)!;
    const mult = this.buildingMultipliers()[id] ?? 1;
    const owned = this.buildingMap()[id] ?? 0;
    return def.baseRate * mult * owned;
  }

  // ── Persistence ──────────────────────────────────────────────────────

  private static readonly SAVE_KEY = 'clicker-game-save';

  async saveGame(): Promise<void> {
    const payload = JSON.stringify({
      cookies: this.cookies(),
      totalCookies: this.totalCookies(),
      buildings: this.buildings(),
      purchasedUpgrades: [...this.purchasedUpgrades()],
    });
    const encrypted = await this.crypto.encrypt(payload);
    localStorage.setItem(GameService.SAVE_KEY, encrypted);
  }

  async loadGame(): Promise<void> {
    const raw = localStorage.getItem(GameService.SAVE_KEY);
    if (!raw) return;

    try {
      const decrypted = await this.crypto.decrypt(raw);
      const data = JSON.parse(decrypted);
      if (typeof data.cookies === 'number')      this.cookies.set(data.cookies);
      if (typeof data.totalCookies === 'number') this.totalCookies.set(data.totalCookies);
      if (Array.isArray(data.buildings))         this.buildings.set(data.buildings);
      if (Array.isArray(data.purchasedUpgrades)) this.purchasedUpgrades.set(new Set(data.purchasedUpgrades));
    } catch {
      // Tampered or corrupt — wipe and start fresh
      localStorage.removeItem(GameService.SAVE_KEY);
    }
  }

  resetGame(): void {
    localStorage.removeItem(GameService.SAVE_KEY);
    this.cookies.set(0);
    this.totalCookies.set(0);
    this.buildings.set(BUILDING_DEFS.map(b => ({ id: b.id, count: 0 })));
    this.purchasedUpgrades.set(new Set());
  }

  // ── Game loop ─────────────────────────────────────────────────────────

  async startLoop(): Promise<void> {
    await this.loadGame();

    let tick = 0;
    setInterval(() => {
      const gain = this.cookiesPerSecond() / 10;
      if (gain > 0) {
        this.cookies.update(c => c + gain);
        this.totalCookies.update(t => t + gain);
      }
      tick++;
      if (tick % 300 === 0) this.saveGame(); // auto-save every 30s
    }, 100);

    window.addEventListener('beforeunload', () => this.saveGame());
  }
}
