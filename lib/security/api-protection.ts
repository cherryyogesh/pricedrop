import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export function jsonSuccess<T = any>(data: T, status: number = 200) {
  return NextResponse.json({ success: true, ...data }, { status });
}

export function jsonError(message: string, code: string = 'BAD_REQUEST', status: number = 400) {
  return NextResponse.json(
    {
      success: false,
      code,
      error: message,
    },
    { status }
  );
}

export function handleApiError(err: any, fallbackMessage: string = 'An unexpected error occurred.') {
  // If validation error from Zod
  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    const fieldPath = firstIssue?.path?.join('.') || '';
    const message = firstIssue?.message || 'Invalid input data';
    return NextResponse.json(
      {
        success: false,
        code: 'VALIDATION_ERROR',
        error: fieldPath ? `${fieldPath}: ${message}` : message,
        details: err.flatten(),
      },
      { status: 400 }
    );
  }

  // Known authorization errors
  if (err.message === 'UNAUTHORIZED_ADMIN_REQUIRED') {
    return NextResponse.json(
      {
        success: false,
        code: 'FORBIDDEN_ADMIN_REQUIRED',
        error: 'Administrator access is required for this action.',
      },
      { status: 403 }
    );
  }

  if (err.message === 'UNAUTHORIZED') {
    return NextResponse.json(
      {
        success: false,
        code: 'UNAUTHORIZED',
        error: 'Please sign in to complete this action.',
      },
      { status: 401 }
    );
  }

  // Security: Do NOT leak database connection strings or stack traces in production
  const isDev = process.env.NODE_ENV === 'development';
  const publicMessage = isDev ? err.message || fallbackMessage : fallbackMessage;

  console.error('💥 [API Error]:', err);

  return NextResponse.json(
    {
      success: false,
      code: 'INTERNAL_ERROR',
      error: publicMessage,
    },
    { status: 500 }
  );
}
