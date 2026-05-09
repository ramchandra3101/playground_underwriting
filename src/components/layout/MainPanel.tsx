'use client';

import { Play, RefreshCw } from 'lucide-react';
import type {
  AgentChatMessage,
  AgentName,
  AgentStatus,
  PipelineResult,
} from '@/types';
import { AgentChatWindow } from '@/components/agents/AgentChatWindow';
import { AgentOutputPanel } from '@/components/agents/AgentOutputPanel';
import { ProgressTrack } from '@/components/pipeline/ProgressTrack';
import { DEMO_SCRIPT } from '@/lib/constants';

interface MainPanelProps {
  selectedId: string | null;
  agentStatuses: Record<AgentName, AgentStatus>;
  chatMessages: Record<AgentName, AgentChatMessage[]>;
  outputPanelOpen: Record<AgentName, boolean>;
  errorByAgent: Record<AgentName, string | null>;
  result: PipelineResult | null;
  isRunning: boolean;
  onRun: () => void;
  onReset: () => void;
  onToggleOutput: (agent: AgentName) => void;
}

const AGENTS: AgentName[] = ['jura', 'aria', 'sage'];

function agentDataForOutput(
  agent: AgentName,
  result: PipelineResult | null
): Record<string, unknown> | null {
  if (!result) return null;
  const data = result[agent];
  return data ? (data as unknown as Record<string, unknown>) : null;
}

export function MainPanel({
  selectedId,
  agentStatuses,
  chatMessages,
  outputPanelOpen,
  errorByAgent,
  result,
  isRunning,
  onRun,
  onReset,
  onToggleOutput,
}: MainPanelProps) {
  const demoNote = selectedId ? DEMO_SCRIPT[selectedId] : null;

  const steps = AGENTS.map((agent) => ({
    agent,
    status: agentStatuses[agent],
  }));

  return (
    <main
      className="h-full overflow-y-auto scroll-thin"
      style={{ background: 'var(--bg)' }}
    >
      <div className="px-5 py-4 max-w-3xl mx-auto flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">
              Selected submission
            </div>
            <div className="text-[15px] font-bold text-gray-900">
              {selectedId ?? 'None'}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onRun}
              disabled={!selectedId || isRunning}
              className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-50"
              style={{ background: 'var(--jura)' }}
            >
              <Play size={13} />
              {isRunning ? 'Running…' : 'Run pipeline'}
            </button>
            <button
              type="button"
              onClick={onReset}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-semibold border bg-white hover:bg-gray-50 disabled:opacity-50"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text)' }}
            >
              <RefreshCw size={13} />
              Reset
            </button>
          </div>
        </div>

        {demoNote && (
          <div
            className="text-[12px] rounded-md px-3 py-2 border"
            style={{
              background: '#FFFCF1',
              borderColor: 'rgba(133,79,11,0.25)',
              color: 'var(--text)',
            }}
          >
            <span className="font-semibold uppercase tracking-wider text-[10px] mr-2" style={{ color: 'var(--es)' }}>
              Demo
            </span>
            {demoNote}
          </div>
        )}

        <div
          className="rounded-lg border bg-white px-4 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <ProgressTrack steps={steps} />
        </div>

        {AGENTS.map((agent) => (
          <div key={agent} className="flex flex-col gap-2">
            <AgentChatWindow
              agent={agent}
              status={agentStatuses[agent]}
              messages={chatMessages[agent]}
              isStreaming={agentStatuses[agent] === 'running'}
              errorMessage={errorByAgent[agent]}
            />
            <AgentOutputPanel
              agent={agent}
              data={agentDataForOutput(agent, result)}
              isSkipped={agentStatuses[agent] === 'skipped'}
              skipReason={
                agent === 'aria'
                  ? 'Skipped — Jura blocked the submission.'
                  : agent === 'sage'
                    ? 'Skipped — pipeline did not reach Sage.'
                    : undefined
              }
              isOpen={outputPanelOpen[agent]}
              onToggle={() => onToggleOutput(agent)}
              timestamp={
                result && result[agent]
                  ? (result[agent] as { timestamp: string }).timestamp
                  : undefined
              }
            />
          </div>
        ))}
      </div>
    </main>
  );
}
