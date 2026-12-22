"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title} — ${url}`);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2.5 border-y border-[#D5DBD7] py-4">
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4B5550]">
        <Share2 className="h-4 w-4 text-[#0B6B46]" aria-hidden="true" />
        শেয়ার করুন:
      </span>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[38px] items-center rounded-md border border-[#D5DBD7] bg-white px-3.5 text-sm font-bold text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
      >
        Facebook
      </a>
      <a
        href={`https://wa.me/?text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[38px] items-center rounded-md border border-[#D5DBD7] bg-white px-3.5 text-sm font-bold text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
      >
        WhatsApp
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D5DBD7] bg-[#EDF6F2] px-3.5 text-sm font-bold text-[#0B6B46] hover:border-[#0B6B46]"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" aria-hidden="true" />
            কপি হয়েছে
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" aria-hidden="true" />
            লিংক কপি করুন
          </>
        )}
      </button>
    </div>
  );
}
