import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Yalla Tour & Travel — Umrohnya Orang Banten | PPIU SK 912015012055',
  description: 'Platform resmi pemesanan paket umroh keluarga dan wisata halal Yalla Tour & Travel Kota Cilegon, Banten.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
