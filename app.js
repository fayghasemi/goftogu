// Goftogu site. All content comes from data/sessions.json.
// To add a session, add an object to "sessions". Past or upcoming is decided by the date.

const TYPES = {
  book: "کتاب",
  film: "فیلم",
  video: "ویدیو",
  podcast: "پادکست",
  article: "مقاله",
  topic: "موضوع آزاد",
};

const app = document.getElementById("app");
let DATA = null;
let archiveFilter = "all";
let archiveQuery = "";

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const toDate = (s) => {
  const [y, m, d] = s.date.split("-").map(Number);
  const [hh, mm] = (s.time || "00:00").split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
};
const startOfToday = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const isUpcoming = (s) => toDate(s) >= startOfToday();

const fmt = (opts, cal = "persian") => new Intl.DateTimeFormat(`fa-IR-u-ca-${cal}-nu-arabext`, opts);
const faDay = (d) => fmt({ day: "numeric" }).format(d);
const faMonth = (d) => fmt({ month: "long" }).format(d);
const faLong = (d) => {
  const p = Object.fromEntries(
    fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).formatToParts(d).map((x) => [x.type, x.value])
  );
  return `${p.weekday} ${p.day} ${p.month} ${p.year}`;
};
const gregShort = (d) => fmt({ day: "numeric", month: "long" }, "gregory").format(d);
const faNum = (n) => new Intl.NumberFormat("fa-IR").format(n);
const faTime = (t) => (t ? t.replace(/\d/g, (x) => "۰۱۲۳۴۵۶۷۸۹"[x]) : "");

function daysUntil(d) {
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - startOfToday()) / 86400000);
  if (diff <= 0) return "امروز";
  if (diff === 1) return "فردا";
  return `${faNum(diff)} روز دیگر`;
}

const tag = (type) => `<span class="tag ${esc(type)}">${esc(TYPES[type] || type)}</span>`;

const cover = (s, size = "") => `
  <div class="cover t-${esc(s.type)} ${size}" aria-hidden="true">
    <span class="c-type">${esc(TYPES[s.type] || "")}</span>
    <span class="c-title">${esc(s.title)}</span>
    <span class="c-creator">${esc(s.creator || "گفتگو")}</span>
  </div>`;

function metaList(s) {
  const d = toDate(s);
  const items = [
    `<li><span class="ic">📅</span><span>${faLong(d)} <small style="color:var(--ink-soft)">(${gregShort(d)})</small></span></li>`,
    `<li><span class="ic">🕖</span><span>ساعت ${faTime(s.time)}</span></li>`,
  ];
  if (s.location) items.push(`<li><span class="ic">📍</span><span>${esc(s.location)}</span></li>`);
  if (s.online) items.push(`<li><span class="ic">💻</span><span>آنلاین · <a href="${esc(s.online)}" target="_blank" rel="noopener">لینک جلسه</a></span></li>`);
  if (s.host) items.push(`<li><span class="ic">🎙️</span><span>میزبان: ${esc(s.host)}</span></li>`);
  return `<ul class="meta-list">${items.join("")}</ul>`;
}

function sorted() {
  const up = DATA.sessions.filter(isUpcoming).sort((a, b) => toDate(a) - toDate(b));
  const past = DATA.sessions.filter((s) => !isUpcoming(s)).sort((a, b) => toDate(b) - toDate(a));
  return { up, past };
}

/* ---------- Home ---------- */
function renderHome() {
  const g = DATA.group;
  const { up, past } = sorted();
  const next = up[0];
  const later = up.slice(1);

  const nextCard = next
    ? `<article class="next-card">
        <div class="next-label"><strong>جلسه‌ی بعدی</strong><span class="countdown">${daysUntil(toDate(next))}</span></div>
        <div class="next-body">
          ${cover(next)}
          <div>
            ${tag(next.type)}
            <h2>${esc(next.title)}</h2>
            ${next.creator ? `<p class="creator">${esc(next.creator)}</p>` : ""}
            ${metaList(next)}
            ${next.prep ? `<p class="prep"><b>برای آمادگی:</b> ${esc(next.prep)}</p>` : ""}
            <a class="btn btn-primary" href="#/s/${esc(next.id)}">جزئیات جلسه ←</a>
          </div>
        </div>
      </article>`
    : `<article class="next-card"><p>فعلاً جلسه‌ی تازه‌ای برنامه‌ریزی نشده. به‌زودی خبر می‌دهیم!</p></article>`;

  const upcomingSection = later.length
    ? `<section class="block" id="upcoming">
        <div class="wrap">
          <div class="section-head"><div><h2>جلسه‌های آینده</h2><p>برنامه‌ی چند هفته‌ی پیش رو</p></div></div>
          <div class="upcoming-list">
            ${later.map((s) => {
              const d = toDate(s);
              return `<a class="up-item" href="#/s/${esc(s.id)}">
                <div class="date-chip"><span class="d">${faDay(d)}</span><span class="m">${faMonth(d)}</span></div>
                <div>
                  ${tag(s.type)}
                  <h3>${esc(s.title)}</h3>
                  <div class="sub">${s.creator ? esc(s.creator) + " · " : ""}${s.online && !s.location ? "آنلاین" : esc(s.location)} · ساعت ${faTime(s.time)}</div>
                </div>
                <span class="arrow">←</span>
              </a>`;
            }).join("")}
          </div>
        </div>
      </section>`
    : `<span id="upcoming"></span>`;

  const usedTypes = [...new Set(past.map((s) => s.type))];

  app.innerHTML = `
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <span class="eyebrow">دورهمی فارسی‌زبان در ${esc(g.city)}</span>
          <h1>هر هفته یک <em>داستان</em>،<br/>یک گفتگوی تازه.</h1>
          <p class="lead">${esc(g.tagline)}</p>
          <div class="btn-row">
            <a class="btn btn-primary" href="#/#join">به ما بپیوندید</a>
            <a class="btn btn-ghost" href="#/#archive">خلاصه‌ی جلسات</a>
          </div>
        </div>
        ${nextCard}
      </div>
    </section>

    ${upcomingSection}

    <section class="block" id="archive">
      <div class="wrap">
        <div class="section-head">
          <div><h2>آرشیو جلسات</h2><p>خلاصه‌ی گفتگوها، نکته‌های کلیدی و واژه‌های تازه</p></div>
        </div>
        <div class="archive-tools">
          <div class="filters" role="group" aria-label="فیلتر بر اساس نوع">
            <button class="filter" data-f="all" aria-pressed="${archiveFilter === "all"}">همه (${faNum(past.length)})</button>
            ${usedTypes.map((t) => `<button class="filter" data-f="${t}" aria-pressed="${archiveFilter === t}">${TYPES[t]}</button>`).join("")}
          </div>
          <input class="search" type="search" placeholder="جستجو در جلسات…" value="${esc(archiveQuery)}" aria-label="جستجو در آرشیو" />
        </div>
        <div class="archive-grid" id="archive-grid"></div>
      </div>
    </section>

    <section class="block" id="about">
      <div class="wrap about-grid">
        <div class="about-card">
          <h2>درباره‌ی گفتگو</h2>
          <p>${esc(g.about)}</p>
          <div class="how">
            <div><strong>۱</strong>هر هفته یک کتاب، فیلم، ویدیو یا موضوع انتخاب می‌کنیم.</div>
            <div><strong>۲</strong>پیش از جلسه می‌خوانیم یا می‌بینیم.</div>
            <div><strong>۳</strong>دور هم، به فارسی، گپ می‌زنیم و خلاصه‌اش را اینجا می‌گذاریم.</div>
          </div>
        </div>
        <div class="join-card" id="join">
          <h2>بپیوندید</h2>
          <p>${esc(g.joinText)}</p>
          <a class="btn" href="${esc(g.joinUrl)}" target="_blank" rel="noopener">عضویت در گروه تلگرام</a>
          <p style="margin-top:18px;font-size:14px">یا ایمیل بزنید: <a class="mail" href="mailto:${esc(g.email)}" dir="ltr">${esc(g.email)}</a></p>
        </div>
      </div>
    </section>`;

  drawArchive();
  app.querySelectorAll(".filter").forEach((b) =>
    b.addEventListener("click", () => {
      archiveFilter = b.dataset.f;
      app.querySelectorAll(".filter").forEach((x) => x.setAttribute("aria-pressed", x === b));
      drawArchive();
    })
  );
  app.querySelector(".search").addEventListener("input", (e) => { archiveQuery = e.target.value.trim(); drawArchive(); });
}

function drawArchive() {
  const { past } = sorted();
  const q = archiveQuery;
  const list = past.filter((s) =>
    (archiveFilter === "all" || s.type === archiveFilter) &&
    (!q || [s.title, s.creator, s.summary, ...(s.points || [])].join(" ").includes(q))
  );
  const grid = document.getElementById("archive-grid");
  if (!grid) return;
  grid.innerHTML = list.length
    ? list.map((s) => `
      <a class="a-card" href="#/s/${esc(s.id)}">
        ${cover(s)}
        <div>
          ${tag(s.type)}
          <h3>${esc(s.title)}</h3>
          <div class="when">${faLong(toDate(s))}</div>
          <p>${esc(s.summary)}</p>
        </div>
      </a>`).join("")
    : `<div class="empty">جلسه‌ای با این مشخصات پیدا نشد.</div>`;
}

/* ---------- Session page ---------- */
function renderSession(id) {
  const s = DATA.sessions.find((x) => x.id === id);
  if (!s) {
    app.innerHTML = `<div class="wrap"><a class="back" href="#/">→ بازگشت</a><div class="empty">این جلسه پیدا نشد.</div></div>`;
    return;
  }
  const upcoming = isUpcoming(s);
  const d = toDate(s);
  document.title = `${s.title} | گفتگو`;

  const main = upcoming
    ? `<div class="panel upcoming-note">
         <h2>این جلسه هنوز برگزار نشده</h2>
         <p>${s.prep ? esc(s.prep) : "جزئیات بیشتر به‌زودی اعلام می‌شود."}</p>
         <p style="margin-top:12px">خلاصه‌ی گفتگو بعد از جلسه همین‌جا منتشر می‌شود. ${daysUntil(d)} می‌بینیمتان!</p>
       </div>`
    : `
      ${s.summary ? `<div class="panel"><h2>خلاصه‌ی جلسه</h2><p>${esc(s.summary)}</p></div>` : ""}
      ${s.points && s.points.length ? `<div class="panel"><h2>نکته‌های کلیدی گفتگو</h2><ul class="points">${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}
      ${s.quote ? `<blockquote class="quote">${esc(s.quote)}</blockquote>` : ""}`;

  const side = `
    <div class="panel">
      <h2>${upcoming ? "زمان و مکان" : "جزئیات جلسه"}</h2>
      ${metaList(s)}
      ${upcoming ? `<a class="btn btn-primary" href="#/#join" style="margin-top:6px">می‌آیم! عضو گروه شوید</a>` : ""}
    </div>
    ${s.vocab && s.vocab.length ? `<div class="panel"><h2>واژه‌های تازه</h2><div class="vocab">${s.vocab.map((v) => `<div><b>${esc(v.word)}</b><span dir="ltr">${esc(v.meaning)}</span></div>`).join("")}</div></div>` : ""}`;

  app.innerHTML = `
    <div class="wrap">
      <a class="back" href="#/${upcoming ? "#upcoming" : "#archive"}">→ بازگشت</a>
      <section class="s-hero">
        ${cover(s, "lg")}
        <div>
          ${tag(s.type)} ${upcoming ? `<span class="tag" style="color:var(--pomegranate);background:rgba(168,50,62,.08)">${daysUntil(d)}</span>` : ""}
          <h1>${esc(s.title)}</h1>
          ${s.creator ? `<p class="creator">${esc(s.creator)}</p>` : ""}
          <p style="color:var(--ink-soft);margin:0">${faLong(d)}</p>
        </div>
      </section>
      <div class="s-body">
        <div>${main}</div>
        <aside>${side}</aside>
      </div>
    </div>`;
}

/* ---------- Router ---------- */
function route() {
  const h = location.hash || "#/";
  const m = h.match(/^#\/s\/(.+)$/);
  if (m) {
    renderSession(decodeURIComponent(m[1]));
    window.scrollTo(0, 0);
    return;
  }
  document.title = "گفتگو | Goftogu";
  renderHome();
  const anchor = h.split("#")[2];
  if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" }));
  else window.scrollTo(0, 0);
}

fetch("data/sessions.json", { cache: "no-cache" })
  .then((r) => r.json())
  .then((data) => {
    DATA = data;
    document.getElementById("footer-tagline").textContent = data.group.tagline;
    window.addEventListener("hashchange", route);
    route();
  })
  .catch(() => {
    app.innerHTML = `<div class="wrap empty" style="margin:80px auto">بارگذاری اطلاعات با مشکل روبه‌رو شد. لطفاً صفحه را دوباره باز کنید.</div>`;
  });
