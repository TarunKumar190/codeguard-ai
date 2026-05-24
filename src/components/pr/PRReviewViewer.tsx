'use client';

import { motion } from 'framer-motion';
import { GitPullRequest, AlertTriangle, CheckCircle2, Clock, GitMerge, Users, Code2, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { FileDiffViewer } from './DiffViewer';
import type { PullRequest, Finding } from '@/types';

interface PRReviewViewerProps {
  pr: PullRequest;
}

const statusConfig = {
  open: { label: 'Open', color: '#10B981', icon: GitPullRequest },
  reviewing: { label: 'Reviewing', color: '#7C3AED', icon: GitPullRequest },
  approved: { label: 'Approved', color: '#10B981', icon: GitMerge },
  changes_requested: { label: 'Changes', color: '#F59E0B', icon: AlertTriangle },
  merged: { label: 'Merged', color: '#6B7280', icon: GitMerge },
};

const severityColors = {
  critical: '#EF4444',
  high: '#F59E0B',
  medium: '#F59E0B',
  low: '#3B82F6',
  info: '#6B7280',
};

function riskBadgeColor(score: number) {
  if (score >= 75) return '#EF4444';
  if (score >= 50) return '#F59E0B';
  return '#10B981';
}

export default function PRReviewViewer({ pr }: PRReviewViewerProps) {
  const [expandedFile, setExpandedFile] = useState(0);
  const [filterSeverity, setFilterSeverity] = useState<string | null>(null);

  const statusCfg = statusConfig[pr.status];
  const StatusIcon = statusCfg.icon;

  // Group findings by severity
  const findingsBySeverity = pr.findings.reduce((acc, finding) => {
    if (!acc[finding.severity]) acc[finding.severity] = [];
    acc[finding.severity].push(finding);
    return acc;
  }, {} as Record<string, Finding[]>);

  // Filter findings
  const filteredFindings = filterSeverity
    ? pr.findings.filter(f => f.severity === filterSeverity)
    : pr.findings;

  // Mock file diffs (in real app, these would come from API)
  const mockFileDiffs = [
    {
      file: 'src/auth/tokenService.ts',
      status: 'modified' as const,
      linesAdded: 45,
      linesRemoved: 12,
      findings: pr.findings.filter(f => f.file === 'src/auth/tokenService.ts'),
      diff: [
        { type: 'hunk' as const, content: '... (lines 1-10)' },
        { type: 'context' as const, content: 'import { sign, verify } from "jsonwebtoken";', lineNum: 11 },
        { type: 'removed' as const, content: 'const SECRET = "super-secret-key-123";', lineNum: 12 },
        { type: 'added' as const, content: 'const SECRET = process.env.JWT_SECRET!;', lineNum: 12 },
        { type: 'context' as const, content: '', lineNum: 13 },
        { type: 'context' as const, content: 'export function createToken(payload: any) {', lineNum: 14 },
        { type: 'context' as const, content: '  return sign(payload, SECRET, { expiresIn: "24h" });', lineNum: 15 },
        { type: 'context' as const, content: '}', lineNum: 16 },
      ],
    },
    {
      file: 'src/db/userQueries.ts',
      status: 'modified' as const,
      linesAdded: 67,
      linesRemoved: 23,
      findings: pr.findings.filter(f => f.file === 'src/db/userQueries.ts'),
      diff: [
        { type: 'hunk' as const, content: '... (lines 40-45)' },
        { type: 'removed' as const, content: 'const user = await db.query(`SELECT * FROM users WHERE id = ${userId}`);', lineNum: 47 },
        { type: 'added' as const, content: 'const user = await db.query("SELECT * FROM users WHERE id = ?", [userId]);', lineNum: 47 },
        { type: 'context' as const, content: 'return user;', lineNum: 48 },
      ],
    },
    {
      file: 'src/handlers/userHandler.ts',
      status: 'modified' as const,
      linesAdded: 34,
      linesRemoved: 18,
      findings: pr.findings.filter(f => f.file === 'src/handlers/userHandler.ts'),
      diff: [
        { type: 'hunk' as const, content: '... (lines 75-80)' },
        { type: 'removed' as const, content: 'for (const id of userIds) {', lineNum: 83 },
        { type: 'removed' as const, content: '  const user = await getUserById(id);', lineNum: 84 },
        { type: 'removed' as const, content: '  users.push(user);', lineNum: 85 },
        { type: 'removed' as const, content: '}', lineNum: 86 },
        { type: 'added' as const, content: 'const users = await Promise.all(userIds.map(id => getUserById(id)));', lineNum: 83 },
      ],
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* PR Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-[#1F2937] bg-[#111827] p-6 mb-6"
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${statusCfg.color}15`, border: `1px solid ${statusCfg.color}25` }}
              >
                <StatusIcon size={16} style={{ color: statusCfg.color }} />
              </div>
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono text-[#4B5563]">#{pr.number}</code>
                <h1 className="text-lg font-bold text-[#F9FAFB]">{pr.title}</h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-[#D1D5DB]">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-[#7C3AED]" />
                <span>{pr.author}</span>
              </div>
              <span className="text-[#4B5563]">·</span>
              <div className="flex items-center gap-2">
                <Code2 size={14} className="text-[#7C3AED]" />
                <code className="font-mono">{pr.branch} → {pr.baseBranch}</code>
              </div>
              <span className="text-[#4B5563]">·</span>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-[#7C3AED]" />
                <span>Updated 2h ago</span>
              </div>
            </div>
          </div>

          {/* Risk badge */}
          <div className="text-right">
            <div className="text-xs text-[#6B7280] mb-2">Risk Score</div>
            <div
              className="text-3xl font-bold px-4 py-2 rounded-lg"
              style={{ color: riskBadgeColor(pr.riskScore), background: `${riskBadgeColor(pr.riskScore)}15` }}
            >
              {pr.riskScore}
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-4 gap-3 pt-6 border-t border-[#1F2937]">
          {[
            { label: 'Commits', value: Math.floor(Math.random() * 10) + 3, icon: GitPullRequest },
            { label: 'Files', value: pr.filesChanged, icon: Code2 },
            { label: 'Additions', value: pr.linesAdded, icon: TrendingUp },
            { label: 'Deletions', value: pr.linesRemoved, icon: TrendingUp },
          ].map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <div key={idx} className="text-center">
                <Icon size={14} className="text-[#7C3AED] mx-auto mb-2" />
                <div className="text-xl font-bold text-[#F9FAFB]">{metric.value}</div>
                <div className="text-xs text-[#6B7280]">{metric.label}</div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Findings Summary */}
      {pr.findings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-[#1F2937] bg-[#111827] p-6 mb-6"
        >
          <h2 className="text-sm font-semibold text-[#F9FAFB] mb-4">Findings Summary</h2>

          {/* Severity filter */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setFilterSeverity(null)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                filterSeverity === null
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#1F2937] text-[#D1D5DB] hover:bg-[#2D3748]'
              }`}
            >
              All ({pr.findings.length})
            </button>
            {Object.entries(findingsBySeverity).map(([severity, findings]) => (
              <button
                key={severity}
                onClick={() => setFilterSeverity(severity)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all`}
                style={{
                  background: filterSeverity === severity ? `${severityColors[severity as keyof typeof severityColors]}20` : '#1F2937',
                  color: filterSeverity === severity ? severityColors[severity as keyof typeof severityColors] : '#D1D5DB',
                }}
              >
                {severity.charAt(0).toUpperCase() + severity.slice(1)} ({findings.length})
              </button>
            ))}
          </div>

          {/* Findings list */}
          <div className="space-y-2">
            {filteredFindings.map((finding, idx) => (
              <motion.div
                key={finding.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-[#1F293740] transition-colors"
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                  style={{ background: severityColors[finding.severity as keyof typeof severityColors] }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-[#F9FAFB]">{finding.title}</span>
                    <span className="text-[10px] text-[#6B7280] font-mono">{finding.file}:{finding.line}</span>
                  </div>
                  <p className="text-xs text-[#9CA3AF]">{finding.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* File Diffs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[#F9FAFB]">Files Changed</h2>
          <span className="text-xs text-[#6B7280]">{mockFileDiffs.length} file{mockFileDiffs.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="space-y-3">
          {mockFileDiffs.map((file, idx) => (
            <FileDiffViewer key={file.file} file={file} findings={pr.findings} isExpanded={idx === expandedFile} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
