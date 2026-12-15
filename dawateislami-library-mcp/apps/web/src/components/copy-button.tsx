"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (e.g. insecure context); the text stays selectable.
    }
  }

  return (
    // Fixed width so the box does not shift when the label changes.
    <button type="button" onClick={copy} className="btn btn-primary w-28 shrink-0" aria-live="polite">
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
