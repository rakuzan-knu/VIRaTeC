import { useEffect, useRef, useState } from 'react';
import { LEARNING_UNITS } from '@/entities/learning';
import { REALMS } from '../lib/engine/realms';
import { World } from '../lib/engine/world';
import { toStations } from '../lib/stations';

export type WorldStatus = 'loading' | 'ready' | 'unavailable';

const FONTS = ['700 62px "Instrument Sans"', '600 32px "Instrument Sans"'];

export function useWorld(unit: number) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const [status, setStatus] = useState<WorldStatus>('loading');

  useEffect(() => {
    let cancelled = false;
    const build = () => {
      const node = canvas.current;
      const realm = REALMS[unit];
      const content = LEARNING_UNITS[unit];
      if (cancelled || !node || !realm || !content) return;
      try {
        world.current = new World(node, realm, toStations(content.stops));
        setStatus('ready');
      } catch {
        setStatus('unavailable');
      }
    };
    void Promise.all(FONTS.map((font) => document.fonts.load(font))).then(build, build);
    return () => {
      cancelled = true;
      world.current?.dispose();
      world.current = null;
    };
  }, [unit]);

  return { canvas, world, status };
}
