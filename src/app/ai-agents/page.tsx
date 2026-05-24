'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Zap, GitBranch, FlaskConical, AlertTriangle,
  Loader2, CheckCircle2, Clock, ChevronRight, Activity,
  TrendingUp, TrendingDown, Bot, Play, RotateCcw,
} from 'lucide-react';
import { mockAgents } from '@/mock';
import type { AIAgent, AgentStatus } from '@/types';

const ICON_MAP = { Shield, Zap, GitBranch, FlaskConical, AlertTriangle };

const STATUS_CFG: Record<AgentStatus, { label: string; color: string; pulse: boolean }> = {
  scanning: { label: 'Scanning',  color: '#7C3AED', pulse: true },
  complete: { label: 'Complete',  color: '#10B981', pulse: false },
  idle:     { label: 'Idle',      color: '#4B5563', pulse: false },
  error:    { label: 'Error',     color: '#EF4444', pulse: true },
};

const AGENT_LOGS: Record<string, string[]> = {
  security:        ['→ Initialising OWASP scanner…', '→ Checking CVE database (2024-Q2)…', '✗ CRITICAL: SQL Injection in userQueries.ts:47', '✗ HIGH: Hardcoded JWT secret at tokenService.ts:12', '→ Scanning for XSS vectors…', '✓ No XSS vectors found', '→ Checking CORS policy…', '✓ CORS configuration valid'],
  performance:     ['→ Building call graph…', '→ Analysing database query patterns…', '⚠ N+1 detected: userHandler.ts:83 (loop × DB call)', '→ Scanning bundle size impact…', '✓ Bundle impact within threshold', '→ Checking async patterns…', '✓ No blocking I/O detected'],
  maintainability: ['→ Computing cyclomatic complexity…', '⚠ Complexity 14 > threshold 10 in tokenService.ts', '→ Checking code duplication…', '⚠ 23% duplication in auth handlers', '→ Analysing naming conventions…', '✓ Naming consistent'],
  test:            ['→ Running coverage analysis…', '⚠ tokenService.ts: 12% coverage', '⚠ userQueries.ts: 0% coverage', '→ Checking edge case handling…', '→ Scanning for flaky test patterns…', '✓ No flaky patterns found'],
  risk:            ['→ Computing deployment risk score…', '→ Analysing change impact radius…', '✗ CRITICAL: Auth changes affect 14 downstream services', '⚠ HIGH: Deployment risk 82/100', '→ Estimating rollback probability…', '⚠ Rollback probability: 34%'],
};

const MINI_STATS: Record<string, { label: string; value: string; trend: 'up' | 'down' | 'neutral' }[]> = {
  security:        [{ label: 'CVEs checked', value: '2,847', trend: 'neutral' }, { label: 'Secrets found', value: '2',    trend: 'down'    }, { label: 'Injections',   value: '1',    trend: 'down' }],
  performance:     [{ label: 'Queries analysed', value: '143', trend: 'neutral' }, { label: 'N+1 patterns', value: '3', trend: 'down' }, { label: 'Avg latency', value: '47ms', trend: 'up' }],
  maintainability: [{ label: 'Files scanned',    value: '34',  trend: 'neutral' }, { label: 'Complexity',   value: '14', trend: 'down' }, { label: 'Duplication',  value: '23%', trend: 'down' }],
  test:            [{ label: 'Test files',   value: '28',  trend: 'neutral' }, { label: 'Avg coverage', value: '61%', trend: 'up' }, { label: 'Flaky tests',  value: '0',   trend: 'neutral' }],
  risk:            [{ label: 'Risk score',    value: '82/100', trend: 'down' }, { label: 'Services affected', value: '14', trend: 'down' }, { label: 'Rollback %', value: '34%', trend: 'down' }],
};

function AgentCard({ agent, isSelected, onClick }: { agent: AIAgent; isSelected: boolean; onClick: () => void }) {
  const Icon = ICON_MAP[agent.icon as keyof typeof ICON_MAP] || Shield;
  const status = STATUS_CFG[agent.status];
  const isScanning = agent.status === 'scanning';

  return (
    <motion.div
      layout
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className="relative rounded-xl border cursor-pointer overflow-hidden transition-all duration-200"
      style={{
        background: isSelected ? `${agent.color}0D` : '#111827',
        borderColor: isSelected ? `${agent.color}50` : '#1F2937',
        boxShadow: isSelected ? `0 0 24px ${agent.color}20, 0 4px 16px rgba(0,0,0,0.4)` : '0 4px 16px rgba(0,0,0,0.3)',
      }}
    >
      {/* Scanning shimmer */}
      {isScanning && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ background: `linear-gradient(90deg, transparent, ${agent.color}12, transparent)` }}
        />
      )}

      {/* Top accent */}
      <div className="h-0.5 w-full" style={{ background: isSelected ? agent.color : `${agent.color}40` }} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${agent.color}18`, border: `1px solid ${agent.color}33` }}
          >
            {isScanning ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                <Loader2 size={18} style={{ color: agent.color }} />
              </motion.div>
            ) : (
              <Icon size={18} style={{ color: agent.color }} />
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <motion.div
              animate={status.pulse ? { opacity: [1, 0.3, 1] } : {}}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: status.color }}
            />
            <span className="text-[10px] font-semibold" style={{ color: status.color }}>{status.label}</span>
          </div>
        </div>

        <h3 className="text-sm font-semibold text-[#F9FAFB] mb-1">{agent.name}</h3>
        <p className="text-[11px] text-[#6B7280] leading-relaxed mb-3">{agent.description}</p>

        {/* Stats row */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold"
            style={{ background: `${agent.color}15`, color: agent.color, border: `1px solid ${agent.color}25` }}
          >
            {agent.findings} findings
          </div>
          {agent.criticalFindings > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold bg-[#EF444415] text-[#EF4444] border border-[#EF444425]">
              {agent.criticalFindings} critical
            </div>
          )}
          <div className="ml-auto flex items-center gap-1 text-[10px] text-[#4B5563]">
            <Clock size={10} />
            {agent.lastRun}
          </div>
        </div>

        {/* Progress bar if scanning */}
        {isScanning && (
          <div className="mt-3 h-0.5 bg-[#1F2937] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: agent.color }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

function AgentDetail({ agent }: { agent: AIAgent }) {
  const Icon = ICON_MAP[agent.icon as keyof typeof ICON_MAP] || Shield;
  const status = STATUS_CFG[agent.status];
  const logs = AGENT_LOGS[agent.id] || [];
  const miniStats = MINI_STATS[agent.id] || [];

  return (
    <motion.div
      key={agent.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="h-full flex flex-col gap-4"
    >
      {/* Agent header */}
      <div
        className="rounded-xl border p-5 relative overflow-hidden"
        style={{ background: `${agent.color}08`, borderColor: `${agent.color}30` }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{ background: `radial-gradient(circle at 0% 0%, ${agent.color}20, transparent 60%)` }}
        />
        <div className="relative flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: `${agent.color}20`, border: `1.5px solid ${agent.color}40` }}
          >
            <Icon size={24} style={{ color: agent.color }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-base font-bold text-[#F9FAFB]">{agent.name}</h2>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: `${status.color}15`, color: status.color, border: `1px solid ${status.color}30` }}
              >
                {status.label}
              </span>
            </div>
            <p className="text-xs text-[#6B7280]">{agent.description}</p>
          </div>
          <div className="flex gap-2">
            <button
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 hover:opacity-90"
              style={{ background: agent.color, color: '#fff' }}
            >
              <Play size={12} /> Run
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#374151] text-[#9CA3AF] hover:bg-[#1F2937] transition-colors">
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Mini stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {miniStats.map(({ label, value, trend }) => (
          <div key={label} className="rounded-xl border border-[#1F2937] bg-[#111827] p-3">
            <div className="text-[10px] text-[#6B7280] mb-1">{label}</div>
            <div className="flex items-end justify-between">
              <span className="text-lg font-bold text-[#F9FAFB] tabular-nums">{value}</span>
              {trend === 'up'   && <TrendingUp   size={13} className="text-[#10B981] mb-1" />}
              {trend === 'down' && <TrendingDown  size={13} className="text-[#EF4444] mb-1" />}
            </div>
          </div>
        ))}
      </div>

      {/* Log terminal */}
      <div className="flex-1 rounded-xl border border-[#1F2937] bg-[#0D1117] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#1F2937]">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#EF4444]" />
              <div className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <div className="w-2 h-2 rounded-full bg-[#10B981]" />
            </div>
            <span className="text-[10px] font-mono text-[#4B5563]">{agent.id}.agent.log</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1 h-1 rounded-full animate-pulse" style={{ background: agent.color }} />
            <span className="text-[9px] font-mono" style={{ color: agent.color }}>
              {agent.status === 'scanning' ? 'RUNNING' : 'COMPLETE'}
            </span>
          </div>
        </div>
        <div className="p-4 font-mono space-y-1.5 overflow-y-auto max-h-64">
          {logs.map((log, i) => {
            const isError   = log.startsWith('✗');
            const isWarning = log.startsWith('⚠');
            const isSuccess = log.startsWith('✓');
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.2 }}
                className="flex items-start gap-2 text-xs"
              >
                <span className="text-[#374151] flex-shrink-0 tabular-nums text-[10px]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span style={{
                  color: isError ? '#FCA5A5' : isWarning ? '#FCD34D' : isSuccess ? '#6EE7B7' : '#6B7280'
                }}>
                  {log}
                </span>
              </motion.div>
            );
          })}
          {agent.status === 'scanning' && (
            <div className="flex items-center gap-2 text-xs text-[#4B5563]">
              <span className="text-[#374151]">{String(logs.length + 1).padStart(2, '0')}</span>
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                style={{ color: agent.color }}
              >
                █
              </motion.span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function AIAgentsPage() {
  const [selectedId, setSelectedId] = useState<string>('security');
  const selectedAgent = mockAgents.find(a => a.id === selectedId)!;

  const totalFindings  = mockAgents.reduce((s, a) => s + a.findings, 0);
  const totalCritical  = mockAgents.reduce((s, a) => s + a.criticalFindings, 0);
  const activeAgents   = mockAgents.filter(a => a.status === 'scanning').length;

  return (
    <div className="max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-[#F9FAFB] flex items-center gap-2">
            <Bot size={18} className="text-[#06B6D4]" />
            AI Agents
          </h1>
          <p className="text-xs text-[#6B7280] mt-0.5">Autonomous code analysis engines · PR #247</p>
        </div>
        {/* Summary pills */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED12] border border-[#7C3AED30] text-xs font-semibold text-[#9D5CF6]">
            <Activity size={12} /> {activeAgents} active
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF444412] border border-[#EF444430] text-xs font-semibold text-[#EF4444]">
            <AlertTriangle size={12} /> {totalCritical} critical
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F2937] border border-[#374151] text-xs font-semibold text-[#9CA3AF]">
            {totalFindings} total findings
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-5">
        {/* Agent list */}
        <div className="space-y-3">
          {mockAgents.map((agent, idx) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.07, duration: 0.4 }}
            >
              <AgentCard
                agent={agent}
                isSelected={selectedId === agent.id}
                onClick={() => setSelectedId(agent.id)}
              />
            </motion.div>
          ))}
        </div>

        {/* Detail panel */}
        <AnimatePresence mode="wait">
          <AgentDetail key={selectedId} agent={selectedAgent} />
        </AnimatePresence>
      </div>
    </div>
  );
}
