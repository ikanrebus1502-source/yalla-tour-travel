import { NextResponse } from 'next/server';
import { getCurrentSession, getReferralCookie } from '@/lib/auth';

export async function GET() {
  const [session, activeReferral] = await Promise.all([
    getCurrentSession(),
    getReferralCookie(),
  ]);
  return NextResponse.json({ session, activeReferral });
}
