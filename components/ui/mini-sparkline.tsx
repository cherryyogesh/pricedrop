'use client';

import React from 'react';

interface MiniSparklineProps {
  data?: number[];
  width?: number;
  height?: number;
  color?: string;
  isDrop?: boolean;
}

export function MiniSparkline({
  data = [120000, 118000, 119000, 115000, 112000, 108999],
  width = 85,
  height = 22,
  color = '#047857',
  isDrop = true,
}: MiniSparklineProps) {
  if (!data || data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * (width - 4) + 2;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-300 shadow-sm" title="30-day price trend">
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        <circle
          cx={width - 2}
          cy={height - ((data[data.length - 1] - min) / range) * (height - 6) - 3}
          r="3"
          fill={color}
        />
      </svg>
      <span className="text-[11px] font-black text-emerald-900 tracking-tight">Lowest</span>
    </div>
  );
}
