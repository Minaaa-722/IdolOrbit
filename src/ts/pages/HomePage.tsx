import React from 'react';
import EarthCanvas from '../components/EarthCanvas';
import Sidebar from '../components/Sidebar';

export default function HomePage() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Sidebar />
      <EarthCanvas />
    </div>
  );
}