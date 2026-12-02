import { Fragment } from "react";
import { cn } from "@/lib/utils";

/**
 * Renders CMS text where *wrapped words* become the italic serif accent and
 * line breaks are kept. Plain text only — no HTML is ever injected.
 */
export function AccentText({ text, accentClassName }: { text: string; accentClassName?: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 ? <br /> : null}
          {line.split(/(\*[^*\n]+\*)/g).map((part, j) =>
            part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
              <em
                key={j}
                className={cn("font-serif font-normal italic", accentClassName)}
              >
                {part.slice(1, -1)}
              </em>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  );
}
