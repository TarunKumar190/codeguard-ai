'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal, CheckCircle2, AlertTriangle, XCircle, Info,
  ChevronDown, Pause, Play, Trash2,
} from 'lucide-react';
import { mockActivityFeed } from '@/mock';
import type { ActivityEntry } from '@/types';

const LIVE_SCRIPT: ActivityEntry[] = [
  { id: 'l1',  type: 'info',    message: 'Risk Agent computing deployment probability...', timestamp: '10:31:33', agent: 'Risk' },
  { id: 'l2',  type: 'warning', message: 'HIGH: Deployment risk score: 82/100',            timestamp: '10:31:36', agent: 'Risk' },
  { id: 'l3',  type: 'info',    message: 'Maintainability Agent scanning complexity...',    timestamp: '10:31:39', agent: 'Quality' },
  { id: 'l4',  type: 'warning', message: 'Cyclomatic complexity exceeds threshold (14>10)', timestamp: '10:31:42', agent: 'Quality' },
  { id: 'l5',  type: 'success', message: 'Safe patch generated: parameterized SQL query',  timestamp: '10:31:45', agent: 'Security' },
  { id: 'l6',  type: 'success', message: 'Safe patch generated: env var for JWT secret',   timestamp: '10:31:47', agent: 'Security' },
  { id: 'l7',  type: 'info',    message: 'Test Agent checking coverage metrics...',         timestamp: '10:31:50', agent: 'Test' },
  { id: 'l8',  type: 'warning', message: 'Coverage gap: src/auth/tokenService.ts (12%)',    timestamp: '10:31:53', agent: 'Test' },
  { id: 'l9',  type: 'info',    message: 'Generating final risk report...',                  timestamp: '10:31:56', agent: 'Core' },
  { id: 'l10', type: 'error',   message: 'MERGE BLOCKED — 2 critical issues unresolved',   timestamp: '10:31:59', agent: 'Core' },
];

const TYPE_CONFIG = {
  success: {
    icon: CheckCircle2,
    color: '#10B981',
    bg: 'rgba(16,185,129,0.08)',
    border: 'rgba(16,185,129,0.2)',
    label: 'OK',
    dot: '#10B981',
  },
  warning: {
    icon: AlertTriangle,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.2)',
    label: 'WARN',
    dot: '#F59E0B',
  },
  error: {
    icon: XCircle,
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.2)',
    label: 'ERR',
    dot: '#EF4444',
  },
  info: {
    icon: Info,
    color: '#6B7280',
    bg: 'rgba(107,114,128,0.05)',
    border: 'rgba(107,114,128,0.1)',
    label: 'INFO',
    dot: '#4B5563',
  },
};

const AGENT_COLORS: Record<string, string> = {
  Core: '#7C3AED', Security: '#EF4444', Performance: '#F59E0B',
  Quality: '#7C3AED', Test: '#06B6D4', Risk: '#F97316',
};

interface FilterState { success: boolean; warning: boolean; error: boolean; info: boolean }

export default function LiveTimeline() {
  const [entries, setEntries] = useState<ActivityEntry[]>(mockActivityFeed);
  const [liveIdx, setLiveIdx] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState<FilterState>({ success: true, warning: true, error: true, info: true });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const addEntry = useCallback(() => {
    if (liveIdx >= LIVE_SCRIPT.length || paused) return;
    setIsTyping(true);
    setTimeout(() => {
      setEntries(prev => [...prev, LIVE_SCRIPT[liveIdx]]);
      setIsTyping(false);
      setLiveIdx(i => i + 1);
    }, 600 + Math.random() * 400);
  }, [liveIdx, paused]);

  useEffect(() => {
    const delay = 2000 + liveIdx * 1800 + Math.random() * 1000;
    const t = setTimeout(addEntry, delay);
    return () => clearTimeout(t);
  }, [liveIdx, addEntry]);

  useEffect(() => {
    if (autoScroll) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries, autoScroll]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    setAutoScroll(atBottom);
  };

  const filtered = entries.filter(e => filter[e.type]);

  const toggleFilter = (key: keyof FilterState) =>
    setFilter(f => ({ ...f, [key]: !f[key] }));

  const stats = {
    success: entries.filter(e => e.type === 'success').length,
    warning: entries.filter(e => e.type === 'warning').length,
    error:   entries.filter(e => e.type === 'error').length,
    info:    entries.filter(e => e.type === 'info').length,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-xl border border-[#1F2937] bg-[#0D1117] overflow-hidden"
      style={{ boxShadow: '0 0 0 1px rgba(124,58,237,0.08), 0 8px 32px rgba(0,0,0,0.4)' }}
    >
      {/* ── TOP CHROME ── */}
      <div className="border-b border-[#1F2937] px-5 py-3 flex items-center gap-3">
        {/* Window dots */}
        <div className="flex gap-1.5 flex-shrink-0">
          <div className="w-3 h-3 rounded-full bg-[#EF4444]" />
          <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
          <div className="w-3 h-3 rounded-full bg-[#10B981]" />
        </div>

        <div className="flex items-center gap-2 flex-1">
          <Terminal size={14} className="text-[#7C3AED]" />
          <span className="text-xs font-mono text-[#6B7280]">codeguard://analysis/pr-247</span>
        </div>

        {/* Live badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#10B98110] border border-[#10B98125]">
          <motion.div
            animate={{ opacity: paused ? 1 : [1, 0.3, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-[#10B981]"
          />
          <span className="text-[10px] font-mono font-bold tracking-widest text-[#10B981]">
            {paused ? 'PAUSED' : 'LIVE'}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPaused(p => !p)}
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#6B7280] hover:text-white hover:bg-[#1F2937] transition-colors"
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button
            onClick={() => setEntries([])}
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#6B7280] hover:text-[#EF4444] hover:bg-[#EF444410] transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* ── FILTER BAR ── */}
      <div className="border-b border-[#1F2937] px-5 py-2.5 flex items-center gap-2 flex-wrap">
        {(['success', 'warning', 'error', 'info'] as const).map(type => {
          const cfg = TYPE_CONFIG[type];
          const count = stats[type];
          const active = filter[type];
          return (
            <button
              key={type}
              onClick={() => toggleFilter(type)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide transition-all duration-150"
              style={{
                background: active ? cfg.bg : 'transparent',
                border: `1px solid ${active ? cfg.border : 'rgba(55,65,81,0.5)'}`,
                color: active ? cfg.color : '#4B5563',
                opacity: active ? 1 : 0.5,
              }}
            >
              <span>{cfg.label}</span>
              <span
                className="px-1 py-0 rounded-sm text-[9px] font-mono font-bold"
                style={{ background: active ? `${cfg.color}20` : 'transparent', color: 'inherit' }}
              >
                {count}
              </span>
            </button>
          );
        })}
        <div className="ml-auto text-[10px] font-mono text-[#4B5563]">
          {filtered.length}/{entries.length} events
        </div>
      </div>

      {/* ── FEED ── */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="overflow-y-auto font-mono relative"
        style={{
          height: '340px',
          background: 'linear-gradient(180deg, #0D1117 0%, #090D15 100%)',
        }}
      >
        <AnimatePresence initial={false}>
          {filtered.map((entry, idx) => {
            const cfg = TYPE_CONFIG[entry.type];
            const Icon = cfg.icon;
            const agentColor = AGENT_COLORS[entry.agent || ''] || '#6B7280';
            const isExpanded = expandedId === entry.id;
            const isLast = idx === filtered.length - 1;

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: -8, scaleY: 0.9 }}
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                className="group"
              >
                {/* Timeline connector */}
                <div className="flex">
                  {/* Left gutter with timeline */}
                  <div className="relative w-12 flex-shrink-0 flex flex-col items-center pt-3.5 pb-0">
                    {/* Dot */}
                    <motion.div
                      className="relative z-10 w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: cfg.dot }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    >
                      {/* Ripple for latest */}
                      {isLast && entry.type !== 'info' && (
                        <motion.div
                          className="absolute inset-0 rounded-full"
                          style={{ background: cfg.dot }}
                          animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                          transition={{ duration: 1.2, repeat: Infinity }}
                        />
                      )}
                    </motion.div>
                    {/* Connector line */}
                    {idx < filtered.length - 1 && (
                      <div
                        className="absolute top-6 bottom-0 w-px"
                        style={{ background: `linear-gradient(180deg, ${cfg.dot}40, transparent)`, left: '50%', transform: 'translateX(-50%)' }}
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div
                    className={`flex-1 mr-3 mb-1 rounded-lg border transition-all duration-150 cursor-pointer ${
                      isExpanded ? 'mb-2' : ''
                    }`}
                    style={{
                      background: isExpanded ? cfg.bg : 'transparent',
                      borderColor: isExpanded ? cfg.border : 'transparent',
                    }}
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  >
                    <div
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg group-hover:bg-[#1F293740] transition-colors"
                    >
                      {/* Timestamp */}
                      <span className="text-[11px] text-[#374151] w-14 flex-shrink-0 tabular-nums">
                        {entry.timestamp}
                      </span>

                      {/* Status icon */}
                      <div
                        className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                        style={{ background: cfg.bg }}
                      >
                        <Icon size={11} style={{ color: cfg.color }} />
                      </div>

                      {/* Agent tag */}
                      {entry.agent && (
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 tracking-wide"
                          style={{
                            background: `${agentColor}15`,
                            color: agentColor,
                            border: `1px solid ${agentColor}30`,
                          }}
                        >
                          {entry.agent.toUpperCase()}
                        </span>
                      )}

                      {/* Message */}
                      <span
                        className="text-xs flex-1 leading-relaxed"
                        style={{ color: entry.type === 'error' ? '#FCA5A5' : entry.type === 'warning' ? '#FCD34D' : entry.type === 'success' ? '#6EE7B7' : '#6B7280' }}
                      >
                        {entry.message}
                      </span>

                      {/* Expand chevron */}
                      <ChevronDown
                        size={12}
                        className="text-[#374151] flex-shrink-0 transition-transform duration-200"
                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      />
                    </div>

                    {/* Expanded detail */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-3 pb-3 pt-1.5 border-t border-[#1F2937]">
                            <div className="grid grid-cols-2 gap-3 text-[11px]">
                              <div>
                                <span className="text-[#4B5563]">Event ID:</span>
                                <span className="ml-2 text-[#6B7280] font-mono">{entry.id}</span>
                              </div>
                              <div>
                                <span className="text-[#4B5563]">Severity:</span>
                                <span className="ml-2 font-bold" style={{ color: cfg.color }}>{cfg.label}</span>
                              </div>
                              <div>
                                <span className="text-[#4B5563]">Timestamp:</span>
                                <span className="ml-2 text-[#6B7280] font-mono">{entry.timestamp}</span>
                              </div>
                              <div>
                                <span className="text-[#4B5563]">Source:</span>
                                <span className="ml-2" style={{ color: agentColor }}>{entry.agent || 'System'}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 px-5 py-3"
            >
              <div className="w-12 flex-shrink-0" />
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: '#7C3AED' }}
                  />
                ))}
                <span className="text-[10px] font-mono text-[#4B5563] ml-1">agent processing...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} className="h-3" />
      </div>

      {/* ── FOOTER STATUS ── */}
      <div className="border-t border-[#1F2937] px-5 py-2.5 flex items-center gap-4">
        <div className="flex items-center gap-3 text-[11px] font-mono">
          {(['success', 'warning', 'error'] as const).map(type => {
            const cfg = TYPE_CONFIG[type];
            return (
              <div key={type} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: cfg.dot }} />
                <span style={{ color: cfg.color }}>{stats[type]}</span>
              </div>
            );
          })}
        </div>
        <div className="flex-1 text-center text-[10px] font-mono text-[#374151]">
          {liveIdx >= LIVE_SCRIPT.length ? '● analysis complete' : `● ${LIVE_SCRIPT.length - liveIdx} events pending`}
        </div>
        {!autoScroll && (
          <button
            onClick={() => { setAutoScroll(true); bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
            className="text-[10px] text-[#7C3AED] hover:text-[#9D5CF6] font-mono transition-colors"
          >
            ↓ scroll to bottom
          </button>
        )}
      </div>
    </motion.div>
  );
}
