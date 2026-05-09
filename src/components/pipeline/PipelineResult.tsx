'use client';

import type { PipelineResult as PipelineResultType } from '@/types';
import { JsonViewer } from '@/components/ui/JsonViewer';
import { CopyButton } from '@/components/ui/CopyButton';
import { formatTimestamp } from '@/lib/format';

interface PipelineResultProps {
  result: PipelineResultType | null;
}

export function PipelineResult({ result }: PipelineResultProps) {
  if (!result) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white px-3 py-6 text-center text-[13px] italic text-gray-400">
        Run a submission to see the pipeline result.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-200 bg-gray-50">
        <div className="flex flex-col min-w-0">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-500">
            Pipeline result
          </span>
          <span className="text-[13px] font-semibold text-gray-900 truncate">
            {result.insured_name}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <span className="font-mono text-[11px] text-gray-500">
            {result.submission_id}
          </span>
          <CopyButton
            getText={() => JSON.stringify(result, null, 2)}
            label="JSON"
            small
          />
        </div>
      </div>
      <div className="px-3 py-3">
        <JsonViewer
          data={result as unknown as Record<string, unknown>}
          highlightKeys={['final_routing', 'pipeline_status']}
          accentColor="#185FA5"
        />
        <div className="mt-3 text-[11px] text-gray-400 text-right">
          {formatTimestamp(result.timestamp)}
        </div>
      </div>
    </div>
  );
}
