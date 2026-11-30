const EARTH_RADIUS_METERS = 6_371_000;
export const DEFAULT_GEOFENCE_RADIUS_METERS = 100;
export const MIN_GEOFENCE_RADIUS_METERS = 20;
export const MAX_GEOFENCE_RADIUS_METERS = 500;

export function getBoothGeofenceResponse(booth: {
    latitude: number | null;
    longitude: number | null;
    radiusMeters: number;
}) {
    const isEnabled = booth.latitude !== null && booth.longitude !== null;

    return {
        latitude: booth.latitude,
        longitude: booth.longitude,
        radius_meters: isEnabled ? booth.radiusMeters : null,
    };
}

export function calculateDistanceInMeters(
    latitudeA: number,
    longitudeA: number,
    latitudeB: number,
    longitudeB: number,
): number {
    const latitudeDifference = toRadians(latitudeB - latitudeA);
    const longitudeDifference = toRadians(longitudeB - longitudeA);
    const haversine =
        Math.sin(latitudeDifference / 2) ** 2 +
        Math.cos(toRadians(latitudeA)) *
            Math.cos(toRadians(latitudeB)) *
            Math.sin(longitudeDifference / 2) ** 2;
    const boundedHaversine = Math.min(1, Math.max(0, haversine));
    const centralAngle =
        2 * Math.atan2(Math.sqrt(boundedHaversine), Math.sqrt(1 - boundedHaversine));

    return EARTH_RADIUS_METERS * centralAngle;
}

function toRadians(degrees: number): number {
    return (degrees * Math.PI) / 180;
}
