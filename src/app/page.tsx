'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { MainPanel } from '@/components/layout/MainPanel';
import { ResultPanel } from '@/components/layout/ResultPanel';
import { usePipeline } from '@/components/hooks/usePipeline';
import { useHealthCheck } from '@/components/hooks/useHealthCheck';
import { SUBMISSIONS } from '@/lib/constants';

export default function Page() {
  const {
    selectedId,
    results,
    agentStatuses,
    chatMessages,
    outputPanelOpen,
    auditEvents,
    isRunning,
    errorByAgent,
    selectSubmission,
    toggleOutputPanel,
    runPipeline,
    runAll,
    resetState,
  } = usePipeline();

  const { health } = useHealthCheck();

  const result = selectedId ? results[selectedId] ?? null : null;

  return (
    <div
      className="h-screen w-screen grid overflow-hidden"
      style={{ gridTemplateColumns: '240px 1fr 320px' }}
    >
      <Sidebar
        submissions={SUBMISSIONS}
        selectedId={selectedId}
        results={results}
        health={health}
        onSelect={selectSubmission}
        onRunAll={() => runAll(SUBMISSIONS.map((s) => s.id))}
        isRunning={isRunning}
      />
      <MainPanel
        selectedId={selectedId}
        agentStatuses={agentStatuses}
        chatMessages={chatMessages}
        outputPanelOpen={outputPanelOpen}
        errorByAgent={errorByAgent}
        result={result}
        isRunning={isRunning}
        onRun={() => selectedId && runPipeline(selectedId)}
        onReset={resetState}
        onToggleOutput={toggleOutputPanel}
      />
      <ResultPanel result={result} auditEvents={auditEvents} />
    </div>
  );
}
