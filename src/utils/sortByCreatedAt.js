function sortByCreatedAtDesc(items = []) {
  return [...items].sort((a, b) => {
    const aTime = getTimestampValue(a.createdAt);
    const bTime = getTimestampValue(b.createdAt);

    if (aTime === null && bTime === null) return 0;
    if (aTime === null) return 1;
    if (bTime === null) return -1;

    return bTime - aTime;
  });
}

function getTimestampValue(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate().getTime();
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

module.exports = { sortByCreatedAtDesc };
