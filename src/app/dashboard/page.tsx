'use client';

import {
  GitPullRequest, ShieldAlert, CheckCircle2, AlertTriangle, Zap,
} from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import LiveTimeline from '@/components/dashboard/LiveTimeline';
import AgentCards from '@/components/dashboard/AgentCards';
import RiskPanel from '@/components/dashboard/RiskPanel';
import PRPanel from '@/components/dashboard/PRPanel';
import VulnChart from '@/components/dashboard/VulnChart';

export default function DashboardPage() {
  return (
    <div className="max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#F9FAFB] flex items-center gap-2">
            <Zap size={20} className="text-[#7C3AED]" />
            Dashboard
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Real-time AI code analysis · acme-corp/api-gateway
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED12] border border-[#7C3AED30] text-xs font-semibold text-[#9D5CF6]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-pulse" />
            PR #247 Active
          </div>
        </div>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Open PRs"        value={26}    sub="across 4 repos"      icon={GitPullRequest} color="#7C3AED" trend="up"   trendValue="+4 this week" delay={0}    />
        <StatCard label="Critical Issues" value={8}     sub="need immediate fix"  icon={ShieldAlert}    color="#EF4444" trend="down" trendValue="-2 resolved" delay={0.06} />
        <StatCard label="PRs Reviewed"    value={143}   sub="this month"          icon={CheckCircle2}   color="#10B981" trend="up"   trendValue="+18% vs last" delay={0.12} />
        <StatCard label="Avg Risk Score"  value="68"    sub="moderate risk"       icon={AlertTriangle}  color="#F59E0B" trend="down" trendValue="-12 pts"     delay={0.18} />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        {/* Left column */}
        <div className="space-y-6">
          <PRPanel />
          <VulnChart />
          <LiveTimeline />
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <RiskPanel />
          <AgentCards />
        </div>
      </div>
    </div>
  );
}
