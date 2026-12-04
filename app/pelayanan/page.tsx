import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PelayananPendaftaran from "@/components/PelayananPendaftaran";

export default function HalamanPelayanan() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="flex-1">
        <PelayananPendaftaran />
      </main>

      <Footer />
    </div>
  );
}