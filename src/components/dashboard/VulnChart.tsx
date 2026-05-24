'use client';

import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { TrendingDown } from 'lucide-react';
import useSWR from 'swr';
import { api, swrFetcher } from '@/lib/api';
import { VulnChartSkeleton } from '@/components/ui/Skeletons';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#111827] border border-[#374151] rounded-xl p-3 shadow-2xl">
      <p className="text-xs text-[#9CA3AF] mb-2 font-semibold">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2 text-xs py-0.5">
          <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-[#9CA3AF] capitalize">{entry.name}:</span>
          <span className="font-semibold text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function VulnChart() {
  const { data: trendData, error, isLoading } = useSWR('getVulnTrend', swrFetcher);

  if (isLoading) return <VulnChartSkeleton />;
  if (error) return <div className="p-4 text-[#EF4444] bg-[#EF444415] rounded-xl border border-[#EF444430] h-[300px] flex items-center justify-center">Failed to load vulnerability trend</div>;
  if (!trendData) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.4 }}
      className="rounded-xl border border-[#1F2937] bg-[#111827] p-5"
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2">
            <TrendingDown size={15} className="text-[#10B981]" />
            <span className="text-sm font-semibold text-[#F9FAFB]">Vulnerabilities Trend</span>
          </div>
          <p className="text-[11px] text-[#6B7280] mt-1">Last 7 days · All repositories</p>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10B98112] border border-[#10B98125] text-xs font-semibold text-[#10B981]">
          <TrendingDown size={12} />
          <span>-23% this week</span>
        </div>
      </div>

      <div style={{ width: '100%', height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="critical" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="high" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="medium" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="critical" stroke="#EF4444" strokeWidth={2} fill="url(#critical)" />
            <Area type="monotone" dataKey="high"     stroke="#F59E0B" strokeWidth={2} fill="url(#high)" />
            <Area type="monotone" dataKey="medium"   stroke="#7C3AED" strokeWidth={2} fill="url(#medium)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mt-3 justify-center">
        {[
          { label: 'Critical', color: '#EF4444' },
          { label: 'High',     color: '#F59E0B' },
          { label: 'Medium',   color: '#7C3AED' },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
            <span className="text-[11px] text-[#6B7280]">{label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
