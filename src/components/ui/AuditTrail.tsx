'use client';

import type { AgentName, AuditEvent } from '@/types';
import { AGENT_COLORS, AGENT_LABELS } from '@/lib/constants';

interface AuditTrailProps {
  events: Record<AgentName, AuditEvent[] | null>;
}

export function AuditTrail({ events }: AuditTrailProps) {
  const agents: AgentName[] = ['jura', 'aria', 'sage'];

  return (
    <div className="flex flex-col gap-2 text-[12px]">
      {agents.map((agent) => {
        const list = events[agent];
        if (!list || list.length === 0) {
          return (
            <div key={agent} className="flex gap-2 items-baseline">
              <span
                className="font-bold uppercase"
                style={{ color: AGENT_COLORS[agent], minWidth: 56 }}
              >
                {AGENT_LABELS[agent]}
              </span>
              <span className="font-mono text-[11px] italic text-gray-400">
                (not reached)
              </span>
            </div>
          );
        }
        const types = list.map((e) => e.event_type).join(' → ');
        return (
          <div key={agent} className="flex gap-2 items-baseline">
            <span
              className="font-bold uppercase"
              style={{ color: AGENT_COLORS[agent], minWidth: 56 }}
            >
              {AGENT_LABELS[agent]}
            </span>
            <span className="font-mono text-[11px] text-gray-700 break-all">
              {types}
            </span>
          </div>
        );
      })}
    </div>
  );
}
