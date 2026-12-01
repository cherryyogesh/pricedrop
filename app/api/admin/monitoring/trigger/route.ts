import { NextResponse } from 'next/server';
import { runPriceMonitoringJob } from '@/jobs/price-monitor.job';
import { requireAdmin } from '@/features/auth/auth-service';
import { logAdminAction } from '@/lib/logger';
import { handleApiError } from '@/lib/security/api-protection';

export async function POST() {
  try {
    // Strictly enforces ADMIN role
    const admin = await requireAdmin();

    const summary = await runPriceMonitoringJob();

    // Log admin action to audit log
    await logAdminAction(admin.id, 'TRIGGER_PRICE_MONITOR', 'SystemJob', undefined, { summary });

    return NextResponse.json({
      success: true,
      message: 'Background price monitoring scan executed successfully.',
      triggeredBy: admin.email,
      data: summary,
    });
  } catch (err: any) {
    return handleApiError(err, 'Failed to execute monitoring scan.');
  }
}
