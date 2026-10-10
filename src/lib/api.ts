import { Platform } from 'react-native';

export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== '0';
export const SHIFT_LABEL = 'Frühschicht';

export function apiBase() {
  const env = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
  if (env) return env;
  if (__DEV__) return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
  return '';
}

export function viennaDay(date = new Date()) {
  return date.toLocaleDateString('en-CA', { timeZone: 'Europe/Vienna' });
}

export function addDays(iso: string, delta: number) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}
