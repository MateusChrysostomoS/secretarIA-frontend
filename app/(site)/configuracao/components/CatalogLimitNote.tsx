// CatalogLimitNote — the counter ("34/40") and, at or over the limit, the
// warning for one list (TASK-082). The numbers and the sentences come from
// lib/whatsapp-limits.ts::catalogLimitStatus; this file is only the view.
//
// The warning is words + an icon, never colour alone: the triangle is
// decorative (aria-hidden) and the sentence carries the meaning.
import type { CatalogLimitStatus } from "@/lib/whatsapp-limits";

export function CatalogLimitNote({
  label,
  status,
}: {
  label: string;
  status: CatalogLimitStatus;
}) {
  const warn = status.state !== "ok";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
      <span
        style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-soft)" }}
        data-testid="catalog-limit-counter"
      >
        {label}: {status.counter}
      </span>
      {warn && status.warning && (
        <div
          role="status"
          style={{
            display: "flex", alignItems: "flex-start", gap: 8,
            fontSize: 12.5, lineHeight: 1.5, padding: "9px 12px", borderRadius: 10,
            color: "var(--st-pending-ink, #9a6b00)",
            background: "var(--surface-2)", border: "1px solid var(--st-pending-ink, #9a6b00)",
          }}
        >
          <svg
            width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}
          >
            <path d="M12 3L2 20h20L12 3zM12 10v4M12 17.5v.01" />
          </svg>
          <span>{status.warning}</span>
        </div>
      )}
    </div>
  );
}
