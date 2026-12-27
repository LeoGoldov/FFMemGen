/* ==========================================================
   script.js — Генератор мемов
   ========================================================== */

// ----- Элементы DOM -----
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');

const imageUpload = document.getElementById('imageUpload');
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const templateBtns = document.querySelectorAll('.template-btn');

// ----- Состояние -----
let currentImage = null;     // Загруженное/шаблонное изображение
const CANVAS_W = 600;
const CANVAS_H = 600;

// ----- Вспомогательные функции -----

/**
 * Отображает мем на холсте: рисует фоновое изображение
 * и накладывает верхний/нижний текст с обводкой.
 */
function renderMeme() {
  // Очищаем холст
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  if (currentImage) {
    // Рисуем изображение, масштабируя под размер холста
    ctx.drawImage(currentImage, 0, 0, CANVAS_W, CANVAS_H);
  } else {
    // Если картинки нет — серый фон
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#888';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Загрузите картинку или выберите шаблон', CANVAS_W / 2, CANVAS_H / 2);
    return;
  }

  // Настройки текста: Impact с запасным sans-serif
  ctx.font = 'bold 48px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // Верхний текст
  const topText = topTextInput.value.toUpperCase();
  if (topText) {
    drawTextWithOutline(topText, CANVAS_W / 2, 20);
  }

  // Нижний текст (с базовой линией от низа холста)
  const bottomText = bottomTextInput.value.toUpperCase();
  if (bottomText) {
    ctx.textBaseline = 'bottom';
    drawTextWithOutline(bottomText, CANVAS_W / 2, CANVAS_H - 20);
  }
}

/**
 * Рисует текст с чёрной обводкой (белый внутри).
 * @param {string} text - текст
 * @param {number} x - координата X
 * @param {number} y - координата Y
 */
function drawTextWithOutline(text, x, y) {
  // Автоматически уменьшаем размер, если текст слишком длинный
  let fontSize = 48;
  ctx.font = `bold ${fontSize}px Impact, sans-serif`;

  // Уменьшаем шрифт, пока текст не поместится по ширине
  while (ctx.measureText(text).width > CANVAS_W - 40 && fontSize > 16) {
    fontSize -= 2;
    ctx.font = `bold ${fontSize}px Impact, sans-serif`;
  }

  // Обводка
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);

  // Заливка
  ctx.fillStyle = '#fff';
  ctx.fillText(text, x, y);
}

// ----- Загрузка изображения из File -----

/**
 * Загружает картинку из File-объекта и сохраняет в currentImage.
 * @param {File} file - файл изображения
 */
function loadImageFromFile(file) {
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      currentImage = img;
      renderMeme();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// ----- Генерация шаблонов (цветные фоны с текстом) -----

/**
 * Создаёт canvas-шаблон с заданным цветом и текстом-подсказкой.
 * @param {string} bgColor - цвет фона
 * @param {string} label - текст на шаблоне
 * @returns {HTMLCanvasElement}
 */
function createTemplateCanvas(bgColor, label) {
  const offscreen = document.createElement('canvas');
  offscreen.width = CANVAS_W;
  offscreen.height = CANVAS_H;
  const offCtx = offscreen.getContext('2d');

  // Фон
  offCtx.fillStyle = bgColor;
  offCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Текст-подсказка
  offCtx.fillStyle = '#ffffff';
  offCtx.font = 'bold 28px sans-serif';
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.fillText(label, CANVAS_W / 2, CANVAS_H / 2);

  return offscreen;
}

/**
 * Загружает шаблон по индексу.
 */
function loadTemplate(index) {
  const templates = [
    { bg: '#e74c3c', label: 'Distracted\nBoyfriend' },  // 0
    { bg: '#3498db', label: 'Drake\nHotline Bling' },    // 1
    { bg: '#2ecc71', label: 'Two Panel\nJoke' },         // 2
    { bg: '#9b59b6', label: 'Classic\nMeme' },           // 3
  ];

  if (index < 0 || index >= templates.length) return;

  const tpl = templates[index];
  const tplCanvas = createTemplateCanvas(tpl.bg, tpl.label);

  // Превращаем canvas в Image для единообразия
  const img = new Image();
  img.onload = () => {
    currentImage = img;
    renderMeme();
  };
  img.src = tplCanvas.toDataURL();
}

// ----- Обработчики событий -----

// Загрузка своей картинки
imageUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    loadImageFromFile(file);
  }
  // Сбрасываем input, чтобы можно было повторно загрузить тот же файл
  imageUpload.value = '';
});

// Выбор шаблона
templateBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const index = parseInt(btn.dataset.template, 10);
    loadTemplate(index);
  });
});

// Обновление текста в реальном времени
topTextInput.addEventListener('input', renderMeme);
bottomTextInput.addEventListener('input', renderMeme);

// Кнопка "Сбросить"
resetBtn.addEventListener('click', () => {
  topTextInput.value = '';
  bottomTextInput.value = '';
  renderMeme();
});

// Кнопка "Скачать"
downloadBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'meme.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// ----- Инициализация -----
// При загрузке страницы показываем пустой холст
renderMeme();