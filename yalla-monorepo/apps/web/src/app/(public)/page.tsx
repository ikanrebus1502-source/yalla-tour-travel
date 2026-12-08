import Link from 'next/link';
import { prisma } from '@yalla/db';
import { formatRupiah } from '@yalla/core';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const departures = await prisma.departure.findMany({
    where: { status: { not: 'ARSIP' }, package: { status: 'AKTIF' } },
    include: { package: true },
    orderBy: { tanggalBerangkat: 'asc' },
  });

  return (
    <main className="min-h-screen bg-[#F7F5EE] text-[#13241B]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-black/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div>
            <div className="font-semibold text-[#094A34]">Yalla Tour &amp; Travel</div>
            <div className="text-xs text-[#6C7C72]">Umrohnya Orang Banten · PPIU SK 912015012055</div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/masuk" className="h-9 px-4 rounded-lg bg-[#094A34] text-white text-xs font-medium inline-flex items-center">
              Portal Jemaah / Masuk
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-white border-b border-black/10">
        <div className="max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="font-mono text-xs text-[#094A34]">PPIU PT.DPW : SK 912015012055 · Kota Cilegon, Banten</div>
            <h1 className="text-4xl sm:text-5xl font-semibold leading-tight">
              Umroh keluarga dari Cilegon &amp; Banten. Nyaman mulai 32,5 jutaan.
            </h1>
            <p className="text-[#46584E] max-w-xl">
              Jadwal keberangkatan grup 2026–2027 dengan maskapai Saudia &amp; Oman Air, hotel Makkah–Madinah tertulis jelas sejak awal, serta pemantauan cicilan dan visa real-time.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#F7F5EE] border border-black/10 p-6 space-y-4">
              <div className="font-mono text-xl font-medium">Mulai Rp 32.500.000</div>
              <a
                href="https://wa.me/6285716201997?text=Assalamualaikum%20Admin%20Yalla%20Tour%20%26%20Travel%2C%20saya%20ingin%20konsultasi%20jadwal%20umroh%202026-2027"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-lg bg-[#094A34] text-white text-sm font-medium flex items-center justify-center"
              >
                Konsultasi WhatsApp (0857-1620-1997)
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Departure Ledger 2026-2027 */}
      <section id="jadwal" className="max-w-7xl mx-auto px-6 py-16 space-y-6">
        <div>
          <div className="font-mono text-xs text-[#094A34]">Jadwal resmi 2026–2027</div>
          <h2 className="text-3xl font-semibold mt-1">Pilih tanggalnya, kami kunci seat Anda.</h2>
        </div>

        <div className="bg-white rounded-2xl border border-black/10 divide-y divide-black/10 overflow-hidden">
          {departures.map((dep) => {
            const sisa = Math.max(0, dep.kuotaTotal - dep.kuotaTerisi);
            const soldOut = dep.status !== 'AKTIF' || sisa === 0;
            return (
              <Link
                key={dep.id}
                href={`/paket/${dep.package.slug}`}
                className="px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center hover:bg-[#F7F5EE]/70 transition-colors"
              >
                <div className="md:col-span-2 font-mono text-sm font-medium text-[#094A34]">{dep.labelBulan}</div>
                <div className="md:col-span-3">
                  <div className="text-sm font-medium">{dep.package.program}</div>
                  <div className="text-xs text-[#6C7C72]">Paket {dep.package.durasiHari} Hari · {dep.package.maskapai}</div>
                </div>
                <div className="md:col-span-3 text-xs text-[#46584E]">
                  Makkah: {dep.package.hotelMakkah} · Madinah: {dep.package.hotelMadinah}
                </div>
                <div className="md:col-span-2 text-xs">
                  {soldOut ? (
                    <span className="text-red-700 font-medium">{dep.status === 'BERANGKAT' ? 'Sudah Berangkat' : 'Penuh / Sold Out'}</span>
                  ) : (
                    <span className="text-[#094A34] font-medium">Sisa {sisa} seat</span>
                  )}
                </div>
                <div className="md:col-span-2 md:text-right font-mono text-sm font-medium tabular-nums">
                  {formatRupiah(dep.package.hargaQuad)}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
