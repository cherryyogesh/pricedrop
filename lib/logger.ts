import { prisma } from './prisma';

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'SECURITY';

export interface LogContext {
  userId?: string;
  ip?: string;
  userAgent?: string;
  path?: string;
  details?: Record<string, any>;
  [key: string]: any;
}

export async function logEvent(
  level: LogLevel,
  source: string,
  message: string,
  context?: LogContext
): Promise<void> {
  try {
    const formattedContext = context ? JSON.stringify(context) : undefined;

    // Log to standard output with timestamp and level icon
    const icon = level === 'SECURITY' ? '🛡️' : level === 'ERROR' ? '❌' : level === 'WARN' ? '⚠️' : 'ℹ️';
    console.log(`${icon} [${level}] [${source}]: ${message}`);

    // Persist in database SystemLog
    await prisma.systemLog.create({
      data: {
        level,
        source,
        message,
        context: formattedContext,
      },
    });
  } catch (err) {
    console.error('Failed to persist system log:', err);
  }
}

export async function logSecurityEvent(
  source: string,
  message: string,
  context?: LogContext
): Promise<void> {
  return logEvent('SECURITY', source, message, context);
}

export async function logAdminAction(
  adminId: string,
  action: string,
  targetType: string,
  targetId?: string,
  details?: Record<string, any>
): Promise<void> {
  try {
    console.log(`👑 [AdminLog] Admin ${adminId} executed ${action} on ${targetType}:${targetId || 'N/A'}`);
    await prisma.adminLog.create({
      data: {
        adminId,
        action,
        targetType,
        targetId: targetId || null,
        details: details ? JSON.stringify(details) : null,
      },
    });
  } catch (err) {
    console.error('Failed to persist admin log:', err);
  }
}
