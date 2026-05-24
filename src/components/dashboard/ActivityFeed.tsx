'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, Info, Wifi, Terminal } from 'lucide-react';
import { mockActivityFeed } from '@/mock';
import type { ActivityEntry } from '@/types';

const typeConfig = {
  success: { icon: CheckCircle2, color: '#10B981', bg: '#10B98115', label: '✓' },
  warning: { icon: AlertTriangle, color: '#F59E0B', bg: '#F59E0B15', label: '⚠' },
  error:   { icon: XCircle,      color: '#EF4444', bg: '#EF444415', label: '✗' },
  info:    { icon: Info,         color: '#6B7280', bg: '#6B728015', label: '·' },
};

const newEntries: ActivityEntry[] = [
  { id: 'live1', type: 'info',    message: 'Risk Agent computing deployment score...', timestamp: '10:31:35', agent: 'Risk' },
  { id: 'live2', type: 'warning', message: 'Deployment risk: HIGH (82/100)', timestamp: '10:31:38', agent: 'Risk' },
  { id: 'live3', type: 'success', message: 'Report generated — 3 critical, 4 high', timestamp: '10:31:42', agent: 'Core' },
  { id: 'live4', type: 'success', message: 'Review complete. Merge blocked pending fixes.', timestamp: '10:31:45', agent: 'Core' },
];

export default function ActivityFeed() {
  const [entries, setEntries] = useState<ActivityEntry[]>(mockActivityFeed.slice(0, 8));
  const [liveIdx, setLiveIdx] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (liveIdx >= newEntries.length) return;
    const timer = setTimeout(() => {
      setIsTyping(true);
      setTimeout(() => {
        setEntries(prev => [...prev, newEntries[liveIdx]]);
        setIsTyping(false);
        setLiveIdx(i => i + 1);
      }, 800);
    }, 3000 + liveIdx * 2500);
    return () => clearTimeout(timer);
  }, [liveIdx]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className="rounded-xl border border-[#1F2937] bg-[#111827] overflow-hidden"
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1F2937]">
        <div className="flex items-center gap-2">
          <Terminal size={15} className="text-[#7C3AED]" />
          <span className="text-sm font-semibold text-[#F9FAFB]">Live Analysis Feed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
          <span className="text-[10px] font-mono text-[#10B981] tracking-wider">LIVE</span>
        </div>
      </div>

      {/* Feed */}
      <div className="h-72 overflow-y-auto p-3 space-y-1 font-mono-code">
        <AnimatePresence initial={false}>
          {entries.map((entry, idx) => {
            const cfg = typeConfig[entry.type];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-start gap-2.5 px-2 py-1.5 rounded-lg hover:bg-[#1F293750] transition-colors group"
              >
                <span className="text-[11px] text-[#4B5563] font-mono tabular-nums mt-0.5 flex-shrink-0 hidden sm:block">
                  {entry.timestamp}
                </span>
                <div
                  className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: cfg.bg }}
                >
                  <Icon size={10} style={{ color: cfg.color }} />
                </div>
                {entry.agent && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded font-semibold flex-shrink-0 mt-0.5"
                    style={{ background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}
                  >
                    {entry.agent}
                  </span>
                )}
                <span className="text-xs text-[#D1D5DB] leading-relaxed">{entry.message}</span>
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
              className="flex items-center gap-2.5 px-2 py-1.5"
            >
              <span className="text-[11px] text-[#4B5563] font-mono hidden sm:block">⠿</span>
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]"
                  />
                ))}
              </div>
              <span className="text-xs text-[#6B7280]">Agent processing...</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>
    </motion.div>
  );
}
