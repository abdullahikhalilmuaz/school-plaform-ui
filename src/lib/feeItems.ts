const normalizeFeeItemTitle = (value: unknown): string =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const isCoreSchoolFeeTitle = (title: unknown): boolean => {
  const normalized = normalizeFeeItemTitle(title);
  return /^(tuition(?: fee| fees)?|school fee(?:s)?|school tuition)(?:\s|$)/.test(
    normalized,
  );
};