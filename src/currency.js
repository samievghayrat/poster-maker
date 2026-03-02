let cachedRate = null;
let cacheTime = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

async function getKrwToRubRate() {
  const now = Date.now();
  if (cachedRate && (now - cacheTime) < CACHE_DURATION) {
    return cachedRate;
  }

  try {
    // Using exchangerate-api (free tier, no key needed)
    const res = await fetch('https://api.exchangerate-api.com/v4/latest/KRW');
    const data = await res.json();
    cachedRate = data.rates.RUB;
    cacheTime = now;
    return cachedRate;
  } catch (err) {
    console.error('Currency API error, trying fallback:', err.message);
    try {
      // Fallback API
      const res = await fetch('https://open.er-api.com/v6/latest/KRW');
      const data = await res.json();
      cachedRate = data.rates.RUB;
      cacheTime = now;
      return cachedRate;
    } catch (err2) {
      console.error('Fallback currency API also failed:', err2.message);
      // Use a rough estimate if both APIs fail
      if (cachedRate) return cachedRate;
      return 0.068; // approximate fallback
    }
  }
}

async function convertKrwToRub(amountKrw) {
  const rate = await getKrwToRubRate();
  return Math.round(amountKrw * rate);
}

function formatRub(amount) {
  return amount.toLocaleString('ru-RU') + ' ₽';
}

module.exports = { getKrwToRubRate, convertKrwToRub, formatRub };
