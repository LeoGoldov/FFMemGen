/* ==========================================================
   script.js — Генератор мемов
   - Регулируемый холст (ползунок 300–1000px)
   - Произвольные текстовые надписи с перетаскиванием
   - Кадрирование изображения: зум + перетаскивание
   ========================================================== */

// ----- Состояние приложения -----
const state = {
  currentImage: null,           // Загруженное/шаблонное изображение (Image)
  texts: [],                    // Массив текстовых блоков
  canvasSize: 600,              // Текущий размер холста
  dragIndex: -1,                // Индекс перетаскиваемого текста (-1 = не тащим)
  dragOffsetX: 0,               // Смещение курсора от X текста
  dragOffsetY: 0,               // Смещение курсора от Y текста
  // Параметры кадрирования
  imgOffsetX: 0,                // Смещение изображения по X
  imgOffsetY: 0,                // Смещение изображения по Y
  imgScale: 1.0,                // Масштаб изображения
  isDraggingImage: false,       // Флаг: перетаскиваем картинку
  dragImgStartX: 0,             // Начальная X мыши при перетаскивании картинки
  dragImgStartY: 0,             // Начальная Y мыши при перетаскивании картинки
  dragImgOrigOffsetX: 0,        // Исходное смещение X
  dragImgOrigOffsetY: 0,        // Исходное смещение Y
};

// ----- Элементы DOM -----
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const imageUpload = document.getElementById('imageUpload');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const templateBtns = document.querySelectorAll('.template-btn');
const textsList = document.getElementById('textsList');
const addTextBtn = document.getElementById('addTextBtn');
const canvasSizeInput = document.getElementById('canvasSize');
const sizeLabel = document.getElementById('sizeLabel');
const cropControls = document.getElementById('cropControls');
const imageZoomInput = document.getElementById('imageZoom');
const zoomLabel = document.getElementById('zoomLabel');

// ==========================================================
//  УПРАВЛЕНИЕ РАЗМЕРОМ ХОЛСТА
// ==========================================================

function setCanvasSize(newSize) {
  state.canvasSize = newSize;
  canvas.width = newSize;
  canvas.height = newSize;
  canvasSizeInput.value = newSize;
  sizeLabel.textContent = newSize;
  renderMeme();
}

// ==========================================================
//  ОТРИСОВКА
// ==========================================================

function renderMeme() {
  const size = state.canvasSize;
  ctx.clearRect(0, 0, size, size);

  // --- Рисуем фоновое изображение с кадрированием ---
  if (state.currentImage) {
    const img = state.currentImage;
    const scale = state.imgScale;

    // Размер изображения в пикселях холста с учётом масштаба
    const drawW = img.width * scale;
    const drawH = img.height * scale;

    // Рисуем со смещением (кадрирование)
    ctx.drawImage(img, state.imgOffsetX, state.imgOffsetY, drawW, drawH);
  } else {
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#888';
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Загрузите картинку или выберите шаблон', size / 2, size / 2);
  }

  // --- Рисуем все текстовые блоки ---
  for (let i = 0; i < state.texts.length; i++) {
    const t = state.texts[i];
    if (!t.text) continue;

    ctx.font = `bold ${t.fontSize}px Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = '#000';
    ctx.lineWidth = Math.max(3, t.fontSize / 12);
    ctx.lineJoin = 'round';
    ctx.strokeText(t.text, t.x, t.y);

    ctx.fillStyle = '#fff';
    ctx.fillText(t.text, t.x, t.y);
  }
}

// ==========================================================
//  УПРАВЛЕНИЕ ТЕКСТОВЫМИ БЛОКАМИ
// ==========================================================

function addText() {
  const size = state.canvasSize;
  state.texts.push({
    id: Date.now() + Math.random(),
    text: 'НОВЫЙ ТЕКСТ',
    x: size / 2,
    y: size / 2,
    fontSize: 48,
  });
  renderTextsList();
  renderMeme();
}

function updateTextValue(id, value) {
  const block = state.texts.find(t => t.id === id);
  if (block) {
    block.text = value.toUpperCase();
    renderMeme();
  }
}

function updateFontSize(id, value) {
  const block = state.texts.find(t => t.id === id);
  if (block) {
    block.fontSize = Math.max(12, Math.min(200, parseInt(value, 10) || 48));
    renderMeme();
  }
}

function deleteText(id) {
  state.texts = state.texts.filter(t => t.id !== id);
  renderTextsList();
  renderMeme();
}

// ==========================================================
//  ОТРИСОВКА СПИСКА НАДПИСЕЙ
// ==========================================================

function renderTextsList() {
  textsList.innerHTML = '';

  if (state.texts.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'color: #666; font-size: 0.85rem; padding: 8px 0; text-align: center;';
    empty.textContent = 'Нет надписей. Нажмите "+ Добавить"';
    textsList.appendChild(empty);
    return;
  }

  state.texts.forEach((t, index) => {
    const item = document.createElement('div');
    item.className = 'text-item';
    item.dataset.index = index;

    const top = document.createElement('div');
    top.className = 'text-item-top';

    const label = document.createElement('span');
    label.className = 'text-item-label';
    label.textContent = `Надпись #${index + 1}`;

    const delBtn = document.createElement('button');
    delBtn.className = 'text-item-delete';
    delBtn.textContent = '✕';
    delBtn.title = 'Удалить надпись';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteText(t.id);
    });

    top.appendChild(label);
    top.appendChild(delBtn);

    const row = document.createElement('div');
    row.className = 'text-item-row';

    const textInput = document.createElement('input');
    textInput.type = 'text';
    textInput.className = 'text-input';
    textInput.value = t.text;
    textInput.placeholder = 'Текст надписи...';
    textInput.addEventListener('input', () => {
      updateTextValue(t.id, textInput.value);
    });

    const fontSizeInput = document.createElement('input');
    fontSizeInput.type = 'number';
    fontSizeInput.value = t.fontSize;
    fontSizeInput.min = 12;
    fontSizeInput.max = 200;
    fontSizeInput.title = 'Размер шрифта';
    fontSizeInput.addEventListener('input', () => {
      updateFontSize(t.id, fontSizeInput.value);
    });

    row.appendChild(textInput);
    row.appendChild(fontSizeInput);

    item.appendChild(top);
    item.appendChild(row);

    textsList.appendChild(item);
  });
}

// ==========================================================
//  ЗАГРУЗКА ИЗОБРАЖЕНИЙ
// ==========================================================

/** Сбрасывает параметры кадрирования при загрузке новой картинки */
function resetCrop() {
  state.imgOffsetX = 0;
  state.imgOffsetY = 0;
  state.imgScale = 1.0;
  imageZoomInput.value = 1.0;
  zoomLabel.textContent = '1.0';
}

/** Показывает/скрывает блок кадрирования */
function updateCropControlsVisibility() {
  cropControls.style.display = state.currentImage ? 'block' : 'none';
}

function loadImageFromFile(file) {
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      state.currentImage = img;
      resetCrop();
      updateCropControlsVisibility();
      renderMeme();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function createTemplateCanvas(bgColor, label) {
  const offscreen = document.createElement('canvas');
  offscreen.width = state.canvasSize;
  offscreen.height = state.canvasSize;
  const offCtx = offscreen.getContext('2d');

  offCtx.fillStyle = bgColor;
  offCtx.fillRect(0, 0, offscreen.width, offscreen.height);

  offCtx.fillStyle = '#ffffff';
  offCtx.font = 'bold 26px sans-serif';
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.fillText(label, offscreen.width / 2, offscreen.height / 2);

  return offscreen;
}

function loadTemplate(index) {
  const templates = [
    { bg: '#e74c3c', label: 'Distracted\nBoyfriend' },
    { bg: '#3498db', label: 'Drake\nHotline Bling' },
    { bg: '#2ecc71', label: 'Two Panel\nJoke' },
    { bg: '#9b59b6', label: 'Classic\nMeme' },
  ];
  if (index < 0 || index >= templates.length) return;

  const tpl = templates[index];
  const tplCanvas = createTemplateCanvas(tpl.bg, tpl.label);

  const img = new Image();
  img.onload = () => {
    state.currentImage = img;
    resetCrop();
    updateCropControlsVisibility();
    renderMeme();
  };
  img.src = tplCanvas.toDataURL();
}

// ==========================================================
//  ПЕРЕТАСКИВАНИЕ ТЕКСТА И КАРТИНКИ
// ==========================================================

function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  let clientX, clientY;
  if (e.touches) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
    e.preventDefault();
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }

  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

function hitTestText(cx, cy) {
  for (let i = state.texts.length - 1; i >= 0; i--) {
    const t = state.texts[i];
    if (!t.text) continue;

    ctx.font = `bold ${t.fontSize}px Impact, sans-serif`;
    const metrics = ctx.measureText(t.text);
    const textWidth = metrics.width;
    const textHeight = t.fontSize * 0.7;

    const halfW = textWidth / 2 + 10;
    const halfH = textHeight / 2 + 10;

    if (
      cx >= t.x - halfW &&
      cx <= t.x + halfW &&
      cy >= t.y - halfH &&
      cy <= t.y + halfH
    ) {
      return i;
    }
  }
  return -1;
}

/** Проверяет, попал ли курсор в область изображения (не в текст) */
function hitTestImage(cx, cy) {
  // Если нет картинки или курсор над текстом — не перетаскиваем картинку
  if (!state.currentImage) return false;
  return true;
}

// --- Универсальный обработчик начала перетаскивания ---
function handlePointerDown(e) {
  const coords = getCanvasCoords(e);
  const hit = hitTestText(coords.x, coords.y);

  if (hit !== -1) {
    // Начали перетаскивать текст
    state.dragIndex = hit;
    state.isDraggingImage = false;
    const t = state.texts[hit];
    state.dragOffsetX = coords.x - t.x;
    state.dragOffsetY = coords.y - t.y;

    document.querySelectorAll('.text-item').forEach((el, i) => {
      el.classList.toggle('active', i === hit);
    });
  } else if (state.currentImage) {
    // Начали перетаскивать картинку
    state.isDraggingImage = true;
    state.dragIndex = -1;
    state.dragImgStartX = coords.x;
    state.dragImgStartY = coords.y;
    state.dragImgOrigOffsetX = state.imgOffsetX;
    state.dragImgOrigOffsetY = state.imgOffsetY;

    document.querySelectorAll('.text-item').forEach(el => el.classList.remove('active'));
  }
}

function handlePointerMove(e) {
  const coords = getCanvasCoords(e);

  if (state.dragIndex !== -1) {
    // Перетаскивание текста
    const t = state.texts[state.dragIndex];
    t.x = Math.round(coords.x - state.dragOffsetX);
    t.y = Math.round(coords.y - state.dragOffsetY);
    renderMeme();
  } else if (state.isDraggingImage) {
    // Перетаскивание картинки
    const dx = coords.x - state.dragImgStartX;
    const dy = coords.y - state.dragImgStartY;
    state.imgOffsetX = state.dragImgOrigOffsetX + dx;
    state.imgOffsetY = state.dragImgOrigOffsetY + dy;
    renderMeme();
  }
}

function handlePointerUp() {
  state.dragIndex = -1;
  state.isDraggingImage = false;
}

// --- Мышь ---
canvas.addEventListener('mousedown', handlePointerDown);
canvas.addEventListener('mousemove', handlePointerMove);
canvas.addEventListener('mouseup', handlePointerUp);
canvas.addEventListener('mouseleave', handlePointerUp);

// --- Тач ---
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  handlePointerDown(e);
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  handlePointerMove(e);
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
  e.preventDefault();
  handlePointerUp();
}, { passive: false });

// ==========================================================
//  ОБРАБОТЧИКИ СОБЫТИЙ
// ==========================================================

imageUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    loadImageFromFile(file);
  }
  imageUpload.value = '';
});

templateBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const index = parseInt(btn.dataset.template, 10);
    loadTemplate(index);
  });
});

addTextBtn.addEventListener('click', addText);

// Зум изображения
imageZoomInput.addEventListener('input', () => {
  const newScale = parseFloat(imageZoomInput.value);
  state.imgScale = newScale;
  zoomLabel.textContent = newScale.toFixed(2);
  renderMeme();
});

canvasSizeInput.addEventListener('input', () => {
  const newSize = parseInt(canvasSizeInput.value, 10);
  const scale = newSize / state.canvasSize;

  // Масштабируем координаты текстов
  state.texts.forEach(t => {
    t.x = Math.round(t.x * scale);
    t.y = Math.round(t.y * scale);
    t.fontSize = Math.round(t.fontSize * scale);
  });

  // Масштабируем смещение картинки
  state.imgOffsetX = Math.round(state.imgOffsetX * scale);
  state.imgOffsetY = Math.round(state.imgOffsetY * scale);

  setCanvasSize(newSize);
});

resetBtn.addEventListener('click', () => {
  state.texts = [];
  renderTextsList();
  renderMeme();
});

downloadBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'meme.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// ==========================================================
//  ИНИЦИАЛИЗАЦИЯ
// ==========================================================

setCanvasSize(600);
updateCropControlsVisibility();
renderTextsList();
addText();
