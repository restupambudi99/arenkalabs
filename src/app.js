import { evaluateAffiliate } from "./affiliate-quality.js";
import { applyWritingStyle } from './writing-style.js';
import {
  safeState, requestAI, aiDraft, readProductText, summarizeProduct, parseProductPrice,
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
  ...safeState(state),
};
const credentialKey = 'arenka.gemini.session';
const rememberedKey = 'arenka.gemini.remembered';
const modelKey = 'arenka.gemini.model';
let geminiKey = '', aiModel = 'gemini-2.5-flash';
try {
  geminiKey = sessionStorage.getItem(credentialKey) || localStorage.getItem(rememberedKey) || '';
  aiModel = sessionStorage.getItem(modelKey) || 'gemini-2.5-flash';
} catch { /* Pengaturan memberi tahu bila penyimpanan gagal. */ }
async function runAI(button, action, input) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Memproses Gemini…';
  try { return await requestAI({apiKey: geminiKey, model: aiModel, action, input: {...input, writingStyle: {...state.writingStyle, nickname: state.name}}}); }
  finally { button.disabled = false; button.textContent = label; }
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); notify('Teks disalin.'); }
  catch { notify('Clipboard tidak tersedia. Gunakan unduh .txt.'); }
}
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
  ["/akun", "Akun", "○"],
];
const route = () => location.hash.slice(1).split("?")[0] || "/";
function notify(text) {
  $("#toast").textContent = text;
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 3500);
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(safeState(state)));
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
  `<label>${label}<input name="${name}" type="${type}" ${type === "number" ? 'step="0.01" min="0"' : ""} value="${esc(value)}" ${required ? "required" : ""}></label>`;
const area = (label, name, value = "", help = "") =>
  `<label>${label}<textarea name="${name}" rows="3">${esc(value)}</textarea>${help ? `<small>${help}</small>` : ""}</label>`;
const select = (label, name, items, value) =>
  `<label>${label}<select name="${name}">${options(items, value)}</select></label>`;
// Select tetap menjadi sumber nilai FormData; tombol chip menyediakan kontrol terlihat.
function enhanceChips(form, names) {
  for (const name of names) {
    const control = form.elements[name];
    if (!control || control.tagName !== 'SELECT') continue;
    const wrapper = control.closest('label');
    const title = wrapper.firstChild.textContent;
    const group = document.createElement('div'); group.className = 'chip-group';
    group.setAttribute('role','group'); group.setAttribute('aria-label',title);
    const update = () => group.querySelectorAll('[data-value]').forEach(b => b.setAttribute('aria-pressed',b.dataset.value === control.value));
    let platformName = '';
    for (const option of control.options) {
      if (name === 'format') {
        const platform = formats.find(f=>f[0] === option.value)?.[1];
        if (platform !== platformName) { const heading=document.createElement('span'); heading.className='chip-platform'; heading.textContent=platform; group.append(heading); platformName=platform; }
      }
      const button=document.createElement('button'); button.type='button'; button.dataset.value=option.value;
      button.textContent = name === 'format' ? formats.find(f=>f[0]===option.value)?.[2] || option.text : option.text;
      button.onclick = () => { control.value=option.value; control.dispatchEvent(new Event('change',{bubbles:true})); update(); };
      group.append(button);
    }
    // Label induk menjadi container supaya tombol tidak memicu fokus select tersembunyi.
    const container=document.createElement('div'); container.className='control-field';
    const heading=document.createElement('span'); heading.className='control-title'; heading.textContent=title;
    wrapper.replaceWith(container); container.append(heading,control,group); control.hidden=true;
    control.addEventListener('change',update); update();
    group.onkeydown=e=>{
      if (!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)) return;
      const buttons=[...group.querySelectorAll('button')]; const current=buttons.indexOf(document.activeElement);
      if(current<0)return; e.preventDefault(); const next=buttons[(current+(['ArrowRight','ArrowDown'].includes(e.key)?1:buttons.length-1))%buttons.length]; next.focus(); next.click();
    };
  }
}
const empty = (title, text, action = "") =>
  `<div class="empty"><h3>${title}</h3><p>${text}</p>${action}</div>`;
const money = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
function render() {
  document.documentElement.dataset.theme = state.theme === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : state.theme;
  const path = route();
  const product = state.products.find(p => p.id === path.split('/')[2]);
  const title = nav.find((n) => n[0] === path)?.[1] || (path === '/panduan' ? 'Panduan' : path === "/baca-link" ? "Baca link produk" : product ? (path.endsWith('/edit') ? 'Edit produk' : product.name) : "Produk baru");
  $("#app").innerHTML =
    `<aside><a class="brand" href="#/"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 24 14 4l11 20M8 16h12M5 24h18" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>Arenka<span>Labs</span></a><nav aria-label="Navigasi utama">${nav.map(([href, label, icon]) => `<a href="#${href}" ${path === href ? 'aria-current="page"' : ""}><span aria-hidden="true">${icon}</span>${label}</a>`).join("")}</nav><div class="sidebar-foot"><p>Studio kontenmu</p><small>Produk, ide, dan draf dalam satu ruang.</small></div><a class="profile" href="#/akun"><span class="avatar">${esc(state.name.slice(0, 1).toUpperCase())}</span><span>${esc(state.name)}<small>Workspace pribadi</small></span></a></aside><div class="stage"><header><button class="menu" aria-label="Buka navigasi">Menu</button><span class="header-greeting"><span class="avatar">${esc(state.name.slice(0,1).toUpperCase())}</span>Halo, ${esc(state.name)}</span><button id="theme" aria-label="Ganti tema">${state.theme === "light" ? "Mode gelap" : "Mode terang"}</button></header><main id="main"><div class="page-title ${path === "/" ? "home-title" : ""}"><div><h1>${path === "/" ? "Mau bikin script apa hari ini?" : esc(title)}</h1><p>${{ "/script": "Susun cerita yang sesuai dengan produk dan penontonmu.", "/rencana": "Satu rencana, ide baru setiap hari.", "/produk": "Simpan detail produk untuk mempercepat proses kreatif.", "/galeri": "Semua draf yang ingin kamu lanjutkan." }[path] || (path === "/" ? "" : "Ruang kerja kreatifmu.")}</p></div></div><div id="view"></div></main><footer>Dirancang untuk proses kreatifmu.<span>Arenka Labs · Studio konten</span></footer></div>`;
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
  else if (path === "/baca-link") productReader();
  else if (path === '/produk/baru' || path.endsWith('/edit') && path.startsWith('/produk/')) productForm();
  else if (path.startsWith("/produk/")) productDetail();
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
    `<div class="tabs platform-pills" role="group" aria-label="Filter platform">${["Semua", "TikTok", "Instagram", "Threads", "Facebook"].map((p) => `<button data-filter="${p}" aria-pressed="${platform === p}">${p}</button>`).join("")}</div><div class="format-grid">${formats
      .filter((f) => platform === "Semua" || platform === f[1])
      .map(
        (f) =>
          `<a class="format-card format-${f[0]}" href="#/script?f=${f[0]}"><div class="card-top"><span class="platform-icon" aria-hidden="true">${{TikTok:"♪",Instagram:"◎",Threads:"@",Facebook:"f"}[f[1]]}</span><span class="platform-badge">${f[1]}</span></div><h2>${f[2]}</h2><p>${f[3]}</p></a>`,
      )
      .join(
        "",
      )}</div><a class="plan-callout" href="#/rencana"><div><h2>Ide hari ini. Rencana sebulan.</h2><p>Susun rencana 7, 14, atau 30 hari dari produk dan topikmu.</p></div><span>Buat rencana →</span></a><div class="actions affiliate-shortcuts"><a class="button" href="#/threads-shopee">Shopee → Threads</a><a class="button" href="#/fb-shopee">Shopee → Facebook</a></div><div class="bottom-grid"><section><div class="section-title"><h2>Produkmu</h2><a href="#/produk">Lihat semua →</a></div>${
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
  if (!result && !Object.keys(draft).length && !params.has('f') && !p) {
    draft = safeState(state.scriptForm || {});
    result = state.scriptResult ? safeState(state.scriptResult) : null;
  }
  const initial = {
    format: params.get("f") || "tt_video",
    kind: kinds[0],
    duration: 30,
    tone: state.writingStyle?.tone || "Santai",
    cta: ctas[0],
    niche: state.writingStyle?.niche || niches[0],
    ...draft,
    ...(params.has("f") ? {format:params.get("f")} : {}),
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
    `<div class="editor-grid"><form id="script-form" class="panel"><div class="section-title"><h2>Brief konten</h2><a href="#/baca-link">Baca link produk →</a></div>${select(
      "Format",
      "format",
      formats.map((f) => [f[0], `${f[1]} · ${f[2]}`]),
      initial.format,
    )}${select("Jumlah slide", "slides", [5,7,10], Number(initial.slides || 7))}${select("Jumlah post utas", "posts", [4,6,8], Number(initial.posts || 6))}${select("Jenis konten", "kind", kinds, initial.kind)}${select("Ambil dari produk", "product", [["", "Tulis sendiri"], ...state.products.map((p) => [p.id, p.name])], "")}${field("Nama produk atau topik *", "topic", initial.topic, "text", true)}${area("Keunggulan atau poin utama", "points", initial.points, "Satu poin per baris. Gunakan klaim yang dapat kamu buktikan.")}<div class="field-pair">${field("Target penonton", "audience", initial.audience)}${field("Harga", "price", initial.price)}</div>${field("Masalah yang diselesaikan", "problem", initial.problem)}<div class="field-pair">${select("Niche", "niche", niches, initial.niche)}${select("Gaya bahasa", "tone", ["Santai", "Energik", "Lucu", "Menyentuh", "Profesional"], initial.tone)}</div><div class="field-pair">${select(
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
      result = applyWritingStyle(generate(draft, variant++),state.writingStyle,state.products.find(p=>p.id===draft.product)?.brand || p?.brand);
      state.scriptForm=safeState(draft);state.scriptResult=safeState(result);persist();
      showResult();
    } catch (e) {
      notify(e.message);
    }
  };
  form.onreset = () => {
    draft = {};
    result = null;
    delete state.scriptForm;delete state.scriptResult;persist();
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
  const counts = () => {
    const general = kinds.indexOf(form.elements.kind.value) >= 7;
    for (const name of ['product','price','problem']) form.elements[name].closest('label, .control-field').hidden = general;
    form.elements.duration.closest('label, .control-field').hidden = !/video|reels/.test(form.elements.format.value);

    form.elements.slides.closest('label, .control-field').hidden = !/carousel|album/.test(form.elements.format.value);
    form.elements.posts.closest('label, .control-field').hidden = form.elements.format.value !== 'th_utas';
  };
  const saveScriptForm=()=>{draft=Object.fromEntries(new FormData(form));state.scriptForm=safeState(draft);persist();};
  form.addEventListener('input',saveScriptForm);form.addEventListener('change',saveScriptForm);
  enhanceChips(form, ["format","tone","duration","slides","posts"]);
  form.elements.kind.onchange = counts;
  form.elements.format.onchange = counts; counts();
  showResult();
}
function showResult() {
  const out = $("#output");
  if (!result) {
    out.innerHTML = `<div class="result-empty"><span class="paper-mark" aria-hidden="true">≡</span><h2>Ruang untuk ceritamu</h2><p>Isi brief di samping.<br>Hook, naskah, dan caption akan tersusun di sini.</p><div class="steps"><span>Brief</span><span>→</span><span>Script</span><span>→</span><span>Siap diposting</span></div></div>`;
    return;
  }
  out.innerHTML = `<div class="result-head"><div><small>${esc(result.platform)} · ${result.source === "ai" ? "Gemini AI" : "Draf template"}</small><h2>${esc(result.title)}</h2></div><button id="shuffle">Acak lagi</button></div>${result.hooks?.length ? `<section class="result-section"><h3>Pilihan hook</h3>${result.hooks.map((h, i) => `<p class="hook">${esc(h)} <button data-hook="${i}">Salin hook</button></p>`).join("")}</section>` : ""}${result.sections.map((s, i) => `<section class="result-section"><h3>${esc(s.title)}</h3><button data-copy-section="${i}" type="button">Salin bagian</button>${s.visual ? `<small>Visual</small><p>${esc(s.visual)}</p><small>Voice-over</small>` : ""}<p class="preserve">${esc(s.text)}</p>${s.screen ? `<small>Teks layar</small><p>${esc(s.screen)}</p>` : ""}${s.sticker ? `<p class="sticker-note">Stiker ${esc(s.sticker.type)} · ${esc(s.sticker.text)}${s.sticker.options ? " · " + s.sticker.options.map(esc).join(" / ") : ""}</p>` : ""}${result.platform === "Threads" ? `<small>${s.text.length}/500 karakter</small>` : ""}</section>`).join("")}${result.caption ? `<section class="result-section"><h3>Caption</h3><p class="preserve">${esc(result.caption)}</p><small>${result.caption.length}/${result.limits?.characters || "—"} karakter · ${(result.caption.match(/#\w+/g) || []).length}/${result.limits?.hashtags || "—"} hashtag</small><button id="copy-caption">Salin caption</button></section>` : ""}${result.captionHooks?.length ? `<section class="result-section"><h3>Alternatif pembuka caption</h3>${result.captionHooks.map((h,i)=>`<p>${esc(h)} <button data-caption-hook="${i}">Salin</button></p>`).join("")}</section>` : ""}<section class="result-section"><h3>Sebelum posting</h3><ul>${result.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section><div class="actions result-actions"><button id="copy" class="primary">Salin semua</button><button id="save">Simpan ke galeri</button><button id="polish">Poles dengan AI</button><button id="tele">Teleprompter</button><button id="download">Unduh .txt</button></div>`;
  document.querySelectorAll('[data-caption-hook]').forEach(b=>b.onclick=()=>copyText(result.captionHooks[b.dataset.captionHook]));
  document.querySelectorAll('[data-hook]').forEach(b => b.onclick = () => copyText(result.hooks[b.dataset.hook]));
  document.querySelectorAll('[data-copy-section]').forEach(b => b.onclick = () => copyText(result.sections[Number(b.dataset.copySection)].text));
  $('#polish').onclick = async e => {
    const original = result;
    try {
      const response = await runAI(e.currentTarget, 'polish', {script: plainText(original), ...original.input});
      if (result !== original || !$('#output')) return;
      const polished = aiDraft(response.result, {...original, title: original.title + ' · Polesan AI'});
      state.gallery.unshift(polished); const saved = persist();
      const section = document.createElement('section'); section.className = 'result-section';
      section.innerHTML = `<h3>Polesan AI · ${saved ? 'tersimpan di galeri' : 'belum tersimpan, unduh cadangan'}</h3><p class="preserve"></p><button>Salin polesan</button>`;
      section.querySelector('p').textContent = response.result;
      section.querySelector('button').onclick = () => copyText(response.result);
      $('#output').append(section);
    } catch (error) { notify(error.message); }
  };
  $("#shuffle").onclick = () => {
    if (result.input && result.source !== "ai") {
      result = applyWritingStyle(generate(result.input, variant++),state.writingStyle,state.products.find(p=>p.id===result.input.product)?.brand);
      showResult();
    } else notify("Buat pilihan baru dari formulir affiliate.");
  };
  if ($("#copy-caption")) $("#copy-caption").onclick = () => copyText(result.caption);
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
  dialog.innerHTML = `<div class="tele-controls"><button id="tele-play">Mulai</button><label>Kecepatan<input id="speed" type="range" min="10" max="120" step="1" value="40"></label><label>Ukuran huruf<input id="tele-size" type="range" min="24" max="72" value="40"></label><button id="tele-mirror">Cermin</button><button id="tele-reset">Ulang</button><button id="tele-close">Tutup</button></div><div class="tele-body">${result.sections.map((s) => `<p>${esc(s.text)}</p>`).join("")}</div>`;
  document.body.append(dialog);
  dialog.showModal();
  let raf,
    running = false,
    last = 0;
  const body = dialog.querySelector(".tele-body");
  dialog.querySelector('#tele-size').oninput = e => body.style.fontSize = e.target.value + 'px';
  dialog.querySelector('#tele-mirror').onclick = e => {
    body.classList.toggle('mirrored');
    e.target.setAttribute('aria-pressed', body.classList.contains('mirrored'));
  };
  dialog.querySelector('#tele-reset').onclick = () => { body.scrollTop = 0; last = 0; };
  function frame(t) {
    if (!running) return;
    if (last)
      body.scrollTop +=
        ((t - last) / 1000) * Number(dialog.querySelector("#speed").value);
    if (body.scrollTop >= body.scrollHeight - body.clientHeight) {
      running = false; dialog.querySelector('#tele-play').textContent = 'Mulai'; return;
    }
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
  const keyboard = e => {
    if (['ArrowUp','ArrowDown'].includes(e.code) && e.target.tagName !== 'INPUT') { e.preventDefault(); const speed = dialog.querySelector('#speed'); speed.value = Math.max(10,Math.min(120,Number(speed.value)+(e.code === 'ArrowUp' ? 10 : -10))); speed.dispatchEvent(new Event('input')); }
    if (e.code === 'Space' && !['INPUT','BUTTON'].includes(e.target.tagName)) { e.preventDefault(); dialog.querySelector('#tele-play').click(); }
  };
  dialog.addEventListener('keydown', keyboard);
  for (const id of ['speed','tele-size']) {
    try { const saved = localStorage.getItem('arenka.tele.' + id); if (saved) dialog.querySelector('#' + id).value = saved; } catch {}
    dialog.querySelector('#' + id).addEventListener('input', e => { try { localStorage.setItem('arenka.tele.' + id, e.target.value); } catch {} });
  }
  body.style.fontSize = dialog.querySelector('#tele-size').value + 'px';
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
    )}${field("Tanggal mulai", "startDate", new Date().toISOString().slice(0,10), "date")}<fieldset><legend>Format yang dipakai</legend><div class="checks">${formats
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
    )}${select("Niche", "niche", niches, "Umum")}${area("Produk atau topik (opsional)", "topics", "", "Satu topik per baris.")}<button type="button" id="from-products">Isi dari produk</button><div class="actions"><button class="primary">Buat rencana →</button></div></form><section id="plan-output"></section></div>`;
  const planForm = $('#plan-form');
  const previous = state.planForm || {};
  for (const name of ['days','startDate','mix','niche','topics']) if (previous[name] !== undefined) planForm.elements[name].value = previous[name];
  if (Array.isArray(previous.selected)) planForm.querySelectorAll('[name="selected"]').forEach(c=>c.checked=previous.selected.includes(c.value));
  const saveForm = () => { const data=new FormData(planForm); state.planForm={...Object.fromEntries(data),selected:data.getAll('selected')}; persist(); };
  planForm.addEventListener('input',saveForm); planForm.addEventListener('change',saveForm);
  planForm.insertAdjacentHTML('beforeend','<button type="button" id="reset-plan">Reset rencana</button>');
  $('#reset-plan').onclick=()=>{ if(!confirm('Kosongkan topik dan hasil rencana?'))return; planForm.elements.topics.value=''; state.plan=[];saveForm();showPlan(); };
  $("#from-products").onclick = () => {
    $("#plan-form").elements.topics.value = state.products.slice(0,10)
      .map((p) => p.name)
      .join("\n");
    saveForm();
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
    ? `<div class="section-title"><h2>${state.plan.length} hari ide konten</h2><div class="actions"><button id="copy-plan">Salin rencana</button><button id="export-plan">Unduh CSV</button></div></div><div class="plan-list">${state.plan.map((p, i) => `<button class="plan-row" data-plan="${i}"><span class="day">Hari ${p.day}<small>${esc(p.date || "")}</small></span><div><strong>${esc(p.topic)}</strong><small>${esc(p.kind)} · ${esc(formats.find((f) => f[0] === p.format)?.[1])}</small><p>${esc(p.idea || "")}</p></div><span>Jadi script →</span></button>`).join("")}</div>`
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
  if ($("#copy-plan")) $("#copy-plan").onclick=()=>copyText(state.plan.map(p=>`${p.date || ""} · ${p.topic} · ${p.kind}\n${p.idea || ""}`).join("\n\n"));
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
        "Hari,Tanggal,Format,Jenis,Topik,Ide\n" +
          state.plan
            .map((p) => [p.day, p.date || "", p.format, p.kind, p.topic, p.idea || p.idea || `${p.kind}: ${p.topic}`].map(cell).join(","))
            .join("\n"),
        "text/csv",
      );
    };
}
function products(query = "") {
  $("#view").innerHTML =
    `<div class="toolbar"><input id="product-search" aria-label="Cari produk" placeholder="Cari produk…" value="${esc(query)}"><div class="actions"><a class="button" href="#/baca-link">Baca link produk</a><a class="button primary" href="#/produk/baru">+ Tambah produk</a></div></div><div id="product-list"></div>`;
  const list = () => {
    const q = $("#product-search").value.toLowerCase();
    const rows = state.products.filter((p) =>
      (p.name + " " + p.category).toLowerCase().includes(q),
    );
    $("#product-list").innerHTML = rows.length
      ? rows
          .map(
            (p) =>
              `<article class="product-row">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : '<div class="product-placeholder" aria-hidden="true">◇</div>'}<div><h2>${esc(p.name)}</h2><p>${esc(p.category || "Tanpa kategori")} · ${money(p.price)}</p><small>${esc(p.points?.split("\n")[0] || "Belum ada keunggulan")}</small></div><div class="actions"><a href="#/script?product=${p.id}">Tulis script</a><a href="#/produk/${esc(p.id)}">Detail</a><a href="#/produk/${esc(p.id)}/edit">Edit</a><button data-delete-product="${esc(p.id)}">Hapus</button></div></article>`,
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
  $('#product-list').onclick = e => {
    const b = e.target.closest('[data-delete-product]');
    if (!b || !confirm('Hapus produk ini?')) return;
    state.products = state.products.filter(p => p.id !== b.dataset.deleteProduct);
    persist(); list();
  };
  $("#product-search").oninput = list;
  list();
}
function productDetail() {
  const product=state.products.find(p=>p.id===route().split('/')[2]);
  if(!product){$('#view').innerHTML=empty('Produk tidak ditemukan','Buka daftar produk untuk melanjutkan.','<a href="#/produk">Daftar produk</a>');return;}
  const row=(label,value)=>`<dt>${esc(label)}</dt><dd>${esc(value || 'Belum diisi')}</dd>`;
  const related=state.gallery.filter(g=>g.input?.product===product.id || g.input?.topic===product.name);
  let url='';try{const parsed=new URL(product.url);if(parsed.protocol==='https:')url=parsed.href;}catch{}
  $('#view').innerHTML=`<article class="panel product-summary"><h2>${esc(product.name)}</h2><dl class="product-facts">${row('Merek',product.brand)}${row('Kategori',product.category)}${row('Harga',product.price ? money(product.price) : '')}${row('Komisi affiliate',product.commission)}${row('Fitur & keunggulan',product.points)}${row('Bahan / spesifikasi',product.specs)}${row('Target pembeli',product.audience)}${row('Deskripsi',product.description)}</dl>${url?`<p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Buka link produk ↗</a></p>`:''}<div class="actions"><a class="button primary" href="#/script?product=${esc(product.id)}">Tulis script</a><a class="button" href="#/produk/${esc(product.id)}/edit">Edit produk</a><button id="product-affiliate">Shopee → Threads</button><button id="product-facebook">Shopee → Facebook</button><button id="product-delete">Hapus produk</button><a href="#/produk">Kembali</a></div></article><section class="panel"><h2>Hasil terkait produk</h2>${related.length?related.map(g=>`<p><button data-related="${esc(g.id)}">${esc(g.title)}</button></p>`).join(''):'<p>Belum ada hasil tersimpan untuk produk ini.</p>'}</section>`;
  const affiliate=path=>{affiliatePrefill={productUrl:url,topic:product.name,points:product.description || product.points || '',price:String(product.price || '')};location.hash=path;};
  $('#product-affiliate').onclick=()=>affiliate('/threads-shopee');
  $('#product-facebook').onclick=()=>affiliate('/fb-shopee');
  $('#product-delete').onclick=()=>{if(!confirm('Hapus produk ini?'))return;state.products=state.products.filter(p=>p.id!==product.id);if(persist())location.hash='/produk';};
  document.querySelectorAll('[data-related]').forEach(b=>b.onclick=()=>{result=structuredClone(state.gallery.find(g=>g.id===b.dataset.related));draft=result.input || {};location.hash='/script';});
}
let affiliatePrefill = null;
async function resolveProduct(text, description = '') {
  if (!text.trim() && !description.trim()) throw Error('Tempel link atau deskripsi produk terlebih dahulu.');
  let data = readProductText(text,description);
  let note = '';
  if (data.url) {
    try {
      const response = await fetch('/api/product-link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});
      const remote = await response.json();
      if (!response.ok) throw Error(remote.error || 'Metadata tidak dapat dibaca.');
      data = {...data,...remote,description:[remote.description,description].filter(Boolean).join('\n')};
    } catch { note='Metadata halaman tidak tersedia. Hasil di bawah hanya dari link/teks yang kamu berikan; lengkapi detail secara manual.'; }
  }
  const summary=summarizeProduct(data);
  if(note)summary.notes.unshift(note);
  return summary;
}
function drawProductSummary(target, summary) {
  const row=(label,value)=>`<dt>${esc(label)}</dt><dd>${esc(value || 'Belum tersedia')}</dd>`;
  target.innerHTML=`<article class="panel product-summary"><small>${esc(summary.source)} · Pembacaan tanpa AI</small><h2>${esc(summary.title || 'Nama produk belum terbaca')}</h2><p class="preserve">${esc(summary.description)}</p><dl class="product-facts">${row('Merek',summary.brand)}${row('Harga',summary.price)}${row('Ukuran',summary.size)}${row('Legalitas yang disebut',summary.legal.join(', '))}${row('Cara pakai',summary.usage)}</dl>${summary.url ? `<a href="${esc(summary.url)}" target="_blank" rel="noopener noreferrer">Buka link produk ↗</a>` : ''}<h3>Klaim penjual · belum diverifikasi</h3>${summary.claims.length ? `<ul>${summary.claims.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>` : '<p>Belum ada klaim yang terbaca.</p>'}<h3>Poin untuk script</h3>${summary.points.length ? `<ul>${summary.points.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>` : '<p>Tambahkan deskripsi untuk mendapatkan poin.</p>'}${summary.notes.map(n=>`<p class="form-note" role="note">${esc(n)}</p>`).join('')}<div class="actions"><button type="button" data-summary="copy">Salin ringkasan</button><button type="button" data-summary="script" ${summary.title ? '' : 'disabled'}>Tulis script</button><button type="button" data-summary="save" ${summary.title ? '' : 'disabled'}>Simpan jadi produk</button>${summary.source === 'Shopee' ? '<button type="button" data-summary="affiliate">Post Threads affiliate</button>' : ''}${summary.description ? '<button type="button" data-summary="ai">Ringkas dengan AI</button>' : ''}</div><section class="summary-ai" aria-live="polite"></section></article>`;
  target.querySelector('[data-summary="copy"]').onclick=()=>copyText([summary.title,summary.description,...['brand','price','size','usage'].map(k=>`${k}: ${summary[k] || 'Belum tersedia'}`),...summary.legal,...summary.points,...summary.notes].join('\n'));
  target.querySelector('[data-summary="script"]').onclick=()=>{draft={topic:summary.title,points:summary.points.join('\n'),price:summary.price,kind:kinds[0]};result=null;location.hash='/script';};
  target.querySelector('[data-summary="save"]').onclick=e=>{
    const product={id:crypto.randomUUID(),name:summary.title,brand:summary.brand,price:parseProductPrice(summary.price),specs:summary.size,description:[summary.description,...summary.legal,summary.usage].filter(Boolean).join('\n'),points:summary.points.join('\n'),url:summary.url};
    state.products.unshift(product);
    if(persist()){e.currentTarget.disabled=true;notify('Produk disimpan.');location.hash='/produk/'+product.id;}
  };
  const affiliate=target.querySelector('[data-summary="affiliate"]');
  if(affiliate)affiliate.onclick=()=>{affiliatePrefill={productUrl:summary.url,topic:summary.title,points:summary.description};location.hash='/threads-shopee';};
  const ai=target.querySelector('[data-summary="ai"]');
  if(ai)ai.onclick=async e=>{try{const response=await runAI(e.currentTarget,'product',{name:summary.title,description:summary.description,url:summary.url});if(!target.isConnected)return;const section=target.querySelector('.summary-ai');section.innerHTML='<h3>Ringkasan AI</h3><p class="preserve"></p><button type="button">Salin ringkasan AI</button>';section.querySelector('p').textContent=response.data?.description || response.result;section.querySelector('button').onclick=()=>copyText(section.querySelector('p').textContent);}catch(error){notify(error.message);}};
}
function productReader() {
  $('#view').innerHTML=`<p class="reader-intro">Tempel link Shopee, Tokopedia, TikTok Shop atau teks Bagikan. Pembacaan link tidak membutuhkan API key.</p><div class="editor-grid"><form class="panel" id="reader-form">${area('Link atau teks Bagikan','text')}${area('Deskripsi produk (opsional)','description')}<div class="actions"><button class="primary">Baca & ringkas</button><button type="reset">Reset</button></div></form><section id="reader-output" aria-live="polite">${empty('Ringkasan muncul di sini','Nama, merek, klaim, harga, ukuran, legalitas, dan poin untuk script.')}</section></div>`;
  const form=$('#reader-form');
  for (const name of ['text','description']) form.elements[name].value = state.readerForm?.[name] || '';
  form.addEventListener('input',()=>{state.readerForm={text:form.elements.text.value,description:form.elements.description.value};persist();});
  form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true;try{const summary=await resolveProduct(form.elements.text.value,form.elements.description.value);if(form.isConnected)drawProductSummary($('#reader-output'),summary);}catch(error){notify(error.message);}finally{b.disabled=false;}};
  form.onreset=()=>{state.readerForm={};persist();$('#reader-output').innerHTML=empty('Ringkasan muncul di sini','Tempel link atau deskripsi produk.');};
}
function productForm() {
  const id = route().split("/")[2];
  const p = state.products.find((p) => p.id === id) || {};
  $("#view").innerHTML =
    `<form id="product-form" class="panel product-form"><h2>${p.id ? "Edit produk" : "Produk baru"}</h2><div class="import-product">${area("Link atau teks Bagikan produk", "importUrl")}${area("Deskripsi untuk pembacaan (opsional)", "importDescription")}<button type="button" id="import-product">Baca link / teks Bagikan</button><p class="form-note">Periksa detail hasil impor sebelum menyimpan.</p><div id="import-summary" aria-live="polite"></div></div><label>Foto produk<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG, atau WebP. Maksimal 500 KB.</small></label>${field("Nama produk *", "name", p.name, "text", true)}<div class="field-pair">${field("Merek", "brand", p.brand)}${field("Kategori", "category", p.category)}</div><div class="field-pair">${field("Harga jual (Rp)", "price", p.price, "number")}${field("Komisi affiliate", "commission", p.commission)}</div>${field("Link produk", "url", p.url, "url")}${area("Fitur & keunggulan", "points", p.points)}${field("Bahan / spesifikasi", "specs", p.specs)}${field("Target pembeli", "audience", p.audience)}${area("Deskripsi singkat", "description", p.description)}<div class="actions"><button class="primary">Simpan produk</button><a class="button" href="#/produk">Batal</a></div></form>`;
  $('#import-product').onclick = async e => {
    const form = $('#product-form');
    try {
      const data = await resolveProduct(form.elements.importUrl.value,form.elements.importDescription.value);
      if(!form.isConnected)return;
      if(data.title)form.elements.name.value=data.title;
      for(const name of ['brand','description'])form.elements[name].value=data[name] || '';
      form.elements.points.value=data.points.join('\n');
      form.elements.specs.value=data.size;
      form.elements.url.value=data.url;
      form.elements.price.value=parseProductPrice(data.price);
      drawProductSummary($('#import-summary'),data);
      notify('Hasil pembacaan link diisi. Periksa lalu simpan.');
    } catch (error) { notify(error.message); }
  };
  $("#product-form").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const file = data.photo;
    delete data.photo;
    delete data.importUrl;
    delete data.importDescription;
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
let galleryQuery = "", galleryPlatform = "Semua", galleryPage = 0;
function gallery() {
  const filtered = state.gallery.filter(g => (galleryFilter !== 'Favorit' || g.favorite) && (galleryPlatform === 'Semua' || g.platform === galleryPlatform) && plainText(g).toLowerCase().includes(galleryQuery.toLowerCase()));
  galleryPage = Math.min(galleryPage, Math.max(0, Math.ceil(filtered.length/40)-1));
  $("#view").innerHTML =
    `<div class="toolbar"><input id="gallery-search" aria-label="Cari galeri" placeholder="Cari draf" value="${esc(galleryQuery)}"><select id="gallery-platform" aria-label="Platform">${options(["Semua","TikTok","Instagram","Threads","Facebook"],galleryPlatform)}</select><button id="gallery-export">Ekspor galeri</button></div><div class="tabs">${["Semua", "Teks", "Favorit"].map((f) => `<button data-gallery="${f}" aria-pressed="${galleryFilter === f}">${f}</button>`).join("")}</div><div class="gallery-list">${
      filtered.slice(galleryPage * 40, (galleryPage + 1) * 40)
        .map(
          (g) =>
            `<article class="gallery-row"><div><small>${esc(g.platform)} · ${new Date(g.createdAt).toLocaleDateString("id-ID")}</small><h2>${esc(g.title)}</h2><p>${esc(g.sections[0]?.text?.slice(0, 150))}</p></div><div class="actions"><button data-fav="${g.id}" aria-label="${g.favorite ? "Hapus favorit" : "Jadikan favorit"}">${g.favorite ? "Favorit" : "Favoritkan"}</button><button data-preview="${esc(g.id)}">Lihat</button><button class="draft-open" data-id="${g.id}">Lanjutkan →</button><button data-gallery-copy="${esc(g.id)}">Salin</button><button data-gallery-delete="${esc(g.id)}">Hapus</button></div></article>`,
        )
        .join("") ||
      empty(
        "Tempat ide yang ingin kamu simpan",
        "Buat script lalu pilih Simpan ke galeri.",
        '<a href="#/script">Mulai menulis →</a>',
      )
    }</div>`;
  $('.gallery-list').insertAdjacentHTML('afterend', `<div class="actions"><button id="gallery-prev" ${galleryPage ? '' : 'disabled'}>Sebelumnya</button><span>Halaman ${galleryPage+1}</span><button id="gallery-next" ${filtered.length <= (galleryPage + 1) * 40 ? 'disabled' : ''}>Berikutnya</button></div>`);
  $('#gallery-prev').onclick = () => { galleryPage--; gallery(); };
  $('#gallery-next').onclick = () => { galleryPage++; gallery(); };
  $('#gallery-search').oninput = e => {
    galleryQuery = e.target.value; galleryPage = 0;
    const caret = e.target.selectionStart; gallery(); $('#gallery-search').focus(); $('#gallery-search').setSelectionRange(caret,caret);
  };
  $('#gallery-platform').onchange = e => { galleryPlatform = e.target.value; galleryPage = 0; gallery(); };
  $('#gallery-export').onclick = () => download('arenka-galeri.json', JSON.stringify(safeState(state.gallery),null,2), 'application/json');
  document.querySelectorAll('[data-gallery-copy]').forEach(b => b.onclick = () => copyText(plainText(state.gallery.find(g => g.id === b.dataset.galleryCopy))));
  document.querySelectorAll('[data-gallery-delete]').forEach(b => b.onclick = () => {
    if (!confirm('Hapus draf dari galeri?')) return;
    state.gallery = state.gallery.filter(g => g.id !== b.dataset.galleryDelete); persist(); gallery();
  });
  document.querySelectorAll('[data-preview]').forEach(b => b.onclick = () => {
    const g = state.gallery.find(g => g.id === b.dataset.preview);
    const dialog = document.createElement('dialog'); dialog.className = 'gallery-preview';
    dialog.innerHTML = `<div class="section-title"><h2></h2><button data-modal="close" aria-label="Tutup draf">Tutup</button></div><small>${esc(g.platform)} · ${esc(new Date(g.createdAt).toLocaleDateString('id-ID'))}</small><p class="preserve"></p><div class="actions"><button data-modal="copy">Salin</button><button data-modal="continue">Lanjutkan</button><button data-modal="favorite" aria-pressed="${!!g.favorite}">${g.favorite?'Favorit':'Favoritkan'}</button><button data-modal="delete">Hapus</button></div>`;
    dialog.querySelector('h2').textContent=g.title;
    dialog.querySelector('p').textContent=plainText(g);
    dialog.querySelector('[data-modal="close"]').onclick=()=>dialog.close();
    dialog.querySelector('[data-modal="copy"]').onclick=()=>copyText(plainText(g));
    dialog.querySelector('[data-modal="continue"]').onclick=()=>{result=structuredClone(g);draft=result.input || {};dialog.close();location.hash='/script';};
    dialog.querySelector('[data-modal="favorite"]').onclick=e=>{g.favorite=!g.favorite;persist();e.currentTarget.textContent=g.favorite?'Favorit':'Favoritkan';e.currentTarget.setAttribute('aria-pressed',g.favorite);gallery();};
    dialog.querySelector('[data-modal="delete"]').onclick=()=>{if(!confirm('Hapus draf ini?'))return;state.gallery=state.gallery.filter(item=>item.id!==g.id);persist();dialog.close();gallery();};
    dialog.onclose = () => dialog.remove(); document.body.append(dialog); dialog.showModal();
  });
  document.querySelectorAll("[data-gallery]").forEach(
    (b) =>
      (b.onclick = () => {
        galleryFilter = b.dataset.gallery; galleryPage = 0;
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
  const pf = route() === '/fb-shopee' ? 'Facebook' : 'Threads';
  $('#view').innerHTML = `<div class="editor-grid"><form class="panel" id="affiliate-form"><h2>Shopee → ${pf}</h2>${select('Mode', 'mode', [['auto','Otomatis (Gemini)'],['manual','Manual (template)']], 'auto')}${field('Link produk Shopee', 'productUrl', '', 'url')}${field('Link affiliate *', 'link', '', 'url', true)}<label class="remember-key"><input type="checkbox" name="useAI" checked>Pakai AI Gemini</label>${field('Nama produk', 'topic')}${area('Deskripsi produk', 'points')}<div id="manual-fields">${select('Angle post', 'angle', ['Semua formula','3 alasan','Kesalahan waktu beli','Ekspektasi vs realita','Cocok buat siapa','Hal kecil yang ngaruh','Ide kado','Tips pakai','Opini','Yang sering ditanya','Rutinitas harian','Obrolan sama teman','Kata pembeli','Dulu vs sekarang','Hemat','Nyesel baru tau','Spill barang','Pertanyaan obrolan','Review jujur','Cerita mini','Hitung harga','Jawaban pencarian','Utas 4 post'])}${field('Masalah yang diselesaikan','problem')}${area('Pengalamanmu','experience')}${field('Harga','price')}${field('Kekurangan','minus')}${select('Niche','niche',niches)}${select('Gaya bahasa','tone',['Santai','Energik','Lucu','Menyentuh','Profesional'])}${select('Taruh link di','place',[['reply','Balasan / komentar pertama'],['post','Post utama']])}</div><button class="primary">Buat post</button><p class="form-note" id="affiliate-note"></p></form><section id="affiliate-output" aria-live="polite"></section></div>`;
  const form = $('#affiliate-form');
  $('#manual-fields').insertAdjacentHTML('afterbegin','<div class="actions"><button type="button" id="affiliate-fill-ai">Isi detail produk dengan AI</button></div><p id="affiliate-facts" class="form-note" aria-live="polite"></p><label class="remember-key"><input type="checkbox" name="useManualAI">Buat tiga versi dengan Gemini</label>');
  $('#affiliate-fill-ai').onclick=async e=>{
    try{
      const data=Object.fromEntries(new FormData(form));
      const response=await runAI(e.currentTarget,'product',{url:data.productUrl || data.link,description:data.points,name:data.topic});
      if(!form.isConnected)return;
      const product=response.data;
      if(!product)throw Error('Metadata AI tidak lengkap.');
      if(product.name)form.elements.topic.value=product.name;
      if(product.points?.length)form.elements.points.value=product.points.join('\n');
      else if(product.description)form.elements.points.value=product.description;
      if(product.price)form.elements.price.value=product.price;
      $('#affiliate-facts').textContent=`Ringkasan AI · ${[product.brand,product.category,product.specs,product.audience].filter(Boolean).join(' · ')}. Berdasarkan deskripsi atau metadata penjual; periksa sebelum dipakai.`;
      form.dispatchEvent(new Event('input',{bubbles:true}));
    }catch(error){notify(error.message);}
  };
  const mode = () => {
    form.elements.useAI.closest('label').hidden = form.elements.mode.value === 'manual';
    $('#manual-fields').hidden = form.elements.mode.value !== 'manual';
    form.elements.topic.required = form.elements.mode.value === 'manual';
    $('#affiliate-note').textContent = form.elements.mode.value === 'manual' ? 'Template lokal, bukan AI atau prediksi viral.' : 'Gemini memerlukan API key dan login. Jika AI gagal, template lokal dipakai dengan pemberitahuan; nama produk wajib tersedia.';
  };
  const savedAffiliate=state.affiliateForms?.[pf] || {};
  for(const [k,v] of Object.entries(savedAffiliate)){const control=form.elements[k];if(!control)continue;if(control.type==='checkbox')control.checked=!!v;else control.value=v;}
  const saveAffiliate=()=>{state.affiliateForms ||= {};state.affiliateForms[pf]={...Object.fromEntries(new FormData(form)),useAI:form.elements.useAI.checked};persist();};
  form.addEventListener('input',saveAffiliate);form.addEventListener('change',saveAffiliate);
  if(affiliatePrefill){for(const [k,v] of Object.entries(affiliatePrefill))if(form.elements[k])form.elements[k].value=v;affiliatePrefill=null;}
  enhanceChips(form,['mode','angle','tone','place']);
  form.elements.mode.onchange = mode; mode();
  form.onsubmit = async e => {
    e.preventDefault();
    const input = {...Object.fromEntries(new FormData(form)), platform: pf};
    input.description = input.points; input.linkPlacement = input.place;
    if (input.mode === 'auto') input.angle = 'auto';
    try {
      if (new URL(input.link).protocol !== 'https:') throw Error('Link affiliate harus HTTPS.');
      let results;
      const localDrafts = async () => {
        if (!input.topic?.trim()) {
          let product = readProductText(input.productUrl || input.link, input.points);
          try {
            const response = await fetch('/api/product-link', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({text: input.productUrl || input.link})});
            const data = await response.json();
            if (response.ok) product = {...product, ...data};
          } catch { /* Teks lokal tetap dapat dipakai. */ }
          input.topic = product.title;
          input.points ||= product.description;
        }
        return affiliateDrafts({...input, angle: input.angle === 'auto' ? 'Semua formula' : input.angle}).map(item=>applyWritingStyle(item,state.writingStyle));
      };
      if (input.mode === 'auto' && input.useAI || input.mode === 'manual' && input.useManualAI) {
        try {
        const response = await runAI(form.querySelector('button.primary'), 'affiliate', input);
        results = response.data?.posts?.map((post, i) => ({...aiDraft(post.post, {platform: pf}), title: `${pf} · Pilihan ${i+1}`, sections: [{title: "Post utama", text: post.post}, {title: "Balasan affiliate", text: post.reply}, {title: "Tag topik", text: post.topicTag}]})) || [aiDraft(response.result, {title: `${pf} · Affiliate AI`, platform: pf, format: pf === 'Threads' ? 'th_post' : 'fb_post'})];
        } catch (error) {
          notify(error.message + ' Memakai template lokal bila nama tersedia.');
          results = await localDrafts();
        }
      } else results = await localDrafts();
      if (!form.isConnected) return;
      const quality=results.map(evaluateAffiliate);
      const highest=quality.reduce((best,item,i)=>item.score>quality[best].score?i:best,0);
      $('#affiliate-output').innerHTML = results.map((r,i) => `<article class="panel affiliate-result"><small>${r.source==='ai'?'Gemini AI':'Template lokal · tanpa prediksi'}</small><h2>${esc(r.title)}</h2>${r.sections.map((section,j)=>`<section class="affiliate-section"><h3>${esc(section.title)}</h3><p class="preserve">${esc(section.text)}</p><small>${section.text.length}/${pf==='Threads'?500:1500} karakter</small><button data-aff-part="${i}:${j}">Salin ${j===0?'post': /balasan|komentar/i.test(section.title) ? (pf==='Facebook'?'komentar':'balasan'):'bagian'}</button></section>`).join('')}<section class="affiliate-quality"><h3>${esc(quality[i].label)} · ${quality[i].score}/100</h3>${i===highest?'<span class="quality-badge">Struktur terlengkap</span>':''}<ul>${quality[i].checks.map(check=>`<li><span aria-hidden="true">${check.pass?'✓':'○'}</span> ${esc(check.label)} · ${check.pass?'terpenuhi':'perlu ditinjau'}</li>`).join('')}</ul>${quality[i].reasons.length?`<p>Perlu ditinjau: ${quality[i].reasons.map(esc).join('; ')}.</p>`:'<p>Semua pemeriksaan struktur terpenuhi.</p>'}<p class="form-note">${esc(quality[i].note)}</p></section><p class="form-note">Penempatan link: ${input.place==='post'?'post utama':pf==='Facebook'?'komentar pertama':'balasan pertama'}</p><a href="${esc(input.link)}" target="_blank" rel="noopener noreferrer">Buka link affiliate ↗</a><div class="actions"><button data-choice="${i}">Buka draf</button><button data-copy-choice="${i}">Salin semua</button><button data-aff-save="${i}">Simpan ke galeri</button><button data-aff-fav="${i}" aria-pressed="false">Favoritkan</button></div></article>`).join('');
      document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{result=results[b.dataset.choice];location.hash='/script';});
      document.querySelectorAll('[data-copy-choice]').forEach(b=>b.onclick=()=>copyText(plainText(results[b.dataset.copyChoice])));
      document.querySelectorAll('[data-aff-part]').forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.affPart.split(':');copyText(results[i].sections[j].text);});
      const save=r=>{const existing=state.gallery.findIndex(g=>g.id===r.id);if(existing<0)state.gallery.unshift(structuredClone(r));else state.gallery[existing]=structuredClone(r);return persist();};
      document.querySelectorAll('[data-aff-save]').forEach(b=>b.onclick=()=>{if(save(results[b.dataset.affSave])){b.textContent='Tersimpan';b.disabled=true;notify('Draf tersimpan di galeri.');}});
      document.querySelectorAll('[data-aff-fav]').forEach(b=>b.onclick=()=>{const r=results[b.dataset.affFav];r.favorite=!r.favorite;if(save(r)){b.textContent=r.favorite?'Favorit':'Favoritkan';b.setAttribute('aria-pressed',r.favorite);}});
    } catch (error) { notify(error.message); }
  };
}
function settings() {
  $("#view").innerHTML =
    `<div class="settings-grid"><section><h2>Workspace pribadi</h2><p>Personalisasi ruang kerjamu.</p></section><form id="settings-form" class="panel">${field("Nama panggilan", "name", state.name, "text", true)}<button class="primary">Simpan pengaturan</button></form><section><h2>Cadangan data</h2><p>Produk, draf, dan rencana disimpan di browser ini. Ekspor sebelum berpindah perangkat.</p></section><div class="panel"><button id="backup">Ekspor JSON</button><label class="import-label">Pulihkan cadangan JSON<input id="restore" type="file" accept="application/json"></label></div><section><h2>Penyimpanan akun</h2><p>Masuk ke akun, lalu muat data untuk menghubungkan penyimpanan. Data setiap pengguna disimpan terpisah.</p></section><div class="panel"><p id="cloud-status">Belum terhubung ke cloud.</p><div class="actions"><button id="cloud-load">Muat dari cloud</button><a class="button" href="/cms/" target="_blank" rel="noopener">Masuk akun</a><button id="cloud-save" ${cloudReady ? "" : "disabled"}>Simpan ke cloud</button></div><p class="form-note">Muat cloud akan mengganti data lokal. Ekspor cadangan terlebih dahulu.</p></div><section><h2>CMS EmDash</h2><p>Panduan editorial dan template yang diterbitkan pengelola.</p></section><div class="panel"><a href="/cms/" target="_blank" rel="noopener">Buka CMS EmDash ↗</a><p class="form-note">Kelola panduan dan template melalui ruang pengelola.</p></div>`;
  $('#view .settings-grid').insertAdjacentHTML('afterbegin', `<section><h2>Gemini API key</h2><p>Kunci disimpan di sesi browser. Ingat di perangkat hanya jika dipilih. Tidak masuk cadangan atau cloud.</p></section><form id="ai-settings" class="panel"><label>API key<input id="gemini-key" type="password" autocomplete="off" spellcheck="false" maxlength="300"></label><button type="button" id="key-show" aria-pressed="false">Tampilkan kunci</button><label class="remember-key"><input id="remember-key" type="checkbox">Ingat di perangkat ini</label>${select('Model teks', 'model', ['gemini-2.5-flash'], aiModel)}<div class="actions"><button class="primary">Simpan kunci</button><button type="button" id="key-copy">Salin kunci</button><button type="button" id="key-test">Tes kunci tersimpan</button><button type="button" id="key-delete">Hapus kunci</button></div><p id="ai-status" class="form-note" role="status"></p></form>`);
  $('#gemini-key').value = geminiKey;
  try { $('#remember-key').checked = !!localStorage.getItem(rememberedKey); } catch { /* opsional */ }
  $('#key-show').onclick = e => {
    const show = $('#gemini-key').type === 'password';
    $('#gemini-key').type = show ? 'text' : 'password';
    e.target.textContent = show ? 'Sembunyikan kunci' : 'Tampilkan kunci';
    e.target.setAttribute('aria-pressed', show);
  };
  $('#ai-settings').onsubmit = e => {
    e.preventDefault();
    try {
      const value = $('#gemini-key').value.trim();
      if (!value) throw Error('Isi API key terlebih dahulu.');
      localStorage.removeItem(rememberedKey);
      sessionStorage.setItem(credentialKey, value);
      if ($('#remember-key').checked) localStorage.setItem(rememberedKey, value);
      aiModel = e.target.elements.model.value.trim();
      sessionStorage.setItem(modelKey, aiModel);
      geminiKey = value;
      $('#gemini-key').type = 'password';
      $('#key-show').textContent = 'Tampilkan kunci';
      $('#key-show').setAttribute('aria-pressed', 'false');
      $('#ai-status').textContent = 'Kunci disimpan. Belum diuji.';
    } catch { notify('Kunci belum tersimpan. Periksa isian dan izin penyimpanan browser.'); }
  };
  $('#key-copy').onclick = () => copyText(geminiKey);
  $('#ai-status').textContent = geminiKey ? 'Terpasang · tersamarkan' : 'Belum ada kunci';
  $('#key-delete').onclick = () => {
    geminiKey = ''; $('#gemini-key').value = '';
    try { sessionStorage.removeItem(credentialKey); localStorage.removeItem(rememberedKey); $('#remember-key').checked = false; $('#ai-status').textContent = 'Kunci dihapus.'; }
    catch { notify('Penyimpanan browser tidak dapat dibersihkan. Hapus data situs melalui browser.'); }
  };
  $('#key-test').onclick = async e => {
    try { await runAI(e.currentTarget, 'test', {}); if ($('#ai-status')) $('#ai-status').textContent = 'Tes Gemini berhasil.'; }
    catch (error) { notify(error.message); }
  };
  $('#view .settings-grid').insertAdjacentHTML('beforeend','<section><h2>Sesi akun</h2><p>Keluar dari akun pada browser ini. Produk, draf, dan rencana lokal tetap tersedia.</p></section><div class="panel"><button id="logout-account">Keluar akun</button><p id="logout-status" class="form-note" role="status"></p></div>');
  $('#logout-account').onclick=async e=>{
    const button=e.currentTarget;button.disabled=true;
    try {
      const response=await fetch('/_emdash/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{Accept:'application/json'}});
      const data=await response.json();
      if(!response.ok || !(data.success === true || data.data?.success === true))throw Error('Keluar akun belum berhasil. Coba lagi.');
      geminiKey='';
      let cleaned=true;
      try{sessionStorage.removeItem(credentialKey);localStorage.removeItem(rememberedKey);}catch{cleaned=false;}
      cloudReady=false;cloudRevision=null;
      $('#gemini-key').value='';$('#remember-key').checked=false;$('#cloud-save').disabled=true;
      $('#cloud-status').textContent='Belum terhubung ke akun.';
      $('#ai-status').textContent='Kunci dihapus dari sesi ini.';
      $('#logout-status').textContent=cleaned?'Berhasil keluar akun. Data lokal tetap tersedia.':'Berhasil keluar akun. Bersihkan kunci tersimpan melalui pengaturan data situs browser.';
    }catch(error){notify(error.message);}finally{button.disabled=false;}
  };
  const style = state.writingStyle || {};
  $('#settings-form').insertAdjacentHTML('beforeend', `<h2>Gaya tulisanku</h2>${field('Sapaan penonton','greeting',style.greeting)}${select('Emoji','emoji',['Terserah','Tanpa','Sedikit','Sedang','Banyak'],style.emoji)}${select('Nada default','tone',['Santai','Energik','Lucu','Menyentuh','Profesional'],style.tone)}${field('Nama / karakter akun','character',style.character)}${select('Niche','niche',niches,style.niche)}${area('Kata dilarang','banned',style.banned)}${area('Contoh tulisan','example',style.example)}${select('Tema','theme',[['light','Terang'],['dark','Gelap'],['system','Ikuti HP']],state.theme)}<button class="primary">Simpan gaya</button>`);
  $("#settings-form").onsubmit = (e) => {
    e.preventDefault();
    state.name = e.target.elements.name.value.trim();
    state.writingStyle = Object.fromEntries(['greeting','emoji','tone','character','niche','banned','example'].map(k => [k, e.target.elements[k].value]));
    state.writingStyle.nickname = state.name;
    state.theme = e.target.elements.theme.value;
    persist();
    notify("Pengaturan disimpan.");
    render();
  };
  $("#backup").onclick = () =>
    download(
      "arenka-backup.json",
      JSON.stringify(safeState(state), null, 2),
      "application/json",
    );
  $("#restore").onchange = async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 5e6) throw Error("Cadangan melebihi 5 MB.");
      const data = JSON.parse(await file.text());
      validateState(data);
      state = { ...state, products: data.products, gallery: data.gallery, plan: data.plan, name: typeof data.writingStyle?.nickname === "string" ? data.writingStyle.nickname : typeof data.name === "string" ? data.name : state.name, writingStyle: safeState(data.writingStyle || {}), theme: ["dark","system"].includes(data.theme) ? data.theme : "light" };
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
        JSON.stringify(safeState(state), null, 2),
        "application/json",
      );
      if (data.revision !== null) state = { ...state, ...safeState(data.state) };
      if (state.writingStyle?.nickname) state.name = state.writingStyle.nickname;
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
          state: safeState({
            products: state.products,
            gallery: state.gallery,
            plan: state.plan,
            writingStyle: state.writingStyle || {},
          }),
          revision: cloudRevision,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Sinkronisasi gagal.");
      cloudRevision = data.revision;
      $("#cloud-status").textContent = "Perubahan tersimpan di akun.";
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
