const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const { scrapeCar } = require('../scraper');
const { scrapeKbCar } = require('../scraper-kb');
const { convertKrwToRub, formatRub } = require('../currency');

// Detect which scraper to use based on URL
function detectSite(url) {
  if (url.includes('encar.com')) return 'encar';
  if (url.includes('kbchachacha') || url.includes('kb-cha')) return 'kbcha';
  return null;
}

// POST /api/scrape - scrape multiple car URLs (Encar + kbChaChaCha)
router.post('/scrape', async (req, res) => {
  try {
    const { urls } = req.body;
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ error: 'Provide an array of car URLs' });
    }

    if (urls.length > 20) {
      return res.status(400).json({ error: 'Maximum 20 URLs per request' });
    }

    const results = [];
    for (const url of urls) {
      const trimmedUrl = url.trim();
      const site = detectSite(trimmedUrl);

      try {
        let car;
        if (site === 'encar') {
          console.log(`Scraping Encar: ${trimmedUrl}`);
          car = await scrapeCar(trimmedUrl);
        } else if (site === 'kbcha') {
          console.log(`Scraping kbChaChaCha: ${trimmedUrl}`);
          car = await scrapeKbCar(trimmedUrl);
        } else {
          throw new Error(`Unsupported site. Use encar.com or kbchachacha.com links.`);
        }
        console.log(`  -> ${car.brand} ${car.model}, ${car.priceKrw} KRW`);
        results.push({ success: true, data: car });
      } catch (err) {
        console.error(`  -> Error: ${err.message}`);
        results.push({ success: false, url: trimmedUrl, error: err.message });
      }
    }

    // Convert prices to RUB
    for (const result of results) {
      if (result.success && result.data.priceKrw) {
        const rub = await convertKrwToRub(result.data.priceKrw);
        result.data.priceRub = rub;
        result.data.priceRubFormatted = formatRub(rub);
      }
    }

    res.json({ results });
  } catch (err) {
    console.error('Scrape error:', err);
    res.status(500).json({ error: 'Scraping failed: ' + err.message });
  }
});

// GET /api/proxy-image?url=... - proxy car images to bypass CORS
router.get('/proxy-image', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': url.includes('kbchachacha') ? 'https://www.kbchachacha.com/' : 'https://fem.encar.com/',
      }
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Image fetch failed' });
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const buffer = Buffer.from(await response.arrayBuffer());

    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(buffer);
  } catch (err) {
    console.error('Proxy image error:', err);
    res.status(500).json({ error: 'Image proxy failed' });
  }
});

// GET /api/qr?url=... - generate QR code as PNG
router.get('/qr', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    const buffer = await QRCode.toBuffer(url, {
      width: 200,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' }
    });
    res.set('Content-Type', 'image/png');
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(buffer);
  } catch (err) {
    console.error('QR error:', err);
    res.status(500).json({ error: 'QR generation failed' });
  }
});

module.exports = router;
