import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AiError, askAi } from '../ai/client';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useInstallPrompt } from '../lib/installPrompt';
import { attemptsCsv, exportFileName, progressJson, reflectionsCsv, summarize } from '../lib/researchExport';
import { saveTextFile } from '../lib/saveFile';
import { useAiSettings } from '../store/aiSettings';
import { playSound } from '../lib/sound';
import { SwitchStudentConfirm } from '../components/ui/SwitchStudentConfirm';
import { usePreferences } from '../store/preferences';
import { needsSwitchConfirm, useProgress } from '../store/progress';

/**
 * S13 — Pengaturan: kode akses kelas (opsional) dan uji koneksi Mediator AI.
 * Kunci DeepSeek TIDAK diisi di sini — kunci disimpan guru di backend (variabel lingkungan).
 */
export function SettingsScreen() {
  const saved = useAiSettings();
  const [code, setCode] = useState(saved.accessCode);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [testing, setTesting] = useState(false);

  const save = (e: FormEvent) => {
    e.preventDefault();
    saved.save(code);
    setStatus({ ok: true, text: 'Kode akses tersimpan di perangkat ini.' });
  };

  const test = async () => {
    saved.save(code);
    setTesting(true);
    setStatus(null);
    try {
      await askAi({ task: 'ping', context: '', question: 'siap?', history: [] }, { accessCode: code });
      setStatus({ ok: true, text: 'Terhubung! Mediator AI siap dipakai.' });
    } catch (e) {
      setStatus({ ok: false, text: e instanceof AiError ? e.message : 'Gagal terhubung.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-4">
      <Link to="/beranda" className="inline-flex min-h-touch items-center font-bold text-brand hover:underline">
        ← Peta Belajar
      </Link>
      <h1 className="text-2xl font-bold">⚙️ Pengaturan</h1>

      <InstallCard />

      <SoundCard />

      <StudentCodeCard />

      <ResearchDataCard />

      <Card className="space-y-2">
        <p className="font-bold">🤖 Mediator AI (Asisten Belajar)</p>
        <p>Kunci AI disimpan aman di server, bukan di HP atau di GitHub.</p>
        <p className="text-sm text-muted">Jika guru memberi kode akses kelas, isi di bawah.</p>
      </Card>

      <Card>
        <form onSubmit={save} className="space-y-3">
          <div>
            <label htmlFor="access-code" className="font-bold">
              Kode akses kelas (opsional)
            </label>
            <input
              id="access-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="off"
              maxLength={64}
              placeholder="Contoh: RELASI8A"
              className="mt-1 min-h-touch w-full rounded-xl border-2 border-line bg-white px-3 focus:border-brand focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">Simpan</Button>
            <Button variant="secondary" onClick={() => void test()} disabled={testing}>
              {testing ? 'Menguji…' : 'Uji koneksi'}
            </Button>
          </div>
          {status && (
            <p role="status" className={`font-bold ${status.ok ? 'text-ok' : 'text-fix'}`}>
              {status.ok ? '✓' : '✕'} {status.text}
            </p>
          )}
        </form>
      </Card>

      <Card className="space-y-1">
        <p className="font-bold">Untuk guru: cara mengaktifkan Mediator</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Buat kunci gratis di openrouter.ai (menu Keys).</li>
          <li>Di Vercel, buka proyek → Settings → Environment Variables.</li>
          <li>Isi DEEPSEEK_API_KEY (kunci), DEEPSEEK_BASE_URL, dan DEEPSEEK_MODEL (lihat README), lalu Redeploy.</li>
        </ol>
        <p className="text-sm text-muted">Tanpa Mediator, semua materi dan soal tetap bisa dipakai.</p>
      </Card>
    </main>
  );
}

/** Kartu "Pasang di HP" (PWA): ikon di layar utama, layar penuh, materi & soal jalan tanpa internet. */
function InstallCard() {
  const { canInstall, installed, ios, install } = useInstallPrompt();
  return (
    <Card className="space-y-2">
      <p className="font-bold">📲 Pasang di HP</p>
      {installed ? (
        <p className="font-bold text-ok">✓ Aplikasi sudah terpasang di perangkat ini.</p>
      ) : canInstall ? (
        <>
          <p>Pasang agar muncul ikon di layar HP dan bisa dibuka tanpa internet.</p>
          <Button onClick={() => void install()}>📲 Pasang aplikasi</Button>
        </>
      ) : ios ? (
        <ol className="list-decimal space-y-1 pl-5">
          <li>Buka aplikasi ini di Safari.</li>
          <li>Ketuk tombol Bagikan (kotak dengan panah ke atas).</li>
          <li>Pilih "Tambahkan ke Layar Utama".</li>
        </ol>
      ) : (
        <p>Di Chrome, ketuk menu ⋮ lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".</p>
      )}
      <p className="text-sm text-muted">Materi dan soal tetap jalan tanpa internet. Mediator AI butuh internet.</p>
    </Card>
  );
}

/** Ubah kode siswa (wajib, tidak boleh dikosongkan) — untuk data penelitian, bukan nama asli. */
function StudentCodeCard() {
  const savedCode = useProgress((s) => s.studentCode);
  const setStudentCode = useProgress((s) => s.setStudentCode);
  const switchStudent = useProgress((s) => s.switchStudent);
  const attempts = useProgress((s) => s.attempts);
  const reflections = useProgress((s) => s.reflections);
  const [code, setCode] = useState(savedCode ?? '');
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (needsSwitchConfirm(savedCode, code, { attempts, reflections })) {
      setConfirming(true);
      return;
    }
    setStudentCode(code);
    setSaved(true);
  };

  return (
    <Card>
      <form onSubmit={save} className="space-y-2">
        <label htmlFor="kode-siswa" className="block font-bold">
          👤 Kode siswa
        </label>
        <input
          id="kode-siswa"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setSaved(false);
            setConfirming(false);
          }}
          maxLength={10}
          autoComplete="off"
          placeholder="Contoh: S01"
          className="min-h-touch w-full rounded-xl border-2 border-line bg-white px-3 uppercase focus:border-brand focus:outline-none"
        />
        <p className="text-sm text-muted">Untuk data penelitian. Pakai kode dari guru, bukan nama asli.</p>
        {confirming ? (
          <SwitchStudentConfirm
            oldCode={savedCode}
            newCode={code}
            count={attempts.length}
            onCancel={() => setConfirming(false)}
            onConfirm={() => {
              switchStudent(code);
              setConfirming(false);
              setSaved(true);
            }}
          />
        ) : (
          <Button type="submit" variant="secondary" disabled={!code.trim()}>
            Simpan kode
          </Button>
        )}
        {saved && (
          <p role="status" className="font-bold text-ok">
            ✓ Kode tersimpan di perangkat ini.
          </p>
        )}
      </form>
    </Card>
  );
}

/** F15 — Ekspor data penelitian: soal (CSV), refleksi (CSV), dan data lengkap (JSON). */
function ResearchDataCard() {
  const progress = useProgress();
  const data = {
    studentCode: progress.studentCode,
    attempts: progress.attempts,
    stars: progress.stars,
    reflections: progress.reflections,
  };
  const sum = summarize(data);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async (kind: string, ext: 'csv' | 'json', content: string) => {
    const name = exportFileName(data.studentCode, kind, ext);
    try {
      await saveTextFile(name, content, ext === 'csv' ? 'text/csv;charset=utf-8' : 'application/json');
      setStatus({ ok: true, text: `File ${name} siap.` });
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return; // pengguna menutup menu Bagikan
      setStatus({ ok: false, text: 'File gagal disimpan. Coba lagi.' });
    }
  };

  return (
    <Card className="space-y-2">
      <p className="font-bold">📊 Data penelitian</p>
      <p className="text-sm">
        Kode {data.studentCode ?? '–'} · {sum.attempts} soal ({sum.correct} benar) · literasi {sum.literacyScore}/
        {sum.literacyMax} · {sum.aiQuestions} tanya AI · {sum.reflections} refleksi · ±{sum.minutes} menit
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={sum.attempts === 0} onClick={() => void save('soal', 'csv', attemptsCsv(data))}>
          ⬇ Data soal (Excel)
        </Button>
        <Button variant="secondary" disabled={sum.reflections === 0} onClick={() => void save('refleksi', 'csv', reflectionsCsv(data))}>
          ⬇ Refleksi (Excel)
        </Button>
        <Button variant="ghost" disabled={sum.attempts === 0} onClick={() => void save('semua', 'json', progressJson(data))}>
          ⬇ Semua (JSON)
        </Button>
      </div>
      {status && (
        <p role="status" className={`text-sm font-bold ${status.ok ? 'text-ok' : 'text-fix'}`}>
          {status.ok ? '✓' : '✕'} {status.text}
        </p>
      )}
      <p className="text-xs text-muted">Data hanya ada di perangkat ini. Unduh setelah siswa selesai belajar.</p>
    </Card>
  );
}

/** Efek suara umpan balik (bukan musik latar): bawaan mati. */
function SoundCard() {
  const soundOn = usePreferences((s) => s.soundOn);
  const setSoundOn = usePreferences((s) => s.setSoundOn);
  return (
    <Card className="space-y-2">
      <label className="flex min-h-touch cursor-pointer items-center justify-between gap-3">
        <span className="font-bold">{soundOn ? '🔊' : '🔇'} Efek suara</span>
        <input
          type="checkbox"
          role="switch"
          checked={soundOn}
          onChange={(e) => {
            setSoundOn(e.target.checked);
            if (e.target.checked) playSound('correct', true);
          }}
          className="h-6 w-6 accent-brand"
        />
      </label>
      <p className="text-sm text-muted">Bunyi pendek saat jawaban dicek dan saat mendapat bintang. Tanpa musik latar.</p>
      {soundOn && (
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" className="text-sm" onClick={() => playSound('correct')}>
            ▶ Benar
          </Button>
          <Button variant="ghost" className="text-sm" onClick={() => playSound('wrong')}>
            ▶ Belum tepat
          </Button>
          <Button variant="ghost" className="text-sm" onClick={() => playSound('star')}>
            ▶ Bintang
          </Button>
        </div>
      )}
    </Card>
  );
}
