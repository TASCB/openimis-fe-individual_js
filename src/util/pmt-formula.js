export const parseFormula = (record) => {
  if (!record?.formula) return null;
  try {
    return typeof record.formula === 'string' ? JSON.parse(record.formula) : record.formula;
  } catch (e) {
    return null;
  }
};

export const formulaCutoffOf = (record) => {
  const cutoff = parseFormula(record)?.cutoff;
  return cutoff === undefined || cutoff === null ? null : Number(cutoff);
};
