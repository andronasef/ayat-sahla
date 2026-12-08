"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

export function shareText(text: string, reference: string) {
  return `«${text}» (${reference})`;
}

export function CopyButton({ text, reference }: { text: string; reference: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareText(text, reference));
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }
  return (
    <button type="button" onClick={copy} className="icon-btn" aria-label="انسخ الآية" title={done ? "اتنسخت" : "انسخ"}>
      {done ? <Check className="size-5 text-leaf-500" /> : <Copy className="size-5" />}
    </button>
  );
}

export function ShareButton({ text, reference, path }: { text: string; reference: string; path: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText(text, reference), url });
      } catch {
        /* closed the share sheet */
      }
      return;
    }
    await navigator.clipboard.writeText(`${shareText(text, reference)}\n${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  return (
    <button type="button" onClick={share} className="icon-btn" aria-label="شارك الآية" title={copied ? "اتنسخ اللينك" : "شارك"}>
      {copied ? <Check className="size-5 text-leaf-500" /> : <Share2 className="size-5" />}
    </button>
  );
}
