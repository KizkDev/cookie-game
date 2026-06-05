import { Component, inject } from '@angular/core';
import { BuildingDef } from '../../models/building.model';
import { FormatNumberPipe } from '../../pipes/format-number.pipe';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-buildings-panel',
  imports: [FormatNumberPipe],
  templateUrl: './buildings-panel.component.html',
  styleUrl: './buildings-panel.component.scss',
})
export class BuildingsPanelComponent {
  protected readonly game = inject(GameService);

  canAfford(id: string): boolean {
    return this.game.cookies() >= this.game.buildingCost(id);
  }

  getCount(id: string): number {
    return this.game.buildings().find(b => b.id === id)?.count ?? 0;
  }

  trackByDef(_: number, def: BuildingDef): string {
    return def.id;
  }
}
