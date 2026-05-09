'use client';

import { useEffect, useRef } from 'react';
import type { AgentChatMessage, AgentName, AgentStatus } from '@/types';
import {
  AGENT_COLORS,
  AGENT_LABELS,
  AGENT_SUBTITLES,
  SERVICE_PORTS,
} from '@/lib/constants';
import { TypingIndicator } from './TypingIndicator';

interface AgentChatWindowProps {
  agent: AgentName;
  status: AgentStatus;
  messages: AgentChatMessage[];
  isStreaming: boolean;
  errorMessage?: string | null;
}

function StatusPill({ status }: { status: AgentStatus }) {
  const map: Record<AgentStatus, { label: string; bg: string; color: string }> = {
    idle: { label: 'Idle', bg: 'rgba(0,0,0,0.06)', color: 'var(--muted)' },
    running: {
      label: 'Running',
      bg: '#FBEFD6',
      color: 'var(--es)',
    },
    done: { label: 'Done', bg: '#ECF4E1', color: 'var(--pass)' },
    skipped: { label: 'Skipped', bg: 'rgba(0,0,0,0.06)', color: 'var(--muted)' },
    blocked_state: {
      label: 'Blocked',
      bg: '#FAE7E7',
      color: 'var(--block)',
    },
  };
  const conf = map[status];
  return (
    <span
      className="text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-[2px]"
      style={{ background: conf.bg, color: conf.color }}
    >
      {conf.label}
    </span>
  );
}

export function AgentChatWindow({
  agent,
  status,
  messages,
  isStreaming,
  errorMessage,
}: AgentChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const accent = AGENT_COLORS[agent];
  const initial = agent[0].toUpperCase();

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <div className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
      <div
        className="flex items-center gap-2 px-3 py-2 border-b border-gray-200"
        style={{ background: 'rgba(0,0,0,0.015)' }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-[13px]"
          style={{ background: accent }}
        >
          {initial}
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-[14px]">
            {AGENT_LABELS[agent]}
          </span>
          <span className="text-[10px] text-gray-500 -mt-[2px]">
            {AGENT_SUBTITLES[agent]}
          </span>
        </div>
        <span className="font-mono text-[11px] text-gray-500 bg-gray-100 px-1.5 py-[1px] rounded ml-2">
          localhost:{SERVICE_PORTS[agent]}
        </span>
        <div className="ml-auto">
          <StatusPill status={status} />
        </div>
      </div>

      <div
        ref={scrollRef}
        className="px-4 py-3 flex flex-col gap-2 overflow-y-auto scroll-thin bg-white"
        style={{ minHeight: 160, maxHeight: 280 }}
      >
        {messages.length === 0 && !isStreaming && !errorMessage && (
          <div className="text-gray-400 italic text-[12px] text-center py-2">
            Idle.
          </div>
        )}

        {messages.map((m, i) => {
          if (m.role === 'user') {
            return (
              <div
                key={i}
                className="self-end max-w-[80%] bg-gray-100 rounded-2xl rounded-br px-3 py-2 text-[13px]"
              >
                {m.lines.map((line, j) => (
                  <div key={j}>{line}</div>
                ))}
              </div>
            );
          }
          return (
            <div
              key={i}
              className="self-start w-[90%] bg-white border border-gray-200 rounded-2xl rounded-bl px-3 py-2 text-[13px] flex flex-col gap-1"
              style={{ borderLeftWidth: 3, borderLeftColor: accent }}
            >
              {m.lines.length === 0 ? (
                <TypingIndicator />
              ) : (
                m.lines.map((line, j) => (
                  <div key={j} className="leading-snug">
                    {line}
                  </div>
                ))
              )}
            </div>
          );
        })}

        {isStreaming &&
          messages.length === 0 && <TypingIndicator />}

        {errorMessage && (
          <div
            className="self-stretch text-[13px] rounded px-3 py-2"
            style={{
              background: '#FAE7E7',
              color: 'var(--block)',
              border: '1px solid #E8B5B5',
            }}
          >
            {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
}
