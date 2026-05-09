'use client';

import { useEffect, useState, useCallback } from 'react';
import type { ServiceHealth } from '@/types';
import { ENDPOINTS } from '@/lib/constants';

const POLL_MS = 30000;
const TIMEOUT_MS = 2000;

async function pingService(url: string): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    const r = await fetch(url + '/health', {
      method: 'GET',
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    return r.ok;
  } catch {
    return false;
  }
}

export function useHealthCheck() {
  const [health, setHealth] = useState<ServiceHealth>({
    jura: false,
    aria: false,
    sage: false,
    pipeline: false,
  });

  const check = useCallback(async () => {
    const [jura, aria, sage, pipeline] = await Promise.all([
      pingService(ENDPOINTS.jura),
      pingService(ENDPOINTS.aria),
      pingService(ENDPOINTS.sage),
      pingService(ENDPOINTS.pipeline),
    ]);
    setHealth({ jura, aria, sage, pipeline });
  }, []);

  useEffect(() => {
    check();
    const id = setInterval(check, POLL_MS);
    return () => clearInterval(id);
  }, [check]);

  return { health, refresh: check };
}
