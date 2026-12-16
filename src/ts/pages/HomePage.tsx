import React from 'react';
import EarthCanvas from '../components/EarthCanvas';
import Sidebar from '../components/Sidebar';
import LocationActivities from '../components/LocationActivities';
import useStore from '../store/useStore';

export default function HomePage() {
  const setSelectedLocation = useStore((state) => state.setSelectedLocation);
  const location = useStore((state) => state.selectedLocation);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Sidebar />
      <EarthCanvas onLocationSelect={setSelectedLocation} />
      <LocationActivities
        location={location}
        onLocationSelect={setSelectedLocation}
        onClose={() => setSelectedLocation(null)}
      />
    </div>
  );
}
