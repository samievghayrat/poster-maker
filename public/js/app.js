// Form handling and API calls

const urlsInput = document.getElementById('urls');
const scrapeBtn = document.getElementById('scrapeBtn');
const posterTitleInput = document.getElementById('posterTitle');
const posterSubtitleInput = document.getElementById('posterSubtitle');
const posterDateInput = document.getElementById('posterDate');
const priceLabelInput = document.getElementById('priceLabel');
const pageNumInput = document.getElementById('pageNum');
const generateBtn = document.getElementById('generateBtn');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const editSection = document.getElementById('editSection');
const carEditors = document.getElementById('carEditors');
const posterSection = document.getElementById('posterSection');
const posterContainer = document.getElementById('posterContainer');
const downloadAllBtn = document.getElementById('downloadAllBtn');

let scrapedCars = [];
let currentPosters = [];

// Set today's date
const today = new Date();
posterDateInput.value = today.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Step 1: Scrape URLs
scrapeBtn.addEventListener('click', handleScrape);

async function handleScrape() {
  const rawText = urlsInput.value.trim();
  if (!rawText) {
    showError('Вставьте хотя бы одну ссылку Encar.com');
    return;
  }

  const urls = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  for (const url of urls) {
    if (!url.includes('encar.com') && !url.includes('kbchachacha') && !url.includes('kb-cha')) {
      showError(`Невалидная ссылка: ${url}. Используйте encar.com или kbchachacha.com`);
      return;
    }
  }

  hideError();
  showLoading();
  scrapeBtn.disabled = true;

  try {
    const response = await fetch('/api/scrape', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${response.status}`);
    }

    const { results } = await response.json();
    const cars = results.filter(r => r.success).map(r => r.data);
    const failed = results.filter(r => !r.success);

    if (cars.length === 0) throw new Error('Не удалось загрузить данные ни по одной ссылке');
    if (failed.length > 0) showError(`Не удалось загрузить ${failed.length} из ${results.length} ссылок`);

    scrapedCars = cars;
    showEditSection(cars);
  } catch (err) {
    showError(err.message);
  } finally {
    hideLoading();
    scrapeBtn.disabled = false;
  }
}

// Show editable car cards
function showEditSection(cars) {
  carEditors.innerHTML = '';

  cars.forEach((car, idx) => {
    const card = document.createElement('div');
    card.className = 'car-editor';
    card.innerHTML = `
      <div class="car-editor-header">Авто ${idx + 1}</div>
      <div class="car-editor-body">
        <div class="car-editor-thumb">
          ${car.imageUrl ? `<img src="/api/proxy-image?url=${encodeURIComponent(car.imageUrl)}" alt="">` : '<span>Нет фото</span>'}
        </div>
        <div class="car-editor-fields">
          <div class="form-row">
            <div class="form-group">
              <label>Марка:</label>
              <input type="text" data-car="${idx}" data-field="brand" value="${escapeAttr(car.brand)}">
            </div>
            <div class="form-group">
              <label>Модель:</label>
              <input type="text" data-car="${idx}" data-field="model" value="${escapeAttr(car.model)}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Год:</label>
              <input type="text" data-car="${idx}" data-field="year" value="${escapeAttr(car.year)}">
            </div>
            <div class="form-group">
              <label>Объём:</label>
              <input type="text" data-car="${idx}" data-field="engine" value="${escapeAttr(car.engine)}">
            </div>
            <div class="form-group">
              <label>Топливо:</label>
              <input type="text" data-car="${idx}" data-field="fuel" value="${escapeAttr(car.fuel)}">
            </div>
            <div class="form-group">
              <label>Пробег:</label>
              <input type="text" data-car="${idx}" data-field="mileage" value="${escapeAttr(car.mileage)}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Цена (напишите сами):</label>
              <input type="text" data-car="${idx}" data-field="price" placeholder="3.500.000 ₽" value="">
            </div>
          </div>
        </div>
      </div>
    `;
    carEditors.appendChild(card);
  });

  editSection.classList.remove('hidden');
  editSection.scrollIntoView({ behavior: 'smooth' });
}

// Step 2: Generate poster from edited data
generateBtn.addEventListener('click', handleGenerate);

async function handleGenerate() {
  const cars = collectEditedCars();
  if (cars.length === 0) return;

  const title = posterTitleInput.value.trim() || 'ПОДБОРКА АВТО';
  const subtitle = posterSubtitleInput.value.trim();
  const date = posterDateInput.value.trim();
  const priceLabel = priceLabelInput.value.trim();
  const startPage = parseInt(pageNumInput.value) || 1;

  const tgUrl = document.getElementById('tgUrl').value.trim();
  const waUrl = document.getElementById('waUrl').value.trim();

  generateBtn.disabled = true;
  generateBtn.textContent = 'Создание постера...';

  try {
    const { posterPages, detailPages } = await buildPosters(cars, { title, subtitle, date, priceLabel, tgUrl, waUrl }, startPage);
    renderPosters(posterPages, detailPages);
  } catch (err) {
    showError('Ошибка создания постера: ' + err.message);
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = 'Создать постер';
  }
}

function collectEditedCars() {
  return scrapedCars.map((car, idx) => {
    const get = (field) => {
      const input = document.querySelector(`[data-car="${idx}"][data-field="${field}"]`);
      return input ? input.value.trim() : '';
    };
    return {
      brand: get('brand') || car.brand,
      model: get('model') || car.model,
      year: get('year') || car.year,
      engine: get('engine') || car.engine,
      fuel: get('fuel') || car.fuel,
      mileage: get('mileage') || car.mileage,
      price: get('price') || 'По запросу',
      imageUrl: car.imageUrl,
      images: car.images || [],
    };
  });
}

function renderPosters(posterPages, detailPages) {
  posterContainer.innerHTML = '';
  currentPosters = [];

  let globalIdx = 0;

  posterPages.forEach((poster, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'poster-page-wrapper';

    const label = document.createElement('div');
    label.className = 'page-label';
    label.textContent = `Страница ${idx + 1}`;
    wrapper.appendChild(label);
    wrapper.appendChild(poster);

    const pageIdx = globalIdx + 1;
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn-download';
    downloadBtn.textContent = `Скачать страницу ${pageIdx}`;
    downloadBtn.addEventListener('click', () => downloadPage(poster, pageIdx));
    wrapper.appendChild(downloadBtn);

    posterContainer.appendChild(wrapper);
    currentPosters.push(poster);
    globalIdx++;
  });

  detailPages.forEach((detail, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'poster-page-wrapper';

    const label = document.createElement('div');
    label.className = 'page-label';
    label.textContent = `Карточка авто ${idx + 1}`;
    wrapper.appendChild(label);
    wrapper.appendChild(detail);

    const pageIdx = globalIdx + 1;
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn-download';
    downloadBtn.textContent = `Скачать карточку ${idx + 1}`;
    downloadBtn.addEventListener('click', () => downloadPage(detail, pageIdx));
    wrapper.appendChild(downloadBtn);

    posterContainer.appendChild(wrapper);
    currentPosters.push(detail);
    globalIdx++;
  });

  posterSection.classList.remove('hidden');
  posterSection.scrollIntoView({ behavior: 'smooth' });
}

async function downloadPage(posterEl, pageNum) {
  try {
    const dataUrl = await exportPosterToPng(posterEl);
    downloadDataUrl(dataUrl, `ghayrat-korea-poster-page-${pageNum}.png`);
  } catch (err) {
    showError('Ошибка экспорта: ' + err.message);
  }
}

async function downloadAll() {
  for (let i = 0; i < currentPosters.length; i++) {
    try {
      const dataUrl = await exportPosterToPng(currentPosters[i]);
      downloadDataUrl(dataUrl, `ghayrat-korea-poster-page-${i + 1}.png`);
      await new Promise(r => setTimeout(r, 500));
    } catch (err) {
      showError(`Ошибка экспорта страницы ${i + 1}: ` + err.message);
    }
  }
}

downloadAllBtn.addEventListener('click', downloadAll);
const downloadAllBtnBottom = document.getElementById('downloadAllBtnBottom');
if (downloadAllBtnBottom) downloadAllBtnBottom.addEventListener('click', downloadAll);

function showLoading() { loadingEl.classList.remove('hidden'); }
function hideLoading() { loadingEl.classList.add('hidden'); }
function showError(msg) { errorEl.textContent = msg; errorEl.classList.remove('hidden'); }
function hideError() { errorEl.classList.add('hidden'); }

function escapeAttr(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
