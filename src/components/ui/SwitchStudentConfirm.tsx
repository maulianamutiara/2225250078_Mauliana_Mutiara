import { Button } from './Button';

interface SwitchStudentConfirmProps {
  oldCode: string | undefined;
  newCode: string;
  count: number;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Peringatan saat kode siswa diganti: data siswa sebelumnya dihapus agar data penelitian tidak tercampur. */
export function SwitchStudentConfirm({ oldCode, newCode, count, onConfirm, onCancel }: SwitchStudentConfirmProps) {
  return (
    <div role="alertdialog" aria-labelledby="ganti-siswa" className="space-y-2 rounded-xl border-2 border-fix bg-red-50 p-3">
      <p id="ganti-siswa" className="font-bold text-fix">
        ⚠️ Ganti ke siswa {newCode.trim().toUpperCase()}?
      </p>
      <p className="text-sm">
        Perangkat ini masih menyimpan {count} data belajar milik {oldCode ?? 'siswa sebelumnya'}. Data itu akan dihapus agar tidak
        tercampur.
      </p>
      <p className="text-sm font-bold">Unduh dulu di ⚙️ Pengaturan → 📊 Data penelitian bila masih diperlukan.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button onClick={onConfirm}>Hapus & mulai baru</Button>
      </div>
    </div>
  );
}
