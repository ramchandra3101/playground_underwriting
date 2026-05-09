'use client';

import type { Market, PipelineStatus, SubmissionListItem } from '@/types';
import { MarketBadge, SubmissionBadge } from './SubmissionBadge';

interface SubmissionCardProps {
  submission: SubmissionListItem;
  selected: boolean;
  market?: Market | null;
  pipelineStatus?: PipelineStatus | null;
  onSelect: (id: string) => void;
}

export function SubmissionCard({
  submission,
  selected,
  market,
  pipelineStatus,
  onSelect,
}: SubmissionCardProps) {
  const ranBorder = market
    ? market === 'admitted'
      ? 'var(--pass)'
      : market === 'blocked'
        ? 'var(--block)'
        : 'var(--es)'
    : 'transparent';

  return (
    <button
      type="button"
      onClick={() => onSelect(submission.id)}
      className="w-full text-left rounded-lg border bg-white px-3 py-2 transition-colors hover:bg-gray-50 focus:outline-none"
      style={{
        borderColor: selected ? 'var(--jura)' : 'rgba(0,0,0,0.1)',
        boxShadow: selected ? '0 0 0 2px rgba(24,95,165,0.18)' : undefined,
        borderLeft: `3px solid ${selected ? 'var(--jura)' : ranBorder}`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-gray-500">
          {submission.id}
        </span>
        <MarketBadge market={market} />
      </div>
      <div className="mt-1 text-[13px] font-semibold text-gray-900 leading-tight truncate">
        {submission.name}
      </div>
      <div className="mt-1.5 flex items-center gap-1 flex-wrap">
        <SubmissionBadge tone="state">{submission.state}</SubmissionBadge>
        <SubmissionBadge tone="sic">SIC {submission.sic}</SubmissionBadge>
        {pipelineStatus === 'es_pending' && (
          <SubmissionBadge tone="es">E&amp;S pending</SubmissionBadge>
        )}
      </div>
    </button>
  );
}
