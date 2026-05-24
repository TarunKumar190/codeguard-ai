'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Bell, RefreshCw, ChevronDown, GitFork,
  CheckCircle2, Menu, X, Zap,
} from 'lucide-react';
import useSWR from 'swr';
import { api, swrFetcher } from '@/lib/api';

interface NavbarProps {
  onMenuClick: () => void;
  isMobile: boolean;
}

export default function Navbar({ onMenuClick, isMobile }: NavbarProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [repoDropdownOpen, setRepoDropdownOpen] = useState(false);
  const [activeRepoId, setActiveRepoId] = useState('1');

  const { data: repositories, isLoading } = useSWR('getRepositories', swrFetcher);

  const activeRepo = repositories?.find(r => r.id === activeRepoId) || (repositories?.[0] ?? null);

  return (
    <header className="h-[56px] flex items-center justify-between px-4 lg:px-6 border-b border-[#1F2937] bg-[#0D1117] sticky top-0 z-40 backdrop-blur-md bg-opacity-80">
      
      {/* Left section */}
      <div className="flex items-center gap-4">
        {isMobile && (
          <button
            onClick={onMenuClick}
            className="p-1.5 -ml-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937] transition-colors"
          >
            <Menu size={20} />
          </button>
        )}

        {/* Repository selector */}
        <div className="relative">
          <button
            onClick={() => setRepoDropdownOpen(!repoDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#1F2937] hover:border-[#374151] hover:bg-[#1F293740] transition-all group h-8"
          >
            <GitFork size={14} className="text-[#7C3AED] group-hover:text-[#9D5CF6] transition-colors" />
            <span className="text-[13px] font-medium text-[#D1D5DB] group-hover:text-white transition-colors">
              {isLoading ? 'Loading...' : activeRepo?.name || 'Select Repo'}
            </span>
            <ChevronDown size={14} className="text-[#6B7280]" />
          </button>

          <AnimatePresence>
            {repoDropdownOpen && repositories && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 mt-2 w-64 rounded-xl border border-[#1F2937] bg-[#111827] shadow-2xl overflow-hidden py-1 z-50"
              >
                <div className="px-3 py-2 border-b border-[#1F2937]">
                  <span className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-wider">Your Repositories</span>
                </div>
                {repositories.map(repo => (
                  <button
                    key={repo.id}
                    onClick={() => { setActiveRepoId(repo.id); setRepoDropdownOpen(false); }}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#1F2937] transition-colors text-left group"
                  >
                    <div className="flex items-center gap-2">
                      <GitFork size={14} className={repo.id === activeRepoId ? 'text-[#7C3AED]' : 'text-[#4B5563] group-hover:text-[#D1D5DB]'} />
                      <span className={`text-[13px] ${repo.id === activeRepoId ? 'font-medium text-white' : 'text-[#D1D5DB]'}`}>
                        {repo.name}
                      </span>
                    </div>
                    {repo.id === activeRepoId && <CheckCircle2 size={14} className="text-[#10B981]" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Middle section (Search) - Hidden on mobile, centered on desktop */}
      {!isMobile && (
        <div className="flex-1 max-w-md mx-4">
          <div className="relative group">
            <div className={`absolute inset-0 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] rounded-lg blur opacity-0 transition-opacity duration-300 ${isSearchFocused ? 'opacity-20' : 'group-hover:opacity-10'}`} />
            <div className={`relative flex items-center h-9 w-full rounded-lg bg-[#0D1117] border transition-colors ${isSearchFocused ? 'border-[#7C3AED]' : 'border-[#1F2937] group-hover:border-[#374151]'}`}>
              <Search size={14} className={`ml-3 mr-2 transition-colors ${isSearchFocused ? 'text-[#7C3AED]' : 'text-[#6B7280]'}`} />
              <input
                type="text"
                placeholder="Search PRs, agents, findings..."
                className="w-full bg-transparent border-none focus:ring-0 text-[13px] text-white placeholder-[#4B5563] px-0 h-full"
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
              />
              <div className="flex items-center gap-1 pr-2">
                <span className="text-[10px] font-mono text-[#4B5563] border border-[#1F2937] rounded px-1.5 py-0.5">⌘</span>
                <span className="text-[10px] font-mono text-[#4B5563] border border-[#1F2937] rounded px-1.5 py-0.5">K</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Right section */}
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden sm:flex items-center gap-2 text-[11px] font-medium text-[#6B7280] bg-[#111827] border border-[#1F2937] rounded-full px-3 py-1.5">
          <RefreshCw size={12} className={isLoading ? 'animate-spin text-[#7C3AED]' : ''} />
          {isLoading ? 'Syncing...' : 'Synced 2m ago'}
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#10B98130] bg-[#10B98110]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
          <span className="hidden sm:inline text-[10px] font-bold text-[#10B981] tracking-wide">CONNECTED</span>
        </div>

        <button className="relative p-1.5 rounded-full text-[#9CA3AF] hover:text-white hover:bg-[#1F2937] transition-all duration-200 group">
          <Bell size={18} className="group-hover:rotate-12 transition-transform" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#EF4444] rounded-full border-2 border-[#0D1117]" />
        </button>

        {isMobile && (
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
            A
          </div>
        )}
      </div>

    </header>
  );
}
