export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-10 h-10 border-4 border-slate-200 border-t-[#061c33] rounded-full animate-spin" />
      <p className="mt-4 text-sm font-medium text-slate-500">
        Memuat halaman...
      </p>
    </div>
  );
}