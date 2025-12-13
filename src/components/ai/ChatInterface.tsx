'use client';

import {
  BookOpen,
  Frown,
  HandHeart,
  HelpCircle,
  Moon,
  Sparkles,
  Star,
} from 'lucide-react';

import { useTranslations } from '@/hooks/use-translations';
import { normalizeAssistantText } from '@/lib/normalizeAssistantText';
import { cn } from '@/lib/utils';
import { Chat } from './Chat';
import { QuickPrompt } from './ChatToolbar';

interface ChatInterfaceProps {
  locale: string;
  className?: string;
}

export function ChatInterface({ locale, className }: ChatInterfaceProps) {
  const { t } = useTranslations(locale);

  const quickPrompts: QuickPrompt[] = [
    {
      icon: BookOpen,
      label: t('ai.quickPrompts.quran'),
      prompt: 'Share a beautiful Quran verse with Arabic text, transliteration, translation, and brief explanation.',
      mode: 'chat',
    },
    {
      icon: HandHeart,
      label: t('ai.quickPrompts.dua'),
      prompt: 'Share a dua for protection with Arabic, transliteration, and meaning.',
      mode: 'dua',
    },
    {
      icon: Star,
      label: t('ai.quickPrompts.sunnah'),
      prompt: 'Share a Sunnah practice with relevant Hadith (Arabic if available), source, and how to practice it.',
      mode: 'chat',
    },
    {
      icon: Moon,
      label: t('ai.quickPrompts.dhikr'),
      prompt: 'What dhikr should I do after prayer? Share Arabic text, transliteration, meaning, and reward.',
      mode: 'chat',
    },
    {
      icon: Frown,
      label: t('ai.quickPrompts.anxious'),
      prompt: 'I feel anxious. Share Islamic guidance with a calming dua (Arabic, transliteration, meaning).',
      mode: 'dua',
    },
    {
      icon: HelpCircle,
      label: t('ai.quickPrompts.guidance'),
      prompt: 'How can I become a better Muslim? Share practical advice with Quran/Hadith references.',
      mode: 'chat',
    },
  ];

  return (
    <div className={cn('h-full min-h-[520px]', className)}>
      <Chat locale={locale} quickPrompts={quickPrompts} className="h-full" />
      <p className="mt-3 text-center text-xs text-surface-400 dark:text-surface-500">
        <Sparkles className="mr-1 inline-block h-3 w-3 align-middle text-emerald-400" />
        {t('ai.disclaimer')}
      </p>
    </div>
  );
}

