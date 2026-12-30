"use client";

import { useState } from "react";
import { DISCORD_LIMIT, splitForDiscord } from "@/lib/markdown";

export function CopyMarkdown({ markdown, disabled = false }: { markdown: string; disabled?: boolean }) {
  const parts = splitForDiscord(markdown);
  const [notice, setNotice] = useState("");

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`${label} copied.`);
    } catch {
      setNotice("Copying was blocked. Select the text in the preview and copy it by hand.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {parts.length === 1 ? (
          <button type="button" className="btn-solid" disabled={disabled} onClick={() => copy(parts[0], "Markdown")}>
            Copy Discord Markdown
          </button>
        ) : (
          parts.map((part, i) => (
            <button type="button" key={i} className="btn" disabled={disabled}
              onClick={() => copy(part, `Message ${i + 1} of ${parts.length}`)}>
              Copy message {i + 1} of {parts.length}
            </button>
          ))
        )}
      </div>
      <p className="mt-2 text-sm text-muted">
        {markdown.length.toLocaleString("en-GB")} characters.
        {parts.length > 1 && ` Over Discord's ${DISCORD_LIMIT.toLocaleString("en-GB")}-character message limit, so post the parts in order.`}
      </p>
      <p role="status" className="mt-1 min-h-6 text-sm text-gold">{notice}</p>
    </div>
  );
}
