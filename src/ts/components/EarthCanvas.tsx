import React, { useEffect, useRef } from 'react';
import World from '../world/Word';
import useStore from '../store/useStore';

export default function EarthCanvas({ onLocationSelect }: { onLocationSelect: (name: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<World | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const dom = containerRef.current;
    const world = new World({ dom, onLocationSelect });
    worldRef.current = world;
    const updateLocations = ({ selectedIdols, schedules }: ReturnType<typeof useStore.getState>) => {
      const locations = selectedIdols.length ? new Set(schedules.flatMap((item) =>
        selectedIdols.includes(item.idolName) ? [item.type === 'livestream' ? item.platform : item.city] : []
      )) : null;
      world.setHighlightedLocations(locations);
    };
    updateLocations(useStore.getState());
    const unsubscribe = useStore.subscribe((state, previous) => {
      if (state.selectedIdols !== previous.selectedIdols) updateLocations(state);
    });

    return () => {
      unsubscribe();
      // TODO: proper Three.js cleanup (dispose renderer, scene, etc.)
      worldRef.current = null;
    };
  }, [onLocationSelect]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', background: '#010826' }}
    />
  );
}
