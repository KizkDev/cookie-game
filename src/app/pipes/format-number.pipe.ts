import { Pipe, PipeTransform } from '@angular/core';

const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];

@Pipe({ name: 'formatNum' })
export class FormatNumberPipe implements PipeTransform {
  transform(value: number, decimals = 1): string {
    if (value < 1000) return Math.floor(value).toString();

    const tier = Math.floor(Math.log10(Math.abs(value)) / 3);
    const suffix = SUFFIXES[Math.min(tier, SUFFIXES.length - 1)];
    const scaled = value / Math.pow(1000, tier);
    return scaled.toFixed(decimals) + suffix;
  }
}
