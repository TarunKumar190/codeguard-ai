'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: string;
  delay?: number;
}

export default function StatCard({
  label, value, sub, icon: Icon, trend, trendValue, color = '#7C3AED', delay = 0,
}: StatCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? '#10B981' : trend === 'down' ? '#EF4444' : '#6B7280';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="relative group overflow-hidden rounded-xl border border-[#1F2937] bg-[#111827] p-5 cursor-default"
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
    >
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl"
        style={{ background: `radial-gradient(circle at 50% 0%, ${color}15 0%, transparent 70%)` }}
      />

      {/* Top border glow on hover */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `linear-gradient(90deg, transparent, ${color}88, transparent)` }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-2">{label}</p>
          <p className="text-3xl font-bold text-[#F9FAFB] tabular-nums leading-none">{value}</p>
          {sub && <p className="text-xs text-[#6B7280] mt-2">{sub}</p>}
          {trend && trendValue && (
            <div className="flex items-center gap-1.5 mt-2.5">
              <TrendIcon size={12} style={{ color: trendColor }} />
              <span className="text-[11px] font-semibold" style={{ color: trendColor }}>{trendValue}</span>
            </div>
          )}
        </div>

        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}15`, border: `1px solid ${color}30` }}
        >
          <Icon size={20} style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
}
