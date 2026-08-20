export interface ShopConfig {
  shopName: string;
  tagline: string;
  established: string;
  youtubePlaylistId: string;
  ambientEnabled: boolean;
  radioVolume: number; // 0 to 1
  ambientVolume: number; // 0 to 1
  bulbBrightness: number; // 0.2 to 1.0
  ambienceTheme: 'night_tapri' | 'monsoon_chai' | 'busy_roadside';
}

export type PlayerStatus = 'UNSTARTED' | 'PLAYING' | 'PAUSED' | 'BUFFERING' | 'ENDED' | 'TUNING' | 'ERROR';

export interface RadioTrack {
  id: string;
  title: string;
  author: string;
  index: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  subtext?: string;
  icon?: string;
}

export interface PlaylistPreset {
  id: string;
  title: string;
  desc: string;
  tag: string;
}
