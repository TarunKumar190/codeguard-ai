'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, GitPullRequest, Bot, BarChart3,
  ShieldAlert, Settings, ChevronRight,
  Zap, Activity,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard',     href: '/dashboard',      icon: LayoutDashboard, badge: null },
  { label: 'Pull Requests', href: '/pull-requests',  icon: GitPullRequest,  badge: 7 },
  { label: 'AI Agents',     href: '/ai-agents',      icon: Bot,             badge: 2 },
  { label: 'Reports',       href: '/reports',         icon: BarChart3,       badge: null },
  { label: 'Security',      href: '/security',        icon: ShieldAlert,     badge: 3 },
  { label: 'Settings',      href: '/settings',        icon: Settings,        badge: null },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 64 : 240 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-screen overflow-hidden border-r border-[#1F2937] bg-[#0D1117] z-30 flex-shrink-0"
      style={{ boxShadow: '4px 0 24px rgba(0,0,0,0.4)' }}
    >
      {/* Ambient glow */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#7C3AED] to-transparent opacity-60" />

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-[#1F2937] flex-shrink-0">
        <div className="relative flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#10B981] rounded-full border-2 border-[#0D1117] animate-pulse" />
        </div>
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <span className="text-sm font-bold tracking-tight text-white">CodeGuard</span>
              <span className="text-sm font-bold tracking-tight text-[#7C3AED]"> AI</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live status badge */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-3 mt-3 mb-1"
          >
            <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#10B98111] border border-[#10B98122]">
              <Activity size={12} className="text-[#10B981]" />
              <span className="text-[10px] font-mono text-[#10B981] tracking-wider">AGENTS ACTIVE</span>
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
            >
              <Link href={item.href}>
                <div
                  className={`
                    group relative flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer
                    transition-all duration-200 overflow-hidden
                    ${isActive
                      ? 'bg-[#7C3AED1A] border border-[#7C3AED33] text-white'
                      : 'border border-transparent text-[#6B7280] hover:text-[#D1D5DB] hover:bg-[#1F2937]'
                    }
                  `}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#7C3AED] rounded-r"
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}

                  {/* Active glow bg */}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-[#7C3AED08] to-transparent" />
                  )}

                  <Icon
                    size={18}
                    className={`flex-shrink-0 transition-colors ${isActive ? 'text-[#7C3AED]' : 'text-current'}`}
                  />

                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="text-sm font-medium whitespace-nowrap flex-1"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Badge */}
                  {item.badge && !isCollapsed && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#EF444422] text-[#EF4444] border border-[#EF444433]"
                    >
                      {item.badge}
                    </motion.span>
                  )}

                  {/* Collapsed badge dot */}
                  {item.badge && isCollapsed && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EF4444]" />
                  )}

                  {/* Hover tooltip when collapsed */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#1F2937] border border-[#374151] rounded-lg text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg">
                      {item.label}
                    </div>
                  )}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="flex-shrink-0 border-t border-[#1F2937] p-3 space-y-2">
        {/* User */}
        <div className={`flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#1F2937] cursor-pointer transition-colors ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex-shrink-0 flex items-center justify-center text-xs font-bold text-white">
            A
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="overflow-hidden flex-1 min-w-0"
              >
                <div className="text-xs font-medium text-white truncate">alex.chen</div>
                <div className="text-[10px] text-[#6B7280]">Pro Plan</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Toggle */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[#6B7280] hover:text-white hover:bg-[#1F2937] transition-all duration-200 group"
        >
          <motion.div animate={{ rotate: isCollapsed ? 0 : 180 }} transition={{ duration: 0.3 }}>
            <ChevronRight size={16} />
          </motion.div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs whitespace-nowrap"
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
