# CineBox

A Next.js App Router OTT discovery interface built with TypeScript, CSS Modules and custom light-clay styling. TMDB credentials stay on the server.

## Requirements

- Node.js 20.9 or newer
- A TMDB API key and/or TMDB Read Access Token from your TMDB account

## Run locally

```bash
cp .env.local.example .env.local
# Edit .env.local and add your TMDB credentials
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm run start
```

## Environment variables

- `TMDB_API_KEY`: TMDB v3 API key (optional when using the Read Access Token).
- `TMDB_READ_TOKEN`: TMDB API Read Access Token (recommended).

Do not add a `NEXT_PUBLIC_` prefix. These values are only read by server-side code and the server proxy route.

## Authorized playback sources

The app intentionally ships with no third-party stream providers. Add only content you own or are explicitly licensed to distribute in `src/config/authorizedSources.ts`. Supported source declarations are `mp4` and `hls`; playback availability depends on browser codec and HLS support.

## Notes

- TMDB images are loaded from `image.tmdb.org` using Next Image remote patterns.
- Server-side TMDB responses use a one-hour revalidation window.
- The watchlist is stored in the visitor's browser `localStorage`.
- TMDB metadata is informational; a listed video language is not proof of a title's complete audio-track availability.
