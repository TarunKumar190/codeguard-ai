'use client';

import { motion } from 'framer-motion';
import { Shield, Zap, GitBranch, FlaskConical, AlertTriangle, Loader2 } from 'lucide-react';
import useSWR from 'swr';
import { api, swrFetcher } from '@/lib/api';
import type { AgentStatus } from '@/types';
import { AgentCardsSkeleton } from '@/components/ui/Skeletons';

const iconMap: Record<string, React.ComponentType<any>> = {
  Shield, Zap, GitBranch, FlaskConical, AlertTriangle,
};

const statusConfig: Record<AgentStatus, { label: string; color: string; dotClass: string }> = {
  scanning:  { label: 'Scanning',  color: '#7C3AED', dotClass: 'animate-pulse' },
  complete:  { label: 'Complete',  color: '#10B981', dotClass: '' },
  idle:      { label: 'Idle',      color: '#6B7280', dotClass: '' },
  error:     { label: 'Error',     color: '#EF4444', dotClass: 'animate-pulse' },
};

export default function AgentCards() {
  const { data: agents, error, isLoading } = useSWR('getAgents', swrFetcher);

  if (isLoading) return <AgentCardsSkeleton />;
  if (error) return <div className="p-4 text-[#EF4444] bg-[#EF444415] rounded-xl border border-[#EF444430]">Failed to load agents</div>;
  if (!agents) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[#F9FAFB]">AI Agents</h2>
        <span className="text-xs text-[#6B7280]">{agents.length} agents active</span>
      </div>

      <div className="space-y-3">
        {agents.map((agent, idx) => {
          const Icon = iconMap[agent.icon] || Shield;
          const status = statusConfig[agent.status];
          const isScanning = agent.status === 'scanning';

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + idx * 0.08, duration: 0.4 }}
              whileHover={{ scale: 1.01, transition: { duration: 0.15 } }}
              className="group relative overflow-hidden rounded-xl border border-[#1F2937] bg-[#111827] p-4 cursor-pointer hover:border-[#374151] transition-all duration-200"
              style={{
                boxShadow: isScanning ? `0 0 20px ${agent.color}18` : 'none',
              }}
            >
              {/* Scanning animation */}
              {isScanning && (
                <motion.div
                  className="absolute inset-0 opacity-30 pointer-events-none"
                  animate={{
                    background: [
                      `linear-gradient(90deg, transparent 0%, ${agent.color}10 50%, transparent 100%)`,
                      `linear-gradient(90deg, transparent 100%, ${agent.color}10 50%, transparent 0%)`,
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}

              {/* Left accent */}
              <div
                className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl"
                style={{ background: agent.color, opacity: isScanning ? 1 : 0.4 }}
              />

              <div className="relative flex items-start gap-3">
                {/* Icon */}
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: `${agent.color}18`, border: `1px solid ${agent.color}33` }}
                >
                  {isScanning ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                      <Loader2 size={16} style={{ color: agent.color }} />
                    </motion.div>
                  ) : (
                    <Icon size={16} style={{ color: agent.color }} />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-[#F9FAFB]">{agent.name}</span>
                    <div
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
                      style={{
                        background: `${status.color}15`,
                        color: status.color,
                        border: `1px solid ${status.color}25`,
                      }}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${status.dotClass}`}
                        style={{ background: status.color }}
                      />
                      {status.label}
                    </div>
                  </div>
                  <p className="text-[11px] text-[#6B7280] leading-relaxed mb-2 line-clamp-1">{agent.description}</p>

                  {/* Stats row */}
                  <div className="flex items-center gap-2">
                    {agent.criticalFindings > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-[#EF444418] text-[#EF4444] border border-[#EF444430]">
                        {agent.criticalFindings} crit
                      </span>
                    )}
                    <span className="text-[11px] text-[#9CA3AF]">
                      <span className="font-semibold text-[#D1D5DB]">{agent.findings}</span> findings
                    </span>
                    <span className="text-[10px] text-[#4B5563] ml-auto">{agent.lastRun}</span>
                  </div>
                </div>
              </div>

              {/* Progress bar (scanning) */}
              {isScanning && (
                <div className="mt-3 h-0.5 bg-[#1F2937] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: agent.color, width: '30%' }}
                    animate={{ x: ['-100%', '400%'] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
