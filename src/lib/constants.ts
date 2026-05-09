import type { AgentName, SubmissionListItem } from '@/types';

export const ENDPOINTS: Record<AgentName | 'pipeline', string> = {
  jura: 'http://localhost:8003',
  aria: 'http://localhost:8001',
  sage: 'http://localhost:8004',
  pipeline: 'http://localhost:9000',
};

export const SERVICE_PORTS: Record<AgentName | 'pipeline', string> = {
  jura: '8003',
  aria: '8001',
  sage: '8004',
  pipeline: '9000',
};

export const START_COMMANDS: Record<AgentName | 'pipeline', string> = {
  jura:
    'cd jura-underwriting && source .venv/bin/activate && OPENAI_API_KEY=sk-test-dummy uvicorn jura.server:app --port 8003',
  aria:
    'cd aria-underwriting && source .venv/bin/activate && uvicorn aria.server:app --port 8001',
  sage:
    'cd sage-underwriting && source .venv/bin/activate && uvicorn sage.server:app --port 8004',
  pipeline:
    'cd pipeline && source .venv/bin/activate && PYTHONPATH=.. uvicorn pipeline.server:app --port 9000',
};

export const SUBMISSIONS: SubmissionListItem[] = [
  { id: 'SUB-001', name: "Rossi's Italian Kitchen", state: 'IL', sic: '5812' },
  { id: 'SUB-002', name: 'Patel Food Markets', state: 'FL', sic: '5411' },
  { id: 'SUB-003', name: 'Harbor View Lounge', state: 'CA', sic: '5813' },
  { id: 'SUB-004', name: 'Apex Business Services', state: 'NY', sic: '7374' },
  { id: 'SUB-005', name: 'Greenberg Builders', state: 'TX', sic: '1731' },
];

export const DEMO_SCRIPT: Record<string, string> = {
  'SUB-001':
    'Clean path — show how a standard risk flows through all three agents with no friction.',
  'SUB-002':
    'FL coastal moratorium — show how Jura blocks immediately, Aria and Sage are never reached, audit trail captures the block.',
  'SUB-003':
    'Multi-flag path — Jura issues CA disclosures, Aria scores 25 (below threshold), auto-decline. Show how two agents catch what one might miss.',
  'SUB-004':
    'NY Part 86 block — credit score ban fires in Jura, instant block. Regulatory compliance enforced before any underwriting.',
  'SUB-005':
    'E&S routing — TIV $6.2M pushes to surplus lines. Shows the E&S pathway and compliance queue handoff.',
};

export const AGENT_COLORS: Record<AgentName, string> = {
  jura: '#185FA5',
  aria: '#BA7517',
  sage: '#534AB7',
};

export const AGENT_LABELS: Record<AgentName, string> = {
  jura: 'Jura',
  aria: 'Aria',
  sage: 'Sage',
};

export const AGENT_SUBTITLES: Record<AgentName, string> = {
  jura: 'Jurisdiction & Regulatory',
  aria: 'Appetite & Risk Intelligence',
  sage: 'Appetite & Grounded Evaluation',
};
