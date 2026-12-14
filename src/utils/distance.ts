/**
 * USIU-Africa (United States International University - Africa)
 * Main Campus Coordinates: Nairobi, Kenya
 */
export const USIUA_COORDINATES = {
  lat: -1.2192,
  lng: 36.8790,
  name: "United States International University - Africa (USIU-A)",
  shortName: "USIU-A Campus",
  address: "Off USIU Road / Thika Road, Roysambu / Kasarani, Nairobi, Kenya"
};

/**
 * Calculates the great-circle distance between two points on the Earth's surface
 * using the Haversine formula.
 * @returns Approximate straight-line distance in kilometers (rounded to 2 decimal places)
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number = USIUA_COORDINATES.lat,
  lon2: number = USIUA_COORDINATES.lng
): number {
  const R = 6371; // Earth's mean radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 100) / 100;
}

/**
 * Computes realistic pedestrian route approximations from USIU-A gate
 * Walking factor roughly 1.22x straight line through local access roads (e.g. USIU Rd, Lumumba Dr, Mirema)
 */
export function estimateWalkingMetrics(straightLineKm: number): { distanceKm: number; timeMinutes: number } {
  // Road network factor
  const roadWalkingKm = Math.round(straightLineKm * 1.25 * 10) / 10;
  // Average student walking pace: 4.8 km/h
  const timeMinutes = Math.max(2, Math.round((roadWalkingKm / 4.8) * 60));
  return {
    distanceKm: roadWalkingKm,
    timeMinutes
  };
}

/**
 * Computes estimated driving / matatu / boda-boda metrics
 */
export function estimateDrivingMetrics(straightLineKm: number): { distanceKm: number; timeMinutes: number } {
  const drivingKm = Math.round(straightLineKm * 1.35 * 10) / 10;
  // Average traffic speed ~ 22 km/h
  const timeMinutes = Math.max(3, Math.round((drivingKm / 22) * 60));
  return {
    distanceKm: drivingKm,
    timeMinutes
  };
}

/**
 * Format currency in Kenyan Shillings (KES)
 */
export function formatKES(amount: number): string {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0
  }).format(amount).replace('KES', 'KSh');
}
