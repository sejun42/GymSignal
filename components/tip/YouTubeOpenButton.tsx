"use client";

import { ExternalLink, PlayCircle } from "lucide-react";
import { buildYouTubeTimestampUrl, buildYouTubeVideoUrl } from "@/lib/utils/youtube";

type YouTubeOpenButtonProps = {
  videoId: string;
  startSec?: number;
  label: string;
  variant?: "primary" | "secondary" | "icon";
};

function buildMobileDeepLink(videoId: string, startSec: number | undefined, webUrl: string) {
  const encodedFallback = encodeURIComponent(webUrl);
  const timestamp = typeof startSec === "number" ? `&t=${startSec}s` : "";
  const userAgent = window.navigator.userAgent.toLowerCase();

  if (userAgent.includes("android")) {
    return `intent://www.youtube.com/watch?v=${videoId}${timestamp}#Intent;scheme=https;package=com.google.android.youtube;S.browser_fallback_url=${encodedFallback};end`;
  }

  if (/iphone|ipad|ipod/.test(userAgent)) {
    return `youtube://www.youtube.com/watch?v=${videoId}${timestamp}`;
  }

  return webUrl;
}

export function YouTubeOpenButton({
  videoId,
  startSec,
  label,
  variant = "primary"
}: YouTubeOpenButtonProps) {
  const webUrl =
    typeof startSec === "number" ? buildYouTubeTimestampUrl(videoId, startSec) : buildYouTubeVideoUrl(videoId);

  function openYouTube() {
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isMobile = /android|iphone|ipad|ipod/.test(userAgent);

    if (!isMobile) {
      window.open(webUrl, "_blank", "noopener,noreferrer");
      return;
    }

    const fallback = window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        window.location.href = webUrl;
      }
    }, 900);

    window.addEventListener(
      "pagehide",
      () => {
        window.clearTimeout(fallback);
      },
      { once: true }
    );

    window.location.href = buildMobileDeepLink(videoId, startSec, webUrl);
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={openYouTube}
        className="inline-flex h-10 w-11 items-center justify-center rounded-md border border-zinc-200 bg-white text-ink hover:bg-zinc-50"
        aria-label={label}
      >
        <ExternalLink size={18} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openYouTube}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-md px-4 text-sm font-black transition ${
        variant === "primary"
          ? "bg-lift-red text-white hover:bg-red-600"
          : "border border-zinc-200 bg-white text-ink hover:bg-zinc-50"
      }`}
    >
      {variant === "primary" ? <PlayCircle size={18} /> : <ExternalLink size={18} />}
      {label}
    </button>
  );
}
