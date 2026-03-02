const puppeteer = require('puppeteer');

let browser = null;

async function getBrowser() {
  if (!browser || !browser.connected) {
    const opts = {
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    };
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      opts.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    }
    browser = await puppeteer.launch(opts);
  }
  return browser;
}

// Import translation functions from main scraper
const { translateBrand, translateModel, translateFuel } = require('./scraper');

function extractCarSeq(url) {
  const match = url.match(/carSeq=(\d+)/);
  if (!match) throw new Error(`Cannot extract carSeq from URL: ${url}`);
  return match[1];
}

async function scrapeKbCar(url) {
  const carSeq = extractCarSeq(url);
  const detailUrl = `https://www.kbchachacha.com/public/car/detail.kbc?carSeq=${carSeq}`;

  const b = await getBrowser();
  const page = await b.newPage();

  try {
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
    await page.setViewport({ width: 1280, height: 900 });

    await page.goto(detailUrl, { waitUntil: 'networkidle2', timeout: 30000 });

    // Wait for content to render
    await page.waitForSelector('.basic-info-list, script[type="application/ld+json"]', { timeout: 10000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 1500));

    const data = await page.evaluate(() => {
      // 1. Try JSON-LD structured data
      let jsonLd = null;
      try {
        const ldScript = document.querySelector('script[type="application/ld+json"]');
        if (ldScript) jsonLd = JSON.parse(ldScript.textContent);
      } catch (e) {}

      let brand = '';
      let modelName = '';
      let priceKrw = 0;
      let imageUrl = '';

      if (jsonLd) {
        brand = jsonLd.brand?.name || '';
        modelName = jsonLd.name || '';
        // Remove brand from model name if it starts with it
        if (brand && modelName.startsWith(brand)) {
          modelName = modelName.substring(brand.length).trim();
        }
        priceKrw = parseInt(jsonLd.offers?.price) || 0;
        imageUrl = Array.isArray(jsonLd.image) ? jsonLd.image[0] : (jsonLd.image || '');
        // Pick 5 spread-out images for detail page (no type metadata available)
        var rawImages = Array.isArray(jsonLd.image) ? jsonLd.image : (jsonLd.image ? [jsonLd.image] : []);
        var allImages = [];
        if (rawImages.length <= 5) {
          allImages = rawImages;
        } else {
          // Always first, then evenly spaced picks
          var step = Math.floor(rawImages.length / 5);
          for (var i = 0; i < 5; i++) {
            allImages.push(rawImages[i === 0 ? 0 : Math.min(i * step, rawImages.length - 1)]);
          }
        }
      }

      // Fallback: OG tags
      if (!modelName) {
        const ogTitle = document.querySelector('meta[property="og:title"]')?.content || '';
        modelName = ogTitle.split('-')[0]?.trim() || ogTitle;
      }
      if (!imageUrl) {
        imageUrl = document.querySelector('meta[property="og:image"]')?.content || '';
      }

      // 2. Extract specs from DT/DD pairs
      const specs = {};
      const dts = document.querySelectorAll('.basic-info-list dt, .detail-info-area dt');
      dts.forEach(dt => {
        const key = dt.textContent.trim();
        const dd = dt.nextElementSibling;
        if (dd) specs[key] = dd.textContent.trim();
      });

      // Also try table-based specs
      const ths = document.querySelectorAll('th');
      ths.forEach(th => {
        const key = th.textContent.trim();
        const td = th.nextElementSibling;
        if (td) specs[key] = td.textContent.trim();
      });

      // Parse specs
      let year = specs['연식'] || '';
      let mileage = '';
      let fuel = specs['연료'] || '';
      let displacement = '';

      // Mileage
      const mileageRaw = specs['주행거리'] || '';
      const mileageMatch = mileageRaw.match(/([\d,]+)\s*km/i);
      if (mileageMatch) mileage = mileageMatch[1].replace(/,/g, '');

      // Engine displacement
      const displacementRaw = specs['배기량'] || '';
      const displacementMatch = displacementRaw.match(/([\d,]+)\s*cc/i);
      if (displacementMatch) displacement = displacementMatch[1].replace(/,/g, '');

      // Year formatting: "24년03월(24년형)" → "2024/03"
      let yearFormatted = '';
      const yearMatch = year.match(/(\d{2})년\s*(\d{1,2})월/);
      if (yearMatch) {
        yearFormatted = `20${yearMatch[1]}/${yearMatch[2].padStart(2, '0')}`;
      } else {
        // Try "2024년형" format
        const yearMatch2 = year.match(/(\d{4})년/);
        if (yearMatch2) yearFormatted = yearMatch2[1];
      }

      // Remove year suffix from model name like "(2024년형)"
      modelName = modelName.replace(/\s*\(\d{2,4}년형?\)/, '').trim();

      // If no price from JSON-LD, try page text
      if (!priceKrw) {
        const bodyText = document.body.innerText;
        const priceMatches = bodyText.matchAll(/([\d,]+)\s*만원/g);
        for (const m of priceMatches) {
          const val = parseInt(m[1].replace(/,/g, '')) * 10000;
          if (val > priceKrw) priceKrw = val;
        }
      }

      return {
        brand,
        modelName,
        year: yearFormatted || year,
        mileage,
        fuel,
        displacement,
        priceKrw,
        imageUrl,
        allImages: typeof allImages !== 'undefined' ? allImages : [],
        rawImages: typeof rawImages !== 'undefined' ? rawImages : [],
      };
    });

    // Translate
    const brand = translateBrand(data.brand);
    const model = translateModel(data.modelName);

    // Format engine displacement
    let engine = 'н/д';
    if (data.displacement) {
      const cc = parseInt(data.displacement);
      if (cc > 0) engine = `${(cc / 1000).toFixed(1)}L`;
    }

    // Format mileage
    let mileageFormatted = 'н/д';
    if (data.mileage) {
      mileageFormatted = `${parseInt(data.mileage).toLocaleString('ru-RU')} км`;
    }

    return {
      carid: carSeq,
      url: detailUrl,
      brand,
      model,
      year: data.year || 'н/д',
      engine,
      fuel: translateFuel(data.fuel),
      mileage: mileageFormatted,
      priceKrw: data.priceKrw,
      imageUrl: data.imageUrl,
      images: data.allImages || [],
      allImages: data.rawImages || data.allImages || [],
    };
  } finally {
    await page.close();
  }
}

module.exports = { scrapeKbCar, extractCarSeq };
