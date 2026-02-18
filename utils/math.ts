import * as THREE from 'three';
import { EARTH_RADIUS, REAL_EARTH_RADIUS_KM, DEPTH_SCALE_FACTOR } from '../constants';

/**
 * Converts Geodetic coordinates to Cartesian 3D coordinates.
 * 
 * Logic:
 * 1. Convert Lat/Lon to Radians.
 * 2. Calculate the visual radius.
 *    - Real depth is subtracted from real radius.
 *    - We apply the Scale Factor to the depth before subtracting to exaggerate it visually.
 * 3. Convert Spherical to Cartesian.
 */
export const getPositionFromLatLonDepth = (lat: number, lon: number, depthKm: number): THREE.Vector3 => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  // Calculate the normalized radius (0 to 1 scale relative to Earth radius)
  // We want to visualize depth. 
  // Visual Depth = (Actual Depth * Scale Factor)
  // Visual Radius = Earth Radius - Visual Depth
  // We then normalize this to our 3D scene units.
  
  const exaggeratedDepth = depthKm * DEPTH_SCALE_FACTOR;
  const radiusKm = REAL_EARTH_RADIUS_KM - exaggeratedDepth;
  
  // Normalize to scene units
  const sceneRadius = (radiusKm / REAL_EARTH_RADIUS_KM) * EARTH_RADIUS;

  const x = -(sceneRadius * Math.sin(phi) * Math.cos(theta));
  const z = (sceneRadius * Math.sin(phi) * Math.sin(theta));
  const y = (sceneRadius * Math.cos(phi));

  return new THREE.Vector3(x, y, z);
};

export const getColorFromMagnitude = (mag: number): string => {
  if (mag < 5) return '#4ade80'; // Green
  if (mag < 6) return '#facc15'; // Yellow
  if (mag < 7) return '#fb923c'; // Orange
  if (mag < 8) return '#ef4444'; // Red
  return '#b91c1c'; // Dark Red
};
