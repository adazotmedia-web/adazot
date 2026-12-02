import { cn } from "@/lib/utils";

/**
 * Marks business details that haven't been provided yet, so nothing on the
 * site is invented. Disappears automatically once the value is set in the CMS.
 */
export function Placeholder({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("placeholder-chip", className)}>
      <span aria-hidden="true">＋</span>
      <span>
        <span className="sr-only">Placeholder: </span>
        {children}
      </span>
    </span>
  );
}
