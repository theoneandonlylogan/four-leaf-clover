"use client";

import { useEffect, useState } from "react";
import type { SubmissionRecap } from "@/lib/types";
import { ShareCard } from "./ShareCard";

export function SharePanel({
  recap,
  onClose,
}: {
  recap: SubmissionRecap;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    setUrl(`${window.location.origin}/s/${recap.shareId}`);
  }, [recap.shareId]);

  async function share() {
    if (navigator.share) {
      await navigator.share({
        title: "Four-Leaf Clover",
        text: `${recap.totalPoints}/400 · streak ${recap.streakAtSubmit}`,
        url,
      });
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  return (
    <div className="fixed inset-0 z-20 grid place-items-end bg-ink/40 p-4">
      <div className="w-full max-w-[430px] rounded-3xl bg-cream p-4">
        <ShareCard recap={recap} />
        <p className="mt-3 break-all text-xs text-weed">{url}</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={share}
            className="flex-1 rounded-full bg-moss py-3 text-cream"
          >
            {copied ? "Link copied" : "Share link"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white px-4 py-3 text-moss"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
