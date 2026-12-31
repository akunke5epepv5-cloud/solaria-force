# Solaria (ENERGIKU — Smart Energy & Green Future)

Platform edukasi hemat energi berbasis web untuk sekolah dan hunian cerdas bernuansa **Green Technology**. Dibangun murni dengan HTML, CSS, dan JavaScript tanpa dependensi eksternal sehingga ringan, cepat, dan mudah dipublikasikan di hosting statis mana pun.

## Struktur File

Seluruh kode berada langsung dalam folder utama (tanpa subfolder):

- `index.html` — Struktur halaman utama, ilustrasi SVG inline, dan modal interaktif.
- `style.css` — Seluruh gaya tampilan (variabel tema terang/gelap, animasi, komponen, dan tata letak responsif).
- `script.js` — Seluruh logika interaktif (tema, navigasi, simulasi Smart School/Smart Home, simulasi & modal IoT, kalkulator energi, misi 7 hari, dan kuis 10 soal).
- `README.md` — Dokumentasi proyek dan panduan publikasi.

## Fitur Utama

1. **Tema Terang / Gelap** — Preferensi disimpan otomatis di `localStorage`.
2. **Edukasi, Smart School & Smart Home** — Materi interaktif dan checklist hemat energi.
3. **Teknologi IoT (4 Kartu + Modal Interaktif)** — Ilustrasi SVG 16:9, layout responsif (4/2/1 kolom), serta modal interaktif untuk:
   - **Smart Lighting** (4 lampu × 10 W = 40 W maks., slider 0–100%, jadwal lintas tengah malam).
   - **Sensor Gerak (PIR)** (tombol Orang Masuk/Keluar, durasi padam 5–30 detik, pembatalan timer otomatis, 5 riwayat terakhir).
   - **Smart Plug** (TV, Charger, Komputer, Dispenser; mode Aktif/Siaga/Terputus; jadwal; tombol Putus Semua Beban Siaga).
   - **Panel Surya** (perhitungan kWh/hari, kWh/bulan, nilai energi/bulan, validasi input, dan grafik akumulasi).
4. **Simulasi Smart Room** — Animasi lampu sensor gerak PIR dengan durasi yang dapat diatur.
5. **Kalkulator Energi** — Hitung konsumsi kWh, perkiraan biaya, dan estimasi emisi CO₂ bulanan.
6. **Tantangan Misi 7 Hari & Kuis 10 Soal** — Progres misi tersimpan lokal di browser.

## Cara Menjalankan di Lokal

Cukup buka file `index.html` langsung di browser (Chrome, Edge, Firefox, dll.). Tidak perlu instalasi server atau `npm`.

## Cara Memublikasikan Website

Karena website ini bersifat statis (hanya terdiri dari `index.html`, `style.css`, `script.js`, dan `README.md`), Anda dapat memublikasikannya secara gratis melalui salah satu layanan berikut:

### 1. GitHub Pages (Gratis & Populer)
1. Buat repository baru di [GitHub](https://github.com) (misalnya `solaria`).
2. Unggah keempat file (`index.html`, `style.css`, `script.js`, `README.md`) langsung ke root repository tersebut.
3. Buka **Settings** → **Pages**.
4. Pada bagian **Build and deployment** → **Source**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu beberapa saat hingga tautan website aktif (biasanya `https://<username>.github.io/solaria/`).

### 2. Netlify Drop (Paling Cepat, Tanpa Git)
1. Buka [Netlify Drop](https://app.netlify.com/drop) dan masuk/daftar akun gratis.
2. Tarik dan lepas (drag & drop) folder `solaria` ke area unggah.
3. Netlify akan langsung memublikasikan website dan memberikan URL publik (`.netlify.app`).

### 3. Vercel
1. Unggah repository ke GitHub, lalu buka [Vercel](https://vercel.com).
2. Klik **Add New Project**, pilih repository `solaria`.
3. Biarkan pengaturan default (Framework Preset: **Other**), lalu klik **Deploy**.

## Catatan & Asumsi

- Seluruh angka simulasi pada section IoT, kalkulator energi, tarif listrik default, dan faktor emisi CO₂ bersifat perkiraan edukatif.
- Data tema, checklist, dan progres misi disimpan secara lokal di browser masing-masing pengguna (`localStorage`).
