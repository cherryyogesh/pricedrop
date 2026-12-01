import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/features/auth/auth-service';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const emailParam = searchParams.get('email');

    let user: any = null;
    if (emailParam) {
      user = await prisma.user.findUnique({
        where: { email: emailParam.trim().toLowerCase() },
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
          emailVerified: true,
          verificationCode: true,
          verificationExpires: true,
        },
      });
    } else {
      const currentUser = await getCurrentUser();
      if (currentUser) {
        user = await prisma.user.findUnique({
          where: { id: currentUser.id },
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            emailVerified: true,
            verificationCode: true,
            verificationExpires: true,
          },
        });
      }
    }

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const isDev = process.env.NODE_ENV !== 'production' || process.env.APP_ENV === 'development';

    return NextResponse.json({
      success: true,
      email: user.email,
      isVerified: Boolean(user.emailVerified),
      emailVerified: user.emailVerified,
      // For development ease, preview code if unverified and active
      devPreviewCode: isDev && !user.emailVerified ? user.verificationCode : undefined,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
