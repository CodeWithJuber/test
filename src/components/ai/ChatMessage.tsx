'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  locale: string;
}

const rtlLocales = ['ar', 'ur'];

export function ChatMessage({ role, content, locale }: ChatMessageProps) {
  const isRtl = rtlLocales.some((code) => locale.startsWith(code));

  return (
    <div
      className={cn(
        'flex w-full',
        role === 'user' ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'max-w-[92%] rounded-2xl px-4 py-3 shadow-sm',
          role === 'user'
            ? 'bg-emerald-500 text-white rounded-br-md'
            : 'bg-surface-100 text-surface-900 dark:bg-surface-800 dark:text-white rounded-bl-md'
        )}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        {role === 'assistant' ? (
          <div
            className={cn(
              'prose prose-sm max-w-none prose-headings:text-surface-900 prose-p:text-surface-900 prose-li:text-surface-900',
              'dark:prose-invert dark:prose-headings:text-white',
              'prose-h1:text-base prose-h2:text-base prose-h3:text-sm prose-p:leading-relaxed',
              'prose-ul:list-disc prose-ol:list-decimal',
              'prose-strong:text-emerald-700 dark:prose-strong:text-emerald-300'
            )}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
        ) : (
          <p className="text-sm leading-relaxed" dir={isRtl ? 'rtl' : 'ltr'}>
            {content}
          </p>
        )}
      </div>
    </div>
  );
}

