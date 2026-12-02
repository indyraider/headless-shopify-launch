/* Pure, so node --test can load it. The id goes into script text, so only the exact shape passes. */
export const isMeasurementId = (id: string | undefined): id is string => /^G-[A-Za-z0-9]+$/.test(id ?? '');
