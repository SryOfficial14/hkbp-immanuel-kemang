-- Jalankan SQL ini di Supabase SQL Editor untuk menyiapkan Reaksi Emoji & Komentar Berlokasi di halaman Galeri

-- 1. Tabel reaksi emoji per foto galeri (1 reaksi aktif per pengunjung per foto, seperti Facebook)
CREATE TABLE IF NOT EXISTS public.galeri_reaksi (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  galeri_id BIGINT NOT NULL REFERENCES public.galeri(id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL,
  emoji TEXT NOT NULL CHECK (emoji IN ('like', 'love', 'pray', 'haha', 'wow', 'sad')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (galeri_id, visitor_id)
);

CREATE INDEX IF NOT EXISTS idx_galeri_reaksi_galeri_id
  ON public.galeri_reaksi (galeri_id);

-- 2. Tabel komentar foto galeri (wajib lokasi sebelum bisa kirim)
CREATE TABLE IF NOT EXISTS public.galeri_komentar (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  galeri_id BIGINT NOT NULL REFERENCES public.galeri(id) ON DELETE CASCADE,
  nama TEXT NOT NULL CHECK (char_length(nama) BETWEEN 1 AND 80),
  lokasi TEXT NOT NULL CHECK (char_length(lokasi) BETWEEN 2 AND 120),
  metode_lokasi TEXT NOT NULL DEFAULT 'ip' CHECK (metode_lokasi IN ('gps', 'ip')),
  komentar TEXT NOT NULL CHECK (char_length(komentar) BETWEEN 1 AND 600),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_galeri_komentar_galeri_id
  ON public.galeri_komentar (galeri_id, created_at DESC);

-- 3. Aktifkan RLS
ALTER TABLE public.galeri_reaksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galeri_komentar ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Publik dapat membaca galeri_reaksi" ON public.galeri_reaksi;
CREATE POLICY "Publik dapat membaca galeri_reaksi"
  ON public.galeri_reaksi FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Publik dapat mengirim galeri_reaksi" ON public.galeri_reaksi;
CREATE POLICY "Publik dapat mengirim galeri_reaksi"
  ON public.galeri_reaksi FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Publik dapat mengubah galeri_reaksi" ON public.galeri_reaksi;
CREATE POLICY "Publik dapat mengubah galeri_reaksi"
  ON public.galeri_reaksi FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Publik dapat menghapus galeri_reaksi" ON public.galeri_reaksi;
CREATE POLICY "Publik dapat menghapus galeri_reaksi"
  ON public.galeri_reaksi FOR DELETE
  USING (true);

DROP POLICY IF EXISTS "Publik dapat membaca galeri_komentar" ON public.galeri_komentar;
CREATE POLICY "Publik dapat membaca galeri_komentar"
  ON public.galeri_komentar FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Publik dapat mengirim galeri_komentar" ON public.galeri_komentar;
CREATE POLICY "Publik dapat mengirim galeri_komentar"
  ON public.galeri_komentar FOR INSERT
  WITH CHECK (true);

-- Catatan keamanan: sebaiknya batasi policy DELETE komentar ini hanya untuk admin (auth.role() = 'authenticated')
-- setelah autentikasi Supabase Auth diaktifkan.
DROP POLICY IF EXISTS "Admin dapat menghapus galeri_komentar" ON public.galeri_komentar;
CREATE POLICY "Admin dapat menghapus galeri_komentar"
  ON public.galeri_komentar FOR DELETE
  USING (true);

-- 4. Aktifkan Supabase Realtime
ALTER TABLE public.galeri_reaksi REPLICA IDENTITY FULL;
ALTER TABLE public.galeri_komentar REPLICA IDENTITY FULL;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.galeri_reaksi;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.galeri_komentar;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
