# LiftFeed / GymSignal Handoff

## Current Status

This workspace contains a Next.js App Router MVP for a fitness YouTube tip feed. The product goal is to let a user follow/select fitness YouTubers, analyze recent uploads, extract useful training insights, and show those insights as short feed cards with source timestamps.

Local app URL used during development:

```bash
http://localhost:3001
```

Port `3000` was already occupied on this machine, so development has been running on `3001`.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- React local state and localStorage
- NextAuth Google OAuth scaffold
- YouTube public RSS feed lookup
- `yt-dlp` installed locally under `.tools/yt-dlp` for public auto-caption experiments

## Main Features Implemented

- Mobile-first feed UI with compact text cards
- Mock tip data and mock creator profiles
- Tip detail pages with timestamp links
- YouTube mobile deep-link attempt with web fallback
- Save tips with localStorage
- Today routine matching with localStorage
- Search with simple exercise synonym dictionary
- Source tracking page at `/sources`
- Add YouTube source by channel URL, `@handle`, video URL, or channel ID
- Fetch latest 5 public uploads from YouTube channel RSS
- Attempt to fetch public auto-captions for those 5 videos
- Generate feed cards from timestamped transcript chunks when captions are available
- Generate clear fallback cards when captions are missing or YouTube rate-limits caption requests
- Generated source cards are persisted in localStorage and merged into home/search/routine
- Generated card detail pages now read localStorage data and show per-video detail blocks
- Google login UI and NextAuth route are scaffolded, but real credentials are still needed

## Important Files

- `app/page.tsx`: home feed entry
- `app/sources/page.tsx`: source tracking UI entry
- `components/sources/SourceManager.tsx`: user-facing source analysis screen
- `components/feed/TipCard.tsx`: compact feed card
- `components/tip/TipDetailPageClient.tsx`: detail page that reads both mock and generated tips
- `lib/hooks/useSourceAnalysis.ts`: generated source/tip localStorage state and API call
- `app/api/youtube/analyze-source/route.ts`: latest-5 source analysis API
- `lib/youtube/rss.ts`: channel resolve and recent video RSS parsing
- `lib/youtube/captions.ts`: temporary `yt-dlp` auto-caption extraction
- `lib/sources/transcriptAnalyzer.ts`: heuristic transcript chunk classifier
- `lib/data/mockTips.ts`: hand-written mock cards and early Chris Bumstead test cards
- `lib/data/mockCreators.ts`: mock/source profile seed data
- `.env.example`: auth/API key placeholders

## Current Analysis Flow

1. User enters a YouTube source in `/sources`.
2. Server resolves channel ID.
3. Server reads public channel RSS feed.
4. Server selects latest 5 videos.
5. For each video, server tries to fetch public auto-captions using `yt-dlp`.
6. If captions are available:
   - captions are chunked by timestamp windows,
   - chunks are scored by exercise/training keywords,
   - top chunks become feed cards.
7. If captions are unavailable or rate-limited:
   - a fallback card is generated with `자막 분석 대기`.
8. Client stores generated source, creator, and tips in localStorage.
9. Home/search/routine/detail read those generated tips.

## Known Limitations

- Generated tips are currently stored only in browser localStorage. They will not follow the user to another browser/device.
- There is no database yet.
- The transcript analyzer is heuristic, not LLM-based.
- Caption availability varies by video. Some videos have no public auto-captions, and YouTube may return 429 for caption requests.
- `yt-dlp` is suitable for local experimentation, but production needs a policy-safe ingestion design.
- YouTube API key is not required for the current RSS experiment, but is recommended for production metadata workflows.
- Google login is scaffolded but not wired to real OAuth credentials.
- YouTube upload monitoring is not implemented yet. Recommended production direction is WebSub/PubSubHubbub or Data API polling.

## API Key Guidance

Current local experiment:

- No YouTube API key required for public RSS.
- No LLM API key required for heuristic transcript chunking.

Production direction:

- `YOUTUBE_API_KEY`: official channel/video metadata via YouTube Data API.
- `OPENAI_API_KEY`: higher-quality semantic tip extraction from transcript chunks.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Google account login.
- If a video has no captions, audio transcription requires a separate STT pipeline and careful copyright/policy handling.

## Environment Variables

Create `.env.local` from `.env.example`:

```bash
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=replace-with-google-oauth-client-id
GOOGLE_CLIENT_SECRET=replace-with-google-oauth-client-secret
YOUTUBE_API_KEY=optional-for-official-youtube-data-api
OPENAI_API_KEY=optional-for-future-llm-tip-extraction
```

## Run Locally

```bash
npm install
npm run dev -- -p 3001
```

## Validation Already Run

The following checks passed after the latest changes:

```bash
npm run lint
npx tsc --noEmit
```

Production build was run earlier successfully, but later iterations used lint/typecheck only because Next build was slow in the Windows sandbox.

## Suggested Next Steps

1. Add a real database such as Supabase/Postgres.
2. Move generated source/tip persistence from localStorage to DB.
3. Add authenticated user ownership for tracked YouTube sources.
4. Replace heuristic transcript classifier with LLM extraction:
   - chunk transcript,
   - remove ads/sponsorship/greetings,
   - return strict JSON `ExtractedTip[]`,
   - persist source-linked cards only.
5. Add background job queue for source analysis.
6. Add upload detection:
   - YouTube WebSub for near-real-time channel updates, or
   - periodic Data API/RSS polling.
7. Improve creator/source profile for generated sources.
8. Add a re-analysis button per source and per video.
9. Add a “caption unavailable” queue for videos that need manual transcript or STT.
10. Add tests around RSS parsing, caption parsing, and generated detail page routing.

## Notes For Next Device

- Do not commit `node_modules`, `.next`, `.tools`, or `.next-dev*.log`.
- The current `.gitignore` excludes those.
- If `.tools/yt-dlp` is missing on a new machine, either reinstall with:

```bash
python -m pip install yt-dlp -t .tools/yt-dlp
```

or replace the local caption extraction path with a production ingestion service.

## GitHub Upload Status

At handoff time, this workspace did not start as a git repository. The GitHub connector account available in Codex is `sejun42`, but there was no existing `GymSignal` or `LiftFeed` repository in the accessible repo list, and `gh` CLI was not installed locally.

Recommended upload target:

```text
sejun42/GymSignal
```

private repo is recommended until credentials, API behavior, and policy decisions are finalized.
