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

export const PLAYLIST_PRESETS: PlaylistPreset[] = [
  {
    id: 'PLgzTt0k8mXzEk586ze4EqCNx562PEaSrn',
    title: 'Purani Yaadein (Golden Retro Radio)',
    desc: 'RD Burman, Kishore Kumar, Lata & classic soulful hits',
    tag: 'Classic 70s-90s',
  },
  {
    id: 'PL3-sRm8xAzY-vPh3IDL_eEHQqZ_L31jA3',
    title: 'Tapri Lo-Fi & Midnight Chai',
    desc: 'Relaxing ambient Indian lo-fi beats with soft street vibes',
    tag: 'Midnight Lo-Fi',
  },
  {
    id: 'PLvK86Q9QkPzPjM3Lz-BqkZ7-7fK0bYxWk',
    title: 'Monsoon Chai Acoustic Melodies',
    desc: 'Soft acoustic guitar & unplugged Hindi favorites',
    tag: 'Acoustic / Rain',
  },
  {
    id: 'PLB3666DE930FFDE57',
    title: 'Old Delhi Ghazals & Sufi Evenings',
    desc: 'Jagjit Singh, Nusrat Fateh Ali Khan & soothing melodies',
    tag: 'Ghazal & Sufi',
  },
];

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
