export const EARTH_RADIUS = 100; // 3D units
export const DEPTH_SCALE_FACTOR = 10; // Per user request
export const REAL_EARTH_RADIUS_KM = 6371;

// Colors for magnitude gradient
export const COLOR_LOW = '#4ade80';   // Green
export const COLOR_MED = '#facc15';   // Yellow
export const COLOR_HIGH = '#ef4444';  // Red
export const COLOR_EXTREME = '#b91c1c'; // Dark Red

// USGS API - Last 365 days, Min Magnitude 4.5 (to keep performance high and visualization clean)
const today = new Date();
const lastYear = new Date();
lastYear.setFullYear(today.getFullYear() - 1);

const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const USGS_API_URL = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${formatDate(lastYear)}&endtime=${formatDate(today)}&minmagnitude=4.5&orderby=time`;

export const GEMINI_SYSTEM_INSTRUCTION = `You are an expert seismologist and data analyst AI. 
You have access to a 3D visualization of earthquakes from the past year.
The visualization shows earthquakes as glowing points inside a transparent Earth. 
Crucially, the depth of these earthquakes is visually exaggerated by a factor of 10 to make the subduction zones and deep Earth structure visible.
Explain geological concepts clearly. When asked about specific regions (Ring of Fire, Andes, Himalayas), explain the tectonic plate dynamics involved.
Keep responses concise and scientific but accessible.`;