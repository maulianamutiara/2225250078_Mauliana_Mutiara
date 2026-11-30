import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useProgress } from '../store/progress';

/**
 * S1 — Layar pembuka: judul + satu tombol. Siswa tidak diminta mengetik apa pun di awal
 * (mengurangi beban ekstrinsik). Kode siswa (wajib) diminta di layar berikutnya, sekali saja.
 */
export function SplashScreen() {
  const navigate = useNavigate();
  const code = useProgress((s) => s.studentCode);
  const hasCode = !!code;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-8 text-center">
      <img src="./icon-192.png" alt="" width={96} height={96} className="rounded-3xl shadow-sm" />
      <h1 className="mt-6 text-4xl font-bold">
        <span className="text-set-a">RelaSI</span> <span className="text-set-b">Pintar</span>
      </h1>
      <p className="mt-2 text-muted">Belajar relasi lewat gambar dan latihan.</p>
      {hasCode && (
        <p className="mt-6 flex items-center gap-2 rounded-full bg-surface px-4 py-1 font-bold">
          👤 Kode: <span className="text-brand">{code}</span>
          <Link to="/kode" className="inline-flex min-h-touch items-center px-2 text-sm font-normal text-brand underline">
            Ganti
          </Link>
        </p>
      )}
      <Button block className={hasCode ? 'mt-6' : 'mt-10'} onClick={() => navigate(hasCode ? '/beranda' : '/kode')}>
        Mulai Belajar →
      </Button>
    </main>
  );
}
