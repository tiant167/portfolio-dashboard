'use client';

import { useState } from 'react';
import { UIMessage } from 'ai';
import { User, Bot, Loader2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
  message: UIMessage;
  isStreaming?: boolean;
}

export default function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const [showReasoning, setShowReasoning] = useState(false);

  // Extract reasoning and text parts
  const reasoningParts = message.parts.filter((part) => part.type === 'reasoning');
  const textParts = message.parts.filter((part) => part.type === 'text');
  const hasReasoning = reasoningParts.length > 0;
  const reasoningText = reasoningParts.map((p) => ('text' in p ? p.text : '')).join('');

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser
            ? 'bg-slate-200 text-slate-700'
            : 'bg-slate-100 text-slate-600'
        }`}
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      {/* Message Content */}
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-slate-700 text-white rounded-br-none'
            : 'bg-gray-100 text-gray-800 rounded-bl-none'
        }`}
      >
        {/* Reasoning / Thinking Section */}
        {hasReasoning && (
          <div className="mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
            <button
              onClick={() => setShowReasoning(!showReasoning)}
              className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-700 transition-colors"
            >
              <Sparkles size={14} />
              <span>Thinking process</span>
              {showReasoning ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showReasoning && (
              <div className="mt-2 p-2 bg-slate-50 dark:bg-slate-900/20 rounded text-xs text-gray-600 dark:text-gray-400 font-mono whitespace-pre-wrap">
                {reasoningText}
              </div>
            )}
          </div>
        )}

        {/* Streaming Thinking Indicator */}
        {isStreaming && !isUser && !hasReasoning && (
          <div className="flex items-center gap-2 mb-2 text-slate-600">
            <Sparkles size={14} className="animate-pulse" />
            <span className="text-xs font-medium">Thinking...</span>
            <Loader2 size={12} className="animate-spin" />
          </div>
        )}

        {/* Text Content with Markdown */}
        {textParts.map((part, index) => {
          if (part.type === 'text') {
            return (
              <div
                key={index}
                className={`prose prose-sm max-w-none ${
                  isUser ? 'prose-invert' : 'prose-gray'
                }`}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    // Override default elements for better styling
                    h1: ({ children }) => <h1 className="text-lg font-bold mt-4 mb-2">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-base font-semibold mt-3 mb-2">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-sm font-semibold mt-2 mb-1">{children}</h3>,
                    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="text-sm">{children}</li>,
                    code: ({ children, className }) => {
                      const isInline = !className;
                      return isInline ? (
                        <code className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs font-mono">
                          {children}
                        </code>
                      ) : (
                        <pre className="p-2 bg-gray-800 text-gray-100 rounded-lg overflow-x-auto text-xs my-2">
                          <code>{children}</code>
                        </pre>
                      );
                    },
                    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                    em: ({ children }) => <em className="italic">{children}</em>,
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-slate-400 pl-3 italic text-gray-600 dark:text-gray-400 my-2">
                        {children}
                      </blockquote>
                    ),
                    a: ({ children, href }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {children}
                      </a>
                    ),
                  }}
                >
                  {part.text}
                </ReactMarkdown>
              </div>
            );
          }
          return null;
        })}

        {/* Streaming text indicator */}
        {isStreaming && !isUser && textParts.length === 0 && (
          <div className="flex items-center gap-1 mt-2">
            <Loader2 size={12} className="animate-spin text-slate-600" />
            <span className="text-xs text-gray-500">Generating response...</span>
          </div>
        )}
      </div>
    </div>
  );
}
