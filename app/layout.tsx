import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hkbpimmanuelkemang.web.id"),
  title: "HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci",
  description:
    "Portal resmi HKBP Immanuel Kemang, Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan. Informasi Jadwal Ibadah, Warta Jemaat, Wijik, Galeri, dan Permohonan Doa.",
  icons: {
    icon: [{ url: "/images/favicon-hkbp.png?v=3", type: "image/png" }],
    shortcut: "/images/favicon-hkbp.png?v=3",
    apple: "/images/favicon-hkbp.png?v=3",
  },
  openGraph: {
    title: "HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci",
    description:
      "Jadwal Ibadah, Warta Jemaat, Daftar Wijik, Galeri Kegiatan, dan Permohonan Doa HKBP Immanuel Kemang.",
    url: "https://hkbpimmanuelkemang.web.id",
    siteName: "HKBP Immanuel Kemang",
    images: [
      {
        url: "/images/gereja.jpg",
        width: 1200,
        height: 630,
        alt: "Gedung Gereja HKBP Immanuel Kemang",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <WhatsAppFloat />
        <ScrollToTop />
      </body>
    </html>
  );
}