import React, { useEffect, useRef } from 'react';
import World from '../world/Word';

export default function EarthCanvas({ onLocationSelect }: { onLocationSelect: (name: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<World | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const dom = containerRef.current;
    worldRef.current = new World({ dom, onLocationSelect });

    return () => {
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
