'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface QuickPrompt {
  icon: LucideIcon;
  label: string;
  prompt: string;
  mode: 'chat' | 'dua';
}

interface ChatToolbarProps {
  quickPrompts: QuickPrompt[];
  onSelect: (prompt: QuickPrompt) => void;
  disabled?: boolean;
  className?: string;
}

export function ChatToolbar({ quickPrompts, onSelect, disabled, className }: ChatToolbarProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 overflow-x-auto pb-1',
        'scrollbar-thin',
        className
      )}
    >
      {quickPrompts.map((item, index) => (
        <button
          key={`${item.label}-${index}`}
          type="button"
          onClick={() => onSelect(item)}
          disabled={disabled}
          className={cn(
            'inline-flex min-w-[120px] items-center gap-2 rounded-lg border border-surface-200 bg-white px-3 py-2 text-xs',
            'text-surface-700 shadow-sm transition-all hover:-translate-y-[1px] hover:shadow-md',
            'dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200',
            disabled && 'opacity-60'
          )}
        >
          <item.icon className="h-4 w-4 text-emerald-500" />
          <span className="truncate">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

