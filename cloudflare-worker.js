// NMA Library helper (Cloudflare Worker, free plan).
// Reads your "Anyone with the link" OneDrive folder, so every subfolder becomes a shelf
// and every PDF a book, and hands the PDFs to the library for the page-turn reader.
// It only answers your library site, and only reads inside the one folder below.

const SITE = "https://alextesla17.github.io";                       // your library's address (no path)
const ONEDRIVE = "nationalmaritimeaacademy-my.sharepoint.com";      // your OneDrive address
const FOLDER_LINK = "https://nationalmaritimeaacademy-my.sharepoint.com/:f:/g/personal/stuart_weir_nma_edu_sa/IgAjOZ01I7KaSq2apcV6fLD-AQvfizOCpn8Nb9R-M5iZAhE?e=P3HB5C";

const cors = {"Access-Control-Allow-Origin": SITE, "Access-Control-Expose-Headers": "Content-Length", "Vary": "Origin"};
const json = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {...cors, "Content-Type": "application/json", "Cache-Control": "no-store"}});
const SESSIONS = new Map(); // folder link -> {cookies, site, folder, digest, at}
// The library can also send the folder link (config.js folderLink), so a new link needs no redeploy.
function pickLink(u) {
  const raw = u.searchParams.get("share"); if (!raw) return FOLDER_LINK;
  let x; try { x = new URL(raw); } catch (e) { throw new Error("The folder link is not a web link."); }
  if (x.protocol !== "https:" || x.hostname !== ONEDRIVE) throw new Error("Only links from " + ONEDRIVE + " are allowed.");
  return x.toString();
}

function addCookies(jar, res) {
  const list = res.headers.getAll ? res.headers.getAll("Set-Cookie") : (res.headers.get("Set-Cookie") || "").split(/,(?=\s*[\w.-]+=)/);
  for (const c of list) { const kv = c.split(";")[0].trim(); if (!kv.includes("=")) continue; const k = kv.split("=")[0]; const i = jar.findIndex(x => x.startsWith(k + "=")); if (i >= 0) jar[i] = kv; else jar.push(kv); }
}
const ck = s => s.cookies.join("; ");

// Open the share link like a browser would, keeping Microsoft's guest cookies, and find the folder path.
async function openSession(share, log) {
  const old = SESSIONS.get(share); if (old && Date.now() - old.at < 10 * 60 * 1000) return old;
  const jar = []; let url = share, res, seen = [];
  for (let i = 0; i < 8; i++) {
    res = await fetch(url, {redirect: "manual", headers: {Cookie: jar.join("; "), "User-Agent": "Mozilla/5.0 NMA-Library-Helper"}});
    addCookies(jar, res); seen.push(res.status + " " + new URL(url).pathname.slice(0, 80));
    const loc = res.headers.get("Location");
    if (res.status >= 300 && res.status < 400 && loc) {
      const next = new URL(loc, url);
      if (next.hostname !== ONEDRIVE) { log && log.push({step: "open link", hops: seen.concat("-> " + next.hostname + next.pathname.slice(0, 60))}); throw new Error("Microsoft sent the helper to a sign-in page (" + next.hostname + "). The folder link is probably not set to Anyone with the link."); }
      url = next.toString(); continue;
    }
    break;
  }
  log && log.push({step: "open link", hops: seen, cookies: jar.map(c => c.split("=")[0])});
  const u = new URL(url);
  let folder = u.searchParams.get("id") || u.searchParams.get("RootFolder") || "";
  if (!folder) { const html = await res.text(); const m = html.match(/"(?:rootFolder|listItemUrl|folderUrl)"\s*:\s*"([^"]+)"/i); if (m) folder = JSON.parse('"' + m[1] + '"'); }
  if (!folder) throw new Error("Could not find the folder path after opening the link (ended at " + u.pathname + ").");
  folder = decodeURIComponent(folder);
  const m = folder.match(/^(\/personal\/[^/]+)/i); if (!m) throw new Error("Unexpected folder path: " + folder);
  const s = {cookies: jar, site: "https://" + ONEDRIVE + m[1], folder, digest: "", at: Date.now()};
  log && log.push({step: "folder", folder});
  SESSIONS.set(share, s); return s;
}
const q = t => t.replace(/'/g, "''");

async function getDigest(s) {
  if (s.digest) return s.digest;
  const r = await fetch(s.site + "/_api/contextinfo", {method: "POST", headers: {Cookie: ck(s), Accept: "application/json;odata=nometadata"}});
  if (!r.ok) throw new Error("contextinfo " + r.status);
  s.digest = (await r.json()).FormDigestValue; return s.digest;
}

// List one folder. Tries the simple folder API, then the one the OneDrive web page itself uses.
async function listFolder(s, path, log) {
  const a = await fetch(s.site + "/_api/web/GetFolderByServerRelativePath(decodedurl='" + encodeURIComponent(q(path)) + "')?$expand=Folders,Files&$select=Name,ServerRelativeUrl,Folders/Name,Folders/ServerRelativeUrl,Files/Name,Files/ServerRelativeUrl,Files/Length,Files/UniqueId",
    {headers: {Cookie: ck(s), Accept: "application/json;odata=nometadata"}});
  log && log.push({step: "folder api " + path, status: a.status});
  if (a.ok) {
    const j = await a.json();
    return {folders: (j.Folders || []).filter(f => f.Name !== "Forms").map(f => ({name: f.Name, path: f.ServerRelativeUrl})),
            files: (j.Files || []).map(f => ({name: f.Name, path: f.ServerRelativeUrl, size: +f.Length || 0, id: f.UniqueId}))};
  }
  const lib = s.site.replace("https://" + ONEDRIVE, "") + "/Documents";
  const digest = await getDigest(s).catch(e => { log && log.push({step: "digest", error: e.message}); return ""; });
  const b = await fetch(s.site + "/_api/web/GetListUsingPath(DecodedUrl=@a1)/RenderListDataAsStream?@a1=" + encodeURIComponent("'" + q(lib) + "'") + "&RootFolder=" + encodeURIComponent(path),
    {method: "POST", headers: {Cookie: ck(s), Accept: "application/json;odata=nometadata", "Content-Type": "application/json;odata=verbose", ...(digest ? {"X-RequestDigest": digest} : {})},
     body: JSON.stringify({parameters: {RenderOptions: 2, AddRequiredFields: true}})});
  log && log.push({step: "list stream " + path, status: b.status});
  if (!b.ok) throw new Error("Microsoft would not list the folder (" + a.status + " / " + b.status + ").");
  const rows = ((await b.json()).Row) || [];
  return {folders: rows.filter(r => String(r.FSObjType) === "1").map(r => ({name: r.FileLeafRef, path: r.FileRef})),
          files: rows.filter(r => String(r.FSObjType) !== "1").map(r => ({name: r.FileLeafRef, path: r.FileRef, size: +(r.File_x0020_Size || r.FileSizeDisplay) || 0, id: r.UniqueId}))};
}
const pdfs = fs => fs.filter(f => /\.pdf$/i.test(f.name)).map(f => ({title: f.name.replace(/\.pdf$/i, "").replace(/_+/g, " "), path: f.path, size: f.size}));

async function library(share, log) {
  const s = await openSession(share, log);
  const top = await listFolder(s, s.folder, log);
  const shelves = [];
  const loose = pdfs(top.files); if (loose.length) shelves.push({name: "", books: loose});
  const subs = await Promise.all(top.folders.map(async f => ({name: f.name, books: pdfs((await listFolder(s, f.path, log)).files)})));
  subs.sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true}));
  for (const x of subs) if (x.books.length) shelves.push(x);
  return {name: s.folder.split("/").pop(), shelves};
}

async function file(share, path, kind) {
  const s = await openSession(share);
  if (!path.startsWith(s.folder + "/") || path.includes("/../")) return new Response("Not in the library folder", {status: 403, headers: cors});
  if (kind === "thumb") {
    const r = await fetch(s.site + "/_layouts/15/getpreview.ashx?path=" + encodeURIComponent("https://" + ONEDRIVE + path) + "&resolution=3", {headers: {Cookie: ck(s)}});
    if (!r.ok || !(r.headers.get("Content-Type") || "").startsWith("image/")) return new Response("No preview", {status: 404, headers: cors});
    return new Response(r.body, {headers: {...cors, "Content-Type": r.headers.get("Content-Type"), "Cache-Control": "public, max-age=86400"}});
  }
  const tries = [s.site + "/_layouts/15/download.aspx?SourceUrl=" + encodeURIComponent(path),
                 s.site + "/_api/web/GetFileByServerRelativePath(decodedurl='" + encodeURIComponent(q(path)) + "')/$value"];
  for (const t of tries) {
    const r = await fetch(t, {headers: {Cookie: ck(s)}});
    const type = r.headers.get("Content-Type") || "";
    if (r.ok && !type.includes("text/html") && !type.includes("json")) {
      const h = {...cors, "Content-Type": "application/pdf", "Cache-Control": "private, max-age=300"};
      const len = r.headers.get("Content-Length"); if (len) h["Content-Length"] = len;
      return new Response(r.body, {headers: h});
    }
  }
  SESSIONS.delete(share);
  return new Response("Could not download this book", {status: 502, headers: cors});
}

// Single open file links (books.js), for books outside the folder.
async function link(raw) {
  let url; try { url = new URL(raw); } catch (e) { return new Response("Missing link", {status: 400, headers: cors}); }
  if (url.protocol !== "https:" || url.hostname !== ONEDRIVE) return new Response("Link not allowed", {status: 403, headers: cors});
  url.searchParams.set("download", "1");
  const jar = []; let res, u = url.toString();
  for (let i = 0; i < 8; i++) {
    res = await fetch(u, {redirect: "manual", headers: {Cookie: jar.join("; ")}});
    addCookies(jar, res);
    const loc = res.headers.get("Location");
    if (res.status >= 300 && res.status < 400 && loc) { const n = new URL(loc, u); if (n.hostname !== ONEDRIVE) return new Response("Link is not open to anyone", {status: 403, headers: cors}); u = n.toString(); continue; }
    break;
  }
  const type = res.headers.get("Content-Type") || "";
  if (!res.ok || type.includes("text/html")) return new Response("Could not get the PDF (" + res.status + ")", {status: 502, headers: cors});
  const h = {...cors, "Content-Type": "application/pdf"}; const len = res.headers.get("Content-Length"); if (len) h["Content-Length"] = len;
  return new Response(res.body, {headers: h});
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return new Response(null, {headers: {...cors, "Access-Control-Allow-Methods": "GET"}});
    const u = new URL(request.url);
    let share = FOLDER_LINK;
    try {
      share = pickLink(u);
      if (u.pathname === "/list") return json(await library(share));
      if (u.pathname === "/file") return await file(share, u.searchParams.get("path") || "", "pdf");
      if (u.pathname === "/link") return await link(u.searchParams.get("url") || "");
      if (u.pathname === "/thumb") return await file(share, u.searchParams.get("path") || "", "thumb");
      if (u.pathname === "/check") { SESSIONS.delete(share); const log = []; try { const lib = await library(share, log); return json({ok: true, shelves: lib.shelves.map(s => (s.name || "(top folder)") + ": " + s.books.length + " PDFs"), log}); } catch (e) { return json({ok: false, error: e.message, log}); } }
      return new Response("NMA Library helper is running. Open /check to test it.", {headers: {...cors, "Content-Type": "text/plain"}});
    } catch (e) { SESSIONS.delete(share); return json({error: e.message}, 502); }
  }
};
