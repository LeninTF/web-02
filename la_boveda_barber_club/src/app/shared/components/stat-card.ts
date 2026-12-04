import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  styleUrl: './stat-card.scss',
  template: `
    <div class="stat" [class]="'accent-' + accent()">
      <span class="stat-rule"></span>
      <div class="stat-head">
        <span class="stat-icon material-symbols-rounded">{{ icon() }}</span>
        <span class="stat-label">{{ label() }}</span>
        @if (trend()) {
          <span class="stat-trend" [class.down]="trend()!.startsWith('-')">
            <span class="material-symbols-rounded">{{ trend()!.startsWith('-') ? 'south_east' : 'north_east' }}</span>
            {{ trend() }}
          </span>
        }
      </div>
      <div class="stat-value">{{ value() }}</div>
      @if (sub()) {
        <div class="stat-sub">{{ sub() }}</div>
      }
    </div>
  `,
})
export class StatCardComponent {
  readonly icon = input('insights');
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  readonly sub = input('');
  readonly trend = input('');
  readonly accent = input<'gold' | 'green' | 'blue' | 'red' | 'violet'>('gold');
}
