const UPSTREAM_ORIGIN = "https://zxh-cinebox.vercel.app";
const AONEROOM_API = "https://h5-api.aoneroom.com/wefeed-h5api-bff";
const AONEROOM_SITE = "https://movieboxonline.net";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" }
  });
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

let aoneroomGuestToken = "";
let aoneroomTokenAt = 0;

function aoneroomHeaders(token = "") {
  return {
    "accept": "application/json",
    "content-type": "application/json",
    "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36",
    "x-client-info": '{"timezone":"Asia/Karachi"}',
    "x-request-lang": "en",
    "x-vip-restrict": "1",
    "x-no-high-risk-restrict": "0",
    "origin": AONEROOM_SITE,
    "referer": AONEROOM_SITE + "/",
    ...(token ? { "authorization": "Bearer " + token } : {})
  };
}

async function getAoneroomGuestToken() {
  if (aoneroomGuestToken && Date.now() - aoneroomTokenAt < 20 * 60 * 1000) return aoneroomGuestToken;
  const response = await fetch(AONEROOM_API + "/home?host=movieboxonline.net", { headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36", "referer": AONEROOM_SITE + "/" }, cf: { cacheTtl: 0 } });
  if (!response.ok) throw new Error("Aoneroom guest-token request HTTP " + response.status);
  const raw = response.headers.get("x-user");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.token) {
        aoneroomGuestToken = parsed.token;
        aoneroomTokenAt = Date.now();
        return aoneroomGuestToken;
      }
    } catch {}
  }
  const cookie = response.headers.get("set-cookie") || "";
  const match = cookie.match(/(?:^|[,; ]+)token=([^;]+)/);
  if (match) {
    aoneroomGuestToken = match[1];
    aoneroomTokenAt = Date.now();
    return aoneroomGuestToken;
  }
  throw new Error("Aoneroom guest token unavailable (HTTP " + response.status + ")");
}

async function aoneroomFetch(path, retry = true) {
  const token = await getAoneroomGuestToken();
  const separator = path.includes("?") ? "&" : "?";
  const url = AONEROOM_API + path + separator + "host=movieboxonline.net";
  const response = await fetch(url, { headers: aoneroomHeaders(token), cf: { cacheTtl: 0 } });
  if (response.status === 401 && retry) {
    aoneroomGuestToken = "";
    aoneroomTokenAt = 0;
    return aoneroomFetch(path, false);
  }
  if (response.status === 429) {
    const wait = response.headers.get("retry-after") || "";
    throw new Error("Aoneroom rate-limited requests (HTTP 429)" + (wait ? "; retry after " + wait + " seconds" : ""));
  }
  if (!response.ok) throw new Error("Aoneroom upstream HTTP " + response.status);
  const payload = await response.json();
  if (!payload || payload.code !== 0) throw new Error(payload?.message || "Aoneroom catalogue unavailable");
  return payload.data;
}

function pageShell(title, body, script = "") {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#10141d"><title>${safe(title)} · CineBox</title><style>
  *{box-sizing:border-box}body{margin:0;background:#0d1119;color:#f5f7fb;font:15px system-ui,-apple-system,Segoe UI,sans-serif}a{color:inherit;text-decoration:none}.top{height:66px;display:flex;align-items:center;justify-content:space-between;padding:0 max(5vw,18px);border-bottom:1px solid #ffffff18;background:#111722}.brand{font-weight:850;font-size:22px;letter-spacing:-1px}.brand span{color:#6aa7ff}.top a:last-child{color:#9fc5ff}.wrap{max-width:1200px;margin:auto;padding:34px 20px 70px}.head{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap}.eyebrow{font-size:11px;letter-spacing:2px;color:#8db9ff;font-weight:800}.head h1{font-size:clamp(28px,5vw,44px);margin:8px 0}.muted{color:#9ba7b8}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:22px;margin-top:28px}.item{min-width:0}.poster{aspect-ratio:2/3;border-radius:13px;overflow:hidden;background:#202938;position:relative}.poster img{width:100%;height:100%;object-fit:cover}.type{position:absolute;left:8px;bottom:8px;background:#101722d9;padding:5px 8px;border-radius:6px;font-size:10px;font-weight:800}.item strong{display:block;margin-top:10px;line-height:1.35}.meta{display:flex;justify-content:space-between;color:#9ba7b8;font-size:12px;margin-top:5px}.notice,.state{margin-top:22px;padding:16px 18px;border:1px solid #ffffff18;border-radius:12px;background:#ffffff08;color:#aeb9c9}.detail{display:grid;grid-template-columns:minmax(180px,270px) 1fr;gap:28px;margin-top:26px}.detail img{width:100%;border-radius:14px}.detail h1{font-size:clamp(27px,5vw,42px);margin:0 0 12px}.btn{display:inline-block;padding:11px 16px;border-radius:9px;background:#2467c9;color:white;font-weight:750;border:0;cursor:pointer;margin:5px 6px 5px 0}.quality{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.quality a{padding:10px 14px;border:1px solid #ffffff25;border-radius:9px;background:#ffffff0b}.loading{padding:35px 0;color:#aab5c5}@media(max-width:600px){.detail{grid-template-columns:1fr}.detail img{max-width:210px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
  </style></head><body><header class="top"><a class="brand" href="/">▶ Cine<span>Box</span></a><a href="/">Back to CineBox</a></header>${body}<script>${script}</script></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
}

async function handleAoneroom(request, pathname, search) {
  if (pathname === "/api/aoneroom/catalog") {
    try {
      const data = await aoneroomFetch("/subject/trending?page=1&perPage=30");
      const list = Array.isArray(data) ? data : data?.subjectList || data?.items || [];
      return json({ items: list.filter(x => x && (x.subjectType === 1 || x.subjectType === 2)).map(x => ({
        id: String(x.subjectId || ""), path: String(x.detailPath || ""), title: String(x.title || "Untitled"),
        type: x.subjectType === 1 ? "MOVIE" : "SERIES",
        cover: typeof x.cover === "string" ? x.cover : x.cover?.url || "",
        year: String(x.releaseDate || "").slice(0,4), rating: String(x.imdbRatingValue || "")
      })).filter(x => x.id && x.path) });
    } catch (e) { return json({ error: e.message }, 502); }
  }
  if (pathname === "/api/aoneroom/detail") {
    const detailPath = search.get("path") || "";
    if (!/^[a-zA-Z0-9_-]{4,180}$/.test(detailPath)) return json({ error: "Invalid title ID" }, 400);
    try {
      const data = await aoneroomFetch("/detail?detailPath=" + encodeURIComponent(detailPath));
      const s = data?.subject;
      if (!s) return json({ error: "Title not found" }, 404);
      return json({ detail: {
        id: String(s.subjectId || ""), path: detailPath, title: String(s.title || "Untitled"),
        type: s.subjectType === 1 ? "MOVIE" : "SERIES",
        cover: typeof s.cover === "string" ? s.cover : s.cover?.url || "",
        description: String(s.description || data.metadata?.description || ""),
        year: String(s.releaseDate || "").slice(0,4), rating: String(s.imdbRatingValue || ""),
        seasons: (data.resource?.seasons || []).map(x => ({ season: Number(x.se) || 1, maxEp: Number(x.maxEp) || 1 }))
      }});
    } catch (e) { return json({ error: e.message }, 502); }
  }
  if (pathname === "/api/aoneroom/streams") {
    const detailPath = search.get("path") || "";
    const season = Math.max(0, Number(search.get("season")) || 0);
    const episode = Math.max(0, Number(search.get("episode")) || 0);
    if (!/^[a-zA-Z0-9_-]{4,180}$/.test(detailPath)) return json({ error: "Invalid title ID" }, 400);
    try {
      const data = await aoneroomFetch("/detail?detailPath=" + encodeURIComponent(detailPath));
      const subject = data?.subject;
      if (!subject) return json({ error: "Title not found" }, 404);
      const isTv = subject.subjectType !== 1;
      const se = isTv ? Math.max(1, season || 1) : 0;
      const ep = isTv ? Math.max(1, episode || 1) : 0;
      const playPath = "/subject/play?subjectId=" + encodeURIComponent(subject.subjectId) + "&se=" + se + "&ep=" + ep + "&detailPath=" + encodeURIComponent(detailPath);
      let play = await aoneroomFetch(playPath);
      let streams = Array.isArray(play?.streams) ? play.streams : [];
      if (!streams.length) {
        try {
          const dl = await aoneroomFetch("/subject/download?subjectId=" + encodeURIComponent(subject.subjectId) + "&se=" + se + "&ep=" + ep + "&detailPath=" + encodeURIComponent(detailPath));
          streams = Array.isArray(dl?.downloads) ? dl.downloads : [];
        } catch {}
      }
      return json({ streams: streams.filter(x => typeof x.url === "string" && x.url.startsWith("https://") && !x.vipLocked).map(x => ({ resolution: Number(x.resolutions || x.resolution) || 0, url: x.url })).sort((a,b)=>b.resolution-a.resolution) });
    } catch (e) { return json({ error: e.message }, 502); }
  }
  if (pathname === "/aoneroom" || pathname === "/aoneroom/") {
    const body = '<main class="wrap"><div class="head"><div><div class="eyebrow">SEPARATE CATALOGUE</div><h1>Aoneroom Discover</h1><div class="muted">Trending movies and series · CineBox</div></div></div><div class="notice">Aoneroom catalogue and playback are separate from the existing CineBox catalogue.</div><div id="catalog" class="loading">Loading Aoneroom catalogue…</div></main>';
    const script = `const root=document.getElementById('catalog');fetch('/api/aoneroom/catalog').then(r=>r.json()).then(d=>{if(d.error)throw Error(d.error);if(!d.items.length){root.textContent='No titles are available right now.';return}root.className='grid';root.innerHTML=d.items.map(x=>'<a class="item" href="/aoneroom/'+encodeURIComponent(x.path)+'"><div class="poster">'+(x.cover?'<img loading="lazy" src="'+x.cover.replace(/["<>]/g,'')+'" alt="">':'')+'<span class="type">'+x.type+'</span></div><strong>'+esc(x.title)+'</strong><div class="meta"><span>'+esc(x.year)+'</span><span>'+esc(x.rating)+'</span></div></a>').join('')}).catch(e=>{root.className='state';root.textContent='Catalogue unavailable: '+e.message});function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}`;
    return pageShell("Aoneroom Discover", body, script);
  }
  if (pathname.startsWith("/aoneroom/")) {
    const detailPath = decodeURIComponent(pathname.slice("/aoneroom/".length));
    if (!/^[a-zA-Z0-9_-]{4,180}$/.test(detailPath)) return new Response("Not found", { status: 404 });
    const body = '<main class="wrap"><div id="detail" class="loading">Loading title…</div></main>';
    const script = `const id=${JSON.stringify(detailPath)};const root=document.getElementById('detail');fetch('/api/aoneroom/detail?path='+encodeURIComponent(id)).then(r=>r.json()).then(d=>{if(d.error)throw Error(d.error);const x=d.detail;root.innerHTML='<div class="detail">'+(x.cover?'<img src="'+x.cover.replace(/["<>]/g,'')+'" alt="">':'<div></div>')+'<section><div class="eyebrow">AONEROOM · '+x.type+'</div><h1>'+esc(x.title)+'</h1><p class="muted">'+esc(x.year)+' · ★ '+esc(x.rating)+'</p><p>'+esc(x.description)+'</p><div id="episode"></div><div id="qualities" class="quality"></div></section></div>';const ep=document.getElementById('episode');if(x.type==='SERIES'&&x.seasons.length){ep.innerHTML='<label>Season <select id="season">'+x.seasons.map(s=>'<option value="'+s.season+'">'+s.season+'</option>').join('')+'</select></label> <label>Episode <select id="episodeNo"></select></label> <button class="btn" id="play">Load streams</button>';const ss=document.getElementById('season'),ee=document.getElementById('episodeNo');function fill(){const s=x.seasons.find(z=>z.season===Number(ss.value))||x.seasons[0];ee.innerHTML=Array.from({length:Math.min(s.maxEp,100)},(_,i)=>'<option value="'+(i+1)+'">Episode '+(i+1)+'</option>').join('')}ss.onchange=fill;fill();document.getElementById('play').onclick=()=>load(ss.value,ee.value)}else{ep.innerHTML='<button class="btn" id="play">Load streams</button>';document.getElementById('play').onclick=()=>load(0,0)} }).catch(e=>{root.className='state';root.textContent='Unable to load title: '+e.message});function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}function load(season,episode){const q=document.getElementById('qualities');q.textContent='Loading streams…';fetch('/api/aoneroom/streams?path='+encodeURIComponent(id)+'&season='+season+'&episode='+episode).then(r=>r.json()).then(d=>{if(d.error)throw Error(d.error);q.innerHTML=d.streams.length?d.streams.map(s=>'<a href="'+s.url.replace(/["<>]/g,'')+'" target="_blank" rel="noopener">▶ '+s.resolution+'p</a>').join(''):'No playable streams returned.'}).catch(e=>q.textContent=e.message)}`;
    return pageShell("Aoneroom", body, script);
  }
  return null;
}

export async function onRequest({ request }) {
  const incoming = new URL(request.url);
  const aoneroom = await handleAoneroom(request, incoming.pathname, incoming.searchParams);
  if (aoneroom) return aoneroom;

  const target = new URL(incoming.pathname + incoming.search, UPSTREAM_ORIGIN);
  const upstream = await fetch(new Request(target, request));
  if (upstream.headers.get("content-type")?.includes("text/html")) {
    const html = await upstream.text();
    const inject = `<script>(()=>{const add=()=>document.querySelectorAll("header nav, .dropdown nav").forEach(n=>{if(!n.querySelector('a[href="/aoneroom"]')){const a=document.createElement("a");a.href="/aoneroom";a.textContent="Aoneroom";n.appendChild(a)}});if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add()})();</script>`;
    return new Response(html.replace("</body>", inject + "</body>"), { status: upstream.status, statusText: upstream.statusText, headers: upstream.headers });
  }
  return upstream;
}
