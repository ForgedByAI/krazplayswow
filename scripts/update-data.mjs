#!/usr/bin/env node
/* ==========================================================
   KrazPlaysWoW — data updater (no dependencies, Node 18+)
   Runs hourly in GitHub Actions and writes JSON into /data:
     - bluetracker.json  WoW: Forever blue posts (official forums)
     - videos.json       latest YouTube uploads (needs YOUTUBE_CHANNEL_ID)
     - character.json    main character from the Blizzard API (optional)
   Run locally:  node scripts/update-data.mjs
   ========================================================== */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const UA = "Mozilla/5.0 (KrazPlaysWoW site updater)";
const env = process.env;

/* read config.js values without executing it in a browser */
async function loadConfig() {
  const src = await readFile(path.join(ROOT, "assets/js/config.js"), "utf8");
  const window = {};
  new Function("window", src)(window);
  return window.KRAZ;
}

const get = async (url, opts = {}) => {
  const r = await fetch(url, { ...opts, headers: { "user-agent": UA, ...(opts.headers || {}) } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
};
const decode = (s = "") => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, "&");
const strip = (html = "") => decode(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tag = (xml, name) => (xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)) || [])[1] || "";
const items = (xml, name = "item") => xml.match(new RegExp(`<${name}[\\s>][\\s\\S]*?</${name}>`, "g")) || [];
const save = (file, obj) => writeFile(path.join(DATA, file), JSON.stringify(obj, null, 2) + "\n");

/* ---------- Blue tracker ---------- */
const BLUE_FEEDS = [
  { region: "US", url: "https://us.forums.blizzard.com/en/wow/groups/blizzard-tracker/posts.rss" },
  { region: "EU", url: "https://eu.forums.blizzard.com/en/wow/groups/blizzard-tracker/posts.rss" }
];
const FOREVER = /\bforever\b|\b1\.6\d(\.\d+)?\b/i;

function categorize(t) {
  if (/hotfix/i.test(t)) return "Hotfixes";
  if (/patch notes|development notes|ptr|public test/i.test(t)) return "Patch & PTR";
  if (/class|tuning|talent/i.test(t)) return "Class Tuning";
  if (/raid|dungeon|worldcore/i.test(t)) return "Raids & Dungeons";
  if (/pvp|honor|battleground/i.test(t)) return "PvP";
  if (/maintenance|realm|server|login|queue/i.test(t)) return "Realms";
  return "General";
}

async function blueTracker(cfg) {
  const byTopic = new Map();
  for (const feed of BLUE_FEEDS) {
    let xml;
    try { xml = await (await get(feed.url)).text(); } catch (e) { console.warn("blue:", e.message); continue; }
    for (const it of items(xml)) {
      const title = decode(tag(it, "title")).trim();
      const body = strip(tag(it, "description"));
      if (!FOREVER.test(title) && !FOREVER.test(body.slice(0, 400))) continue;
      const url = decode(tag(it, "link")).trim();
      const topic = (url.match(/\/t\/[^/]+\/(\d+)/) || [])[1] || url;
      const date = new Date(tag(it, "pubDate")).toISOString();
      const author = decode(tag(it, "dc:creator")).replace(/^@\S+\s*/, "").trim() || "Blizzard";
      const prev = byTopic.get(topic);
      if (prev && prev.date >= date) continue;   // keep the newest reply per topic
      byTopic.set(topic, {
        title, url, date, author, region: feed.region,
        category: categorize(title),
        excerpt: body.slice(0, 280) + (body.length > 280 ? "…" : "")
      });
    }
  }
  const fresh = [...byTopic.values()];
  // merge with history so older posts don't vanish when they drop off the RSS
  let old = [];
  try { old = JSON.parse(await readFile(path.join(DATA, "bluetracker.json"), "utf8")).posts || []; } catch {}
  const merged = new Map();
  for (const p of [...old, ...fresh]) {
    const k = (p.url.match(/\/t\/[^/]+\/(\d+)/) || [])[1] || p.url;
    if (!merged.has(k) || merged.get(k).date < p.date) merged.set(k, p);
  }
  // EU and US often carry the same post: keep one, preferring the main character's region
  const pref = (cfg.main.region || "eu").toUpperCase();
  const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).sort().join(" ");
  const byTitle = new Map();
  for (const p of merged.values()) {
    const k = norm(p.title), cur = byTitle.get(k);
    if (!cur || (p.region === pref && cur.region !== pref)) byTitle.set(k, p);
  }
  const posts = [...byTitle.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 150);
  await save("bluetracker.json", { updatedAt: new Date().toISOString(), posts });
  console.log(`blue: ${fresh.length} new/updated, ${posts.length} total`);
}

/* ---------- YouTube ---------- */
async function youtube(cfg) {
  const id = env.YOUTUBE_CHANNEL_ID || cfg.youtubeChannelId;
  if (!id) { console.log("youtube: no channel id set, skipping"); return; }
  const xml = await (await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`)).text();
  const videos = items(xml, "entry").slice(0, 12).map(e => {
    const vid = tag(e, "yt:videoId");
    return {
      id: vid,
      title: decode(tag(e, "title")),
      url: `https://www.youtube.com/watch?v=${vid}`,
      thumbnail: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
      published: tag(e, "published")
    };
  });
  await save("videos.json", { updatedAt: new Date().toISOString(), videos });
  console.log(`youtube: ${videos.length} videos`);
}

/* ---------- Armory (public Blizzard armory page, no API key needed) ---------- */
const SLOT_ORDER = ["head", "neck", "shoulder", "back", "chest", "wrist", "hand", "waist", "leg", "foot",
  "leftFinger", "rightFinger", "leftTrinket", "rightTrinket", "weapon", "offhand", "ranged"];

async function character(cfg) {
  const m = cfg.main;
  if (!m.armoryUrl) { console.log("armory: no armoryUrl in config, skipping"); return; }
  const html = await (await get(m.armoryUrl)).text();
  const marker = "var characterProfileInitialState = ";
  const i = html.indexOf(marker);
  if (i < 0) throw new Error("armory: profile data not found on page");
  // parse the JSON object that follows the marker (brace matching, string-aware)
  let depth = 0, inStr = false, esc = false, j = i + marker.length;
  for (; j < html.length; j++) {
    const ch = html[j];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) break;
  }
  const c = JSON.parse(html.slice(i + marker.length, j + 1)).character;

  const specs = (c.specs || []).map(s => ({ name: s.name, points: s.spentPoints || 0 }));
  const split = [...specs.map(s => s.points), 0, 0, 0].slice(0, Math.max(3, specs.length)).join("/");
  const main = [...specs].sort((a, b) => b.points - a.points)[0];
  const realmSlug = (c.slug || "").replace(new RegExp("^" + c.name.toLowerCase() + "-"), "");
  const realm = realmSlug.split("-").map(w => w[0]?.toUpperCase() + w.slice(1)).join(" ") || m.realm;
  const stat = (slug) => c.stats?.basic?.primary?.find(x => x.slug === slug)?.value?.value;

  const out = {
    updatedAt: new Date().toISOString(),
    armoryUpdatedAt: c.lastUpdatedTimestamp?.iso8601,
    name: c.name,
    title: c.title ? c.title.replace("{name}", c.name) : "",
    level: c.level,
    race: c.race?.name ?? m.race,
    className: c.class?.name ?? m.className,
    faction: c.faction?.name,
    spec: main?.name?.replace(/ Combat$/, "") ?? m.spec,
    talents: split,
    talentTrees: specs.map(s => s.name),
    guild: c.guild?.name ?? "",
    realm, region: c.region || m.region,
    ruleset: c.ruleset?.name,
    armoryUrl: m.armoryUrl,
    render: c.media?.["main-raw"]?.url || c.media?.["main-sd-raw"]?.url,
    background: c.render?.background?.url || c.render?.staticFallback?.url,
    avatar: c.media?.avatar?.url,
    stats: [
      { k: "Level", v: c.level },
      { k: "Honorable Kills", v: (c.pvp?.honorableKills?.value ?? 0).toLocaleString("en-US") },
      { k: "PvP Rank", v: c.pvp?.rank?.value ?? "—" },
      { k: "Talents", v: split },
      { k: "Health", v: stat("health")?.toLocaleString("en-US") ?? "—" },
      { k: "Mana", v: stat("mana")?.toLocaleString("en-US") ?? "—" }
    ],
    professions: [...(c.professions?.primaries || []), ...(c.professions?.secondaries || [])].map(p => ({
      name: p.name, skill: p.tiers?.[0]?.skillPoints, max: p.tiers?.[0]?.maxSkillPoints, icon: p.icon?.url
    })),
    equipment: SLOT_ORDER.filter(k => c.gear?.[k]).map(k => {
      const g = c.gear[k];
      return {
        slot: g.slot?.name || k, name: g.name, quality: g.quality?.type,
        enchant: (g.enchantments || []).map(e => e.display_string.replace(/^Enchanted: /, "")).join(", ")
      };
    })
  };
  await save("character.json", out);
  console.log(`armory: ${out.name} lvl ${out.level} ${out.spec}, ${out.equipment.length} items`);
}

/* ---------- run ---------- */
await mkdir(DATA, { recursive: true });
const cfg = await loadConfig();
for (const [n, fn] of [["blue", blueTracker], ["youtube", youtube], ["armory", character]]) {
  try { await fn(cfg); } catch (e) { console.warn(`${n} failed:`, e.message); }
}
