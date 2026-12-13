import { LEARNING_SERVICES } from '@viratec/contracts';

export const SERVICES = LEARNING_SERVICES;

export const yearGroups = () => SERVICES.map((s) => ({ label: s.short, a: s.y25, b: s.y26 }));
