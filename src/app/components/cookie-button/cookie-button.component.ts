import { Component, inject } from '@angular/core';
import { FloatNumber } from '../../models/float.model';
import { FormatNumberPipe } from '../../pipes/format-number.pipe';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-cookie-button',
  imports: [FormatNumberPipe],
  templateUrl: './cookie-button.component.html',
  styleUrl: './cookie-button.component.scss',
})
export class CookieButtonComponent {
  protected readonly game = inject(GameService);

  floats: FloatNumber[] = [];
  pressing = false;

  private nextId = 0;

  onClick(event: MouseEvent): void {
    const power = this.game.clickPower();
    this.game.click();

    const id = this.nextId++;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.floats = [
      ...this.floats,
      {
        id,
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        value: power,
      },
    ];

    setTimeout(() => {
      this.floats = this.floats.filter(f => f.id !== id);
    }, 900);
  }

  onMouseDown(): void { this.pressing = true; }
  onMouseUp(): void   { this.pressing = false; }
}
