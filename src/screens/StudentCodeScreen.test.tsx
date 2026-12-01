import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useProgress } from '../store/progress';
import { SplashScreen } from './SplashScreen';
import { RequireStudentCode, StudentCodeScreen } from './StudentCodeScreen';

const future = { v7_startTransition: true, v7_relativeSplatPath: true };

function app(start: string) {
  return render(
    <MemoryRouter initialEntries={[start]} future={future}>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/kode" element={<StudentCodeScreen />} />
        <Route path="/beranda" element={<RequireStudentCode><p>Peta Belajar</p></RequireStudentCode>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('kode siswa wajib', () => {
  beforeEach(() => useProgress.getState().setStudentCode(undefined));

  it('Mulai Belajar → layar kode; Lanjut baru aktif setelah kode diisi', () => {
    app('/');
    fireEvent.click(screen.getByRole('button', { name: /Mulai Belajar/ }));
    const lanjut = screen.getByRole('button', { name: /Lanjut/ });
    expect(lanjut).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/kode siswamu/), { target: { value: 's01' } });
    fireEvent.click(lanjut);
    expect(screen.getByText('Peta Belajar')).toBeInTheDocument();
    expect(useProgress.getState().studentCode).toBe('S01');
  });

  it('Peta Belajar tidak bisa dibuka tanpa kode', () => {
    app('/beranda');
    expect(screen.getByLabelText(/kode siswamu/)).toBeInTheDocument();
  });

  it('kalau kode sudah ada, Mulai Belajar langsung ke Peta Belajar', () => {
    useProgress.getState().setStudentCode('S01');
    app('/');
    fireEvent.click(screen.getByRole('button', { name: /Mulai Belajar/ }));
    expect(screen.getByText('Peta Belajar')).toBeInTheDocument();
  });
});

describe('kode tampil di layar pembuka', () => {
  it('menampilkan kode yang dipakai dan bisa diganti', () => {
    useProgress.getState().setStudentCode('S02');
    app('/');
    expect(screen.getByText('S02')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Ganti' }));
    const input = screen.getByLabelText(/kode siswamu/) as HTMLInputElement;
    expect(input.value).toBe('S02');
    fireEvent.change(input, { target: { value: 's03' } });
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }));
    expect(useProgress.getState().studentCode).toBe('S03');
  });
});

describe('ganti siswa tidak mencampur data', () => {
  const attempt = { problemId: 'P2-3', correct: true, tries: 1, hintsUsed: 0, misconceptions: [], durationMs: 1000, at: 'x' };

  it('kode baru + data lama: konfirmasi; Batal tidak menghapus, Hapus & mulai baru menghapus', () => {
    useProgress.getState().reset();
    useProgress.getState().setStudentCode('COBA');
    useProgress.getState().recordAttempt(attempt);
    app('/kode');
    fireEvent.change(screen.getByLabelText(/kode siswamu/), { target: { value: 's02' } });
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
    expect(useProgress.getState().attempts).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }));
    fireEvent.click(screen.getByRole('button', { name: /Hapus & mulai baru/ }));
    expect(useProgress.getState().studentCode).toBe('S02');
    expect(useProgress.getState().attempts).toHaveLength(0);
    expect(screen.getByText('Peta Belajar')).toBeInTheDocument();
  });

  it('kode sama atau belum ada data: tanpa konfirmasi', async () => {
    const { needsSwitchConfirm } = await import('../store/progress');
    expect(needsSwitchConfirm('S02', 's02', { attempts: [attempt], reflections: [] })).toBe(false);
    expect(needsSwitchConfirm('S02', 'S03', { attempts: [], reflections: [] })).toBe(false);
    expect(needsSwitchConfirm('S02', 'S03', { attempts: [attempt], reflections: [] })).toBe(true);
  });
});
