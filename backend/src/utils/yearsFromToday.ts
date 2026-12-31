// Same function as in frontend/src/utils/yearsFromToday.ts
export const yearsFromToday = (years: number) => {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear() + years);
  return date.toISOString().slice(0, 10);
};
