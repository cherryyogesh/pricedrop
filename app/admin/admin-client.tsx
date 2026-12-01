'use client';

import React, { useState } from 'react';
import {
  Shield,
  Users,
  Layers,
  Store,
  MousePointerClick,
  Activity,
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RefreshCw,
  Zap,
  Server,
  FileText,
} from 'lucide-react';
import { formatTimeAgo } from '@/lib/price-utils';

interface AdminClientProps {
  currentUser: any;
  stats: {
    userCount: number;
    productCount: number;
    offerCount: number;
    clickCount: number;
  };
  stores: any[];
  providerHealths: any[];
  recentClicks: any[];
  systemLogs: any[];
  adminLogs: any[];
}

export function AdminClient({
  currentUser,
  stats,
  stores,
  providerHealths,
  recentClicks,
  systemLogs,
  adminLogs,
}: AdminClientProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'providers' | 'stores' | 'clicks' | 'monitoring' | 'logs'>('overview');
  const [runningJob, setRunningJob] = useState(false);
  const [jobResult, setJobResult] = useState<any>(null);

  const handleTriggerMonitor = async () => {
    setRunningJob(true);
    setJobResult(null);
    try {
      const res = await fetch('/api/admin/monitoring/trigger', { method: 'POST' });
      const data = await res.json();
      setJobResult(data);
    } catch (e: any) {
      setJobResult({ success: false, error: e.message });
    } finally {
      setRunningJob(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 border-bottom border-slate-800 pb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="fs-2 fs-md-1 fw-black text-white mb-0">
              Admin Control Center
            </h1>
            <span className="badge bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs px-2.5 py-1 rounded-pill d-flex align-items-center gap-1">
              <Shield className="w-3 h-3" />
              Production RBAC
            </span>
          </div>
          <p className="text-xs fs-sm-6 text-slate-400 mt-1 mb-0">
            System health, store management, affiliate telemetry, and background worker controls
          </p>
        </div>

        <div>
          <button
            onClick={handleTriggerMonitor}
            disabled={runningJob}
            className="btn btn-brand btn-sm text-xs d-flex align-items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${runningJob ? 'animate-spin' : ''}`} />
            <span>{runningJob ? 'Scanning Prices...' : 'Run Price Scanner'}</span>
          </button>
        </div>
      </div>

      {currentUser?.role !== 'ADMIN' && (
        <div className="p-3.5 rounded-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div className="d-flex align-items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>
              <strong>Read-Only Preview Mode:</strong> You are currently viewing as {currentUser ? `${currentUser.role} (${currentUser.email})` : 'Guest'}. Click <strong>Admin</strong> in the top header role bar to execute triggers and admin workflows.
            </span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="d-flex align-items-center gap-2 overflow-x-auto pb-1 border-bottom border-slate-800 text-xs fw-semibold">
        {[
          { id: 'overview', label: 'Overview', icon: Activity },
          { id: 'providers', label: 'Provider Health', icon: Server },
          { id: 'stores', label: 'Store Management', icon: Store },
          { id: 'clicks', label: 'Click Telemetry', icon: MousePointerClick },
          { id: 'monitoring', label: 'Price Scanner Job', icon: Zap },
          { id: 'logs', label: 'Audit Logs', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`btn btn-sm text-xs rounded-3 d-flex align-items-center gap-2 flex-shrink-0 text-nowrap ${
                activeTab === tab.id
                  ? 'btn-outline-secondary text-brand-400 bg-slate-800 border-slate-700 fw-bold'
                  : 'btn-dark text-slate-400 border-0 bg-transparent hover:bg-slate-850'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="d-flex flex-column gap-4">
          <div className="row row-cols-2 row-cols-lg-4 g-3">
            <div className="col">
              <div className="card bs-glass-card p-4 h-100">
                <span className="text-xs text-slate-400 fw-medium d-block">Total Registered Users</span>
                <p className="fs-2 fw-black text-white mt-1 mb-0">{stats.userCount}</p>
              </div>
            </div>
            <div className="col">
              <div className="card bs-glass-card p-4 h-100">
                <span className="text-xs text-slate-400 fw-medium d-block">Monitored Products</span>
                <p className="fs-2 fw-black text-brand-400 mt-1 mb-0">{stats.productCount}</p>
              </div>
            </div>
            <div className="col">
              <div className="card bs-glass-card p-4 h-100">
                <span className="text-xs text-slate-400 fw-medium d-block">Active Store Offers</span>
                <p className="fs-2 fw-black text-indigo-400 mt-1 mb-0">{stats.offerCount}</p>
              </div>
            </div>
            <div className="col">
              <div className="card bs-glass-card p-4 h-100">
                <span className="text-xs text-slate-400 fw-medium d-block">Affiliate Clicks Logged</span>
                <p className="fs-2 fw-black text-amber-400 mt-1 mb-0">{stats.clickCount}</p>
              </div>
            </div>
          </div>

          {/* Quick Providers Summary */}
          <div className="card bs-glass-card p-4 d-flex flex-column gap-3">
            <h2 className="fs-6 fw-bold text-white mb-0">Marketplace Provider Status</h2>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
              {providerHealths.map((p) => (
                <div key={p.slug} className="col">
                  <div className="p-3 rounded-3 bg-slate-900/60 border border-slate-800 d-flex flex-column gap-2 h-100">
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="fw-bold text-sm text-slate-200">{p.name}</span>
                      <span
                        className={`badge text-[10px] px-2 py-0.5 rounded-pill ${
                          p.status === 'HEALTHY'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mb-0">Latency: <span className="font-monospace text-slate-300">{p.latencyMs}ms</span></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROVIDERS */}
      {activeTab === 'providers' && (
        <div className="card bs-glass-card p-4 d-flex flex-column gap-3">
          <h2 className="fs-6 fw-bold text-white mb-0">Configured Marketplace Adapters</h2>
          <div className="d-flex flex-column divide-y divide-slate-800">
            {providerHealths.map((p) => (
              <div key={p.slug} className="py-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3">
                <div>
                  <h3 className="fw-bold text-sm text-white mb-0">{p.name}</h3>
                  <p className="text-xs text-slate-400 font-monospace mt-1 mb-0">Adapter Key: {p.slug}</p>
                  {p.error && <p className="text-xs text-amber-400 mt-1 mb-0">{p.error}</p>}
                </div>

                <div className="d-flex align-items-center gap-3">
                  <span className="text-xs text-slate-400 font-monospace">{p.latencyMs}ms</span>
                  <span
                    className={`badge text-xs px-3 py-1 rounded-pill ${
                      p.status === 'HEALTHY'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STORES */}
      {activeTab === 'stores' && (
        <div className="card bs-glass-card p-4 d-flex flex-column gap-3">
          <h2 className="fs-6 fw-bold text-white mb-0">Connected Retail Stores</h2>
          <div className="d-flex flex-column divide-y divide-slate-800 text-xs">
            {stores.map((s) => (
              <div key={s.id} className="py-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3">
                  <img src={s.logo} alt={s.name} className="w-10 h-10 rounded-xl object-contain p-1 bg-slate-900 border border-slate-700/60" />
                  <div>
                    <span className="fw-bold text-sm text-white">{s.name}</span>
                    <span className="text-slate-400 d-block font-monospace mt-0.5">{s.domain}</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <span className="text-slate-400">{s.offers.length} Offers</span>
                  <span className="badge bg-brand-500/10 text-brand-400 border border-brand-500/20 text-xs px-2.5 py-1 rounded-pill">
                    Affiliate Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CLICKS */}
      {activeTab === 'clicks' && (
        <div className="card bs-glass-card p-4 d-flex flex-column gap-3">
          <h2 className="fs-6 fw-bold text-white mb-0">Live Affiliate Click Telemetry</h2>
          <div className="table-responsive">
            <table className="table table-dark table-borderless align-middle text-xs mb-0">
              <thead className="border-bottom border-slate-800 text-slate-400 text-uppercase font-monospace text-[10px]">
                <tr>
                  <th className="py-2.5">Click ID</th>
                  <th className="py-2.5">Store</th>
                  <th className="py-2.5">Product</th>
                  <th className="py-2.5">Device</th>
                  <th className="py-2.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {recentClicks.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 font-monospace text-brand-400">{c.clickId.substring(0, 16)}...</td>
                    <td className="py-2.5 fw-semibold text-white">{c.store?.name}</td>
                    <td className="py-2.5 max-w-[200px] text-truncate">{c.product?.title}</td>
                    <td className="py-2.5 text-uppercase font-monospace text-[11px]">{c.device}</td>
                    <td className="py-2.5 text-slate-400">{formatTimeAgo(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: MONITORING */}
      {activeTab === 'monitoring' && (
        <div className="card bs-glass-card p-4 d-flex flex-column gap-3">
          <div>
            <h2 className="fs-6 fw-bold text-white mb-1">Background Price Monitoring Engine</h2>
            <p className="text-xs text-slate-400 mb-0">
              Trigger an on-demand cycle of the multi-store price scanner and alert evaluation pipeline.
            </p>
          </div>

          <div>
            <button
              onClick={handleTriggerMonitor}
              disabled={runningJob}
              className="btn btn-brand btn-sm text-xs d-flex align-items-center gap-2"
            >
              <Play className={`w-4 h-4 ${runningJob ? 'animate-spin' : ''}`} />
              <span>{runningJob ? 'Executing Monitoring Job...' : 'Trigger Immediate Price Scan'}</span>
            </button>
          </div>

          {jobResult && (
            <div className="p-3 rounded-3 bg-slate-900 border border-slate-800 text-xs font-monospace">
              <p className="text-brand-400 fw-bold mb-2">Execution Output:</p>
              <pre className="text-slate-300 mb-0 overflow-x-auto">{JSON.stringify(jobResult, null, 2)}</pre>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: LOGS */}
      {activeTab === 'logs' && (
        <div className="card bs-glass-card p-4 d-flex flex-column gap-3">
          <h2 className="fs-6 fw-bold text-white mb-0">System & Audit Logs</h2>
          <div className="d-flex flex-column gap-2 text-xs font-monospace">
            {systemLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-3 bg-slate-900/80 border border-slate-800 d-flex align-items-start gap-3">
                <span className="badge bg-slate-800 text-brand-400 text-[10px] px-2 py-0.5">{log.level}</span>
                <div className="min-w-0 flex-grow-1">
                  <span className="text-slate-400 fw-semibold">[{log.source}]</span>{' '}
                  <span className="text-slate-200">{log.message}</span>
                </div>
                <span className="text-slate-400 text-[10px] flex-shrink-0">{formatTimeAgo(log.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
