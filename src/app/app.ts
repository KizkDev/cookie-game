import { Component, inject, OnInit } from '@angular/core';
import { CookieButtonComponent } from './components/cookie-button/cookie-button.component';
import { BuildingsPanelComponent } from './components/buildings-panel/buildings-panel.component';
import { UpgradesPanelComponent } from './components/upgrades-panel/upgrades-panel.component';
import { GameService } from './services/game.service';

@Component({
  selector: 'app-root',
  imports: [CookieButtonComponent, BuildingsPanelComponent, UpgradesPanelComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly game = inject(GameService);

  async ngOnInit(): Promise<void> {
    await this.game.startLoop();
  }

  onReset(): void {
    if (confirm('¿Borrar toda la partida y empezar de cero?')) {
      this.game.resetGame();
    }
  }
}
