import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@yalla/db';
import { hashPassword, setSessionCookie } from '@/lib/auth';

const registerSchema = z.object({
  nama: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  noWa: z.string().min(9, 'Nomor WhatsApp tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
  daftarSebagai: z.enum(['JEMAAH', 'AGEN']).default('JEMAAH'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Data tidak valid' }, { status: 400 });
    }

    const { nama, email, noWa, password, daftarSebagai } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists) {
      return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 });
    }

    const refCode =
      daftarSebagai === 'AGEN'
        ? `${nama.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 5) || 'AGEN'}${Math.floor(10 + Math.random() * 89)}`
        : null;

    // PRD 5.6: Calon Agen menunggu approval Admin (statusAktif: false)
    const user = await prisma.user.create({
      data: {
        nama: nama.trim(),
        email: normalizedEmail,
        noWa: noWa.trim(),
        passwordHash: hashPassword(password),
        role: daftarSebagai,
        refCode,
        statusAktif: daftarSebagai === 'JEMAAH',
      },
      select: { id: true, nama: true, email: true, role: true, refCode: true, statusAktif: true },
    });

    if (user.statusAktif) {
      await setSessionCookie({
        userId: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        refCode: user.refCode,
      });
    }

    return NextResponse.json({
      user,
      message:
        daftarSebagai === 'AGEN'
          ? 'Pendaftaran agen berhasil, menunggu persetujuan Admin.'
          : 'Akun jemaah berhasil dibuat.',
    }, { status: 201 });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Gagal memproses pendaftaran' }, { status: 500 });
  }
}
