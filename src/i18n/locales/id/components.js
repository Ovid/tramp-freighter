/** @fileoverview Indonesian messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'components.customSelect.placeholder': '-- Pilih --',
  'components.customSelect.filter': 'Saring',
  'components.customSelect.noMatches': 'Tidak ada yang cocok',
  'components.languageSelect.label': 'Bahasa',
  'components.languageSelect.failed':
    '{language} gagal dimuat. Periksa koneksimu dan coba lagi. Jika masih gagal, muat ulang halaman.',
  'components.captainName.label': 'Nama kapten',
  'components.captainName.hint':
    'Opsional, paling banyak {max, number} karakter. Kosongkan jika ingin dipanggil Kapten saja.',
  'components.captainName.tooLong':
    'Nama itu panjangnya {count, number} karakter. Gunakan paling banyak {max, number}.',
  'components.captainName.invalid':
    'Nama itu mengandung karakter tersembunyi atau karakter kontrol. Ketik ulang, atau pilih nama lain.',
  'components.captainName.save': 'Simpan nama',
  'components.captainName.saved': 'Nama tersimpan.',
  'components.captainForm.label': 'Kamu ingin disapa bagaimana?',
  'components.captainForm.neutral': 'Netral',
  'components.captainForm.masculine': 'Sapaan maskulin (Pak, Mas)',
  'components.captainForm.feminine': 'Sapaan feminin (Bu, Mbak)',
  'components.captainForm.hint':
    'Ini hanya memengaruhi cara permainan menyapamu. Kamu bisa mengubahnya kapan saja.',
  'components.errorBoundary.heading': 'Terjadi kesalahan',
  'components.errorBoundary.message':
    'Aplikasi mengalami kesalahan. Coba muat ulang halaman untuk memulihkannya.',
  'components.errorBoundary.errorLabel': 'Kesalahan: ',
  'components.errorBoundary.componentStack': 'Tumpukan Komponen',
  'components.errorBoundary.close': 'Tutup',
  'components.errorBoundary.closeMessage':
    'Jendela ini gagal ditampilkan. Tutup untuk lanjut bermain.',
  'components.errorBoundary.mapMessage':
    'Peta bintang tidak bisa ditampilkan. Peta ini membutuhkan WebGL 2. Muat ulang game untuk mencoba lagi. Kalau belum berhasil, perbarui browsermu atau nyalakan akselerasi perangkat keras di pengaturannya. Kamu juga bisa menutup pesan ini dan bermain tanpa peta.',
  'components.errorBoundary.reload': 'Muat Ulang Aplikasi',
  'components.modal.close': 'Tutup jendela',
  'components.confirmModal.title': 'Konfirmasi',
  'components.notification.dismiss': 'Tutup pemberitahuan',
};
export default ID;
