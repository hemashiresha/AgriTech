export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 280'><rect width='400' height='280' fill='#f0fdf4'/><circle cx='200' cy='125' r='55' fill='#dcfce7'/><path d='M200 85 C175 110 175 145 200 165 C225 145 225 110 200 85 Z' fill='#16a34a'/><path d='M200 165 L200 190' stroke='#15803d' stroke-width='5' stroke-linecap='round'/><text x='200' y='230' text-anchor='middle' fill='#166534' font-family='sans-serif' font-size='15' font-weight='600'>AgriTech Farm Produce</text></svg>`
  );

export const FALLBACK_LAND_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 280'><rect width='400' height='280' fill='#faf8f2'/><path d='M0 190 Q100 155 200 185 T400 175 L400 280 L0 280 Z' fill='#dcfce7'/><path d='M0 215 Q120 185 240 210 T400 205 L400 280 L0 280 Z' fill='#16a34a' opacity='0.85'/><circle cx='315' cy='68' r='26' fill='#fde047'/><text x='200' y='252' text-anchor='middle' fill='#ffffff' font-family='sans-serif' font-size='15' font-weight='600'>Fertile Agricultural Land</text></svg>`
  );

export const HERO_BG_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80';

export const ABOUT_FARM_IMAGE =
  'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=1000&q=80';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/api\/?$/,
  ''
);

export const resolveImageUrl = (src, fallback = FALLBACK_PRODUCT_IMAGE) => {
  if (!src) return fallback;
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  if (src.startsWith('/uploads')) {
    return `${API_ORIGIN}${src}`;
  }
  return `${API_ORIGIN}/${src.replace(/^\//, '')}`;
};

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};
