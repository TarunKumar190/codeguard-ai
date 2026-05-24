'use client';

import { motion } from 'framer-motion';

export function SkeletonBlock({ className = '', style = {} }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`animate-pulse bg-[#1F2937] rounded-lg ${className}`}
      style={style}
    />
  );
}

export function PRPanelSkeleton() {
  return (
    <div className="rounded-xl border border-[#1F2937] bg-[#111827] overflow-hidden" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1F2937]">
        <div className="flex items-center gap-2">
          <SkeletonBlock className="w-4 h-4 rounded" />
          <SkeletonBlock className="w-24 h-4" />
        </div>
        <SkeletonBlock className="w-12 h-3" />
      </div>
      <div className="divide-y divide-[#1F2937]">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-3.5">
            <SkeletonBlock className="w-8 h-8 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <SkeletonBlock className="w-8 h-3" />
                <SkeletonBlock className="w-48 h-4" />
              </div>
              <div className="flex items-center gap-3">
                <SkeletonBlock className="w-16 h-3" />
                <SkeletonBlock className="w-16 h-3" />
              </div>
            </div>
            <SkeletonBlock className="w-8 h-6 rounded-lg flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AgentCardsSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <SkeletonBlock className="w-20 h-4" />
        <SkeletonBlock className="w-24 h-3" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="relative overflow-hidden rounded-xl border border-[#1F2937] bg-[#111827] p-4">
            <div className="flex items-start gap-3">
              <SkeletonBlock className="w-9 h-9 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2.5">
                <div className="flex items-center gap-2">
                  <SkeletonBlock className="w-32 h-4" />
                  <SkeletonBlock className="w-16 h-4 rounded-full" />
                </div>
                <SkeletonBlock className="w-full h-3 max-w-[80%]" />
                <div className="flex items-center gap-2 pt-1">
                  <SkeletonBlock className="w-10 h-4 rounded-md" />
                  <SkeletonBlock className="w-20 h-3" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RiskPanelSkeleton() {
  return (
    <div className="rounded-xl border border-[#1F2937] bg-[#111827] overflow-hidden" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
      <div className="flex items-center gap-2 px-5 py-3.5 border-b border-[#1F2937]">
        <SkeletonBlock className="w-4 h-4 rounded" />
        <SkeletonBlock className="w-24 h-4" />
      </div>
      <div className="p-5 border-b border-[#1F2937]">
        <div className="flex items-center gap-5">
          <SkeletonBlock className="w-[100px] h-[100px] rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="w-24 h-3" />
            <SkeletonBlock className="w-24 h-8 rounded-lg" />
            <SkeletonBlock className="w-full h-3" />
          </div>
        </div>
      </div>
      <div className="p-5">
        <div className="grid grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex flex-col items-center gap-2">
              <SkeletonBlock className="w-20 h-20 rounded-full" />
              <SkeletonBlock className="w-16 h-3" />
              <SkeletonBlock className="w-10 h-4 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function VulnChartSkeleton() {
  return (
    <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-5 h-[300px] flex flex-col" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
      <div className="flex items-center justify-between mb-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <SkeletonBlock className="w-4 h-4 rounded" />
            <SkeletonBlock className="w-32 h-4" />
          </div>
          <SkeletonBlock className="w-40 h-3" />
        </div>
        <SkeletonBlock className="w-24 h-6 rounded-lg" />
      </div>
      <SkeletonBlock className="flex-1 w-full rounded-lg" />
      <div className="flex items-center justify-center gap-5 mt-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex items-center gap-2">
            <SkeletonBlock className="w-2.5 h-2.5 rounded-sm" />
            <SkeletonBlock className="w-12 h-3" />
          </div>
        ))}
      </div>
    </div>
  );
}
