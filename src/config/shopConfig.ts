import { ShopConfig, PlaylistPreset } from '../types';

export const STORAGE_KEY = 'CHAI_TAPRI_CONFIG_V1';

/* Change only this value when you want another YouTube playlist. */
export const YOUTUBE_PLAYLIST_ID = "PLLtS1WmO5ppk";

export const DEFAULT_CONFIG: ShopConfig = {
  shopName: '',
  tagline: 'गरमा गरम चाय मिलती है',
  established: '',
  youtubePlaylistId: YOUTUBE_PLAYLIST_ID, // Indian Retro & Acoustic Chai Playlist
  ambientEnabled: true,
  radioVolume: 0.7,
  ambientVolume: 0.45,
  bulbBrightness: 0.85,
  ambienceTheme: 'night_tapri',
};

export function loadConfig(): ShopConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(saved);
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      // Ensure valid numbers
      radioVolume: typeof parsed.radioVolume === 'number' ? Math.max(0, Math.min(1, parsed.radioVolume)) : DEFAULT_CONFIG.radioVolume,
      ambientVolume: typeof parsed.ambientVolume === 'number' ? Math.max(0, Math.min(1, parsed.ambientVolume)) : DEFAULT_CONFIG.ambientVolume,
      bulbBrightness: typeof parsed.bulbBrightness === 'number' ? Math.max(0.2, Math.min(1, parsed.bulbBrightness)) : DEFAULT_CONFIG.bulbBrightness,
    };
  } catch (e) {
    console.warn('Could not load chai tapri config from localStorage', e);
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(config: ShopConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.warn('Could not save chai tapri config to localStorage', e);
  }
}

export function resetConfig(): ShopConfig {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn('Could not clear storage', e);
  }
  return { ...DEFAULT_CONFIG };
}
