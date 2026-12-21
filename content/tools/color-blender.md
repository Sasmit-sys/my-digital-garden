---
title: "Advanced Color Blender"
icon: "🌈"
description: "Professional color picker with OKLCH, harmonies, palettes, gradients, and contrast."
js_content: |
  console.log('✅ Color Blender JS is executing...');
  'use strict';

  const State = {
      colors: ['#f59e0b', '#3b82f6'],
      blendMode: 'rgb',
      steps: 10,
      history: [],
      maxHistory: 20,
      lastBlend: [],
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

  function initColorStudio() {
      console.log('🔧 Initializing Color Studio...');
      setupButtons();
      setupInputs();
      renderColorInputs();
      updateBlend();
  }

  function setupButtons() {
      const btns = {
          'addColorBtn': () => {
              if (State.colors.length >= 8) return showToast('Maximum 8 colors', 'warning');
              saveHistory();
              State.colors.push(generateHarmoniousColor());
              renderColorInputs();
              updateBlend();
          },
          'shuffleBtn': () => {
              saveHistory();
              State.colors.sort(() => Math.random() - 0.5);
              renderColorInputs();
              updateBlend();
              showToast('🔀 Colors shuffled', 'success');
          },
          'resetBtn': () => {
              saveHistory();
              State.colors = ['#f59e0b', '#3b82f6'];
              renderColorInputs();
              updateBlend();
              showToast('🔄 Palette reset', 'success');
          },
          'savePaletteBtn': () => {
              try {
                  const saved = JSON.parse(localStorage.getItem('savedPalettes') || '[]');
                  saved.push({ name: `Palette ${saved.length + 1}`, colors: [...State.colors], date: new Date().toISOString() });
                  localStorage.setItem('savedPalettes', JSON.stringify(saved));
                  showToast('💾 Palette saved!', 'success');
              } catch (e) { showToast('Failed to save', 'error'); }
          },
          'copyPaletteBtn': () => copyToClipboard(State.colors.map(c => c.toUpperCase()).join(', '), 'Colors'),
          'copyCSSBtn': () => copyToClipboard(getCSSCode(), 'CSS'),
          'copyExportBtn': () => {
              const code = document.getElementById('exportCode');
              if (code) copyToClipboard(code.textContent, 'Export code');
          }
      };

      for (const [id, handler] of Object.entries(btns)) {
          const btn = document.getElementById(id);
          if (btn) btn.addEventListener('click', handler);
      }

      document.querySelectorAll('.preset-btn').forEach(btn => {
          btn.addEventListener('click', () => {
              const preset = State.presets[btn.dataset.preset];
              if (preset && Array.isArray(preset)) {
                  saveHistory();
                  State.colors = [...preset];
                  renderColorInputs();
                  updateBlend();
                  showToast(`✨ Applied ${btn.dataset.preset}`, 'success');
              }
          });
      });
  }

  function setupInputs() {
      const modeSelect = document.getElementById('blendMode');
      const stepsSlider = document.getElementById('stepsSlider');
      const stepsValue = document.getElementById('stepsValue');
      const exportFormat = document.getElementById('exportFormat');

      if (modeSelect) modeSelect.addEventListener('change', (e) => { State.blendMode = e.target.value; updateBlend(); });
      if (stepsSlider) {
          stepsSlider.addEventListener('input', (e) => {
              State.steps = parseInt(e.target.value);
              if (stepsValue) stepsValue.textContent = State.steps;
              updateBlend();
          });
      }
      if (exportFormat) exportFormat.addEventListener('change', updateExportPreview);
  }

  function renderColorInputs() {
      const container = document.getElementById('colorInputsContainer');
      if (!container) return;
      container.innerHTML = '';

      State.colors.forEach((color, index) => {
          const box = document.createElement('div');
          box.className = 'color-input-box';
          box.draggable = true;
          box.dataset.index = index;

          const picker = document.createElement('input');
          picker.type = 'color';
          picker.value = color;
          picker.className = 'color-picker-input';
          picker.addEventListener('input', (e) => {
              saveHistory();
              State.colors[index] = e.target.value.toLowerCase();
              const hexInput = box.querySelector('.hex-text-input');
              if (hexInput) hexInput.value = State.colors[index].toUpperCase();
              updateColorName(box, State.colors[index]);
              updateBlend();
          });

          const hexInput = document.createElement('input');
          hexInput.type = 'text';
          hexInput.value = color.toUpperCase();
          hexInput.className = 'hex-text-input';
          hexInput.maxLength = 7;
          hexInput.addEventListener('input', (e) => {
              let val = e.target.value;
              if (!val.startsWith('#')) val = '#' + val;
              if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                  saveHistory();
                  State.colors[index] = val.toLowerCase();
                  picker.value = val;
                  updateColorName(box, val);
                  updateBlend();
              }
          });

          const colorName = document.createElement('div');
          colorName.className = 'color-name';
          colorName.textContent = getNearestColorName(color);

          const removeBtn = document.createElement('button');
          removeBtn.className = 'remove-color';
          removeBtn.innerHTML = '×';
          removeBtn.title = 'Remove';
          removeBtn.addEventListener('click', () => {
              if (State.colors.length <= 2) return showToast('Minimum 2 colors', 'warning');
              saveHistory();
              State.colors.splice(index, 1);
              renderColorInputs();
              updateBlend();
          });

          box.appendChild(picker);
          box.appendChild(hexInput);
          box.appendChild(colorName);
          if (State.colors.length > 2) box.appendChild(removeBtn);
          container.appendChild(box);
      });
  }

  function updateColorName(box, hex) {
      const nameEl = box.querySelector('.color-name');
      if (nameEl) nameEl.textContent = getNearestColorName(hex);
  }

  function updateBlend() {
      const blended = generateBlend(State.colors, State.steps, State.blendMode);
      State.lastBlend = blended;
      renderPalette(blended);
      renderGradient(blended);
      updateExportPreview();
  }

  function generateBlend(colors, steps, mode) {
      const result = [];
      const segments = colors.length - 1;
      if (segments === 0) return [colors[0]];
      const stepsPerSegment = Math.max(1, Math.floor(steps / segments));

      for (let i = 0; i < segments; i++) {
          const isLast = i === segments - 1;
          const segmentSteps = isLast ? stepsPerSegment + 1 : stepsPerSegment;
          for (let j = 0; j < segmentSteps; j++) {
              const t = isLast ? (segmentSteps > 1 ? j / (segmentSteps - 1) : 1) : (j / segmentSteps);
              const c1 = colors[i], c2 = colors[i + 1];
              let blended;
              if (mode === 'rgb') blended = blendRgb(hexToRgb(c1), hexToRgb(c2), t);
              else if (mode === 'hsl') blended = blendHsl(c1, c2, t);
              else if (mode === 'lab') blended = blendLab(hexToRgb(c1), hexToRgb(c2), t);
              else blended = blendOklab(hexToRgb(c1), hexToRgb(c2), t);
              result.push(rgbToHex(blended));
          }
      }
      return result;
  }

  function renderPalette(blended) {
      const container = document.getElementById('paletteResult');
      if (!container) return;
      container.innerHTML = '';
      blended.forEach(hex => {
          const swatch = document.createElement('div');
          swatch.className = 'palette-swatch-item';
          swatch.style.background = hex;
          swatch.textContent = hex.substring(1).toUpperCase();
          swatch.style.color = getRelativeLuminance(hexToRgb(hex)) > 0.5 ? '#000' : '#fff';
          swatch.addEventListener('click', () => {
              copyToClipboard(hex.toUpperCase(), 'Color');
              swatch.textContent = '✓';
              setTimeout(() => { swatch.textContent = hex.substring(1).toUpperCase(); }, 1000);
          });
          container.appendChild(swatch);
      });
  }

  function renderGradient(blended) {
      const preview = document.getElementById('gradientResult');
      const output = document.getElementById('cssCode');
      const gradient = `linear-gradient(90deg, ${blended.join(', ')})`;
      if (preview) preview.style.background = gradient;
      if (output) output.textContent = `background: ${gradient};`;
  }

  function updateExportPreview() {
      const format = document.getElementById('exportFormat')?.value || 'css';
      const output = document.getElementById('exportCode');
      if (!output) return;
      if (format === 'css') output.textContent = getCSSCode();
      else if (format === 'variables') output.textContent = State.colors.map((c, i) => `--color-${i + 1}: ${c.toUpperCase()};`).join('\n');
      else if (format === 'tailwind') output.textContent = `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: ${JSON.stringify(State.colors.reduce((acc, c, i) => { acc[`custom-${i + 1}`] = c.toUpperCase(); return acc; }, {}), null, 6).replace(/\n/g, '\n      ')}\n    }\n  }\n}`;
      else if (format === 'scss') output.textContent = State.colors.map((c, i) => `$color-${i + 1}: ${c.toUpperCase()};`).join('\n');
      else output.textContent = JSON.stringify({ colors: State.colors, blendMode: State.blendMode, steps: State.steps }, null, 2);
  }

  function getCSSCode() {
      const blended = State.lastBlend.length > 0 ? State.lastBlend : generateBlend(State.colors, State.steps, State.blendMode);
      return `background: linear-gradient(90deg, ${blended.join(', ')});`;
  }

  function saveHistory() {
      State.history.push([...State.colors]);
      if (State.history.length > State.maxHistory) State.history.shift();
  }

  function generateHarmoniousColor() {
      const hsl = hexToHsl(State.colors[State.colors.length - 1]);
      return hslToHex((hsl.h + 30 + Math.random() * 60) % 360, 60 + Math.random() * 30, 50 + Math.random() * 20);
  }

  function copyToClipboard(text, label) {
      navigator.clipboard.writeText(text).then(() => showToast(`✓ ${label} copied!`, 'success'))
      .catch(() => {
          const ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          document.execCommand('copy'); document.body.removeChild(ta);
          showToast(`✓ ${label} copied!`, 'success');
      });
  }

  let toastTimer;
  function showToast(message, type = 'info') {
      const existing = document.querySelector('.blender-toast');
      if (existing) existing.remove();
      if (toastTimer) clearTimeout(toastTimer);
      const toast = document.createElement('div');
      toast.className = `blender-toast blender-toast-${type}`;
      toast.textContent = message;
      document.body.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add('show'));
      toastTimer = setTimeout(() => {
          toast.classList.remove('show');
          setTimeout(() => toast.remove(), 300);
      }, 2000);
  }

  // --- Color Math Utilities ---
  function hexToRgb(hex) {
      hex = hex.replace('#', '');
      if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
      return { r: parseInt(hex.slice(0, 2), 16), g: parseInt(hex.slice(2, 4), 16), b: parseInt(hex.slice(4, 6), 16) };
  }
  function rgbToHex(rgb) {
      const clamp = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
      return `#${clamp(rgb.r)}${clamp(rgb.g)}${clamp(rgb.b)}`;
  }
  function hexToHsl(hex) {
      const { r, g, b } = hexToRgb(hex);
      const r1 = r / 255, g1 = g / 255, b1 = b / 255;
      const max = Math.max(r1, g1, b1), min = Math.min(r1, g1, b1);
      let h, s, l = (max + min) / 2;
      if (max === min) { h = s = 0; }
      else {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
              case r1: h = ((g1 - b1) / d + (g1 < b1 ? 6 : 0)) / 6; break;
              case g1: h = ((b1 - r1) / d + 2) / 6; break;
              case b1: h = ((r1 - g1) / d + 4) / 6; break;
          }
      }
      return { h: h * 360, s: s * 100, l: l * 100 };
  }
  function hslToRgb(h, s, l) {
      h /= 360; s /= 100; l /= 100;
      let r, g, b;
      if (s === 0) { r = g = b = l; }
      else {
          const hue2rgb = (p, q, t) => {
              if (t < 0) t += 1; if (t > 1) t -= 1;
              if (t < 1/6) return p + (q - p) * 6 * t;
              if (t < 1/2) return q;
              if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
              return p;
          };
          const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
          const p = 2 * l - q;
          r = hue2rgb(p, q, h + 1/3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1/3);
      }
      return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  }
  function hslToHex(h, s, l) { return rgbToHex(hslToRgb(h, s, l)); }
  function blendRgb(c1, c2, t) {
      return { r: Math.round(c1.r + (c2.r - c1.r) * t), g: Math.round(c1.g + (c2.g - c1.g) * t), b: Math.round(c1.b + (c2.b - c1.b) * t) };
  }
  function blendHsl(hex1, hex2, t) {
      const hsl1 = hexToHsl(hex1), hsl2 = hexToHsl(hex2);
      let h1 = hsl1.h, h2 = hsl2.h;
      if (Math.abs(h2 - h1) > 180) { if (h1 < h2) h1 += 360; else h2 += 360; }
      const h = ((h1 + (h2 - h1) * t) % 360 + 360) % 360;
      return hslToRgb(h, hsl1.s + (hsl2.s - hsl1.s) * t, hsl1.l + (hsl2.l - hsl1.l) * t);
  }
  function blendLab(rgb1, rgb2, t) {
      const lab1 = rgbToLab(rgb1), lab2 = rgbToLab(rgb2);
      return labToRgb({ L: lab1.L + (lab2.L - lab1.L) * t, a: lab1.a + (lab2.a - lab1.a) * t, b: lab1.b + (lab2.b - lab1.b) * t });
  }
  function blendOklab(rgb1, rgb2, t) {
      const ok1 = rgbToOklab(rgb1), ok2 = rgbToOklab(rgb2);
      return oklabToRgb({ L: ok1.L + (ok2.L - ok1.L) * t, a: ok1.a + (ok2.a - ok1.a) * t, b: ok1.b + (ok2.b - ok1.b) * t });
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
      let y = (lab.L + 16) / 116, x = lab.a / 500 + y, z = y - lab.b / 200;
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
      return { r: Math.max(0, Math.min(255, Math.round(r * 255))), g: Math.max(0, Math.min(255, Math.round(g * 255))), b: Math.max(0, Math.min(255, Math.round(b * 255))) };
  }
  function rgbToOklab(rgb) {
      let r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
      r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
      g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
      b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
      const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
      const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      return { L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s };
  }
  function oklabToRgb(lab) {
      const l_ = lab.L + 0.3963377774 * lab.a + 0.2158037573 * lab.b;
      const m_ = lab.L - 0.1055613458 * lab.a - 0.0638541728 * lab.b;
      const s_ = lab.L - 0.0894841775 * lab.a - 1.2914855480 * lab.b;
      const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
      let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
      let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
      let b = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
      r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
      g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
      b = b > 0.0031308 ? 1.055 * Math.pow(b, 1/2.4) - 0.055 : 12.92 * b;
      return { r: Math.max(0, Math.min(255, Math.round(r * 255))), g: Math.max(0, Math.min(255, Math.round(g * 255))), b: Math.max(0, Math.min(255, Math.round(b * 255))) };
  }
  function getRelativeLuminance(rgb) {
      const [rs, gs, bs] = [rgb.r, rgb.g, rgb.b].map(c => { c = c / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }
  function getNearestColorName(hex) {
      const named = { '#ff0000': 'Red', '#00ff00': 'Lime', '#0000ff': 'Blue', '#ffff00': 'Yellow', '#00ffff': 'Cyan', '#ff00ff': 'Magenta', '#ffffff': 'White', '#000000': 'Black', '#808080': 'Gray', '#ffa500': 'Orange', '#800080': 'Purple', '#008000': 'Green', '#f59e0b': 'Amber', '#3b82f6': 'Blue', '#ef4444': 'Red', '#10b981': 'Emerald', '#8b5cf6': 'Violet', '#ec4899': 'Pink' };
      const lower = hex.toLowerCase();
      if (named[lower]) return named[lower];
      const target = hexToRgb(hex);
      let nearest = null, minDist = Infinity;
      Object.entries(named).forEach(([colorHex, name]) => {
          const rgb = hexToRgb(colorHex);
          const dist = Math.sqrt(Math.pow(target.r - rgb.r, 2) + Math.pow(target.g - rgb.g, 2) + Math.pow(target.b - rgb.b, 2));
          if (dist < minDist) { minDist = dist; nearest = name; }
      });
      return minDist < 100 ? `~${nearest}` : '';
  }

  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initColorStudio);
  } else {
      initColorStudio();
  }
css_content: |
  .color-blender-container { max-width: 1100px; margin: 0 auto; }
  .blender-section { background: var(--bg-secondary); padding: 2rem; border-radius: 16px; border: 1px solid var(--border); margin-bottom: 1.5rem; box-shadow: var(--shadow); }
  .section-heading { font-size: 1.3rem; color: var(--accent); margin: 0 0 1.5rem 0; padding-bottom: 0.75rem; border-bottom: 2px solid var(--border); font-weight: 700; display: flex; align-items: center; gap: 0.5rem; }
  .color-inputs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
  .color-input-box { position: relative; display: flex; flex-direction: column; gap: 0.5rem; background: var(--bg-primary); padding: 1rem; border-radius: 12px; border: 2px solid var(--border); transition: all 0.2s ease; cursor: grab; }
  .color-input-box:hover { border-color: var(--accent); transform: translateY(-2px); box-shadow: 0 8px 20px var(--accent-glow); }
  .color-picker-input { width: 100%; height: 80px; border: none; border-radius: 8px; cursor: pointer; background: none; padding: 0; }
  .color-picker-input::-webkit-color-swatch-wrapper { padding: 0; }
  .color-picker-input::-webkit-color-swatch { border: 2px solid var(--border); border-radius: 8px; }
  .hex-text-input { width: 100%; padding: 0.5rem; background: var(--bg-secondary); border: 2px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: 'JetBrains Mono', monospace; text-align: center; font-size: 0.85rem; font-weight: 600; }
  .hex-text-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-light); }
  .color-name { font-size: 0.7rem; color: var(--text-secondary); text-align: center; font-style: italic; min-height: 1rem; }
  .remove-color { position: absolute; top: 0.4rem; right: 0.4rem; background: rgba(239, 68, 68, 0.9); color: white; border: none; width: 26px; height: 26px; border-radius: 50%; cursor: pointer; font-size: 1.1rem; line-height: 1; display: flex; align-items: center; justify-content: center; transition: all 0.2s; font-weight: bold; opacity: 1; }
  .remove-color:hover { transform: scale(1.2) rotate(90deg); background: #dc2626; }
  .presets-row { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
  .preset-btn { padding: 0.5rem 1rem; background: var(--bg-primary); border: 1px solid var(--border); border-radius: 20px; color: var(--text-primary); font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.2s; font-family: inherit; }
  .preset-btn:hover { background: var(--accent); color: var(--bg-primary); border-color: var(--accent); transform: translateY(-2px); }
  .controls-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
  .control-box { display: flex; flex-direction: column; gap: 0.5rem; }
  .control-box label { color: var(--text-primary); font-size: 0.95rem; font-weight: 600; }
  .control-box select, .control-box input[type="range"] { padding: 0.7rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; font-family: inherit; }
  .control-box input[type="range"] { padding: 0; accent-color: var(--accent); cursor: pointer; }
  .steps-value { color: var(--accent); font-weight: 700; font-size: 1.1rem; font-family: 'JetBrains Mono', monospace; }
  .button-row { display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center; }
  .btn { padding: 0.75rem 1.5rem; border-radius: 10px; cursor: pointer; font-weight: 600; transition: all 0.2s; border: 2px solid transparent; font-size: 0.95rem; font-family: inherit; display: inline-flex; align-items: center; gap: 0.4rem; }
  .btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .btn-primary { background: var(--accent); color: var(--bg-primary); }
  .btn-primary:hover { background: var(--accent-hover); transform: translateY(-2px); box-shadow: 0 4px 12px var(--accent-glow); }
  .btn-secondary { background: transparent; border-color: var(--border); color: var(--text-primary); }
  .btn-secondary:hover { background: var(--bg-primary); border-color: var(--accent); color: var(--accent); }
  .btn-small { padding: 0.5rem 1rem; font-size: 0.85rem; }
  .palette-result { display: grid; grid-template-columns: repeat(auto-fill, minmax(60px, 1fr)); gap: 0.5rem; margin-bottom: 1.5rem; }
  .palette-swatch-item { aspect-ratio: 1; border-radius: 10px; cursor: pointer; transition: all 0.2s; border: 2px solid transparent; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.65rem; font-family: 'JetBrains Mono', monospace; text-shadow: 1px 1px 2px rgba(0,0,0,0.5); }
  .palette-swatch-item:hover { transform: scale(1.15); border-color: var(--accent); z-index: 10; box-shadow: 0 8px 20px rgba(0,0,0,0.3); }
  .gradient-result { height: 140px; border-radius: 12px; margin-bottom: 1rem; border: 2px solid var(--border); transition: background 0.3s; }
  .css-code, .export-code { background: var(--bg-primary); padding: 1rem; border-radius: 8px; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: var(--accent); word-break: break-all; border-left: 4px solid var(--accent); white-space: pre-wrap; max-height: 200px; overflow-y: auto; }
  .blender-toast { position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%); background: var(--accent); color: var(--bg-primary); padding: 0.75rem 1.5rem; border-radius: 50px; font-weight: 600; font-size: 0.9rem; z-index: 10000; box-shadow: 0 10px 30px var(--accent-glow); opacity: 0; transition: all 0.3s ease; pointer-events: none; }
  .blender-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .blender-toast-success { background: #10b981; box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4); }
  .blender-toast-warning { background: #f59e0b; color: #000; }
  .blender-toast-error { background: #ef4444; box-shadow: 0 10px 30px rgba(239, 68, 68, 0.4); }
  @media (max-width: 768px) {
      .blender-section { padding: 1.25rem; }
      .controls-grid { grid-template-columns: 1fr; }
      .color-inputs-grid { grid-template-columns: repeat(2, 1fr); }
      .palette-result { grid-template-columns: repeat(auto-fill, minmax(50px, 1fr)); }
      .button-row { flex-direction: column; align-items: stretch; }
      .btn { justify-content: center; }
  }
  @media (max-width: 480px) {
      .color-inputs-grid { grid-template-columns: 1fr 1fr; gap: 0.75rem; }
      .color-picker-input { height: 60px; }
  }
---
<div class="color-blender-container">
  <div class="blender-section">
    <h3 class="section-heading">🎨 Your Colors (2-8)</h3>
    <div class="presets-row">
      <button class="preset-btn" data-preset="complementary">Complementary</button>
      <button class="preset-btn" data-preset="analogous">Analogous</button>
      <button class="preset-btn" data-preset="triadic">Triadic</button>
      <button class="preset-btn" data-preset="tetradic">Tetradic</button>
      <button class="preset-btn" data-preset="warm">Warm</button>
      <button class="preset-btn" data-preset="cool">Cool</button>
      <button class="preset-btn" data-preset="pastel">Pastel</button>
      <button class="preset-btn" data-preset="neon">Neon</button>
    </div>
    <div id="colorInputsContainer" class="color-inputs-grid"></div>
    <div class="button-row">
      <button id="addColorBtn" class="btn btn-primary">➕ Add Color</button>
      <button id="shuffleBtn" class="btn btn-secondary">🔀 Shuffle</button>
      <button id="resetBtn" class="btn btn-secondary">🔄 Reset</button>
      <button id="savePaletteBtn" class="btn btn-secondary">💾 Save</button>
    </div>
  </div>

  <div class="blender-section">
    <h3 class="section-heading">⚙️ Blend Settings</h3>
    <div class="controls-grid">
      <div class="control-box">
        <label for="blendMode">Color Space</label>
        <select id="blendMode">
          <option value="rgb">RGB (Standard Linear)</option>
          <option value="hsl">HSL (Hue-based)</option>
          <option value="lab">CIELAB (Perceptual)</option>
          <option value="oklab">OKLAB (Modern Perceptual) ✨</option>
        </select>
      </div>
      <div class="control-box">
        <label for="stepsSlider">Steps: <span id="stepsValue" class="steps-value">10</span></label>
        <input type="range" id="stepsSlider" min="5" max="50" value="10">
      </div>
    </div>
  </div>

  <div class="blender-section">
    <h3 class="section-heading">✨ Blended Palette</h3>
    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">Click any swatch to copy its hex code</p>
    <div id="paletteResult" class="palette-result"></div>
    <div class="button-row">
      <button id="copyPaletteBtn" class="btn btn-secondary">📋 Copy Colors</button>
      <button id="copyCSSBtn" class="btn btn-secondary">🎨 Copy CSS</button>
    </div>
  </div>

  <div class="blender-section">
    <h3 class="section-heading">🌈 Gradient Preview</h3>
    <div id="gradientResult" class="gradient-result"></div>
    <div id="cssCode" class="css-code">background: linear-gradient(...);</div>
  </div>

  <div class="blender-section">
    <h3 class="section-heading">📦 Export Palette</h3>
    <select id="exportFormat" style="width: 100%; padding: 0.6rem 1rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 8px; color: var(--text-primary); font-size: 0.9rem; margin-bottom: 0.75rem; font-family: inherit;">
      <option value="css">CSS Gradient</option>
      <option value="variables">CSS Variables</option>
      <option value="tailwind">Tailwind Config</option>
      <option value="scss">SCSS Variables</option>
      <option value="json">JSON</option>
    </select>
    <div id="exportCode" class="export-code"></div>
    <div class="button-row" style="margin-top: 1rem;">
      <button id="copyExportBtn" class="btn btn-secondary btn-small">📋 Copy Export</button>
    </div>
  </div>
</div>
