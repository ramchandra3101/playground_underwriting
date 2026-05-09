'use client';

import { useCallback, useState } from 'react';
import type {
  AgentChatMessage,
  AgentName,
  AgentStatus,
  AuditEvent,
  PipelineResult,
  Submission,
} from '@/types';
import { ENDPOINTS } from '@/lib/constants';
import { formatMoney, formatPct, signed } from '@/lib/format';

const sleep = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, ms));

type AgentStatusMap = Record<AgentName, AgentStatus>;
type AgentMessagesMap = Record<AgentName, AgentChatMessage[]>;
type OutputPanelMap = Record<AgentName, boolean>;
type AuditMap = Record<AgentName, AuditEvent[] | null>;

const initialStatuses: AgentStatusMap = {
  jura: 'idle',
  aria: 'idle',
  sage: 'idle',
};

const emptyMessages: AgentMessagesMap = {
  jura: [],
  aria: [],
  sage: [],
};

const emptyAudit: AuditMap = {
  jura: null,
  aria: null,
  sage: null,
};

const closedPanels: OutputPanelMap = {
  jura: false,
  aria: false,
  sage: false,
};

interface UsePipelineReturn {
  selectedId: string | null;
  results: Record<string, PipelineResult>;
  agentStatuses: AgentStatusMap;
  chatMessages: AgentMessagesMap;
  outputPanelOpen: OutputPanelMap;
  auditEvents: AuditMap;
  isRunning: boolean;
  selectSubmission: (id: string | null) => void;
  toggleOutputPanel: (agent: AgentName) => void;
  runPipeline: (id: string) => Promise<PipelineResult | null>;
  runAll: (ids: string[]) => Promise<void>;
  resetState: () => void;
  errorByAgent: Record<AgentName, string | null>;
}

export function usePipeline(): UsePipelineReturn {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, PipelineResult>>({});
  const [agentStatuses, setAgentStatuses] =
    useState<AgentStatusMap>(initialStatuses);
  const [chatMessages, setChatMessages] =
    useState<AgentMessagesMap>(emptyMessages);
  const [outputPanelOpen, setOutputPanelOpen] =
    useState<OutputPanelMap>(closedPanels);
  const [auditEvents, setAuditEvents] = useState<AuditMap>(emptyAudit);
  const [isRunning, setIsRunning] = useState(false);
  const [errorByAgent, setErrorByAgent] = useState<
    Record<AgentName, string | null>
  >({ jura: null, aria: null, sage: null });

  const resetState = useCallback(() => {
    setAgentStatuses(initialStatuses);
    setChatMessages(emptyMessages);
    setOutputPanelOpen(closedPanels);
    setAuditEvents(emptyAudit);
    setErrorByAgent({ jura: null, aria: null, sage: null });
  }, []);

  const selectSubmission = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      resetState();
    },
    [resetState]
  );

  const toggleOutputPanel = useCallback((agent: AgentName) => {
    setOutputPanelOpen((prev) => ({ ...prev, [agent]: !prev[agent] }));
  }, []);

  const setStatus = (agent: AgentName, status: AgentStatus) => {
    setAgentStatuses((prev) => ({ ...prev, [agent]: status }));
  };

  const pushMessage = (
    agent: AgentName,
    msg: AgentChatMessage
  ) => {
    setChatMessages((prev) => ({
      ...prev,
      [agent]: [...prev[agent], msg],
    }));
  };

  const appendLineToLastAgent = (
    agent: AgentName,
    line: string
  ) => {
    setChatMessages((prev) => {
      const list = prev[agent];
      if (list.length === 0) return prev;
      const last = list[list.length - 1];
      if (last.role !== 'agent') return prev;
      const updated: AgentChatMessage = {
        ...last,
        lines: [...last.lines, line],
      };
      return { ...prev, [agent]: [...list.slice(0, -1), updated] };
    });
  };

  const fetchSubmission = async (id: string): Promise<Submission> => {
    const r = await fetch(`${ENDPOINTS.jura}/submissions/${id}`);
    if (!r.ok) throw new Error(`GET /submissions/${id} → ${r.status}`);
    const row = await r.json();
    return {
      submission_id: row.id || row.submission_id || id,
      insured_name: row.named_insured || row.insured_name,
      state: row.writing_state || row.state,
      zip_code: row.premises_zip || row.zip_code,
      sic_code: row.sic_code,
      tiv: Number(row.tiv || 0),
      credit_score_used: !!row.credit_score_used,
      new_business: !!row.new_business,
    };
  };

  const fetchAudit = useCallback(async (id: string) => {
    const safe = async (url: string): Promise<AuditEvent[]> => {
      try {
        const r = await fetch(url);
        if (!r.ok) return [];
        return (await r.json()) as AuditEvent[];
      } catch {
        return [];
      }
    };
    const [j, a, s] = await Promise.all([
      safe(`${ENDPOINTS.jura}/audit/${id}`),
      safe(`${ENDPOINTS.aria}/audit/${id}`),
      safe(`${ENDPOINTS.sage}/audit/${id}`),
    ]);
    setAuditEvents({ jura: j, aria: a, sage: s });
  }, []);

  const streamForAgent = async (
    agent: AgentName,
    lines: string[],
    delayMs = 80
  ) => {
    pushMessage(agent, {
      role: 'agent',
      lines: [],
      timestamp: new Date().toISOString(),
    });
    for (const line of lines) {
      await sleep(delayMs);
      appendLineToLastAgent(agent, line);
    }
  };

  const buildJuraLines = (jura: PipelineResult['jura']): string[] => {
    if (!jura) return [];
    const lines: string[] = [];
    lines.push(`Market: ${jura.market}`);
    if (jura.rationale) lines.push(jura.rationale);
    if (Array.isArray(jura.doi_flags)) {
      for (const f of jura.doi_flags) {
        const level = (f.flag_type || (f as { level?: string }).level || 'clear');
        lines.push(`DOI flag · ${f.rule_id} · ${level}`);
      }
    }
    const dest =
      jura.routed_to === 'aria'
        ? 'Aria'
        : jura.routed_to === 'compliance_queue'
          ? 'Compliance Queue'
          : jura.routed_to === 'blocked'
            ? 'Blocked'
            : jura.routed_to;
    lines.push(`Forwarding → ${dest}`);
    return lines;
  };

  const buildAriaLines = (aria: PipelineResult['aria']): string[] => {
    if (!aria) return [];
    return [
      `SIC base ${aria.sic_base_score} (Tier ${aria.sic_tier})`,
      `State modifier ${signed(aria.state_modifier)}`,
      `TIV modifier ${signed(aria.tiv_modifier)} (${aria.tiv_band})`,
      `Composite score ${aria.composite_score}`,
      `Routing → ${aria.routing_decision}`,
    ];
  };

  const buildSageLines = (sage: PipelineResult['sage']): string[] => {
    if (!sage) return [];
    const lines: string[] = [
      `Recommendation: ${sage.recommendation}`,
      `Confidence: ${formatPct(sage.confidence)}`,
    ];
    if (sage.rationale) lines.push(sage.rationale);
    if (sage.risk_factors?.length) {
      lines.push(`Risk factors: ${sage.risk_factors.length}`);
      for (const r of sage.risk_factors) lines.push(`• ${r}`);
    }
    if (sage.questions_for_uw?.length) {
      lines.push(`UW questions: ${sage.questions_for_uw.length}`);
      sage.questions_for_uw.forEach((q, i) => lines.push(`${i + 1}. ${q}`));
    }
    lines.push(
      `Grounding ${sage.grounding_check_passed ? 'passed' : 'failed'}`
    );
    lines.push(`Routing → ${sage.routing_decision}`);
    return lines;
  };

  const userBubble = (sub: Submission): AgentChatMessage => ({
    role: 'user',
    lines: [
      `${sub.submission_id} · ${sub.insured_name}`,
      `${sub.state} · SIC ${sub.sic_code} · TIV ${formatMoney(sub.tiv)}`,
    ],
    timestamp: new Date().toISOString(),
  });

  const runPipeline = useCallback(
    async (id: string): Promise<PipelineResult | null> => {
      setIsRunning(true);
      resetState();
      setSelectedId(id);

      let submission: Submission;
      try {
        submission = await fetchSubmission(id);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setErrorByAgent((prev) => ({
          ...prev,
          jura: `Could not fetch submission: ${msg}`,
        }));
        setIsRunning(false);
        return null;
      }

      // Show user bubble in each chat
      (['jura', 'aria', 'sage'] as AgentName[]).forEach((a) =>
        pushMessage(a, userBubble(submission))
      );

      setStatus('jura', 'running');
      let result: PipelineResult;
      try {
        const r = await fetch(`${ENDPOINTS.pipeline}/run/${id}`, {
          method: 'POST',
        });
        if (!r.ok) throw new Error(`POST /run/${id} → ${r.status}`);
        result = (await r.json()) as PipelineResult;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setErrorByAgent((prev) => ({
          ...prev,
          jura: `Pipeline call failed: ${msg}`,
        }));
        setStatus('jura', 'blocked_state');
        setIsRunning(false);
        return null;
      }

      setResults((prev) => ({ ...prev, [id]: result }));

      // Stream Jura
      await sleep(400);
      await streamForAgent('jura', buildJuraLines(result.jura));
      setStatus(
        'jura',
        result.jura?.market === 'blocked' ? 'blocked_state' : 'done'
      );
      setOutputPanelOpen((prev) => ({ ...prev, jura: true }));

      // Stream Aria
      if (result.aria) {
        setStatus('aria', 'running');
        await sleep(400);
        await streamForAgent('aria', buildAriaLines(result.aria));
        setStatus(
          'aria',
          result.aria.routing_decision === 'auto_decline'
            ? 'blocked_state'
            : 'done'
        );
        setOutputPanelOpen((prev) => ({ ...prev, aria: true }));
      } else {
        pushMessage('aria', {
          role: 'agent',
          lines: ['Skipped (blocked at Jura)'],
          timestamp: new Date().toISOString(),
        });
        setStatus('aria', 'skipped');
      }

      // Stream Sage
      if (result.sage) {
        setStatus('sage', 'running');
        await sleep(400);
        await streamForAgent('sage', buildSageLines(result.sage));
        setStatus(
          'sage',
          result.sage.routing_decision === 'auto_decline'
            ? 'blocked_state'
            : 'done'
        );
        setOutputPanelOpen((prev) => ({ ...prev, sage: true }));
      } else {
        pushMessage('sage', {
          role: 'agent',
          lines: ['Skipped (not reached)'],
          timestamp: new Date().toISOString(),
        });
        setStatus('sage', 'skipped');
      }

      // Audit
      fetchAudit(id);

      setIsRunning(false);
      return result;
    },
    [resetState, fetchAudit]
  );

  const runAll = useCallback(
    async (ids: string[]) => {
      for (const id of ids) {
        await runPipeline(id);
        await sleep(800);
      }
    },
    [runPipeline]
  );

  return {
    selectedId,
    results,
    agentStatuses,
    chatMessages,
    outputPanelOpen,
    auditEvents,
    isRunning,
    selectSubmission,
    toggleOutputPanel,
    runPipeline,
    runAll,
    resetState,
    errorByAgent,
  };
}
