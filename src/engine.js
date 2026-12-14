export const formats = [
  ["tt_video", "TikTok", "Script video", "Hook, adegan, voice-over, dan CTA"],
  ["tt_caption", "TikTok", "Caption", "Caption singkat dan hashtag"],
  ["ig_reels", "Instagram", "Script Reels", "Cerita dalam video pendek"],
  ["ig_carousel", "Instagram", "Carousel", "Rangkaian slide dan caption"],
  ["ig_caption", "Instagram", "Caption", "Cerita di balik unggahan"],
  ["ig_story", "Instagram", "Story", "Frame dan interaksi penonton"],
  ["th_utas", "Threads", "Utas", "Post bersambung, maks. 500 karakter"],
  ["th_post", "Threads", "Post", "Satu gagasan yang mengundang diskusi"],
  ["th_carousel", "Threads", "Carousel", "Cerita lewat rangkaian foto"],
  ["fb_reels", "Facebook", "Script Reels", "Video singkat untuk komunitasmu"],
  ["fb_post", "Facebook", "Post", "Cerita dan ajakan berdiskusi"],
  ["fb_album", "Facebook", "Album foto", "Rangkaian foto dan narasi"],
];
export const kinds = [
  "Review jujur",
  "Masalah → solusi",
  "Unboxing",
  "Before–after",
  "Perbandingan",
  "Soft selling",
  "POV",
  "Tips / list",
  "Edukasi",
  "Mitos vs fakta",
  "Storytelling",
  "Behind the scenes",
];
export const niches = [
  "Umum",
  "Fashion",
  "Kecantikan & skincare",
  "Rumah tangga",
  "Dapur & makanan",
  "Gadget & elektronik",
  "Ibu & anak",
  "Kesehatan & olahraga",
  "Hobi & lifestyle",
  "Bisnis & keuangan",
  "Edukasi & karier",
];
export const ctas = [
  "Arahkan beli",
  "Ajak komen",
  "Simpan & bagikan",
  "Ajak follow",
  "Ajak DM",
];
const choose = (items, variant = 0) => items[Math.abs(variant) % items.length];
export function generate(input, variant = 0) {
  const topic = String(input.topic || "").trim();
  if (!topic) throw Error("Isi nama produk atau topik terlebih dahulu.");
  const format = formats.find((f) => f[0] === input.format) || formats[0];
  const points = String(input.points || "")
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);
  const audience = input.audience || "kamu yang membutuhkan";
  const angle = input.kind || kinds[0];
  const openings = {
    "Review jujur": [
      `Apa yang perlu kamu tahu tentang ${topic}?`,
      `Sebelum memilih ${topic}, cek ini dulu.`,
      `Mari lihat ${topic} dari dekat.`,
    ],
    "Masalah → solusi": [
      `Masih mengalami ${input.problem || "masalah yang sama"}?`,
      `Bagaimana kalau ${input.problem || "rutinitas yang repot"} bisa lebih sederhana?`,
      `Satu cara untuk menghadapi ${input.problem || "kendala sehari-hari"}.`,
    ],
    Unboxing: [
      `Ada apa di dalam paket ${topic}?`,
      `Kita buka ${topic} bersama.`,
      `Cek detail ${topic} sebelum digunakan.`,
    ],
    "Before–after": [
      `Apa yang berubah setelah mencoba ${topic}?`,
      `Catat kondisi awal sebelum memakai ${topic}.`,
      `Bandingkan prosesnya, bukan hanya hasilnya.`,
    ],
    Perbandingan: [
      `Bagaimana memilih ${topic} yang sesuai?`,
      `Dua hal yang perlu dibandingkan sebelum memilih ${topic}.`,
      `Jangan hanya lihat harga ${topic}.`,
    ],
    "Soft selling": [
      `Hal kecil tentang ${topic} dalam rutinitas sehari-hari.`,
      `Saat ${topic} mulai terasa relevan.`,
      `Rutinitas sederhana bersama ${topic}.`,
    ],
    POV: [
      `POV: kamu sedang mencari ${topic}.`,
      `Ketika kamu butuh ${topic}, apa yang kamu cek?`,
      `Situasi yang relate untuk ${audience}.`,
    ],
    "Tips / list": [
      `Tiga hal tentang ${topic} yang bisa kamu coba.`,
      `Simpan daftar sederhana tentang ${topic} ini.`,
      `Mulai ${topic} dari langkah kecil berikut.`,
    ],
    Edukasi: [
      `Kenali dasar ${topic} dengan sederhana.`,
      `Kenapa ${topic} perlu dipahami?`,
      `Satu menit untuk mengenal ${topic}.`,
    ],
    "Mitos vs fakta": [
      `Mari periksa anggapan tentang ${topic}.`,
      `Apa bukti di balik klaim ${topic}?`,
      `Jangan buru-buru percaya soal ${topic}.`,
    ],
    Storytelling: [
      `Ada cerita di balik ${topic}.`,
      `Perjalanan memahami ${topic} dimulai dari sini.`,
      `Pelajaran kecil dari ${topic}.`,
    ],
    "Behind the scenes": [
      `Intip proses di balik ${topic}.`,
      `Yang biasanya tidak terlihat dari ${topic}.`,
      `Dari persiapan sampai ${topic} siap.`,
    ],
  };
  const hooks = openings[angle] || openings["Review jujur"];
  const hook = choose(hooks, variant);
  let ending = choose(
    [
      "Lihat detail produk lewat tautan yang tersedia.",
      "Menurutmu bagaimana? Tulis di komentar.",
      "Simpan dan bagikan kalau bermanfaat.",
      "Ikuti untuk pembahasan berikutnya.",
      "Kirim DM untuk berdiskusi.",
    ],
    Math.max(0, ctas.indexOf(input.cta)),
  );
  if (input.cta === ctas[0]) ending = format[1] === 'Instagram' ? 'Lihat detail produk melalui tautan di bio.' : format[1] === 'TikTok' ? 'Lihat detail produk di tautan profil.' : 'Lihat tautan produk di balasan / komentar pertama.';
  const tone =
    {
      Santai: "Yuk, kita bahas.",
      Energik: "Ayo mulai!",
      Lucu: "Biar nggak cuma jadi wacana.",
      Menyentuh: "Mulai dari hal yang berarti untukmu.",
      Profesional: "Berikut hal yang perlu diperhatikan.",
    }[input.tone] || "Yuk, kita bahas.";
  const body = [
    `${tone} ${topic} bisa menjadi topik menarik untuk ${audience}.`,
    ...points.map((p) => `• ${p}`),
    input.price ? `Harga yang kamu cantumkan: ${input.price}.` : "",
    input.problem ? `Fokus pembahasan: ${input.problem}.` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const tags = [
    "#" +
      (topic
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 32) || "konten"),
    "#" + format[1].toLowerCase(),
    "#inspirasikonten",
  ];
  const caption = `${hook}\n\n${body}\n\n${ending}\n\n${tags.join(" ")}`;
  let sections = [];
  const duration = [15, 30, 60].includes(Number(input.duration))
    ? Number(input.duration)
    : 30;
  if (/video|reels/.test(format[0])) {
    const count = {15:2,30:4,60:6}[duration];
    const beats = [`${tone} Kenali ${topic}.`, ...points, input.problem && `Fokus: ${input.problem}.`, `Perlihatkan pemakaian untuk ${audience}.`, 'Tunjukkan detail dan kondisi pemakaian.', 'Periksa kecocokan sebelum membeli.'].filter(Boolean);
    const actualBeats = beats.slice(0,count);
    const lines = [hook, ...actualBeats, ending];
    const ctaStart = duration - (duration === 15 ? 3 : 4);
    sections = lines.map((text,i) => {
      const start = i === 0 ? 0 : i === lines.length-1 ? ctaStart : 3+(i-1)*(ctaStart-3)/actualBeats.length;
      const end = i === 0 ? 3 : i === lines.length-1 ? duration : 3+i*(ctaStart-3)/actualBeats.length;
      return {title: `${Math.round(start)}–${Math.round(end)} dtk · ${i === 0 ? 'Hook' : i === lines.length-1 ? 'CTA' : 'Adegan '+i}`, text,
        visual: i === 0 ? 'Bicara ke kamera' : i === lines.length-1 ? 'Tutup dengan ajakan' : 'Perlihatkan detail dan pemakaian', screen: text.slice(0,65)};
    });
  } else if (format[0] === 'ig_story') {
    const beats = [hook, points[0] || `Apa yang ingin kamu ketahui tentang ${topic}?`, points[1] || `Periksa detail ${topic} sebelum memilih.`, ending];
    const stickers = [{type:'poll',text:'Apa yang paling kamu butuhkan?',options:['Detail produk','Cara pakai']},{type:'slider',text:'Seberapa relevan untukmu?'},{type:'question',text:'Ada pertanyaan?'},{type:'link',text:'Lihat detail',url:input.url || ''}];
    sections = beats.map((text,i) => ({title:`Frame ${i+1}`,text,visual:['Bicara ke kamera','Sorot detail produk','Perlihatkan pemakaian','Penutup dengan ajakan'][i],screen:text.slice(0,65),sticker:stickers[i]}));
  } else if (/carousel|album/.test(format[0])) {
    const count = [5,7,10].includes(Number(input.slides)) ? Number(input.slides) : 7;
    sections = [hook, ...points.slice(0,count-2), ending].map((text,i) => ({title:`Slide ${i+1}`,text}));
  } else if (format[0] === 'th_utas') {
    const count = [4,6,8].includes(Number(input.posts)) ? Number(input.posts) : 6;
    const beats = points.length ? points : [body];
    sections = [hook, ...beats.flatMap(splitPosts).slice(0,count-2), ending].map((text,i) => ({title:`Post ${i+1}`,text:text.slice(0,500)}));
  }
  else
    sections = [
      {
        title: "Post",
        text: format[0] === "th_post" ? caption.slice(0, 500) : caption,
      },
    ];
  return {
    id: crypto.randomUUID(),
    title: `${format[2]} · ${topic}`,
    format: format[0],
    platform: format[1],
    kind: angle,
    hooks,
    sections,
    caption,
    captionHooks: hooks,
    limits: {characters: {TikTok:4000,Instagram:2200,Threads:500,Facebook:5000}[format[1]], hashtags: format[1] === "Threads" ? 1 : format[1] === "Facebook" ? 3 : 30},
    createdAt: new Date().toISOString(),
    favorite: false,
    input: { ...input },
    tips: [
      "Periksa klaim sebelum dipublikasikan.",
      "Gunakan teks layar yang terbaca.",
      "Sesuaikan CTA dengan tujuan konten.",
    ],
  };
}
export function splitPosts(text) {
  const result = [];
  for (let s = String(text); s.length;) {
    let n = s.length <= 500 ? s.length : s.lastIndexOf(" ", 500);
    if (n < 1) n = 500;
    result.push(s.slice(0, n));
    s = s.slice(n).trimStart();
  }
  return result;
}
export function planContent({
  days = 7,
  topics = "",
  selected = ["tt_video", "ig_reels", "ig_carousel"],
  mix = "mixed",
  niche = "Umum",
  startDate = new Date().toISOString().slice(0,10),
}) {
  if (![7, 14, 30].includes(Number(days)))
    throw Error("Jumlah hari tidak valid.");
  if (!selected.length) throw Error("Pilih minimal satu format.");
  const list = topics
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  if (!list.length) list.push(`Tips ${niche}`, `Pengalaman seputar ${niche}`, `Pertanyaan tentang ${niche}`);
  return Array.from({ length: Number(days) }, (_, i) => ({
    day: i + 1,
    date: new Date(new Date(startDate + "T12:00:00Z").getTime() + i*86400000).toISOString().slice(0,10),
    topic: list[i % Math.min(list.length,10)],
    idea: `Bagikan ${list[i % Math.min(list.length,10)]} dengan contoh yang bisa diperiksa.`,
    format: selected[i % selected.length],
    kind:
      mix === "general"
        ? kinds[7 + (i % 5)]
        : mix === "selling"
          ? kinds[i % 7]
          : [1,3].includes(i % 5)
            ? kinds[7 + (i % 5)]
            : kinds[i % 7],
    niche,
  }));
}
export function affiliateDrafts({
  topic,
  points = "",
  link,
  platform = "Threads",
  mode = "auto", tone = "Santai", angle = "Semua formula", problem = "", experience = "", price = "", minus = "", place = "reply", seed = Math.floor(Math.random()*4294967296),
}) {
  let parsed;
  try {
    parsed = new URL(link);
  } catch {
    throw Error("Masukkan URL affiliate yang valid.");
  }
  if (parsed.protocol !== "https:")
    throw Error("Link affiliate harus menggunakan HTTPS.");
  if (!String(topic || "").trim()) throw Error("Isi nama produk.");
  const limit = platform === "Facebook" ? 1500 : 500;
  const drafts = Array.from({ length: angle !== "Semua formula" ? 3 : 5 }, (_, i) => ({
    id: crypto.randomUUID(),
    title: `${platform} · ${topic} · ${angle === "Semua formula" ? "Pilihan" : angle} ${i + 1}`,
    platform,
    format: platform === "Threads" ? "th_post" : "fb_post",
    favorite: false,
    createdAt: new Date().toISOString(),
    hooks: [],
    sections: [
      {
        title: "Post utama",
        text: `${["Lagi mencari", "Ada yang sedang mempertimbangkan", "Catatan singkat tentang", "Pilihan untuk kamu yang mencari", "Sebelum memilih"][i]} ${topic}?\n${[angle !== "Semua formula" ? angle : "", points, problem, experience, price, minus && "Kekurangan: " + minus].filter(Boolean).join("\n") || "Periksa deskripsi dan kebutuhanmu sebelum membeli."}\nApa yang paling kamu pertimbangkan?`.slice(
          0,
          limit,
        ),
      },
      {
        title: "Balasan pertama · Affiliate",
        text: `Tautan affiliate: ${parsed.href}\nSaya dapat menerima komisi dari pembelian melalui tautan ini.`,
      },
    ],
    caption: "",
    tips: ["Draf berbasis template; bukan hasil AI atau prediksi viral."],
  }));
  const descriptions = {
    '3 alasan': () => points.split('\n').filter(Boolean).slice(0,3).map((p,i) => `${i+1}. ${p}`).join('\n'),
    'Kesalahan waktu beli': () => `Sebelum membeli ${topic}, periksa kebutuhanmu. ${problem}`,
    'Ekspektasi vs realita': () => `Ekspektasi soal ${topic}? Bandingkan dengan catatan ini: ${experience || points}`,
    'Cocok buat siapa': () => `Apakah ${topic} sesuai kebutuhanmu? ${points}`,
    'Hal kecil yang ngaruh': () => `Detail ${topic} yang perlu diperhatikan: ${points.split('\n')[0] || 'Periksa spesifikasi produk.'}`,
    'Ide kado': () => `Sedang mempertimbangkan ${topic} untuk kado? Pastikan sesuai kebutuhan penerimanya. ${points}`,
    'Tips pakai': () => `Saat memakai ${topic}, cek petunjuk produk. ${points}`,
    'Opini': () => `Apa pertimbanganmu soal ${topic}? ${experience || points}`,
    'Yang sering ditanya': () => `Apa yang ingin kamu ketahui tentang ${topic}? ${points}`,
    'Rutinitas harian': () => `Di bagian mana ${topic} cocok dengan rutinitasmu? ${experience || points}`,
    'Obrolan sama teman': () => `Pernah ngobrol soal ${topic}? ${problem || points}`,
    'Kata pembeli': () => experience ? `Catatan pengalaman yang kamu berikan: ${experience}` : `Belum ada ulasan pembeli terverifikasi untuk ${topic}. Cek ulasan asli sebelum memilih.`,
    'Dulu vs sekarang': () => `Bandingkan kondisi sebelum dan sesudah memakai ${topic}, berdasarkan catatanmu: ${experience || 'Belum ada pengalaman yang diberikan.'}`,
    'Hemat': () => `Pertimbangkan harga ${price || 'yang tertera di toko'} dan kebutuhanmu sebelum membeli ${topic}.`,
    'Nyesel baru tau': () => `Sebelum telanjur memilih ${topic}, cek detail ini: ${points}`,
    'Spill barang': () => `Mari lihat ${topic} lebih dekat. ${points}`,
    'Pertanyaan obrolan': () => `Apa yang paling kamu cari dari ${topic}? ${problem}`,
    'Review jujur': () => `${topic}: ${points}\n${experience}\n${minus ? 'Kekurangan: '+minus : 'Belum ada kekurangan yang dicatat.'}`,
    'Cerita mini': () => `Tentang ${topic}: ${experience || problem || points}`,
    'Hitung harga': () => `Harga ${topic}: ${price || 'belum dicantumkan'}. Bandingkan dengan anggaran dan kebutuhanmu.`,
    'Jawaban pencarian': () => `Mencari solusi untuk ${problem || topic}? Periksa apakah detail ini sesuai: ${points}`,
  };
  if (angle === 'Semua formula') {
    const angles = [...Object.keys(descriptions),'Utas 4 post'].filter(key => price || !['Hitung harga','Hemat'].includes(key));
    let random=Number(seed)>>>0 || 1;
    for(let i=angles.length-1;i>0;i--){random^=random<<13;random^=random>>>17;random^=random<<5;const j=(random>>>0)%(i+1);[angles[i],angles[j]]=[angles[j],angles[i]];}
    return angles.slice(0,mode === 'manual'?8:5).map(selected => affiliateDrafts({topic,points,link,platform,mode:'manual',tone,angle:selected,problem,experience,price,minus,place,seed})[0]);
  }
  for (const [i, draft] of drafts.entries()) {
    if (descriptions[angle]) draft.sections[0].text = [descriptions[angle](), ['Apa pertimbanganmu?', 'Ada detail lain yang ingin kamu cek?', 'Menurutmu cocok untuk kebutuhan apa?'][i%3]].join('\n').slice(0,limit);
    const prefix = tone === 'Lucu' ? 'Biar belanja nggak jadi tebak-tebakan. ' : tone === 'Profesional' ? 'Berikut pertimbangan produknya. ' : tone === 'Energik' ? 'Yuk cek detailnya! ' : tone === 'Menyentuh' ? 'Pilih yang berarti untuk kebutuhanmu. ' : '';
    draft.sections[0].text = (prefix + draft.sections[0].text).slice(0,limit);
    if (angle === 'Utas 4 post') {
      const first = draft.sections.shift();
      draft.sections.unshift(first, ...[problem, experience, points].map((text,i) => ({title: `Post ${i+2}`, text: String(text || 'Tambahkan fakta produk yang terverifikasi.').slice(0,limit)})));
    }
    if (place === 'post') {
      const reply = draft.sections.pop();
      draft.sections[0].text = draft.sections[0].text.slice(0, Math.max(0, limit - 2 - reply.text.length)) + '\n\n' + reply.text;
    }
  }
  return drafts;
}
export function plainText(result) {
  return [
    result.title,
    ...result.sections.map(
      (s) =>
        `${s.title}\n${s.visual ? "Visual: " + s.visual + "\n" : ""}${s.text}${s.screen ? "\nTeks layar: " + s.screen : ""}`,
    ),
    result.caption ? "Caption\n" + result.caption : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

// Kredensial tidak pernah menjadi bagian state aplikasi.
export const aiModels = ["gemini-2.5-flash"]; // Source publik tidak menetapkan ID model teks pengguna.
export function safeState(value) {
  return JSON.parse(JSON.stringify(value, (name, item) =>
    /api.?key|gemini.?key|authorization|cookie|token|secret/i.test(name) ? undefined : item));
}
export function aiDraft(text, {title = 'Draf AI', platform = 'Threads', format = 'th_post'} = {}) {
  if (typeof text !== 'string' || !text.trim()) throw Error('AI tidak memberikan hasil teks.');
  return {id: crypto.randomUUID(), title, platform, format, source: 'ai',
    createdAt: new Date().toISOString(), favorite: false, hooks: [],
    sections: [{title: 'Hasil Gemini', text}], caption: '',
    tips: ['Hasil AI; periksa fakta dan klaim sebelum posting.']};
}
export async function requestAI({apiKey, model = 'gemini-2.5-flash', action, input = {}}, fetcher = fetch) {
  if (!apiKey?.trim()) throw Error('Simpan API key Gemini di Pengaturan terlebih dahulu.');
  if (!['test', 'affiliate', 'polish', 'product'].includes(action)) throw Error('Aksi AI tidak valid.');
  const redact = text => String(text).split(apiKey).join('[kunci disamarkan]').replace(/AIza[\w-]+/g, '[kunci disamarkan]');
  let response;
  try {
    response = await fetcher('/api/ai', {method: 'POST', credentials: 'same-origin',
      headers: {'Content-Type': 'application/json'}, signal: AbortSignal.timeout(90000),
      body: JSON.stringify({apiKey, model, action, input: safeState(input)})});
  } catch { throw Error('Permintaan AI gagal atau melewati batas waktu. Coba lagi.'); }
  let body;
  try { body = await response.json(); } catch { throw Error('Endpoint AI belum tersedia atau respons bukan JSON.'); }
  if (!response.ok) throw Error(redact(body.error || `AI gagal (HTTP ${response.status}).`));
  if (typeof body.result !== 'string') throw Error('Respons AI tidak valid.');
  return {result: redact(body.result), ...(body.data && typeof body.data === 'object' ? {data: safeState(JSON.parse(redact(JSON.stringify(body.data))))} : {})};
}

export function readProductText(text, description = '') {
  const raw = String(text || '').trim();
  const match = raw.match(/https?:\/\/[^\s<>]+/i);
  let url = '';
  if (match) { const parsed = new URL(match[0]); if (parsed.protocol !== 'https:') throw Error('Gunakan link HTTPS.'); url = parsed.href; }
  const shared = raw.replace(match?.[0] || '', '').trim();
  let slug = '';
  if (url) { try { slug = decodeURIComponent(new URL(url).pathname).replace(/-i\.\d+\.\d+.*$/, '').replace(/[-_/]/g,' ').trim(); } catch { /* teks manual */ } }
  const details = [shared, description].filter(Boolean).join('\n');
  const title = shared.split('\n')[0] || (slug && !/^\w{1,12}$/.test(slug) ? slug : '');
  return {url, title, description: details, price: details.match(/Rp[\s.]*[\d.,]+/i)?.[0] || ''};
}

export function summarizeProduct(data) {
  const parsed = readProductText(data.url || '', data.description || '');
  const title = String(data.title || data.name || parsed.title || '').trim();
  const description = String(data.description || '').trim();
  const text = [title,description].join('\n');
  const lines = description.split(/\n+/).map(s=>s.replace(/^[•*-]\s*/, '').trim()).filter(Boolean);
  const labeled = label => text.match(new RegExp('(?:^|\\n)(?:'+label+')\\s*[:：]\\s*([^\\n]+)', 'i'))?.[1]?.trim() || '';
  const hostname = data.url ? new URL(data.url).hostname : '';
  const source = /shopee|shope\.ee|shp\.ee/.test(hostname) ? 'Shopee' : /tokopedia/.test(hostname) ? 'Tokopedia' : /tiktok/.test(hostname) ? 'TikTok Shop' : 'Teks produk';
  return {title,url:data.url || '',description,source,brand:labeled('merek|brand'),price:String(data.price || parsed.price || ''),
    size:labeled('ukuran|size|isi|netto'),usage:labeled('cara pakai|penggunaan'),
    legal:[...new Set(text.match(/\b(?:BPOM(?:\s+[A-Z]{1,3}\s*\d+)?|SNI(?:\s*\d[\d:-]*)?|halal|P[ -]?IRT(?:\s*\d+)?)\b/gi) || [])],
    claims:lines.filter(line=>/klaim|manfaat|anti|tahan|membantu/i.test(line)).slice(0,8),
    points:lines.filter(line=>!/^(merek|brand|harga|ukuran|size|isi|netto|cara pakai|legalitas)\s*:/i.test(line)).slice(0,10),
    notes:['Informasi berasal dari teks/metadata penjual, belum diverifikasi.', ...(!title ? ['Nama produk belum terbaca. Isi manual sebelum menyimpan.'] : [])]};
}

export function parseProductPrice(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? String(value) : '';
  let text=String(value ?? '').trim().replace(/^(?:Rp\.?|IDR)\s*/i,'').replace(/\s/g,'');
  if (!/^\d[\d.,]*$/.test(text)) return '';
  const comma=text.lastIndexOf(','); const dot=text.lastIndexOf('.');
  if (comma>=0 && dot>=0) {
    const decimal=comma>dot ? ',' : '.';
    const grouping=decimal===',' ? '.' : ',';
    const parts=text.split(decimal);
    if(parts.length!==2 || !/^\d{1,2}$/.test(parts[1]))return '';
    text=parts[0].split(grouping).join('')+'.'+parts[1];
  } else if(comma>=0 || dot>=0) {
    const separator=comma>=0 ? ',' : '.';
    const parts=text.split(separator);
    if(parts.length===2 && /^\d{1,2}$/.test(parts[1]))text=parts.join('.');
    else if(parts.slice(1).every(part=>/^\d{3}$/.test(part)))text=parts.join('');
    else return '';
  }
  const number=Number(text);
  return Number.isFinite(number) && number>=0 ? String(number) : '';
}
