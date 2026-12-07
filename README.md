# Breaking News · The Investigation (SMA English Edition)

Game jurnalistik untuk belajar **News Item Text** tingkat SMA. Siswa menjadi reporter muda di
koran *The Harapan Herald* (kota fiksi Kota Harapan): memilah kabar yang layak diberitakan,
menyelidiki peristiwa di peta kota, mewawancarai narasumber, membaca dokumen, memverifikasi
fakta 5W+1H, menolak hoaks, lalu menulis berita sampai terbit di halaman depan dan disiarkan di TV.

HTML, CSS, dan JavaScript murni. Tidak perlu build atau library.

## Menjalankan

Cara termudah: klik dua kali **`Mainkan.bat`**. Server menyala dan browser langsung terbuka.

Atau lewat terminal, dari folder ini:

```powershell
python -m http.server 8775 --bind 127.0.0.1
```

Lalu buka **http://localhost:8775**. Jangan klik alamat `http://[::]:8775/` yang dicetak Python
tanpa `--bind`; alamat itu tidak bisa dibuka browser di Windows. Jalankan server cukup sekali
saja; bila muncul *address already in use*, berarti server sudah menyala di jendela lain. Untuk deploy, unggah seluruh folder ke Vercel/Netlify/GitHub Pages.

## Materi yang dicakup

| Materi | Di dalam game |
|---|---|
| **Newsworthy event** | *Morning News Desk*: memilah kabar (berita / bukan berita) dan memilih nilai berita (timeliness, proximity, impact, prominence, conflict, human interest, novelty). Menulis **lead** (peristiwa utama) dengan kata-kata sendiri. |
| **5W+1H** | Wawancara: melengkapi pertanyaan dengan kata tanya yang benar (*When / Where / How many / Did…*). Papan **5W+1H**: menyematkan fakta ke Who/What/When/Where/Why/How. Mini-game **5W Rush** (60 detik). |
| **Sources** | 6 jenis narasumber (official, expert, eyewitness, victim, participant, anonymous/media sosial). Fakta yang dikonfirmasi 2 sumber ditandai ✓✓. Rumor/hoaks harus ditolak. Memilih kutipan yang kredibel + *saying verbs* / *according to* / *reported speech*. |
| **Background events** | Mengurutkan kejadian secara kronologis, memilih bentuk kata kerja (simple past → passive → past perfect), membuang kalimat opini. |
| **Reading** | Siaran pers, unggahan media sosial, catatan resmi, chat, pengumuman — tiap dokumen punya soal pemahaman. |
| **Vocabulary** | Kata yang disorot bisa diketuk (definisi + arti Indonesia + contoh + audio) dan tersimpan di **Word Bank**. *Copy Desk*: mengganti frasa sehari-hari dengan kosakata berita. |
| **Writing** | Lead ditulis bebas; sistem mendeteksi 5W+1H yang muncul. Ada bantuan kartu bila siswa kesulitan (nilai lebih kecil). |

## Alur satu cerita

1. **Morning News Desk** – 4 kabar masuk; pilah dan beri nilai berita.
2. **Briefing redaktur** – tugas dan tenggat waktu.
3. **Investigasi lapangan** – peta Kota Harapan; perjalanan, wawancara (8 menit), dokumen (10 menit), dan foto memakan waktu. Kembali sebelum tenggat!
4. **Papan 5W+1H** – sematkan fakta; rumor dan detail tak penting akan ditolak dengan penjelasan.
5. **Meja redaksi** – Headline → Newsworthy Event (lead) → Background Events → Sources → Copy Desk → Layout (foto).
6. **Terbit** – mesin cetak, siaran *Breaking News* di TV (dibacakan TTS), halaman depan koran (tombol label struktur), dan **Editor's Report** (nilai 100, bintang, XP, lencana, saran).

## Cerita

| Meja | Cerita | Fokus bahasa |
|---|---|---|
| Rookie | 🌊 Flash Flood in Sukamaju · 🤖 Gold for a Trash Robot | simple past, saying verbs, 1 rumor |
| City | 🔥 Dawn Fire at Pasar Lama · 🐆 Leopard Cubs on Camera | passive voice, *according to*, 2 rumor |
| Investigations | 🚢 Ferry Adrift in the Storm · 🐒 The Monkey Blackout | past perfect, reported speech, hoaks viral |

Cerita kedua di tiap meja terbuka setelah cerita pertama selesai. Guru bisa mencentang
**Teacher mode: unlock all stories** di papan tugas.

## Fitur lain

Avatar reporter yang bisa dipilih di kartu pers (muncul di peta, papan tugas, dan byline koran),
banner pembuka tiap fase, adegan lokasi bergerak (hujan, awan, siluet kota), confetti saat dapat bintang
(efek visual ada di `js/fx.js`; animasi mati otomatis bila perangkat memilih *reduce motion*).
Handbook berbahasa Indonesia (struktur, 5W+1H, nilai berita, narasumber, ciri kebahasaan, kosakata),
terjemahan Indonesia (tombol **ID**), text-to-speech, musik & efek suara prosedural, 7 pangkat
(Intern → Editor-in-Chief), 12 lencana, progres tersimpan di `localStorage`.

## Menambah cerita

Lihat `tools/STORY-SCHEMA.md`, salin `js/stories/flood.js`, tambahkan `<script>` di `index.html`,
lalu jalankan validator:

```powershell
node tools/check-stories.js
```

Setelah mengubah file JS/CSS, naikkan angka `?v=` di `index.html`.
