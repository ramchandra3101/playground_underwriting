'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyButtonProps {
  getText: () => string;
  label?: string;
  small?: boolean;
}

export function CopyButton({ getText, label = 'Copy', small = false }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const onClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(getText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const Icon = copied ? Check : Copy;
  const size = small ? 12 : 14;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded border border-transparent hover:border-gray-300 hover:bg-gray-50 transition-colors ${
        small ? 'text-[11px] px-1.5 py-[2px]' : 'text-[12px] px-2 py-1'
      } text-gray-600`}
      title={copied ? 'Copied!' : label}
    >
      <Icon size={size} />
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}
