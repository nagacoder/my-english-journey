---
name: ganti-soal-quiz
description: Mengganti soal di grammar/quiz.html, quiz2.html dan/atau quiz3.html dengan set soal grammar yang baru (topik sama, kalimat baru, bisa lebih sulit), penjelasan dalam bahasa Indonesia. Pakai saat user bilang bosan dengan soal, sudah mahir, minta soal baru, atau mengetik /ganti-soal-quiz.
argument-hint: "[quiz1|quiz2|quiz3|semua] [sama|sulit|sangat-sulit]"
---

# Ganti soal quiz grammar

Tugasmu: tulis ulang array `const questions = [...]` di quiz yang diminta dengan soal **baru**,
tetap fokus pada grammar yang sama, lalu pastikan semuanya masih jalan.

## 1. Baca argumen

- Quiz: `quiz1` (= `grammar/quiz.html`), `quiz2`, `quiz3`, atau `semua`. Kalau tidak disebut, tanya sekali.
- Level (default `sulit` kalau user bilang "sudah mahir", selain itu `sama`):
  - `sama`: tingkat kesulitan seperti soal sekarang, kalimat dan konteks baru.
  - `sulit`: kalimat lebih panjang, time marker lebih halus (tanpa kata kunci yang terlalu jelas seperti
    "now"/"yesterday"), pengecoh yang lebih mirip (mis. Present Perfect vs Present Perfect Continuous,
    Simple Past vs Present Perfect), bentuk negatif, pertanyaan, dan pasif.
  - `sangat-sulit`: seperti `sulit`, ditambah soal "temukan kalimat yang benar/salah", konteks paragraf
    pendek, dan dua blank dalam satu kalimat (opsi berisi pasangan, mis. `"had left / arrived"`).

## 2. Pelajari dulu sebelum menulis

1. Baca array `questions` yang sekarang di file target. Simpan daftar kalimat lama di kepala: **jangan
   mengulang kalimat, subjek+kata kerja, atau konteks yang sama**.
2. Kalau ada `grammar/question-history/<quiz>.txt`, baca juga: itu kalimat dari set-set sebelumnya, jangan diulang.
3. Untuk materi dan istilah, acuan utamanya `12-tenses.html` dan `grammar/requirements.txt`.

## 3. Topik dan jumlah soal (wajib sama dengan sekarang)

Hitung ulang dari file (`grep -o 'tense: "[^"]*"' <file> | sort | uniq -c`) karena bisa berubah. Saat skill ini dibuat:

**quiz1 (`grammar/quiz.html`, 110 soal)**: Simple Present 10, Present Continuous 10, Present Perfect 10,
Present Perfect Continuous 9, Simple Past 10, Past Continuous 10, Past Perfect 10,
Past Perfect Continuous 9, Simple Future 10, Be Going To 10, Second Conditional 12.

**quiz2 (`grammar/quiz2.html`, 50 soal)**: Third Conditional 15, Mixed Conditional (Past->Present) 10,
Mixed Conditional (Present->Past) 10, Reported Speech - Statements 8, Reported Speech - Questions 7.

**quiz3 (`grammar/quiz3.html`, 50 soal)**: Professional Email 10, Academic Writing 10, Cover Letter 8,
Complaint Letter 7, Narrative Writing 8, Descriptive Writing 7. Tetap soal grammar (tense, modal, pasif,
frasa formal) di dalam konteks tulisan, bukan soal kosakata murni.

Nilai `tense` harus **persis** sama dengan yang ada (huruf besar/kecil dan tanda `->` juga),
karena `grammar/reference-links.js` memakai nilai ini untuk membuat link ke `12-tenses.html`.
Urutkan per kategori dengan komentar `// <Kategori> (<n> questions)` seperti sekarang.

## 4. Format tiap soal

quiz1 dan quiz2:

```js
{
    tense: "Present Perfect",
    question: "She _____ in Jakarta since 2019, so she knows the city well.",
    options: ["lives", "lived", "has lived", "is living"],
    correct: 2,
    explanation: "'Since 2019' menunjukkan durasi dari masa lalu sampai sekarang, jadi pakai Present Perfect: has + V3.",
    formula: "S + has/have + V3"
},
```

quiz3 menambah field `context` (bahasa Inggris, satu kalimat situasi) sebelum `question`.

Aturan:

- `question`, `options`, `context`, `formula`: **bahasa Inggris**. Blank ditulis `_____` (5 garis bawah).
- `explanation`: **bahasa Indonesia**, 1–2 kalimat: kenapa jawaban itu benar (sebut penanda waktunya),
  dan kalau berguna, kenapa pengecoh utamanya salah. Istilah grammar tetap bahasa Inggris
  (Present Perfect, past participle, if-clause, reported speech). **Selalu tulis nama tense dalam bahasa
  Inggris** di penjelasan (mis. "Simple Past", "past perfect") supaya `reference-links.js` bisa menemukan
  link-nya, terutama untuk kategori Reported Speech dan semua kategori quiz3.
- Tepat 4 opsi, dan **hanya satu** yang benar secara grammar dalam konteks itu. Kalau dua opsi bisa
  sama-sama benar (mis. will vs going to tanpa konteks), tambah konteks atau ganti opsi.
- `correct` adalah index 0–3. Sebar posisi jawaban benar kira-kira rata (masing-masing ±25%); jangan
  berpola. Quiz mengacak urutan soal, tapi **tidak** mengacak urutan opsi.
- Pengecoh harus masuk akal (bentuk tense lain dari kata kerja yang sama), bukan kata yang jelas ngawur.
- String pakai tanda kutip ganda; di dalamnya pakai kutip tunggal (`'since'`), jangan kutip ganda.
- Konteks kalimat bervariasi: kerja, sekolah, teknologi, berita, perjalanan, kesehatan, keluarga, Indonesia.

## 5. Terapkan

1. Sebelum mengganti, tambahkan kalimat `question` lama ke `grammar/question-history/<quiz>.txt`
   (satu per baris, buat file kalau belum ada) supaya set berikutnya tidak mengulang.
2. Ganti **hanya** isi array `const questions = [ ... ];`. Jangan ubah CSS, HTML, atau logika quiz.
3. Progress tersimpan di localStorage sebagai **index** soal, jadi set baru akan bercampur dengan progress
   lama. Naikkan versi `STORAGE_KEY` di file itu, mis. `'quiz1_progress'` → `'quiz1_progress_v2'`
   (`_v2` → `_v3`, dan seterusnya).
4. Kalau jumlah soal berubah, sesuaikan teks jumlah soal (title, subjudul, kartu di `index.html`).
5. Naikkan `CACHE_NAME` di `sw.js` (mis. `english-journey-v3` → `v4`) supaya PWA memuat soal baru.

## 6. Cek sebelum selesai

Jalankan pengecekan dengan node (simpan script di scratchpad, bukan di repo):

- Script quiz bisa di-parse (`new Function(isi <script> pertama)`).
- Jumlah soal per `tense` sama dengan bagian 3.
- Setiap soal punya 4 opsi, `correct` 0–3, opsi tidak ada yang kembar, `question` berisi `_____`
  (kecuali soal "pilih kalimat yang benar").
- Sebaran `correct` per index.
- Tidak ada `question` yang sama dengan isi `grammar/question-history/<quiz>.txt`.
- Jalankan `findTenses(tense, explanation, formula)` dari `grammar/reference-links.js` ke semua soal:
  soal quiz1 dan kategori conditional di quiz2 harus selalu dapat link; laporkan berapa yang jatuh ke
  "Semua 12 tense".

Lalu baca ulang sendiri 10 soal acak dan pastikan jawabannya benar dan tidak ambigu.

Laporkan ke user: quiz mana yang diganti, level, jumlah soal per kategori, sebaran jawaban, dan
3 contoh soal baru. Jangan commit kecuali user minta.
