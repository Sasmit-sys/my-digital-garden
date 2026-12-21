title: "Advanced Color Blender"
icon: "🌈"
description: "Blend multiple colors with mathematically accurate RGB, HSL, LAB, and OKLAB color space blending. Export to CSS, Tailwind, SCSS, and more."
js_content: |
'use strict';

// ========================================
// STATE MANAGEMENT
// ========================================
const State = {
colors: ['#f59e0b', '#3b82f6'],
blendMode: 'rgb',
steps: 10,
history: [],
maxHistory: 20,
currentBlend: [],
presets: {
complementary: ['#f59e0b', '#3b82f6'],
analogous: ['#f59e0b', '#ef4444', '#84cc16'],
triadic: ['#f59e0b', '#3b82f6', '#10b981'],
tetradic: ['#f59e0b', '#ef4444', '#3b82f6', '#10b981'],
warm: ['#ef4444', '#f97316', '#eab308', '#84cc16'],
cool: ['#06b6d4', '#3b82f6', '#6366f1', '#a855f7'],
pastel: ['#fca5a5', '#fdba74', '#fde047', '#86efac', '#93c5fd', '#c4b5fd'],
neon: ['#ff006e', '#fb5607', '#ffbe0b', '#8338ec', '#3a86ff']
}
};

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
loadFromStorage();
initBlender();
setupKeyboardShortcuts();
});

function initBlender() {
setupButton('addColorBtn', addRandomColor);
setupButton('copyPaletteBtn', () => copyToClipboard(getColorsText(), 'Colors'));
setupButton('copyCSSBtn', () => copyToClipboard(getCSSCode(), 'CSS'));
setupButton('resetBtn', resetPalette);
setupButton('shuffleBtn', shuffleColors);
setupButton('savePaletteBtn', savePalette);

  // Sync DOM controls with loaded state
  const blendSelect = document.getElementById('blendMode');
  if (blendSelect) blendSelect.value = State.blendMode;
  
  const stepsSlider = document.getElementById('stepsSlider');
  const stepsValue = document.getElementById('stepsValue');
  if (stepsSlider) stepsSlider.value = State.steps;
  if (stepsValue) stepsValue.textContent = State.steps;
  
  setupSelect('blendMode', (val) => { State.blendMode = val; updateBlend(); });
  setupRange('stepsSlider', 'stepsValue', (val) => { State.steps = val; updateBlend(); });
  setupSelect('exportFormat', () => updateExportPreview());
  
  // Preset buttons
  document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });
  
  renderColorInputs();
  updateBlend();


}

function setupButton(id, handler) {
const btn = document.getElementById(id);
if (btn) btn.addEventListener('click', handler);
}

function setupSelect(id, handler) {
const el = document.getElementById(id);
if (el) el.addEventListener('change', (e) => handler(e.target.value));
}

function setupRange(id, displayId, handler) {
const el = document.getElementById(id);
const display = document.getElementById(displayId);
if (el) {
el.addEventListener('input', (e) => {
const val = parseInt(e.target.value, 10);
if (display) display.textContent = val;
handler(val);
});
}
}

// ========================================
// COLOR MANAGEMENT
// ========================================
function addRandomColor() {
if (State.colors.length >= 8) {
showToast('Maximum 8 colors allowed', 'warning');
return;
}
saveHistory();
State.colors.push(generateHarmoniousColor());
renderColorInputs();
updateBlend();
}

function removeColor(index) {
if (State.colors.length <= 2) {
showToast('Minimum 2 colors required', 'warning');
return;
}
saveHistory();
State.colors.splice(index, 1);
renderColorInputs();
updateBlend();
}

function resetPalette() {
saveHistory();
State.colors = ['#f59e0b', '#3b82f6'];
renderColorInputs();
updateBlend();
showToast('Palette reset', 'success');
}

function shuffleColors() {
saveHistory();
State.colors.sort(() => Math.random() - 0.5);
renderColorInputs();
updateBlend();
showToast('Colors shuffled', 'success');
}

function applyPreset(presetName) {
const preset = State.presets[presetName];
if (!preset) {
showToast(Unknown preset: ${presetName}, 'error');
return;
}
saveHistory();
State.colors = [...preset];
renderColorInputs();
updateBlend();
showToast(Applied ${presetName} preset, 'success');
}

function generateHarmoniousColor() {
const lastColor = State.colors[State.colors.length - 1];
const hsl = hexToHsl(lastColor);
const newHue = (hsl.h + 30 + Math.random() * 60) % 360;
return hslToHex(newHue, 60 + Math.random() * 30, 50 + Math.random() * 20);
}

// ========================================
// RENDERING
// ========================================
function renderColorInputs() {
const container = document.getElementById('colorInputsContainer');
if (!container) return;

  container.innerHTML = '';
  
  State.colors.forEach((color, index) => {
      const box = createColorInputBox(color, index);
      container.appendChild(box);
  });


}

function createColorInputBox(color, index) {
const box = document.createElement('div');
box.className = 'color-input-box';
box.draggable = true;
box.dataset.index = index;

  // Color name
  const colorName = document.createElement('div');
  colorName.className = 'color-name';
  colorName.textContent = getNearestColorName(color);
  
  // Color picker
  const picker = document.createElement('input');
  picker.type = 'color';
  picker.value = color;
  picker.className = 'color-picker-input';
  picker.setAttribute('aria-label', `Color ${index + 1} picker`);
  picker.addEventListener('change', () => saveHistory());
  picker.addEventListener('input', (e) => {
      const hex = e.target.value.toLowerCase();
      State.colors[index] = hex;
      hexInput.value = hex.toUpperCase();
      colorName.textContent = getNearestColorName(hex);
      updateBlend();
  });
  
  // Hex text input
  const hexInput = document.createElement('input');
  hexInput.type = 'text';
  hexInput.value = color.toUpperCase();
  hexInput.className = 'hex-text-input';
  hexInput.maxLength = 7;
  hexInput.setAttribute('aria-label', `Color ${index + 1} hex value`);
  hexInput.addEventListener('input', (e) => {
      let val = e.target.value;
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
          const lower = val.toLowerCase();
          if (State.colors[index] !== lower) {
              saveHistory();
              State.colors[index] = lower;
              picker.value = lower;
              colorName.textContent = getNearestColorName(lower);
              updateBlend();
          }
      }
  });
  
  // Remove button
  const removeBtn = document.createElement('button');
  removeBtn.className = 'remove-color';
  removeBtn.innerHTML = '×';
  removeBtn.setAttribute('aria-label', `Remove color ${index + 1}`);
  removeBtn.title = 'Remove color';
  removeBtn.addEventListener('click', () => removeColor(index));
  
  box.appendChild(picker);
  box.appendChild(hexInput);
  box.appendChild(colorName);
  if (State.colors.length > 2) box.appendChild(removeBtn);
  
  // Drag events for reordering
  setupDragEvents(box, index);
  
  return box;


}

function setupDragEvents(element, index) {
element.addEventListener('dragstart', (e) => {
e.dataTransfer.setData('text/plain', index);
element.classList.add('dragging');
});

  element.addEventListener('dragend', () => {
      element.classList.remove('dragging');
  });
  
  element.addEventListener('dragover', (e) => {
      e.preventDefault();
      element.classList.add('drag-over');
  });
  
  element.addEventListener('dragleave', () => {
      element.classList.remove('drag-over');
  });
  
  element.addEventListener('drop', (e) => {
      e.preventDefault();
      element.classList.remove('drag-over');
      const fromIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
      const toIndex = index;
      if (fromIndex !== toIndex) {
          saveHistory();
          const [moved] = State.colors.splice(fromIndex, 1);
          State.colors.splice(toIndex, 0, moved);
          renderColorInputs();
          updateBlend();
      }
  });


}

// ========================================
// BLENDING ENGINE
// ========================================
function updateBlend() {
State.currentBlend = generateBlend(State.colors, State.steps, State.blendMode);
renderPalette(State.currentBlend);
renderGradient(State.currentBlend);
updateExportPreview();
saveToStorage();
}

function generateBlend(colors, steps, mode) {
const result = [];
const segments = colors.length - 1;
const stepsPerSegment = Math.max(1, Math.floor(steps / segments));

  for (let i = 0; i < segments; i++) {
      const isLast = i === segments - 1;
      const segmentSteps = isLast ? stepsPerSegment + 1 : stepsPerSegment;
      
      for (let j = 0; j < segmentSteps; j++) {
          // Only include t = 1 on the final segment to avoid duplicating middle anchor colors
          const t = isLast ? j / (segmentSteps - 1 || 1) : j / segmentSteps;
          let blended;
          
          const c1 = colors[i];
          const c2 = colors[i + 1];
          
          switch (mode) {
              case 'rgb':
                  blended = blendRgb(hexToRgb(c1), hexToRgb(c2), t);
                  break;
              case 'hsl':
                  blended = blendHsl(c1, c2, t);
                  break;
              case 'lab':
                  blended = blendLab(hexToRgb(c1), hexToRgb(c2), t);
                  break;
              case 'oklab':
                  blended = blendOklab(hexToRgb(c1), hexToRgb(c2), t);
                  break;
              default:
                  blended = blendRgb(hexToRgb(c1), hexToRgb(c2), t);
          }
          
          result.push(rgbToHex(blended));
      }
  }
  
  return result;


}

// ========================================
// COLOR SPACE BLENDING
// ========================================
function blendRgb(c1, c2, t) {
return {
r: Math.round(c1.r + (c2.r - c1.r) * t),
g: Math.round(c1.g + (c2.g - c1.g) * t),
b: Math.round(c1.b + (c2.b - c1.b) * t)
};
}

function blendHsl(hex1, hex2, t) {
const hsl1 = hexToHsl(hex1);
const hsl2 = hexToHsl(hex2);

  let h1 = hsl1.h, h2 = hsl2.h;
  let diff = h2 - h1;
  
  if (Math.abs(diff) > 180) {
      if (h1 < h2) h1 += 360;
      else h2 += 360;
  }
  
  const h = ((h1 + (h2 - h1) * t) % 360 + 360) % 360;
  const s = hsl1.s + (hsl2.s - hsl1.s) * t;
  const l = hsl1.l + (hsl2.l - hsl1.l) * t;
  
  return hslToRgb(h, s, l);


}

function blendLab(rgb1, rgb2, t) {
const lab1 = rgbToLab(rgb1);
const lab2 = rgbToLab(rgb2);

  const blended = {
      L: lab1.L + (lab2.L - lab1.L) * t,
      a: lab1.a + (lab2.a - lab1.a) * t,
      b: lab1.b + (lab2.b - lab1.b) * t
  };
  
  return labToRgb(blended);


}

function blendOklab(rgb1, rgb2, t) {
const oklab1 = rgbToOklab(rgb1);
const oklab2 = rgbToOklab(rgb2);

  const blended = {
      L: oklab1.L + (oklab2.L - oklab1.L) * t,
      a: oklab1.a + (oklab2.a - oklab1.a) * t,
      b: oklab1.b + (oklab2.b - oklab1.b) * t
  };
  
  return oklabToRgb(blended);


}

// ========================================
// PALETTE & GRADIENT RENDERING
// ========================================
function renderPalette(blended) {
const container = document.getElementById('paletteResult');
if (!container) return;

  container.innerHTML = '';
  
  blended.forEach((hex) => {
      const swatch = document.createElement('div');
      swatch.className = 'palette-swatch-item';
      swatch.style.background = hex;
      swatch.title = `${hex.toUpperCase()} - Click to copy`;
      swatch.setAttribute('role', 'button');
      swatch.setAttribute('aria-label', `Copy color ${hex}`);
      swatch.setAttribute('tabindex', '0');
      
      // Show contrast-safe text color
      const luminance = getRelativeLuminance(hex);
      swatch.style.color = luminance > 0.5 ? '#000' : '#fff';
      swatch.textContent = hex.substring(1).toUpperCase();
      
      const copyHandler = () => {
          copyToClipboard(hex.toUpperCase(), 'Color');
          swatch.textContent = '✓';
          setTimeout(() => {
              swatch.textContent = hex.substring(1).toUpperCase();
          }, 1000);
      };
      
      swatch.addEventListener('click', copyHandler);
      swatch.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              copyHandler();
          }
      });
      
      container.appendChild(swatch);
  });


}

function renderGradient(blended) {
const gradient = linear-gradient(90deg, ${blended.join(', ')});
const preview = document.getElementById('gradientResult');
const output = document.getElementById('cssCode');

  if (preview) preview.style.background = gradient;
  if (output) output.textContent = `background: ${gradient};`;


}

function updateExportPreview() {
const format = document.getElementById('exportFormat')?.value || 'css';
const output = document.getElementById('exportCode');
if (!output) return;

  let code = '';
  switch (format) {
      case 'css':
          code = getCSSCode();
          break;
      case 'variables':
          code = getCSSVariablesCode();
          break;
      case 'tailwind':
          code = getTailwindCode();
          break;
      case 'scss':
          code = getSCSSCode();
          break;
      case 'json':
          code = getJSONCode();
          break;
  }
  
  output.textContent = code;


}

// ========================================
// EXPORT FORMATS
// ========================================
function getColorsText() {
return State.colors.map(c => c.toUpperCase()).join(', ');
}

function getCSSCode() {
const blended = State.currentBlend.length
? State.currentBlend
: generateBlend(State.colors, State.steps, State.blendMode);
return background: linear-gradient(90deg, ${blended.join(', ')});;
}

function getCSSVariablesCode() {
return State.colors.map((c, i) => --color-${i + 1}: ${c.toUpperCase()};).join('\n');
}

function getTailwindCode() {
const obj = State.colors.reduce((acc, c, i) => {
acc[custom-${i + 1}] = c.toUpperCase();
return acc;
}, {});
return // tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: ${JSON.stringify(obj, null, 6).replace(/\n/g, '\n      ')}\n    }\n  }\n};
}

function getSCSSCode() {
return State.colors.map((c, i) => $color-${i + 1}: ${c.toUpperCase()};).join('\n');
}

function getJSONCode() {
return JSON.stringify({
colors: State.colors,
blendMode: State.blendMode,
steps: State.steps,
generated: new Date().toISOString()
}, null, 2);
}

// ========================================
// CLIPBOARD & STORAGE
// ========================================
async function copyToClipboard(text, label) {
try {
await navigator.clipboard.writeText(text);
showToast(${label} copied to clipboard!, 'success');
} catch (err) {
// Fallback
const ta = document.createElement('textarea');
ta.value = text;
ta.style.position = 'fixed';
ta.style.opacity = '0';
document.body.appendChild(ta);
ta.select();
document.execCommand('copy');
document.body.removeChild(ta);
showToast(${label} copied!, 'success');
}
}

function saveToStorage() {
try {
localStorage.setItem('colorBlender', JSON.stringify({
colors: State.colors,
blendMode: State.blendMode,
steps: State.steps
}));
} catch (e) {}
}

function loadFromStorage() {
try {
const saved = localStorage.getItem('colorBlender');
if (saved) {
const data = JSON.parse(saved);
if (Array.isArray(data.colors) && data.colors.length >= 2) State.colors = data.colors;
if (data.blendMode) State.blendMode = data.blendMode;
if (data.steps) State.steps = data.steps;
}
} catch (e) {}
}

function savePalette() {
const name = prompt('Name this palette:');
if (!name) return;

  try {
      const saved = JSON.parse(localStorage.getItem('savedPalettes') || '[]');
      saved.push({
          name,
          colors: [...State.colors],
          date: new Date().toISOString()
      });
      localStorage.setItem('savedPalettes', JSON.stringify(saved));
      showToast(`Palette "${name}" saved!`, 'success');
  } catch (e) {
      showToast('Failed to save palette', 'error');
  }


}

// ========================================
// HISTORY (UNDO)
// ========================================
function saveHistory() {
State.history.push([...State.colors]);
if (State.history.length > State.maxHistory) {
State.history.shift();
}
}

function undo() {
if (State.history.length === 0) {
showToast('Nothing to undo', 'warning');
return;
}
State.colors = State.history.pop();
renderColorInputs();
updateBlend();
showToast('Undone', 'success');
}

// ========================================
// KEYBOARD SHORTCUTS
// ========================================
function setupKeyboardShortcuts() {
document.addEventListener('keydown', (e) => {
// Don't trigger when typing in inputs
if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
          e.preventDefault();
          undo();
      } else if (e.key === 'r' || e.key === 'R') {
          shuffleColors();
      } else if (e.key === 'a' || e.key === 'A') {
          addRandomColor();
      }
  });


}

// ========================================
// TOAST NOTIFICATIONS
// ========================================
function showToast(message, type = 'info') {
const existing = document.querySelector('.blender-toast');
if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `blender-toast blender-toast-${type}`;
  toast.textContent = message;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  
  setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
  }, 2000);


}

// ========================================
// COLOR CONVERSION UTILITIES
// ========================================
function hexToRgb(hex) {
return {
r: parseInt(hex.slice(1, 3), 16),
g: parseInt(hex.slice(3, 5), 16),
b: parseInt(hex.slice(5, 7), 16)
};
}

function rgbToHex(rgb) {
return '#' + [rgb.r, rgb.g, rgb.b].map(x => {
const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
return hex.length === 1 ? '0' + hex : hex;
}).join('');
}

function hexToHsl(hex) {
const rgb = hexToRgb(hex);
const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
const max = Math.max(r, g, b), min = Math.min(r, g, b);
let h, s, l = (max + min) / 2;

  if (max === min) {
      h = s = 0;
  } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
          case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
          case g: h = ((b - r) / d + 2) / 6; break;
          case b: h = ((r - g) / d + 4) / 6; break;
      }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };


}

function hslToRgb(h, s, l) {
h /= 360; s /= 100; l /= 100;
let r, g, b;

  if (s === 0) {
      r = g = b = l;
  } else {
      const hue2rgb = (p, q, t) => {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1/6) return p + (q - p) * 6 * t;
          if (t < 1/2) return q;
          if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
          return p;
      };
      
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
  }
  
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };


}

function hslToHex(h, s, l) {
const rgb = hslToRgb(h, s, l);
return rgbToHex(rgb);
}

function rgbToLab(rgb) {
let r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;

  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
  
  let x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  let y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000;
  let z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883;
  
  x = x > 0.008856 ? Math.pow(x, 1/3) : (7.787 * x) + 16/116;
  y = y > 0.008856 ? Math.pow(y, 1/3) : (7.787 * y) + 16/116;
  z = z > 0.008856 ? Math.pow(z, 1/3) : (7.787 * z) + 16/116;
  
  return { L: (116 * y) - 16, a: 500 * (x - y), b: 200 * (y - z) };


}

function labToRgb(lab) {
let y = (lab.L + 16) / 116;
let x = lab.a / 500 + y;
let z = y - lab.b / 200;

  const x3 = Math.pow(x, 3), y3 = Math.pow(y, 3), z3 = Math.pow(z, 3);
  
  x = x3 > 0.008856 ? x3 : (x - 16/116) / 7.787;
  y = y3 > 0.008856 ? y3 : (y - 16/116) / 7.787;
  z = z3 > 0.008856 ? z3 : (z - 16/116) / 7.787;
  
  x *= 0.95047; y *= 1.00000; z *= 1.08883;
  
  let r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
  let g = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
  let b = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;
  
  r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
  g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
  b = b > 0.0031308 ? 1.055 * Math.pow(b, 1/2.4) - 0.055 : 12.92 * b;
  
  return {
      r: Math.max(0, Math.min(255, Math.round(r * 255))),
      g: Math.max(0, Math.min(255, Math.round(g * 255))),
      b: Math.max(0, Math.min(255, Math.round(b * 255)))
  };


}

// OKLAB - Modern perceptual color space (Björn Ottosson, 2021)
function rgbToOklab(rgb) {
let r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;

  // Linearize
  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
  
  // sRGB to LMS
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  
  const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
  
  return {
      L: 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
      a: 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
      b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
  };


}

function oklabToRgb(lab) {
const l_ = lab.L + 0.3963377774 * lab.a + 0.2158037573 * lab.b;
const m_ = lab.L - 0.1055613458 * lab.a - 0.0638541728 * lab.b;
const s_ = lab.L - 0.0894841775 * lab.a - 1.2914855480 * lab.b;

  const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
  
  let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  let b = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  
  // Gamma compress
  r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
  g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
  b = b > 0.0031308 ? 1.055 * Math.pow(b, 1/2.4) - 0.055 : 12.92 * b;
  
  return {
      r: Math.max(0, Math.min(255, Math.round(r * 255))),
      g: Math.max(0, Math.min(255, Math.round(g * 255))),
      b: Math.max(0, Math.min(255, Math.round(b * 255)))
  };


}

// ========================================
// COLOR NAME IDENTIFIER
// ========================================
const NAMED_COLORS = {
'#FF0000': 'Red', '#00FF00': 'Lime', '#0000FF': 'Blue',
'#FFFF00': 'Yellow', '#00FFFF': 'Cyan', '#FF00FF': 'Magenta',
'#FFFFFF': 'White', '#000000': 'Black', '#808080': 'Gray',
'#FFA500': 'Orange', '#800080': 'Purple', '#008000': 'Green',
'#F59E0B': 'Amber', '#3B82F6': 'Blue', '#EF4444': 'Red',
'#10B981': 'Emerald', '#8B5CF6': 'Violet', '#EC4899': 'Pink'
};

function getNearestColorName(hex) {
const upper = hex.toUpperCase();
if (NAMED_COLORS[upper]) return NAMED_COLORS[upper];

  // Find nearest named color
  const target = hexToRgb(hex);
  let nearest = null;
  let minDist = Infinity;
  
  Object.entries(NAMED_COLORS).forEach(([colorHex, name]) => {
      const rgb = hexToRgb(colorHex);
      const dist = Math.sqrt(
          Math.pow(target.r - rgb.r, 2) +
          Math.pow(target.g - rgb.g, 2) +
          Math.pow(target.b - rgb.b, 2)
      );
      if (dist < minDist) {
          minDist = dist;
          nearest = name;
      }
  });
  
  return minDist < 100 ? `~${nearest}` : '';


}

function getRelativeLuminance(hex) {
const rgb = hexToRgb(hex);
const [rs, gs, bs] = [rgb.r, rgb.g, rgb.b].map(c => {
c = c / 255;
return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
});
return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}
css_content: |
/* ========================================
COLOR BLENDER STYLES
======================================== */
.color-blender-container {
max-width: 1100px;
margin: 0 auto;
}

.blender-section {
background: var(--bg-secondary);
padding: 2rem;
border-radius: 16px;
border: 1px solid var(--border);
margin-bottom: 1.5rem;
box-shadow: var(--shadow);
}

.section-heading {
font-size: 1.3rem;
color: var(--accent);
margin: 0 0 1.5rem 0;
padding-bottom: 0.75rem;
border-bottom: 2px solid var(--border);
font-weight: 700;
display: flex;
align-items: center;
gap: 0.5rem;
}

/* Color Inputs */
.color-inputs-grid {
display: grid;
grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
gap: 1rem;
margin-bottom: 1.5rem;
}

.color-input-box {
position: relative;
display: flex;
flex-direction: column;
gap: 0.5rem;
background: var(--bg-primary);
padding: 1rem;
border-radius: 12px;
border: 2px solid var(--border);
transition: all 0.2s ease;
cursor: grab;
}

.color-input-box:hover {
border-color: var(--accent);
transform: translateY(-2px);
box-shadow: 0 8px 20px var(--accent-glow);
}

.color-input-box.dragging {
opacity: 0.5;
cursor: grabbing;
}

.color-input-box.drag-over {
border-color: var(--accent);
border-style: dashed;
transform: scale(1.05);
}

.color-picker-input {
width: 100%;
height: 80px;
border: none;
border-radius: 8px;
cursor: pointer;
background: none;
padding: 0;
}

.color-picker-input::-webkit-color-swatch-wrapper {
padding: 0;
}

.color-picker-input::-webkit-color-swatch {
border: 2px solid var(--border);
border-radius: 8px;
}

.hex-text-input {
width: 100%;
padding: 0.5rem;
background: var(--bg-secondary);
border: 2px solid var(--border);
border-radius: 6px;
color: var(--text-primary);
font-family: 'JetBrains Mono', monospace;
text-align: center;
font-size: 0.85rem;
font-weight: 600;
transition: border-color 0.2s;
}

.hex-text-input:focus {
outline: none;
border-color: var(--accent);
box-shadow: 0 0 0 3px var(--accent-light);
}

.color-name {
font-size: 0.7rem;
color: var(--text-secondary);
text-align: center;
font-style: italic;
min-height: 1rem;
}

.remove-color {
position: absolute;
top: 0.4rem;
right: 0.4rem;
background: var(--error, #ef4444);
color: white;
border: none;
width: 26px;
height: 26px;
border-radius: 50%;
cursor: pointer;
font-size: 1.1rem;
line-height: 1;
display: flex;
align-items: center;
justify-content: center;
transition: all 0.2s;
font-weight: bold;
opacity: 0;
}

.color-input-box:hover .remove-color,
.color-input-box:focus-within .remove-color {
opacity: 1;
}

@media (hover: none) {
.remove-color {
opacity: 1;
}
}

.remove-color:hover {
transform: scale(1.2) rotate(90deg);
background: #dc2626;
}

/* Presets */
.presets-row {
display: flex;
gap: 0.5rem;
flex-wrap: wrap;
margin-bottom: 1.5rem;
}

.preset-btn {
padding: 0.5rem 1rem;
background: var(--bg-primary);
border: 1px solid var(--border);
border-radius: 20px;
color: var(--text-primary);
font-size: 0.85rem;
font-weight: 600;
cursor: pointer;
transition: all 0.2s;
font-family: inherit;
}

.preset-btn:hover {
background: var(--accent);
color: var(--bg-primary);
border-color: var(--accent);
transform: translateY(-2px);
}

/* Controls */
.controls-grid {
display: grid;
grid-template-columns: 1fr 1fr;
gap: 1.5rem;
margin-bottom: 1.5rem;
}

.control-box {
display: flex;
flex-direction: column;
gap: 0.5rem;
}

.control-box label {
color: var(--text-primary);
font-size: 0.95rem;
font-weight: 600;
}

.control-box select,
.control-box input[type="range"] {
padding: 0.7rem;
background: var(--bg-primary);
border: 2px solid var(--border);
border-radius: 8px;
color: var(--text-primary);
font-size: 0.95rem;
font-family: inherit;
transition: border-color 0.2s;
}

.control-box select:focus,
.control-box input[type="range"]:focus {
outline: none;
border-color: var(--accent);
box-shadow: 0 0 0 3px var(--accent-light);
}

.control-box input[type="range"] {
padding: 0;
accent-color: var(--accent);
cursor: pointer;
}

.steps-value {
color: var(--accent);
font-weight: 700;
font-size: 1.1rem;
font-family: 'JetBrains Mono', monospace;
}

/* Palette Swatches */
.palette-result {
display: flex;
border-radius: 12px;
overflow: hidden;
min-height: 90px;
border: 1px solid var(--border);
margin-bottom: 1.5rem;
}

.palette-swatch-item {
flex: 1;
display: flex;
align-items: center;
justify-content: center;
font-family: 'JetBrains Mono', monospace;
font-size: 0.8rem;
font-weight: 600;
cursor: pointer;
transition: transform 0.2s ease, flex 0.2s ease;
user-select: none;
}

.palette-swatch-item:hover,
.palette-swatch-item:focus-visible {
flex: 1.4;
outline: none;
}

/* Gradient Preview */
.gradient-result {
height: 120px;
border-radius: 12px;
border: 1px solid var(--border);
margin-bottom: 1rem;
}

/* Toast Notifications */
.blender-toast {
position: fixed;
bottom: 1.5rem;
right: 1.5rem;
padding: 0.75rem 1.25rem;
border-radius: 10px;
color: #fff;
font-size: 0.9rem;
font-weight: 600;
background: #334155;
box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
z-index: 1000;
transition: opacity 0.3s ease, transform 0.3s ease;
}

.blender-toast-success { background: #10b981; }
.blender-toast-warning { background: #f59e0b; }
.blender-toast-error { background: #ef4444; }

.blender-toast.fade-out {
opacity: 0;
transform: translateY(8px);
}

/* Responsive */
@media (max-width: 768px) {
.controls-grid {
grid-template-columns: 1fr;
}

  .palette-result {
      flex-direction: column;
  }

  .palette-swatch-item {
      min-height: 44px;
  }


}
