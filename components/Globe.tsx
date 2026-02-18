import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Environment, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import EarthquakePoints from './EarthquakePoints';
import { Earthquake } from '../types';
import { EARTH_RADIUS, DEPTH_SCALE_FACTOR, REAL_EARTH_RADIUS_KM } from '../constants';
import { getPositionFromLatLonDepth } from '../utils/math';

interface GlobeProps {
  earthquakes: Earthquake[];
  startTime: number;
  endTime: number;
  progress: number;
}

const CountryBorders = () => {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    // Fetch low-res country geojson
    fetch('https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(data => {
        const points: number[] = [];
        
        // Push borders out to radius ~101.25 (outside the grid) to ensure visibility
        // Calculation: 6371 - (-10 * 8) = 6451. 6451/6371 * 100 = 101.25
        const BORDER_DEPTH_OFFSET = -10; 

        const addRing = (ring: number[][]) => {
          for (let i = 0; i < ring.length - 1; i++) {
             // GeoJSON is [Lon, Lat]
             // Math util takes (Lat, Lon, Depth)
             const p1 = getPositionFromLatLonDepth(ring[i][1], ring[i][0], BORDER_DEPTH_OFFSET);
             const p2 = getPositionFromLatLonDepth(ring[i+1][1], ring[i+1][0], BORDER_DEPTH_OFFSET);
             
             points.push(p1.x, p1.y, p1.z);
             points.push(p2.x, p2.y, p2.z);
          }
        };

        data.features.forEach((feature: any) => {
           if (feature.geometry.type === 'Polygon') {
             feature.geometry.coordinates.forEach((ring: number[][]) => addRing(ring));
           } else if (feature.geometry.type === 'MultiPolygon') {
             feature.geometry.coordinates.forEach((polygon: number[][][]) => {
                polygon.forEach(ring => addRing(ring));
             });
           }
        });

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
        setGeometry(geo);
      })
      .catch(err => console.error("Failed to load country borders", err));
  }, []);

  if (!geometry) return null;

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#60a5fa" transparent opacity={0.5} blending={THREE.AdditiveBlending} />
    </lineSegments>
  );
};

const DepthShells = () => {
  const depth660 = 660 * DEPTH_SCALE_FACTOR;
  const radius660 = ((REAL_EARTH_RADIUS_KM - depth660) / REAL_EARTH_RADIUS_KM) * EARTH_RADIUS;

  return (
    <group>
      {/* 660km Discontinuity Marker */}
      {radius660 > 0 && (
        <mesh>
          <sphereGeometry args={[radius660, 32, 32]} />
          <meshBasicMaterial 
            color="#ff4d4d" 
            wireframe 
            transparent 
            opacity={0.05} 
          />
        </mesh>
      )}
      
      {/* 300km arbitrary marker for mid-range quakes */}
      {(() => {
        const d = 300 * DEPTH_SCALE_FACTOR;
        const r = ((REAL_EARTH_RADIUS_KM - d) / REAL_EARTH_RADIUS_KM) * EARTH_RADIUS;
        if (r <= 0) return null;
        return (
          <mesh>
            <sphereGeometry args={[r, 32, 32]} />
            <meshBasicMaterial 
              color="#fb923c" 
              wireframe 
              transparent 
              opacity={0.03} 
            />
          </mesh>
        );
      })()}
    </group>
  );
};

const SciFiEarth = () => {
  const groupRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const gridRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.02;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = clock.getElapsedTime() * 0.03;
      cloudsRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.1) * 0.05;
    }
    if (gridRef.current) {
       gridRef.current.rotation.y = -clock.getElapsedTime() * 0.01;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Main Glossy Surface (The "Glass" Planet) */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <meshPhysicalMaterial 
          color="#000814"
          roughness={0.02} // Extremely smooth for sharp reflections
          metalness={0.3} // Subtle metallic shine
          transmission={0.7} // Glass-like transparency
          thickness={15} // Refraction depth
          clearcoat={1.0} // High gloss topcoat
          clearcoatRoughness={0.0} // Perfect polish
          ior={1.5}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          envMapIntensity={1.5} // Enhance environment reflections
        />
      </mesh>

      {/* 2. Holographic Grid (The "Data" Layer) */}
      <mesh ref={gridRef}>
        <sphereGeometry args={[EARTH_RADIUS * 1.01, 48, 48]} />
        <meshBasicMaterial 
          color="#3b82f6" 
          wireframe 
          transparent 
          opacity={0.08}
        />
      </mesh>

      {/* 3. Subtle Cloud/Noise Layer (Atmosphere) */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[EARTH_RADIUS * 1.02, 64, 64]} />
        <meshStandardMaterial 
          color="#60a5fa"
          transparent
          opacity={0.05}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      
      {/* 4. Glowing Rim (Fresnel Simulation) */}
      <mesh scale={[1.05, 1.05, 1.05]}>
        <sphereGeometry args={[EARTH_RADIUS, 32, 32]} />
        <meshBasicMaterial
          color="#1d4ed8"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <DepthShells />
    </group>
  );
};

const Globe: React.FC<GlobeProps> = ({ earthquakes, startTime, endTime, progress }) => {
  return (
    <div className="w-full h-screen bg-black">
      <Canvas camera={{ position: [0, 20, 280], fov: 45 }}>
        <color attach="background" args={['#020205']} />
        
        {/* Lighting Setup */}
        <ambientLight intensity={0.2} />
        {/* Increased intensity for stronger specular highlights */}
        <pointLight position={[200, 200, 200]} intensity={3.0} color="#ffffff" />
        <pointLight position={[-200, -100, -100]} intensity={1.0} color="#4f46e5" /> {/* Blue rim light */}
        
        <Stars radius={300} depth={50} count={7000} factor={4} saturation={0.5} fade speed={0.5} />
        <Sparkles count={500} scale={300} size={2} speed={0.2} opacity={0.3} color="#ffffff" />
        
        <group>
          <SciFiEarth />
          <CountryBorders />
          <EarthquakePoints 
            data={earthquakes} 
            startTime={startTime} 
            endTime={endTime} 
            progress={progress} 
          />
        </group>

        <OrbitControls 
          enablePan={false} 
          minDistance={110} 
          maxDistance={500} 
          autoRotate 
          autoRotateSpeed={0.3}
          dampingFactor={0.05}
        />
        
        <Environment preset="city" blur={0.5} />
      </Canvas>
    </div>
  );
};

export default Globe;