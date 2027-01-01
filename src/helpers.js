function clean(value) {
  return value
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06EDـ]/g, "")
    .replace(/ٱ/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .trim()
    .toLowerCase();
}
function search(list, input) {
  const q = clean(input);
  if (!q) return { error: "اكتب اسم سورة أو رقمها." };
  if (/^\d+$/.test(q)) {
    if (+q < 1 || +q > 114) return { error: "أدخل رقمًا بين ١ و١١٤." };
    return { items: list.filter((s) => s.number === +q) };
  }
  if (!/^[a-zء-ي '\-]+$/.test(q))
    return { error: "اكتب الاسم بالحروف أو أدخل رقم السورة فقط." };
  return {
    items: list.filter(
      (s) => clean(s.name).includes(q) || clean(s.englishName).includes(q),
    ),
  };
}
function toggle(ids, id) {
  return ids.includes(id) ? ids.filter((n) => n !== id) : [id, ...ids];
}
async function fetchData(id, signal) {
  const url =
    "https://api.alquran.cloud/v1/surah" +
    (id ? "/" + id + "/quran-uthmani" : "");
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error("HTTP " + response.status);
  const { data } = await response.json();
  if (id) {
    if (
      data?.number !== id ||
      !Array.isArray(data.ayahs) ||
      !data.ayahs.length ||
      data.ayahs.length !== data.numberOfAyahs ||
      !data.ayahs.every(
        (a, i) =>
          a.numberInSurah === i + 1 &&
          typeof a.text === "string" &&
          a.text.trim(),
      )
    )
      throw Error("Incomplete surah");
    return data.ayahs;
  }
  if (
    !Array.isArray(data) ||
    data.length !== 114 ||
    !data.every((s, i) => s.number === i + 1 && s.name && s.englishName)
  )
    throw Error("Incomplete index");
  return data;
}
module.exports = { clean, search, toggle, fetchData };
