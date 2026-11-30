// Ekspor data penelitian (F15). Fungsi murni: mengubah progres siswa menjadi CSV (dibuka di Excel)
// dan JSON (data lengkap). Tidak ada data yang dikirim ke internet — file dibagikan manual oleh guru.
import { topicContents } from '../content';
import { topics } from '../content/topics';
import type { Attempt, Progress } from '../domain/types';

/** Excel berbahasa Indonesia memakai titik koma sebagai pemisah kolom. */
const SEP = ';';
/** Penanda UTF-8 agar Excel menampilkan huruf/simbol dengan benar. */
const BOM = '\uFEFF';

/** Peta id soal → id topik (termasuk tahap soal literasi). */
export function problemTopicMap(): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of topicContents) {
    for (const p of t.problems) map.set(p.id, t.topicId);
    for (const task of t.literacy ?? []) for (const s of task.stages) map.set(s.item.id, t.topicId);
  }
  return map;
}

function cell(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const s = String(value);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(header: string[], rows: (string | number | undefined)[][]): string {
  return BOM + [header, ...rows].map((r) => r.map(cell).join(SEP)).join('\r\n') + '\r\n';
}

const topicTitle = (id: number | undefined) => topics.find((t) => t.id === id)?.title ?? '';

/** Ringkasan bantuan Asisten Belajar dalam satu soal. */
function aiSummary(a: Attempt) {
  const help = a.aiHelp ?? [];
  const unique = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean))].join(', ');
  return {
    count: help.length,
    maxLevel: help.length ? Math.max(...help.map((h) => h.level)) : undefined,
    difficulties: unique(help.map((h) => h.difficulty)),
    loads: unique(help.map((h) => h.load)),
  };
}

export const ATTEMPT_HEADER = [
  'kode_siswa',
  'waktu',
  'topik',
  'judul_topik',
  'soal',
  'benar',
  'skor',
  'skor_maks',
  'percobaan',
  'hint_dibuka',
  'durasi_detik',
  'miskonsepsi',
  'tanya_ai',
  'tingkat_petunjuk_maks',
  'jenis_kesulitan_ai',
  'jenis_beban_ai',
  'bukti_logis',
];

/** CSV satu baris per soal yang dikerjakan. */
export function attemptsCsv(progress: Progress): string {
  const map = problemTopicMap();
  const rows = progress.attempts.map((a) => {
    const topic = map.get(a.problemId);
    const ai = aiSummary(a);
    return [
      progress.studentCode ?? '',
      a.at,
      topic,
      topicTitle(topic),
      a.problemId,
      a.correct ? 1 : 0,
      a.score,
      a.maxScore,
      a.tries,
      a.hintsUsed,
      Math.round(a.durationMs / 1000),
      a.misconceptions.join(', '),
      ai.count,
      ai.maxLevel,
      ai.difficulties,
      ai.loads,
      a.evidence ?? '',
    ];
  });
  return toCsv(ATTEMPT_HEADER, rows);
}

export const REFLECTION_HEADER = ['kode_siswa', 'waktu', 'topik', 'judul_topik', 'usaha_berpikir_1_9', 'fungsi_kognitif', 'refleksi'];

/** CSV jurnal refleksi RMT + skala usaha mental Paas (1–9) per topik. */
export function reflectionsCsv(progress: Progress): string {
  const rows = progress.reflections.map((r) => [
    progress.studentCode ?? '',
    r.at,
    r.topic,
    topicTitle(r.topic),
    r.effort,
    (r.functionsUsed ?? []).join(', '),
    r.text,
  ]);
  return toCsv(REFLECTION_HEADER, rows);
}

/** Data lengkap (cadangan) dalam JSON. */
export function progressJson(progress: Progress, now = new Date()): string {
  return JSON.stringify({ aplikasi: 'RelaSI Pintar', diekspor: now.toISOString(), ...progress }, null, 2);
}

/** Nama file: RelaSI_S01_soal_2026-11-30.csv */
export function exportFileName(code: string | undefined, kind: string, ext: string, now = new Date()): string {
  const date = now.toISOString().slice(0, 10);
  const safe = (code ?? 'tanpa-kode').replace(/[^A-Za-z0-9_-]/g, '');
  return `RelaSI_${safe}_${kind}_${date}.${ext}`;
}

export interface ExportSummary {
  attempts: number;
  correct: number;
  literacyScore: number;
  literacyMax: number;
  aiQuestions: number;
  reflections: number;
  minutes: number;
}

/** Ringkasan singkat untuk ditampilkan sebelum diunduh. */
export function summarize(progress: Progress): ExportSummary {
  const a = progress.attempts;
  const lit = a.filter((x) => x.maxScore !== undefined);
  return {
    attempts: a.length,
    correct: a.filter((x) => x.correct).length,
    literacyScore: lit.reduce((s, x) => s + (x.score ?? 0), 0),
    literacyMax: lit.reduce((s, x) => s + (x.maxScore ?? 0), 0),
    aiQuestions: a.reduce((s, x) => s + (x.aiHelp?.length ?? 0), 0),
    reflections: progress.reflections.length,
    minutes: Math.round(a.reduce((s, x) => s + x.durationMs, 0) / 60000),
  };
}
