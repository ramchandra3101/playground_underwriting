'use client';

import type { Market } from '@/types';

type Tone = 'state' | 'sic' | 'admitted' | 'es' | 'blocked' | 'neutral';

interface SubmissionBadgeProps {
  tone: Tone;
  children: React.ReactNode;
}

const TONE_STYLES: Record<Tone, React.CSSProperties> = {
  state: { background: 'rgba(0,0,0,0.06)', color: 'var(--text)' },
  sic: { background: '#E3EEF7', color: 'var(--jura)' },
  admitted: { background: '#ECF4E1', color: 'var(--pass)' },
  es: { background: '#FBEFD6', color: 'var(--es)' },
  blocked: { background: '#FAE7E7', color: 'var(--block)' },
  neutral: { background: 'rgba(0,0,0,0.06)', color: 'var(--muted)' },
};

export function SubmissionBadge({ tone, children }: SubmissionBadgeProps) {
  return (
    <span
      className="inline-block text-[10px] font-bold uppercase tracking-wider rounded px-1.5 py-[1px] font-mono"
      style={TONE_STYLES[tone]}
    >
      {children}
    </span>
  );
}

export function MarketBadge({ market }: { market: Market | null | undefined }) {
  if (!market) return null;
  if (market === 'admitted')
    return <SubmissionBadge tone="admitted">Admitted</SubmissionBadge>;
  if (market === 'es') return <SubmissionBadge tone="es">E&amp;S</SubmissionBadge>;
  return <SubmissionBadge tone="blocked">Blocked</SubmissionBadge>;
}
