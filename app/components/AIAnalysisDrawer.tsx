'use client';

import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { X, Send, Loader2, Sparkles, Bot } from 'lucide-react';
import ChatMessage from './ChatMessage';
import { PortfolioData } from '@/app/types/ai';

interface AIAnalysisDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  portfolio: PortfolioData;
}

export default function AIAnalysisDrawer({
  isOpen,
  onClose,
  portfolio,
}: AIAnalysisDrawerProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  const [hasTriggeredAnalysis, setHasTriggeredAnalysis] = useState(false);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/analysis',
    }),
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Focus input when drawer opens
  useEffect(() => {
    if (isOpen && inputRef.current && status === 'ready') {
      inputRef.current.focus();
    }
  }, [isOpen, status]);

  // Trigger initial analysis when drawer opens
  useEffect(() => {
    if (isOpen && !hasTriggeredAnalysis && messages.length === 0) {
      setHasTriggeredAnalysis(true);
      // Send initial message with portfolio data
      sendMessage(
        { text: 'Please analyze my portfolio.' },
        {
          body: {
            portfolio,
          },
        }
      );
    }
  }, [isOpen, hasTriggeredAnalysis, messages.length, portfolio, sendMessage]);

  // Reset input when drawer closes
  useEffect(() => {
    if (!isOpen) {
      setInput('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && status === 'ready') {
      sendMessage(
        { text: input.trim() },
        {
          body: {
            portfolio,
          },
        }
      );
      setInput('');
    }
  };

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isLoading = status === 'submitted' || status === 'streaming';

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={handleBackdropClick}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full z-50 bg-white dark:bg-gray-900 shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } w-full sm:w-[600px] max-w-full flex flex-col`}
        role="dialog"
        aria-modal="true"
        aria-label="AI Portfolio Analysis"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                AI Portfolio Analysis
              </h2>
              <p className="text-sm text-white/80">
                Powered by Gemini + Reddit Insights
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Close drawer"
          >
            <X size={24} className="text-white" />
          </button>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50 dark:bg-gray-950">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              <p className="font-medium">An error occurred</p>
              <p className="text-sm">
                {error.message || 'Failed to generate analysis. Please try again.'}
              </p>
            </div>
          )}

          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isStreaming={
                isLoading && message.role === 'assistant' && message === messages[messages.length - 1]
              }
            />
          ))}

          {/* Initial thinking state - show AI is preparing response */}
          {messages.length === 0 && status === 'submitted' && (
            <div className="flex gap-3 flex-row">
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-600">
                <Bot size={16} />
              </div>
              <div className="max-w-[85%] rounded-2xl px-4 py-3 bg-gray-100 text-gray-800 rounded-bl-none">
                <div className="flex items-center gap-2 mb-2 text-slate-600">
                  <Sparkles size={14} className="animate-pulse" />
                  <span className="text-xs font-medium">Analyzing market data...</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Fetching Reddit discussions and preparing insights</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a follow-up question..."
              disabled={isLoading}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-4 py-3 rounded-xl bg-slate-800 text-white font-medium hover:shadow-lg hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Analysis based on Reddit discussions from the last 24 hours
          </p>
        </div>
      </div>
    </>
  );
}
