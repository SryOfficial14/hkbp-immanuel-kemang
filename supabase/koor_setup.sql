-- Jalankan SQL ini di Supabase SQL Editor untuk menyiapkan tabel dan storage Koor

-- 1. Tabel lagu Koor
CREATE TABLE IF NOT EXISTS public.koor_lagu (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  judul TEXT NOT NULL,
  seksi TEXT NOT NULL DEFAULT 'Gabungan',
  pengarang TEXT,
  nada_dasar TEXT,
  lirik TEXT,
  file_partitur_url TEXT,
  file_partitur_tipe TEXT,
  file_audio_url TEXT,
  keterangan TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Aktifkan RLS (sesuaikan policy dengan tabel lain di proyek Anda)
ALTER TABLE public.koor_lagu ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Publik dapat membaca koor_lagu" ON public.koor_lagu;
CREATE POLICY "Publik dapat membaca koor_lagu"
  ON public.koor_lagu FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Semua dapat mengelola koor_lagu" ON public.koor_lagu;
CREATE POLICY "Semua dapat mengelola koor_lagu"
  ON public.koor_lagu FOR ALL
  USING (true)
  WITH CHECK (true);

-- 3. Storage bucket untuk partitur (PDF/gambar) dan audio latihan Koor
INSERT INTO storage.buckets (id, name, public)
VALUES ('koor-media', 'koor-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Publik dapat melihat koor-media" ON storage.objects;
CREATE POLICY "Publik dapat melihat koor-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'koor-media');

DROP POLICY IF EXISTS "Semua dapat mengunggah koor-media" ON storage.objects;
CREATE POLICY "Semua dapat mengunggah koor-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'koor-media');

DROP POLICY IF EXISTS "Semua dapat memperbarui koor-media" ON storage.objects;
CREATE POLICY "Semua dapat memperbarui koor-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'koor-media');

DROP POLICY IF EXISTS "Semua dapat menghapus koor-media" ON storage.objects;
CREATE POLICY "Semua dapat menghapus koor-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'koor-media');
