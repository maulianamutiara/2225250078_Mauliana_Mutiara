import { usePreferences } from '../store/preferences';
import { playSound, resetSoundForTest, SOUNDS } from './sound';

class FakeParam {
  setValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
  value = 0;
}
class FakeNode {
  gain = new FakeParam();
  frequency = new FakeParam();
  type = '';
  connect = vi.fn((n: unknown) => n);
  start = vi.fn();
  stop = vi.fn();
}
const created: FakeNode[] = [];
class FakeAudioContext {
  static instances = 0;
  state = 'running';
  currentTime = 0;
  destination = {};
  constructor() {
    FakeAudioContext.instances++;
  }
  resume = vi.fn();
  createOscillator() {
    const n = new FakeNode();
    created.push(n);
    return n;
  }
  createGain() {
    return new FakeNode();
  }
}

describe('efek suara', () => {
  beforeEach(() => {
    created.length = 0;
    FakeAudioContext.instances = 0;
    resetSoundForTest();
    vi.stubGlobal('AudioContext', FakeAudioContext);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('bawaan mati: tidak membuat suara sama sekali', () => {
    usePreferences.getState().setSoundOn(false);
    playSound('correct');
    expect(FakeAudioContext.instances).toBe(0);
  });

  it('bila dinyalakan, tiap efek memainkan nada pendek (< 0,5 detik)', () => {
    usePreferences.getState().setSoundOn(true);
    playSound('star');
    expect(created).toHaveLength(SOUNDS.star.length);
    for (const tones of Object.values(SOUNDS)) {
      const end = Math.max(...tones.map(([, start, dur]) => start + dur));
      expect(end).toBeLessThan(0.5);
    }
    usePreferences.getState().setSoundOn(false);
  });

  it('perangkat tanpa Web Audio tetap aman', () => {
    vi.stubGlobal('AudioContext', undefined);
    usePreferences.getState().setSoundOn(true);
    expect(() => playSound('wrong')).not.toThrow();
    usePreferences.getState().setSoundOn(false);
  });
});
