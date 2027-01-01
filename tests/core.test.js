const { test } = require("node:test");
const assert = require("node:assert/strict");
const list = require("../src/indexData.json");
const { search, toggle, fetchData, clean } = require("../src/helpers");
test("index numbers", () =>
  assert.deepEqual(
    list.map((s) => s.number),
    Array.from({ length: 114 }, (_, i) => i + 1),
  ));
test("Arabic with or without marks", () => {
  assert.equal(search(list, "الفاتحة").items[0].number, 1);
  assert.equal(search(list, "البَقَرَة").items[0].number, 2);
  assert.equal(clean("ٱلرَّحْمَٰنِ"), "الرحمن");
});
test("numbers", () => {
  for (const q of ["١١٤", "114"])
    assert.equal(search(list, q).items[0].number, 114);
});
test("invalid entries", () => {
  for (const q of ["", " ", "0", "١١٥", "؟", "-2"])
    assert.ok(search(list, q).error);
});
test("no results", () => assert.deepEqual(search(list, "غير موجود").items, []));
test("save and remove without mutation", () => {
  const saved = toggle([2], 1);
  assert.deepEqual(toggle(JSON.parse(JSON.stringify(saved)), 2), [1]);
  assert.deepEqual(saved, [1, 2]);
});
test("HTTP failure", async (t) => {
  t.mock.method(global, "fetch", async () => ({ ok: false, status: 503 }));
  await assert.rejects(fetchData(1), /503/);
});
test("incomplete response", async (t) => {
  t.mock.method(global, "fetch", async () => ({
    ok: true,
    json: async () => ({ data: { number: 1, ayahs: [] } }),
  }));
  await assert.rejects(fetchData(1), /Incomplete/);
});

const { groupPages, opening } = require("../src/pages");
test("Page boundaries keep all verses in order", () => {
  const verses = Array.from({ length: 7 }, (_, i) => ({
    page: i < 6 ? 77 : 78,
    juz: 4,
    numberInSurah: i + 1,
  }));
  const pages = groupPages(verses);
  assert.deepEqual(
    pages.map((p) => p.verses.length),
    [6, 1],
  );
  assert.deepEqual(
    pages.flatMap((p) => p.verses),
    verses,
  );
});
test("Opening is separated once, except for Al-Fatiha and At-Tawbah", () => {
  const heading = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
  assert.deepEqual(opening(4, heading + " sample"), {
    heading,
    body: "sample",
  });
  for (const n of [1, 9])
    assert.equal(opening(n, heading + " sample").body, heading + " sample");
  assert.equal(opening(1, heading).body, heading);
});
