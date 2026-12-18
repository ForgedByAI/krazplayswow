/* ==========================================================
   KrazPlaysWoW — shared layout + widgets
   ========================================================== */
(function () {
  const C = window.KRAZ;
  const ROOT = document.documentElement.dataset.root || "";   // "../" on sub-pages
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- icons ---------- */
  const ICON = {
    crest: `<svg viewBox="0 0 200 220" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4141d"/><stop offset="1" stop-color="#5a060b"/></linearGradient>
        <linearGradient id="cm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2cf7a"/><stop offset="1" stop-color="#8a6424"/></linearGradient>
      </defs>
      <path d="M100 6 L186 34 L178 120 Q170 176 100 214 Q30 176 22 120 L14 34 Z" fill="url(#cg)" stroke="url(#cm)" stroke-width="6"/>
      <path d="M100 22 L170 44 L164 118 Q157 164 100 196 Q43 164 36 118 L30 44 Z" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/>
      <g stroke="url(#cm)" stroke-width="9" stroke-linecap="round"><path d="M58 62 L142 168"/><path d="M142 62 L58 168"/></g>
      <path d="M44 52 q-16 22 6 44 q10-20 24-26 q-10-12-30-18z" fill="url(#cm)"/>
      <path d="M156 52 q16 22 -6 44 q-10-20 -24-26 q10-12 30-18z" fill="url(#cm)"/>
      <circle cx="100" cy="115" r="24" fill="#1a0a08" stroke="url(#cm)" stroke-width="5"/>
      <path d="M90 104 v22 M90 115 l12 -11 M90 115 l12 11" stroke="#f2cf7a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M74 188 q26 -16 52 0" stroke="url(#cm)" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
    totem: `<svg viewBox="0 0 120 200" fill="none" aria-hidden="true">
      <g stroke="#7fb6ff" stroke-width="3" opacity=".85">
        <rect x="38" y="20" width="44" height="40" rx="4" fill="#0f2a4f"/>
        <rect x="34" y="64" width="52" height="44" rx="4" fill="#12305a"/>
        <rect x="40" y="112" width="40" height="72" rx="3" fill="#0d2242"/>
        <path d="M30 40 h-14 l10 -14 M90 40 h14 l-10 -14"/>
        <circle cx="52" cy="40" r="5" fill="#9cc6ff"/><circle cx="68" cy="40" r="5" fill="#9cc6ff"/>
        <path d="M48 90 q12 10 24 0"/><path d="M60 125 v40 M48 140 h24"/>
      </g>
    </svg>`,
    twitch: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.3 3 3 6.4v13.4h4.6V22h2.6l2.2-2.2h3.6l4.9-4.9V3H4.3zm14.8 10.9-2.8 2.8h-4.5l-2.4 2.4v-2.4H5.6V4.7h13.5v9.2zm-2.8-5.7v5h-1.7v-5h1.7zm-4.6 0v5H10v-5h1.7z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.7 15V9l5.8 3-5.8 3z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`
  };
  window.KRAZ_ICON = ICON;

  /* ---------- nav + footer ---------- */
  const page = document.body.dataset.page || "";
  const links = [
    ["home", "index.html", "Home"],
    ["live", "index.html#live", "Live"],
    ["armory", "index.html#armory", "Armory"],
    ["guides", "guides/index.html", "Guides"],
    ["blue", "bluetracker.html", "Blue Tracker"],
    ["talents", "talents.html", "Talents"]
  ];
  const header = $("#site-header");
  if (header) {
    header.innerHTML = `
      <nav class="nav"><div class="wrap">
        <a class="logo" href="${ROOT}index.html">${ICON.crest}<span>Kraz<b>Plays</b>WoW</span></a>
        <span class="live-pill" id="live-pill"><i></i>Live</span>
        <button class="burger" aria-label="Menu" id="burger">☰</button>
        <ul class="nav-links" id="nav-links">
          ${links.map(([k, h, t]) => `<li><a href="${ROOT}${h}" class="${k === page ? "active" : ""}">${t}</a></li>`).join("")}
        </ul>
      </div></nav>`;
    $("#burger").onclick = () => $("#nav-links").classList.toggle("open");
    $("#live-pill").onclick = () => (location.href = C.socials.twitch);
    $("#live-pill").style.cursor = "pointer";
  }
  const footer = $("#site-footer");
  if (footer) {
    footer.innerHTML = `<footer><div class="wrap">
      <div>
        <div class="logo" style="margin-bottom:10px">${ICON.crest}<span>Kraz<b>Plays</b>WoW</span></div>
        <div class="socials" style="gap:18px">
          <a href="${C.socials.twitch}" target="_blank" rel="noopener">Twitch</a>
          <a href="${C.socials.youtube}" target="_blank" rel="noopener">YouTube</a>
          <a href="${C.socials.instagram}" target="_blank" rel="noopener">Instagram</a>
        </div>
      </div>
      <p class="legal">© ${new Date().getFullYear()} KrazPlaysWoW. Fan site — not affiliated with or endorsed by Blizzard Entertainment.
      World of Warcraft® and Blizzard Entertainment® are trademarks of Blizzard Entertainment, Inc. Blue posts are linked to their original source.</p>
    </div></footer>`;
  }

  /* ---------- helpers ---------- */
  const getJSON = async (path) => {
    try { const r = await fetch(ROOT + path, { cache: "no-cache" }); if (!r.ok) throw 0; return await r.json(); }
    catch { return null; }
  };
  const ago = (iso) => {
    const d = new Date(iso); if (isNaN(d)) return "";
    const s = (Date.now() - d) / 1000;
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + "m ago";
    if (s < 86400) return Math.round(s / 3600) + "h ago";
    if (s < 86400 * 7) return Math.round(s / 86400) + "d ago";
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  };
  window.KRAZ_UTIL = { getJSON, ago, esc, $, $$ };

  /* ---------- live status (no API key needed) ---------- */
  async function checkLive() {
    try {
      const r = await fetch(`https://decapi.me/twitch/uptime/${C.twitchChannel}`);
      const t = (await r.text()).toLowerCase();
      const live = r.ok && !t.includes("offline") && !t.includes("error") && !t.includes("not found");
      document.body.classList.toggle("is-live", live);
      $("#live-pill")?.classList.toggle("on", live);
      $$("[data-live-dot]").forEach(d => d.classList.toggle("on", live));
      $$("[data-live-text]").forEach(el => (el.textContent = live ? `LIVE NOW · up ${t}` : "Offline — check the schedule"));
    } catch { /* ignore */ }
  }
  checkLive(); setInterval(checkLive, 120000);

  /* ---------- Twitch embed ---------- */
  const player = $("#twitch-player");
  if (player) {
    const host = location.hostname;
    if (host) {
      player.innerHTML = `<iframe src="https://player.twitch.tv/?channel=${C.twitchChannel}&parent=${host}&muted=true&autoplay=false"
        allowfullscreen title="Twitch stream"></iframe>`;
    } else {
      player.innerHTML = `<div class="player-fallback"><div>${ICON.twitch.replace("<svg", '<svg style="width:60px;color:#a970ff;margin:0 auto 14px"')}
        <p>The stream player appears once the site is online.</p>
        <a class="btn" href="${C.socials.twitch}" target="_blank" rel="noopener">Watch on Twitch</a></div></div>`;
    }
  }

  /* ---------- schedule ---------- */
  const sch = $("#schedule");
  if (sch && !C.schedule?.length) {
    $("#schedule-box")?.remove();
    const note = $("#schedule-note");
    if (note) note.textContent = C.noScheduleText || "";
  } else if (sch) {
    const today = new Date().toLocaleDateString("en-US", { weekday: "short" });
    sch.innerHTML = C.schedule.map(s => `<li class="${s.day === today ? "today" : ""}"><b>${esc(s.day)}</b><span>${esc(s.time)}</span></li>`).join("");
  }

  /* ---------- armory ---------- */
  const arm = $("#armory-card");
  if (arm) {
    (async () => {
      const live = await getJSON("data/character.json");
      const ch = Object.assign({}, C.main, live || {});
      const statsHtml = (ch.stats || [
        { k: "Level", v: ch.level }, { k: "Spec", v: ch.spec }, { k: "Race", v: ch.race }, { k: "Realm", v: ch.realm }
      ]).map(s => `<div class="stat"><b>${esc(s.v)}</b><span>${esc(s.k)}</span></div>`).join("");
      const gear = (ch.equipment || []).map(g =>
        `<li title="${esc(g.enchant ? "Enchant: " + g.enchant : "")}"><small>${esc(g.slot)}</small>
          <span><span class="q-${esc((g.quality || "common").toLowerCase())}">${esc(g.name)}</span>
          ${g.enchant ? `<em class="ench">${esc(g.enchant)}</em>` : ""}</span></li>`).join("");
      const profs = (ch.professions || []).map(p =>
        `<div class="prof">${p.icon ? `<img src="${esc(p.icon)}" alt="">` : ""}<div><b>${esc(p.name)}</b>
          <div class="bar"><i style="width:${Math.min(100, (p.skill / p.max) * 100 || 0)}%"></i></div><small>${p.skill} / ${p.max}</small></div></div>`).join("");
      const armoryUrl = ch.armoryUrl || C.main.armoryUrl;
      arm.innerHTML = `
        <div class="arm-portrait" ${ch.background ? `style="background-image:linear-gradient(180deg,transparent 40%,rgba(12,9,8,.95)),url('${esc(ch.background)}')"` : ""}>
          ${ch.render ? `<img class="arm-render" src="${esc(ch.render)}" alt="${esc(ch.name)}" loading="lazy">` : `<div class="totem">${ICON.totem}</div>`}
          <span class="tag blue" style="align-self:flex-start;margin-bottom:10px">Main · ${esc(ch.faction || "Horde")}</span>
          ${ch.title ? `<div class="arm-title">${esc(ch.title.replace(ch.name, "").trim())}</div>` : ""}
          <h3 class="arm-name">${esc(ch.name)}</h3>
          <div class="arm-sub">${esc(ch.race)} <span class="shaman">${esc(ch.spec)} ${esc(ch.className)}</span></div>
          <div class="muted">${ch.guild ? `&lt;${esc(ch.guild)}&gt; · ` : ""}${esc(ch.realm)} ${ch.ruleset ? "(" + esc(ch.ruleset) + ")" : ""} · ${esc((ch.region || "").toUpperCase())}</div>
        </div>
        <div class="arm-body">
          <div class="stats">${statsHtml}</div>
          ${gear ? `<h3>Equipped</h3><ul class="gear">${gear}</ul>` : `<p class="muted">Gear list appears after the first Armory sync.</p>`}
          ${profs ? `<h3>Professions</h3><div class="profs">${profs}</div>` : ""}
          <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
            ${armoryUrl ? `<a class="btn ghost" href="${esc(armoryUrl)}" target="_blank" rel="noopener">Full Armory profile ↗</a>` : ""}
            <span class="updated">${live?.updatedAt ? "Synced with the Armory " + ago(live.updatedAt) : "Manual profile"}</span>
          </div>
        </div>`;
    })();
  }

  /* ---------- latest videos ---------- */
  // "Title | #krazplayswow on #Twitch #wow" → "Title"
  const cleanTitle = (t = "") => t.replace(/\s*\|\s*#?\w+ on #?Twitch.*$/i, "").replace(/\s*#\w+/g, "").trim() || t;
  const vids = $("#videos");
  if (vids) {
    (async () => {
      const data = await getJSON("data/videos.json");
      const list = (data?.videos || []).slice(0, +vids.dataset.limit || 6);
      if (!list.length) {
        vids.innerHTML = `<div class="panel empty" style="grid-column:1/-1">New videos show up here automatically.
          <br><br><a class="btn" href="${C.socials.youtube}" target="_blank" rel="noopener">${ICON.youtube} Open YouTube channel</a></div>`;
        return;
      }
      vids.innerHTML = list.map(v => `
        <a class="panel card" href="${esc(v.url)}" target="_blank" rel="noopener">
          <div class="thumb" style="background-image:url('${esc(v.thumbnail)}')"></div>
          <div class="body"><span class="tag red">YouTube</span><h3>${esc(cleanTitle(v.title))}</h3><span class="meta">${ago(v.published)}</span></div>
        </a>`).join("");
    })();
  }

  /* ---------- blue tracker ---------- */
  const blue = $("#blue-list");
  if (blue) {
    (async () => {
      const data = await getJSON("data/bluetracker.json");
      const all = data?.posts || [];
      const limit = +blue.dataset.limit || 0;
      const upd = $("#blue-updated");
      if (upd && data?.updatedAt) upd.textContent = "Updated " + ago(data.updatedAt);
      const render = (posts) => {
        if (!posts.length) { blue.innerHTML = `<li class="empty">No posts match.</li>`; return; }
        blue.innerHTML = posts.map(p => `
          <li class="blue-item">
            <div class="blue-badge">B</div>
            <div>
              <h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a></h3>
              <p>${esc(p.excerpt)}</p>
              <span class="who">${esc(p.author || "Blizzard")}</span> ${p.category ? `<span class="tag" style="margin-left:6px">${esc(p.category)}</span>` : ""}
            </div>
            <time datetime="${esc(p.date)}">${ago(p.date)}</time>
          </li>`).join("");
      };
      if (!all.length) { blue.innerHTML = `<li class="empty">Blue posts load after the first automatic sync.</li>`; return; }
      if (limit) return render(all.slice(0, limit));

      // full page: filters + search
      let cat = "All", q = "";
      const cats = ["All", ...new Set(all.map(p => p.category).filter(Boolean))];
      const f = $("#blue-filters");
      const apply = () => render(all.filter(p =>
        (cat === "All" || p.category === cat) &&
        (!q || (p.title + " " + p.excerpt).toLowerCase().includes(q))));
      if (f) {
        f.innerHTML = cats.map(c => `<button class="chip ${c === cat ? "on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")
          + `<input class="search" type="search" placeholder="Search blue posts…" id="blue-q">`;
        f.addEventListener("click", e => {
          const b = e.target.closest(".chip"); if (!b) return;
          cat = b.dataset.c; $$(".chip", f).forEach(x => x.classList.toggle("on", x === b)); apply();
        });
        $("#blue-q").addEventListener("input", e => { q = e.target.value.toLowerCase().trim(); apply(); });
      }
      apply();
    })();
  }

  /* ---------- guide TOC highlight ---------- */
  const toc = $(".toc");
  if (toc) {
    const heads = $$(".prose h2[id]");
    toc.querySelector("ol").innerHTML = heads.map(h => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join("");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) $$("a", toc).forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-20% 0px -70% 0px" });
    heads.forEach(h => io.observe(h));
  }

  /* ---------- reveal ---------- */
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } }), { threshold: .12 });
  $$(".reveal").forEach(el => ro.observe(el));

  /* ---------- fill icons ---------- */
  $$("[data-icon]").forEach(el => (el.innerHTML = ICON[el.dataset.icon] || ""));
  $$("[data-href]").forEach(el => (el.href = C.socials[el.dataset.href] || "#"));
})();
