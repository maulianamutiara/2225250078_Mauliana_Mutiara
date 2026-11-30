import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SettingsScreen } from './SettingsScreen';

describe('SettingsScreen', () => {
  it('menampilkan kartu "Pasang di HP" dengan petunjuk pemasangan', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SettingsScreen />
      </MemoryRouter>,
    );
    expect(screen.getByText('📲 Pasang di HP')).toBeInTheDocument();
    expect(screen.getByText(/Instal aplikasi/)).toBeInTheDocument();
    expect(screen.getByText(/tetap jalan tanpa internet/)).toBeInTheDocument();
  });
});

describe('kode siswa di Pengaturan', () => {
  it('menyimpan kode siswa (huruf besar, bukan nama asli)', async () => {
    const { fireEvent } = await import('@testing-library/react');
    const { useProgress } = await import('../store/progress');
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SettingsScreen />
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText(/Kode siswa/), { target: { value: 's01' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan kode' }));
    expect(useProgress.getState().studentCode).toBe('S01');
    expect(screen.getByText(/Kode tersimpan/)).toBeInTheDocument();
  });
});
