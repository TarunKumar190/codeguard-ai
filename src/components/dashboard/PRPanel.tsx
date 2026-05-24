'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { GitPullRequest, AlertCircle, ChevronRight, GitMerge, XCircle, Eye } from 'lucide-react';
import useSWR from 'swr';
import { api, swrFetcher } from '@/lib/api';
import type { PRStatus } from '@/types';
import { PRPanelSkeleton } from '@/components/ui/Skeletons';

const statusConfig: Record<PRStatus, { label: string; color: string; icon: typeof GitPullRequest }> = {
  open:              { label: 'Open',       color: '#10B981', icon: GitPullRequest },
  reviewing:         { label: 'Reviewing',  color: '#7C3AED', icon: Eye },
  approved:          { label: 'Approved',   color: '#10B981', icon: GitMerge },
  changes_requested: { label: 'Changes',    color: '#F59E0B', icon: XCircle },
  merged:            { label: 'Merged',     color: '#6B7280', icon: GitMerge },
};

function riskColor(score: number) {
  if (score >= 75) return '#EF4444';
  if (score >= 50) return '#F59E0B';
  return '#10B981';
}

export default function PRPanel() {
  const { data: pullRequests, error, isLoading } = useSWR('getPullRequests', swrFetcher);

  if (isLoading) return <PRPanelSkeleton />;
  if (error) return <div className="p-4 text-[#EF4444] bg-[#EF444415] rounded-xl border border-[#EF444430]">Failed to load PRs</div>;
  if (!pullRequests) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.4 }}
      className="rounded-xl border border-[#1F2937] bg-[#111827] overflow-hidden"
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
    >
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1F2937]">
        <div className="flex items-center gap-2">
          <GitPullRequest size={15} className="text-[#7C3AED]" />
          <span className="text-sm font-semibold text-[#F9FAFB]">Pull Requests</span>
        </div>
        <Link href="/pull-requests" className="text-xs text-[#7C3AED] hover:text-[#9D5CF6] transition-colors flex items-center gap-1 font-medium">
          View all <ChevronRight size={12} />
        </Link>
      </div>

      <div className="divide-y divide-[#1F2937]">
        {pullRequests.map((pr, idx) => {
          const status = statusConfig[pr.status];
          const StatusIcon = status.icon;
          const risk = pr.riskScore;
          const rc = riskColor(risk);

          return (
            <motion.div
              key={pr.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 + idx * 0.06 }}
              className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#1F293740] transition-colors group cursor-pointer"
            >
              {/* Status icon */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${status.color}15`, border: `1px solid ${status.color}25` }}
              >
                <StatusIcon size={14} style={{ color: status.color }} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[#4B5563]">#{pr.number}</span>
                  <span className="text-sm text-[#D1D5DB] truncate font-medium group-hover:text-white transition-colors">
                    {pr.title}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[11px] text-[#6B7280]">{pr.author}</span>
                  <span className="text-[11px] text-[#4B5563]">·</span>
                  <span className="text-[11px] text-[#6B7280] font-mono">{pr.branch}</span>
                  {pr.findings.length > 0 && (
                    <>
                      <span className="text-[11px] text-[#4B5563]">·</span>
                      <div className="flex items-center gap-1 text-[11px] text-[#EF4444]">
                        <AlertCircle size={10} />
                        {pr.findings.length} findings
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Risk badge */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <div
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold tabular-nums"
                  style={{ background: `${rc}15`, color: rc, border: `1px solid ${rc}30` }}
                >
                  {risk}
                </div>
                <ChevronRight size={14} className="text-[#4B5563] group-hover:text-[#7C3AED] transition-colors" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
