import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@yalla/db';
import { formatRupiah } from '@yalla/core';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await prisma.package.findUnique({ where: { slug } });
  if (!pkg) return { title: 'Paket Tidak Ditemukan | Yalla Tour & Travel' };
  return {
    title: `${pkg.judul} | Yalla Tour & Travel Cilegon`,
    description: pkg.deskripsi,
  };
}

export default async function DetailPaketPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pkg = await prisma.package.findUnique({
    where: { slug },
    include: { departures: { orderBy: { tanggalBerangkat: 'asc' } } },
  });

  if (!pkg) notFound();

  const activeDep = pkg.departures[0];
  const sisa = activeDep ? Math.max(0, activeDep.kuotaTotal - activeDep.kuotaTerisi) : 0;
  const soldOut = !activeDep || activeDep.status !== 'AKTIF' || sisa === 0;
  const itinerary = Array.isArray(pkg.itinerary) ? (pkg.itinerary as Array<{ hari: string; judul: string; detail: string }>) : [];
  const waMsg = encodeURIComponent(`Assalamualaikum Admin Yalla Tour & Travel, saya ingin konsultasi paket "${pkg.judul}".`);

  return (
    <main className="min-h-screen bg-[#F7F5EE] text-[#13241B] py-12 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <Link href="/" className="text-xs font-medium text-[#094A34] hover:underline">
          ← Kembali ke Jadwal 2026–2027
        </Link>

        <div className="bg-white rounded-2xl border border-black/10 p-6 sm:p-8 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div>
              <div className="font-mono text-xs text-[#094A34]">
                {activeDep?.labelBulan || 'Jadwal Grup'} · {pkg.durasiHari} Hari · {pkg.maskapai}
              </div>
              <h1 className="text-3xl font-semibold mt-1">{pkg.judul}</h1>
              <p className="text-sm text-[#46584E] mt-2 leading-relaxed">{pkg.deskripsi}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F7F5EE] border border-black/10 text-sm">
              <div><div className="text-xs text-[#6C7C72]">Hotel Makkah</div><div className="font-medium mt-0.5">{pkg.hotelMakkah}</div></div>
              <div><div className="text-xs text-[#6C7C72]">Hotel Madinah</div><div className="font-medium mt-0.5">{pkg.hotelMadinah}</div></div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold">Rencana Perjalanan (Itinerary)</h2>
              {itinerary.map((it, i) => (
                <div key={i} className="p-4 rounded-xl bg-[#F7F5EE] border border-black/10">
                  <div className="text-sm font-medium"><span className="font-mono text-xs text-[#094A34] mr-2">{it.hari}</span>{it.judul}</div>
                  <p className="text-xs text-[#46584E] mt-1">{it.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-xl bg-[#F7F5EE] border border-black/10 p-5 space-y-4">
              <div>
                <div className="text-xs text-[#6C7C72]">Biaya Quad per jemaah</div>
                <div className="font-mono text-2xl font-semibold text-[#094A34] tabular-nums mt-1">{formatRupiah(pkg.hargaQuad)}</div>
              </div>
              <div className="text-xs text-[#46584E]">
                {soldOut ? 'Status: Penuh / Sold Out' : `Tersedia ${sisa} dari ${activeDep.kuotaTotal} seat`}
              </div>
              <Link
                href={soldOut ? '#' : `/masuk?next=/portal`}
                aria-disabled={soldOut}
                className={`w-full h-10 rounded-lg text-sm font-medium flex items-center justify-center ${soldOut ? 'bg-black/10 text-black/40 pointer-events-none' : 'bg-[#094A34] text-white'}`}
              >
                {soldOut ? 'Kuota Penuh' : 'Booking & Kunci Seat'}
              </Link>
              <a
                href={`https://wa.me/6285716201997?text=${waMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-lg border border-black/15 bg-white text-xs font-medium flex items-center justify-center"
              >
                Konsultasi Paket via WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
