import { NextResponse } from 'next/server';
import { prisma } from '@yalla/db';

/**
 * PRD 5.2: Cron job untuk melepas kuota seat secara atomik bila DP tidak diunggah dalam 48 jam.
 * Dipanggil oleh Vercel Cron setiap 15 menit dengan header Authorization: Bearer <CRON_SECRET>.
 */
export async function POST(request: Request) {
  const auth = request.headers.get('authorization');
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const expiredBookings = await prisma.booking.findMany({
    where: {
      statusBooking: 'MENUNGGU_DP',
      batasDp: { lt: now },
      payments: { none: {} },
    },
    select: { id: true, departureId: true, jumlahJemaah: true },
  });

  for (const bk of expiredBookings) {
    await prisma.$transaction([
      prisma.booking.update({
        where: { id: bk.id },
        data: { statusBooking: 'KEDALUWARSA' },
      }),
      prisma.departure.update({
        where: { id: bk.departureId },
        data: { kuotaTerisi: { decrement: bk.jumlahJemaah } },
      }),
      prisma.commission.updateMany({
        where: { bookingId: bk.id },
        data: { statusKomisi: 'DIBATALKAN' },
      }),
    ]);
  }

  return NextResponse.json({
    releasedCount: expiredBookings.length,
    checkedAt: now.toISOString(),
  });
}
