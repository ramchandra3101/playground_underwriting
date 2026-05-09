'use client';

interface StatusDotProps {
  up: boolean | null;
  size?: number;
}

export function StatusDot({ up, size = 8 }: StatusDotProps) {
  const color =
    up === null
      ? 'var(--muted)'
      : up
        ? 'var(--pass)'
        : 'var(--block)';
  const ringColor =
    up === null
      ? 'transparent'
      : up
        ? 'rgba(59,109,17,0.18)'
        : 'rgba(163,45,45,0.18)';
  return (
    <span
      className="inline-block rounded-full shrink-0 transition-colors"
      style={{
        width: size,
        height: size,
        background: color,
        boxShadow: `0 0 0 3px ${ringColor}`,
      }}
    />
  );
}
