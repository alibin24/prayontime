import * as Location from 'expo-location';
import { LocationData } from './types';

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function detectLocation(): Promise<LocationData> {
  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const { latitude, longitude } = pos.coords;
  let city = 'Unknown';
  let country = '';
  try {
    const rg = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (rg.length > 0) {
      const r = rg[0];
      city = r.city ?? r.subregion ?? r.region ?? 'Unknown';
      country = r.country ?? '';
    }
  } catch {
    // reverse-geocode is a nice-to-have; fall back to coords-only.
  }
  return { city, country, latitude, longitude, source: 'auto' };
}
