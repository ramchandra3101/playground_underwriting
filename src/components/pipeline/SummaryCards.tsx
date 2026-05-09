'use client';

import type { PipelineResult } from '@/types';
import { formatPct } from '@/lib/format';

interface SummaryCardsProps {
  result: PipelineResult | null;
}

interface CardProps {
  label: string;
  value: React.ReactNode;
  tone: 'pass' | 'block' | 'amber' | 'neutral';
  hint?: string;
}

const TONES: Record<CardProps['tone'], { bg: string; color: string; bar: string }> = {
  pass: { bg: '#ECF4E1', color: 'var(--pass)', bar: 'var(--pass)' },
  block: { bg: '#FAE7E7', color: 'var(--block)', bar: 'var(--block)' },
  amber: { bg: '#FBEFD6', color: 'var(--es)', bar: 'var(--es)' },
  neutral: {
    bg: 'rgba(0,0,0,0.04)',
    color: 'var(--muted)',
    bar: 'rgba(0,0,0,0.15)',
  },
};

function Card({ label, value, tone, hint }: CardProps) {
  const t = TONES[tone];
  return (
    <div
      className="rounded-lg p-2.5 flex flex-col gap-0.5"
      style={{
        background: t.bg,
        borderLeft: `3px solid ${t.bar}`,
      }}
    >
      <div className="text-[10px] uppercase tracking-wider font-semibold text-gray-500">
        {label}
      </div>
      <div
        className="text-[15px] font-bold leading-tight"
        style={{ color: t.color }}
      >
        {value}
      </div>
      {hint && (
        <div className="text-[11px] text-gray-500 mt-0.5">{hint}</div>
      )}
    </div>
  );
}

function marketCard(result: PipelineResult | null): CardProps {
  const m = result?.jura?.market;
  if (!m) return { label: 'Market', value: '—', tone: 'neutral' };
  if (m === 'admitted') return { label: 'Market', value: 'Admitted', tone: 'pass' };
  if (m === 'es') return { label: 'Market', value: 'E&S', tone: 'amber' };
  return {
    label: 'Market',
    value: 'Blocked',
    tone: 'block',
    hint: result?.jura?.blocked_reason ?? undefined,
  };
}

function scoreCard(result: PipelineResult | null): CardProps {
  const a = result?.aria;
  if (!a) return { label: 'Composite score', value: '—', tone: 'neutral' };
  const tone: CardProps['tone'] =
    a.routing_decision === 'auto_pass'
      ? 'pass'
      : a.routing_decision === 'auto_decline'
        ? 'block'
        : 'amber';
  return {
    label: 'Composite score',
    value: String(a.composite_score),
    tone,
    hint: `Tier ${a.sic_tier} · ${a.tiv_band}`,
  };
}

function recommendationCard(result: PipelineResult | null): CardProps {
  const s = result?.sage;
  if (!s) return { label: 'Recommendation', value: '—', tone: 'neutral' };
  const tone: CardProps['tone'] =
    s.recommendation === 'pass'
      ? 'pass'
      : s.recommendation === 'decline'
        ? 'block'
        : 'amber';
  const label =
    s.recommendation === 'pass'
      ? 'Pass'
      : s.recommendation === 'decline'
        ? 'Decline'
        : 'Refer';
  return {
    label: 'Recommendation',
    value: label,
    tone,
    hint: `Confidence ${formatPct(s.confidence)}`,
  };
}

export function SummaryCards({ result }: SummaryCardsProps) {
  const cards = [
    marketCard(result),
    scoreCard(result),
    recommendationCard(result),
  ];
  return (
    <div className="flex flex-col gap-2">
      {cards.map((c) => (
        <Card key={c.label} {...c} />
      ))}
    </div>
  );
}
