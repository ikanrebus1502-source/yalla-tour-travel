import { PrismaClient, UserRole, DepartureStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Yalla Tour & Travel (Cilegon) 2026-2027...');

  // 1. Demo Users (4 Role PRD)
  await prisma.user.upsert({
    where: { email: 'admin@yallatour.id' },
    update: {},
    create: {
      nama: 'Admin Yalla Tour & Travel',
      email: 'admin@yallatour.id',
      noWa: '6285716201997',
      passwordHash: '$2a$10$demoHashReplaceInProd',
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'cs@yallatour.id' },
    update: {},
    create: {
      nama: 'Nadia Operasional',
      email: 'cs@yallatour.id',
      noWa: '6285716201997',
      passwordHash: '$2a$10$demoHashReplaceInProd',
      role: UserRole.CS,
    },
  });

  await prisma.user.upsert({
    where: { email: 'rina.agen@yallatour.id' },
    update: {},
    create: {
      nama: 'Rina Marlina',
      email: 'rina.agen@yallatour.id',
      noWa: '6281298765432',
      passwordHash: '$2a$10$demoHashReplaceInProd',
      role: UserRole.AGEN,
      refCode: 'RINA01',
      infoRekening: 'BSI 7120981234 a.n. Rina Marlina',
    },
  });

  // 2. 9 Kloter Resmi Brosur 2026-2027
  const flyerRows = [
    { slug: 'umroh-keluarga-juli-2026', program: 'Umroh Keluarga', hari: 9, label: 'JULI', date: '2026-07-15', maskapai: 'Saudia', mk: 'Rawabi Zamzam', md: 'Arkan Dzahabi', harga: 32500000, status: DepartureStatus.BERANGKAT, unggulan: false },
    { slug: 'umroh-keluarga-sep-2026', program: 'Umroh Keluarga', hari: 9, label: 'SEP', date: '2026-09-15', maskapai: 'Saudia', mk: 'Wahat Ajyad', md: 'D. Salam Andalus', harga: 32500000, status: DepartureStatus.BERANGKAT, unggulan: false },
    { slug: 'umroh-keluarga-nov-2026', program: 'Umroh Keluarga', hari: 9, label: 'NOV', date: '2026-11-15', maskapai: 'Oman Air', mk: 'Wahat Ajyad', md: 'Rua Grand Hotel', harga: 32500000, status: DepartureStatus.BERANGKAT, unggulan: false },
    { slug: 'umroh-akhir-tahun-des-2026', program: 'Umroh Akhir Tahun', hari: 14, label: 'DES AWAL', date: '2026-12-10', maskapai: 'Saudia', mk: 'Wahat Ajyad', md: 'Mirage Salam', harga: 35000000, status: DepartureStatus.AKTIF, unggulan: false },
    { slug: 'umroh-liburan-keluarga-des-2026', program: 'Umroh Liburan Keluarga', hari: 9, label: 'DES AKHIR', date: '2026-12-24', maskapai: 'Saudia', mk: 'Maysan Maqom', md: 'Rua Grand Hotel', harga: 32500000, status: DepartureStatus.AKTIF, unggulan: false },
    { slug: 'umroh-awal-tahun-jan-2027', program: 'Umroh Awal Tahun', hari: 9, label: 'JAN', date: '2027-01-14', maskapai: 'Saudia', mk: 'Maysan Maqom', md: 'Rua Grand Hotel', harga: 32500000, status: DepartureStatus.AKTIF, unggulan: false },
    { slug: 'umroh-ramadhan-feb-2027', program: 'Umroh Ramadhan', hari: 12, label: 'FEB', date: '2027-02-14', maskapai: 'Saudia', mk: 'Grand Almassa', md: 'Rua Grand Hotel', harga: 33900000, status: DepartureStatus.AKTIF, unggulan: true },
    { slug: 'umroh-akhir-ramadhan-feb-2027', program: 'Umroh Akhir Ramadhan', hari: 17, label: 'FEB', date: '2027-02-26', maskapai: 'Saudia', mk: 'Grand Almassa', md: 'Rua Grand Hotel', harga: 38500000, status: DepartureStatus.AKTIF, unggulan: true },
    { slug: 'umroh-keluarga-mar-2027', program: 'Umroh Keluarga', hari: 9, label: 'MAR', date: '2027-03-20', maskapai: 'Saudia', mk: 'Maysan Maqom', md: 'Rua Grand Hotel', harga: 32500000, status: DepartureStatus.AKTIF, unggulan: true },
  ];

  for (const r of flyerRows) {
    const pkg = await prisma.package.upsert({
      where: { slug: r.slug },
      update: {},
      create: {
        slug: r.slug,
        judul: `${r.program} — Paket ${r.hari} Hari`,
        program: r.program,
        durasiHari: r.hari,
        deskripsi: `Grup ${r.program} ${r.hari} hari bersama Yalla Tour & Travel Cilegon. Terbang dengan ${r.maskapai}, menginap di ${r.mk} (Makkah) dan ${r.md} (Madinah).`,
        itinerary: [
          { hari: 'Hari 1', judul: 'Cilegon / Jakarta – Arab Saudi', detail: 'Keberangkatan rombongan bersama tour leader.' },
          { hari: `Hari 2–${r.hari - 1}`, judul: 'Ibadah Madinah & Makkah', detail: 'Ziarah Masjid Nabawi, Raudhah, umroh, dan ziarah Makkah.' },
          { hari: `Hari ${r.hari}`, judul: 'Thawaf Wada – Kepulangan', detail: 'Kepulangan menuju tanah air.' },
        ],
        hotelMakkah: r.mk,
        hotelMadinah: r.md,
        maskapai: r.maskapai,
        hargaQuad: r.harga,
        komisiAgen: 1000000,
        unggulan: r.unggulan,
      },
    });

    await prisma.departure.create({
      data: {
        packageId: pkg.id,
        labelBulan: r.label,
        tanggalBerangkat: new Date(r.date),
        kuotaTotal: 45,
        kuotaTerisi: 0,
        jadwalManasik: 'Dijadwalkan 2 minggu sebelum keberangkatan (Kantor Bagendung, Cilegon & Zoom)',
        status: r.status,
      },
    });
  }

  console.log('Seed selesai: 3 user demo + 9 kloter resmi 2026-2027.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
