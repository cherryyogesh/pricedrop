'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Tag,
  Search,
  Bell,
  User,
  Shield,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Bookmark,
  LogIn,
  UserPlus,
  Sparkles,
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [unreadCount, setUnreadCount] = useState(1);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch session on load
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();
        if (data.authenticated) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
    }
    checkAuth();
  }, [pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Features', href: '/price-drops' },
    { name: 'How It Works', href: '/how-it-works' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Contact', href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 pt-3 pb-2">
      <div className="max-w-7xl mx-auto bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl sm:rounded-full px-4 sm:px-6 py-3 shadow-md shadow-slate-200/60 flex items-center justify-between">
        {/* Left: Logo */}
        <Link href="/" prefetch={true} className="flex items-center gap-2.5 text-decoration-none group flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-105 transition-transform">
            <Tag className="w-5 h-5 fill-blue-600 text-blue-600" />
          </div>
          <span className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-1">
            PriceDrop <span className="text-blue-600 font-extrabold">India</span>
          </span>
        </Link>

        {/* Center: Desktop Nav Links (High Contrast & Clear) */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                prefetch={true}
                className={`text-sm sm:text-base font-bold transition-colors text-decoration-none ${
                  isActive ? 'text-blue-600 font-extrabold' : 'text-slate-800 hover:text-blue-600'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions / Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/search"
            prefetch={true}
            aria-label="Search"
            className="p-2 text-slate-700 hover:text-blue-600 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center text-decoration-none"
          >
            <Search className="w-5 h-5" />
          </Link>

          {user && (
            <Link
              href="/notifications"
              prefetch={true}
              aria-label="Notifications"
              className="p-2 text-slate-700 hover:text-blue-600 rounded-full hover:bg-slate-100 transition-colors relative flex items-center justify-center text-decoration-none"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-blue-600 rounded-full"></span>
              )}
            </Link>
          )}

          {/* USER LOGGED IN: Profile Menu */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-slate-100 border border-slate-300/80 hover:border-blue-500 transition-all text-left"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || 'User'}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-blue-500"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold text-xs">
                    {user.name?.charAt(0) || user.username?.charAt(0) || 'U'}
                  </div>
                )}
                <span className="hidden sm:inline text-xs sm:text-sm font-bold text-slate-900">
                  {user.name?.split(' ')[0] || user.username || 'Account'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 z-50">
                  <div className="p-3 border-b border-slate-100">
                    <p className="text-sm font-extrabold text-slate-900 mb-0">{user.name || user.username}</p>
                    <p className="text-xs text-slate-600 mb-0 truncate font-medium">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition-colors text-decoration-none"
                    >
                      <Bookmark className="w-4 h-4 text-blue-600" />
                      <span>My Tracked Products</span>
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs sm:text-sm font-bold text-amber-800 hover:bg-amber-50 rounded-xl transition-colors text-decoration-none"
                      >
                        <Shield className="w-4 h-4 text-amber-600" />
                        <span>Admin Console</span>
                      </Link>
                    )}
                  </div>
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs sm:text-sm font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/login"
                prefetch={true}
                className="hidden sm:inline-flex px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition-colors text-decoration-none"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                prefetch={true}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 shadow-md shadow-blue-500/25 transition-all text-decoration-none border-0"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-800 hover:text-blue-600 rounded-lg"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 p-4 bg-white border border-slate-200 rounded-2xl shadow-xl backdrop-blur-xl">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 text-base font-bold text-slate-800 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition-colors text-decoration-none"
              >
                {link.name}
              </Link>
            ))}
            {!user && (
              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2.5 text-center text-sm font-bold text-slate-800 bg-slate-100 rounded-xl text-decoration-none"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2.5 text-center text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-decoration-none"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
