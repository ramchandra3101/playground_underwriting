'use client';

import type { AgentName } from '@/types';
import { AGENT_COLORS, AGENT_LABELS } from '@/lib/constants';
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel';
import { JsonViewer } from '@/components/ui/JsonViewer';
import { CopyButton } from '@/components/ui/CopyButton';
import { formatTimestamp } from '@/lib/format';

interface AgentOutputPanelProps {
  agent: AgentName;
  data: Record<string, unknown> | null;
  isSkipped: boolean;
  skipReason?: string;
  isOpen: boolean;
  onToggle: () => void;
  timestamp?: string;
}

const HIGHLIGHTS: Record<AgentName, string[]> = {
  jura: ['market', 'routed_to'],
  aria: ['composite_score', 'routing_decision'],
  sage: ['recommendation', 'confidence'],
};

export function AgentOutputPanel({
  agent,
  data,
  isSkipped,
  skipReason,
  isOpen,
  onToggle,
  timestamp,
}: AgentOutputPanelProps) {
  const accent = AGENT_COLORS[agent];
  const tint = `${accent}10`;

  const header = (
    <div className="flex items-center gap-2 w-full">
      <span
        className="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold text-[10px]"
        style={{ background: accent }}
      >
        {agent[0].toUpperCase()}
      </span>
      <span className="font-semibold text-[13px]">
        {AGENT_LABELS[agent]} output
      </span>
      {timestamp && (
        <span className="text-[11px] text-gray-400 ml-2">
          {formatTimestamp(timestamp)}
        </span>
      )}
      {data && !isSkipped && (
        <div className="ml-auto" onClick={(e) => e.stopPropagation()}>
          <CopyButton
            getText={() => JSON.stringify(data, null, 2)}
            small
            label="JSON"
          />
        </div>
      )}
    </div>
  );

  return (
    <CollapsiblePanel
      isOpen={isOpen}
      onToggle={onToggle}
      header={header}
      accentColor={accent}
      headerTint={tint}
    >
      {isSkipped ? (
        <div className="italic text-gray-500 text-[13px] py-2">
          {skipReason || 'Skipped'}
        </div>
      ) : data ? (
        <JsonViewer
          data={data}
          highlightKeys={HIGHLIGHTS[agent]}
          accentColor={accent}
        />
      ) : (
        <div className="italic text-gray-400 text-[13px] py-2">
          Waiting for result…
        </div>
      )}
    </CollapsiblePanel>
  );
}
