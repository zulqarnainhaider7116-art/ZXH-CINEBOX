import { NextRequest, NextResponse } from "next/server";
import { getAoneroomStreams } from "@/lib/aoneroom";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  const track = searchParams.get("track") || id;
  const season = Number(searchParams.get("season")) || 0;
  const episode = Number(searchParams.get("episode")) || 0;
  const source = searchParams.get("utm_source") || "";
  try {
    const qualities = await getAoneroomStreams(id, season, episode, track, source);
    return NextResponse.json({ qualities }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Aoneroom stream request failed" }, { status: 502 });
  }
}