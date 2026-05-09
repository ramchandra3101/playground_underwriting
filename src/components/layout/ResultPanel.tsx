'use client';

import type {
  AgentName,
  AuditEvent,
  PipelineResult,
} from '@/types';
import { SummaryCards } from '@/components/pipeline/SummaryCards';
import { PipelineResult as PipelineResultView } from '@/components/pipeline/PipelineResult';
import { AuditTrail } from '@/components/ui/AuditTrail';

interface ResultPanelProps {
  result: PipelineResult | null;
  auditEvents: Record<AgentName, AuditEvent[] | null>;
}

export function ResultPanel({ result, auditEvents }: ResultPanelProps) {
  return (
    <aside
      className="h-full overflow-y-auto scroll-thin border-l"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="px-3 py-3 flex flex-col gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-2">
            Summary
          </div>
          <SummaryCards result={result} />
        </div>

        <div>
          <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-2">
            Result
          </div>
          <PipelineResultView result={result} />
        </div>

        <div>
          <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-2">
            Audit trail
          </div>
          <div
            className="rounded-lg border bg-white px-3 py-2"
            style={{ borderColor: 'var(--border)' }}
          >
            <AuditTrail events={auditEvents} />
          </div>
        </div>
      </div>
    </aside>
  );
}
