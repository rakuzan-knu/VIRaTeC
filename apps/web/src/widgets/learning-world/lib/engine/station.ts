import type { Model } from './models';

export interface Station {
  id: string;
  title: string;
  step: string;
  color: number;
  landmark?: (color: number) => Model;
}
