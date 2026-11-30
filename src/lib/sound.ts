// Efek suara umpan balik (bukan musik latar). Dibuat langsung dengan Web Audio API:
// tanpa file audio, durasi < 0,5 detik, volume pelan. Hanya berbunyi jika siswa/guru
// menyalakannya di ⚙️ Pengaturan (bawaan: mati).
import { usePreferences } from '../store/preferences';

export type SoundName = 'correct' | 'wrong' | 'star';

/** Nada tiap efek: [frekuensi Hz, mulai (detik), lama (detik)]. */
export const SOUNDS: Record<SoundName, [number, number, number][]> = {
  // dua nada naik, cerah
  correct: [
    [660, 0, 0.12],
    [880, 0.1, 0.18],
  ],
  // satu nada rendah, lembut (tidak menghukum)
  wrong: [[300, 0, 0.22]],
  // tiga nada naik
  star: [
    [523, 0, 0.12],
    [659, 0.11, 0.12],
    [784, 0.22, 0.22],
  ],
};

type AudioCtor = typeof AudioContext;
let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor: AudioCtor | undefined =
    typeof window !== 'undefined'
      ? window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext
      : undefined;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

/** Bunyikan efek. Diam bila suara dimatikan atau perangkat tidak mendukung. */
export function playSound(name: SoundName, force = false): void {
  if (!force && !usePreferences.getState().soundOn) return;
  try {
    const ac = getContext();
    if (!ac) return;
    if (ac.state === 'suspended') void ac.resume();
    const now = ac.currentTime;
    for (const [freq, start, dur] of SOUNDS[name]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = name === 'wrong' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.15, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    }
  } catch {
    // suara hanya tambahan: abaikan bila gagal
  }
}

/** Untuk tes. */
export function resetSoundForTest() {
  ctx = null;
}
