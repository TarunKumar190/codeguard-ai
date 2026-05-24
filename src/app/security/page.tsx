'use client';
import { motion } from 'framer-motion';
import { ShieldAlert, Construction } from 'lucide-react';

export default function Page() {
  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="mb-6">
        <h1 className="text-lg font-bold text-[#F9FAFB] flex items-center gap-2">
          <ShieldAlert size={18} className="text-[#EF4444]" />
          Security Overview
        </h1>
        <p className="text-xs text-[#6B7280] mt-0.5">Security posture, CVE tracking, and vulnerability management</p>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-[#1F2937] bg-[#111827] p-12 flex flex-col items-center justify-center gap-4 text-center"
      >
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-[#EF444415] border border-[#EF444430]">
          <Construction size={28} className="text-[#EF4444]" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#F9FAFB]">Security Command Center</h2>
          <p className="text-sm text-[#6B7280] mt-1">CVE database, OWASP coverage, secrets scanning — coming next.</p>
        </div>
      </motion.div>
    </div>
  );
}
