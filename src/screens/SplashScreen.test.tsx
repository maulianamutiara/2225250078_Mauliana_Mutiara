import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SplashScreen } from './SplashScreen';

describe('SplashScreen', () => {
  it('layar pembuka tidak meminta siswa mengetik apa pun', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SplashScreen />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mulai Belajar/ })).toBeInTheDocument();
  });
});
