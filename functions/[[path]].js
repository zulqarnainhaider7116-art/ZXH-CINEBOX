const UPSTREAM_ORIGIN = "https://zxh-cinebox.vercel.app";

export async function onRequest({ request }) {
  const incoming = new URL(request.url);
  const target = new URL(incoming.pathname + incoming.search, UPSTREAM_ORIGIN);

  const upstreamRequest = new Request(target, request);
  return fetch(upstreamRequest);
}
