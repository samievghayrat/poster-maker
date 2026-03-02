// Poster DOM builder and image export

const CARS_PER_PAGE = 4;

// Inline SVG icons
const TG_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="28" height="28"><defs><linearGradient id="tg-a" x1="120" y1="0" x2="120" y2="240" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2AABEE"/><stop offset="1" stop-color="#229ED9"/></linearGradient></defs><circle cx="120" cy="120" r="120" fill="url(#tg-a)"/><path d="M98 175c-3.9 0-3.2-1.5-4.6-5.2L82 132.2 170.4 78" fill="#C8DAEA"/><path d="M98 175c3 0 4.3-1.4 6-3l16-15.6-20-12" fill="#A9C9DD"/><path d="M100 144.4l48.4 35.7c5.5 3 9.5 1.5 10.9-5.1l19.7-92.8c2-8.1-3.1-11.7-8.4-9.3L55.6 114.2c-7.9 3.2-7.8 7.6-1.4 9.5l29.7 9.3L152 93c3.2-2 6.2-.9 3.8 1.3" fill="#fff"/></svg>`;

const WA_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="28" height="28"><circle cx="120" cy="120" r="120" fill="#25D366"/><path d="M175.2 64.6C162.8 52.2 146.4 45.2 129 45.2c-36 0-65.3 29.3-65.3 65.3 0 11.5 3 22.7 8.8 32.6L63.2 177l35.2-9.2c9.5 5.2 20.2 7.9 31.1 7.9h0c36 0 65.3-29.3 65.3-65.3-.1-17.5-6.9-33.8-19.6-46.2zM129 166.4c-9.8 0-19.3-2.6-27.6-7.6l-2-1.2-20.6 5.4 5.5-20.1-1.3-2.1c-5.4-8.6-8.3-18.6-8.3-28.8 0-29.9 24.4-54.3 54.4-54.3 14.5 0 28.1 5.7 38.4 15.9 10.2 10.3 15.8 23.9 15.8 38.4-.1 30-24.4 54.4-54.3 54.4zm29.8-40.7c-1.6-.8-9.6-4.7-11.1-5.3-1.5-.5-2.6-.8-3.7.8s-4.2 5.3-5.2 6.4c-1 1.1-1.9 1.2-3.5.4-1.6-.8-6.9-2.5-13.1-8.1-4.8-4.3-8.1-9.7-9.1-11.3-1-1.6-.1-2.5.7-3.3.8-.7 1.6-1.9 2.5-2.9.8-1 1.1-1.6 1.6-2.7.5-1.1.3-2-.1-2.9-.5-.8-3.7-8.9-5.1-12.2-1.3-3.2-2.7-2.8-3.7-2.8-1 0-2.1-.1-3.2-.1s-2.9.4-4.5 2c-1.5 1.6-5.9 5.8-5.9 14.1s6 16.3 6.9 17.4c.8 1.1 11.9 18.2 28.8 25.5 4 1.7 7.2 2.8 9.6 3.6 4 1.3 7.7 1.1 10.6.7 3.2-.5 9.6-3.9 10.9-7.7 1.4-3.8 1.4-7 1-7.7-.5-.8-1.6-1.2-3.2-2z" fill="#fff"/></svg>`;

const KR_FLAG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="36" height="24"><rect fill="#fff" width="900" height="600"/><circle cx="450" cy="300" r="150" fill="#C60C30"/><path d="M450 150a150 150 0 0 1 0 300 75 75 0 0 1 0-150 75 75 0 0 0 0-150z" fill="#003478"/><g transform="rotate(-56.3 450 300)"><g id="b3"><path stroke="#000" stroke-width="25" d="M-175 0h350" transform="translate(450 300) rotate(112.6) translate(0 -232)"/><path stroke="#000" stroke-width="25" d="M-175 0h350" transform="translate(450 300) rotate(112.6) translate(0 -275)"/><path stroke="#000" stroke-width="25" d="M-175 0h350" transform="translate(450 300) rotate(112.6) translate(0 -318)"/></g></g><g transform="rotate(56.3 450 300)"><path stroke="#000" stroke-width="25" d="M-175 0h350" transform="translate(450 300) rotate(-112.6) translate(0 -232)"/><path stroke="#000" stroke-width="25" d="M-175 0h350" transform="translate(450 300) rotate(-112.6) translate(0 -275)"/><path stroke="#000" stroke-width="25" d="M-175 0h350" transform="translate(450 300) rotate(-112.6) translate(0 -318)"/></g><g transform="translate(450 300)"><g transform="rotate(22.6)"><path stroke="#000" stroke-width="25" d="M-175 232h350"/><path stroke="#000" stroke-width="25" d="M-175 275h350"/><path stroke="#fff" stroke-width="25" d="M-50 275h100"/><path stroke="#000" stroke-width="25" d="M-175 318h350"/></g></g><g transform="translate(450 300)"><g transform="rotate(-22.6)"><path stroke="#000" stroke-width="25" d="M-175 -232h350"/><path stroke="#fff" stroke-width="25" d="M-50 -232h100"/><path stroke="#000" stroke-width="25" d="M-175 -275h350"/><path stroke="#000" stroke-width="25" d="M-175 -318h350"/><path stroke="#fff" stroke-width="25" d="M-50 -318h100"/></g></g></svg>`;

// Caveat font as data URL for html-to-image embedding
function getCaveatFontCSS() {
  if (typeof CAVEAT_FONT_BASE64 === 'undefined') return '';
  return `@font-face { font-family: 'Caveat'; font-style: normal; font-weight: 700; src: url(data:font/woff2;base64,${CAVEAT_FONT_BASE64}) format('woff2'); }`;
}

// Fetch image as data URL (for html-to-image compatibility)
async function fetchAsDataUrl(url) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    return '';
  }
}

async function buildPosterPage(cars, opts, pageNum, totalPages) {
  const poster = document.createElement('div');
  poster.className = 'poster';

  // Pre-fetch QR codes as data URLs for html-to-image compatibility
  const tgQrDataUrl = await fetchAsDataUrl(`/api/qr?url=${encodeURIComponent(opts.tgUrl)}`);
  const waQrDataUrl = await fetchAsDataUrl(`/api/qr?url=${encodeURIComponent(opts.waUrl)}`);

  // Pre-fetch car images as data URLs
  const carImageDataUrls = await Promise.all(
    cars.map(car => car.imageUrl
      ? fetchAsDataUrl(`/api/proxy-image?url=${encodeURIComponent(car.imageUrl)}`)
      : Promise.resolve('')
    )
  );

  poster.innerHTML = `
    <div class="poster-header">
      <div class="poster-header-left">
        <div class="poster-header-subtitle">${KR_FLAG_SVG} ${escapeHtml(opts.subtitle)}</div>
        <h2>${escapeHtml(opts.title)}</h2>
        <div class="poster-brand">GHAYRAT-KOREA  +82-10-9922-1601</div>
      </div>
      <div class="poster-header-right">
        <div class="poster-date">${escapeHtml(opts.date)}</div>
        <div class="poster-page">${pageNum}/${totalPages}</div>
      </div>
    </div>
    <div class="poster-body"></div>
  `;

  const body = poster.querySelector('.poster-body');

  // Contact labels for dividers - alternating TG and WA, positioned on top-right of divider
  const contactLabels = [
    `<div class="divider-contact-label">${TG_ICON_SVG} @GHAYRAT_KOREA  |  +82-10-9922-1601</div>`,
    `<div class="divider-contact-label">${WA_ICON_SVG} WhatsApp  |  +82-10-9922-1601</div>`,
    `<div class="divider-contact-label">${TG_ICON_SVG} @GHAYRAT_KOREA  |  +82-10-9922-1601</div>`,
  ];

  cars.forEach((car, idx) => {
    // Add divider with contact label on right side
    if (idx > 0) {
      const dividerWrap = document.createElement('div');
      dividerWrap.className = 'car-divider-wrap';
      dividerWrap.innerHTML = `
        <div class="car-divider-line"></div>
        ${idx <= contactLabels.length ? contactLabels[idx - 1] : ''}
        <div class="car-divider-spacer"></div>
      `;
      body.appendChild(dividerWrap);
    }

    const entry = document.createElement('div');
    entry.className = 'car-entry';

    const carImgDataUrl = carImageDataUrls[idx];

    const engineFuel = car.engine !== 'н/д'
      ? `${car.engine} (${car.fuel})`
      : car.fuel;

    entry.innerHTML = `
      <div class="car-image-wrap">
        ${carImgDataUrl
          ? `<img src="${carImgDataUrl}" alt="${escapeHtml(car.brand + ' ' + car.model)}">`
          : '<span class="no-image">Нет фото</span>'}
      </div>
      <div class="car-details">
        <div class="car-name">
          <span class="brand-text">${escapeHtml(car.brand)}</span>
          <span class="model-text">${escapeHtml(car.model)}</span>
        </div>
        <div class="car-specs">
          <div class="spec-item">
            <span class="spec-label">год</span>
            <span class="spec-value">${escapeHtml(car.year)}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">объем</span>
            <span class="spec-value">${escapeHtml(engineFuel)}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">пробег</span>
            <span class="spec-value">${escapeHtml(car.mileage)}</span>
          </div>
        </div>
        <div class="car-price-row">
          <span class="car-price-label">${formatPriceLabel(opts.priceLabel)}</span>
          <span class="car-price">${formatPrice(car.price)}</span>
        </div>
      </div>
    `;

    body.appendChild(entry);
  });

  return poster;
}

async function buildCarDetailPage(car, opts, pageNum, totalPages) {
  const page = document.createElement('div');
  page.className = 'detail-page';

  // Pick up to 5 images from car.images, fall back to main imageUrl
  const imgs = (car.images && car.images.length > 0) ? car.images : (car.imageUrl ? [car.imageUrl] : []);
  const slots = [];
  for (let i = 0; i < 5; i++) {
    slots.push(imgs[i] || '');
  }

  // Pre-fetch all images as data URLs via proxy
  const dataUrls = await Promise.all(
    slots.map(url => url
      ? fetchAsDataUrl(`/api/proxy-image?url=${encodeURIComponent(url)}`)
      : Promise.resolve('')
    )
  );

  const imgTag = (dataUrl, cls) => dataUrl
    ? `<img class="${cls}" src="${dataUrl}" alt="">`
    : `<div class="${cls} detail-placeholder">Нет фото</div>`;

  const engineFuel = car.engine !== 'н/д'
    ? `${car.engine} ${car.fuel}`
    : car.fuel;

  page.innerHTML = `
    <div class="detail-images-grid">
      <div class="detail-hero">${imgTag(dataUrls[0], 'detail-img')}</div>
      <div class="detail-row">
        <div class="detail-cell">${imgTag(dataUrls[1], 'detail-img')}</div>
        <div class="detail-cell">${imgTag(dataUrls[2], 'detail-img')}</div>
      </div>
      <div class="detail-row">
        <div class="detail-cell">${imgTag(dataUrls[3], 'detail-img')}</div>
        <div class="detail-cell">${imgTag(dataUrls[4], 'detail-img')}</div>
      </div>
    </div>
    <div class="detail-center-overlay">
      <div class="detail-price-pill">${formatPrice(car.price)}</div>
      <div class="detail-info-badge">
        <div class="detail-info-name">${escapeHtml(car.brand)} ${escapeHtml(car.model)}</div>
        <div class="detail-info-specs">${escapeHtml(car.year)} | ${escapeHtml(engineFuel)} | ${escapeHtml(car.mileage)}</div>
      </div>
    </div>
    <div class="detail-logo-circle">
      <span>GHAYRAT</span>
      <span>KOREA</span>
    </div>
    <div class="detail-page-num">${pageNum}/${totalPages}</div>
  `;

  return page;
}

async function buildPosters(cars, opts, startPage) {
  const posterPageCount = Math.ceil(cars.length / CARS_PER_PAGE);
  const totalPages = posterPageCount + cars.length + (startPage - 1);

  const posterPages = [];
  for (let i = 0; i < cars.length; i += CARS_PER_PAGE) {
    const pageCars = cars.slice(i, i + CARS_PER_PAGE);
    const pageNum = Math.floor(i / CARS_PER_PAGE) + startPage;
    posterPages.push(await buildPosterPage(pageCars, opts, pageNum, totalPages));
  }

  const detailPages = [];
  for (let i = 0; i < cars.length; i++) {
    const pageNum = posterPageCount + i + startPage;
    detailPages.push(await buildCarDetailPage(cars[i], opts, pageNum, totalPages));
  }

  return { posterPages, detailPages };
}

async function exportPosterToPng(posterEl) {
  // All images should already be data URLs, but wait just in case
  const images = posterEl.querySelectorAll('img');
  await Promise.all(Array.from(images).map(img => {
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });
  }));

  // Build font embed CSS with Caveat as base64 data URL
  const fontCSS = getCaveatFontCSS();

  return htmlToImage.toPng(posterEl, {
    width: 1080,
    height: 1350,
    pixelRatio: 2,
    backgroundColor: '#f2f2f2',
    fontEmbedCSS: fontCSS,
  });
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatPrice(price) {
  if (!price) return 'По запросу';
  const escaped = escapeHtml(price);
  // If it's "По запросу" or similar text without numbers, return as-is
  if (!/\d/.test(escaped)) return escaped;
  // If it already has ₽, return as-is
  if (escaped.includes('₽')) return escaped;
  // Add ₽ sign at the end
  return escaped + ' ₽';
}

function formatPriceLabel(label) {
  const escaped = escapeHtml(label);
  const words = escaped.split(' ');
  if (words.length > 3) {
    const lastWord = words.pop();
    return words.join(' ') + '<br>' + lastWord;
  }
  return escaped;
}
