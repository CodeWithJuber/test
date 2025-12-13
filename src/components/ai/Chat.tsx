'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownCircle,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';

import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';
import { ChatMessage } from './ChatMessage';
import { ChatToolbar, QuickPrompt } from './ChatToolbar';

interface ChatProps {
  locale: string;
  className?: string;
  quickPrompts: QuickPrompt[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const REQUEST_TIMEOUT = 25000;

export function Chat({ locale, className, quickPrompts }: ChatProps) {
  const { t } = useTranslations(locale);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNewMessages, setShowNewMessages] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [lastPrompt, setLastPrompt] = useState<{ content: string; mode: 'chat' | 'dua' } | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortReasonRef = useRef<'timeout' | 'user' | null>(null);
  const previousCount = useRef(0);

  const hasMessages = messages.length > 0;

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: 'end' });
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const atBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight < 120;
      setAutoScroll(atBottom);
      if (atBottom) {
        setShowNewMessages(false);
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      controllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const newMessageArrived = messages.length > previousCount.current;
    if (autoScroll) {
      scrollToBottom(messages.length ? 'smooth' : 'auto');
    } else if (newMessageArrived) {
      setShowNewMessages(true);
    }
    previousCount.current = messages.length;
  }, [messages, autoScroll]);

  const sendMessage = async (content: string, mode: 'chat' | 'dua' = 'chat') => {
    const trimmed = content.trim();
    if (!trimmed || isLoading) return;

    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'user', content: trimmed }]);
    setInput('');
    setIsLoading(true);
    setError(null);
    setLastPrompt({ content: trimmed, mode });
    setShowNewMessages(false);

    if (controllerRef.current) {
      controllerRef.current.abort();
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    abortReasonRef.current = null;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      abortReasonRef.current = 'timeout';
      controller.abort();
    }, REQUEST_TIMEOUT);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            ...messages.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: trimmed },
          ],
          mode,
          locale,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('request_failed');
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            data.content ||
            t('ai.errorMessage', 'I apologize, but I was unable to generate a response.'),
        },
      ]);
    } catch (err) {
      if ((err as DOMException).name === 'AbortError') {
        if (abortReasonRef.current === 'timeout') {
          setError(t('ai.timeout', 'Request timed out. Please try again.'));
        } else if (abortReasonRef.current === 'user') {
          setError(t('ai.cancelled', 'Generation stopped.'));
        }
      } else {
        setError(t('ai.genericError', 'Something went wrong. Please try again.'));
      }
    } finally {
      setIsLoading(false);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      abortReasonRef.current = null;
      controllerRef.current = null;
    }
  };

  const handleRetry = () => {
    if (lastPrompt) {
      sendMessage(lastPrompt.content, lastPrompt.mode);
    }
  };

  const handleStop = () => {
    if (controllerRef.current) {
      abortReasonRef.current = 'user';
      controllerRef.current.abort();
    }
  };

  const emptyState = (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <Sparkles className="mb-3 h-10 w-10 text-emerald-400" />
      <p className="mb-4 text-sm text-surface-500 dark:text-surface-400">{t('ai.subtitle')}</p>
      <ChatToolbar quickPrompts={quickPrompts} onSelect={(item) => sendMessage(item.prompt, item.mode)} />
    </div>
  );

  return (
    <div className={cn('card flex h-[520px] flex-col overflow-hidden', className)}>
      <div className="mb-4 flex items-center gap-3 border-b border-surface-200 pb-4 dark:border-surface-700">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-surface-900 dark:text-white">{t('ai.title')}</h3>
          <p className="text-sm text-surface-500 dark:text-surface-400">{t('ai.subtitle')}</p>
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <div
          ref={scrollRef}
          className="scrollbar-thin h-full space-y-4 overflow-y-auto pe-1 pb-28 pr-2"
        >
          {hasMessages ? (
            <>
              {messages.map((message) => (
                <ChatMessage key={message.id} role={message.role} content={message.content} locale={locale} />
              ))}
              {isLoading && (
                <div className="flex w-full justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-surface-100 px-4 py-3 text-sm text-surface-600 dark:bg-surface-800 dark:text-surface-300">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                    <span>{t('ai.typing')}</span>
                  </div>
                </div>
              )}
              {error && (
                <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
                  <RefreshCw className="h-4 w-4" />
                  <span className="flex-1">{error}</span>
                  {lastPrompt && (
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-emerald-600"
                    >
                      {t('errors.tryAgain')}
                    </button>
                  )}
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          ) : (
            emptyState
          )}
        </div>

        {showNewMessages && (
          <button
            type="button"
            onClick={() => {
              setAutoScroll(true);
              setShowNewMessages(false);
              scrollToBottom();
            }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 rounded-full bg-surface-900 px-4 py-2 text-xs font-medium text-white shadow-lg ring-2 ring-emerald-400/70"
          >
            <div className="flex items-center gap-2">
              <ArrowDownCircle className="h-4 w-4" />
              <span>{t('ai.newMessages')}</span>
            </div>
          </button>
        )}
      </div>

      <div className="sticky bottom-0 left-0 right-0 mt-3 space-y-3 border-t border-surface-200 bg-white pb-[env(safe-area-inset-bottom)] pt-3 shadow-[0_-8px_24px_-18px_rgba(0,0,0,0.2)] dark:border-surface-700 dark:bg-surface-900">
        <ChatToolbar
          quickPrompts={quickPrompts}
          onSelect={(item) => sendMessage(item.prompt, item.mode)}
          disabled={isLoading}
          className="pt-1"
        />

        <div className="flex items-end gap-2">
          {isLoading ? (
            <button
              type="button"
              onClick={handleStop}
              className="flex items-center gap-2 rounded-lg border border-surface-200 px-3 py-2 text-xs font-semibold text-surface-700 transition hover:bg-surface-100 dark:border-surface-700 dark:text-surface-200 dark:hover:bg-surface-800"
            >
              <XCircle className="h-4 w-4 text-amber-500" />
              <span>{t('ai.stop')}</span>
            </button>
          ) : null}

          <div className="relative flex-1">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={t('ai.placeholder')}
              className="min-h-[44px] w-full resize-none rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-sm shadow-inner outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-surface-700 dark:bg-surface-800 dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="flex h-[44px] items-center justify-center rounded-xl bg-emerald-500 px-4 text-white shadow-md transition hover:bg-emerald-600 disabled:opacity-60"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

