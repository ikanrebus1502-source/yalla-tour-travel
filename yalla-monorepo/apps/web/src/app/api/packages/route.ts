import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@yalla/db';
import { getCurrentSession } from '@/lib/auth';

const createPackageSchema = z.object({
  judul: z.string().min(4),
  program: z.string().min(3),
  kategori: z.enum(['UMROH', 'WISATA_HALAL']).default('UMROH'),
  durasiHari: z.number().int().min(1),
  deskripsi: z.string().min(10),
  hotelMakkah: z.string().min(2),
  hotelMadinah: z.string().min(2),
  maskapai: z.string().min(2),
  hargaQuad: z.number().int().min(1000000),
  hargaTriple: z.number().int().optional().nullable(),
  hargaDouble: z.number().int().optional().nullable(),
  komisiAgen: z.number().int().default(1000000),
  labelBulan: z.string().min(2),
  tanggalBerangkat: z.string(),
  kuotaTotal: z.number().int().min(1).default(45),
  jadwalManasik: z.string().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kategori = searchParams.get('kategori');
  const maskapai = searchParams.get('maskapai');
  const q = searchParams.get('q');

  const packages = await prisma.package.findMany({
    where: {
      status: 'AKTIF',
      ...(kategori && kategori !== 'Semua' ? { kategori: kategori as 'UMROH' | 'WISATA_HALAL' } : {}),
      ...(maskapai && maskapai !== 'Semua' ? { maskapai } : {}),
      ...(q ? { judul: { contains: q, mode: 'insensitive' } } : {}),
    },
    include: {
      departures: {
        where: { status: { not: 'ARSIP' } },
        orderBy: { tanggalBerangkat: 'asc' },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json({ packages });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya Admin yang dapat menambah paket' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createPackageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Data paket tidak valid' }, { status: 400 });
  }

  const d = parsed.data;
  const slug = `${d.program.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

  const created = await prisma.package.create({
    data: {
      slug,
      judul: d.judul,
      program: d.program,
      kategori: d.kategori,
      durasiHari: d.durasiHari,
      deskripsi: d.deskripsi,
      itinerary: [{ hari: `Hari 1–${d.durasiHari}`, judul: 'Cilegon / Jakarta – Madinah – Makkah', detail: 'Program ibadah umroh bersama Yalla Tour & Travel.' }],
      hotelMakkah: d.hotelMakkah,
      hotelMadinah: d.hotelMadinah,
      maskapai: d.maskapai,
      hargaQuad: d.hargaQuad,
      hargaTriple: d.hargaTriple ?? null,
      hargaDouble: d.hargaDouble ?? null,
      komisiAgen: d.komisiAgen,
      departures: {
        create: {
          labelBulan: d.labelBulan.toUpperCase(),
          tanggalBerangkat: new Date(d.tanggalBerangkat),
          kuotaTotal: d.kuotaTotal,
          jadwalManasik: d.jadwalManasik || 'Dijadwalkan 2 minggu sebelum keberangkatan (Cilegon & Zoom)',
        },
      },
    },
    include: { departures: true },
  });

  return NextResponse.json({ package: created }, { status: 201 });
}
