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
