'use client';

import React from 'react';
import { formatTimestamp, formatPct } from '@/lib/format';
import type { DOIFlag, CitedPassage } from '@/types';

interface JsonViewerProps {
  data: Record<string, unknown> | null | undefined;
  highlightKeys?: string[];
  accentColor?: string;
  /**
   * When true, this is rendering inside an already-nested context — do not
   * wrap nested objects in a section header again.
   */
  nested?: boolean;
}

const SKIP_KEYS = new Set(['submission_id', 'insured_name']);

const SECTION_LABELS: Record<string, string> = {
  jura: 'Jura jurisdiction',
  aria: 'Aria appetite',
  sage: 'Sage reasoning',
};

const KEY_LABELS: Record<string, string> = {
  market: 'Market',
  doi_flags: 'DOI flags',
  rationale: 'Rationale',
  routed_to: 'Routed to',
  blocked_reason: 'Blocked reason',
  timestamp: 'Timestamp',
  has_block: 'Has block',
  has_disclose: 'Has disclose',
  eligible: 'Eligible',
  sic_base_score: 'SIC base score',
  sic_tier: 'SIC tier',
  state_modifier: 'State modifier',
  tiv_band: 'TIV band',
  tiv_modifier: 'TIV modifier',
  composite_score: 'Composite score',
  routing_decision: 'Routing decision',
  routing_reason: 'Routing reason',
  recommendation: 'Recommendation',
  confidence: 'Confidence',
  cited_passages: 'Cited passages',
  risk_factors: 'Risk factors',
  questions_for_uw: 'Questions for UW',
  grounding_check_passed: 'Grounding check',
  final_routing: 'Final routing',
  pipeline_status: 'Pipeline status',
  credit_score_used: 'Credit score used',
  new_business: 'New business',
  tiv: 'TIV',
  state: 'State',
  zip_code: 'ZIP',
  sic_code: 'SIC code',
};

function humanizeKey(key: string): string {
  if (KEY_LABELS[key]) return KEY_LABELS[key];
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function Badge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: 'pass' | 'block' | 'amber' | 'gray' | 'teal';
}) {
  const toneStyles: Record<string, React.CSSProperties> = {
    pass: { background: '#ECF4E1', color: 'var(--pass)' },
    block: { background: '#FAE7E7', color: 'var(--block)' },
    amber: { background: '#FBEFD6', color: 'var(--es)' },
    gray: { background: 'rgba(0,0,0,0.06)', color: 'var(--muted)' },
    teal: { background: '#DCEEEC', color: '#1F6E66' },
  };
  return (
    <span
      className="inline-block text-[11px] font-bold tracking-wide uppercase rounded-full px-2 py-[2px]"
      style={toneStyles[tone]}
    >
      {children}
    </span>
  );
}

function Pill({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: 'block' | 'disclose' | 'warn' | 'clear';
}) {
  const toneStyles: Record<string, React.CSSProperties> = {
    block: { background: '#FAE7E7', color: 'var(--block)' },
    disclose: { background: '#E3EEF7', color: 'var(--jura)' },
    warn: { background: '#FBEFD6', color: 'var(--es)' },
    clear: { background: 'rgba(0,0,0,0.05)', color: 'var(--muted)' },
  };
  return (
    <span
      className="inline-block text-[11px] font-semibold rounded px-2 py-[2px] mr-1 mb-1 font-mono"
      style={toneStyles[tone]}
    >
      {children}
    </span>
  );
}

function MarketValue({ value }: { value: string }) {
  if (value === 'admitted') return <Badge tone="pass">Admitted</Badge>;
  if (value === 'blocked') return <Badge tone="block">Blocked</Badge>;
  if (value === 'es') return <Badge tone="amber">E&amp;S</Badge>;
  return <span className="text-gray-500">{value}</span>;
}

function RecommendationValue({ value }: { value: string }) {
  if (value === 'pass') return <Badge tone="pass">Pass</Badge>;
  if (value === 'decline') return <Badge tone="block">Decline</Badge>;
  if (value === 'refer') return <Badge tone="amber">Refer</Badge>;
  return <span className="text-gray-500">{value}</span>;
}

function RoutingValue({ value }: { value: string }) {
  if (value === 'auto_pass') return <Badge tone="pass">Auto pass</Badge>;
  if (value === 'auto_decline') return <Badge tone="block">Auto decline</Badge>;
  if (value === 'referral') return <Badge tone="amber">Referral</Badge>;
  if (value === 'hitl_review') return <Badge tone="amber">HITL review</Badge>;
  return <span className="text-gray-500">{value}</span>;
}

function PipelineStatusValue({ value }: { value: string }) {
  if (value === 'completed') return <Badge tone="pass">Completed</Badge>;
  if (value === 'blocked') return <Badge tone="block">Blocked</Badge>;
  if (value === 'es_pending') return <Badge tone="amber">E&amp;S pending</Badge>;
  return <span className="text-gray-500">{value}</span>;
}

function ConfidenceValue({ value }: { value: number }) {
  const color =
    value >= 0.85
      ? 'var(--pass)'
      : value >= 0.7
        ? 'var(--es)'
        : 'var(--block)';
  return (
    <span style={{ color, fontWeight: 600 }}>{formatPct(value)}</span>
  );
}

function DoiFlagsValue({ flags }: { flags: DOIFlag[] }) {
  if (!flags || flags.length === 0) {
    return <span className="text-gray-500">None</span>;
  }
  return (
    <div className="flex flex-col gap-1">
      <Badge tone="amber">
        {flags.length} {flags.length === 1 ? 'flag' : 'flags'}
      </Badge>
      <div className="flex flex-wrap mt-1">
        {flags.map((f, i) => {
          const level = (f.flag_type || f.level || 'clear') as
            | 'block'
            | 'disclose'
            | 'warn'
            | 'clear';
          return (
            <Pill key={`${f.rule_id}-${i}`} tone={level}>
              {f.rule_id} · {level}
            </Pill>
          );
        })}
      </div>
    </div>
  );
}

function CitedPassagesValue({ passages }: { passages: CitedPassage[] }) {
  if (!passages || passages.length === 0) {
    return <span className="text-gray-500">None</span>;
  }
  return <Badge tone="teal">{passages.length} passages</Badge>;
}

function StringListValue({
  items,
  ordered = false,
}: {
  items: string[];
  ordered?: boolean;
}) {
  if (!items || items.length === 0) {
    return <span className="text-gray-500">None</span>;
  }
  if (ordered) {
    return (
      <ol className="list-decimal pl-5 m-0 space-y-1 text-[13px]">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="list-disc pl-5 m-0 space-y-1 text-[13px]">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return (
    typeof v === 'object' && v !== null && !Array.isArray(v)
  );
}

function ValueRenderer({
  k,
  v,
}: {
  k: string;
  v: unknown;
}): React.ReactElement {
  if (v === null || v === undefined) {
    return <span className="italic text-gray-400">none</span>;
  }
  if (k === 'market' && typeof v === 'string') return <MarketValue value={v} />;
  if (k === 'recommendation' && typeof v === 'string')
    return <RecommendationValue value={v} />;
  if (k === 'routing_decision' && typeof v === 'string')
    return <RoutingValue value={v} />;
  if (k === 'final_routing' && typeof v === 'string')
    return <RoutingValue value={v} />;
  if (k === 'pipeline_status' && typeof v === 'string')
    return <PipelineStatusValue value={v} />;
  if (k === 'confidence' && typeof v === 'number')
    return <ConfidenceValue value={v} />;
  if (k === 'timestamp' && typeof v === 'string')
    return <span className="text-gray-700">{formatTimestamp(v)}</span>;
  if (k === 'doi_flags' && Array.isArray(v))
    return <DoiFlagsValue flags={v as DOIFlag[]} />;
  if (k === 'cited_passages' && Array.isArray(v))
    return <CitedPassagesValue passages={v as CitedPassage[]} />;
  if (k === 'risk_factors' && Array.isArray(v))
    return <StringListValue items={v as string[]} />;
  if (k === 'questions_for_uw' && Array.isArray(v))
    return <StringListValue items={v as string[]} ordered />;

  if (typeof v === 'boolean') {
    return v ? (
      <span style={{ color: 'var(--pass)', fontWeight: 600 }}>Yes</span>
    ) : (
      <span className="text-gray-500 font-medium">No</span>
    );
  }
  if (typeof v === 'number') {
    return <span className="text-gray-800 font-medium">{v}</span>;
  }
  if (Array.isArray(v)) {
    if (v.length === 0) return <span className="text-gray-500">None</span>;
    if (v.every((it) => typeof it === 'string')) {
      return <StringListValue items={v as string[]} />;
    }
    return <span className="text-gray-500">{v.length} items</span>;
  }
  if (typeof v === 'string') {
    return (
      <span className="text-gray-900 break-words whitespace-pre-wrap">
        {v}
      </span>
    );
  }
  return <span className="text-gray-500">—</span>;
}

interface RowProps {
  k: string;
  v: unknown;
  highlight: boolean;
  accentColor?: string;
}

function Row({ k, v, highlight, accentColor }: RowProps) {
  const tintBg = accentColor ? `${accentColor}0D` : undefined;
  return (
    <div
      className="flex items-start py-[6px] px-2 rounded"
      style={
        highlight
          ? {
              borderLeft: `3px solid ${accentColor}`,
              background: tintBg,
              paddingLeft: '8px',
            }
          : undefined
      }
    >
      <div
        className="text-[13px] text-gray-500 pr-3 text-right shrink-0"
        style={{ width: 180 }}
      >
        {humanizeKey(k)}
      </div>
      <div className="text-[14px] font-medium flex-1 min-w-0">
        <ValueRenderer k={k} v={v} />
      </div>
    </div>
  );
}

export function JsonViewer({
  data,
  highlightKeys = [],
  accentColor,
  nested = false,
}: JsonViewerProps) {
  if (!data) {
    return (
      <div className="text-gray-500 italic text-[13px] py-4 text-center">
        No data
      </div>
    );
  }
  const highlightSet = new Set(highlightKeys);
  const entries = Object.entries(data).filter(([k]) => !SKIP_KEYS.has(k));

  return (
    <div className="flex flex-col gap-1">
      {entries.map(([k, v]) => {
        if (isPlainObject(v) && !nested) {
          return (
            <div key={k} className="mt-3">
              <div
                className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold border-t border-gray-200 pt-2 pb-1"
              >
                {SECTION_LABELS[k] ?? humanizeKey(k)}
              </div>
              <JsonViewer
                data={v}
                highlightKeys={highlightKeys}
                accentColor={accentColor}
                nested
              />
            </div>
          );
        }
        if (v === null && (k === 'jura' || k === 'aria' || k === 'sage')) {
          return (
            <div key={k} className="mt-3">
              <div className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold border-t border-gray-200 pt-2 pb-1">
                {SECTION_LABELS[k] ?? humanizeKey(k)}
              </div>
              <div className="px-2 py-2 italic text-gray-400 text-[13px]">
                Not reached
              </div>
            </div>
          );
        }
        return (
          <Row
            key={k}
            k={k}
            v={v}
            highlight={highlightSet.has(k)}
            accentColor={accentColor}
          />
        );
      })}
    </div>
  );
}
