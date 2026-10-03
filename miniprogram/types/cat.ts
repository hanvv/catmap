export type CatStatus = 'active' | 'sleeping' | 'hidden';

export interface Cat {
  id: string;
  name: string;
  avatar: string;
  latitude: number;
  longitude: number;
  status: CatStatus;
  badges: string[];
  distance: number;
  friendliness: number;
  description: string;
  lastSeen: string;
}

export type LocationState = 'pending' | 'granted' | 'denied' | 'unavailable';
