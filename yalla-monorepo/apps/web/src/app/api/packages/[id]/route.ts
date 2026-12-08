import { NextResponse } from 'next/server';
import { prisma } from '@yalla/db';
import { getCurrentSession } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = await prisma.package.findUnique({
    where: { id },
    include: { departures: { orderBy: { tanggalBerangkat: 'asc' } } },
  });
  if (!pkg) return NextResponse.json({ error: 'Paket tidak ditemukan' }, { status: 404 });
  return NextResponse.json({ package: pkg });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Akses ditolak: khusus Admin' }, { status: 403 });
  }
  const { id } = await params;
  const body = await request.json();

  const updated = await prisma.package.update({
    where: { id },
    data: {
      ...(body.judul ? { judul: body.judul } : {}),
      ...(body.hargaQuad ? { hargaQuad: Number(body.hargaQuad) } : {}),
      ...(body.hargaTriple !== undefined ? { hargaTriple: body.hargaTriple ? Number(body.hargaTriple) : null } : {}),
      ...(body.hargaDouble !== undefined ? { hargaDouble: body.hargaDouble ? Number(body.hargaDouble) : null } : {}),
      ...(body.hotelMakkah ? { hotelMakkah: body.hotelMakkah } : {}),
      ...(body.hotelMadinah ? { hotelMadinah: body.hotelMadinah } : {}),
      ...(body.maskapai ? { maskapai: body.maskapai } : {}),
      ...(body.komisiAgen !== undefined ? { komisiAgen: Number(body.komisiAgen) } : {}),
      ...(body.status ? { status: body.status } : {}),
    },
  });

  return NextResponse.json({ package: updated });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Akses ditolak: khusus Admin' }, { status: 403 });
  }
  const { id } = await params;

  // PRD 5.6: Paket yang sudah memiliki jemaah terdaftar tidak boleh dihapus permanen
  const bookingCount = await prisma.booking.count({
    where: { departure: { packageId: id } },
  });
  if (bookingCount > 0) {
    return NextResponse.json(
      { error: 'Paket sudah memiliki jemaah terdaftar. Ubah status ke ARSIP saja (PRD 5.6).' },
      { status: 409 }
    );
  }

  await prisma.departure.deleteMany({ where: { packageId: id } });
  await prisma.package.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
