const KEY = "@ayat/last-reading/v1";

function valid(p) {
  return (
    !!p &&
    Number.isInteger(p.surah) &&
    p.surah >= 1 &&
    p.surah <= 114 &&
    Number.isInteger(p.page) &&
    p.page >= 1 &&
    p.page <= 604 &&
    Number.isFinite(p.y) &&
    p.y >= 0 &&
    Number.isInteger(p.zoom) &&
    p.zoom >= -8 &&
    p.zoom <= 10
  );
}

// Finish older writes first so a rapid page turn cannot restore an old page.
function createProgress(storage, report) {
  let pending = Promise.resolve();
  let warned = false;
  function warn() {
    if (!warned) report();
    warned = true;
  }
  return {
    save(point) {
      if (!valid(point)) return;
      const value = JSON.stringify(point);
      pending = pending.then(() => storage.setItem(KEY, value)).catch(warn);
      return pending;
    },
    async read() {
      await pending;
      try {
        const point = JSON.parse(await storage.getItem(KEY));
        return valid(point) ? point : null;
      } catch {
        warn();
        return null;
      }
    },
  };
}
module.exports = { createProgress };
