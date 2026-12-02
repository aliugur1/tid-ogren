import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { RegisterSW } from "@/components/RegisterSW";
import "./globals.css";

// latin-ext carries the Turkish letters (ğ, ş, ı, İ)
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700", "800"],
});

export const metadata: Metadata = {
  title: "TİD Öğren",
  description: "Türk İşaret Dilini kısa derslerle öğren.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}
        <RegisterSW />
      </body>
    </html>
  );
}
