import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formats,
  generate,
  planContent,
  splitPosts,
  affiliateDrafts,
} from "../src/engine.js";
test("Semua 12 format menghasilkan konten dan memakai brief pengguna", () => {
  assert.equal(formats.length, 12);
  for (const [format] of formats) {
    const r = generate({
      format,
      topic: "Tumbler Arenka",
      points: "Anti bocor\nBaja tahan karat",
      duration: 60,
    });
    assert.ok(r.sections.length);
    assert.match(r.caption, /Anti bocor/);
    assert.match(r.title, /Tumbler Arenka/);
    if (format === "th_post") assert.ok(r.sections[0].text.length <= 500);
    if (/video|reels/.test(format))
      assert.match(r.sections.at(-1).title, /60 dtk/);
  }
});
test("Utas panjang mempertahankan teks dengan batas 500 karakter", () => {
  const s = "Kata ".repeat(600);
  const posts = splitPosts(s);
  assert.ok(posts.every((p) => p.length <= 500));
  assert.equal(posts.join(" ").trim(), s.trim());
});
test("Rencana berputar 30 hari dan campuran 3:2", () => {
  const p = planContent({
    days: 30,
    topics: "A\nB",
    selected: ["tt_video", "ig_reels"],
  });
  assert.equal(p.length, 30);
  assert.equal(p[29].topic, "B");
  assert.equal(
    p.filter((p) =>
      [
        "Tips / list",
        "Edukasi",
        "Mitos vs fakta",
        "Storytelling",
        "Behind the scenes",
      ].includes(p.kind),
    ).length,
    12,
  );
  assert.throws(() => planContent({ topics: "A", selected: [] }));
});
test("Validasi input dan affiliate tidak menerima javascript URL", () => {
  assert.throws(() => generate({ topic: " " }));
  assert.throws(() =>
    affiliateDrafts({ topic: "A", link: "javascript:alert(1)" }),
  );
  const out = affiliateDrafts({
    topic: "Tumbler",
    link: "https://s.shopee.co.id/test",
  });
  assert.equal(out.length, 5);
  assert.match(out[0].sections[1].text, /komisi/);
  assert.ok(out.every((r) => r.sections[0].text.length <= 500));
});
