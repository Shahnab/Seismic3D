export interface Earthquake {
  id: string;
  magnitude: number;
  place: string;
  time: number;
  coordinates: {
    lat: number;
    lon: number;
    depth: number; // in km
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface USGSFeature {
  id: string;
  properties: {
    mag: number;
    place: string;
    time: number;
  };
  geometry: {
    coordinates: number[]; // [longitude, latitude, depth]
  };
}