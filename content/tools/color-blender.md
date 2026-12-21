---
title: "Advanced Color Studio"
icon: "🎨"
description: "Professional color picker with OKLCH, harmonies, palettes, gradients, WCAG 2.1 + APCA contrast, and color blindness simulation."
js_content: |
  'use strict';

  const safeStorage = {
      get(key, fallback) {
          try {
              const raw = localStorage.getItem(key);
              if (!raw) return fallback;
              return JSON.parse(raw);
          } catch (e) { return fallback; }
      },
      set(key, value) {
          try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
  };

  const State = {
      currentColor: { h: 38, s: 92, l: 50 },
      palette: [...new Set(safeStorage.get('studio_palette', []).filter(c => /^#[0-9a-f]{6}$/i.test(c)))],
      lockedSlots: safeStorage.get('studio_locked', {}),
      history: safeStorage.get('studio_history', []).slice(0, 24),
      gradient: safeStorage.get('studio_gradient', { colors: ['#f59e0b', '#3b82f6'], angle: 90, type: 'linear' }),
      contrast: safeStorage.get('studio_contrast', { fg: '#ffffff', bg: '#1a1a1a' }),
      colorBlindness: 'normal'
  };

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
  
  function rgbToCmyk(rgb) {
      const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
      const k = 1 - Math.max(r, g, b);
      if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
      return {
          c: Math.round((1 - r - k) / (1 - k) * 100),
          m: Math.round((1 - g - k) / (1 - k) * 100),
          y: Math.round((1 - b - k) / (1 - k) * 100),
          k: Math.round(k * 100)
      };
  }

  function getRelativeLuminance(rgb) {
      const [rs, gs, bs] = [rgb.r, rgb.g, rgb.b].map(c => {
          c = c / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  function calculateAPCA(fgRgb, bgRgb) {
      const sRGBtoY = (c) => { c = c / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      const Ys = 0.2126729 * sRGBtoY(fgRgb.r) + 0.7151522 * sRGBtoY(fgRgb.g) + 0.0721750 * sRGBtoY(fgRgb.b);
      const Yb = 0.2126729 * sRGBtoY(bgRgb.r) + 0.7151522 * sRGBtoY(bgRgb.g) + 0.0721750 * sRGBtoY(bgRgb.b);
      const Sapc = Yb > Ys ? (Math.pow(Yb, 0.56) - Math.pow(Ys, 0.57)) * 1.14 : (Math.pow(Yb, 0.65) - Math.pow(Ys, 0.62)) * 1.14;
      return Math.abs(Sapc) < 0.1 ? Sapc * 25 : Sapc * 100;
  }

  const CB_MATRICES = {
      normal: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
      deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
      tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
      achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114]
  };
  function simulateColorBlindness(rgb, type) {
      const m = CB_MATRICES[type] || CB_MATRICES.normal;
      return {
          r: Math.max(0, Math.min(255, Math.round(m[0] * rgb.r + m[1] * rgb.g + m[2] * rgb.b))),
          g: Math.max(0, Math.min(255, Math.round(m[3] * rgb.r + m[4] * rgb.g + m[5] * rgb.b))),
          b: Math.max(0, Math.min(255, Math.round(m[6] * rgb.r + m[7] * rgb.g + m[8] * rgb.b)))
      };
  }
  function applyCB(hex) {
      if (State.colorBlindness === 'normal') return hex;
      return rgbToHex(simulateColorBlindness(hexToRgb(hex), State.colorBlindness));
  }

  const NAMED_COLORS = { '#ff0000': 'Red', '#00ff00': 'Lime', '#0000ff': 'Blue', '#ffff00': 'Yellow', '#00ffff': 'Cyan', '#ff00ff': 'Magenta', '#ffffff': 'White', '#000000': 'Black', '#808080': 'Gray', '#ffa500': 'Orange', '#800080': 'Purple', '#008000': 'Green', '#f59e0b': 'Amber', '#3b82f6': 'Blue', '#ef4444': 'Red', '#10b981': 'Emerald', '#8b5cf6': 'Violet', '#ec4899': 'Pink' };
  function getNearestColorName(hex) {
      const lower = hex.toLowerCase();
      if (NAMED_COLORS[lower]) return NAMED_COLORS[lower];
      const target = hexToRgb(hex);
      let nearest = null, minDist = Infinity;
      Object.entries(NAMED_COLORS).forEach(([colorHex, name]) => {
          const rgb = hexToRgb(colorHex);
          const dist = Math.sqrt(Math.pow(target.r - rgb.r, 2) + Math.pow(target.g - rgb.g, 2) + Math.pow(target.b - rgb.b, 2));
          if (dist < minDist) { minDist = dist; nearest = name; }
      });
      return minDist < 100 ? `~${nearest}` : '';
  }
  function getColorTemperature(h) { return ((h >= 0 && h < 60) || (h >= 270 && h < 360)) ? '🔥 Warm' : '❄️ Cool'; }

  let toastTimer;
  function showToast(message, type = 'info') {
      const existing = document.querySelector('.studio-toast');
      if (existing) existing.remove();
      if (toastTimer) clearTimeout(toastTimer);
      const toast = document.createElement('div');
      toast.className = `studio-toast studio-toast-${type}`;
      toast.textContent = message;
      document.body.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add('show'));
      toastTimer = setTimeout(() => {
          toast.classList.remove('show');
          setTimeout(() => toast.remove(), 300);
      }, 2000);
  }

  async function copyToClipboard(text, label) {
      try {
          await navigator.clipboard.writeText(text);
          showToast(`✓ ${label} copied!`, 'success');
      } catch (err) {
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
          document.body.appendChild(ta); ta.select();
          document.execCommand('copy'); document.body.removeChild(ta);
          showToast(`✓ ${label} copied!`, 'success');
      }
  }

  function initMainPicker() {
      const picker = document.getElementById('mainPicker');
      const hexInput = document.getElementById('hexInput');
      if (picker) picker.addEventListener('input', (e) => { State.currentColor = hexToHsl(e.target.value); updateAllDisplays(); });
      if (hexInput) {
          hexInput.addEventListener('input', (e) => {
              let hex = e.target.value.trim();
              if (!hex.startsWith('#')) hex = '#' + hex;
              if (/^#[0-9A-Fa-f]{6}$/.test(hex)) { picker.value = hex; State.currentColor = hexToHsl(hex); updateAllDisplays(); }
          });
          hexInput.addEventListener('blur', (e) => { e.target.value = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l).toUpperCase(); });
      }
      const randomBtn = document.getElementById('randomColorBtn');
      if (randomBtn) randomBtn.addEventListener('click', () => {
          State.currentColor = { h: Math.random() * 360, s: 60 + Math.random() * 35, l: 45 + Math.random() * 20 };
          if (picker) picker.value = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
          updateAllDisplays(); showToast('🎲 Random color', 'success');
      });
      updateAllDisplays();
  }

  function updateAllDisplays() {
      const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
      const rgb = hslToRgb(State.currentColor.h, State.currentColor.s, State.currentColor.l);
      const cmyk = rgbToCmyk(rgb);
      const picker = document.getElementById('mainPicker');
      const hexInput = document.getElementById('hexInput');
      if (picker) picker.value = hex;
      if (hexInput && document.activeElement !== hexInput) hexInput.value = hex.toUpperCase();
      setText('hexDisplay', hex.toUpperCase());
      setText('rgbDisplay', `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`);
      setText('hslDisplay', `hsl(${Math.round(State.currentColor.h)}, ${Math.round(State.currentColor.s)}%, ${Math.round(State.currentColor.l)}%)`);
      setText('cmykDisplay', `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`);
      setText('colorNameDisplay', getNearestColorName(hex));
      setText('temperatureDisplay', getColorTemperature(State.currentColor.h));
      const preview = document.getElementById('colorPreview');
      if (preview) preview.style.background = applyCB(hex);
      updateHarmonies();
      addToHistory(hex);
      updateColorBlindnessPreviews(); // <-- FIX: Update CB previews on every color change
      saveState();
  }

  function setText(id, text) { const el = document.getElementById(id); if (el) el.textContent = text; }

  function initHarmonies() {
      const harmonyType = document.getElementById('harmonyType');
      if (harmonyType) harmonyType.addEventListener('change', updateHarmonies);
  }

  function updateHarmonies() {
      const harmonyType = document.getElementById('harmonyType');
      const container = document.getElementById('harmonyColors');
      if (!harmonyType || !container) return;
      const type = harmonyType.value;
      const h = State.currentColor.h, s = State.currentColor.s, l = State.currentColor.l;
      container.innerHTML = '';
      let harmonies = [];
      switch (type) {
          case 'complementary': harmonies = [h, (h + 180) % 360]; break;
          case 'analogous': harmonies = [(h - 30 + 360) % 360, h, (h + 30) % 360]; break;
          case 'triadic': harmonies = [h, (h + 120) % 360, (h + 240) % 360]; break;
          case 'tetradic': harmonies = [h, (h + 60) % 360, (h + 180) % 360, (h + 240) % 360]; break;
          case 'square': harmonies = [h, (h + 90) % 360, (h + 180) % 360, (h + 270) % 360]; break;
          case 'split': harmonies = [h, (h + 150) % 360, (h + 210) % 360]; break;
          case 'monochromatic':
              for (let i = 0; i < 6; i++) addHarmonySwatch(hslToHex(h, s, 15 + i * 14), container, `L:${15 + i * 14}%`);
              return;
          case 'shades':
              for (let i = 0; i < 10; i++) addHarmonySwatch(hslToHex(h, s, 10 + i * 9), container, `${10 + i * 9}%`);
              return;
          case 'tints':
              for (let i = 0; i < 10; i++) addHarmonySwatch(hslToHex(h, Math.max(20, s - i * 8), 50 + i * 5), container, `${Math.round(s - i * 8)}%`);
              return;
      }
      harmonies.forEach(hue => addHarmonySwatch(hslToHex(hue, s, l), container, `${Math.round(hue)}°`));
  }

  function addHarmonySwatch(hex, container, label) {
      const swatch = document.createElement('div');
      swatch.className = 'harmony-swatch';
      swatch.style.background = applyCB(hex);
      swatch.setAttribute('role', 'button'); swatch.setAttribute('tabindex', '0');
      swatch.title = `${hex.toUpperCase()} (click to copy)`;
      const rgb = hexToRgb(hex);
      swatch.style.color = getRelativeLuminance(rgb) > 0.5 ? '#000' : '#fff';
      swatch.innerHTML = `<span class="swatch-label">${label}</span>`;
      const copyHandler = () => {
          copyToClipboard(hex.toUpperCase(), 'Color');
          swatch.classList.add('copied');
          setTimeout(() => swatch.classList.remove('copied'), 1000);
      };
      swatch.addEventListener('click', copyHandler);
      swatch.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copyHandler(); } });
      container.appendChild(swatch);
  }

  function initPalette() {
      document.getElementById('addToPalette')?.addEventListener('click', () => {
          const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
          if (State.palette.includes(hex)) return showToast('Already in palette', 'warning');
          State.palette.push(hex); renderPalette(); saveState(); showToast('✓ Added', 'success');
      });
      document.getElementById('generatePalette')?.addEventListener('click', () => {
          const baseH = State.currentColor.h; State.palette = []; State.lockedSlots = {};
          for (let i = 0; i < 6; i++) State.palette.push(hslToHex((baseH + (i * 60)) % 360, 60 + Math.random() * 30, 45 + Math.random() * 20));
          renderPalette(); saveState(); showToast('🎨 Palette generated', 'success');
      });
      document.getElementById('clearPalette')?.addEventListener('click', () => {
          if (State.palette.length === 0) return showToast('Empty', 'warning');
          State.palette = []; State.lockedSlots = {}; renderPalette(); saveState(); showToast('🗑️ Cleared', 'success');
      });
      document.getElementById('exportPalette')?.addEventListener('click', () => exportPalette(document.getElementById('paletteExportFormat')?.value || 'css'));
      renderPalette();
  }

  function renderPalette() {
      const container = document.getElementById('paletteColors');
      if (!container) return; container.innerHTML = '';
      if (State.palette.length === 0) { container.innerHTML = '<p class="palette-empty">Click "Add" or "Generate"</p>'; return; }
      State.palette.forEach((hex, index) => {
          const swatch = document.createElement('div');
          swatch.className = 'palette-swatch'; swatch.style.background = applyCB(hex);
          const rgb = hexToRgb(hex); swatch.style.color = getRelativeLuminance(rgb) > 0.5 ? '#000' : '#fff';
          const isLocked = State.lockedSlots[index];
          swatch.innerHTML = `<button class="lock-btn ${isLocked ? 'locked' : ''}" title="${isLocked ? 'Unlock' : 'Lock'}">${isLocked ? '🔒' : '🔓'}</button><span class="swatch-label">${hex.toUpperCase()}</span><button class="remove-btn">×</button>`;
          swatch.addEventListener('click', (e) => {
              if (e.target.closest('.lock-btn') || e.target.closest('.remove-btn')) return;
              const picker = document.getElementById('mainPicker');
              if (picker) { picker.value = hex; State.currentColor = hexToHsl(hex); updateAllDisplays(); }
          });
          swatch.querySelector('.lock-btn').addEventListener('click', (e) => {
              e.stopPropagation(); State.lockedSlots[index] = !State.lockedSlots[index];
              if (!State.lockedSlots[index]) delete State.lockedSlots[index];
              renderPalette(); saveState();
          });
          swatch.querySelector('.remove-btn').addEventListener('click', (e) => {
              e.stopPropagation(); State.palette.splice(index, 1);
              const newLocked = {};
              Object.keys(State.lockedSlots).forEach(k => {
                  const ki = parseInt(k);
                  if (ki < index) newLocked[ki] = true;
                  else if (ki > index) newLocked[ki - 1] = true;
              });
              State.lockedSlots = newLocked; renderPalette(); saveState();
          });
          container.appendChild(swatch);
      });
  }

  function exportPalette(format) {
      if (State.palette.length === 0) return showToast('Palette empty', 'warning');
      let content = '', filename = '', mime = '';
      if (format === 'css') {
          content = ':root {\n' + State.palette.map((hex, i) => `  --color-${i + 1}: ${hex.toUpperCase()};`).join('\n') + '\n}';
          filename = 'palette.css'; mime = 'text/css';
      } else if (format === 'scss') {
          content = State.palette.map((hex, i) => `$color-${i + 1}: ${hex.toUpperCase()};`).join('\n');
          filename = '_palette.scss'; mime = 'text/x-scss';
      } else if (format === 'tailwind') {
          const colors = State.palette.reduce((acc, hex, i) => { acc[`custom-${i + 1}`] = hex.toUpperCase(); return acc; }, {});
          content = `module.exports = { theme: { extend: { colors: ${JSON.stringify(colors, null, 4)} } } }`;
          filename = 'tailwind.config.js'; mime = 'text/javascript';
      } else if (format === 'json') {
          content = JSON.stringify({ palette: State.palette.map((hex, i) => ({ name: `Color ${i + 1}`, hex: hex.toUpperCase() })), generated: new Date().toISOString() }, null, 2);
          filename = 'palette.json'; mime = 'application/json';
      }
      if (content) downloadFile(content, filename, mime);
  }

  function initGradient() {
      document.getElementById('addGradientColor')?.addEventListener('click', () => {
          if (State.gradient.colors.length >= 6) return showToast('Max 6 stops', 'warning');
          State.gradient.colors.push(hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l));
          renderGradient(); saveState();
      });
      const angleSlider = document.getElementById('gradientAngle');
      if (angleSlider) {
          angleSlider.value = State.gradient.angle;
          const angleDisplay = document.getElementById('angleDisplay');
          if (angleDisplay) angleDisplay.textContent = State.gradient.angle + '°';
          angleSlider.addEventListener('input', (e) => {
              State.gradient.angle = parseInt(e.target.value);
              if (angleDisplay) angleDisplay.textContent = e.target.value + '°';
              renderGradient(); saveState();
          });
      }
      const typeSelect = document.getElementById('gradientType');
      if (typeSelect) {
          typeSelect.value = State.gradient.type;
          typeSelect.addEventListener('change', (e) => { State.gradient.type = e.target.value; renderGradient(); saveState(); });
      }
      document.getElementById('copyGradient')?.addEventListener('click', () => {
          const css = document.getElementById('gradientCSS');
          if (css) copyToClipboard(css.textContent, 'Gradient CSS');
      });
      document.getElementById('exportGradient')?.addEventListener('click', () => {
          const css = document.getElementById('gradientCSS');
          if (css) downloadFile(css.textContent, 'gradient.css', 'text/css');
      });
      renderGradient();
  }

  function renderGradient() {
      const preview = document.getElementById('gradientPreview');
      const cssOutput = document.getElementById('gradientCSS');
      const stopsContainer = document.getElementById('gradientStops');
      if (!preview || !cssOutput || !stopsContainer) return;
      const colors = State.gradient.colors.map(applyCB);
      let gradient;
      if (State.gradient.type === 'linear') gradient = `linear-gradient(${State.gradient.angle}deg, ${colors.join(', ')})`;
      else if (State.gradient.type === 'radial') gradient = `radial-gradient(circle, ${colors.join(', ')})`;
      else gradient = `conic-gradient(from ${State.gradient.angle}deg, ${colors.join(', ')})`;
      preview.style.background = gradient;
      cssOutput.textContent = `background: ${gradient};`;
      stopsContainer.innerHTML = '';
      State.gradient.colors.forEach((color, index) => {
          const stop = document.createElement('div');
          stop.className = 'gradient-stop';
          stop.innerHTML = `<input type="color" value="${color}" aria-label="Gradient color ${index + 1}"><button class="remove-stop" aria-label="Remove stop">×</button>`;
          stop.querySelector('input').addEventListener('input', (e) => {
              State.gradient.colors[index] = e.target.value; renderGradient(); saveState();
          });
          stop.querySelector('button').addEventListener('click', () => {
              if (State.gradient.colors.length <= 2) return showToast('Min 2 colors', 'warning');
              State.gradient.colors.splice(index, 1); renderGradient(); saveState();
          });
          stopsContainer.appendChild(stop);
      });
  }

  function initContrast() {
      const fgPicker = document.getElementById('contrastFg');
      const bgPicker = document.getElementById('contrastBg');
      const fgInput = document.getElementById('contrastFgHex');
      const bgInput = document.getElementById('contrastBgHex');
      if (fgPicker) {
          fgPicker.value = State.contrast.fg;
          fgPicker.addEventListener('input', (e) => {
              State.contrast.fg = e.target.value;
              if (fgInput) fgInput.value = e.target.value.toUpperCase();
              updateContrast(); saveState();
          });
      }
      if (bgPicker) {
          bgPicker.value = State.contrast.bg;
          bgPicker.addEventListener('input', (e) => {
              State.contrast.bg = e.target.value;
              if (bgInput) bgInput.value = e.target.value.toUpperCase();
              updateContrast(); saveState();
          });
      }
      if (fgInput) {
          fgInput.value = State.contrast.fg.toUpperCase();
          fgInput.addEventListener('input', (e) => {
              let hex = e.target.value.trim();
              if (!hex.startsWith('#')) hex = '#' + hex;
              if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                  State.contrast.fg = hex.toLowerCase();
                  if (fgPicker) fgPicker.value = hex;
                  updateContrast(); saveState();
              }
          });
      }
      if (bgInput) {
          bgInput.value = State.contrast.bg.toUpperCase();
          bgInput.addEventListener('input', (e) => {
              let hex = e.target.value.trim();
              if (!hex.startsWith('#')) hex = '#' + hex;
              if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                  State.contrast.bg = hex.toLowerCase();
                  if (bgPicker) bgPicker.value = hex;
                  updateContrast(); saveState();
              }
          });
      }
      document.getElementById('swapContrast')?.addEventListener('click', () => {
          [State.contrast.fg, State.contrast.bg] = [State.contrast.bg, State.contrast.fg];
          if (fgPicker) fgPicker.value = State.contrast.fg;
          if (bgPicker) bgPicker.value = State.contrast.bg;
          if (fgInput) fgInput.value = State.contrast.fg.toUpperCase();
          if (bgInput) bgInput.value = State.contrast.bg.toUpperCase();
          updateContrast(); saveState(); showToast('🔄 Swapped', 'success');
      });
      document.getElementById('suggestAccessible')?.addEventListener('click', () => {
          const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
          const rgb = hexToRgb(hex); const lum = getRelativeLuminance(rgb);
          const suggestedBg = lum > 0.5 ? hslToHex(State.currentColor.h, 10, 15) : hslToHex(State.currentColor.h, 10, 95);
          State.contrast.fg = hex; State.contrast.bg = suggestedBg;
          if (fgPicker) fgPicker.value = hex; if (bgPicker) bgPicker.value = suggestedBg;
          if (fgInput) fgInput.value = hex.toUpperCase(); if (bgInput) bgInput.value = suggestedBg.toUpperCase();
          updateContrast(); saveState(); showToast('💡 Suggested accessible pair', 'success');
      });
      updateContrast();
  }

  function updateContrast() {
      const preview = document.getElementById('contrastPreview');
      const ratioDisplay = document.getElementById('contrastRatio');
      const apcaDisplay = document.getElementById('apcaRatio');
      const polarityDisplay = document.getElementById('polarityDisplay');
      if (!preview || !ratioDisplay) return;
      const fg = State.contrast.fg, bg = State.contrast.bg;
      const fgRgb = hexToRgb(fg), bgRgb = hexToRgb(bg);
      const fgLum = getRelativeLuminance(fgRgb), bgLum = getRelativeLuminance(bgRgb);
      const lighter = Math.max(fgLum, bgLum), darker = Math.min(fgLum, bgLum);
      const ratio = (lighter + 0.05) / (darker + 0.05);
      const apca = calculateAPCA(fgRgb, bgRgb);
      preview.style.color = fg; preview.style.background = bg;
      ratioDisplay.textContent = ratio.toFixed(2) + ':1';
      if (apcaDisplay) apcaDisplay.textContent = Math.abs(apca).toFixed(0) + ' Lc';
      if (polarityDisplay) polarityDisplay.textContent = fgLum < bgLum ? '🌙 Dark on Light' : '☀️ Light on Dark';
      ratioDisplay.className = 'contrast-ratio ' + (ratio >= 7 ? 'pass-aaa' : ratio >= 4.5 ? 'pass-aa' : ratio >= 3 ? 'pass-aa-large' : 'fail');
      const results = { 'AA-normal': ratio >= 4.5, 'AA-large': ratio >= 3, 'AAA-normal': ratio >= 7, 'AAA-large': ratio >= 4.5 };
      Object.keys(results).forEach(key => {
          const el = document.getElementById(`wcag-${key}`);
          if (el) { el.className = 'wcag-badge ' + (results[key] ? 'pass' : 'fail'); el.textContent = results[key] ? '✓ Pass' : '✗ Fail'; }
      });
  }

  function initColorBlindness() {
      document.querySelectorAll('.colorblind-btn').forEach(btn => {
          btn.addEventListener('click', () => {
              document.querySelectorAll('.colorblind-btn').forEach(b => b.classList.remove('active'));
              btn.classList.add('active');
              State.colorBlindness = btn.dataset.type;
              updateAllDisplays(); 
              renderPalette(); 
              renderGradient();
              showToast(`👁️ ${btn.textContent}`, 'info');
          });
      });
      updateColorBlindnessPreviews(); // Initialize previews
  }

  // FIX: New function to explicitly update the dedicated CB preview boxes
  function updateColorBlindnessPreviews() {
      const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
      const mainPreview = document.getElementById('cb-preview-main');
      if (mainPreview) {
          mainPreview.style.background = applyCB(hex);
      }
      
      const palettePreview = document.getElementById('cb-preview-palette');
      if (palettePreview) {
          const colors = ['#f59e0b', '#3b82f6', '#10b981'];
          const cbColors = colors.map(c => applyCB(c));
          palettePreview.style.background = `linear-gradient(90deg, ${cbColors.join(', ')})`;
      }
  }

  let historyDebounce;
  function addToHistory(hex) {
      clearTimeout(historyDebounce);
      historyDebounce = setTimeout(() => {
          hex = hex.toUpperCase();
          State.history = State.history.filter(c => c !== hex);
          State.history.unshift(hex);
          if (State.history.length > 24) State.history = State.history.slice(0, 24);
          saveState(); renderHistory();
      }, 300);
  }

  function renderHistory() {
      const container = document.getElementById('historyColors');
      if (!container) return; container.innerHTML = '';
      if (State.history.length === 0) { container.innerHTML = '<p class="history-empty">No history yet</p>'; return; }
      State.history.forEach(hex => {
          const swatch = document.createElement('div');
          swatch.className = 'history-swatch'; swatch.style.background = applyCB(hex); swatch.title = hex;
          swatch.setAttribute('role', 'button'); swatch.setAttribute('tabindex', '0');
          swatch.addEventListener('click', () => {
              const picker = document.getElementById('mainPicker');
              if (picker) { picker.value = hex; State.currentColor = hexToHsl(hex); updateAllDisplays(); }
          });
          container.appendChild(swatch);
      });
  }

  function setupKeyboardShortcuts() {
      document.addEventListener('keydown', (e) => {
          const tag = e.target.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (e.key === ' ') { e.preventDefault(); document.getElementById('randomColorBtn')?.click(); }
          else if (e.key === 'a' || e.key === 'A') { document.getElementById('addToPalette')?.click(); }
          else if (e.key === 'g' || e.key === 'G') { document.getElementById('generatePalette')?.click(); }
      });
  }

  function saveState() {
      safeStorage.set('studio_palette', State.palette);
      safeStorage.set('studio_locked', State.lockedSlots);
      safeStorage.set('studio_history', State.history);
      safeStorage.set('studio_gradient', State.gradient);
      safeStorage.set('studio_contrast', State.contrast);
  }

  function initColorStudio() {
      initMainPicker(); initHarmonies(); initPalette(); initGradient();
      initContrast(); initColorBlindness(); renderHistory();
      setupKeyboardShortcuts();
  }

  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initColorStudio);
  } else {
      initColorStudio();
  }
css_content: |
  .color-studio { display: grid; gap: 1.5rem; max-width: 1200px; margin: 0 auto; }
  .studio-section { background: var(--bg-secondary); border-radius: 16px; padding: 1.5rem; border: 1px solid var(--border); box-shadow: var(--shadow); }
  .section-heading { font-size: 1.25rem; color: var(--accent); margin: 0 0 1.25rem 0; padding-bottom: 0.75rem; border-bottom: 2px solid var(--border); font-weight: 700; display: flex; align-items: center; gap: 0.5rem; }
  .main-picker-area { display: grid; grid-template-columns: auto 1fr; gap: 1.5rem; align-items: start; }
  .picker-controls { display: flex; flex-direction: column; gap: 0.75rem; }
  .picker-inputs { display: flex; gap: 0.5rem; align-items: center; }
  #mainPicker { width: 120px; height: 120px; border: 3px solid var(--border); border-radius: 12px; cursor: pointer; background: none; padding: 4px; }
  #mainPicker::-webkit-color-swatch-wrapper { padding: 0; }
  #mainPicker::-webkit-color-swatch { border: none; border-radius: 8px; }
  #hexInput { flex: 1; padding: 0.75rem 1rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 8px; color: var(--text-primary); font-family: 'JetBrains Mono', monospace; font-size: 1.1rem; font-weight: 600; text-transform: uppercase; }
  #hexInput:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-light); }
  .icon-btn { background: var(--bg-primary); border: 2px solid var(--border); color: var(--text-primary); width: 44px; height: 44px; border-radius: 8px; cursor: pointer; font-size: 1.3rem; transition: all 0.2s; display: flex; align-items: center; justify-content: center; }
  .icon-btn:hover { background: var(--accent); color: var(--bg-primary); border-color: var(--accent); transform: translateY(-2px); }
  .color-preview-large { height: 80px; border-radius: 12px; border: 2px solid var(--border); transition: background 0.3s; margin-top: 0.75rem; }
  .color-info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-top: 1rem; }
  .format-box { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; background: var(--bg-primary); border-radius: 8px; border: 1px solid var(--border); }
  .format-label { color: var(--accent); font-weight: 700; min-width: 50px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.5px; }
  .format-value { flex: 1; font-family: 'JetBrains Mono', monospace; color: var(--text-primary); font-size: 0.9rem; font-weight: 600; }
  .copy-btn { background: transparent; border: 1px solid var(--accent); color: var(--accent); padding: 0.3rem 0.75rem; border-radius: 6px; cursor: pointer; font-size: 0.75rem; font-weight: 600; transition: all 0.2s; font-family: inherit; }
  .copy-btn:hover { background: var(--accent); color: var(--bg-primary); }
  .harmony-controls { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; align-items: center; }
  .harmony-controls select { padding: 0.6rem 1rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 8px; color: var(--text-primary); font-family: inherit; font-size: 0.95rem; cursor: pointer; }
  .harmony-colors { display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 0.75rem; }
  .harmony-swatch { aspect-ratio: 1; border-radius: 10px; cursor: pointer; transition: all 0.2s; border: 3px solid transparent; position: relative; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.7rem; font-family: 'JetBrains Mono', monospace; }
  .harmony-swatch:hover { transform: scale(1.1); border-color: var(--accent); box-shadow: 0 8px 20px rgba(0,0,0,0.3); z-index: 10; }
  .harmony-swatch.copied { border-color: #22c55e; }
  .harmony-swatch.copied::after { content: '✓'; position: absolute; font-size: 1.5rem; color: #22c55e; text-shadow: 0 0 4px rgba(0,0,0,0.5); }
  .swatch-label { background: rgba(0,0,0,0.6); color: white; padding: 0.2rem 0.4rem; border-radius: 4px; font-size: 0.65rem; }
  .palette-actions { display: flex; gap: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap; }
  .btn { padding: 0.65rem 1.25rem; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.2s; border: 2px solid transparent; font-size: 0.9rem; font-family: inherit; display: inline-flex; align-items: center; gap: 0.4rem; }
  .btn-primary { background: var(--accent); color: var(--bg-primary); }
  .btn-primary:hover { background: var(--accent-hover); transform: translateY(-2px); box-shadow: 0 4px 12px var(--accent-glow); }
  .btn-secondary { background: transparent; border-color: var(--border); color: var(--text-primary); }
  .btn-secondary:hover { background: var(--bg-primary); border-color: var(--accent); color: var(--accent); }
  .btn-small { padding: 0.4rem 0.8rem; font-size: 0.8rem; }
  .palette-colors { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 0.75rem; min-height: 100px; }
  .palette-swatch { aspect-ratio: 1; border-radius: 10px; cursor: grab; position: relative; transition: all 0.2s; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 0.5rem; overflow: hidden; border: 2px solid transparent; }
  .palette-swatch:hover { transform: scale(1.05); border-color: var(--accent); box-shadow: 0 8px 20px rgba(0,0,0,0.3); }
  .lock-btn { position: absolute; top: 4px; left: 4px; background: rgba(0,0,0,0.5); border: none; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; font-size: 0.8rem; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
  .lock-btn:hover { background: rgba(0,0,0,0.8); transform: scale(1.1); }
  .remove-btn { position: absolute; top: 4px; right: 4px; background: rgba(239, 68, 68, 0.9); color: white; border: none; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; font-size: 1rem; line-height: 1; display: flex; align-items: center; justify-content: center; transition: all 0.2s; opacity: 0; }
  .palette-swatch:hover .remove-btn { opacity: 1; }
  .remove-btn:hover { background: #dc2626; transform: scale(1.2) rotate(90deg); }
  .palette-empty { grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 2rem; border: 2px dashed var(--border); border-radius: 10px; font-style: italic; }
  .controls-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
  .control-box { display: flex; flex-direction: column; gap: 0.5rem; }
  .control-box label { color: var(--text-primary); font-size: 0.95rem; font-weight: 600; }
  .control-box select, .control-box input[type="range"] { padding: 0.7rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; font-family: inherit; }
  .control-box input[type="range"] { padding: 0; accent-color: var(--accent); cursor: pointer; }
  .steps-value { color: var(--accent); font-weight: 700; font-size: 1.1rem; font-family: 'JetBrains Mono', monospace; }
  .gradient-result { height: 140px; border-radius: 12px; margin-bottom: 1rem; border: 2px solid var(--border); transition: background 0.3s; }
  .gradient-stops { display: flex; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; padding: 1rem; background: var(--bg-primary); border-radius: 10px; border: 1px solid var(--border); }
  .gradient-stop { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; }
  .gradient-stop input[type="color"] { width: 60px; height: 60px; border: 2px solid var(--border); border-radius: 8px; cursor: pointer; background: none; padding: 2px; }
  .gradient-stop input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
  .gradient-stop input[type="color"]::-webkit-color-swatch { border: none; border-radius: 6px; }
  .remove-stop { background: rgba(239, 68, 68, 0.9); color: white; border: none; width: 22px; height: 22px; border-radius: 50%; cursor: pointer; font-size: 0.9rem; line-height: 1; transition: all 0.2s; }
  .remove-stop:hover { background: #dc2626; transform: scale(1.2); }
  .css-code, .export-code { background: var(--bg-primary); padding: 1rem; border-radius: 8px; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: var(--accent); word-break: break-all; border-left: 4px solid var(--accent); white-space: pre-wrap; max-height: 200px; overflow-y: auto; }
  .contrast-controls { display: grid; grid-template-columns: 1fr 1fr auto; gap: 1rem; margin-bottom: 1rem; align-items: end; }
  .contrast-controls label { display: block; color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 0.4rem; font-weight: 600; }
  .contrast-controls input[type="color"] { width: 100%; height: 60px; border: 2px solid var(--border); border-radius: 8px; cursor: pointer; background: none; padding: 2px; }
  .swap-btn { background: var(--bg-primary); border: 2px solid var(--border); color: var(--text-primary); width: 50px; height: 50px; border-radius: 50%; cursor: pointer; font-size: 1.3rem; transition: all 0.2s; display: flex; align-items: center; justify-content: center; }
  .swap-btn:hover { background: var(--accent); color: var(--bg-primary); border-color: var(--accent); transform: rotate(180deg); }
  .contrast-preview-box { padding: 2rem; border-radius: 12px; text-align: center; margin-bottom: 1rem; border: 2px solid var(--border); transition: all 0.3s; }
  .contrast-preview-box h3 { font-size: 1.5rem; margin-bottom: 0.5rem; }
  .contrast-ratios { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1.5rem 0; }
  .ratio-box { background: var(--bg-primary); padding: 1rem; border-radius: 10px; text-align: center; border: 1px solid var(--border); }
  .ratio-label { font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.5px; }
  .ratio-value { font-size: 2rem; font-weight: 800; font-family: 'JetBrains Mono', monospace; }
  .ratio-value.pass-aaa { color: #22c55e; }
  .ratio-value.pass-aa { color: #f59e0b; }
  .ratio-value.pass-aa-large { color: #eab308; }
  .ratio-value.fail { color: #ef4444; }
  .wcag-results { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; }
  .wcag-item { display: flex; flex-direction: column; gap: 0.4rem; padding: 0.75rem; background: var(--bg-primary); border-radius: 8px; border: 1px solid var(--border); }
  .wcag-label { font-size: 0.75rem; color: var(--text-secondary); font-weight: 600; }
  .wcag-badge { padding: 0.4rem 0.75rem; border-radius: 6px; font-weight: 700; font-size: 0.9rem; text-align: center; transition: all 0.3s; }
  .wcag-badge.pass { background: rgba(34, 197, 94, 0.15); color: #22c55e; border: 1px solid #22c55e; }
  .wcag-badge.fail { background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid #ef4444; }
  .colorblind-controls { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
  .colorblind-btn { padding: 0.5rem 1rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 8px; color: var(--text-primary); font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.2s; font-family: inherit; }
  .colorblind-btn:hover, .colorblind-btn.active { background: var(--accent); color: var(--bg-primary); border-color: var(--accent); }
  .history-colors { display: grid; grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); gap: 0.5rem; }
  .history-swatch { aspect-ratio: 1; border-radius: 8px; cursor: pointer; transition: all 0.2s; border: 2px solid transparent; }
  .history-swatch:hover { transform: scale(1.15); border-color: var(--accent); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
  .history-empty { grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 1.5rem; font-style: italic; }
  .studio-toast { position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%) translateY(20px); background: var(--accent); color: var(--bg-primary); padding: 0.75rem 1.5rem; border-radius: 50px; font-weight: 600; font-size: 0.9rem; z-index: 10000; box-shadow: 0 10px 30px var(--accent-glow); opacity: 0; transition: all 0.3s ease; pointer-events: none; }
  .studio-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .studio-toast-success { background: #10b981; box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4); }
  .studio-toast-warning { background: #f59e0b; color: #000; }
  .studio-toast-error { background: #ef4444; box-shadow: 0 10px 30px rgba(239, 68, 68, 0.4); }
  @media (max-width: 768px) {
      .main-picker-area { grid-template-columns: 1fr; }
      .controls-grid, .contrast-controls { grid-template-columns: 1fr; }
      .contrast-ratios { grid-template-columns: 1fr; }
      .palette-actions, .button-row { flex-direction: column; align-items: stretch; }
      .btn { justify-content: center; }
  }
---
<div class="color-studio">

  <div class="studio-section">
    <h3 class="section-heading">🎯 Color Picker</h3>
    <div class="main-picker-area">
      <div class="picker-controls">
        <input type="color" id="mainPicker" value="#f59e0b" aria-label="Color picker">
        <div style="display: flex; gap: 0.5rem;">
          <button id="randomColorBtn" class="icon-btn" title="Random color (Space)" aria-label="Generate random color">🎲</button>
        </div>
      </div>
      <div>
        <div class="picker-inputs">
          <input type="text" id="hexInput" value="#F59E0B" maxlength="7" placeholder="#HEX" aria-label="Hex color input">
        </div>
        <div class="color-preview-large" id="colorPreview" style="background: #f59e0b;"></div>
        <div class="color-info-grid">
          <div class="format-box">
            <span class="format-label">HEX</span>
            <span class="format-value" id="hexDisplay">#F59E0B</span>
            <button class="copy-btn" data-copy="hexDisplay">Copy</button>
          </div>
          <div class="format-box">
            <span class="format-label">RGB</span>
            <span class="format-value" id="rgbDisplay">rgb(245, 158, 11)</span>
            <button class="copy-btn" data-copy="rgbDisplay">Copy</button>
          </div>
          <div class="format-box">
            <span class="format-label">HSL</span>
            <span class="format-value" id="hslDisplay">hsl(38, 92%, 50%)</span>
            <button class="copy-btn" data-copy="hslDisplay">Copy</button>
          </div>
          <div class="format-box">
            <span class="format-label">CMYK</span>
            <span class="format-value" id="cmykDisplay">cmyk(0%, 36%, 96%, 4%)</span>
            <button class="copy-btn" data-copy="cmykDisplay">Copy</button>
          </div>
          <div class="format-box">
            <span class="format-label">Name</span>
            <span class="format-value" id="colorNameDisplay">~Amber</span>
          </div>
          <div class="format-box">
            <span class="format-label">Temp</span>
            <span class="format-value" id="temperatureDisplay">🔥 Warm</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="studio-section">
    <h3 class="section-heading">🎭 Color Harmonies</h3>
    <div class="harmony-controls">
      <select id="harmonyType" aria-label="Harmony type">
        <option value="complementary">Complementary</option>
        <option value="analogous">Analogous</option>
        <option value="triadic">Triadic</option>
        <option value="tetradic">Tetradic (Rectangle)</option>
        <option value="square">Square</option>
        <option value="split">Split-Complementary</option>
        <option value="monochromatic">Monochromatic</option>
        <option value="shades">Shades</option>
        <option value="tints">Tints</option>
      </select>
    </div>
    <div id="harmonyColors" class="harmony-colors"></div>
  </div>

  <div class="studio-section">
    <h3 class="section-heading">🎨 Palette Builder</h3>
    <div class="palette-actions">
      <button id="addToPalette" class="btn btn-primary">➕ Add Current</button>
      <button id="generatePalette" class="btn btn-secondary">🎲 Generate</button>
      <button id="clearPalette" class="btn btn-secondary btn-small">🗑️ Clear</button>
      <select id="paletteExportFormat" style="padding: 0.4rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: inherit;">
        <option value="css">CSS</option>
        <option value="scss">SCSS</option>
        <option value="tailwind">Tailwind</option>
        <option value="json">JSON</option>
      </select>
      <button id="exportPalette" class="btn btn-secondary btn-small">⬇️ Download</button>
    </div>
    <div id="paletteColors" class="palette-colors"></div>
  </div>

  <div class="studio-section">
    <h3 class="section-heading">🌈 Gradient Generator</h3>
    <div class="gradient-result" id="gradientPreview"></div>
    <div class="controls-grid">
      <div class="control-box">
        <label for="gradientType">Type</label>
        <select id="gradientType">
          <option value="linear">Linear</option>
          <option value="radial">Radial</option>
          <option value="conic">Conic</option>
        </select>
      </div>
      <div class="control-box">
        <label for="gradientAngle">Angle: <span id="angleDisplay" class="steps-value">90°</span></label>
        <input type="range" id="gradientAngle" min="0" max="360" value="90" aria-label="Gradient angle">
      </div>
    </div>
    <div id="gradientStops" class="gradient-stops"></div>
    <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
      <button id="addGradientColor" class="btn btn-secondary btn-small">➕ Add Stop</button>
      <button id="copyGradient" class="btn btn-secondary btn-small">📋 Copy CSS</button>
      <button id="exportGradient" class="btn btn-secondary btn-small">⬇️ Download CSS</button>
    </div>
    <div id="gradientCSS" class="css-code">background: linear-gradient(...);</div>
  </div>

  <div class="studio-section">
    <h3 class="section-heading">♿ Contrast Checker (WCAG 2.1 + APCA)</h3>
    <div class="contrast-controls">
      <div>
        <label for="contrastFg">Foreground (Text)</label>
        <input type="color" id="contrastFg" value="#ffffff" aria-label="Foreground color">
        <input type="text" id="contrastFgHex" value="#FFFFFF" maxlength="7" style="width: 100%; margin-top: 0.5rem; padding: 0.5rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: monospace; text-align: center;">
      </div>
      <div>
        <label for="contrastBg">Background</label>
        <input type="color" id="contrastBg" value="#1a1a1a" aria-label="Background color">
        <input type="text" id="contrastBgHex" value="#1A1A1A" maxlength="7" style="width: 100%; margin-top: 0.5rem; padding: 0.5rem; background: var(--bg-primary); border: 2px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: monospace; text-align: center;">
      </div>
      <button id="swapContrast" class="swap-btn" title="Swap colors" aria-label="Swap foreground and background">🔄</button>
    </div>
    <div class="contrast-preview-box" id="contrastPreview" style="background: #1a1a1a; color: #ffffff;">
      <h3>Sample Text</h3>
      <p>The quick brown fox jumps over the lazy dog.</p>
    </div>
    <div class="contrast-ratios">
      <div class="ratio-box">
        <div class="ratio-label">WCAG 2.1 Ratio</div>
        <div class="ratio-value" id="contrastRatio">21.00:1</div>
      </div>
      <div class="ratio-box">
        <div class="ratio-label">APCA (WCAG 3.0)</div>
        <div class="ratio-value" id="apcaRatio" style="color: var(--accent);">106 Lc</div>
        <div id="polarityDisplay" style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">🌙 Dark on Light</div>
      </div>
    </div>
    <div class="wcag-results">
      <div class="wcag-item">
        <span class="wcag-label">AA Normal (≥4.5:1)</span>
        <span id="wcag-AA-normal" class="wcag-badge pass">✓ Pass</span>
      </div>
      <div class="wcag-item">
        <span class="wcag-label">AA Large (≥3:1)</span>
        <span id="wcag-AA-large" class="wcag-badge pass">✓ Pass</span>
      </div>
      <div class="wcag-item">
        <span class="wcag-label">AAA Normal (≥7:1)</span>
        <span id="wcag-AAA-normal" class="wcag-badge pass">✓ Pass</span>
      </div>
      <div class="wcag-item">
        <span class="wcag-label">AAA Large (≥4.5:1)</span>
        <span id="wcag-AAA-large" class="wcag-badge pass">✓ Pass</span>
      </div>
    </div>
    <div style="text-align: center; margin-top: 1rem;">
      <button id="suggestAccessible" class="btn btn-secondary btn-small">💡 Suggest Accessible Pair</button>
    </div>
  </div>

  <div class="studio-section">
    <h3 class="section-heading">👁️ Color Blindness Simulator</h3>
    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">See how your current color and palette appear to people with different types of color vision deficiency. This also updates the main previews above.</p>
    
    <div class="colorblind-controls">
      <button class="colorblind-btn active" data-type="normal">Normal Vision</button>
      <button class="colorblind-btn" data-type="protanopia">Protanopia (Red-blind)</button>
      <button class="colorblind-btn" data-type="deuteranopia">Deuteranopia (Green-blind)</button>
      <button class="colorblind-btn" data-type="tritanopia">Tritanopia (Blue-blind)</button>
      <button class="colorblind-btn" data-type="achromatopsia">Achromatopsia (Total)</button>
    </div>

    <!-- FIX: Added dedicated preview boxes so the effect is instantly visible -->
    <div style="margin-top: 1.5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem;">
      <div style="text-align: center;">
        <div id="cb-preview-main" style="height: 80px; border-radius: 8px; border: 2px solid var(--border); margin-bottom: 0.5rem;"></div>
        <span style="font-size: 0.8rem; color: var(--text-secondary);">Current Color</span>
      </div>
      <div style="text-align: center;">
        <div id="cb-preview-palette" style="height: 80px; border-radius: 8px; border: 2px solid var(--border); margin-bottom: 0.5rem; background: linear-gradient(90deg, #f59e0b, #3b82f6, #10b981);"></div>
        <span style="font-size: 0.8rem; color: var(--text-secondary);">Sample Palette</span>
      </div>
    </div>
  </div>

  <div class="studio-section">
    <h3 class="section-heading">🕐 Recently Used</h3>
    <div id="historyColors" class="history-colors"></div>
  </div>

</div>
