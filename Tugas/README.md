# Job Tracker - ReactJS

Aplikasi pengelola lamaran pekerjaan yang dibuat menggunakan ReactJS, JavaScript, CSS, PHP, dan MySQL.

## Fitur
- Registrasi dan login akun (tersimpan di database MySQL)
- Dashboard jumlah lamaran per status dan persentase success rate
- Tambah, tampil, edit, dan hapus lamaran (CRUD)
- Pencarian perusahaan/posisi
- Filter status lamaran
- Data disimpan di database MySQL melalui API PHP (api/auth.php dan api/jobs.php)

## Cara menjalankan
1. Install Node.js versi LTS serta PHP dan MySQL (misalnya melalui XAMPP).
2. Nyalakan MySQL di XAMPP, lalu buat database job_loker beserta tabel users dan jobs (sesuaikan pengaturan di api/koneksi.php jika perlu).
3. Buka folder project ini di VS Code.
4. Buka terminal pada folder project.
5. Jalankan npm install.
6. Jalankan npm run dev (Vite akan otomatis menjalankan server PHP lokal di 127.0.0.1:8000 dan mem-proxy /api).
7. Buka alamat lokal yang ditampilkan Vite, biasanya http://localhost:5173.

## database 
Aplikasi menggunakan MySQL sebagai database untuk menyimpan data pengguna dan lamaran pekerjaan. Pengelolaan database dilakukan melalui phpMyAdmin.

## Catatan
Versi ini menggunakan backend PHP dan database MySQL (job_loker) untuk menyimpan data pengguna dan lamaran pekerjaan. Password saat registrasi di-hash menggunakan password_hash() di api/auth.php. Pastikan layanan MySQL aktif dan PHP tersedia (di PATH atau C:\xampp\php\php.exe / D:\xampp\php\php.exe) sebelum menjalankan aplikasi.
