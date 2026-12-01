import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { sendEmail, generatePasswordResetEmailHtml } from '@/lib/email';
import { ForgotPasswordSchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { isBotSubmission } from '@/lib/security/abuse-prevention';
import { handleApiError } from '@/lib/security/api-protection';
import { logSecurityEvent } from '@/lib/logger';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);

  // Rate Limiting on Password Reset
  const rate = checkRateLimit(`pwd_reset_${clientIp}`, RateLimits.LOGIN);
  if (!rate.allowed) {
    await logSecurityEvent('auth-service', 'Password reset rate limit exceeded', { ip: clientIp });
    return createRateLimitResponse(rate.resetInSeconds, 'Too many password reset requests. Please wait a few minutes.');
  }

  try {
    const rawBody = await req.json();

    // Honeypot check
    if (isBotSubmission(rawBody)) {
      await logSecurityEvent('abuse-prevention', 'Honeypot bot password reset rejected', { ip: clientIp });
      return NextResponse.json({ success: false, error: 'Request rejected' }, { status: 400 });
    }

    const validated = ForgotPasswordSchema.parse(rawBody);
    const { email, code, newPassword } = validated;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'No account found with this email address.' },
        { status: 404 }
      );
    }

    // Step 3: Code and NewPassword provided -> update password
    if (newPassword) {
      if (!code) {
        return NextResponse.json(
          { success: false, error: 'Verification code is required to reset password.' },
          { status: 400 }
        );
      }

      // Verify OTP token
      const validToken = await prisma.verificationToken.findFirst({
        where: {
          userId: user.id,
          code,
          type: 'PASSWORD_RESET',
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
      });

      const isDirectMatch =
        user.verificationCode === code &&
        user.verificationExpires &&
        user.verificationExpires > new Date();

      if (!validToken && !isDirectMatch) {
        return NextResponse.json(
          { success: false, error: 'Invalid or expired verification code.' },
          { status: 400 }
        );
      }

      // Mark token as used
      if (validToken) {
        await prisma.verificationToken.update({
          where: { id: validToken.id },
          data: { usedAt: new Date() },
        });
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          password: passwordHash,
          verificationCode: null,
          verificationExpires: null,
        },
      });

      await logSecurityEvent('auth-service', `Password reset completed for user ${user.id}`, { ip: clientIp });

      return NextResponse.json({
        success: true,
        message: 'Password has been reset successfully. You can now sign in with your new password.',
      });
    }

    // Step 2: Code provided -> verify OTP without updating password yet
    if (code) {
      const validToken = await prisma.verificationToken.findFirst({
        where: {
          userId: user.id,
          code,
          type: 'PASSWORD_RESET',
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
      });

      const isDirectMatch =
        user.verificationCode === code &&
        user.verificationExpires &&
        user.verificationExpires > new Date();

      if (!validToken && !isDirectMatch) {
        return NextResponse.json(
          { success: false, error: 'Invalid or expired verification code.' },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        verified: true,
        message: 'Verification code confirmed. You may now enter your new password.',
      });
    }

    // Step 1: Only email provided -> generate 6-digit reset code & send email
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.verificationToken.updateMany({
      where: { userId: user.id, type: 'PASSWORD_RESET', usedAt: null },
      data: { usedAt: new Date() },
    });

    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        code: resetCode,
        token,
        type: 'PASSWORD_RESET',
        expiresAt,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationCode: resetCode,
        verificationExpires: expiresAt,
      },
    });

    const emailTemplate = generatePasswordResetEmailHtml({
      to: user.email,
      userName: user.name || user.username || 'Shopper',
      code: resetCode,
      resetUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/forgot-password?email=${encodeURIComponent(user.email)}&code=${resetCode}`,
      expiresMinutes: 15,
    });

    await sendEmail({
      to: user.email,
      subject: emailTemplate.subject,
      title: 'PriceDrop Password Reset Code',
      body: `Your PriceDrop password reset verification code is: ${resetCode}. It expires in 15 minutes.`,
      html: emailTemplate.html,
      metadata: { userId: user.id, type: 'PASSWORD_RESET', code: resetCode },
    });

    return NextResponse.json({
      success: true,
      message: `A 6-digit password reset code has been sent to ${email}.`,
      step: 'enterCode',
      devPreviewCode: process.env.NODE_ENV !== 'production' ? resetCode : undefined,
    });
  } catch (err: any) {
    return handleApiError(err, 'Password reset request failed.');
  }
}
