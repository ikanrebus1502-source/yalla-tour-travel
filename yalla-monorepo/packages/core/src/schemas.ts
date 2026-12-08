import { z } from 'zod';

export const pilgrimInputSchema = z.object({
  namaLengkap: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  nik: z.string().regex(/^\d{16}$/, 'NIK harus 16 digit angka'),
  noPaspor: z.string().optional(),
});

export const createBookingSchema = z.object({
  departureId: z.string().min(1),
  tipeKamar: z.enum(['QUAD', 'TRIPLE', 'DOUBLE']),
  noWa: z.string().min(9, 'Nomor WhatsApp tidak valid'),
  agentRefCode: z.string().optional(),
  pilgrims: z.array(pilgrimInputSchema).min(1).max(10),
});

export const submitPaymentSchema = z.object({
  bookingId: z.string().min(1),
  jenisBayar: z.enum(['DP', 'CICILAN', 'PELUNASAN']),
  nominal: z.number().int().min(500000, 'Nominal minimal Rp 500.000'),
  rekeningTujuan: z.string().min(5),
  buktiUrl: z.string().min(1),
});

export const verifyPaymentSchema = z
  .object({
    paymentId: z.string().min(1),
    decision: z.enum(['DITERIMA', 'DITOLAK']),
    catatan: z.string().optional(),
  })
  .refine((d) => d.decision !== 'DITOLAK' || (d.catatan && d.catatan.trim().length >= 5), {
    message: 'Wajib mengisi alasan penolakan minimal 5 karakter (PRD 5.3)',
    path: ['catatan'],
  });

export const auditCorrectPaymentSchema = z.object({
  paymentId: z.string().min(1),
  nominalBaru: z.number().int().positive(),
  alasanAudit: z.string().min(5, 'Catatan audit Admin wajib diisi (PRD 5.3)'),
});

export const requestPayoutSchema = z.object({
  nominal: z.number().int().min(100000),
  infoRekening: z.string().min(8),
});
