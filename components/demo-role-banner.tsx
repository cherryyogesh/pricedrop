'use client';

import React, { useState, useEffect } from 'react';
import { Shield, User, LogOut, Check, Sparkles, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function DemoRoleBanner() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/session');
      const data = await res.json();
      if (data.authenticated) {
        setCurrentUser(data.user);
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    }
  };

  useEffect(() => {
    fetchSession();
  }, []);

  const handleSwitch = async (role: 'ADMIN' | 'USER' | 'GUEST') => {
    setLoading(true);
    try {
      await fetch('/api/auth/switch-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      await fetchSession();
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-950 border-b border-slate-800 px-3 px-sm-4 py-2 text-xs text-slate-200 d-flex flex-wrap align-items-center justify-content-between z-50 position-relative shadow-sm gap-2">
      <div className="d-flex align-items-center gap-2">
        <span className="d-flex position-relative" style={{ width: '8px', height: '8px' }}>
          <span className="position-absolute d-inline-flex w-100 h-100 rounded-circle bg-emerald-400 opacity-75 animate-ping"></span>
          <span className="position-relative d-inline-flex rounded-circle w-100 h-100 bg-emerald-500"></span>
        </span>
        <span className="fw-semibold text-slate-200 text-xs d-none d-sm-inline">PriceDrop Preview Session:</span>
        {currentUser ? (
          <span className="badge bg-slate-800 text-white border border-slate-700 rounded-pill d-inline-flex align-items-center gap-1.5 px-2.5 py-1 text-xs shadow-sm">
            {currentUser.role === 'ADMIN' ? (
              <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            )}
            <span className="fw-bold text-white">{currentUser.role === 'ADMIN' ? 'Admin' : 'User'}</span>
            <span className="text-slate-300">({currentUser.email})</span>
          </span>
        ) : (
          <span className="text-slate-300 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-xs">
            Guest (Not signed in)
          </span>
        )}
      </div>

      <div className="d-flex align-items-center gap-2">
        <span className="text-slate-200 fw-bold text-xs d-none d-md-inline tracking-wide">
          Switch Role:
        </span>
        
        {/* Admin Button */}
        <button
          type="button"
          onClick={() => handleSwitch('ADMIN')}
          disabled={loading}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold d-inline-flex align-items-center gap-1.5 transition-all cursor-pointer ${
            currentUser?.role === 'ADMIN'
              ? 'bg-amber-500/25 text-amber-300 border border-amber-400/60 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
              : 'bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-slate-700'
          }`}
          style={{ textDecoration: 'none' }}
        >
          <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-bold text-amber-300">Admin</span>
        </button>

        {/* User Button */}
        <button
          type="button"
          onClick={() => handleSwitch('USER')}
          disabled={loading}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold d-inline-flex align-items-center gap-1.5 transition-all cursor-pointer ${
            currentUser?.role === 'USER'
              ? 'bg-sky-500/25 text-sky-300 border border-sky-400/60 shadow-[0_0_10px_rgba(56,189,248,0.2)]'
              : 'bg-slate-800 hover:bg-slate-700 text-sky-300 hover:text-sky-200 border border-slate-700'
          }`}
          style={{ textDecoration: 'none' }}
        >
          <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="font-bold text-sky-300">User</span>
        </button>

        {currentUser && (
          <button
            type="button"
            onClick={() => handleSwitch('GUEST')}
            disabled={loading}
            className="px-2 py-1 rounded-md text-xs font-semibold text-rose-300 hover:text-rose-100 bg-slate-800/80 hover:bg-rose-950/60 border border-slate-700/80 hover:border-rose-800/60 d-inline-flex align-items-center gap-1.5 transition-all cursor-pointer ms-1"
            style={{ textDecoration: 'none' }}
          >
            <LogOut className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Logout</span>
          </button>
        )}
      </div>
    </div>
  );
}
