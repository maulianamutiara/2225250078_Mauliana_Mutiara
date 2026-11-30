import { create } from 'zustand';
import { loadJSON, saveJSON } from '../lib/storage';

// Preferensi tampilan di perangkat. Efek suara MATI secara bawaan (penelitian: kondisi tetap bersih).
const STORAGE_KEY = 'preferences';

interface Preferences {
  soundOn: boolean;
}

interface PreferencesStore extends Preferences {
  setSoundOn: (on: boolean) => void;
}

const stored = loadJSON<Partial<Preferences>>(STORAGE_KEY, {});

export const usePreferences = create<PreferencesStore>()((set) => ({
  soundOn: stored.soundOn === true,
  setSoundOn: (soundOn) => {
    set({ soundOn });
    saveJSON(STORAGE_KEY, { soundOn });
  },
}));
