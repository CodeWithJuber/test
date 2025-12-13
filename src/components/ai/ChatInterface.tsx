'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, Frown, HelpCircle, BookOpen, Moon, Star, HandHeart, RefreshCw } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatInterfaceProps {
  locale: string;
  className?: string;
}

const ChatMessageSkeleton = () => (
  <div className="flex justify-start">
    <div className="space-y-2 rounded-2xl rounded-bl-md bg-surface-100 p-4 dark:bg-surface-800">
      <Skeleton className="h-4 w-52" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-32" />
    </div>
  </div>
);

// Component to render formatted AI response
function FormattedResponse({ content }: { content: string }) {
  // Parse content for special formatting
  const formatContent = (text: string) => {
    const parts: React.ReactNode[] = [];
    let currentIndex = 0;
    let keyIndex = 0;

    // Pattern for Arabic text (Quran/Hadith)
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s\u064B-\u065F\u0670]*[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+/g;

    // Pattern for Quran references like (Surah Al-Baqarah 2:255) or [2:255]
    const quranRefPattern = /\((?:Surah\s+)?([^)]+\s+)?(\d+:\d+(?:-\d+)?)\)|\[(\d+:\d+(?:-\d+)?)\]/gi;

    // Pattern for Hadith references
    const hadithRefPattern = /\((?:Sahih\s+)?(?:Bukhari|Muslim|Tirmidhi|Abu Dawud|Ibn Majah|Nasa'i|Muwatta)[^)]*\)/gi;

    // Split by lines for better formatting
    const lines = text.split('\n');

    return lines.map((line, lineIndex) => {
      // Check if line is mostly Arabic (Quran/Hadith text)
      const arabicMatches = line.match(arabicPattern);
      const isArabicLine = arabicMatches && arabicMatches.join('').length > line.length * 0.5;

      // Check if line is a transliteration (contains common transliteration patterns)
      const isTransliteration = /^[A-Za-z\s\-'`āīūēōĀĪŪĒŌ.,!?]+$/.test(line.trim()) &&
        line.includes("'") && line.length > 20;

      // Check for section headers
      const isHeader = /^(##?\s+|Arabic:|Translation:|Transliteration:|Meaning:|When to recite:|Source:|Reference:|Hadith:|Quran:|Dua:|)/.test(line);

      if (isArabicLine) {
        // Arabic text - style as Quran/Hadith
        return (
          <div
            key={lineIndex}
            className="my-3 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl border-r-4 border-emerald-500"
          >
            <p className="font-arabic text-xl leading-loose text-right text-surface-900 dark:text-white" dir="rtl">
              {line}
            </p>
          </div>
        );
      }

      if (isTransliteration) {
        // Transliteration
        return (
          <p key={lineIndex} className="my-2 italic text-surface-600 dark:text-surface-400 text-sm">
            {line}
          </p>
        );
      }

      if (isHeader) {
        const headerText = line.replace(/^##?\s+/, '').replace(/:$/, '');
        return (
          <p key={lineIndex} className="mt-4 mb-2 font-semibold text-emerald-700 dark:text-emerald-400 text-sm">
            {headerText}:
          </p>
        );
      }

      // Regular text with inline formatting
      let formattedLine = line;

      // Highlight Quran references
      formattedLine = formattedLine.replace(
        quranRefPattern,
        '<span class="text-emerald-600 dark:text-emerald-400 font-medium">$&</span>'
      );

      // Highlight Hadith references
      formattedLine = formattedLine.replace(
        hadithRefPattern,
        '<span class="text-amber-600 dark:text-amber-400 font-medium text-sm">$&</span>'
      );

      // Highlight SAW, PBUH, etc.
      formattedLine = formattedLine.replace(
        /\((?:SAW|PBUH|صلى الله عليه وسلم|ﷺ)\)/g,
        '<span class="text-emerald-500">ﷺ</span>'
      );

      // Highlight RA
      formattedLine = formattedLine.replace(
        /\((?:RA|رضي الله عنه|رضي الله عنها)\)/g,
        '<span class="text-surface-500 text-xs">(رضي الله عنه)</span>'
      );

      if (line.trim() === '') {
        return <div key={lineIndex} className="h-2" />;
      }

      return (
        <p
          key={lineIndex}
          className="my-1 text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formattedLine }}
        />
      );
    });
  };

  return <div className="space-y-1">{formatContent(content)}</div>;
}

export function ChatInterface({ locale, className }: ChatInterfaceProps) {
  const { t } = useTranslations(locale);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStalled, setIsStalled] = useState(false);
  const [lastPrompt, setLastPrompt] = useState<{ content: string; mode: 'chat' | 'dua' } | null>(null);
  const stallTimer = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    return () => {
      if (stallTimer.current) {
        clearTimeout(stallTimer.current);
        stallTimer.current = null;
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isStalled]);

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
    setIsStalled(false);
    setLastPrompt({ content: content.trim(), mode });

    if (stallTimer.current) clearTimeout(stallTimer.current);
    stallTimer.current = setTimeout(() => setIsStalled(true), 12000);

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
      setIsStalled(true);
    } finally {
      setIsLoading(false);
      if (stallTimer.current) {
        clearTimeout(stallTimer.current);
        stallTimer.current = null;
      }
    }
  };

  const handleQuickPrompt = (prompt: string, mode: 'chat' | 'dua' = 'dua') => {
    sendMessage(prompt, mode);
  };

  const handleRetry = () => {
    if (lastPrompt) {
      sendMessage(lastPrompt.content, lastPrompt.mode);
    }
  };

  const quickPrompts = [
    {
      icon: BookOpen,
      label: t('ai.quickPrompts.quran'),
      prompt: 'Share a beautiful Quran verse with Arabic text, transliteration, translation, and brief explanation.',
      mode: 'chat' as const,
    },
    {
      icon: HandHeart,
      label: t('ai.quickPrompts.dua'),
      prompt: 'Share a dua for protection with Arabic, transliteration, and meaning.',
      mode: 'dua' as const,
    },
    {
      icon: Star,
      label: t('ai.quickPrompts.sunnah'),
      prompt: 'Share a Sunnah practice with relevant Hadith (Arabic if available), source, and how to practice it.',
      mode: 'chat' as const,
    },
    {
      icon: Moon,
      label: t('ai.quickPrompts.dhikr'),
      prompt: 'What dhikr should I do after prayer? Share Arabic text, transliteration, meaning, and reward.',
      mode: 'chat' as const,
    },
    {
      icon: Frown,
      label: t('ai.quickPrompts.anxious'),
      prompt: 'I feel anxious. Share Islamic guidance with a calming dua (Arabic, transliteration, meaning).',
      mode: 'dua' as const,
    },
    {
      icon: HelpCircle,
      label: t('ai.quickPrompts.guidance'),
      prompt: 'How can I become a better Muslim? Share practical advice with Quran/Hadith references.',
      mode: 'chat' as const,
    },
  ];

  return (
    <div className={cn('card flex min-h-[520px] max-h-[85vh] flex-col overflow-hidden', className)}>
      {/* Header */}
      <div className="mb-4 flex items-center gap-3 border-b border-surface-200 pb-4 dark:border-surface-700">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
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
      <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto pe-2 min-h-0">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Sparkles className="mb-3 h-10 w-10 text-emerald-300 dark:text-emerald-700" />
            <p className="mb-4 text-sm text-surface-500 dark:text-surface-400">
              {t('ai.subtitle')}
            </p>

            {isLoading && <ChatMessageSkeleton />}

            {/* Quick Prompts */}
            <div className="grid w-full grid-cols-2 sm:grid-cols-3 gap-2">
              {quickPrompts.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickPrompt(item.prompt, item.mode)}
                  disabled={isLoading}
                  className="flex min-h-[64px] flex-col items-center gap-1 rounded-lg bg-surface-100 px-3 py-3 text-center text-sm text-surface-600 transition-colors hover:bg-surface-200 disabled:opacity-50 dark:bg-surface-800 dark:text-surface-300 dark:hover:bg-surface-700"
                >
                  <item.icon className="h-5 w-5 text-emerald-500" />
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
                    'max-w-[90%]',
                    message.role === 'user'
                      ? 'bg-emerald-500 text-white rounded-2xl rounded-br-md px-4 py-2'
                      : 'bg-surface-100 dark:bg-surface-800 text-surface-900 dark:text-white rounded-2xl rounded-bl-md px-4 py-3'
                  )}
                >
                  {message.role === 'assistant' ? (
                    <FormattedResponse content={message.content} />
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="space-y-2">
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md bg-surface-100 px-4 py-3 dark:bg-surface-800">
                    <div className="flex items-center gap-2 pb-2 text-surface-600 dark:text-surface-400">
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                      <span className="text-sm">{t('ai.typing')}</span>
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-48" />
                      <Skeleton className="h-3 w-40" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isStalled && (
              <div className="flex flex-col items-start gap-2 text-sm text-surface-600 dark:text-surface-400">
                <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-900/30">
                  <RefreshCw className="h-4 w-4 text-amber-600" />
                  <span>{t('ai.stalled')}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleRetry}
                    className="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors"
                  >
                    {t('errors.tryAgain')}
                  </button>
                  <button
                    onClick={() => setIsStalled(false)}
                    className="rounded-lg border border-surface-200 px-3 py-2 text-xs font-medium text-surface-600 hover:bg-surface-100 dark:border-surface-700 dark:text-surface-300 dark:hover:bg-surface-800"
                  >
                    {t('ai.dismiss')}
                  </button>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Quick prompts remain accessible even after chatting */}
      <div className="mt-3 hidden gap-2 overflow-x-auto pb-1 sm:flex">
        {quickPrompts.map((item, index) => (
          <button
            key={index}
            onClick={() => handleQuickPrompt(item.prompt, item.mode)}
            disabled={isLoading}
            className="inline-flex min-w-[140px] items-center gap-2 rounded-lg bg-surface-100 px-3 py-2 text-sm text-surface-600 transition-colors hover:bg-surface-200 disabled:opacity-50 dark:bg-surface-800 dark:text-surface-300 dark:hover:bg-surface-700 min-h-[44px]"
          >
            <item.icon className="h-4 w-4 text-emerald-500" />
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Disclaimer */}
      <p className="my-3 text-center text-xs text-surface-400 dark:text-surface-500">
        {t('ai.disclaimer')}
      </p>

      {/* Input */}
      <div className="sticky bottom-0 left-0 right-0 mt-2 bg-white pt-3 dark:bg-surface-900" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center gap-2 rounded-2xl border border-surface-200 bg-surface-50 p-2 shadow-sm dark:border-surface-700 dark:bg-surface-800">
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
            className="input flex-1 bg-transparent focus:ring-0"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-emerald-500 px-4 py-2 text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
