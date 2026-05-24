// src/mock/index.ts
import type { PullRequest, AIAgent, ActivityEntry, RiskMetrics, Repository } from '@/types';

export const mockRepositories: Repository[] = [
  { id: '1', name: 'api-gateway', fullName: 'acme-corp/api-gateway', language: 'TypeScript', openPRs: 7, lastSync: '2m ago' },
  { id: '2', name: 'auth-service', fullName: 'acme-corp/auth-service', language: 'Go', openPRs: 3, lastSync: '5m ago' },
  { id: '3', name: 'frontend-app', fullName: 'acme-corp/frontend-app', language: 'TypeScript', openPRs: 12, lastSync: '1m ago' },
  { id: '4', name: 'data-pipeline', fullName: 'acme-corp/data-pipeline', language: 'Python', openPRs: 4, lastSync: '8m ago' },
];

export const mockPullRequests: PullRequest[] = [
  {
    id: 'pr-1', number: 247,
    title: 'feat: Add OAuth2 token refresh mechanism',
    author: 'alex.chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    branch: 'feat/oauth2-refresh', baseBranch: 'main',
    status: 'reviewing', riskScore: 87,
    linesAdded: 342, linesRemoved: 89, filesChanged: 12,
    createdAt: '2026-05-24T08:00:00Z', updatedAt: '2026-05-24T10:30:00Z',
    repository: 'acme-corp/auth-service',
    findings: [
      { id: 'f1', agentId: 'security', severity: 'critical', title: 'SQL Injection Vulnerability', description: 'Unsanitized user input directly interpolated into SQL query', file: 'src/db/userQueries.ts', line: 47, fix: 'Use parameterized queries', codeSnippet: 'db.query(`SELECT * FROM users WHERE id = ${userId}`)' },
      { id: 'f2', agentId: 'security', severity: 'high', title: 'JWT Secret Hardcoded', description: 'JWT signing secret found in source code', file: 'src/auth/tokenService.ts', line: 12, fix: 'Move to environment variable', codeSnippet: 'const SECRET = "super-secret-key-123"' },
      { id: 'f3', agentId: 'performance', severity: 'medium', title: 'N+1 Query Detected', description: 'Loop contains synchronous database call', file: 'src/handlers/userHandler.ts', line: 83, fix: 'Batch query with Promise.all' },
    ],
  },
  {
    id: 'pr-2', number: 246,
    title: 'fix: Resolve race condition in payment processing',
    author: 'sarah.kim', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    branch: 'fix/payment-race-condition', baseBranch: 'main',
    status: 'changes_requested', riskScore: 64,
    linesAdded: 156, linesRemoved: 201, filesChanged: 7,
    createdAt: '2026-05-23T14:00:00Z', updatedAt: '2026-05-24T09:15:00Z',
    repository: 'acme-corp/api-gateway',
    findings: [
      { id: 'f4', agentId: 'risk', severity: 'high', title: 'Missing Error Boundary', description: 'Async operation lacks proper error handling', file: 'src/payment/processor.ts', line: 134 },
      { id: 'f5', agentId: 'test', severity: 'medium', title: 'No Unit Tests', description: 'New payment logic has 0% test coverage', file: 'src/payment/processor.ts', line: 1 },
    ],
  },
  {
    id: 'pr-3', number: 245,
    title: 'refactor: Migrate to Prisma ORM',
    author: 'mike.torres', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike',
    branch: 'refactor/prisma-migration', baseBranch: 'main',
    status: 'approved', riskScore: 23,
    linesAdded: 892, linesRemoved: 1204, filesChanged: 34,
    createdAt: '2026-05-22T10:00:00Z', updatedAt: '2026-05-24T08:00:00Z',
    repository: 'acme-corp/api-gateway',
    findings: [],
  },
  {
    id: 'pr-4', number: 244,
    title: 'feat: Real-time notifications via WebSocket',
    author: 'priya.patel', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
    branch: 'feat/ws-notifications', baseBranch: 'develop',
    status: 'open', riskScore: 45,
    linesAdded: 267, linesRemoved: 43, filesChanged: 9,
    createdAt: '2026-05-24T06:00:00Z', updatedAt: '2026-05-24T06:30:00Z',
    repository: 'acme-corp/frontend-app',
    findings: [
      { id: 'f6', agentId: 'security', severity: 'medium', title: 'Missing CORS Validation', description: 'WebSocket upgrade lacks origin validation', file: 'src/ws/server.ts', line: 28 },
    ],
  },
];

export const mockAgents: AIAgent[] = [
  { id: 'security', name: 'Security Agent', type: 'security', status: 'scanning', findings: 14, criticalFindings: 3, lastRun: 'Active now', description: 'Scans for OWASP Top 10, CVEs, secrets, and injection vulnerabilities', icon: 'Shield', color: '#EF4444' },
  { id: 'performance', name: 'Performance Agent', type: 'performance', status: 'complete', findings: 7, criticalFindings: 0, lastRun: '2m ago', description: 'Detects N+1 queries, memory leaks, blocking I/O, and bundle bloat', icon: 'Zap', color: '#F59E0B' },
  { id: 'maintainability', name: 'Quality Agent', type: 'maintainability', status: 'complete', findings: 11, criticalFindings: 1, lastRun: '2m ago', description: 'Analyzes complexity, duplication, naming, and architecture patterns', icon: 'GitBranch', color: '#7C3AED' },
  { id: 'test', name: 'Test Agent', type: 'test', status: 'idle', findings: 5, criticalFindings: 0, lastRun: '8m ago', description: 'Evaluates test coverage, missing edge cases, and flaky test patterns', icon: 'FlaskConical', color: '#06B6D4' },
  { id: 'risk', name: 'Risk Agent', type: 'risk', status: 'scanning', findings: 3, criticalFindings: 2, lastRun: 'Active now', description: 'Predicts deployment risk, change impact, and rollback probability', icon: 'AlertTriangle', color: '#F97316' },
];

export const mockRiskMetrics: RiskMetrics = {
  overall: 68,
  security: 82,
  performance: 45,
  maintainability: 71,
  deploymentRisk: 64,
};

export const mockActivityFeed: ActivityEntry[] = [
  { id: 'a1', type: 'success', message: 'Repository cloned successfully', timestamp: '10:31:02', agent: 'Core' },
  { id: 'a2', type: 'info', message: 'Parsing dependency graph (247 nodes)...', timestamp: '10:31:05', agent: 'Core' },
  { id: 'a3', type: 'success', message: 'Dependency graph constructed', timestamp: '10:31:08', agent: 'Core' },
  { id: 'a4', type: 'info', message: 'Security Agent initialized', timestamp: '10:31:09', agent: 'Security' },
  { id: 'a5', type: 'info', message: 'Running OWASP Top 10 analysis...', timestamp: '10:31:12', agent: 'Security' },
  { id: 'a6', type: 'error', message: 'CRITICAL: SQL Injection detected in userQueries.ts:47', timestamp: '10:31:15', agent: 'Security' },
  { id: 'a7', type: 'warning', message: 'HIGH: JWT secret hardcoded in tokenService.ts:12', timestamp: '10:31:16', agent: 'Security' },
  { id: 'a8', type: 'info', message: 'Performance Agent analyzing query patterns...', timestamp: '10:31:18', agent: 'Performance' },
  { id: 'a9', type: 'warning', message: 'N+1 query detected in userHandler.ts:83', timestamp: '10:31:22', agent: 'Performance' },
  { id: 'a10', type: 'success', message: 'Generating automated patches...', timestamp: '10:31:25', agent: 'Core' },
  { id: 'a11', type: 'success', message: 'Safe patch generated for SQL injection', timestamp: '10:31:28', agent: 'Security' },
  { id: 'a12', type: 'info', message: 'Risk Agent computing deployment probability...', timestamp: '10:31:30', agent: 'Risk' },
];

export const mockVulnerabilityTrend = [
  { date: 'May 18', critical: 5, high: 12, medium: 23, low: 34 },
  { date: 'May 19', critical: 3, high: 9, medium: 19, low: 28 },
  { date: 'May 20', critical: 7, high: 14, medium: 21, low: 31 },
  { date: 'May 21', critical: 4, high: 10, medium: 18, low: 26 },
  { date: 'May 22', critical: 6, high: 11, medium: 22, low: 29 },
  { date: 'May 23', critical: 2, high: 8, medium: 16, low: 24 },
  { date: 'May 24', critical: 3, high: 9, medium: 14, low: 21 },
];

export const mockReviewCompletion = [
  { date: 'May 18', reviewed: 8, total: 12 },
  { date: 'May 19', reviewed: 11, total: 14 },
  { date: 'May 20', reviewed: 7, total: 9 },
  { date: 'May 21', reviewed: 15, total: 18 },
  { date: 'May 22', reviewed: 13, total: 16 },
  { date: 'May 23', reviewed: 9, total: 11 },
  { date: 'May 24', reviewed: 6, total: 10 },
];
