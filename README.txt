MUSIC STUDY 1.4 — AUDIO INPUT ENGINE (STAGE 1)

Apa yang baru:
- Panel Audio Input Engine di Practice Workspace.
- Start microphone untuk menangkap suara speaker/ruangan (misalnya YouTube).
- Upload audio file lokal dan preview melalui audio player.
- Input-level meter untuk memastikan browser menerima sinyal audio.
- Tombol Stop input untuk menghentikan mikrofon dan melepaskan track.

PENTING:
- Tahap ini hanya menyiapkan input audio dan level meter. Belum ada deteksi chord.
- Mikrofon memerlukan izin pengguna dan website HTTPS (GitHub Pages sudah HTTPS) atau localhost.
- Untuk mendengar audio YouTube melalui mikrofon, suara harus keluar dari speaker yang dapat ditangkap mikrofon. Headphone biasanya tidak tertangkap oleh mikrofon perangkat yang sama.
- File audio diproses secara lokal di browser; tidak dikirim ke server.
- Gunakan audio yang kamu miliki atau punya izin untuk digunakan.
- Browser harus mendukung Web Audio API, MediaDevices.getUserMedia, dan object URL.

CARA UPDATE GITHUB PAGES:
1. Extract ZIP.
2. Upload index.html ke root repository (replace file lama).
3. Upload folder js beserta audio-engine.js. Pastikan struktur menjadi:
   repository/
   ├── index.html
   └── js/
       └── audio-engine.js
4. Commit perubahan dan tunggu GitHub Pages deploy.
5. Buka website melalui HTTPS.

CARA UJI:
A. Mikrofon:
1. Buka Practice Workspace.
2. Tekan Start microphone.
3. Izinkan akses mikrofon.
4. Bicara atau putar suara dari speaker dekat mikrofon.
5. Perhatikan Input level.
6. Tekan Stop input untuk mengakhiri.

B. Audio file:
1. Pilih file audio pada Upload audio file.
2. Tekan Use uploaded audio.
3. Tekan Play pada audio player.
4. Perhatikan Input level.
5. Tekan Stop input bila selesai.

Privasi:
- Mikrofon hanya aktif setelah tombol ditekan dan izin diberikan.
- Tekan Stop input untuk menghentikan stream mikrofon.
- File audio tetap berada di perangkat dan tidak diunggah.

Tahap berikutnya:
- Tahap 2: Chroma/pitch analysis dan basic chord recognition.
