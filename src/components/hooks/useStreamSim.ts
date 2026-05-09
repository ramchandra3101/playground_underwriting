'use client';

import { useCallback } from 'react';

export function useStreamSim() {
  const streamLines = useCallback(
    async (
      lines: string[],
      onLine: (line: string) => void,
      delayMs = 80
    ): Promise<void> => {
      for (const line of lines) {
        await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
        onLine(line);
      }
    },
    []
  );

  return { streamLines };
}
