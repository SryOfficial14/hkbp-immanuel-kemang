// app/doa/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Permohonan Doa – HKBP Immanuel Kemang",
  description:
    "Sampaikan pokok doa, pergumulan, atau ucapan syukur Anda kepada Pelayan dan Jemaat HKBP Immanuel Kemang.",
};

export default function DoaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}