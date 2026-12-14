import {
  formats,
  kinds,
  niches,
  ctas,
  generate,
  planContent,
  affiliateDrafts,
  plainText,
} from "./engine.js";
const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const key = "arenka.v1";
let state;
try {
  state = JSON.parse(localStorage.getItem(key)) || {};
} catch {
  state = {};
}
state = {
  products: [],
  gallery: [],
  plan: [],
  theme: "light",
  name: "Kreator",
  ...state,
};
let result = null,
  variant = 0,
  platform = "Semua",
  galleryFilter = "Semua",
  draft = {},
  cloudRevision = null,
  cloudReady = false;
const nav = [
  ["/", "Beranda", "⌂"],
  ["/script", "Tulis script", "↗"],
  ["/rencana", "Rencana konten", "▦"],
  ["/threads-shopee", "Shopee → Threads", "↗"],
  ["/fb-shopee", "Shopee → Facebook", "↗"],
  ["/produk", "Produk", "◇"],
  ["/galeri", "Galeri", "▤"],
  ["/panduan", "Panduan", "?"],
  ["/akun", "Pengaturan", "○"],
];
const route = () => location.hash.slice(1).split("?")[0] || "/";
function notify(text) {
  $("#toast").textContent = text;
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 3500);
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    notify(
      "Penyimpanan penuh. Ekspor cadangan lalu kurangi data atau ukuran foto.",
    );
    return false;
  }
}
const options = (items, selected) =>
  items
    .map((x) => {
      const [value, label] = Array.isArray(x) ? x : [x, x];
      return `<option value="${esc(value)}" ${value === selected ? "selected" : ""}>${esc(label)}</option>`;
    })
    .join("");
const field = (label, name, value = "", type = "text", required = false) =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${required ? "required" : ""}></label>`;
const area = (label, name, value = "", help = "") =>
  `<label>${label}<textarea name="${name}" rows="3">${esc(value)}</textarea>${help ? `<small>${help}</small>` : ""}</label>`;
const select = (label, name, items, value) =>
  `<label>${label}<select name="${name}">${options(items, value)}</select></label>`;
const empty = (title, text, action = "") =>
  `<div class="empty"><h3>${title}</h3><p>${text}</p>${action}</div>`;
const money = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
function render() {
  document.documentElement.dataset.theme = state.theme;
  const path = route();
  const title = nav.find((n) => n[0] === path)?.[1] || "Produk baru";
  $("#app").innerHTML =
    `<aside><a class="brand" href="#/"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 24 14 4l11 20M8 16h12M5 24h18" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>Arenka<span>Labs</span></a><div class="workspace">Studio pribadi <span>⌄</span></div><nav aria-label="Navigasi utama">${nav.map(([href, label, icon]) => `<a href="#${href}" ${path === href ? 'aria-current="page"' : ""}><span aria-hidden="true">${icon}</span>${label}</a>`).join("")}</nav><div class="sidebar-foot"><p>Ruang untuk ide bagus.</p><small>Kontenmu, dengan caramu.</small></div><a class="profile" href="#/akun"><span class="avatar">${esc(state.name.slice(0, 1).toUpperCase())}</span><span>${esc(state.name)}<small>Workspace pribadi</small></span></a></aside><div class="stage"><header><button class="menu" aria-label="Buka navigasi">Menu</button><span>Arenka Labs <span class="muted">/ ${esc(title)}</span></span><button id="theme" aria-label="Ganti tema">${state.theme === "light" ? "Mode gelap" : "Mode terang"}</button></header><main id="main"><div class="page-title"><div><h1>${path === "/" ? "Studio konten" : esc(title)}</h1><p>${{ "/": "Dari ide pertama sampai siap diposting.", "/script": "Susun cerita yang sesuai dengan produk dan penontonmu.", "/rencana": "Satu rencana, ide baru setiap hari.", "/produk": "Simpan detail produk untuk mempercepat proses kreatif.", "/galeri": "Semua draf yang ingin kamu lanjutkan." }[path] || "Ruang kerja kreatifmu."}</p></div>${path === "/" ? '<a class="primary button" href="#/script">Tulis script baru <span>↗</span></a>' : ""}</div><div id="view"></div></main><footer>Dirancang untuk proses kreatifmu.<span>Arenka Labs · Studio konten</span></footer></div>`;
  $("#theme").onclick = () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    persist();
    render();
  };
  $(".menu").onclick = () => document.body.classList.toggle("nav-open");
  if (path === "/") home();
  else if (path === "/script") scriptPage();
  else if (path === "/rencana") planner();
  else if (path === "/produk") products();
  else if (path.startsWith("/produk/")) productForm();
  else if (path === "/galeri") gallery();
  else if (path === "/akun") settings();
  else if (path === "/panduan") guides();
  else if (path === "/threads-shopee" || path === "/fb-shopee") affiliate();
  else
    $("#view").innerHTML = empty(
      "Halaman tidak ditemukan",
      "Kembali ke studio untuk melanjutkan.",
      '<a href="#/">Beranda</a>',
    );
}
function home() {
  $("#view").innerHTML =
    `<div class="intro-line"><span>Pilih ruang kreasimu</span><span class="muted">12 format · 4 platform</span></div><div class="tabs" role="group" aria-label="Filter platform">${["Semua", "TikTok", "Instagram", "Threads", "Facebook"].map((p) => `<button data-filter="${p}" aria-pressed="${platform === p}">${p}</button>`).join("")}</div><div class="format-grid">${formats
      .filter((f) => platform === "Semua" || platform === f[1])
      .map(
        (f) =>
          `<a class="format-card" href="#/script?f=${f[0]}"><div class="card-top"><span>${f[1]}</span><span aria-hidden="true">↗</span></div><h2>${f[2]}</h2><p>${f[3]}</p><span class="format-foot">Mulai menulis <span>→</span></span></a>`,
      )
      .join(
        "",
      )}</div><a class="plan-callout" href="#/rencana"><div><h2>Ide hari ini. Rencana sebulan.</h2><p>Susun rencana 7, 14, atau 30 hari dari produk dan topikmu.</p></div><span>Buat rencana →</span></a><div class="bottom-grid"><section><div class="section-title"><h2>Produkmu</h2><a href="#/produk">Lihat semua →</a></div>${
      state.products.length
        ? state.products
            .slice(0, 3)
            .map(
              (p) =>
                `<a class="row" href="#/script?product=${p.id}"><strong>${esc(p.name)}</strong><span>${money(p.price)}</span></a>`,
            )
            .join("")
        : empty(
            "Mulai dari produkmu",
            "Nama, keunggulan, dan detail yang membuatnya berbeda.",
            '<a href="#/produk/baru">+ Tambah produk</a>',
          )
    }</section><section><div class="section-title"><h2>Draf terbaru</h2><a href="#/galeri">Buka galeri →</a></div>${
      state.gallery.length
        ? state.gallery
            .slice(0, 3)
            .map(
              (g) =>
                `<button class="row draft-open" data-id="${g.id}"><strong>${esc(g.title)}</strong><span>${g.platform}</span></button>`,
            )
            .join("")
        : empty(
            "Belum ada draf tersimpan",
            "Script yang kamu simpan akan menunggu di sini.",
            '<a href="#/script">Tulis script pertama →</a>',
          )
    }</section></div>`;
  document.querySelectorAll("[data-filter]").forEach(
    (b) =>
      (b.onclick = () => {
        platform = b.dataset.filter;
        home();
      }),
  );
  bindOpen();
}
function scriptPage() {
  const params = new URLSearchParams(location.hash.split("?")[1]);
  const p = state.products.find((p) => p.id === params.get("product"));
  const initial = {
    format: params.get("f") || "tt_video",
    kind: kinds[0],
    duration: 30,
    tone: "Santai",
    cta: ctas[0],
    niche: niches[0],
    ...draft,
    ...(p
      ? {
          topic: p.name,
          points: p.points,
          price: p.price,
          audience: p.audience,
        }
      : {}),
  };
  $("#view").innerHTML =
    `<div class="editor-grid"><form id="script-form" class="panel"><h2>Brief konten</h2>${select(
      "Format",
      "format",
      formats.map((f) => [f[0], `${f[1]} · ${f[2]}`]),
      initial.format,
    )}${select("Jenis konten", "kind", kinds, initial.kind)}${select("Ambil dari produk", "product", [["", "Tulis sendiri"], ...state.products.map((p) => [p.id, p.name])], "")}${field("Nama produk atau topik *", "topic", initial.topic, "text", true)}${area("Keunggulan atau poin utama", "points", initial.points, "Satu poin per baris. Gunakan klaim yang dapat kamu buktikan.")}<div class="field-pair">${field("Target penonton", "audience", initial.audience)}${field("Harga", "price", initial.price)}</div>${field("Masalah yang diselesaikan", "problem", initial.problem)}<div class="field-pair">${select("Niche", "niche", niches, initial.niche)}${select("Gaya bahasa", "tone", ["Santai", "Energik", "Lucu", "Menyentuh", "Profesional"], initial.tone)}</div><div class="field-pair">${select(
      "Durasi video",
      "duration",
      [
        [15, "15 detik"],
        [30, "30 detik"],
        [60, "60 detik"],
      ],
      Number(initial.duration),
    )}${select("Ajakan di akhir", "cta", ctas, initial.cta)}</div><div class="actions"><button class="primary" type="submit">Buat script →</button><button type="reset">Reset</button></div><p class="form-note">Generator template · tanpa API key</p></form><section id="output" class="output" aria-live="polite"></section></div>`;
  const form = $("#script-form");
  form.onsubmit = (e) => {
    e.preventDefault();
    try {
      draft = Object.fromEntries(new FormData(form));
      result = generate(draft, variant++);
      showResult();
    } catch (e) {
      notify(e.message);
    }
  };
  form.onreset = () => {
    draft = {};
    result = null;
    setTimeout(() => scriptPage(), 0);
  };
  form.elements.product.onchange = (e) => {
    const p = state.products.find((p) => p.id === e.target.value);
    if (p)
      for (const [name, value] of Object.entries({
        topic: p.name,
        points: p.points,
        price: p.price,
        audience: p.audience,
      })) {
        form.elements[name].value = value || "";
      }
  };
  showResult();
}
function showResult() {
  const out = $("#output");
  if (!result) {
    out.innerHTML = `<div class="result-empty"><span class="paper-mark" aria-hidden="true">≡</span><h2>Ruang untuk ceritamu</h2><p>Isi brief di samping.<br>Hook, naskah, dan caption akan tersusun di sini.</p><div class="steps"><span>Brief</span><span>→</span><span>Script</span><span>→</span><span>Siap diposting</span></div></div>`;
    return;
  }
  out.innerHTML = `<div class="result-head"><div><small>${esc(result.platform)} · Draf template</small><h2>${esc(result.title)}</h2></div><button id="shuffle">Acak lagi</button></div>${result.hooks?.length ? `<section class="result-section"><h3>Pilihan hook</h3>${result.hooks.map((h) => `<p class="hook">${esc(h)}</p>`).join("")}</section>` : ""}${result.sections.map((s) => `<section class="result-section"><h3>${esc(s.title)}</h3>${s.visual ? `<small>Visual</small><p>${esc(s.visual)}</p><small>Voice-over</small>` : ""}<p class="preserve">${esc(s.text)}</p>${s.screen ? `<small>Teks layar</small><p>${esc(s.screen)}</p>` : ""}</section>`).join("")}${result.caption ? `<section class="result-section"><h3>Caption</h3><p class="preserve">${esc(result.caption)}</p><small>${result.caption.length} karakter</small></section>` : ""}<section class="result-section"><h3>Sebelum posting</h3><ul>${result.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section><div class="actions result-actions"><button id="copy" class="primary">Salin semua</button><button id="save">Simpan ke galeri</button><button id="tele">Teleprompter</button><button id="download">Unduh .txt</button></div>`;
  $("#shuffle").onclick = () => {
    if (result.input) {
      result = generate(result.input, variant++);
      showResult();
    } else notify("Buat pilihan baru dari formulir affiliate.");
  };
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(plainText(result));
      notify("Script disalin.");
    } catch {
      notify("Clipboard tidak tersedia. Gunakan unduh .txt.");
    }
  };
  $("#save").onclick = () => {
    if (state.gallery.some((g) => g.id === result.id)) {
      notify("Draf ini sudah tersimpan.");
      return;
    }
    state.gallery.unshift(structuredClone(result));
    if (persist()) notify("Draf disimpan di galeri.");
  };
  $("#tele").onclick = teleprompter;
  $("#download").onclick = () =>
    download("arenka-script.txt", plainText(result), "text/plain");
}
function teleprompter() {
  const dialog = document.createElement("dialog");
  dialog.className = "tele";
  dialog.innerHTML = `<div class="tele-controls"><button id="tele-play">Mulai</button><label>Kecepatan<input id="speed" type="range" min="0.2" max="3" step="0.2" value="1"></label><button id="tele-close">Tutup</button></div><div class="tele-body">${result.sections.map((s) => `<p>${esc(s.text)}</p>`).join("")}</div>`;
  document.body.append(dialog);
  dialog.showModal();
  let raf,
    running = false,
    last = 0;
  const body = dialog.querySelector(".tele-body");
  function frame(t) {
    if (!running) return;
    if (last)
      body.scrollTop +=
        ((t - last) / 30) * Number(dialog.querySelector("#speed").value);
    last = t;
    raf = requestAnimationFrame(frame);
  }
  dialog.querySelector("#tele-play").onclick = (e) => {
    running = !running;
    last = 0;
    e.target.textContent = running ? "Jeda" : "Mulai";
    if (running) raf = requestAnimationFrame(frame);
    else cancelAnimationFrame(raf);
  };
  dialog.querySelector("#tele-close").onclick = () => dialog.close();
  dialog.onclose = () => {
    running = false;
    cancelAnimationFrame(raf);
    dialog.remove();
  };
}
function planner() {
  $("#view").innerHTML =
    `<div class="editor-grid"><form id="plan-form" class="panel"><h2>Atur ritme konten</h2>${select(
      "Periode",
      "days",
      [
        [7, "7 hari"],
        [14, "14 hari"],
        [30, "30 hari"],
      ],
      7,
    )}<fieldset><legend>Format yang dipakai</legend><div class="checks">${formats
      .filter((f) => !["tt_caption", "ig_caption", "fb_post"].includes(f[0]))
      .map(
        (f, i) =>
          `<label><input type="checkbox" name="selected" value="${f[0]}" ${i < 3 ? "checked" : ""}>${f[1]} · ${f[2]}</label>`,
      )
      .join("")}</div></fieldset>${select(
      "Campuran konten",
      "mix",
      [
        ["mixed", "Jualan + umum (3:2)"],
        ["selling", "Jualan & affiliate"],
        ["general", "Konten umum"],
      ],
      "mixed",
    )}${select("Niche", "niche", niches, "Umum")}${area("Produk atau topik *", "topics", "", "Satu topik per baris.")}<button type="button" id="from-products">Isi dari produk</button><div class="actions"><button class="primary">Buat rencana →</button></div></form><section id="plan-output"></section></div>`;
  $("#from-products").onclick = () => {
    $("#plan-form").elements.topics.value = state.products
      .map((p) => p.name)
      .join("\n");
    if (!state.products.length) notify("Tambahkan produk terlebih dahulu.");
  };
  $("#plan-form").onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    try {
      state.plan = planContent({
        ...Object.fromEntries(data),
        selected: data.getAll("selected"),
      });
      persist();
      showPlan();
    } catch (e) {
      notify(e.message);
    }
  };
  showPlan();
}
function showPlan() {
  const el = $("#plan-output");
  el.innerHTML = state.plan.length
    ? `<div class="section-title"><h2>${state.plan.length} hari ide konten</h2><button id="export-plan">Unduh CSV</button></div><div class="plan-list">${state.plan.map((p, i) => `<button class="plan-row" data-plan="${i}"><span class="day">Hari ${p.day}</span><div><strong>${esc(p.topic)}</strong><small>${esc(p.kind)} · ${esc(formats.find((f) => f[0] === p.format)?.[1])}</small></div><span>Jadi script →</span></button>`).join("")}</div>`
    : empty(
        "Jadwal yang memberi ruang",
        "Pilih format dan topik untuk menyusun rencana pertamamu.",
      );
  document.querySelectorAll("[data-plan]").forEach(
    (b) =>
      (b.onclick = () => {
        const p = state.plan[b.dataset.plan];
        draft = { ...p };
        result = null;
        location.hash = "/script";
      }),
  );
  if ($("#export-plan"))
    $("#export-plan").onclick = () => {
      const cell = (s) =>
        '"' +
        String(s)
          .replaceAll('"', '""')
          .replace(/^[=+@-]/, "'$&") +
        '"';
      download(
        "rencana-konten.csv",
        "Hari,Topik,Format,Jenis\n" +
          state.plan
            .map((p) => [p.day, p.topic, p.format, p.kind].map(cell).join(","))
            .join("\n"),
        "text/csv",
      );
    };
}
function products(query = "") {
  $("#view").innerHTML =
    `<div class="toolbar"><input id="product-search" aria-label="Cari produk" placeholder="Cari produk…" value="${esc(query)}"><a class="button primary" href="#/produk/baru">+ Tambah produk</a></div><div id="product-list"></div>`;
  const list = () => {
    const q = $("#product-search").value.toLowerCase();
    const rows = state.products.filter((p) =>
      (p.name + " " + p.category).toLowerCase().includes(q),
    );
    $("#product-list").innerHTML = rows.length
      ? rows
          .map(
            (p) =>
              `<article class="product-row">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : '<div class="product-placeholder" aria-hidden="true">◇</div>'}<div><h2>${esc(p.name)}</h2><p>${esc(p.category || "Tanpa kategori")} · ${money(p.price)}</p><small>${esc(p.points?.split("\n")[0] || "Belum ada keunggulan")}</small></div><div class="actions"><a href="#/script?product=${p.id}">Tulis script</a><a href="#/produk/${p.id}">Edit</a></div></article>`,
          )
          .join("")
      : empty(
          state.products.length
            ? "Produk tidak ditemukan"
            : "Kenali produkmu lebih dekat",
          "Simpan detail produk sekali, gunakan kembali di setiap script.",
          '<a href="#/produk/baru">Tambah produk →</a>',
        );
  };
  $("#product-search").oninput = list;
  list();
}
function productForm() {
  const id = route().split("/")[2];
  const p = state.products.find((p) => p.id === id) || {};
  $("#view").innerHTML =
    `<form id="product-form" class="panel product-form"><h2>${p.id ? "Edit produk" : "Produk baru"}</h2><label>Foto produk<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG, atau WebP. Maksimal 500 KB.</small></label>${field("Nama produk *", "name", p.name, "text", true)}<div class="field-pair">${field("Merek", "brand", p.brand)}${field("Kategori", "category", p.category)}</div><div class="field-pair">${field("Harga jual (Rp)", "price", p.price, "number")}${field("Komisi affiliate", "commission", p.commission)}</div>${field("Link produk", "url", p.url, "url")}${area("Fitur & keunggulan", "points", p.points)}${field("Bahan / spesifikasi", "specs", p.specs)}${field("Target pembeli", "audience", p.audience)}${area("Deskripsi singkat", "description", p.description)}<div class="actions"><button class="primary">Simpan produk</button><a class="button" href="#/produk">Batal</a></div></form>`;
  $("#product-form").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const file = data.photo;
    delete data.photo;
    try {
      if (file.size > 500000) throw Error("Foto melebihi batas 500 KB.");
      if (
        file.size &&
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      )
        throw Error("Format foto tidak didukung.");
      data.image = file.size
        ? await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
        : p.image || "";
      const product = { ...data, id: p.id || crypto.randomUUID() };
      if (p.id)
        state.products = state.products.map((x) =>
          x.id === p.id ? product : x,
        );
      else state.products.unshift(product);
      if (persist()) {
        notify("Produk disimpan.");
        location.hash = "/produk";
      }
    } catch (e) {
      notify(e.message);
    }
  };
}
function gallery() {
  $("#view").innerHTML =
    `<div class="tabs">${["Semua", "Teks", "Favorit"].map((f) => `<button data-gallery="${f}" aria-pressed="${galleryFilter === f}">${f}</button>`).join("")}</div><div class="gallery-list">${
      state.gallery
        .filter((g) => galleryFilter !== "Favorit" || g.favorite)
        .map(
          (g) =>
            `<article class="gallery-row"><div><small>${esc(g.platform)} · ${new Date(g.createdAt).toLocaleDateString("id-ID")}</small><h2>${esc(g.title)}</h2><p>${esc(g.sections[0]?.text?.slice(0, 150))}</p></div><div class="actions"><button data-fav="${g.id}" aria-label="${g.favorite ? "Hapus favorit" : "Jadikan favorit"}">${g.favorite ? "Favorit" : "Favoritkan"}</button><button class="draft-open" data-id="${g.id}">Buka draf →</button></div></article>`,
        )
        .join("") ||
      empty(
        "Tempat ide yang ingin kamu simpan",
        "Buat script lalu pilih Simpan ke galeri.",
        '<a href="#/script">Mulai menulis →</a>',
      )
    }</div>`;
  document.querySelectorAll("[data-gallery]").forEach(
    (b) =>
      (b.onclick = () => {
        galleryFilter = b.dataset.gallery;
        gallery();
      }),
  );
  document.querySelectorAll("[data-fav]").forEach(
    (b) =>
      (b.onclick = () => {
        const g = state.gallery.find((x) => x.id === b.dataset.fav);
        g.favorite = !g.favorite;
        persist();
        gallery();
      }),
  );
  bindOpen();
}
function bindOpen() {
  document.querySelectorAll(".draft-open").forEach(
    (b) =>
      (b.onclick = () => {
        result = structuredClone(
          state.gallery.find((g) => g.id === b.dataset.id),
        );
        draft = result.input || {};
        location.hash = "/script";
        if (route() === "/script") render();
      }),
  );
}
function affiliate() {
  const pf = route() === "/fb-shopee" ? "Facebook" : "Threads";
  $("#view").innerHTML =
    `<div class="editor-grid"><form class="panel" id="affiliate-form"><h2>Lima angle untuk ${pf}</h2><p>Draf template manual. Isi detail produk dari sumber yang sudah kamu periksa.</p>${field("Nama produk *", "topic", "", "text", true)}${field("Link affiliate Shopee *", "link", "", "url", true)}${area("Deskripsi & keunggulan", "points", "", "Tidak mengambil data otomatis dari Shopee.")}<button class="primary">Buat 5 pilihan post →</button><p class="form-note">Bukan AI atau prediksi viral. Tinjau draf sebelum posting.</p></form><section id="affiliate-output">${empty("Mulai percakapan dari produkmu", "Lima pilihan post dan balasan affiliate akan muncul di sini.")}</section></div>`;
  $("#affiliate-form").onsubmit = (e) => {
    e.preventDefault();
    try {
      const results = affiliateDrafts({
        ...Object.fromEntries(new FormData(e.target)),
        platform: pf,
      });
      $("#affiliate-output").innerHTML = results
        .map(
          (r, i) =>
            `<article class="panel affiliate-result"><h2>Pilihan ${i + 1}</h2><p class="preserve">${esc(r.sections[0].text)}</p><small>${esc(r.sections[1].text)}</small><div class="actions"><button data-choice="${i}">Buka draf →</button></div></article>`,
        )
        .join("");
      document.querySelectorAll("[data-choice]").forEach(
        (b) =>
          (b.onclick = () => {
            result = results[b.dataset.choice];
            location.hash = "/script";
          }),
      );
    } catch (e) {
      notify(e.message);
    }
  };
}
function settings() {
  $("#view").innerHTML =
    `<div class="settings-grid"><section><h2>Workspace pribadi</h2><p>Personalisasi ruang kerjamu.</p></section><form id="settings-form" class="panel">${field("Nama panggilan", "name", state.name, "text", true)}<button class="primary">Simpan pengaturan</button></form><section><h2>Cadangan data</h2><p>Produk, draf, dan rencana disimpan di browser ini. Ekspor sebelum berpindah perangkat.</p></section><div class="panel"><button id="backup">Ekspor JSON</button><label class="import-label">Pulihkan cadangan JSON<input id="restore" type="file" accept="application/json"></label></div><section><h2>Cloudflare D1</h2><p>Masuk melalui CMS EmDash, lalu hubungkan penyimpanan cloud. Data setiap pengguna disimpan terpisah.</p></section><div class="panel"><p id="cloud-status">Belum terhubung ke cloud.</p><div class="actions"><button id="cloud-load">Muat dari cloud</button><a class="button" href="/cms/" target="_blank" rel="noopener">Masuk akun</a><button id="cloud-save" ${cloudReady ? "" : "disabled"}>Simpan ke cloud</button></div><p class="form-note">Muat cloud akan mengganti data lokal. Ekspor cadangan terlebih dahulu.</p></div><section><h2>CMS EmDash</h2><p>Panduan editorial dan template yang diterbitkan pengelola.</p></section><div class="panel"><a href="/cms/" target="_blank" rel="noopener">Buka CMS EmDash ↗</a><p class="form-note">CMS memerlukan deployment terpisah dan binding service.</p></div>`;
  $("#settings-form").onsubmit = (e) => {
    e.preventDefault();
    state.name = e.target.elements.name.value.trim();
    persist();
    notify("Pengaturan disimpan.");
    render();
  };
  $("#backup").onclick = () =>
    download(
      "arenka-backup.json",
      JSON.stringify(state, null, 2),
      "application/json",
    );
  $("#restore").onchange = async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 5e6) throw Error("Cadangan melebihi 5 MB.");
      const data = JSON.parse(await file.text());
      validateState(data);
      state = { ...state, products: data.products, gallery: data.gallery, plan: data.plan, name: typeof data.name === "string" ? data.name : state.name, theme: data.theme === "dark" ? "dark" : "light" };
      persist();
      notify("Cadangan dipulihkan.");
      render();
    } catch (e) {
      notify("Gagal memulihkan: " + e.message);
    }
  };
  $("#cloud-load").onclick = async () => {
    try {
      const response = await fetch("/api/state");
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Login cloud diperlukan.");
      validateState(data.state);
      download(
        "arenka-sebelum-sync.json",
        JSON.stringify(state, null, 2),
        "application/json",
      );
      if (data.revision !== null) state = { ...state, ...data.state };
      cloudReady = true;
      cloudRevision = data.revision;
      persist();
      $("#cloud-status").textContent =
        data.revision === null ? "Cloud baru terhubung. Simpan untuk mengunggah data lokalmu." : "Terhubung. Data cloud dimuat; cadangan lokal telah diunduh.";
      $("#cloud-save").disabled = false;
    } catch (e) {
      notify(e.message);
    }
  };
  $("#cloud-save").onclick = async () => {
    try {
      const response = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: {
            products: state.products,
            gallery: state.gallery,
            plan: state.plan,
          },
          revision: cloudRevision,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Sinkronisasi gagal.");
      cloudRevision = data.revision;
      $("#cloud-status").textContent = "Perubahan tersimpan di D1.";
      notify("Sinkronisasi berhasil.");
    } catch (e) {
      notify(e.message);
    }
  };
}
function validateState(data) {
  if (
    !data ||
    !Array.isArray(data.products) ||
    !Array.isArray(data.gallery) ||
    !Array.isArray(data.plan)
  )
    throw Error("Struktur cadangan tidak valid.");
  if (
    data.products.some(
      (p) => !p || typeof p.name !== "string" || typeof p.id !== "string",
    ) ||
    data.gallery.some(
      (g) =>
        !g ||
        typeof g.id !== "string" ||
        !Array.isArray(g.sections) ||
        !Array.isArray(g.tips),
    )
  )
    throw Error("Isi cadangan tidak valid.");
}
async function guides() {
  $("#view").innerHTML = "<p>Memuat panduan editorial…</p>";
  try {
    const res = await fetch("/api/editorial");
    const data = await res.json();
    if (!res.ok) throw Error(data.error || "CMS belum tersedia.");
    $("#view").innerHTML =
      [...(data.guides || []).map(g => ({...g, type: "Panduan"})), ...(data.templates || []).map(g => ({...g, type: "Template"}))]
        .map(
          (g) =>
            `<article class="panel editorial"><small>${esc(g.type)} · ${esc(g.category)}</small><h2>${esc(g.title)}</h2><p>${esc(g.summary)}</p><p class="preserve">${esc(g.body)}</p></article>`,
        )
        .join("") ||
      empty("Belum ada panduan", "Terbitkan panduan dari CMS EmDash.");
  } catch {
    $("#view").innerHTML = empty(
      "Panduan editorial belum terhubung",
      "Aktifkan service CMS EmDash di Cloudflare untuk menampilkan panduan yang sudah diterbitkan.",
    );
  }
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
addEventListener("hashchange", () => {
  document.body.classList.remove("nav-open");
  render();
  scrollTo(0, 0);
});
render();
