import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const { role } = await request.json(); // 'ADMIN', 'USER', or 'GUEST'

    if (role === 'GUEST') {
      cookies().delete('pricedrop_session');
      return NextResponse.json({ success: true, user: null });
    }

    let user = null;
    if (role === 'ADMIN') {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ email: 'admin@pricedrop.app' }, { username: 'admin' }],
        },
      });
    } else {
      user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: 'alex@gmail.com' },
            { email: 'alex@example.com' },
            { username: 'alex' },
          ],
        },
      });
    }

    if (!user) {
      return NextResponse.json({ success: false, error: 'Demo user not found' }, { status: 404 });
    }

    cookies().set({
      name: 'pricedrop_session',
      value: user.id,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        image: user.image,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
