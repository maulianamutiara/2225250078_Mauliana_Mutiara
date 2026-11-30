import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

/**
 * S1 — Layar pembuka: judul + satu tombol. Siswa tidak diminta mengetik apa pun di awal
 * (mengurangi beban ekstrinsik). Kode siswa untuk data penelitian diisi guru di ⚙️ Pengaturan.
 */
export function SplashScreen() {
  const navigate = useNavigate();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-8 text-center">
      <img src="./icon-192.png" alt="" width={96} height={96} className="rounded-3xl shadow-sm" />
      <h1 className="mt-6 text-4xl font-bold">
        <span className="text-set-a">RelaSI</span> <span className="text-set-b">Pintar</span>
      </h1>
      <p className="mt-2 text-muted">Belajar relasi lewat gambar dan latihan.</p>
      <Button block className="mt-10" onClick={() => navigate('/beranda')}>
        Mulai Belajar →
      </Button>
    </main>
  );
}
