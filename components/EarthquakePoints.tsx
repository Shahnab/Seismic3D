import React, { useLayoutEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Earthquake } from '../types';
import { getPositionFromLatLonDepth, getColorFromMagnitude } from '../utils/math';

interface Props {
  data: Earthquake[];
}

const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

const EarthquakePoints: React.FC<Props> = ({ data }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Create geometries and materials only once
  const geometry = useMemo(() => new THREE.SphereGeometry(0.4, 8, 8), []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ 
    toneMapped: false,
    color: 0xffffff
  }), []);

  useLayoutEffect(() => {
    if (!meshRef.current) return;

    // Update instances
    data.forEach((quake, i) => {
      const { lat, lon, depth } = quake.coordinates;
      const pos = getPositionFromLatLonDepth(lat, lon, depth);
      
      tempObject.position.copy(pos);
      
      // Scale point based on magnitude
      const scale = Math.max(0.5, (quake.magnitude - 4) * 0.8);
      tempObject.scale.set(scale, scale, scale);
      
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);

      // Color
      tempColor.set(getColorFromMagnitude(quake.magnitude));
      meshRef.current!.setColorAt(i, tempColor);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [data]);

  // Subtle twinkling effect
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    // We could add complex animation here, but for 2k+ points, simple material uniform shifts 
    // or just static glowing is better for performance.
    // Let's just pulsate the entire mesh slightly to make it feel "alive"
    const scale = 1 + Math.sin(clock.elapsedTime * 2) * 0.005;
    meshRef.current.scale.set(scale, scale, scale);
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, data.length]}
      frustumCulled={false}
    />
  );
};

export default EarthquakePoints;