import React, { useEffect, useRef } from 'react';
import World from '../world/Word';
import useStore from '../store/useStore';
import type { Schedule } from '../types.d';

function getLocationSummaries(schedules: Schedule[]) {
  const grouped = new Map<string, Schedule[]>();
  schedules.forEach((schedule) => {
    const location = schedule.type === 'livestream' ? schedule.platform : schedule.city;
    const activities = grouped.get(location) ?? [];
    activities.push(schedule);
    grouped.set(location, activities);
  });

  const today = new Date();
  const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  return new Map([...grouped].map(([location, activities]) => {
    const upcoming = activities.filter(({ date }) => date >= todayString).sort((a, b) => a.date.localeCompare(b.date))[0];
    const recent = upcoming ?? activities.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    return [location, { count: activities.length, date: recent?.date ?? null }];
  }));
}

export default function EarthCanvas({ onLocationSelect }: { onLocationSelect: (name: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<World | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const dom = containerRef.current;
    const world = new World({ dom, onLocationSelect });
    worldRef.current = world;
    const updateMap = (state: ReturnType<typeof useStore.getState>) => {
      const { filteredSchedules, selectedIdols, dateRange, selectedTypes } = state;
      const hasFilters = selectedIdols.length > 0 || dateRange !== null || selectedTypes.length > 0;
      const locations = hasFilters
        ? new Set(filteredSchedules.map((item) => item.type === 'livestream' ? item.platform : item.city))
        : null;
      world.setHighlightedLocations(locations);
      world.setLocationSummaries(getLocationSummaries(filteredSchedules));
    };
    const initialState = useStore.getState();
    updateMap(initialState);
    if (initialState.selectedLocation) world.focusLocation(initialState.selectedLocation);
    const unsubscribe = useStore.subscribe((state, previous) => {
      if (
        state.filteredSchedules !== previous.filteredSchedules ||
        state.selectedIdols !== previous.selectedIdols ||
        state.dateRange !== previous.dateRange ||
        state.selectedTypes !== previous.selectedTypes
      ) {
        updateMap(state);
      }
      if (state.selectedLocation !== previous.selectedLocation && state.selectedLocation) {
        world.focusLocation(state.selectedLocation);
      }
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
