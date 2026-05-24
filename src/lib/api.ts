// src/lib/api.ts
import {
  mockRepositories,
  mockPullRequests,
  mockAgents,
  mockRiskMetrics,
  mockVulnerabilityTrend,
  mockActivityFeed,
} from '@/mock';
import type {
  Repository,
  PullRequest,
  AIAgent,
  RiskMetrics,
  ActivityEntry,
} from '@/types';

// Simulate network delay for mock responses
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const USE_MOCKS = !process.env.NEXT_PUBLIC_API_URL; // Use mocks if no API URL is set

async function fetcher<T>(endpoint: string, mockFallback: T): Promise<T> {
  if (USE_MOCKS) {
    // Simulate network delay (e.g., 600-1200ms) to show off skeletons
    await delay(600 + Math.random() * 600);
    return mockFallback;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export const api = {
  getRepositories: () => fetcher<Repository[]>('/api/repositories', mockRepositories),
  getPullRequests: () => fetcher<PullRequest[]>('/api/pull-requests', mockPullRequests),
  getPullRequest: (id: string) => fetcher<PullRequest>(`/api/pull-requests/${id}`, mockPullRequests.find(pr => pr.id === id)!),
  getAgents: () => fetcher<AIAgent[]>('/api/agents', mockAgents),
  getRiskMetrics: () => fetcher<RiskMetrics>('/api/risk-metrics', mockRiskMetrics),
  getVulnTrend: () => fetcher<any[]>('/api/vulnerabilities/trend', mockVulnerabilityTrend),
  getActivity: () => fetcher<ActivityEntry[]>('/api/activity', mockActivityFeed),
};

// Custom SWR fetcher wrapper to work with our API client object
export const swrFetcher = (key: keyof typeof api) => api[key]();
