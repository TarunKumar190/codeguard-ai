'use client';

import { motion } from 'framer-motion';
import { ShieldAlert, TrendingDown } from 'lucide-react';
import useSWR from 'swr';
import { api, swrFetcher } from '@/lib/api';
import { RiskPanelSkeleton } from '@/components/ui/Skeletons';

const metrics = [
  { label: 'Security',        key: 'security',        color: '#EF4444' },
  { label: 'Performance',     key: 'performance',     color: '#F59E0B' },
  { label: 'Maintainability', key: 'maintainability', color: '#7C3AED' },
  { label: 'Deploy Risk',     key: 'deploymentRisk',  color: '#06B6D4' },
];

function ScoreGauge({ value, color, label }: { value: number; color: string; label: string }) {
  const riskLevel = value >= 75 ? 'HIGH' : value >= 50 ? 'MED' : 'LOW';
  const riskColor = value >= 75 ? '#EF4444' : value >= 50 ? '#F59E0B' : '#10B981';
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (value / 100) * circumference * 0.75;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: 80, height: 80 }}>
        <svg width="80" height="80" viewBox="0 0 80 80">
          {/* Background arc */}
          <circle
            cx="40" cy="40" r="36"
            fill="none"
            stroke="#1F2937"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            transform="rotate(135 40 40)"
          />
          {/* Value arc */}
          <circle
            cx="40" cy="40" r="36"
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * circumference * 0.75} ${circumference}`}
            transform="rotate(135 40 40)"
            style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-[#F9FAFB] tabular-nums leading-none">{value}</span>
        </div>
      </div>
      <div className="text-center">
        <div className="text-[11px] text-[#9CA3AF] font-medium">{label}</div>
        <div
          className="text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block"
          style={{ color: riskColor, background: `${riskColor}15`, border: `1px solid ${riskColor}25` }}
        >
          {riskLevel}
        </div>
      </div>
    </div>
  );
}

export default function RiskPanel() {
  const { data: riskMetrics, error, isLoading } = useSWR('getRiskMetrics', swrFetcher);

  if (isLoading) return <RiskPanelSkeleton />;
  if (error) return <div className="p-4 text-[#EF4444] bg-[#EF444415] rounded-xl border border-[#EF444430]">Failed to load risk metrics</div>;
  if (!riskMetrics) return null;

  const overall = riskMetrics.overall;
  const overallColor = overall >= 75 ? '#EF4444' : overall >= 50 ? '#F59E0B' : '#10B981';
  const overallCirc = 2 * Math.PI * 42;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.4 }}
      className="rounded-xl border border-[#1F2937] bg-[#111827] overflow-hidden"
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-3.5 border-b border-[#1F2937]">
        <ShieldAlert size={15} className="text-[#EF4444]" />
        <span className="text-sm font-semibold text-[#F9FAFB]">Risk Analysis</span>
      </div>

      {/* Overall score */}
      <div className="p-5 border-b border-[#1F2937]">
        <div className="flex items-center gap-5">
          <div className="relative flex-shrink-0" style={{ width: 100, height: 100 }}>
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke="#1F2937"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${overallCirc * 0.75} ${overallCirc * 0.25}`}
                transform="rotate(135 50 50)"
              />
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke={overallColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${(overall / 100) * overallCirc * 0.75} ${overallCirc}`}
                transform="rotate(135 50 50)"
                style={{ filter: `drop-shadow(0 0 8px ${overallColor}66)` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-[#F9FAFB] tabular-nums leading-none">{overall}</span>
              <span className="text-[9px] text-[#6B7280] mt-0.5">/ 100</span>
            </div>
          </div>
          <div className="flex-1">
            <div className="text-xs text-[#6B7280] mb-1.5">Overall Risk Score</div>
            <div
              className="inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-lg mb-2"
              style={{ color: overallColor, background: `${overallColor}15`, border: `1px solid ${overallColor}30` }}
            >
              <TrendingDown size={12} />
              HIGH RISK
            </div>
            <p className="text-[11px] text-[#6B7280] leading-relaxed">
              3 critical findings require attention before merge
            </p>
          </div>
        </div>
      </div>

      {/* Breakdown gauges */}
      <div className="p-5">
        <div className="grid grid-cols-2 gap-6">
          {metrics.map(({ label, key, color }) => (
            <ScoreGauge
              key={key}
              value={riskMetrics[key as keyof typeof riskMetrics]}
              color={color}
              label={label}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
