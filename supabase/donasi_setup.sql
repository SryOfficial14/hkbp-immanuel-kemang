-- Jalankan SQL ini di Supabase SQL Editor untuk menyiapkan fitur Donasi Real-time

-- 1. Tabel utama transaksi donasi / persembahan jemaat
CREATE TABLE IF NOT EXISTS public.donasi (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama_donatur TEXT NOT NULL,
  tampilkan_anonim BOOLEAN NOT NULL DEFAULT false,
  wijik TEXT,
  no_wa TEXT,
  kategori TEXT NOT NULL DEFAULT 'Persembahan Ibadah',
  metode TEXT NOT NULL DEFAULT 'Transfer Bank',
  nominal BIGINT NOT NULL CHECK (nominal > 0),
  pesan_doa TEXT,
  bukti_url TEXT,
  status TEXT NOT NULL DEFAULT 'Menunggu Verifikasi'
    CHECK (status IN ('Menunggu Verifikasi', 'Diterima', 'Ditolak')),
  catatan_admin TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_donasi_created_at
  ON public.donasi (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_donasi_status
  ON public.donasi (status);

-- 2. Tabel pengaturan rekening, QRIS, dan target program donasi (1 baris konfigurasi id = 1)
CREATE TABLE IF NOT EXISTS public.pengaturan_donasi (
  id INT PRIMARY KEY DEFAULT 1,
  judul_program TEXT NOT NULL DEFAULT 'Persembahan & Donasi Pelayanan HKBP Immanuel Kemang',
  deskripsi TEXT,
  target_dana BIGINT NOT NULL DEFAULT 0,
  nama_bank TEXT,
  nomor_rekening TEXT,
  atas_nama TEXT,
  qris_url TEXT,
  kontak_bendahara TEXT DEFAULT '6281373673023',
  catatan_transfer TEXT,
  aktif BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.pengaturan_donasi (
  id,
  judul_program,
  deskripsi,
  target_dana,
  nama_bank,
  nomor_rekening,
  atas_nama,
  kontak_bendahara,
  catatan_transfer,
  aktif
)
VALUES (
  1,
  'Persembahan & Donasi Pelayanan HKBP Immanuel Kemang',
  'Salurkan persembahan ibadah, persepuluhan, ucapan syukur, maupun diakonia kasih untuk mendukung pelayanan gereja dan jemaat. Setiap donasi yang dikirim akan langsung tercatat secara real-time.',
  0,
  '',
  '',
  'HKBP Immanuel Kemang',
  '6281373673023',
  'Cantumkan kategori persembahan/donasi saat transfer lalu kirim konfirmasi di formulir ini agar tercatat secara real-time.',
  true
)
ON CONFLICT (id) DO NOTHING;

-- 3. Aktifkan Row Level Security (RLS) sesuai pola tabel lain di proyek ini
ALTER TABLE public.donasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengaturan_donasi ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Publik dapat membaca donasi" ON public.donasi;
CREATE POLICY "Publik dapat membaca donasi"
  ON public.donasi FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Semua dapat mengirim donasi" ON public.donasi;
CREATE POLICY "Semua dapat mengirim donasi"
  ON public.donasi FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Semua dapat memperbarui donasi" ON public.donasi;
CREATE POLICY "Semua dapat memperbarui donasi"
  ON public.donasi FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Semua dapat menghapus donasi" ON public.donasi;
CREATE POLICY "Semua dapat menghapus donasi"
  ON public.donasi FOR DELETE
  USING (true);

DROP POLICY IF EXISTS "Publik dapat membaca pengaturan_donasi" ON public.pengaturan_donasi;
CREATE POLICY "Publik dapat membaca pengaturan_donasi"
  ON public.pengaturan_donasi FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Semua dapat mengelola pengaturan_donasi" ON public.pengaturan_donasi;
CREATE POLICY "Semua dapat mengelola pengaturan_donasi"
  ON public.pengaturan_donasi FOR ALL
  USING (true)
  WITH CHECK (true);

-- 4. Storage bucket untuk bukti transfer donasi dan gambar QRIS
INSERT INTO storage.buckets (id, name, public)
VALUES ('donasi-media', 'donasi-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Publik dapat melihat donasi-media" ON storage.objects;
CREATE POLICY "Publik dapat melihat donasi-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'donasi-media');

DROP POLICY IF EXISTS "Semua dapat mengunggah donasi-media" ON storage.objects;
CREATE POLICY "Semua dapat mengunggah donasi-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'donasi-media');

DROP POLICY IF EXISTS "Semua dapat memperbarui donasi-media" ON storage.objects;
CREATE POLICY "Semua dapat memperbarui donasi-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'donasi-media');

DROP POLICY IF EXISTS "Semua dapat menghapus donasi-media" ON storage.objects;
CREATE POLICY "Semua dapat menghapus donasi-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'donasi-media');

-- 5. Aktifkan Supabase Realtime untuk donasi & pengaturan_donasi
ALTER TABLE public.donasi REPLICA IDENTITY FULL;
ALTER TABLE public.pengaturan_donasi REPLICA IDENTITY FULL;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.donasi;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.pengaturan_donasi;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
