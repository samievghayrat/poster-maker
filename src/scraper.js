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

function extractCarId(url) {
  const match = url.match(/carid=(\d+)/) || url.match(/detail\/(\d+)/);
  if (!match) throw new Error(`Cannot extract car ID from URL: ${url}`);
  return match[1];
}

const fuelMap = {
  '가솔린': 'бензин',
  '디젤': 'дизель',
  '하이브리드': 'гибрид',
  '전기': 'электро',
  '가솔린+전기': 'гибрид',
  '디젤+전기': 'гибрид',
  'LPG': 'газ',
  'LPG+전기': 'газ/гибрид',
};

function translateFuel(korean) {
  if (!korean) return 'н/д';
  for (const [key, val] of Object.entries(fuelMap)) {
    if (korean.includes(key)) return val;
  }
  return korean;
}

// Korean brand names → English
const brandMap = {
  '현대': 'Hyundai',
  '기아': 'Kia',
  '제네시스': 'Genesis',
  '쉐보레': 'Chevrolet',
  '르노코리아': 'Renault Korea',
  '삼성': 'Renault Samsung',
  '르노삼성': 'Renault Samsung',
  '쌍용': 'SsangYong',
  'KG모빌리티': 'KG Mobility',
  'KGM': 'KG Mobility',
  '대우': 'Daewoo',
  'GM대우': 'GM Daewoo',
  'BMW': 'BMW',
  '벤츠': 'Mercedes-Benz',
  '메르세데스벤츠': 'Mercedes-Benz',
  '아우디': 'Audi',
  '폭스바겐': 'Volkswagen',
  '볼보': 'Volvo',
  '토요타': 'Toyota',
  '렉서스': 'Lexus',
  '혼다': 'Honda',
  '닛산': 'Nissan',
  '포르쉐': 'Porsche',
  '랜드로버': 'Land Rover',
  '재규어': 'Jaguar',
  '지프': 'Jeep',
  '포드': 'Ford',
  '링컨': 'Lincoln',
  '캐딜락': 'Cadillac',
  '테슬라': 'Tesla',
  '미니': 'MINI',
  '푸조': 'Peugeot',
  '시트로엥': 'Citroen',
  '마세라티': 'Maserati',
  '페라리': 'Ferrari',
  '람보르기니': 'Lamborghini',
  '벤틀리': 'Bentley',
  '롤스로이스': 'Rolls-Royce',
  '인피니티': 'Infiniti',
  '스바루': 'Subaru',
  '미쓰비시': 'Mitsubishi',
  '스즈키': 'Suzuki',
  '피아트': 'Fiat',
  '알파로메오': 'Alfa Romeo',
};

// Korean model names → English (common ones)
const modelMap = {
  '아반떼': 'Avante',
  '쏘나타': 'Sonata',
  '그랜저': 'Grandeur',
  '투싼': 'Tucson',
  '싼타페': 'Santa Fe',
  '팰리세이드': 'Palisade',
  '코나': 'Kona',
  '베뉴': 'Venue',
  '아이오닉': 'Ioniq',
  '스타리아': 'Staria',
  '캐스퍼': 'Casper',
  '포터': 'Porter',
  '쏠라리스': 'Solaris',
  '엑센트': 'Accent',
  '벨로스터': 'Veloster',
  '넥쏘': 'Nexo',
  'K3': 'K3',
  'K5': 'K5',
  'K7': 'K7',
  'K8': 'K8',
  'K9': 'K9',
  '모닝': 'Morning',
  '레이': 'Ray',
  '셀토스': 'Seltos',
  '스포티지': 'Sportage',
  '쏘렌토': 'Sorento',
  '카니발': 'Carnival',
  '니로': 'Niro',
  'EV6': 'EV6',
  'EV9': 'EV9',
  '스팅어': 'Stinger',
  '봉고': 'Bongo',
  '텔루라이드': 'Telluride',
  '티볼리': 'Tivoli',
  '코란도': 'Korando',
  '렉스턴': 'Rexton',
  '토레스': 'Torres',
  '액티언': 'Actyon',
  '체어맨': 'Chairman',
  '무쏘': 'Musso',
  '스파크': 'Spark',
  '말리부': 'Malibu',
  '트랙스': 'Trax',
  '이쿼녹스': 'Equinox',
  '트래버스': 'Traverse',
  '올란도': 'Orlando',
  '크루즈': 'Cruze',
  'SM3': 'SM3',
  'SM5': 'SM5',
  'SM6': 'SM6',
  'SM7': 'SM7',
  'QM3': 'QM3',
  'QM5': 'QM5',
  'QM6': 'QM6',
  'XM3': 'XM3',
  '노바': 'Nova',
  '임프레션': 'Impression',
  '클리오': 'Clio',
  '마스터': 'Master',
  // Trim / tier levels
  '인스퍼레이션': 'Inspiration',
  '인스퍼Ray션': 'Inspiration',
  '프리미엄': 'Premium',
  '시그니처': 'Signature',
  '노블레스': 'Noblesse',
  '프레스티지': 'Prestige',
  '익스클루시브': 'Exclusive',
  '모던': 'Modern',
  '캘리그래피': 'Calligraphy',
  '럭셔리': 'Luxury',
  '하이브리드': 'Hybrid',
  '플러그인하이브리드': 'PHEV',
  '터보': 'Turbo',
  '스포츠': 'Sport',
  '어반': 'Urban',
  '트렌디': 'Trendy',
  '빌트인캠': 'Built-in Cam',
  '센시블': 'Sensible',
  '컴포트': 'Comfort',
  '에어': 'Air',
  '롱레인지': 'Long Range',
  '스탠다드': 'Standard',
  'GT라인': 'GT-Line',
  'GT': 'GT',
};

function translateBrand(korean) {
  if (!korean) return '';
  // Direct match
  if (brandMap[korean]) return brandMap[korean];
  // Partial match (e.g. "쉐보레(GM대우)")
  for (const [key, val] of Object.entries(brandMap)) {
    if (korean.includes(key)) return val;
  }
  return korean;
}

// Korean prefixes/suffixes to strip (NOT translated, just removed)
const koreanJunk = [
  '더 뉴 ', '더뉴 ', '뉴 ', '올 뉴 ', '올뉴 ',
  '(신형)', '(구형)', '신형', '구형',
];

function translateModel(korean) {
  if (!korean) return '';
  let result = korean;
  // Replace known junk prefixes (더 뉴, 올 뉴, etc.)
  for (const junk of koreanJunk) {
    result = result.replace(new RegExp(junk, 'g'), ' ');
  }
  // Replace each known Korean word with English (longest keys first to avoid partial matches)
  const sortedKeys = Object.keys(modelMap).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    result = result.replace(new RegExp(key, 'g'), modelMap[key]);
  }
  // Keep unknown Korean as-is (user can edit in the form)
  // Clean up spaces and empty parens
  result = result.replace(/\s+/g, ' ').trim();
  result = result.replace(/\(\s*\)/g, '').trim();
  return result;
}

async function scrapeCar(url) {
  const carid = extractCarId(url);
  // Navigate directly to fem.encar.com (www.encar.com redirects here anyway)
  const detailUrl = `https://fem.encar.com/cars/detail/${carid}`;

  const b = await getBrowser();
  const page = await b.newPage();

  try {
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
    await page.setViewport({ width: 1280, height: 900 });

    // Intercept the record API call which has structured data
    let recordData = null;
    page.on('response', async (response) => {
      const resUrl = response.url();
      if (resUrl.includes('/readside/record/vehicle/') && resUrl.includes('/open')) {
        try {
          recordData = await response.json();
        } catch (e) {}
      }
    });

    await page.goto(detailUrl, { waitUntil: 'networkidle2', timeout: 30000 });

    // Wait for the price text to appear (indicates React has rendered)
    await page.waitForFunction(
      () => document.body.innerText.includes('만원'),
      { timeout: 10000 }
    ).catch(() => {});

    // Small extra wait for all content
    await new Promise(r => setTimeout(r, 1000));

    const data = await page.evaluate(() => {
      const bodyText = document.body.innerText;

      // --- Model name ---
      // OG title format: "SM5 노바   RE 경기 중고차 : 내차팔기·내차사기"
      const ogTitle = document.querySelector('meta[property="og:title"]')?.content || '';
      let modelName = ogTitle.split('중고차')[0]?.trim() || '';
      // Remove region suffix (경기, 서울, etc.)
      modelName = modelName.replace(/\s+(경기|서울|부산|대구|인천|광주|대전|울산|세종|경남|경북|전남|전북|충남|충북|강원|제주)\s*$/, '').trim();

      // --- OG image ---
      const imageUrl = document.querySelector('meta[property="og:image"]')?.content || '';

      // --- Gallery images: pick 5 key shots by type/code ---
      // Encar photo types: OUTER (exterior), INNER (interior), OPTION (features)
      // Codes: 001=front, 002=front-angle, 003=side, 004=rear-angle, 005=rear,
      //        006=dashboard, 007=front-seats, 008=rear-seats, 009=console, 010=cluster
      let galleryImages = [];
      try {
        if (typeof __PRELOADED_STATE__ !== 'undefined' && __PRELOADED_STATE__?.cars?.base?.photos) {
          const photos = __PRELOADED_STATE__.cars.base.photos;
          if (Array.isArray(photos) && photos.length > 0) {
            const toUrl = (p) => `https://ci.encar.com/carpicture${p.path}`;
            const byCode = {};
            const outers = [];
            const inners = [];
            const options = [];
            photos.forEach(p => {
              if (p.type === 'THUMBNAIL') return; // skip thumbnails (duplicates)
              byCode[p.code] = p;
              if (p.type === 'OUTER') outers.push(p);
              else if (p.type === 'INNER') inners.push(p);
              else options.push(p);
            });
            // Sort by code within each group
            outers.sort((a, b) => a.code.localeCompare(b.code));
            inners.sort((a, b) => a.code.localeCompare(b.code));
            options.sort((a, b) => a.code.localeCompare(b.code));

            // Only use OUTER and INNER photos — never OPTION (engine, wheel close-ups, etc.)
            const goodPhotos = [...outers, ...inners];

            // Pick 5 key images with built-in dedup
            // Order: 1=front exterior, 2=interior, 3=interior, 4=dashboard, 5=exterior angle
            const seen = new Set();
            const pick = (candidates) => {
              for (const c of candidates) {
                if (c && !seen.has(c.code)) {
                  seen.add(c.code);
                  galleryImages.push(toUrl(c));
                  return true;
                }
              }
              return false;
            };

            // 1. Hero: main exterior front view
            pick([byCode['001'], outers[0], goodPhotos[0]]);

            // 2. Interior: wide interior / seats view
            pick([byCode['008'], byCode['007'], ...inners]);

            // 3. Another interior: different seats or angle
            pick([byCode['007'], byCode['008'], byCode['010'], ...inners]);

            // 4. Dashboard/console: steering wheel and controls area
            pick([byCode['006'], byCode['009'], ...inners]);

            // 5. Different exterior angle (rear, side — not front again)
            pick([byCode['005'], byCode['004'], byCode['003'], byCode['002'], ...outers]);

            // Fill from unused INNER/OUTER only if still < 5
            if (galleryImages.length < 5) {
              for (const p of goodPhotos) {
                if (!seen.has(p.code)) {
                  seen.add(p.code);
                  galleryImages.push(toUrl(p));
                  if (galleryImages.length >= 5) break;
                }
              }
            }

            // Store ALL images (OUTER + INNER + OPTION) for user to browse and swap
            var allGoodImages = [...outers, ...inners, ...options].map(p => toUrl(p));
          }
        }
      } catch (e) {}

      // Fallback: query gallery/carousel images from DOM
      if (galleryImages.length === 0) {
        try {
          document.querySelectorAll('[class*="photo"] img, [class*="gallery"] img, [class*="slide"] img, [class*="swiper"] img').forEach(img => {
            const src = img.src || img.dataset?.src || '';
            if (src && !galleryImages.includes(src)) galleryImages.push(src);
          });
        } catch (e) {}
      }

      // If we still have nothing, at least use the OG image
      if (galleryImages.length === 0 && imageUrl) {
        galleryImages = [imageUrl];
      }

      // --- OG description has year, mileage, fuel ---
      // Format: "연식:15년 11월 , 주행거리:105,291km, 연료:가솔린, 색상:검정색, 지역:경기 중고차"
      const ogDesc = document.querySelector('meta[property="og:description"]')?.content || '';

      let year = '';
      let mileage = '';
      let fuel = '';

      const yearMatch = ogDesc.match(/연식[:\s]*(\d+년\s*\d*월?)/);
      if (yearMatch) year = yearMatch[1].trim();

      const mileageMatch = ogDesc.match(/주행거리[:\s]*([\d,]+)\s*km/);
      if (mileageMatch) mileage = mileageMatch[1].replace(/,/g, '');

      const fuelMatch = ogDesc.match(/연료[:\s]*([^,]+)/);
      if (fuelMatch) fuel = fuelMatch[1].trim();

      // --- Price from rendered text ---
      // Price appears as "420만원" in the rendered page
      // Multiple prices exist (option prices like "79만원"), so find all and take the largest
      let priceKrw = 0;
      const priceMatches = bodyText.matchAll(/([\d,]+)만원/g);
      for (const m of priceMatches) {
        const val = parseInt(m[1].replace(/,/g, '')) * 10000;
        if (val > priceKrw) priceKrw = val;
      }

      // --- Year/month from rendered text ---
      // Format: "15/11식 (16년형)" or "21/01식"
      // Keep as YYYY/MM format
      const yearDetailMatch = bodyText.match(/(\d{2})\/(\d{2})식/);
      let yearDetail = '';
      if (yearDetailMatch) {
        const [, yy, mm] = yearDetailMatch;
        yearDetail = `20${yy}/${mm}`;
      }

      // --- Engine displacement from API record data or page ---
      // Will be enriched from intercepted API data

      return {
        modelName,
        imageUrl,
        year: yearDetail || year,
        mileage,
        fuel,
        priceKrw,
        galleryImages,
        allGoodImages: typeof allGoodImages !== 'undefined' ? allGoodImages : galleryImages,
      };
    });

    // Enrich with intercepted API record data
    let displacement = '';
    let maker = '';
    let model = '';
    if (recordData) {
      displacement = recordData.displacement || '';
      maker = recordData.maker || '';
      model = recordData.model || '';
    }

    // Use OG title (has full name with trim/tier) as primary, fallback to API
    // OG title: "SM5 노바   RE 경기" → already cleaned to "SM5 노바   RE"
    // API model: "SM5 노바" (shorter, no trim)
    let brand = maker;
    let modelDisplay = data.modelName || model;

    // If no brand from API, try splitting modelName
    if (!brand && modelDisplay) {
      const parts = modelDisplay.split(/\s+/);
      if (parts.length >= 2) {
        brand = parts[0];
        modelDisplay = parts.slice(1).join(' ');
      }
    }

    // If brand came from API but modelName has a fuller name, use OG-based model
    if (brand && data.modelName) {
      // Remove brand from OG modelName if it starts with it
      let fullModel = data.modelName;
      const brandKorean = Object.entries(brandMap).find(([k, v]) => v === translateBrand(brand));
      if (brandKorean && fullModel.startsWith(brandKorean[0])) {
        fullModel = fullModel.substring(brandKorean[0].length).trim();
      }
      // Use the longer one (OG has trim level)
      if (fullModel.length > (model || '').length) {
        modelDisplay = fullModel;
      }
    }

    // Translate Korean → English
    brand = translateBrand(brand);
    modelDisplay = translateModel(modelDisplay);

    // Format engine displacement
    let engine = 'н/д';
    if (displacement) {
      const cc = parseInt(displacement);
      if (cc > 0) engine = `${(cc / 1000).toFixed(1)}L`;
    }

    // Format mileage
    let mileageFormatted = 'н/д';
    if (data.mileage) {
      mileageFormatted = `${parseInt(data.mileage).toLocaleString('ru-RU')} км`;
    }

    return {
      carid,
      url: detailUrl,
      brand,
      model: modelDisplay,
      year: data.year || 'н/д',
      engine,
      fuel: translateFuel(data.fuel),
      mileage: mileageFormatted,
      priceKrw: data.priceKrw,
      imageUrl: data.imageUrl,
      images: data.galleryImages || [],
      allImages: data.allGoodImages || data.galleryImages || [],
    };
  } finally {
    await page.close();
  }
}

async function scrapeMultiple(urls) {
  const results = [];
  for (const url of urls) {
    try {
      console.log(`Scraping: ${url.trim()}`);
      const car = await scrapeCar(url.trim());
      console.log(`  -> ${car.brand} ${car.model}, ${car.priceKrw} KRW`);
      results.push({ success: true, data: car });
    } catch (err) {
      console.error(`  -> Error: ${err.message}`);
      results.push({ success: false, url, error: err.message });
    }
  }
  return results;
}

async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

module.exports = { scrapeCar, scrapeMultiple, closeBrowser, extractCarId, translateBrand, translateModel, translateFuel };
