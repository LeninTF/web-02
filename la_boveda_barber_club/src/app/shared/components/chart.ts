import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-chart',
  template: `
    <div class="chart-wrap" [style.height.px]="height">
      <canvas #canvas></canvas>
    </div>
  `,
  styles: [
    `
      .chart-wrap { position: relative; width: 100%; min-height: 120px; }
      canvas { width: 100% !important; height: 100% !important; }
    `,
  ],
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('canvas') canvas?: ElementRef<HTMLCanvasElement>;

  @Input() tipo: ChartType = 'line';
  @Input() labels: string[] = [];
  @Input() data: number[] = [];
  @Input() seriesLabel = 'Total';
  @Input() colors: string[] = [];
  @Input() height = 260;
  @Input() horizontal = false;

  private chart?: Chart;

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(_: SimpleChanges): void {
    if (this.chart) this.render();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private palette(): string[] {
    if (this.colors.length) return this.colors;
    return ['#c9a15b', '#7c8a7a', '#5f7f9e', '#a86b6b', '#8a6f9e', '#6f8f7d', '#c17d5a'];
  }

  private render(): void {
    if (!this.canvas) return;
    this.chart?.destroy();
    const ctx = this.canvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const textColor = styles.getPropertyValue('--text-soft').trim() || '#6b6b6b';
    const gridColor = styles.getPropertyValue('--border').trim() || 'rgba(0,0,0,.08)';
    const palette = this.palette();
    const isCircular = this.tipo === 'doughnut' || this.tipo === 'pie';
    const isLine = this.tipo === 'line';

    const config: any = {
      type: this.tipo,
      data: {
        labels: this.labels,
        datasets: [
          {
            label: this.seriesLabel,
            data: this.data,
            borderColor: palette[0],
            backgroundColor: isCircular
              ? palette
              : this.tipo === 'bar'
                ? palette.map((c) => `${c}cc`)
                : `${palette[0]}22`,
            borderWidth: isLine ? 2.5 : 0,
            borderRadius: this.tipo === 'bar' ? 8 : 0,
            fill: isLine,
            tension: 0.4,
            pointRadius: isLine ? 3 : 0,
            pointBackgroundColor: palette[0],
            pointHoverRadius: 5,
            barThickness: this.tipo === 'bar' ? 22 : undefined,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: this.horizontal ? 'y' : 'x',
        plugins: {
          legend: {
            display: isCircular,
            position: 'bottom',
            labels: { color: textColor, usePointStyle: true, boxWidth: 8, padding: 16, font: { size: 12 } },
          },
          tooltip: {
            backgroundColor: 'rgba(20,18,15,0.92)',
            padding: 12,
            cornerRadius: 8,
            titleFont: { size: 12 },
            bodyFont: { size: 12 },
          },
        },
        scales: isCircular
          ? {}
          : {
              x: {
                grid: { display: false },
                ticks: { color: textColor, font: { size: 11 } },
              },
              y: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: { color: textColor, font: { size: 11 } },
              },
            },
        cutout: this.tipo === 'doughnut' ? '62%' : undefined,
      },
    };

    this.chart = new Chart(ctx, config);
  }
}
