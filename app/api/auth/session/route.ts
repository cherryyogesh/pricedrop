import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/features/auth/auth-service';

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    authenticated: Boolean(user),
    user,
  });
}
