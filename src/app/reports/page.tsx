'use client';
import { motion } from 'framer-motion';
import { BarChart3, Construction } from 'lucide-react';

export default function Page() {
  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="mb-6">
        <h1 className="text-lg font-bold text-[#F9FAFB] flex items-center gap-2">
          <BarChart3 size={18} className="text-[#10B981]" />
          Reports
        </h1>
        <p className="text-xs text-[#6B7280] mt-0.5">Vulnerability and review analytics reports</p>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-[#1F2937] bg-[#111827] p-12 flex flex-col items-center justify-center gap-4 text-center"
      >
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-[#10B98115] border border-[#10B98130]">
          <Construction size={28} className="text-[#10B981]" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#F9FAFB]">Analytics Reports</h2>
          <p className="text-sm text-[#6B7280] mt-1">Detailed charts and exportable reports — coming next.</p>
        </div>
      </motion.div>
    </div>
  );
}
