const normalizeForComparison = (value) => String(value || "")
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z\d]+/g, " ")
  .trim();

module.exports = { normalizeForComparison };
