'use client';

import React, { useState, useEffect } from 'react';
import { Palette, Check, Sparkles } from 'lucide-react';

export interface ThemePreset {
  id: string;
  name: string;
  badge: string;
  primaryColor: string;
  secondaryColor: string;
  gradient: string;
  glowColor: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'arctic',
    name: 'Electric Cyan',
    badge: '🌊 Default',
    primaryColor: '#0284C7',
    secondaryColor: '#06B6D4',
    gradient: 'linear-gradient(135deg, #0284C7 0%, #06B6D4 100%)',
    glowColor: 'rgba(2, 132, 199, 0.25)',
  },
  {
    id: 'violet',
    name: 'Royal Indigo',
    badge: '🔮 Vibrant',
    primaryColor: '#4F46E5',
    secondaryColor: '#7C3AED',
    gradient: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
    glowColor: 'rgba(79, 70, 229, 0.25)',
  },
  {
    id: 'emerald',
    name: 'Vivid Emerald',
    badge: '⚡ Clean',
    primaryColor: '#059669',
    secondaryColor: '#06B6D4',
    gradient: 'linear-gradient(135deg, #059669 0%, #06B6D4 100%)',
    glowColor: 'rgba(5, 150, 105, 0.25)',
  },
  {
    id: 'amber',
    name: 'Sunset Coral',
    badge: '🔥 Warm',
    primaryColor: '#D97706',
    secondaryColor: '#E11D48',
    gradient: 'linear-gradient(135deg, #D97706 0%, #E11D48 100%)',
    glowColor: 'rgba(217, 119, 6, 0.25)',
  },
];

export function ThemeCustomizer() {
  const [activeTheme, setActiveTheme] = useState<string>('arctic');
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    // Load persisted theme on mount
    const saved = localStorage.getItem('pricedrop_theme_preset') || 'arctic';
    applyTheme(saved);
  }, []);

  const applyTheme = (presetId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId) || THEME_PRESETS[0];
    setActiveTheme(preset.id);
    localStorage.setItem('pricedrop_theme_preset', preset.id);

    const root = document.documentElement;
    root.style.setProperty('--brand-primary', preset.primaryColor);
    root.style.setProperty('--brand-secondary', preset.secondaryColor);
    root.style.setProperty('--brand-glow', preset.glowColor);
    root.style.setProperty('--brand-gradient', preset.gradient);
    root.setAttribute('data-theme-preset', preset.id);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-900 transition-all shadow-sm"
        title="Customize Theme & Palette"
        aria-label="Theme Customizer"
      >
        <Palette className="w-3.5 h-3.5 text-blue-600" />
        <span className="hidden md:inline">Theme</span>
        <span
          className="w-2 h-2 rounded-full ml-0.5"
          style={{
            backgroundColor:
              THEME_PRESETS.find((p) => p.id === activeTheme)?.primaryColor || '#0284C7',
          }}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className="absolute right-0 mt-2 p-3.5 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 backdrop-blur-xl"
            style={{ width: '280px' }}
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Color Palette
                </span>
              </div>
              <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                0% Data Loss
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              {THEME_PRESETS.map((preset) => {
                const isSelected = activeTheme === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => {
                      applyTheme(preset.id);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-blue-50/80 border-blue-300 shadow-sm ring-1 ring-blue-400/30'
                        : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-5 h-5 rounded-full shadow-sm border border-slate-200 flex-shrink-0"
                        style={{ background: preset.gradient }}
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-800">
                          {preset.name}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {preset.badge}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
