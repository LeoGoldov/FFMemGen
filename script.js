/* ==========================================================

   script.js — Генератор мемов
   - Регулируемый холст (ползунок 300–1000px)
   - Произвольные текстовые надписи с перетаскиванием
   - Массив текстовых блоков: текст, x, y, fontSize
   ========================================================== */

// ----- Состояние приложения -----
const state = {
  currentImage: null,           // Загруженное/шаблонное изображение (Image)
  texts: [],                    // Массив текстовых блоков
  canvasSize: 600,              // Текущий размер холста
  dragIndex: -1,                // Индекс перетаскиваемого текста (-1 = не тащим)
  dragOffsetX: 0,               // Смещение курсора от X текста
  dragOffsetY: 0,               // Смещение курсора от Y текста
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

// ==========================================================
//  УПРАВЛЕНИЕ РАЗМЕРОМ ХОЛСТА
// ==========================================================

/**
 * Изменяет размер холста (с сохранением содержимого через масштабирование).
 * @param {number} newSize - новый размер в пикселях (ширина = высота)
 */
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

/**
 * Главная функция отрисовки: фон + все текстовые блоки.
 */
function renderMeme() {
  const size = state.canvasSize;
  ctx.clearRect(0, 0, size, size);

  // --- Рисуем фоновое изображение ---
  if (state.currentImage) {
    ctx.drawImage(state.currentImage, 0, 0, size, size);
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

    // Обводка
    ctx.strokeStyle = '#000';
    ctx.lineWidth = Math.max(3, t.fontSize / 12);
    ctx.lineJoin = 'round';
    ctx.strokeText(t.text, t.x, t.y);

    // Заливка
    ctx.fillStyle = '#fff';
    ctx.fillText(t.text, t.x, t.y);
  }
}

// ==========================================================
//  УПРАВЛЕНИЕ ТЕКСТОВЫМИ БЛОКАМИ
// ==========================================================

/**
 * Создаёт новый текстовый блок по центру холста.
 */
function addText() {
  const size = state.canvasSize;
  state.texts.push({
    id: Date.now() + Math.random(),   // Уникальный ID для key
    text: 'НОВЫЙ ТЕКСТ',
    x: size / 2,
    y: size / 2,
    fontSize: 48,
  });
  renderTextsList();
  renderMeme();
}

/**
 * Обновляет поле текста у блока.
 */
function updateTextValue(id, value) {
  const block = state.texts.find(t => t.id === id);
  if (block) {
    block.text = value.toUpperCase();
    renderMeme();
  }
}

/**
 * Обновляет размер шрифта у блока.
 */
function updateFontSize(id, value) {
  const block = state.texts.find(t => t.id === id);
  if (block) {
    block.fontSize = Math.max(12, Math.min(200, parseInt(value, 10) || 48));
    renderMeme();
  }
}

/**
 * Удаляет текстовый блок по ID.
 */
function deleteText(id) {
  state.texts = state.texts.filter(t => t.id !== id);
  renderTextsList();
  renderMeme();
}

// ==========================================================
//  ОТРИСОВКА СПИСКА НАДПИСЕЙ В ПАНЕЛИ
// ==========================================================

/**
 * Перестраивает DOM-список карточек текстовых блоков.
 */
function renderTextsList() {
  // Очищаем список
  textsList.innerHTML = '';

  if (state.texts.length === 0) {
    // Пустое состояние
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

    // Верхняя строка: номер + кнопка удаления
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

    // Строка: поле ввода текста + размер шрифта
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

/**
 * Загружает изображение из File-объекта.
 */
function loadImageFromFile(file) {
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      state.currentImage = img;
      renderMeme();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/**
 * Создаёт canvas-шаблон с цветным фоном и текстом-подсказкой.
 */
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

/**
 * Загружает шаблон по индексу.
 */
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
    renderMeme();
  };
  img.src = tplCanvas.toDataURL();
}

// ==========================================================
//  ПЕРЕТАСКИВАНИЕ ТЕКСТА МЫШЬЮ / ПАЛЬЦЕМ
// ==========================================================

/**
 * Возвращает координаты события относительно canvas.
 */
function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;   // Соотношение логических и CSS-пикселей
  const scaleY = canvas.height / rect.height;

  let clientX, clientY;
  if (e.touches) {
    // Тач-событие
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

/**
 * Ищет текстовый блок под указанными координатами.
 * Возвращает индекс или -1.
 */
function hitTestText(cx, cy) {
  // Идём с конца, чтобы верхний в списке был "ближе"
  for (let i = state.texts.length - 1; i >= 0; i--) {
    const t = state.texts[i];
    if (!t.text) continue;

    ctx.font = `bold ${t.fontSize}px Impact, sans-serif`;
    const metrics = ctx.measureText(t.text);
    const textWidth = metrics.width;
    const textHeight = t.fontSize * 0.7; // Примерная высота

    // Приблизительный bounding box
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

// --- Обработчики мыши ---
canvas.addEventListener('mousedown', (e) => {
  const coords = getCanvasCoords(e);
  const hit = hitTestText(coords.x, coords.y);

  if (hit !== -1) {
    state.dragIndex = hit;
    const t = state.texts[hit];
    state.dragOffsetX = coords.x - t.x;
    state.dragOffsetY = coords.y - t.y;

    // Подсветка активной карточки
    document.querySelectorAll('.text-item').forEach((el, i) => {
      el.classList.toggle('active', i === hit);
    });
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (state.dragIndex === -1) return;
  const coords = getCanvasCoords(e);
  const t = state.texts[state.dragIndex];
  t.x = Math.round(coords.x - state.dragOffsetX);
  t.y = Math.round(coords.y - state.dragOffsetY);
  renderMeme();
});

canvas.addEventListener('mouseup', () => {
  state.dragIndex = -1;
});

canvas.addEventListener('mouseleave', () => {
  state.dragIndex = -1;
});

// --- Обработчики тач-событий ---
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const coords = getCanvasCoords(e);
  const hit = hitTestText(coords.x, coords.y);

  if (hit !== -1) {
    state.dragIndex = hit;
    const t = state.texts[hit];
    state.dragOffsetX = coords.x - t.x;
    state.dragOffsetY = coords.y - t.y;

    document.querySelectorAll('.text-item').forEach((el, i) => {
      el.classList.toggle('active', i === hit);
    });
  }
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (state.dragIndex === -1) return;
  const coords = getCanvasCoords(e);
  const t = state.texts[state.dragIndex];
  t.x = Math.round(coords.x - state.dragOffsetX);
  t.y = Math.round(coords.y - state.dragOffsetY);
  renderMeme();
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
  e.preventDefault();
  state.dragIndex = -1;
}, { passive: false });

// ==========================================================
//  ОБРАБОТЧИКИ СОБЫТИЙ
// ==========================================================

// Загрузка своей картинки
imageUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    loadImageFromFile(file);
  }
  imageUpload.value = '';
});

// Выбор шаблона
templateBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const index = parseInt(btn.dataset.template, 10);
    loadTemplate(index);
  });
});

// Добавление новой надписи
addTextBtn.addEventListener('click', addText);

// Изменение размера холста
canvasSizeInput.addEventListener('input', () => {
  const newSize = parseInt(canvasSizeInput.value, 10);

  // Масштабируем координаты текстов относительно нового размера
  const scale = newSize / state.canvasSize;
  state.texts.forEach(t => {
    t.x = Math.round(t.x * scale);
    t.y = Math.round(t.y * scale);
    t.fontSize = Math.round(t.fontSize * scale);
  });

  setCanvasSize(newSize);
});

// Кнопка "Сбросить"
resetBtn.addEventListener('click', () => {
  state.texts = [];
  renderTextsList();
  renderMeme();
});

// Кнопка "Скачать"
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
renderTextsList();

// Добавляем одну стартовую надпись для наглядности
addText();
