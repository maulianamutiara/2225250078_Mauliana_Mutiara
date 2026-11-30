import { Capacitor } from '@capacitor/core';

/**
 * Simpan / bagikan file teks (CSV/JSON) dari aplikasi.
 * - APK Android: tulis ke cache lalu buka menu Bagikan (WhatsApp, Drive, Email, dll).
 * - iPhone (PWA): menu Bagikan bawaan (Simpan ke File, AirDrop, dll).
 * - Browser lain: unduh langsung ke folder Download.
 */
export async function saveTextFile(name: string, content: string, mime: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const { uri } = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: name, files: [uri], dialogTitle: 'Simpan atau kirim data penelitian' });
    return;
  }

  const file = new File([content], name, { type: mime });
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIos && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: name });
    return;
  }

  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
