'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitPullRequest, ChevronDown, ChevronRight, AlertCircle, CheckCircle2,
  AlertTriangle, Info, Wand2, Copy, Eye, GitMerge, X,
  FileCode2, Shield, Zap, FlaskConical, ChevronLeft, ExternalLink,
} from 'lucide-react';
import { mockPullRequests } from '@/mock';
import type { Finding, Severity } from '@/types';

// ── MOCK DIFF DATA ──────────────────────────────────────────────
interface DiffLine { type: 'add' | 'remove' | 'context' | 'header'; content: string; lineNo?: number; findingId?: string }
interface DiffFile { name: string; additions: number; deletions: number; lines: DiffLine[]; collapsed?: boolean }

const DIFF_FILES: DiffFile[] = [
  {
    name: 'src/db/userQueries.ts',
    additions: 8,
    deletions: 3,
    lines: [
      { type: 'header',  content: '@@ -44,9 +44,14 @@ export const UserQueries = {' },
      { type: 'context', content: '  async getUserById(userId: string) {',         lineNo: 44 },
      { type: 'context', content: '    const conn = await db.connect();',            lineNo: 45 },
      { type: 'context', content: '    try {',                                        lineNo: 46 },
      { type: 'remove',  content: '      const result = await conn.query(',          lineNo: 47, findingId: 'f1' },
      { type: 'remove',  content: '        `SELECT * FROM users WHERE id = ${userId}`', lineNo: 48, findingId: 'f1' },
      { type: 'remove',  content: '      );',                                         lineNo: 49, findingId: 'f1' },
      { type: 'add',     content: '      const result = await conn.query(',          lineNo: 47 },
      { type: 'add',     content: "        'SELECT * FROM users WHERE id = $1',",   lineNo: 48 },
      { type: 'add',     content: '        [userId]',                                lineNo: 49 },
      { type: 'add',     content: '      );',                                        lineNo: 50 },
      { type: 'context', content: '      return result.rows[0] ?? null;',            lineNo: 51 },
      { type: 'context', content: '    } finally {',                                 lineNo: 52 },
      { type: 'context', content: '      await conn.release();',                     lineNo: 53 },
    ],
  },
  {
    name: 'src/auth/tokenService.ts',
    additions: 6,
    deletions: 4,
    lines: [
      { type: 'header',  content: '@@ -8,12 +8,14 @@ import jwt from \'jsonwebtoken\';' },
      { type: 'context', content: 'import { config } from \'../config\';',                lineNo: 8 },
      { type: 'context', content: '',                                                       lineNo: 9 },
      { type: 'remove',  content: 'const SECRET = "super-secret-key-123";',                lineNo: 10, findingId: 'f2' },
      { type: 'remove',  content: 'const EXPIRY = "24h";',                                 lineNo: 11, findingId: 'f2' },
      { type: 'remove',  content: '',                                                       lineNo: 12, findingId: 'f2' },
      { type: 'remove',  content: 'export const signToken = (payload: object) => {',       lineNo: 13 },
      { type: 'add',     content: 'const SECRET  = process.env.JWT_SECRET!;',              lineNo: 10 },
      { type: 'add',     content: 'const EXPIRY  = process.env.JWT_EXPIRY ?? "24h";',      lineNo: 11 },
      { type: 'add',     content: '',                                                       lineNo: 12 },
      { type: 'add',     content: 'if (!SECRET) throw new Error("JWT_SECRET env var missing");', lineNo: 13 },
      { type: 'add',     content: '',                                                       lineNo: 14 },
      { type: 'add',     content: 'export const signToken = (payload: object) => {',       lineNo: 15 },
      { type: 'context', content: '  return jwt.sign(payload, SECRET, { expiresIn: EXPIRY });', lineNo: 16 },
      { type: 'context', content: '};',                                                    lineNo: 17 },
    ],
    collapsed: true,
  },
  {
    name: 'src/handlers/userHandler.ts',
    additions: 5,
    deletions: 6,
    lines: [
      { type: 'header',  content: '@@ -80,14 +80,13 @@ export async function listUsers(req: Request, res: Response) {' },
      { type: 'context', content: '  const userIds = await getActiveUserIds();',     lineNo: 80 },
      { type: 'remove',  content: '  const users = [];',                              lineNo: 81, findingId: 'f3' },
      { type: 'remove',  content: '  for (const id of userIds) {',                   lineNo: 82, findingId: 'f3' },
      { type: 'remove',  content: '    const user = await getUserById(id);',          lineNo: 83, findingId: 'f3' },
      { type: 'remove',  content: '    users.push(user);',                            lineNo: 84, findingId: 'f3' },
      { type: 'remove',  content: '  }',                                              lineNo: 85, findingId: 'f3' },
      { type: 'add',     content: '  const users = await Promise.all(',               lineNo: 81 },
      { type: 'add',     content: '    userIds.map(id => getUserById(id))',           lineNo: 82 },
      { type: 'add',     content: '  );',                                             lineNo: 83 },
      { type: 'context', content: '  return res.json({ users });',                    lineNo: 84 },
      { type: 'context', content: '}',                                                lineNo: 85 },
    ],
    collapsed: true,
  },
];

// ── SEVERITY CONFIG ─────────────────────────────────────────────
const SEV_CFG: Record<Severity, { color: string; bg: string; border: string; icon: typeof AlertCircle; label: string }> = {
  critical: { color: '#EF4444', bg: '#EF444412', border: '#EF444430', icon: AlertCircle,   label: 'Critical' },
  high:     { color: '#F97316', bg: '#F9731612', border: '#F9731630', icon: AlertTriangle, label: 'High'     },
  medium:   { color: '#F59E0B', bg: '#F59E0B12', border: '#F59E0B30', icon: AlertTriangle, label: 'Medium'   },
  low:      { color: '#3B82F6', bg: '#3B82F612', border: '#3B82F630', icon: Info,          label: 'Low'      },
  info:     { color: '#6B7280', bg: '#6B728012', border: '#6B728030', icon: Info,          label: 'Info'     },
};

const AGENT_COLORS: Record<string, string> = {
  security: '#EF4444', performance: '#F59E0B', risk: '#F97316', test: '#06B6D4', maintainability: '#7C3AED',
};

// ── FIX PREVIEW ─────────────────────────────────────────────────
const FIX_PREVIEWS: Record<string, { before: string[]; after: string[]; explanation: string }> = {
  f1: {
    before: [
      "const result = await conn.query(",
      "  `SELECT * FROM users WHERE id = ${userId}`",
      ");",
    ],
    after: [
      "const result = await conn.query(",
      "  'SELECT * FROM users WHERE id = $1',",
      "  [userId]",
      ");",
    ],
    explanation: "Replaces string interpolation with parameterized query. The database driver escapes the parameter value, preventing SQL injection regardless of input content.",
  },
  f2: {
    before: [
      'const SECRET = "super-secret-key-123";',
      'const EXPIRY = "24h";',
    ],
    after: [
      'const SECRET = process.env.JWT_SECRET!;',
      'const EXPIRY = process.env.JWT_EXPIRY ?? "24h";',
      '',
      'if (!SECRET) throw new Error("JWT_SECRET env var missing");',
    ],
    explanation: "Moves the JWT secret out of source code into an environment variable. Adds a startup guard so the service fails fast if the env var is missing.",
  },
  f3: {
    before: [
      'const users = [];',
      'for (const id of userIds) {',
      '  const user = await getUserById(id);',
      '  users.push(user);',
      '}',
    ],
    after: [
      'const users = await Promise.all(',
      '  userIds.map(id => getUserById(id))',
      ');',
    ],
    explanation: "Replaces sequential await-in-loop with Promise.all(), firing all queries concurrently. For 100 users at 20ms/query: 2000ms → ~20ms.",
  },
};

// ── COMPONENTS ──────────────────────────────────────────────────
function SeverityBadge({ severity }: { severity: Severity }) {
  const cfg = SEV_CFG[severity];
  return (
    <span
      className="text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wide"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
    >
      {cfg.label}
    </span>
  );
}

function FindingCard({ finding, onViewFix }: { finding: Finding; onViewFix: (id: string) => void }) {
  const cfg = SEV_CFG[finding.severity];
  const Icon = cfg.icon;
  const agentColor = AGENT_COLORS[finding.agentId] || '#6B7280';
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      className="rounded-xl border overflow-hidden transition-all duration-200"
      style={{ background: cfg.bg, borderColor: cfg.border }}
    >
      <div
        className="flex items-start gap-3 p-3 cursor-pointer"
        onClick={() => setExpanded(e => !e)}
      >
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
        >
          <Icon size={13} style={{ color: cfg.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <SeverityBadge severity={finding.severity} />
            <span
              className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
              style={{ background: `${agentColor}15`, color: agentColor, border: `1px solid ${agentColor}25` }}
            >
              {finding.agentId}
            </span>
            <span className="text-sm font-semibold text-[#F9FAFB]">{finding.title}</span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6B7280] font-mono">
            <FileCode2 size={10} />
            <span>{finding.file}</span>
            <span className="text-[#4B5563]">:{finding.line}</span>
          </div>
        </div>
        <ChevronDown
          size={14}
          className="text-[#6B7280] flex-shrink-0 mt-1 transition-transform duration-200"
          style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 border-t border-[#1F2937]">
              <p className="text-xs text-[#9CA3AF] leading-relaxed pt-3">{finding.description}</p>
              {finding.codeSnippet && (
                <div className="rounded-lg bg-[#0D1117] border border-[#1F2937] px-3 py-2 font-mono text-xs text-[#EF4444]">
                  {finding.codeSnippet}
                </div>
              )}
              <div className="flex gap-2">
                {FIX_PREVIEWS[finding.id] && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onViewFix(finding.id); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors"
                  >
                    <Wand2 size={11} /> View AI Fix
                  </button>
                )}
                {finding.fix && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[#6B7280] bg-[#1F2937] border border-[#374151]">
                    <CheckCircle2 size={11} className="text-[#10B981]" />
                    {finding.fix}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function DiffViewer({ files: initialFiles, findings }: { files: DiffFile[]; findings: Finding[] }) {
  const [files, setFiles] = useState(initialFiles);
  const [activeFinding, setActiveFinding] = useState<string | null>(null);

  const toggleFile = (name: string) =>
    setFiles(prev => prev.map(f => f.name === name ? { ...f, collapsed: !f.collapsed } : f));

  const findingForLine = (findingId: string | undefined) =>
    findingId ? findings.find(f => f.id === findingId) : undefined;

  return (
    <div className="space-y-3">
      {files.map(file => (
        <div
          key={file.name}
          className="rounded-xl border border-[#1F2937] bg-[#0D1117] overflow-hidden"
          style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
        >
          {/* File header */}
          <div
            className="flex items-center gap-3 px-4 py-2.5 bg-[#111827] border-b border-[#1F2937] cursor-pointer hover:bg-[#141f31] transition-colors"
            onClick={() => toggleFile(file.name)}
          >
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#EF4444]" />
              <div className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <div className="w-2 h-2 rounded-full bg-[#10B981]" />
            </div>
            {file.collapsed ? <ChevronRight size={14} className="text-[#6B7280]" /> : <ChevronDown size={14} className="text-[#6B7280]" />}
            <FileCode2 size={13} className="text-[#7C3AED]" />
            <span className="text-xs font-mono text-[#D1D5DB] flex-1">{file.name}</span>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="text-[#10B981]">+{file.additions}</span>
              <span className="text-[#EF4444]">-{file.deletions}</span>
            </div>
            <button
              className="text-[10px] text-[#6B7280] hover:text-white flex items-center gap-1 ml-1 transition-colors"
              onClick={e => { e.stopPropagation(); }}
            >
              <ExternalLink size={11} /> View
            </button>
          </div>

          {/* Diff content */}
          <AnimatePresence>
            {!file.collapsed && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="overflow-x-auto">
                  {file.lines.map((line, idx) => {
                    const finding = findingForLine(line.findingId);
                    const isHighlighted = finding && activeFinding === finding.id;
                    const bgColor =
                      line.type === 'add'    ? 'rgba(16,185,129,0.08)'  :
                      line.type === 'remove' ? 'rgba(239,68,68,0.08)'   :
                      line.type === 'header' ? 'rgba(107,114,128,0.08)' :
                      'transparent';
                    const lineColor =
                      line.type === 'add'    ? '#10B981' :
                      line.type === 'remove' ? '#EF4444' :
                      line.type === 'header' ? '#6B7280' :
                      '#6B7280';
                    const textColor =
                      line.type === 'add'    ? '#6EE7B7' :
                      line.type === 'remove' ? '#FCA5A5' :
                      line.type === 'header' ? '#6B7280' :
                      '#9CA3AF';

                    return (
                      <div
                        key={idx}
                        className="group relative flex items-stretch min-w-0 hover:brightness-125 transition-all"
                        style={{
                          background: isHighlighted ? 'rgba(239,68,68,0.15)' : bgColor,
                          borderLeft: isHighlighted ? '2px solid #EF4444' : `2px solid transparent`,
                        }}
                      >
                        {/* Line type gutter */}
                        <div
                          className="w-5 flex items-center justify-center text-[11px] font-mono flex-shrink-0 select-none"
                          style={{ color: lineColor, opacity: 0.8 }}
                        >
                          {line.type === 'add' ? '+' : line.type === 'remove' ? '−' : line.type === 'header' ? '' : ' '}
                        </div>

                        {/* Line number */}
                        <div className="w-10 text-right text-[10px] font-mono text-[#374151] pr-3 flex-shrink-0 py-0.5 select-none">
                          {line.lineNo || ''}
                        </div>

                        {/* Code content */}
                        <div className="flex-1 px-2 py-0.5 font-mono text-xs overflow-x-auto whitespace-pre" style={{ color: textColor }}>
                          {line.content}
                        </div>

                        {/* Finding indicator */}
                        {finding && (
                          <button
                            className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => setActiveFinding(activeFinding === finding.id ? null : finding.id)}
                          >
                            <div
                              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold"
                              style={{
                                background: SEV_CFG[finding.severity].bg,
                                color: SEV_CFG[finding.severity].color,
                                border: `1px solid ${SEV_CFG[finding.severity].border}`,
                              }}
                            >
                              <AlertCircle size={9} />
                              {finding.severity}
                            </div>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inline finding tooltip */}
                <AnimatePresence>
                  {activeFinding && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-[#1F2937] p-4"
                      style={{ background: '#111827' }}
                    >
                      {(() => {
                        const f = findings.find(x => x.id === activeFinding);
                        if (!f) return null;
                        const cfg = SEV_CFG[f.severity];
                        const Icon = cfg.icon;
                        return (
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                              <Icon size={14} style={{ color: cfg.color }} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <SeverityBadge severity={f.severity} />
                                <span className="text-sm font-semibold text-[#F9FAFB]">{f.title}</span>
                              </div>
                              <p className="text-xs text-[#9CA3AF] leading-relaxed">{f.description}</p>
                            </div>
                            <button onClick={() => setActiveFinding(null)} className="text-[#4B5563] hover:text-white">
                              <X size={14} />
                            </button>
                          </div>
                        );
                      })()}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function FixPreviewModal({ findingId, onClose }: { findingId: string; onClose: () => void }) {
  const preview = FIX_PREVIEWS[findingId];
  const finding = mockPullRequests[0].findings.find(f => f.id === findingId);
  if (!preview || !finding) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="w-full max-w-3xl rounded-2xl border border-[#1F2937] bg-[#111827] overflow-hidden"
          style={{ boxShadow: '0 0 0 1px rgba(124,58,237,0.2), 0 32px 80px rgba(0,0,0,0.6)' }}
          onClick={e => e.stopPropagation()}
        >
          {/* Modal header */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-[#1F2937] bg-[#0D1117]">
            <div className="w-8 h-8 rounded-lg bg-[#7C3AED18] border border-[#7C3AED30] flex items-center justify-center">
              <Wand2 size={15} className="text-[#7C3AED]" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-[#F9FAFB]">AI-Generated Fix</div>
              <div className="text-[10px] text-[#6B7280]">{finding.title}</div>
            </div>
            <SeverityBadge severity={finding.severity} />
            <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-white hover:bg-[#1F2937] transition-colors">
              <X size={14} />
            </button>
          </div>

          {/* Side-by-side diff */}
          <div className="grid grid-cols-2 divide-x divide-[#1F2937]">
            {/* Before */}
            <div>
              <div className="px-4 py-2 bg-[#EF444408] border-b border-[#EF444420] flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                <span className="text-[10px] font-mono font-bold text-[#EF4444] tracking-wider">BEFORE</span>
              </div>
              <div className="p-4 font-mono text-xs">
                {preview.before.map((line, i) => (
                  <div key={i} className="flex items-start py-0.5">
                    <span className="w-4 text-[#EF4444] flex-shrink-0 select-none">−</span>
                    <span className="text-[#FCA5A5] whitespace-pre">{line}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* After */}
            <div>
              <div className="px-4 py-2 bg-[#10B98108] border-b border-[#10B98120] flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span className="text-[10px] font-mono font-bold text-[#10B981] tracking-wider">AFTER</span>
              </div>
              <div className="p-4 font-mono text-xs">
                {preview.after.map((line, i) => (
                  <div key={i} className="flex items-start py-0.5">
                    <span className="w-4 text-[#10B981] flex-shrink-0 select-none">{line ? '+' : ' '}</span>
                    <span className="text-[#6EE7B7] whitespace-pre">{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Explanation */}
          <div className="px-5 py-4 border-t border-[#1F2937] bg-[#0D1117]">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-md bg-[#7C3AED18] flex items-center justify-center flex-shrink-0">
                <Wand2 size={11} className="text-[#7C3AED]" />
              </div>
              <div>
                <div className="text-[10px] font-semibold text-[#7C3AED] mb-1">AI Explanation</div>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">{preview.explanation}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="px-5 py-3 border-t border-[#1F2937] flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors">
              <CheckCircle2 size={13} /> Apply Fix
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold border border-[#374151] text-[#9CA3AF] hover:bg-[#1F2937] transition-colors">
              <Copy size={13} /> Copy Patch
            </button>
            <button onClick={onClose} className="ml-auto px-4 py-2 rounded-lg text-sm text-[#6B7280] hover:text-white transition-colors">
              Dismiss
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── PAGE ────────────────────────────────────────────────────────
export default function PullRequestsPage() {
  const [selectedPRId, setSelectedPRId] = useState<string | null>(null);
  const [activeFixId, setActiveFixId] = useState<string | null>(null);
  const [tab, setTab] = useState<'diff' | 'findings'>('diff');

  const pr = selectedPRId ? mockPullRequests.find(p => p.id === selectedPRId) : null;

  if (pr) {
    // ── PR DETAIL VIEW ──
    const critCount = pr.findings.filter(f => f.severity === 'critical').length;
    const highCount = pr.findings.filter(f => f.severity === 'high').length;
    const riskColor = pr.riskScore >= 75 ? '#EF4444' : pr.riskScore >= 50 ? '#F59E0B' : '#10B981';

    return (
      <div className="max-w-[1600px] mx-auto">
        {/* Back + header */}
        <div className="flex items-center gap-3 mb-5">
          <button
            onClick={() => setSelectedPRId(null)}
            className="flex items-center gap-1.5 text-xs text-[#6B7280] hover:text-white transition-colors"
          >
            <ChevronLeft size={14} /> All PRs
          </button>
          <span className="text-[#374151]">/</span>
          <span className="text-xs font-mono text-[#6B7280]">#{pr.number}</span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5">
          {/* Main panel */}
          <div className="space-y-4">
            {/* PR meta */}
            <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-5"
              style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-[#7C3AED18] border border-[#7C3AED30] flex items-center justify-center flex-shrink-0">
                  <GitPullRequest size={16} className="text-[#7C3AED]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-base font-bold text-[#F9FAFB] mb-1">{pr.title}</h1>
                  <div className="flex items-center gap-3 text-xs text-[#6B7280] flex-wrap">
                    <span className="font-mono">{pr.author}</span>
                    <span>→</span>
                    <span className="font-mono text-[#7C3AED]">{pr.baseBranch}</span>
                    <span className="font-mono text-[#4B5563]">from {pr.branch}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="px-3 py-1.5 rounded-lg text-xs font-bold"
                    style={{ background: `${riskColor}15`, color: riskColor, border: `1px solid ${riskColor}30` }}
                  >
                    Risk {pr.riskScore}
                  </div>
                </div>
              </div>
              {/* Stats row */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Files changed', value: pr.filesChanged },
                  { label: 'Lines added',   value: `+${pr.linesAdded}`,   color: '#10B981' },
                  { label: 'Lines removed', value: `-${pr.linesRemoved}`, color: '#EF4444' },
                  { label: 'Findings',      value: pr.findings.length,    color: '#F59E0B' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="rounded-lg bg-[#0D1117] border border-[#1F2937] p-2.5">
                    <div className="text-[10px] text-[#6B7280] mb-1">{label}</div>
                    <div className="text-sm font-bold" style={{ color: color || '#F9FAFB' }}>{value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 bg-[#111827] border border-[#1F2937] rounded-xl p-1 w-fit">
              {(['diff', 'findings'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="relative px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors capitalize"
                  style={{ color: tab === t ? '#F9FAFB' : '#6B7280' }}
                >
                  {tab === t && (
                    <motion.div
                      layoutId="tab-pill"
                      className="absolute inset-0 rounded-lg bg-[#1F2937]"
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10">{t === 'diff' ? 'Code Diff' : `Findings (${pr.findings.length})`}</span>
                </button>
              ))}
            </div>

            {/* Tab content */}
            <AnimatePresence mode="wait">
              {tab === 'diff' ? (
                <motion.div key="diff" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <DiffViewer files={DIFF_FILES} findings={pr.findings} />
                </motion.div>
              ) : (
                <motion.div key="findings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {pr.findings.length === 0 ? (
                    <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-8 text-center">
                      <CheckCircle2 size={24} className="text-[#10B981] mx-auto mb-2" />
                      <p className="text-sm text-[#6B7280]">No findings — clean PR!</p>
                    </div>
                  ) : (
                    pr.findings.map(f => (
                      <FindingCard key={f.id} finding={f} onViewFix={setActiveFixId} />
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Risk summary */}
            <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-4" style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
              <div className="text-xs font-semibold text-[#F9FAFB] mb-3">Risk Summary</div>
              {critCount > 0 && (
                <div className="flex items-center gap-2 py-2 border-b border-[#1F2937]">
                  <AlertCircle size={13} className="text-[#EF4444]" />
                  <span className="text-xs text-[#EF4444] font-semibold flex-1">Critical</span>
                  <span className="text-xs font-bold text-[#EF4444]">{critCount}</span>
                </div>
              )}
              {highCount > 0 && (
                <div className="flex items-center gap-2 py-2 border-b border-[#1F2937]">
                  <AlertTriangle size={13} className="text-[#F97316]" />
                  <span className="text-xs text-[#F97316] font-semibold flex-1">High</span>
                  <span className="text-xs font-bold text-[#F97316]">{highCount}</span>
                </div>
              )}
              <div className="mt-3 p-2.5 rounded-lg bg-[#EF444408] border border-[#EF444420] text-xs text-[#FCA5A5]">
                ⛔ Merge blocked — resolve critical issues
              </div>
            </div>

            {/* Quick actions */}
            <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-4">
              <div className="text-xs font-semibold text-[#F9FAFB] mb-3">Actions</div>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors">
                  <Wand2 size={13} /> Apply All AI Fixes
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold border border-[#374151] text-[#9CA3AF] hover:bg-[#1F2937] transition-colors">
                  <Eye size={13} /> Request Review
                </button>
              </div>
            </div>

            {/* Finding quick list */}
            <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-4">
              <div className="text-xs font-semibold text-[#F9FAFB] mb-3">Findings</div>
              <div className="space-y-2">
                {pr.findings.map(f => {
                  const cfg = SEV_CFG[f.severity];
                  const Icon = cfg.icon;
                  return (
                    <div
                      key={f.id}
                      className="flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:bg-[#1F2937] transition-colors"
                      onClick={() => { setTab('findings'); }}
                    >
                      <Icon size={11} style={{ color: cfg.color }} />
                      <span className="text-[11px] text-[#9CA3AF] flex-1 truncate">{f.title}</span>
                      <SeverityBadge severity={f.severity} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Fix modal */}
        {activeFixId && <FixPreviewModal findingId={activeFixId} onClose={() => setActiveFixId(null)} />}
      </div>
    );
  }

  // ── PR LIST VIEW ──
  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-[#F9FAFB] flex items-center gap-2">
            <GitPullRequest size={18} className="text-[#7C3AED]" />
            Pull Requests
          </h1>
          <p className="text-xs text-[#6B7280] mt-0.5">AI-reviewed across all repositories</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#6B7280]">
          {mockPullRequests.length} total · {mockPullRequests.filter(p => p.status === 'reviewing').length} under review
        </div>
      </div>

      <div className="space-y-3">
        {mockPullRequests.map((pr, idx) => {
          const riskColor = pr.riskScore >= 75 ? '#EF4444' : pr.riskScore >= 50 ? '#F59E0B' : '#10B981';
          return (
            <motion.div
              key={pr.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07, duration: 0.4 }}
              whileHover={{ y: -1 }}
              onClick={() => setSelectedPRId(pr.id)}
              className="flex items-center gap-4 rounded-xl border border-[#1F2937] bg-[#111827] p-4 cursor-pointer hover:border-[#374151] transition-all duration-200 group"
              style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
            >
              <div className="w-9 h-9 rounded-xl bg-[#7C3AED18] border border-[#7C3AED30] flex items-center justify-center flex-shrink-0">
                <GitPullRequest size={16} className="text-[#7C3AED]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-[#4B5563]">#{pr.number}</span>
                  <span className="text-sm font-semibold text-[#D1D5DB] group-hover:text-white transition-colors truncate">{pr.title}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#6B7280]">
                  <span>{pr.author}</span>
                  <span className="font-mono">{pr.branch}</span>
                  <span className="text-[#4B5563]">{pr.repository}</span>
                  {pr.findings.length > 0 && (
                    <span className="text-[#EF4444] flex items-center gap-1">
                      <AlertCircle size={9} />{pr.findings.length} findings
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="text-right hidden sm:block">
                  <div className="text-[10px] text-[#6B7280] mb-0.5">Risk score</div>
                  <div className="text-sm font-bold" style={{ color: riskColor }}>{pr.riskScore}</div>
                </div>
                <ChevronRight size={14} className="text-[#4B5563] group-hover:text-[#7C3AED] transition-colors" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
