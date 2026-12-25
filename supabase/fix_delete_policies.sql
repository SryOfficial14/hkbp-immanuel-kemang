-- Jalankan SQL ini di Supabase SQL Editor jika data/file masih tersisa setelah dihapus di website.
-- Skrip ini memastikan semua tabel dan storage bucket memiliki policy DELETE yang aktif.

-- 1. Pastikan policy DELETE aktif untuk seluruh tabel aplikasi
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'jadwal_ibadah',
    'warta_jemaat',
    'wijik',
    'galeri',
    'galeri_reaksi',
    'galeri_komentar',
    'koor_lagu',
    'permohonan_doa',
    'pendaftaran_pelayanan',
    'pengunjung_web',
    'donasi'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    IF EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = tbl
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
      EXECUTE format('DROP POLICY IF EXISTS "Izinkan hapus %s" ON public.%I;', tbl, tbl);
      EXECUTE format(
        'CREATE POLICY "Izinkan hapus %s" ON public.%I FOR DELETE USING (true);',
        tbl,
        tbl
      );
    END IF;
  END LOOP;
END $$;

-- 2. Pastikan policy DELETE aktif untuk seluruh bucket Supabase Storage
DO $$
DECLARE
  bkt TEXT;
  buckets TEXT[] := ARRAY[
    'galeri',
    'warta-pdf',
    'sintua',
    'berkas-pelayanan',
    'koor-media',
    'donasi-media'
  ];
BEGIN
  FOREACH bkt IN ARRAY buckets LOOP
    IF EXISTS (SELECT 1 FROM storage.buckets WHERE id = bkt) THEN
      EXECUTE format('DROP POLICY IF EXISTS "Izinkan hapus file %s" ON storage.objects;', bkt);
      EXECUTE format(
        'CREATE POLICY "Izinkan hapus file %s" ON storage.objects FOR DELETE USING (bucket_id = %L);',
        bkt,
        bkt
      );
    END IF;
  END LOOP;
END $$;
