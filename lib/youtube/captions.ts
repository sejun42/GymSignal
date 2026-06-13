import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { TranscriptItem } from "@/lib/extraction/types";

const execFileAsync = promisify(execFile);

type Json3CaptionEvent = {
  tStartMs?: number;
  dDurationMs?: number;
  segs?: Array<{
    utf8?: string;
  }>;
};

type Json3CaptionFile = {
  events?: Json3CaptionEvent[];
};

function getYtDlpPath() {
  return path.join(process.cwd(), ".tools", "yt-dlp");
}

function cleanCaptionText(value: string) {
  return value
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchAutoCaptionTranscript(videoId: string): Promise<TranscriptItem[]> {
  const ytDlpPath = getYtDlpPath();

  if (!existsSync(ytDlpPath)) {
    throw new Error("yt-dlp가 설치되어 있지 않습니다. `.tools/yt-dlp`를 먼저 준비해야 합니다.");
  }

  const tempDir = path.join(tmpdir(), `liftfeed-${randomUUID()}`);
  await mkdir(tempDir, { recursive: true });

  try {
    const outputTemplate = path.join(tempDir, `${videoId}.%(ext)s`);
    const env = {
      ...process.env,
      ALL_PROXY: "",
      HTTP_PROXY: "",
      HTTPS_PROXY: "",
      PYTHONIOENCODING: "utf-8",
      PYTHONPATH: ytDlpPath,
      all_proxy: "",
      http_proxy: "",
      https_proxy: ""
    };

    await execFileAsync(
      "python",
      [
        "-m",
        "yt_dlp",
        "--skip-download",
        "--write-auto-subs",
        "--proxy",
        "",
        "--sub-langs",
        "ko-orig,en-orig",
        "--sub-format",
        "json3",
        "-o",
        outputTemplate,
        `https://www.youtube.com/watch?v=${videoId}`
      ],
      {
        env,
        timeout: 90000,
        windowsHide: true,
        maxBuffer: 1024 * 1024 * 5
      }
    );

    const files = await readdir(tempDir);
    const captionFile = files.find((file) => file.endsWith(".json3"));

    if (!captionFile) {
      return [];
    }

    const raw = await readFile(path.join(tempDir, captionFile), "utf-8");
    const parsed = JSON.parse(raw) as Json3CaptionFile;

    return (parsed.events ?? [])
      .map((event) => {
        const text = cleanCaptionText((event.segs ?? []).map((segment) => segment.utf8 ?? "").join(""));

        return {
          text,
          startSec: Math.round((event.tStartMs ?? 0) / 1000),
          durationSec: event.dDurationMs ? Math.max(1, Math.round(event.dDurationMs / 1000)) : undefined
        };
      })
      .filter((item) => item.text.length > 0);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}
