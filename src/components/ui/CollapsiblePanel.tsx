'use client';

import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface CollapsiblePanelProps {
  isOpen: boolean;
  onToggle: () => void;
  header: ReactNode;
  children: ReactNode;
  accentColor?: string;
  /** Tinted background applied to header when set. */
  headerTint?: string;
}

export function CollapsiblePanel({
  isOpen,
  onToggle,
  header,
  children,
  accentColor,
  headerTint,
}: CollapsiblePanelProps) {
  return (
    <div
      className="rounded-lg border bg-white overflow-hidden"
      style={{
        borderColor: accentColor ? `${accentColor}33` : 'rgba(0,0,0,0.1)',
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 transition-colors cursor-pointer select-none"
        style={{ background: headerTint }}
      >
        <ChevronRight
          size={14}
          className="text-gray-500 transition-transform shrink-0"
          style={{ transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}
        />
        <div className="flex-1 min-w-0">{header}</div>
      </div>
      <div
        className="collapsible-body"
        style={{
          maxHeight: isOpen ? 600 : 0,
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div
          className="px-3 py-3 border-t overflow-y-auto scroll-thin"
          style={{
            borderColor: 'rgba(0,0,0,0.08)',
            maxHeight: 580,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
