// "certs/a.png" -> works on GitHub Pages and Express; full URLs pass through
export const assetUrl = (p: string) =>
  /^https?:\/\//.test(p) ? p : `${import.meta.env.BASE_URL}${p}`;