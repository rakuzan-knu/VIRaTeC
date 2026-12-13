import type { LearningStop } from '@/entities/learning';
import * as shapes from './engine/landmarks';
import type { Station } from './engine/station';

const MAKERS = new Map<string, Station['landmark']>(Object.entries(shapes));

export const toStations = (stops: LearningStop[]): Station[] =>
  stops.map((stop) => ({
    id: stop.step,
    step: stop.step,
    title: stop.title,
    color: stop.color,
    landmark: MAKERS.get(stop.landmark),
  }));
