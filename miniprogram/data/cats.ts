import type { Cat } from '../types/cat.ts';

// Synthetic demo records around the demo region; these are intentionally not production cat locations.
export const MOCK_CATS: Cat[] = [
  { id: '1', name: 'Boss Orange', avatar: '/assets/markers/active.png', latitude: 22.3207, longitude: 114.1712, status: 'active', badges: ['Pharmacy Security', 'King of the Street'], distance: 120, friendliness: 4, description: 'The undisputed ruler of the dried seafood street. Loves dried scallops but hates loud motorcycles.', lastSeen: '10 mins ago' },
  { id: '2', name: 'Mochi', avatar: '/assets/markers/sleeping.png', latitude: 22.3178, longitude: 114.1667, status: 'sleeping', badges: ['Cafe Manager', 'Professional Napper'], distance: 350, friendliness: 5, description: "Sleeps on the espresso machine because it's warm. Very friendly if you have treats.", lastSeen: '2 hours ago' },
  { id: '3', name: 'Shadow', avatar: '/assets/markers/hidden.png', latitude: 22.3221, longitude: 114.1741, status: 'hidden', badges: ['Ninja', 'Fish Thief'], distance: 800, friendliness: 2, description: 'Hard to catch. Usually hiding behind the old bookstore boxes.', lastSeen: 'Yesterday' }
];
