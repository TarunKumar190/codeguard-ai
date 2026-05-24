// src/types/index.ts

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type AgentStatus = 'idle' | 'scanning' | 'complete' | 'error';
export type PRStatus = 'open' | 'reviewing' | 'approved' | 'changes_requested' | 'merged';

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: number;
}

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  author: string;
  avatarUrl: string;
  branch: string;
  baseBranch: string;
  status: PRStatus;
  riskScore: number;
  linesAdded: number;
  linesRemoved: number;
  filesChanged: number;
  createdAt: string;
  updatedAt: string;
  repository: string;
  findings: Finding[];
}

export interface Finding {
  id: string;
  agentId: string;
  severity: Severity;
  title: string;
  description: string;
  file: string;
  line: number;
  fix?: string;
  codeSnippet?: string;
}

export interface AIAgent {
  id: string;
  name: string;
  type: 'security' | 'performance' | 'maintainability' | 'test' | 'risk';
  status: AgentStatus;
  findings: number;
  criticalFindings: number;
  lastRun: string;
  description: string;
  icon: string;
  color: string;
}

export interface RiskMetrics {
  overall: number;
  security: number;
  performance: number;
  maintainability: number;
  deploymentRisk: number;
}

export interface ActivityEntry {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
  agent?: string;
}

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  language: string;
  openPRs: number;
  lastSync: string;
}
