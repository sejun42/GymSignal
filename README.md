# LiftFeed

LiftFeed is a mobile-first MVP for turning long fitness YouTube videos into short, source-linked training tip cards. The app is a feed, not a YouTube clone or a full-video summary screen: users skim concise tips first, then open the original timestamp when a movement needs visual confirmation.

## Core Features

- Feed of AI-extracted training tips from mock creator sources
- Source tracking experiment: add a YouTube channel, fetch the latest 5 public uploads, and generate initial feed cards
- Filter tabs for body parts, set methods, saved tips, and today's routine
- Tip detail pages with source metadata and YouTube timestamp links
- Mobile YouTube app deep-link attempt with web fallback for timestamp buttons
- Source profile pages that clearly state they are not official creator accounts
- Search with a small exercise synonym dictionary
- Saved tips and today's routine stored in `localStorage`
- Transcript extraction interfaces prepared for a later LLM implementation

## Run

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

If port `3000` is already in use:

```bash
npm run dev -- -p 3001
```

## Google Login

Google login is wired through NextAuth, but it needs OAuth credentials before it can complete a real sign-in.

1. Create a Google OAuth Web Client in Google Cloud Console.
2. Add this authorized redirect URI:

```text
http://localhost:3001/api/auth/callback/google
```

3. Copy `.env.example` to `.env.local` and fill:

```bash
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=replace-with-google-oauth-client-id
GOOGLE_CLIENT_SECRET=replace-with-google-oauth-client-secret
```

This MVP currently requests only `openid email profile`. YouTube account data such as subscriptions or playlists requires additional YouTube Data API scopes and consent handling.

## Checks

```bash
npm run lint
npm run build
```

## Data Structure

Mock content lives in:

- `lib/data/mockCreators.ts`
- `lib/data/mockTips.ts`

Each tip keeps the source creator, video ID, video title, `startSec`, `endSec`, categories, body parts, exercises, short feed copy, detailed summary, application steps, target users, cautions, and a confidence score.

## Extraction Interface

The future transcript/LLM boundary is in:

- `lib/extraction/types.ts`
- `lib/extraction/mockExtractor.ts`
- `lib/extraction/prompt.ts`

The current extractor is intentionally a mock. It does not crawl YouTube, store videos, or copy transcripts. Later work can replace `mockExtractTips` with a YouTube transcript input pipeline and an LLM call that returns the same `ExtractedTip[]` shape.

## Source Tracking Direction

The local MVP includes a `/sources` screen that accepts a channel URL, `@handle`, video URL, or channel ID. It resolves the source, reads the public channel feed, and generates metadata-based initial cards for the latest 5 videos.

The current local analyzer now attempts to fetch public auto-captions for the latest 5 videos with `yt-dlp`, analyzes timestamped transcript chunks, and stores only generated tip cards. If a video has no accessible public captions or YouTube rate-limits the caption request, the app creates a clearly marked fallback card instead of pretending analysis succeeded.

For production, the better upload-detection path is not reading mobile YouTube app notifications. Use one of these server-side approaches:

- YouTube WebSub/PubSubHubbub push notifications for near-real-time channel upload/update events.
- YouTube Data API polling: resolve a channel's uploads playlist, then call `playlistItems.list` for recent uploads.
- RSS polling as a lightweight fallback for public channels.

The analysis worker should then fetch allowed metadata/transcript inputs, remove ads/sponsorship chatter, run LLM extraction, and persist only source-linked tip cards.

API key guidance:

- No YouTube API key is required for the current local RSS + public-caption experiment.
- A YouTube Data API key is recommended for production-grade channel/video metadata, quota tracking, and official `channels.list` / `playlistItems.list` calls.
- YouTube Captions API generally does not provide arbitrary public creator captions to third-party apps; it is mainly for caption tracks the authenticated channel owner can access.
- An LLM API key, such as `OPENAI_API_KEY`, is needed for higher-quality semantic extraction beyond the current heuristic transcript classifier.
- If a video has no public captions, full analysis requires audio transcription, which needs a separate STT pipeline and careful policy/copyright handling.

## Later Work

- YouTube Data API metadata ingestion
- Transcript input automation
- LLM-based tip extraction
- Personalized recommendations
- Weekly newsletter
- More robust creator source profiles
- Routine-aware recommendation scoring
