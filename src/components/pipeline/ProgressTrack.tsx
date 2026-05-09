'use client';

import { Check, X, Minus } from 'lucide-react';
import type { AgentName, AgentStatus } from '@/types';
import { AGENT_COLORS, AGENT_LABELS } from '@/lib/constants';

interface ProgressTrackProps {
  steps: Array<{ agent: AgentName; status: AgentStatus }>;
}

function StepCircle({
  agent,
  status,
}: {
  agent: AgentName;
  status: AgentStatus;
}) {
  const accent = AGENT_COLORS[agent];

  if (status === 'done') {
    return (
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0"
        style={{ background: accent }}
      >
        <Check size={14} />
      </div>
    );
  }
  if (status === 'blocked_state') {
    return (
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0"
        style={{ background: 'var(--block)' }}
      >
        <X size={14} />
      </div>
    );
  }
  if (status === 'skipped') {
    return (
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
        style={{ background: 'rgba(0,0,0,0.08)', color: 'var(--muted)' }}
      >
        <Minus size={14} />
      </div>
    );
  }
  if (status === 'running') {
    return (
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 animate-pulse-ring"
        style={{
          border: `2px solid ${accent}`,
          color: accent,
        }}
      >
        <span className="text-[10px] font-bold">
          {agent[0].toUpperCase()}
        </span>
      </div>
    );
  }
  return (
    <div
      className="w-7 h-7 rounded-full shrink-0"
      style={{
        border: '2px solid rgba(0,0,0,0.15)',
        background: 'transparent',
      }}
    />
  );
}

function Connector({ done }: { done: boolean }) {
  return (
    <div
      className="flex-1 h-[2px] mx-2"
      style={{
        background: done ? 'var(--pass)' : 'rgba(0,0,0,0.12)',
      }}
    />
  );
}

export function ProgressTrack({ steps }: ProgressTrackProps) {
  return (
    <div className="flex items-center w-full">
      {steps.map((s, i) => {
        const isLast = i === steps.length - 1;
        const nextDone =
          !isLast &&
          (s.status === 'done' || s.status === 'blocked_state');
        return (
          <div key={s.agent} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <StepCircle agent={s.agent} status={s.status} />
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: AGENT_COLORS[s.agent] }}
              >
                {AGENT_LABELS[s.agent]}
              </span>
            </div>
            {!isLast && <Connector done={nextDone} />}
          </div>
        );
      })}
    </div>
  );
}
