import { Component, inject } from '@angular/core';
import { UpgradeDef } from '../../models/upgrade.model';
import { FormatNumberPipe } from '../../pipes/format-number.pipe';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-upgrades-panel',
  imports: [FormatNumberPipe],
  templateUrl: './upgrades-panel.component.html',
  styleUrl: './upgrades-panel.component.scss',
})
export class UpgradesPanelComponent {
  protected readonly game = inject(GameService);

  canAfford(upg: UpgradeDef): boolean {
    return this.game.cookies() >= upg.cost;
  }

  get purchased(): UpgradeDef[] {
    const set = this.game.purchasedUpgrades();
    return this.game.UPGRADE_DEFS.filter(u => set.has(u.id));
  }

  trackById(_: number, upg: UpgradeDef): string {
    return upg.id;
  }
}
