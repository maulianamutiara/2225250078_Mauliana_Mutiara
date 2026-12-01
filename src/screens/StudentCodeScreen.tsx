import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { SwitchStudentConfirm } from '../components/ui/SwitchStudentConfirm';
import { needsSwitchConfirm, useProgress } from '../store/progress';

/**
 * S1b — Isi kode siswa (WAJIB, sekali saja). Muncul setelah tombol "Mulai Belajar".
 * Kode dari guru (mis. S01), bukan nama asli — untuk data penelitian, hanya disimpan di perangkat.
 */
export function StudentCodeScreen() {
  const navigate = useNavigate();
  const setStudentCode = useProgress((s) => s.setStudentCode);
  const switchStudent = useProgress((s) => s.switchStudent);
  const savedCode = useProgress((s) => s.studentCode);
  const attempts = useProgress((s) => s.attempts);
  const reflections = useProgress((s) => s.reflections);
  const [code, setCode] = useState(savedCode ?? '');
  const [confirming, setConfirming] = useState(false);
  const ready = code.trim().length > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    if (needsSwitchConfirm(savedCode, code, { attempts, reflections })) {
      setConfirming(true);
      return;
    }
    setStudentCode(code);
    navigate('/beranda', { replace: true });
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <form onSubmit={submit} className="space-y-3">
        <label htmlFor="kode" className="block text-2xl font-bold">
          Tulis kode siswamu
        </label>
        <input
          id="kode"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setConfirming(false);
          }}
          maxLength={10}
          autoComplete="off"
          autoFocus
          required
          placeholder="Contoh: S01"
          className="min-h-touch w-full rounded-xl border-2 border-line bg-surface px-4 text-lg uppercase focus:border-brand focus:outline-none"
        />
        <p className="text-sm text-muted">Minta kodenya ke guru. Jangan tulis nama asli.</p>
        {confirming ? (
          <SwitchStudentConfirm
            oldCode={savedCode}
            newCode={code}
            count={attempts.length}
            onCancel={() => setConfirming(false)}
            onConfirm={() => {
              switchStudent(code);
              navigate('/beranda', { replace: true });
            }}
          />
        ) : (
          <Button type="submit" block disabled={!ready}>
            Lanjut →
          </Button>
        )}
      </form>
    </main>
  );
}

/** Halaman belajar hanya bisa dibuka setelah kode siswa diisi. */
export function RequireStudentCode({ children }: { children: JSX.Element }) {
  const code = useProgress((s) => s.studentCode);
  return code ? children : <Navigate to="/kode" replace />;
}
