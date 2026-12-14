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
  const ending = choose(
    [
      "Lihat detail produk lewat tautan yang tersedia.",
      "Menurutmu bagaimana? Tulis di komentar.",
      "Simpan dan bagikan kalau bermanfaat.",
      "Ikuti untuk pembahasan berikutnya.",
      "Kirim DM untuk berdiskusi.",
    ],
    Math.max(0, ctas.indexOf(input.cta)),
  );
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
    const lines = [
      hook,
      `${tone} Kenali ${topic}.`,
      points[0] || `Tunjukkan detail ${topic} yang relevan.`,
      points[1] || "Perlihatkan pemakaian dengan kondisi yang jelas.",
      `Sesuaikan dengan kebutuhan ${audience}.`,
      ending,
    ];
    sections = lines.map((text, i) => ({
      title: `${Math.round((i * duration) / 6)}–${Math.round(((i + 1) * duration) / 6)} dtk · ${["Hook", "Konteks", "Poin utama", "Demonstrasi", "Untuk siapa", "CTA"][i]}`,
      text,
      visual: [
        "Bicara ke kamera",
        "Perlihatkan produk atau konteks",
        "Sorot detail",
        "Tunjukkan proses",
        "Perlihatkan penerapan",
        "Tutup dengan ajakan",
      ][i],
      screen: text.slice(0, 65),
    }));
  } else if (/carousel|album|story/.test(format[0]))
    sections = [
      hook,
      ...(points.length
        ? points
        : [
            "Kenalkan konteks dan kebutuhan.",
            "Perlihatkan satu contoh yang relevan.",
          ]),
      ending,
    ].map((text, i) => ({
      title: `${format[0] === "ig_story" ? "Frame" : "Slide"} ${i + 1}`,
      text,
    }));
  else if (format[0] === "th_utas")
    sections = [hook, ...(points.length ? points : [body]), ending]
      .flatMap((text) => splitPosts(text))
      .map((text, i) => ({ title: `Post ${i + 1}`, text }));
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
}) {
  if (![7, 14, 30].includes(Number(days)))
    throw Error("Jumlah hari tidak valid.");
  if (!selected.length) throw Error("Pilih minimal satu format.");
  const list = topics
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  if (!list.length) throw Error("Isi minimal satu produk atau topik.");
  return Array.from({ length: Number(days) }, (_, i) => ({
    day: i + 1,
    topic: list[i % list.length],
    format: selected[i % selected.length],
    kind:
      mix === "general"
        ? kinds[7 + (i % 5)]
        : mix === "selling"
          ? kinds[i % 7]
          : i % 5 < 3
            ? kinds[i % 7]
            : kinds[7 + (i % 5)],
    niche,
  }));
}
export function affiliateDrafts({
  topic,
  points = "",
  link,
  platform = "Threads",
}) {
  let parsed;
  try {
    parsed = new URL(link);
  } catch {
    throw Error("Masukkan URL affiliate yang valid.");
  }
  if (parsed.protocol !== "https:")
    throw Error("Link affiliate harus menggunakan HTTPS.");
  if (!topic.trim()) throw Error("Isi nama produk.");
  return Array.from({ length: 5 }, (_, i) => ({
    id: crypto.randomUUID(),
    title: `${platform} · ${topic} · Pilihan ${i + 1}`,
    platform,
    format: platform === "Threads" ? "th_post" : "fb_post",
    favorite: false,
    createdAt: new Date().toISOString(),
    hooks: [],
    sections: [
      {
        title: "Post utama",
        text: `${["Lagi mencari", "Ada yang sedang mempertimbangkan", "Catatan singkat tentang", "Pilihan untuk kamu yang mencari", "Sebelum memilih"][i]} ${topic}?\n${points || "Periksa deskripsi dan kebutuhanmu sebelum membeli."}\nApa yang paling kamu pertimbangkan?`.slice(
          0,
          500,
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
