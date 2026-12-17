import { Fragment } from "react";

type LinesProps = {
  lines: readonly string[];
  /** Each line in its own mask, so the heading can rise into view line by line (Entrances). */
  mask?: boolean;
};

/** Copy with fixed line breaks, one block per line. */
export function Lines({ lines, mask = false }: LinesProps) {
  return (
    <>
      {lines.map((line) => (
        // The trailing space keeps words apart for screen readers and copied text.
        <Fragment key={line}>
          {mask ? (
            <span className="-mb-[.12em] block overflow-hidden pb-[.12em]">
              <span data-line className="block">
                {line}
              </span>
            </span>
          ) : (
            <span className="block">{line}</span>
          )}{" "}
        </Fragment>
      ))}
    </>
  );
}
