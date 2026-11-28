import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  title: "HKBP Immanuel Kemang — Resort Agape Pangkalan Kerinci | Distrik XXII Riau",
  description: "Portal Resmi Jemaat HKBP Immanuel Kemang, Resort Agape Pangkalan Kerinci, Distrik XXII Riau.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${playfair.variable} scroll-smooth`}>
      <body className="font-sans bg-white text-slate-900 antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}