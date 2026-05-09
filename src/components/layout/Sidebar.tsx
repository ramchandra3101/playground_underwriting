'use client';

import type {
  Market,
  PipelineResult,
  ServiceHealth,
  SubmissionListItem,
} from '@/types';
import { SubmissionCard } from '@/components/submission/SubmissionCard';
import { StatusDot } from '@/components/ui/StatusDot';
import { AGENT_LABELS } from '@/lib/constants';

interface SidebarProps {
  submissions: SubmissionListItem[];
  selectedId: string | null;
  results: Record<string, PipelineResult>;
  health: ServiceHealth;
  onSelect: (id: string) => void;
  onRunAll: () => void;
  isRunning: boolean;
}

function HealthRow({
  label,
  up,
}: {
  label: string;
  up: boolean | null;
}) {
  return (
    <div className="flex items-center gap-2 text-[12px] text-gray-700">
      <StatusDot up={up} />
      <span className="flex-1">{label}</span>
      <span
        className="font-mono text-[10px] uppercase"
        style={{ color: up ? 'var(--pass)' : 'var(--block)' }}
      >
        {up === null ? '—' : up ? 'up' : 'down'}
      </span>
    </div>
  );
}

export function Sidebar({
  submissions,
  selectedId,
  results,
  health,
  onSelect,
  onRunAll,
  isRunning,
}: SidebarProps) {
  const agentRows: Array<{ key: keyof ServiceHealth; label: string }> = [
    { key: 'jura', label: AGENT_LABELS.jura + ' · 8003' },
    { key: 'aria', label: AGENT_LABELS.aria + ' · 8001' },
    { key: 'sage', label: AGENT_LABELS.sage + ' · 8004' },
    { key: 'pipeline', label: 'Pipeline · 9000' },
  ];

  return (
    <aside
      className="h-full overflow-y-auto scroll-thin border-r flex flex-col"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="px-3 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="text-[11px] uppercase tracking-widest text-gray-400 font-semibold">
          Nexus
        </div>
        <div className="text-[16px] font-bold text-gray-900 leading-tight">
          Underwriting playground
        </div>
      </div>

      <div className="px-3 py-3 border-b flex flex-col gap-1.5" style={{ borderColor: 'var(--border)' }}>
        <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1">
          Services
        </div>
        {agentRows.map((row) => (
          <HealthRow key={row.key} label={row.label} up={health[row.key]} />
        ))}
      </div>

      <div className="px-3 py-3 flex-1">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
            Submissions
          </div>
          <button
            type="button"
            onClick={onRunAll}
            disabled={isRunning}
            className="text-[11px] font-semibold rounded px-2 py-[3px] border transition-colors hover:bg-gray-50 disabled:opacity-50"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text)' }}
          >
            Run all
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {submissions.map((sub) => {
            const r = results[sub.id];
            const market: Market | null = r?.jura?.market ?? null;
            return (
              <SubmissionCard
                key={sub.id}
                submission={sub}
                selected={selectedId === sub.id}
                market={market}
                pipelineStatus={r?.pipeline_status ?? null}
                onSelect={onSelect}
              />
            );
          })}
        </div>
      </div>
    </aside>
  );
}
