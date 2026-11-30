import type { Progress } from '../domain/types';
import {
  ATTEMPT_HEADER,
  attemptsCsv,
  exportFileName,
  problemTopicMap,
  progressJson,
  reflectionsCsv,
  summarize,
} from './researchExport';

const progress: Progress = {
  studentCode: 'S02',
  stars: { '2': 3 },
  attempts: [
    {
      problemId: 'P2-3',
      correct: true,
      tries: 2,
      hintsUsed: 1,
      misconceptions: ['M1'],
      durationMs: 65_400,
      at: '2026-12-01T03:00:00.000Z',
      evidence: 'karena 4 = 2 × 2; "dua kali"',
      aiHelp: [
        { difficulty: 'start', level: 1, load: 'intrinsik', at: 'x' },
        { difficulty: 'wrong', level: 3, load: 'intrinsik', at: 'y' },
      ],
    },
    {
      problemId: 'L2-T2',
      correct: false,
      tries: 3,
      hintsUsed: 2,
      misconceptions: [],
      durationMs: 30_000,
      at: '2026-12-01T03:05:00.000Z',
      score: 0,
      maxScore: 1,
    },
  ],
  reflections: [{ topic: 2, text: 'Aku belajar; pelan-pelan', effort: 4, at: '2026-12-01T03:10:00.000Z', functionsUsed: ['search'] }],
};

const rows = (csv: string) => csv.replace(/^\uFEFF/, '').trim().split('\r\n');

describe('ekspor data penelitian (F15)', () => {
  it('setiap soal dan tahap literasi punya topik', () => {
    const map = problemTopicMap();
    expect(map.get('P2-3')).toBe(2);
    expect(map.get('L2-T2')).toBe(7);
  });

  it('CSV soal: header, satu baris per soal, bisa dibuka Excel (BOM, titik koma)', () => {
    const csv = attemptsCsv(progress);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const lines = rows(csv);
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe(ATTEMPT_HEADER.join(';'));
    const first = lines[1].split(';');
    expect(first[0]).toBe('S02');
    expect(first[2]).toBe('2');
    expect(first[5]).toBe('1');
    expect(first[10]).toBe('65');
    expect(first[12]).toBe('2'); // dua kali tanya AI
    expect(first[13]).toBe('3'); // tingkat petunjuk tertinggi
    expect(lines[1]).toContain('"karena 4 = 2 × 2; ""dua kali"""');
    expect(lines[2]).toContain(';0;1;'); // skor 0 dari maks 1
  });

  it('CSV refleksi memuat skala usaha 1–9 dan teks yang aman untuk Excel', () => {
    const lines = rows(reflectionsCsv(progress));
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain(';4;search;"Aku belajar; pelan-pelan"');
  });

  it('ringkasan, JSON, dan nama file', () => {
    expect(summarize(progress)).toMatchObject({ attempts: 2, correct: 1, literacyScore: 0, literacyMax: 1, aiQuestions: 2, reflections: 1, minutes: 2 });
    expect(JSON.parse(progressJson(progress)).studentCode).toBe('S02');
    expect(exportFileName('S02', 'soal', 'csv', new Date('2026-12-01T10:00:00Z'))).toBe('RelaSI_S02_soal_2026-12-01.csv');
    expect(exportFileName(undefined, 'semua', 'json', new Date('2026-12-01T10:00:00Z'))).toBe('RelaSI_tanpa-kode_semua_2026-12-01.json');
  });
});
