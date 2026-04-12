'use client';

import { UIMessage } from 'ai';
import { User, Bot, Loader2 } from 'lucide-react';

interface ChatMessageProps {
  message: UIMessage;
  isStreaming?: boolean;
}

export default function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser
            ? 'bg-blue-100 text-blue-600'
            : 'bg-purple-100 text-purple-600'
        }`}
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      {/* Message Content */}
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-none'
            : 'bg-gray-100 text-gray-800 rounded-bl-none'
        }`}
      >
        {message.parts.map((part, index) => {
          if (part.type === 'text') {
            return (
              <div
                key={index}
                className={`prose prose-sm max-w-none ${
                  isUser ? 'prose-invert' : ''
                }`}
              >
                {part.text.split('\n').map((line, i) => (
                  <p key={i} className="mb-1 last:mb-0">
                    {line}
                  </p>
                ))}
              </div>
            );
          }
          return null;
        })}

        {/* Streaming indicator */}
        {isStreaming && !isUser && (
          <div className="flex items-center gap-1 mt-2">
            <Loader2 size={12} className="animate-spin text-purple-500" />
            <span className="text-xs text-gray-500">Thinking...</span>
          </div>
        )}
      </div>
    </div>
  );
}
