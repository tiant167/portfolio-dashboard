'use client';

import { Sparkles } from 'lucide-react';

interface AIAnalysisButtonProps {
  onClick: () => void;
}

export default function AIAnalysisButton({ onClick }: AIAnalysisButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center group"
      aria-label="AI Portfolio Analysis"
    >
      <Sparkles
        size={24}
        className="group-hover:animate-pulse"
      />

      {/* Pulse animation ring */}
      <span className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 animate-ping opacity-20" />
    </button>
  );
}
