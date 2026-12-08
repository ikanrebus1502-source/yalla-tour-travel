import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@yalla/db';
import { verifyPassword, setSessionCookie } from '@/lib/auth';

const loginSchema = z.object({
  identifier: z.string().min(3, 'Masukkan email atau nomor WhatsApp'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Input tidak valid' }, { status: 400 });
    }

    const id = parsed.data.identifier.trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: id }, { noWa: parsed.data.identifier.trim() }],
      },
    });

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json({ error: 'Email/WhatsApp atau kata sandi salah' }, { status: 401 });
    }

    if (!user.statusAktif) {
      return NextResponse.json({ error: 'Akun belum aktif atau menunggu persetujuan Admin' }, { status: 403 });
    }

    await setSessionCookie({
      userId: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
      refCode: user.refCode,
    });

    const redirectMap: Record<string, string> = {
      JEMAAH: '/portal',
      AGEN: '/agen',
      CS: '/ops',
      ADMIN: '/ops',
    };

    return NextResponse.json({
      user: { id: user.id, nama: user.nama, email: user.email, role: user.role, refCode: user.refCode },
      redirectTo: redirectMap[user.role] || '/',
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Gagal masuk ke sistem' }, { status: 500 });
  }
}
