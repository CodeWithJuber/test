'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Loader2,
  Sparkles,
  Heart,
  Frown,
  HelpCircle,
  BookOpen,
  Moon,
  Star,
  HandHeart,
  Brain,
  Leaf,
  Users,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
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

const focusModes = [
  { id: 'balanced', labelKey: 'ai.focus.balanced', descriptionKey: 'ai.focus.balancedHelper' },
  { id: 'scholarly', labelKey: 'ai.focus.scholarly', descriptionKey: 'ai.focus.scholarlyHelper' },
  { id: 'wellness', labelKey: 'ai.focus.wellness', descriptionKey: 'ai.focus.wellnessHelper' },
  { id: 'prophetic', labelKey: 'ai.focus.prophetic', descriptionKey: 'ai.focus.propheticHelper' },
];

// Component to render formatted AI response
function FormattedResponse({ content }: { content: string }) {
  // Parse content for special formatting
  const formatContent = (text: string) => {
    // Pattern for Arabic text (Quran/Hadith)
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s\u064B-\u065F\u0670]*[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+/g;

    // Pattern for Quran references like (Surah Al-Baqarah 2:255) or [2:255]
    const quranRefPattern = /\((?:Surah\s+)?([^)]+\s+)?(\d+:\d+(?:-\d+)?)\)|\[(\d+:\d+(?:-\d+)?)\]/gi;

    // Pattern for Hadith references
    const hadithRefPattern = /\((?:Sahih\s+)?(?:Bukhari|Muslim|Tirmidhi|Abu Dawud|Ibn Majah|Nasa'i|Muwatta)[^)]*\)/gi;

    // Normalize lines and drop any accidental merge markers that could slip into the payload
    const lines = text
      .split('\n')
      .map((line) => line.replace(/^(<{7}|={7}|>{7}).*/, '').trimEnd());
    const blocks: React.ReactNode[] = [];
    let bullets: string[] = [];

    const formatLine = (line: string) => {
      const trimmed = line.trim();
      const arabicMatches = trimmed.match(arabicPattern);
      const isArabicLine = arabicMatches && arabicMatches.join('').length > trimmed.length * 0.5;

      const isTransliteration =
        /^[A-Za-z\s\-'`āīūēōĀĪŪĒŌ.,!?]+$/.test(trimmed) && trimmed.includes("'") && trimmed.length > 20;

      const isHeader = /^(?:#{1,2}\s+|Arabic:|Translation:|Transliteration:|Meaning:|When to recite:|Source:|Reference:|Hadith:|Quran:|Dua:)$/i.test(
        trimmed
      );

      if (isArabicLine) {
        return `<div class="font-arabic text-lg leading-loose text-right">${trimmed}</div>`;
      }

      if (isTransliteration) {
        return `<em class="text-surface-600 dark:text-surface-400">${trimmed}</em>`;
      }

      if (isHeader) {
        const headerText = trimmed.replace(/^#{1,2}\s+/, '').replace(/:$/, '');
        return `<strong class="text-emerald-700 dark:text-emerald-400">${headerText}:</strong>`;
      }

      let formattedLine = line;

      formattedLine = formattedLine.replace(
        quranRefPattern,
        '<span class="text-emerald-600 dark:text-emerald-400 font-medium">$&</span>'
      );

      formattedLine = formattedLine.replace(
        hadithRefPattern,
        '<span class="text-amber-600 dark:text-amber-400 font-medium text-sm">$&</span>'
      );

      formattedLine = formattedLine.replace(
        /\((?:SAW|PBUH|صلى الله عليه وسلم|ﷺ)\)/g,
        '<span class="text-emerald-500">ﷺ</span>'
      );

      formattedLine = formattedLine.replace(
        /\((?:RA|رضي الله عنه|رضي الله عنها)\)/g,
        '<span class="text-surface-500 text-xs">(رضي الله عنه)</span>'
      );

      return formattedLine;
    };

    const flushBullets = (index: number) => {
      if (bullets.length === 0) return;
      blocks.push(
        <ul key={`list-${index}`} className="my-2 space-y-1 ps-4 text-sm text-surface-700 dark:text-surface-200 list-disc">
          {bullets.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: formatLine(item) }} />
          ))}
        </ul>
      );
      bullets = [];
    };

    lines.forEach((line, lineIndex) => {
      const trimmed = line.trim();

      if (!trimmed) {
        blocks.push(<div key={`space-${lineIndex}`} className="h-2" />);
        return;
      }

      // Skip any leftover merge markers entirely
      if (/^(<{7}|={7}|>{7})/.test(trimmed)) {
        if (bullets.length) {
          flushBullets(lineIndex);
        }
        return;
      }

      if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
        bullets.push(trimmed.replace(/^[-•]\s*/, ''));
        return;
      }

      if (bullets.length) {
        flushBullets(lineIndex);
      }

      const formatted = formatLine(line);

      if (line.match(arabicPattern)) {
        blocks.push(
          <div
            key={lineIndex}
            className="my-3 rounded-xl border-r-4 border-emerald-500 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 text-right dark:from-emerald-900/20 dark:to-teal-900/20"
          >
            <p className="font-arabic text-xl leading-loose text-surface-900 dark:text-white" dir="rtl">
              {line}
            </p>
          </div>
        );
        return;
      }

      blocks.push(
        <p
          key={lineIndex}
          className="my-1 text-sm leading-relaxed text-surface-800 dark:text-surface-200"
          dangerouslySetInnerHTML={{ __html: formatted }}
        />
      );
    });

    flushBullets(lines.length + 1);

    return blocks;
  };

  const extractSources = (text: string) => {
    const quranRefPattern = /\((?:Surah\s+)?([^)]+\s+)?(\d+:\d+(?:-\d+)?)\)|\[(\d+:\d+(?:-\d+)?)\]/gi;
    const hadithRefPattern = /\((?:Sahih\s+)?(?:Bukhari|Muslim|Tirmidhi|Abu Dawud|Ibn Majah|Nasa'i|Muwatta)[^)]*\)/gi;
    const references = new Set<string>();

    text.replace(quranRefPattern, (match) => {
      references.add(match.replace(/[()]/g, ''));
      return match;
    });
    text.replace(hadithRefPattern, (match) => {
      references.add(match.replace(/[()]/g, ''));
      return match;
    });
    return Array.from(references);
  };

  const sources = extractSources(content);

  return (
    <div className="space-y-1">
      {sources.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {sources.map((ref) => (
            <span
              key={ref}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200"
            >
              <BookOpen className="h-3.5 w-3.5" /> {ref}
            </span>
          ))}
        </div>
      )}
      {formatContent(content)}
    </div>
  );
}

export function ChatInterface({ locale, className }: ChatInterfaceProps) {
  const { t } = useTranslations(locale);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusMode, setFocusMode] = useState(focusModes[0]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (content: string, mode: 'chat' | 'dua' = 'chat') => {
    if (!content.trim() || isLoading) return;

    const focusHint = focusMode ? `[${t('ai.focus.label')}: ${t(focusMode.labelKey)}] ` : '';

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: `${focusHint}${content.trim()}`,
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
            { role: 'user', content: `${focusHint}${content.trim()}` },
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
        content: 'I apologize, but I encountered an error. Please try again later.',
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
      prompt: 'Share a beautiful Quran verse with Arabic text, transliteration, translation, and brief explanation.',
      mode: 'chat' as const,
    },
    {
      icon: Brain,
      label: t('ai.quickPrompts.psychology'),
      prompt: 'Give Islamic psychology advice with Quran and authentic Hadith references, plus calming breathing or dhikr steps.',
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
      icon: Leaf,
      label: t('ai.quickPrompts.propheticMedicine'),
      prompt: 'Provide a Tibb an-Nabawi inspired wellness tip with narration source, prophetic food guidance, and dua.',
      mode: 'chat' as const,
    },
    {
      icon: Moon,
      label: t('ai.quickPrompts.dhikr'),
      prompt: 'What dhikr should I do after prayer? Share Arabic text, transliteration, meaning, and reward.',
      mode: 'chat' as const,
    },
    {
      icon: Users,
      label: t('ai.quickPrompts.family'),
      prompt: 'Share family or marriage advice anchored in Quran and Sahih Hadith with gentle, practical steps.',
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
    <div className={cn('card flex h-[560px] flex-col gap-3', className)}>
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 p-4 text-white shadow-inner">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Wand2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">{t('ai.title')}</h3>
              <p className="text-sm text-white/80">{t('ai.subtitle')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4" />
            {t('ai.focus.label')}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {focusModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setFocusMode(mode)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium backdrop-blur transition-colors',
                focusMode.id === mode.id
                  ? 'border-white bg-white/25 text-white'
                  : 'border-white/40 bg-white/10 text-white/80 hover:bg-white/20'
              )}
            >
              {t(mode.labelKey)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-white/70">{t(focusMode.descriptionKey)}</p>
      </div>

      <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto rounded-2xl bg-surface-50 p-3 dark:bg-surface-900">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-surface-600 dark:text-surface-300">
            <Sparkles className="h-10 w-10 text-emerald-400" />
            <p className="max-w-md text-sm">{t('ai.emptyState')}</p>
          </div>
        ) : (
          <>
            {messages.map((message) => {
              const displayContent =
                message.role === 'user'
                  ? message.content.replace(/^\[[^\]]+\]\s*/, '')
                  : message.content;

              return (
                <div
                  key={message.id}
                  className={cn('flex gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  {message.role === 'assistant' && (
                    <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                      <Sparkles className="h-5 w-5" />
                    </div>
                  )}
                  <div
                    className={cn(
                      'max-w-[92%] rounded-2xl px-4 py-3 shadow-sm',
                      message.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-surface-900 dark:bg-surface-800 dark:text-white'
                    )}
                  >
                    {message.role === 'assistant' ? (
                      <FormattedResponse content={displayContent} />
                    ) : (
                      <p className="text-sm leading-relaxed">{displayContent}</p>
                    )}
                  </div>
                  {message.role === 'user' && (
                    <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                      <Heart className="h-5 w-5" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="rounded-2xl bg-white px-4 py-3 text-sm text-surface-600 shadow-sm dark:bg-surface-800 dark:text-surface-300">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                    <span>{t('ai.typing')}</span>
                  </div>
                  <p className="mt-1 text-xs text-surface-400 dark:text-surface-500">{t('ai.disclaimer')}</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="rounded-2xl border border-surface-100 bg-white p-3 shadow-sm dark:border-surface-800 dark:bg-surface-900">
        <div className="mb-3 flex flex-wrap gap-2">
          {quickPrompts.map((item, index) => (
            <button
              key={index}
              onClick={() => handleQuickPrompt(item.prompt, item.mode)}
              disabled={isLoading}
              className="group flex items-center gap-2 rounded-full border border-surface-200 px-3 py-1.5 text-xs font-medium text-surface-600 transition-all hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50 dark:border-surface-700 dark:text-surface-300 dark:hover:border-emerald-500 dark:hover:text-emerald-200"
            >
              <item.icon className="h-4 w-4 text-emerald-500 transition-transform group-hover:scale-110" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-end gap-3">
          <div className="relative flex-1">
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
              className="w-full rounded-2xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm shadow-inner outline-none ring-emerald-200 focus:border-emerald-300 focus:ring-2 dark:border-surface-700 dark:bg-surface-800 dark:text-white dark:ring-emerald-900/40"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">
              {t('ai.focus.label')}
            </span>
          </div>
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg transition-all hover:shadow-emerald-500/25 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </button>
        </div>
        <p className="mt-2 text-xs text-surface-400 dark:text-surface-500">{t('ai.disclaimer')}</p>
      </div>
    </div>
  );
}
