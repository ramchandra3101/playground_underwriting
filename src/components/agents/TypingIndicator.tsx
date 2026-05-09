'use client';

export function TypingIndicator() {
  return (
    <div className="self-start inline-flex gap-1 items-center bg-white border border-gray-200 rounded-2xl px-3 py-2">
      <span
        className="block rounded-full animate-typing"
        style={{
          width: 7,
          height: 7,
          background: 'var(--muted)',
          opacity: 0.5,
        }}
      />
      <span
        className="block rounded-full animate-typing"
        style={{
          width: 7,
          height: 7,
          background: 'var(--muted)',
          opacity: 0.5,
          animationDelay: '0.15s',
        }}
      />
      <span
        className="block rounded-full animate-typing"
        style={{
          width: 7,
          height: 7,
          background: 'var(--muted)',
          opacity: 0.5,
          animationDelay: '0.3s',
        }}
      />
    </div>
  );
}
