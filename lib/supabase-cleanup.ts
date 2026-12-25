import { supabase } from "@/lib/supabase";

export interface TargetStorageFile {
  bucket: string;
  path: string;
}

/**
 * Mengekstrak nama bucket dan path objek dari URL publik Supabase Storage.
 * Mendukung format `/storage/v1/object/public/<bucket>/<path>` maupun fallback bucket.
 */
export function ekstrakTargetStorage(
  rawUrl?: string | null,
  fallbackBucket?: string
): TargetStorageFile | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;

  const tanpaQuery = rawUrl.split("?")[0].split("#")[0].trim();
  if (!tanpaQuery) return null;

  const markerPublic = "/storage/v1/object/public/";
  const idxPublic = tanpaQuery.indexOf(markerPublic);
  if (idxPublic !== -1) {
    const sisa = tanpaQuery.slice(idxPublic + markerPublic.length);
    const slashIdx = sisa.indexOf("/");
    if (slashIdx > 0) {
      const bucket = decodeURIComponent(sisa.slice(0, slashIdx));
      const path = decodeURIComponent(sisa.slice(slashIdx + 1));
      if (bucket && path) return { bucket, path };
    }
  }

  if (fallbackBucket) {
    const markerBucket = `/${fallbackBucket}/`;
    const idxBucket = tanpaQuery.indexOf(markerBucket);
    if (idxBucket !== -1) {
      const path = decodeURIComponent(
        tanpaQuery.slice(idxBucket + markerBucket.length)
      );
      if (path) return { bucket: fallbackBucket, path };
    }
  }

  return null;
}

/**
 * Menghapus daftar file dari Supabase Storage (dikelompokkan per bucket).
 * Mengembalikan daftar peringatan jika ada bucket/policy yang menolak penghapusan.
 */
export async function hapusBanyakFileStorage(
  urls: Array<string | null | undefined>,
  fallbackBucket?: string
): Promise<{ ok: boolean; errors: string[] }> {
  const perBucket = new Map<string, Set<string>>();

  for (const url of urls) {
    const target = ekstrakTargetStorage(url, fallbackBucket);
    if (!target) continue;
    let set = perBucket.get(target.bucket);
    if (!set) {
      set = new Set<string>();
      perBucket.set(target.bucket, set);
    }
    set.add(target.path);
  }

  if (perBucket.size === 0) {
    return { ok: true, errors: [] };
  }

  const errors: string[] = [];

  for (const [bucket, pathSet] of perBucket.entries()) {
    const paths = Array.from(pathSet);
    try {
      const { data, error } = await supabase.storage.from(bucket).remove(paths);
      if (error) {
        errors.push(`Storage "${bucket}": ${error.message}`);
      } else if (!Array.isArray(data) || data.length === 0) {
        errors.push(
          `Storage "${bucket}": file tidak terhapus (periksa RLS DELETE policy pada storage.objects)`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Kesalahan storage";
      errors.push(`Storage "${bucket}": ${msg}`);
    }
  }

  return { ok: errors.length === 0, errors };
}

export async function hapusSatuFileStorage(
  url?: string | null,
  fallbackBucket?: string
): Promise<{ ok: boolean; errors: string[] }> {
  if (!url) return { ok: true, errors: [] };
  return hapusBanyakFileStorage([url], fallbackBucket);
}

/**
 * Menghapus satu baris dari tabel Supabase dan MEMVERIFIKASI bahwa baris benar-benar terhapus
 * (menggunakan `.select()`), sehingga penolakan diam-diam oleh RLS akan terdeteksi.
 */
export async function hapusRowDanVerifikasi(
  table: string,
  id: number | string,
  idColumn: string = "id"
): Promise<{ ok: boolean; error?: string }> {
  const { data, error } = await supabase
    .from(table)
    .delete()
    .eq(idColumn, id)
    .select(idColumn);

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!Array.isArray(data) || data.length === 0) {
    return {
      ok: false,
      error: `Data pada tabel "${table}" tidak terhapus di Supabase (kemungkinan diblokir RLS DELETE policy). Jalankan supabase/fix_delete_policies.sql di Supabase SQL Editor.`,
    };
  }

  return { ok: true };
}
