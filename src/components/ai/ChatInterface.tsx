'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, Heart, Frown, HelpCircle, BookOpen, Moon, Star, HandHeart } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatInterfaceProps {
  locale: string;
  className?: string;
}

export function ChatInterface({ locale, className }: ChatInterfaceProps) {
  const { t } = useTranslations(locale);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (content: string, mode: 'chat' | 'dua' = 'chat') => {
    if (!content.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            ...messages.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: content.trim() },
          ],
          mode,
          locale,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content || 'I apologize, but I was unable to generate a response.',
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content:
          'I apologize, but I encountered an error. Please try again later.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string, mode: 'chat' | 'dua' = 'dua') => {
    sendMessage(prompt, mode);
  };

  const quickPrompts = [
    {
      icon: BookOpen,
      label: t('ai.quickPrompts.quran'),
      prompt: 'Share a beautiful Quran verse with its meaning and how I can apply it today.',
      mode: 'chat' as const,
    },
    {
      icon: HandHeart,
      label: t('ai.quickPrompts.dua'),
      prompt: 'I need a dua for protection and blessings. Please share one.',
      mode: 'dua' as const,
    },
    {
      icon: Star,
      label: t('ai.quickPrompts.sunnah'),
      prompt: 'What is a Sunnah practice I can do today? Share a relevant hadith.',
      mode: 'chat' as const,
    },
    {
      icon: Moon,
      label: t('ai.quickPrompts.dhikr'),
      prompt: 'What dhikr should I do after prayer? Share the Arabic and meaning.',
      mode: 'chat' as const,
    },
    {
      icon: Frown,
      label: t('ai.quickPrompts.anxious'),
      prompt: 'I feel anxious and worried. Please share Islamic guidance and a calming dua.',
      mode: 'dua' as const,
    },
    {
      icon: HelpCircle,
      label: t('ai.quickPrompts.guidance'),
      prompt: 'I need guidance on becoming a better Muslim. What should I focus on?',
      mode: 'chat' as const,
    },
  ];

  return (
    <div className={cn('card flex h-[500px] flex-col', className)}>
      {/* Header */}
      <div className="mb-4 flex items-center gap-3 border-b border-surface-200 pb-4 dark:border-surface-700">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-surface-900 dark:text-white">
            {t('ai.title')}
          </h3>
          <p className="text-sm text-surface-500 dark:text-surface-400">
            {t('ai.subtitle')}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto pe-2">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Sparkles className="mb-3 h-10 w-10 text-primary-300 dark:text-primary-700" />
            <p className="mb-4 text-sm text-surface-500 dark:text-surface-400">
              {t('ai.subtitle')}
            </p>

            {/* Quick Prompts */}
            <div className="grid w-full grid-cols-2 sm:grid-cols-3 gap-2">
              {quickPrompts.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickPrompt(item.prompt, item.mode)}
                  disabled={isLoading}
                  className="flex flex-col items-center gap-1 rounded-lg bg-surface-100 px-3 py-3 text-center text-sm text-surface-600 transition-colors hover:bg-surface-200 disabled:opacity-50 dark:bg-surface-800 dark:text-surface-300 dark:hover:bg-surface-700"
                >
                  <item.icon className="h-5 w-5 text-primary-500" />
                  <span className="text-xs">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'animate-fade-in',
                  message.role === 'user' ? 'flex justify-end' : 'flex justify-start'
                )}
              >
                <div
                  className={cn(
                    message.role === 'user'
                      ? 'chat-bubble-user'
                      : 'chat-bubble-assistant'
                  )}
                >
                  <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="chat-bubble-assistant">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">{t('ai.typing')}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Disclaimer */}
      <p className="my-3 text-center text-xs text-surface-400 dark:text-surface-500">
        {t('ai.disclaimer')}
      </p>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          placeholder={t('ai.placeholder')}
          disabled={isLoading}
          className="input flex-1"
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={isLoading || !input.trim()}
          className="btn-primary px-4"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  );
}
