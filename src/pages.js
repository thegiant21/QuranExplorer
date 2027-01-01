const { clean } = require("./helpers");
function groupPages(verses) {
  const pages = [];
  for (const verse of verses) {
    const last = pages[pages.length - 1];
    if (!last || last.number !== verse.page) {
      pages.push({ number: verse.page, juz: verse.juz, verses: [verse] });
    } else last.verses.push(verse);
  }
  return pages;
}
function opening(number, text) {
  const first = text.trim().match(/^(\S+\s+\S+\s+\S+\s+\S+)\s+([\s\S]+)$/);
  if (
    number !== 1 &&
    number !== 9 &&
    first &&
    clean(first[1]).replace(/\s+/g, " ") === "بسم الله الرحمن الرحيم"
  ) {
    return { heading: first[1], body: first[2] };
  }
  return { heading: "", body: text };
}
module.exports = { groupPages, opening };
