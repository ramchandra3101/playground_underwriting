export type Market = 'admitted' | 'es' | 'blocked';
export type Recommendation = 'pass' | 'decline' | 'refer';
export type RoutingDecision =
  | 'auto_pass'
  | 'auto_decline'
  | 'referral'
  | 'hitl_review';
export type PipelineStatus = 'completed' | 'blocked' | 'es_pending';
export type AgentStatus =
  | 'idle'
  | 'running'
  | 'done'
  | 'skipped'
  | 'blocked_state';
export type EventType =
  | 'EVALUATED'
  | 'BLOCKED'
  | 'FORWARDED'
  | 'DISCLOSE_QUEUED'
  | 'SCORED'
  | 'PASSED'
  | 'DECLINED'
  | 'REASONED'
  | 'AUTO_PASSED'
  | 'AUTO_DECLINED'
  | 'HITL_TRIGGERED';

export type AgentName = 'jura' | 'aria' | 'sage';

export interface DOIFlag {
  rule_id: string;
  flag_type: 'block' | 'disclose' | 'warn';
  level?: string;
  statutory_ref: string;
  disclosure_template: string;
}

export interface JuraResult {
  submission_id: string;
  insured_name: string;
  market: Market;
  doi_flags: DOIFlag[];
  rationale: string;
  routed_to: string;
  blocked_reason: string | null;
  timestamp: string;
  has_block: boolean;
  has_disclose: boolean;
  eligible: boolean;
}

export interface AriaResult {
  submission_id: string;
  insured_name: string;
  sic_base_score: number;
  sic_tier: string;
  state_modifier: number;
  tiv_band: string;
  tiv_modifier: number;
  composite_score: number;
  routing_decision: RoutingDecision;
  routing_reason: string;
  timestamp: string;
}

export interface CitedPassage {
  passage_id: string;
  text: string;
  relevance_note: string;
}

export interface SageResult {
  submission_id: string;
  insured_name: string;
  recommendation: Recommendation;
  confidence: number;
  rationale: string;
  cited_passages: CitedPassage[];
  risk_factors: string[];
  questions_for_uw: string[];
  grounding_check_passed: boolean;
  routing_decision: RoutingDecision;
  timestamp: string;
}

export interface PipelineResult {
  submission_id: string;
  insured_name: string;
  jura: JuraResult | null;
  aria: AriaResult | null;
  sage: SageResult | null;
  final_routing: string;
  pipeline_status: PipelineStatus;
  timestamp: string;
}

export interface Submission {
  submission_id: string;
  insured_name: string;
  state: string;
  zip_code: string;
  sic_code: string;
  tiv: number;
  credit_score_used: boolean;
  new_business: boolean;
}

export interface ServiceHealth {
  jura: boolean;
  aria: boolean;
  sage: boolean;
  pipeline: boolean;
}

export interface AgentChatMessage {
  role: 'user' | 'agent';
  lines: string[];
  timestamp: string;
}

export interface AuditEvent {
  event_type: EventType | string;
  timestamp?: string;
  [key: string]: unknown;
}

export interface SubmissionListItem {
  id: string;
  name: string;
  state: string;
  sic: string;
}
