/**
 * Pure Domain Rules — Yalla Tour & Travel PRD v1.0
 * Dipakai bersama oleh API Route Handlers, Cron Jobs, dan Frontend.
 */

export const REQUIRED_VISA_DOCS = ['KTP', 'KK', 'PASPOR', 'PAS_FOTO'] as const;
export const SEAT_LOCK_HOURS = 48;
export const REFERRAL_COOKIE_DAYS = 30;

export function calculateSeatLockDeadline(from: Date = new Date()): Date {
  return new Date(from.getTime() + SEAT_LOCK_HOURS * 60 * 60 * 1000);
}

export function isBookingExpired(statusBooking: string, batasDp: Date, now: Date = new Date()): boolean {
  return statusBooking === 'MENUNGGU_DP' && now.getTime() > batasDp.getTime();
}

export function computeBookingStatus(totalHarga: number, totalVerifiedPaid: number, currentStatus: string): string {
  if (currentStatus === 'BATAL' || currentStatus === 'KEDALUWARSA') return currentStatus;
  if (totalVerifiedPaid >= totalHarga) return 'LUNAS';
  if (totalVerifiedPaid > 0) return 'SEAT_TERKUNCI';
  return 'MENUNGGU_DP';
}

/**
 * PRD 5.4: Status Visa hanya bisa diubah menjadi DIAJUKAN jika seluruh dokumen wajib sudah VALID.
 */
export function canSubmitVisa(documents: Array<{ jenisDokumen: string; statusValidasi: string }>): boolean {
  return REQUIRED_VISA_DOCS.every((req) =>
    documents.some((doc) => doc.jenisDokumen === req && doc.statusValidasi === 'VALID')
  );
}

/**
 * PRD 5.5: Komisi agen baru berstatus TERSEDIA setelah jemaah terkait berstatus LUNAS.
 * Jika booking BATAL/refund, komisi otomatis DIBATALKAN.
 */
export function computeCommissionStatus(bookingStatus: string): 'TERTUNDA' | 'TERSEDIA' | 'DIBATALKAN' {
  if (bookingStatus === 'LUNAS' || bookingStatus === 'SELESAI') return 'TERSEDIA';
  if (bookingStatus === 'BATAL' || bookingStatus === 'KEDALUWARSA') return 'DIBATALKAN';
  return 'TERTUNDA';
}

export function generateBookingCode(sequence: number, date: Date = new Date()): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const seq = String(sequence).padStart(3, '0');
  return `YLL-${yy}${mm}-${seq}`;
}

export function formatRupiah(nominal: number): string {
  return 'Rp ' + Number(nominal || 0).toLocaleString('id-ID');
}
