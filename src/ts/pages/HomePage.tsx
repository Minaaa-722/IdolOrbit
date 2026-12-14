import React, { useState } from 'react';
import EarthCanvas from '../components/EarthCanvas';
import Sidebar from '../components/Sidebar';
import LocationActivities from '../components/LocationActivities';

export default function HomePage() {
  const [location, setLocation] = useState<string | null>(null);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Sidebar />
      <EarthCanvas onLocationSelect={setLocation} />
      <LocationActivities
        location={location}
        onLocationSelect={setLocation}
        onClose={() => setLocation(null)}
      />
    </div>
  );
}
