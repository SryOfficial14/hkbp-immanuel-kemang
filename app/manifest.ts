import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci",
    short_name: "HKBP Immanuel",
    description:
      "Portal resmi HKBP Immanuel Kemang, Resort Agape Pangkalan Kerinci, Distrik XXII Riau. Informasi Jadwal Ibadah, Warta Jemaat, Wijik, Galeri, dan Permohonan Doa.",
    start_url: "/",
    display: "standalone",
    background_color: "#061c33",
    theme_color: "#061c33",
    icons: [
      {
        src: "/images/favicon-hkbp.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}