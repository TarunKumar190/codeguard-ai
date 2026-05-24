'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Info, Zap, Shield, GitBranch, Code2, ChevronDown, Copy, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { Finding } from '@/types';

interface FindingsPanelProps {
  findings: Finding[];
  title?: string;
  compact?: boolean;
}

const severityConfig = {
  critical: { color: '#EF4444', bg: '#EF444415', icon: AlertTriangle, label: 'Critical', priority: 1 },
  high: { color: '#F59E0B', bg: '#F59E0B15', icon: AlertTriangle, label: 'High', priority: 2 },
  medium: { color: '#3B82F6', bg: '#3B82F615', icon: Info, label: 'Medium', priority: 3 },
  low: { color: '#10B981', bg: '#10B98115', icon: Info, label: 'Low', priority: 4 },
  info: { color: '#6B7280', bg: '#6B728015', icon: Info, label: 'Info', priority: 5 },
};

const agentIcons = {
  security: Shield,
  performance: Zap,
  maintainability: GitBranch,
  test: Code2,
  risk: AlertTriangle,
};

export default function FindingsPanel({ findings, title = 'Findings', compact = false }: FindingsPanelProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sortedFindings = [...findings].sort((a, b) => {
    const aPriority = severityConfig[a.severity as keyof typeof severityConfig].priority;
    const bPriority = severityConfig[b.severity as keyof typeof severityConfig].priority;
    return aPriority - bPriority;
  });

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (findings.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-xl border border-[#1F2937] bg-[#111827] p-6 text-center"
      >
        <div className="flex justify-center mb-3">
          <CheckCircle2 size={24} className="text-[#10B981]" />
        </div>
        <p className="text-sm font-semibold text-[#F9FAFB]">No findings</p>
        <p className="text-xs text-[#6B7280] mt-1">All checks passed!</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-[#1F2937] bg-[#111827] overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#1F2937]">
        <h2 className="text-sm font-semibold text-[#F9FAFB]">{title}</h2>
      </div>

      <div className="divide-y divide-[#1F2937]">
        {sortedFindings.map((finding, idx) => {
          const severityCfg = severityConfig[finding.severity as keyof typeof severityConfig];
          const SeverityIcon = severityCfg.icon;
          const AgentIcon = agentIcons[finding.agentId as keyof typeof agentIcons] || Shield;
          const isExpanded = expanded[finding.id];
          const isCopied = copiedId === finding.id;

          return (
            <motion.div
              key={finding.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
            >
              <button
                onClick={() => toggleExpand(finding.id)}
                className="w-full text-left px-4 py-3 hover:bg-[#1F293740] transition-colors"
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div
                    className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: severityCfg.bg }}
                  >
                    <SeverityIcon size={13} style={{ color: severityCfg.color }} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                          style={{ background: severityCfg.bg, color: severityCfg.color }}
                        >
                          {severityCfg.label}
                        </span>
                        <span className="text-sm font-semibold text-[#F9FAFB]">{finding.title}</span>
                      </div>
                      <ChevronDown
                        size={14}
                        className="text-[#6B7280] flex-shrink-0 transition-transform"
                        style={{ transform: isExpanded ? 'rotate(0)' : 'rotate(-90deg)' }}
                      />
                    </div>

                    {!compact && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-2">
                        <div className="flex items-center gap-1">
                          <AgentIcon size={12} />
                          <span>{finding.agentId}</span>
                        </div>
                        <span>·</span>
                        <code className="font-mono">{finding.file}:{finding.line}</code>
                      </div>
                    )}

                    {!compact && <p className="text-xs text-[#D1D5DB]">{finding.description}</p>}
                  </div>
                </div>
              </button>

              {/* Expanded content */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden border-t border-[#1F2937]"
                  >
                    <div className="px-4 py-3 space-y-3 bg-[#0F172A]">
                      {/* Agent and location */}
                      <div>
                        <div className="text-[10px] font-bold text-[#6B7280] mb-2 uppercase tracking-wider">Location</div>
                        <div className="flex items-center gap-2">
                          <AgentIcon size={13} style={{ color: severityCfg.color }} />
                          <code className="text-xs font-mono text-[#D1D5DB] bg-[#1F2937] px-2 py-1 rounded">
                            {finding.file}:{finding.line}
                          </code>
                          <span className="text-[10px] text-[#6B7280] uppercase">{finding.agentId}</span>
                        </div>
                      </div>

                      {/* Description */}
                      <div>
                        <div className="text-[10px] font-bold text-[#6B7280] mb-2 uppercase tracking-wider">Description</div>
                        <p className="text-xs text-[#D1D5DB] leading-relaxed">{finding.description}</p>
                      </div>

                      {/* Code snippet */}
                      {finding.codeSnippet && (
                        <div>
                          <div className="text-[10px] font-bold text-[#6B7280] mb-2 uppercase tracking-wider">Current Code</div>
                          <div className="relative">
                            <pre className="bg-[#1F2937] rounded p-2 text-[10px] text-[#EF4444] overflow-x-auto font-mono">
                              {finding.codeSnippet}
                            </pre>
                            <button
                              onClick={() => copyToClipboard(finding.codeSnippet || '', finding.id)}
                              className="absolute top-2 right-2 p-1.5 bg-[#111827] rounded hover:bg-[#2D3748] transition-colors"
                              title="Copy code"
                            >
                              <Copy size={10} className="text-[#6B7280]" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Suggested fix */}
                      {finding.fix && (
                        <div>
                          <div className="text-[10px] font-bold text-[#10B981] mb-2 uppercase tracking-wider">Suggested Fix</div>
                          <div className="relative">
                            <pre className="bg-[#1F2937] rounded p-2 text-[10px] text-[#10B981] overflow-x-auto font-mono">
                              {finding.fix}
                            </pre>
                            <button
                              onClick={() => copyToClipboard(finding.fix || '', finding.id)}
                              className="absolute top-2 right-2 p-1.5 bg-[#111827] rounded hover:bg-[#2D3748] transition-colors"
                              title="Copy suggestion"
                            >
                              <Copy size={10} className={isCopied ? 'text-[#10B981]' : 'text-[#6B7280]'} />
                            </button>
                            {isCopied && (
                              <span className="absolute top-2 right-10 text-[10px] text-[#10B981]">Copied!</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
