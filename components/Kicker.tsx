/** A small spaced label over a heading: "Visit, a short line, The best way to decide". */
export function Kicker({ parts, className = "" }: { parts: readonly [string, string] | readonly string[]; className?: string }) {
  const [a, b] = parts;
  return (
    <p className={`flex items-center gap-[14px] text-[12px] font-semibold uppercase tracking-[.28em] ${className}`}>
      <span>{a}</span>
      {b && (
        <>
          <i aria-hidden="true" className="block h-px w-[34px] bg-current opacity-60" />
          <span>{b}</span>
        </>
      )}
    </p>
  );
}
