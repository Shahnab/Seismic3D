import React, { useEffect, useState } from 'react';
import Globe from './components/Globe';
import Legend from './components/Legend';
import { USGS_API_URL } from './constants';
import { Earthquake, USGSFeature } from './types';
import { Activity } from 'lucide-react';

const App: React.FC = () => {
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(USGS_API_URL);
        if (!response.ok) throw new Error('Failed to fetch USGS data');
        
        const data = await response.json();
        
        const formattedData: Earthquake[] = data.features.map((f: USGSFeature) => ({
          id: f.id,
          magnitude: f.properties.mag,
          place: f.properties.place,
          time: f.properties.time,
          coordinates: {
            lon: f.geometry.coordinates[0],
            lat: f.geometry.coordinates[1],
            depth: f.geometry.coordinates[2],
          },
        }));

        setEarthquakes(formattedData);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to load live seismic data. Check connection.");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden text-white">
      {/* 3D Scene */}
      <Globe earthquakes={earthquakes} />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-6 pointer-events-none flex justify-between items-start z-10">
        <div>
          <h1 className="text-4xl font-sans font-thin tracking-tighter text-white drop-shadow-lg">
            SEISMIC <span className="font-bold text-seismic-orange">3D</span>
          </h1>
          <div className="flex items-center gap-2 mt-2 text-sm font-mono text-gray-400 bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm border border-white/10 w-fit pointer-events-auto">
             <Activity size={14} className="text-seismic-red animate-pulse" />
             <span>
               {loading ? 'INITIALIZING SENSORS...' : `LIVE FEED: ${earthquakes.length} EVENTS (PAST 365 DAYS)`}
             </span>
          </div>
        </div>
      </div>

      <Legend />
      
      {/* Footer Credit */}
      <div className="absolute bottom-6 right-6 z-10 flex flex-col items-end gap-1 font-mono text-xs text-white/30 tracking-widest pointer-events-none select-none uppercase">
        <span>Data Source: USGS</span>
        <span>Designed by Shahnab</span>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-black z-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-seismic-orange border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="font-mono text-seismic-orange animate-pulse tracking-widest">LOADING TECTONIC DATA...</p>
          </div>
        </div>
      )}

      {/* Error Toast */}
      {error && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-red-900/80 text-white px-6 py-3 rounded border border-red-500 font-mono text-sm z-50">
          {error}
        </div>
      )}
    </div>
  );
};

export default App;