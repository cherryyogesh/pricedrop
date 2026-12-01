import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { sendEmail, generateVerificationEmailHtml } from '@/lib/email';

const SESSION_COOKIE_NAME = 'pricedrop_session';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export interface AuthUser {
  id: string;
  email: string;
  username?: string | null;
  name: string | null;
  role: 'USER' | 'ADMIN';
  image: string | null;
  emailVerified?: Date | string | null;
  isVerified: boolean;
}

export interface AuthResult {
  success: boolean;
  user?: AuthUser;
  error?: string;
  code?: 'ACCOUNT_EXISTS' | 'ACCOUNT_NOT_FOUND' | 'INVALID_PASSWORD' | 'USERNAME_TAKEN' | 'VALIDATION_ERROR' | 'UNVERIFIED';
  email?: string;
  suggestion?: string;
  verificationSent?: boolean;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionToken) {
    return null;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: sessionToken },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        image: true,
        emailVerified: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role as 'USER' | 'ADMIN',
      image: user.image,
      emailVerified: user.emailVerified,
      isVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    throw new Error('UNAUTHORIZED_ADMIN_REQUIRED');
  }
  return user;
}

export function verifyUserOwnership(resourceUserId: string, currentUserId: string): boolean {
  return resourceUserId === currentUserId;
}

/**
 * Generates and stores a 6-digit OTP code & URL token for email verification
 */
export async function generateVerificationCode(
  userId: string,
  type: string = 'EMAIL_VERIFICATION'
): Promise<{ code: string; token: string; expiresAt: Date }> {
  // Generate random 6-digit OTP (e.g. "592814")
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  // Generate random URL-safe token for 1-click links
  const token = crypto.randomBytes(32).toString('hex');
  // 15 minutes expiration
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  // Invalidate any active previous unused tokens for this user & type
  await prisma.verificationToken.updateMany({
    where: { userId, type, usedAt: null },
    data: { usedAt: new Date() },
  });

  // Create new verification token record
  await prisma.verificationToken.create({
    data: {
      userId,
      code,
      token,
      type,
      expiresAt,
    },
  });

  // Update user model with latest active code and expiry
  await prisma.user.update({
    where: { id: userId },
    data: {
      verificationCode: code,
      verificationExpires: expiresAt,
    },
  });

  // Dispatch email notification
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user) {
    const verifyUrl = `${APP_URL}/verify-email?token=${token}&email=${encodeURIComponent(user.email)}`;
    const emailTemplate = generateVerificationEmailHtml({
      to: user.email,
      userName: user.name || user.username || 'Shopper',
      code,
      verifyUrl,
      expiresMinutes: 15,
    });

    await sendEmail({
      to: user.email,
      subject: emailTemplate.subject,
      title: 'Verify Your PriceDrop Account',
      body: `Your PriceDrop 6-digit verification code is: ${code}. Verify here: ${verifyUrl}`,
      html: emailTemplate.html,
      ctaText: 'Verify Email Address',
      ctaLink: verifyUrl,
      metadata: { userId, type, code },
    });
  }

  return { code, token, expiresAt };
}

/**
 * Verifies a 6-digit OTP code submitted by a user
 */
export async function verifyUserCode(
  identifier: string,
  code: string,
  type: string = 'EMAIL_VERIFICATION'
): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
  try {
    const cleanId = identifier.trim().toLowerCase();
    const cleanCode = code.trim().replace(/[^0-9]/g, '');

    if (!cleanId || !cleanCode || cleanCode.length !== 6) {
      return { success: false, error: 'Please enter the complete 6-digit verification code.' };
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: cleanId }, { username: cleanId }, { id: cleanId }],
      },
    });

    if (!user) {
      return { success: false, error: 'Account not found. Please check your email address.' };
    }

    // Check verification token record
    const validToken = await prisma.verificationToken.findFirst({
      where: {
        userId: user.id,
        code: cleanCode,
        type,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    // Fallback: check user model verification fields
    const isDirectMatch =
      user.verificationCode === cleanCode &&
      user.verificationExpires &&
      user.verificationExpires > new Date();

    if (!validToken && !isDirectMatch) {
      return {
        success: false,
        error: 'Invalid or expired verification code. Please request a new code.',
      };
    }

    // Mark token as used
    if (validToken) {
      await prisma.verificationToken.update({
        where: { id: validToken.id },
        data: { usedAt: new Date() },
      });
    }

    // Update user: emailVerified timestamp and clear active code
    const now = new Date();
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: now,
        verificationCode: null,
        verificationExpires: null,
      },
    });

    // Set active session cookie so user is logged in immediately
    cookies().set({
      name: SESSION_COOKIE_NAME,
      value: updatedUser.id,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return {
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        name: updatedUser.name,
        role: updatedUser.role as 'USER' | 'ADMIN',
        image: updatedUser.image,
        emailVerified: updatedUser.emailVerified,
        isVerified: true,
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Verification failed.' };
  }
}

/**
 * Verifies 1-click link token (from email URL)
 */
export async function verifyUserToken(
  token: string
): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
  try {
    const cleanToken = token.trim();
    if (!cleanToken) {
      return { success: false, error: 'Missing verification token.' };
    }

    const verification = await prisma.verificationToken.findUnique({
      where: { token: cleanToken },
      include: { user: true },
    });

    if (!verification) {
      return { success: false, error: 'Invalid or expired verification link.' };
    }

    if (verification.usedAt) {
      // Already used, still return user if verified
      return {
        success: true,
        user: {
          id: verification.user.id,
          email: verification.user.email,
          username: verification.user.username,
          name: verification.user.name,
          role: verification.user.role as 'USER' | 'ADMIN',
          image: verification.user.image,
          emailVerified: verification.user.emailVerified,
          isVerified: true,
        },
      };
    }

    if (verification.expiresAt < new Date()) {
      return { success: false, error: 'This verification link has expired. Please request a new code.' };
    }

    // Mark as used
    const now = new Date();
    await prisma.verificationToken.update({
      where: { id: verification.id },
      data: { usedAt: now },
    });

    const updatedUser = await prisma.user.update({
      where: { id: verification.userId },
      data: {
        emailVerified: now,
        verificationCode: null,
        verificationExpires: null,
      },
    });

    cookies().set({
      name: SESSION_COOKIE_NAME,
      value: updatedUser.id,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return {
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        name: updatedUser.name,
        role: updatedUser.role as 'USER' | 'ADMIN',
        image: updatedUser.image,
        emailVerified: updatedUser.emailVerified,
        isVerified: true,
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Token verification failed.' };
  }
}

/**
 * Login by Email OR Username with password
 */
export async function loginUser(
  identifier: string,
  password: string,
  rememberMe: boolean = true
): Promise<AuthResult> {
  try {
    const cleaned = identifier.trim().toLowerCase();

    if (!cleaned || !password) {
      return {
        success: false,
        code: 'VALIDATION_ERROR',
        error: 'Please provide your email/username and password.',
      };
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: cleaned }, { username: cleaned }],
      },
    });

    if (!user) {
      return {
        success: false,
        code: 'ACCOUNT_NOT_FOUND',
        error: `No PriceDrop account found for "${cleaned}". Please check your email or create a new account.`,
        email: cleaned.includes('@') ? cleaned : undefined,
      };
    }

    if (!user.password) {
      return {
        success: false,
        code: 'VALIDATION_ERROR',
        error: 'This account was created with Google. Please use the "Continue with Google" button to sign in.',
      };
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return {
        success: false,
        code: 'INVALID_PASSWORD',
        error: 'Incorrect password. Please verify your password and try again.',
      };
    }

    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
    cookies().set({
      name: SESSION_COOKIE_NAME,
      value: user.id,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role as 'USER' | 'ADMIN',
        image: user.image,
        emailVerified: user.emailVerified,
        isVerified: Boolean(user.emailVerified),
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Direct Google / Gmail Authentication & Account Link
 */
export async function loginWithGmail(
  email: string,
  name?: string,
  image?: string
): Promise<AuthResult> {
  try {
    const cleanedEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!cleanedEmail || !emailRegex.test(cleanedEmail)) {
      return { success: false, code: 'VALIDATION_ERROR', error: 'Please enter a valid working Google / Gmail address (e.g. name@gmail.com)' };
    }

    const derivedUsername = cleanedEmail.split('@')[0].replace(/[^a-z0-9_]/g, '_');
    const displayName = name?.trim() || derivedUsername.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    let user = await prisma.user.findUnique({
      where: { email: cleanedEmail },
    });

    if (!user) {
      let finalUsername = derivedUsername;
      const usernameExists = await prisma.user.findUnique({ where: { username: derivedUsername } });
      if (usernameExists) {
        finalUsername = `${derivedUsername}_${Math.floor(100 + Math.random() * 899)}`;
      }

      user = await prisma.user.create({
        data: {
          email: cleanedEmail,
          username: finalUsername,
          name: displayName,
          role: 'USER',
          emailVerified: new Date(), // Google emails are pre-verified
          image: image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        },
      });
    } else if (!user.emailVerified) {
      // Mark as verified since logged in via Google
      user = await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      });
    }

    cookies().set({
      name: SESSION_COOKIE_NAME,
      value: user.id,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role as 'USER' | 'ADMIN',
        image: user.image,
        emailVerified: user.emailVerified,
        isVerified: true,
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Register a new user with Email, Username, Name, Password & generates Verification Code
 */
export async function registerUser(
  email: string,
  username: string,
  name: string,
  password: string
): Promise<AuthResult> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, code: 'VALIDATION_ERROR', error: 'Please enter a valid email address.' };
    }

    if (!cleanUsername || cleanUsername.length < 3) {
      return { success: false, code: 'VALIDATION_ERROR', error: 'Username must be at least 3 characters long.' };
    }

    if (!password || password.length < 6) {
      return { success: false, code: 'VALIDATION_ERROR', error: 'Password must be at least 6 characters long.' };
    }

    const existingEmail = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existingEmail) {
      return {
        success: false,
        code: 'ACCOUNT_EXISTS',
        error: `An account already exists for ${cleanEmail}. Please sign in with your password.`,
        email: cleanEmail,
      };
    }

    const existingUser = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });
    if (existingUser) {
      const suggestion = `${cleanUsername}_${Math.floor(10 + Math.random() * 89)}`;
      return {
        success: false,
        code: 'USERNAME_TAKEN',
        error: `The username "${cleanUsername}" is already in use. Try "${suggestion}" or another name.`,
        suggestion,
      };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email: cleanEmail,
        username: cleanUsername,
        name: name.trim() || cleanUsername,
        password: passwordHash,
        role: 'USER',
        image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      },
    });

    // Generate initial email verification code & send email
    try {
      await generateVerificationCode(user.id, 'EMAIL_VERIFICATION');
    } catch (codeErr) {
      console.error('Failed to generate initial verification code:', codeErr);
    }

    cookies().set({
      name: SESSION_COOKIE_NAME,
      value: user.id,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return {
      success: true,
      verificationSent: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role as 'USER' | 'ADMIN',
        image: user.image,
        emailVerified: null,
        isVerified: false,
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function logoutUser() {
  cookies().delete(SESSION_COOKIE_NAME);
  return { success: true };
}
