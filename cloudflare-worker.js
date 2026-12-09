// NMA Library page-turn helper (Cloudflare Worker, free plan).
// It fetches a book from one of your open OneDrive links and hands it to the library
// so the page-turn reader can show it. It only works for your library site and your
// Academy OneDrive address, so nobody can use it for anything else.
const SITE = "https://alextesla17.github.io";                       // your library's address (no path)
const ONEDRIVE = "nationalmaritimeaacademy-my.sharepoint.com";      // your OneDrive address

export default {
  async fetch(request) {
    const cors = {"Access-Control-Allow-Origin": SITE, "Access-Control-Expose-Headers": "Content-Length", "Vary": "Origin"};
    if (request.method === "OPTIONS") return new Response(null, {headers: {...cors, "Access-Control-Allow-Methods": "GET"}});
    if (request.method !== "GET") return new Response("Only GET", {status: 405, headers: cors});
    let target;
    try { target = new URL(new URL(request.url).searchParams.get("url") || ""); } catch (e) { return new Response("Missing link", {status: 400, headers: cors}); }
    if (target.protocol !== "https:" || target.hostname !== ONEDRIVE) return new Response("Link not allowed", {status: 403, headers: cors});
    target.searchParams.set("download", "1");
    // Follow Microsoft's redirects by hand, keeping the cookies it sets on the way.
    let url = target.toString(), cookies = [], res;
    for (let i = 0; i < 6; i++) {
      res = await fetch(url, {redirect: "manual", headers: cookies.length ? {Cookie: cookies.join("; ")} : {}});
      const set = res.headers.getAll ? res.headers.getAll("Set-Cookie") : (res.headers.get("Set-Cookie") || "").split(/,(?=\s*\w+=)/);
      for (const c of set) { const kv = c.split(";")[0].trim(); if (kv) cookies.push(kv); }
      const loc = res.headers.get("Location");
      if (res.status >= 300 && res.status < 400 && loc) {
        const next = new URL(loc, url);
        if (next.hostname !== ONEDRIVE) return new Response("Microsoft asked for a sign-in: the link is not open to anyone", {status: 403, headers: cors});
        url = next.toString(); continue;
      }
      break;
    }
    const type = res.headers.get("Content-Type") || "";
    if (!res.ok || type.includes("text/html")) return new Response("Could not get the PDF (" + res.status + ")", {status: 502, headers: cors});
    const h = {...cors, "Content-Type": "application/pdf", "Cache-Control": "private, max-age=300"};
    const len = res.headers.get("Content-Length"); if (len) h["Content-Length"] = len;
    return new Response(res.body, {status: 200, headers: h});
  }
};
