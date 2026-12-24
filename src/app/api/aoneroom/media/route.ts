import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_HOST = (host: string) =>
  host === "macdn.aoneroom.com" ||
  host.endsWith(".aoneroom.com") ||
  host.endsWith(".hakunaymatata.com");

export async function GET(request: NextRequest) {
  const raw = new URL(request.url).searchParams.get("url") || "";
  let target: URL;
  try { target = new URL(raw); }
  catch { return NextResponse.json({ error: "Invalid media URL" }, { status: 400 }); }
  if (target.protocol !== "https:" || !ALLOWED_HOST(target.hostname)) {
    return NextResponse.json({ error: "Media host is not allowed" }, { status: 403 });
  }
  try {
    const headers = new Headers({
      Accept: request.headers.get("accept") || "*/*",
      Referer: "https://movieboxonline.net/",
      "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/152.0.0.0 Safari/537.36",
    });
    const range = request.headers.get("range");
    if (range) headers.set("Range", range);
    const upstream = await fetch(target.toString(), { headers, cache: "no-store", signal: AbortSignal.timeout(30000) });
    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json({ error: "Media server returned HTTP " + upstream.status }, { status: upstream.status });
    }
    const responseHeaders = new Headers();
    for (const key of ["content-type", "content-length", "content-range", "accept-ranges", "last-modified"]) {
      const value = upstream.headers.get(key);
      if (value) responseHeaders.set(key, value);
    }
    responseHeaders.set("Cache-Control", "no-store");
    responseHeaders.set("X-Content-Type-Options", "nosniff");
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return NextResponse.json({ error: "Unable to fetch media from Aoneroom CDN" }, { status: 502 });
  }
}