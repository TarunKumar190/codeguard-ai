'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, AlertTriangle, CheckCircle2, Info, Copy, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { Finding } from '@/types';

interface DiffLine {
  type: 'context' | 'added' | 'removed' | 'hunk';
  content: string;
  lineNum?: number;
  finding?: Finding;
}

interface FileDiff {
  file: string;
  status: 'added' | 'modified' | 'deleted';
  linesAdded: number;
  linesRemoved: number;
  findings: Finding[];
  diff: DiffLine[];
}

interface DiffViewerProps {
  file: FileDiff;
  findings: Finding[];
  isExpanded?: boolean;
}

const severityConfig = {
  critical: { color: '#EF4444', bg: '#EF444415', icon: AlertTriangle, label: 'Critical' },
  high:     { color: '#F59E0B', bg: '#F59E0B15', icon: AlertTriangle, label: 'High' },
  medium:   { color: '#F59E0B', bg: '#F59E0B15', icon: Info, label: 'Medium' },
  low:      { color: '#3B82F6', bg: '#3B82F615', icon: Info, label: 'Low' },
  info:     { color: '#6B7280', bg: '#6B728015', icon: Info, label: 'Info' },
};

export function FileDiffViewer({ file, findings, isExpanded: defaultExpanded = false }: DiffViewerProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const fileFindings = file.findings || [];

  const statusColors = {
    added: '#10B981',
    modified: '#7C3AED',
    deleted: '#EF4444',
  };

  const statusLabels = {
    added: '+',
    modified: '~',
    deleted: '-',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-[#1F2937] overflow-hidden bg-[#111827]"
    >
      {/* File header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#1F293740] transition-colors text-left"
      >
        <ChevronDown
          size={16}
          className="text-[#7C3AED] flex-shrink-0 transition-transform"
          style={{ transform: isExpanded ? 'rotate(0)' : 'rotate(-90deg)' }}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="text-xs font-bold px-1.5 py-0.5 rounded"
              style={{ background: `${statusColors[file.status]}15`, color: statusColors[file.status] }}
            >
              {statusLabels[file.status]}
            </span>
            <code className="text-sm text-[#D1D5DB] truncate font-mono">{file.file}</code>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0 text-xs">
          {fileFindings.length > 0 && (
            <span className="flex items-center gap-1 text-[#EF4444]">
              <AlertTriangle size={12} />
              {fileFindings.length} finding{fileFindings.length !== 1 ? 's' : ''}
            </span>
          )}
          <span className="text-[#10B981]">+{file.linesAdded}</span>
          <span className="text-[#EF4444]">-{file.linesRemoved}</span>
        </div>
      </button>

      {/* Diff content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-[#1F2937] overflow-hidden"
          >
            <div className="bg-[#0F172A] font-mono text-xs">
              {/* Diff lines */}
              <div className="max-h-96 overflow-y-auto">
                {file.diff.map((line, idx) => {
                  const finding = fileFindings.find(f => f.line === (line.lineNum || 0));
                  const isHighlighted = !!finding;

                  return (
                    <div key={idx}>
                      <motion.div
                        className={`
                          flex items-start hover:bg-[#1F293720] transition-colors
                          ${line.type === 'added' ? 'bg-[#10B98110]' : ''}
                          ${line.type === 'removed' ? 'bg-[#EF444410]' : ''}
                          ${isHighlighted ? 'bg-[#F59E0B20]' : ''}
                        `}
                      >
                        <div className="w-12 text-[#4B5563] px-2 py-1 select-none border-r border-[#1F2937] flex items-center justify-end">
                          {line.type === 'hunk' ? '...' : line.lineNum}
                        </div>
                        <div className="w-6 text-center px-1 py-1 border-r border-[#1F2937]">
                          {line.type === 'added' && <span className="text-[#10B981]">+</span>}
                          {line.type === 'removed' && <span className="text-[#EF4444]">-</span>}
                        </div>
                        <code
                          className={`flex-1 px-3 py-1 text-[#D1D5DB] whitespace-pre-wrap break-words ${
                            line.type === 'added' ? 'text-[#10B981]' : ''
                          } ${line.type === 'removed' ? 'text-[#EF4444] line-through' : ''}`}
                        >
                          {line.content}
                        </code>
                      </motion.div>

                      {/* Inline finding */}
                      {finding && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="flex items-start gap-3 px-4 py-2 bg-[#1F2937] border-l-2"
                          style={{ borderLeftColor: severityConfig[finding.severity].color }}
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            {severityConfig[finding.severity].icon &&
                              (() => {
                                const Icon = severityConfig[finding.severity].icon;
                                return <Icon size={14} style={{ color: severityConfig[finding.severity].color }} />;
                              })()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                                style={{
                                  background: severityConfig[finding.severity].bg,
                                  color: severityConfig[finding.severity].color,
                                }}
                              >
                                {severityConfig[finding.severity].label}
                              </span>
                              <span className="text-xs font-semibold text-[#D1D5DB]">{finding.title}</span>
                            </div>
                            <p className="text-xs text-[#9CA3AF] mb-2">{finding.description}</p>
                            {finding.fix && (
                              <div className="bg-[#111827] rounded p-2 border border-[#1F2937]">
                                <p className="text-[10px] text-[#6B7280] mb-1">Suggested fix:</p>
                                <code className="text-[10px] text-[#10B981]">{finding.fix}</code>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
