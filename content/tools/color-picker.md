---
title: "Advanced Color Studio"
icon: "🎨"
description: "Professional color picker with harmonies, palettes, gradients, WCAG contrast checker, color blindness simulation, and CMYK support."
js_content: |
  'use strict';
  
  // ========================================
  // STATE MANAGEMENT
  // ========================================
  const State = {
      currentColor: { h: 38, s: 92, l: 50 },
      palette: JSON.parse(localStorage.getItem('colorPalette') || '[]'),
      history: JSON.parse(localStorage.getItem('colorHistory') || '[]'),
      paletteHistory: [],
      paletteFuture: [],
      gradient: { 
          colors: ['#f59e0b', '#3b82f6'], 
          angle: 90, 
          type: 'linear',
          preset: null
      },
      contrast: { fg: '#ffffff', bg: '#1a1a1a' },
      colorBlindness: 'normal',
      gradientPresets: {
          sunset: ['#ff6b6b', '#feca57', '#48dbfb'],
          ocean: ['#667eea', '#764ba2', '#f093fb'],
          forest: ['#134e5e', '#71b280'],
          fire: ['#f12711', '#f5af19'],
          neon: ['#00f260', '#0575e6'],
          candy: ['#ee0979', '#ff6a00']
      }
  };
  
  // ========================================
  // INITIALIZATION
  // ========================================
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initColorStudio);
  } else {
      initColorStudio();
  }
  
  function initColorStudio() {
      initMainPicker();
      initHarmonies();
      initPalette();
      initGradient();
      initContrast();
      initColorBlindness();
      renderHistory();
      setupKeyboardShortcuts();
      setupCopyButtons();
  }
  
  // ========================================
  // 1. MAIN COLOR PICKER
  // ========================================
  function initMainPicker() {
      const picker = document.getElementById('mainPicker');
      const hexInput = document.getElementById('hexInput');
      const randomBtn = document.getElementById('randomColorBtn');
      const eyedropperBtn = document.getElementById('eyedropperBtn');
      
      if (!picker || !hexInput) return;
      
      picker.addEventListener('input', (e) => {
          const hex = e.target.value;
          State.currentColor = hexToHsl(hex);
          updateAllDisplays();
      });
      
      hexInput.addEventListener('input', (e) => {
          let hex = e.target.value.trim();
          if (!hex.startsWith('#')) hex = '#' + hex;
          if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
              picker.value = hex;
              State.currentColor = hexToHsl(hex);
              updateAllDisplays();
          }
      });
      
      hexInput.addEventListener('blur', (e) => {
          const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
          e.target.value = hex.toUpperCase();
      });
      
      // Random color button
      if (randomBtn) {
          randomBtn.addEventListener('click', () => {
              const h = Math.random() * 360;
              const s = 60 + Math.random() * 35;
              const l = 45 + Math.random() * 20;
              const hex = hslToHex(h, s, l);
              picker.value = hex;
              State.currentColor = { h, s, l };
              updateAllDisplays();
              showToast('🎲 Random color generated', 'success');
          });
      }
      
      // Eyedropper API with graceful fallback
      if (eyedropperBtn) {
          if ('EyeDropper' in window) {
              eyedropperBtn.addEventListener('click', async () => {
                  try {
                      const eyeDropper = new EyeDropper();
                      const result = await eyeDropper.open();
                      picker.value = result.sRGBHex;
                      State.currentColor = hexToHsl(result.sRGBHex);
                      updateAllDisplays();
                      showToast('💉 Color picked from screen', 'success');
                  } catch (e) {
                      // User cancelled
                  }
              });
          } else {
              eyedropperBtn.style.display = 'none';
              eyedropperBtn.title = 'Not supported in this browser';
          }
      }
      
      updateAllDisplays();
  }
  
  function updateAllDisplays() {
      const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
      const rgb = hslToRgb(State.currentColor.h, State.currentColor.s, State.currentColor.l);
      const cmyk = rgbToCmyk(rgb);
      const hsl = `hsl(${Math.round(State.currentColor.h)}, ${Math.round(State.currentColor.s)}%, ${Math.round(State.currentColor.l)}%)`;
      const colorName = getNearestColorName(hex);
      const temperature = getColorTemperature(State.currentColor.h);
      
      // Update picker and inputs
      const picker = document.getElementById('mainPicker');
      const hexInput = document.getElementById('hexInput');
      if (picker) picker.value = hex;
      if (hexInput && document.activeElement !== hexInput) hexInput.value = hex.toUpperCase();
      
      // Update displays
      updateTextContent('hexDisplay', hex.toUpperCase());
      updateTextContent('rgbDisplay', `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`);
      updateTextContent('hslDisplay', hsl);
      updateTextContent('cmykDisplay', `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`);
      updateTextContent('colorNameDisplay', colorName);
      updateTextContent('temperatureDisplay', temperature);
      
      // Update preview
      const preview = document.getElementById('colorPreview');
      if (preview) preview.style.background = hex;
      
      // Update harmonies
      updateHarmonies();
      
      // Add to history (debounced)
      addToHistory(hex);
  }
  
  function updateTextContent(id, text) {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
  }
  
  // ========================================
  // 2. COLOR HARMONIES
  // ========================================
  function initHarmonies() {
      const harmonyType = document.getElementById('harmonyType');
      if (harmonyType) {
          harmonyType.addEventListener('change', updateHarmonies);
      }
  }
  
  function updateHarmonies() {
      const harmonyType = document.getElementById('harmonyType');
      if (!harmonyType) return;
      
      const type = harmonyType.value;
      const h = State.currentColor.h;
      const s = State.currentColor.s;
      const l = State.currentColor.l;
      let harmonies = [];
      
      const container = document.getElementById('harmonyColors');
      if (!container) return;
      
      container.innerHTML = '';
      
      switch(type) {
          case 'complementary':
              harmonies = [h, (h + 180) % 360];
              break;
          case 'analogous':
              harmonies = [(h - 30 + 360) % 360, h, (h + 30) % 360];
              break;
          case 'triadic':
              harmonies = [h, (h + 120) % 360, (h + 240) % 360];
              break;
          case 'tetradic':
              harmonies = [h, (h + 90) % 360, (h + 180) % 360, (h + 270) % 360];
              break;
          case 'split':
              harmonies = [h, (h + 150) % 360, (h + 210) % 360];
              break;
          case 'square':
              harmonies = [h, (h + 90) % 360, (h + 180) % 360, (h + 270) % 360];
              break;
          case 'monochromatic':
              for (let i = 0; i < 6; i++) {
                  const lightness = 15 + (i * 14);
                  const hex = hslToHex(h, s, Math.min(95, lightness));
                  addHarmonySwatch(hex, container, `L:${lightness}%`);
              }
              return;
          case 'shades':
              for (let i = 0; i < 10; i++) {
                  const lightness = 10 + (i * 9);
                  const hex = hslToHex(h, s, Math.min(95, lightness));
                  addHarmonySwatch(hex, container, `${lightness}%`);
              }
              return;
          case 'tints':
              for (let i = 0; i < 10; i++) {
                  const lightness = 50 + (i * 5);
                  const saturation = Math.max(20, s - (i * 8));
                  const hex = hslToHex(h, saturation, Math.min(98, lightness));
                  addHarmonySwatch(hex, container, `${Math.round(saturation)}%`);
              }
              return;
      }
      
      harmonies.forEach(hue => {
          const hex = hslToHex(hue, s, l);
          addHarmonySwatch(hex, container, `${Math.round(hue)}°`);
      });
  }
  
  function addHarmonySwatch(hex, container, label) {
      const swatch = document.createElement('div');
      swatch.className = 'harmony-swatch';
      swatch.style.background = hex;
      swatch.setAttribute('role', 'button');
      swatch.setAttribute('aria-label', `Copy color ${hex}`);
      swatch.setAttribute('tabindex', '0');
      
      const luminance = getRelativeLuminance(hexToRgbObj(hex));
      swatch.style.color = luminance > 0.5 ? '#000' : '#fff';
      swatch.innerHTML = `<span class="swatch-label">${label}</span>`;
      
      const copyHandler = () => {
          copyToClipboard(hex.toUpperCase(), 'Color copied');
          swatch.classList.add('copied');
          setTimeout(() => swatch.classList.remove('copied'), 1000);
      };
      
      swatch.addEventListener('click', copyHandler);
      swatch.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              copyHandler();
          }
      });
      
      container.appendChild(swatch);
  }
  
  // ========================================
  // 3. PALETTE BUILDER
  // ========================================
  function initPalette() {
      const addBtn = document.getElementById('addToPalette');
      const clearBtn = document.getElementById('clearPalette');
      const exportCSSBtn = document.getElementById('exportCSS');
      const exportJSONBtn = document.getElementById('exportJSON');
      const exportTailwindBtn = document.getElementById('exportTailwind');
      const importBtn = document.getElementById('importPalette');
      const undoBtn = document.getElementById('undoPalette');
      const redoBtn = document.getElementById('redoPalette');
      
      if (addBtn) addBtn.addEventListener('click', addToPalette);
      if (clearBtn) clearBtn.addEventListener('click', clearPalette);
      if (exportCSSBtn) exportCSSBtn.addEventListener('click', () => exportPalette('css'));
      if (exportJSONBtn) exportJSONBtn.addEventListener('click', () => exportPalette('json'));
      if (exportTailwindBtn) exportTailwindBtn.addEventListener('click', () => exportPalette('tailwind'));
      if (importBtn) importBtn.addEventListener('click', importPalette);
      if (undoBtn) undoBtn.addEventListener('click', undoPalette);
      if (redoBtn) redoBtn.addEventListener('click', redoPalette);
      
      renderPalette();
  }
  
  function savePaletteState() {
      State.paletteHistory.push([...State.palette]);
      if (State.paletteHistory.length > 30) State.paletteHistory.shift();
      State.paletteFuture = [];
  }
  
  function undoPalette() {
      if (State.paletteHistory.length === 0) {
          showToast('Nothing to undo', 'warning');
          return;
      }
      State.paletteFuture.push([...State.palette]);
      State.palette = State.paletteHistory.pop();
      renderPalette();
      savePaletteToStorage();
      showToast('↶ Undone', 'success');
  }
  
  function redoPalette() {
      if (State.paletteFuture.length === 0) {
          showToast('Nothing to redo', 'warning');
          return;
      }
      State.paletteHistory.push([...State.palette]);
      State.palette = State.paletteFuture.pop();
      renderPalette();
      savePaletteToStorage();
      showToast('↷ Redone', 'success');
  }
  
  function addToPalette() {
      const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
      if (State.palette.includes(hex)) {
          showToast('Color already in palette', 'warning');
          return;
      }
      savePaletteState();
      State.palette.push(hex);
      renderPalette();
      savePaletteToStorage();
      showToast('✓ Added to palette', 'success');
  }
  
  function removeFromPalette(index) {
      savePaletteState();
      State.palette.splice(index, 1);
      renderPalette();
      savePaletteToStorage();
  }
  
  function clearPalette() {
      if (State.palette.length === 0) {
          showToast('Palette is already empty', 'warning');
          return;
      }
      savePaletteState();
      State.palette = [];
      renderPalette();
      savePaletteToStorage();
      showToast('🗑️ Palette cleared', 'success');
  }
  
  function importPalette() {
      const input = prompt('Paste hex codes (comma or space separated):\nExample: #FF0000, #00FF00, #0000FF');
      if (!input) return;
      
      const hexes = input.match(/#[0-9A-Fa-f]{6}/g) || [];
      if (hexes.length === 0) {
          showToast('No valid hex codes found', 'error');
          return;
      }
      
      savePaletteState();
      State.palette = hexes.map(h => h.toLowerCase());
      renderPalette();
      savePaletteToStorage();
      showToast(`✓ Imported ${hexes.length} colors`, 'success');
  }
  
  function exportPalette(format) {
      if (State.palette.length === 0) {
          showToast('Palette is empty', 'warning');
          return;
      }
      
      let output = '';
      let filename = 'palette';
      
      switch(format) {
          case 'css':
              output = ':root {\n' + State.palette.map((hex, i) => `  --color-${i + 1}: ${hex};`).join('\n') + '\n}';
              filename = 'palette.css';
              break;
          case 'json':
              output = JSON.stringify(State.palette.map((hex, i) => ({
                  name: `Color ${i + 1}`,
                  hex: hex.toUpperCase(),
                  rgb: hexToRgbObj(hex)
              })), null, 2);
              filename = 'palette.json';
              break;
          case 'tailwind':
              const colors = State.palette.reduce((acc, hex, i) => {
                  acc[`custom-${i + 1}`] = hex.toUpperCase();
                  return acc;
              }, {});
              output = `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: ${JSON.stringify(colors, null, 6).replace(/\n/g, '\n      ')}\n    }\n  }\n}`;
              filename = 'tailwind.config.js';
              break;
      }
      
      copyToClipboard(output, `${format.toUpperCase()} copied`);
  }
  
  function renderPalette() {
      const container = document.getElementById('paletteColors');
      if (!container) return;
      
      container.innerHTML = '';
      
      if (State.palette.length === 0) {
          container.innerHTML = '<p class="palette-empty">Click "Add Current Color" to build your palette</p>';
          return;
      }
      
      State.palette.forEach((hex, index) => {
          const swatch = document.createElement('div');
          swatch.className = 'palette-swatch';
          swatch.style.background = hex;
          swatch.draggable = true;
          swatch.dataset.index = index;
          swatch.setAttribute('role', 'button');
          swatch.setAttribute('aria-label', `Color ${hex}, position ${index + 1}`);
          swatch.setAttribute('tabindex', '0');
          
          const luminance = getRelativeLuminance(hexToRgbObj(hex));
          swatch.style.color = luminance > 0.5 ? '#000' : '#fff';
          
          swatch.innerHTML = `
              <span class="swatch-label">${hex.toUpperCase()}</span>
              <button class="remove-btn" aria-label="Remove color">×</button>
          `;
          
          // Click to set as current
          swatch.addEventListener('click', (e) => {
              if (!e.target.classList.contains('remove-btn')) {
                  const picker = document.getElementById('mainPicker');
                  if (picker) picker.value = hex;
                  State.currentColor = hexToHsl(hex);
                  updateAllDisplays();
              }
          });
          
          // Remove button
          const removeBtn = swatch.querySelector('.remove-btn');
          removeBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              removeFromPalette(index);
          });
          
          // Drag events
          swatch.addEventListener('dragstart', (e) => {
              e.dataTransfer.setData('text/plain', index);
              swatch.classList.add('dragging');
          });
          
          swatch.addEventListener('dragend', () => {
              swatch.classList.remove('dragging');
          });
          
          swatch.addEventListener('dragover', (e) => {
              e.preventDefault();
              swatch.classList.add('drag-over');
          });
          
          swatch.addEventListener('dragleave', () => {
              swatch.classList.remove('drag-over');
          });
          
          swatch.addEventListener('drop', (e) => {
              e.preventDefault();
              swatch.classList.remove('drag-over');
              const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
              const toIndex = index;
              if (fromIndex !== toIndex) {
                  savePaletteState();
                  const [moved] = State.palette.splice(fromIndex, 1);
                  State.palette.splice(toIndex, 0, moved);
                  renderPalette();
                  savePaletteToStorage();
              }
          });
          
          container.appendChild(swatch);
      });
  }
  
  function savePaletteToStorage() {
      try {
          localStorage.setItem('colorPalette', JSON.stringify(State.palette));
      } catch (e) {}
  }
  
  // ========================================
  // 4. GRADIENT GENERATOR
  // ========================================
  function initGradient() {
      const addColorBtn = document.getElementById('addGradientColor');
      const angleSlider = document.getElementById('gradientAngle');
      const typeSelect = document.getElementById('gradientType');
      const copyBtn = document.getElementById('copyGradient');
      const randomGradientBtn = document.getElementById('randomGradientBtn');
      
      // Preset buttons
      document.querySelectorAll('.gradient-preset-btn').forEach(btn => {
          btn.addEventListener('click', () => applyGradientPreset(btn.dataset.preset));
      });
      
      if (addColorBtn) {
          addColorBtn.addEventListener('click', () => {
              if (State.gradient.colors.length < 6) {
                  const hex = hslToHex(State.currentColor.h, State.currentColor.s, State.currentColor.l);
                  State.gradient.colors.push(hex);
                  renderGradient();
                  showToast('✓ Color stop added', 'success');
              } else {
                  showToast('Maximum 6 colors', 'warning');
              }
          });
      }
      
      if (angleSlider) {
          angleSlider.addEventListener('input', (e) => {
              State.gradient.angle = e.target.value;
              const angleDisplay = document.getElementById('angleDisplay');
              if (angleDisplay) angleDisplay.textContent = e.target.value + '°';
              renderGradient();
          });
      }
      
      if (typeSelect) {
          typeSelect.addEventListener('change', (e) => {
              State.gradient.type = e.target.value;
              renderGradient();
          });
      }
      
      if (copyBtn) {
          copyBtn.addEventListener('click', () => {
              const cssOutput = document.getElementById('gradientCSS');
              if (cssOutput) {
                  copyToClipboard(cssOutput.textContent, 'Gradient CSS copied');
              }
          });
      }
      
      if (randomGradientBtn) {
          randomGradientBtn.addEventListener('click', () => {
              const count = 2 + Math.floor(Math.random() * 3);
              State.gradient.colors = [];
              const baseHue = Math.random() * 360;
              for (let i = 0; i < count; i++) {
                  const h = (baseHue + (i * 60)) % 360;
                  State.gradient.colors.push(hslToHex(h, 70 + Math.random() * 20, 50 + Math.random() * 20));
              }
              renderGradient();
              showToast('🎲 Random gradient generated', 'success');
          });
      }
      
      renderGradient();
  }
  
  function applyGradientPreset(presetName) {
      const preset = State.gradientPresets[presetName];
      if (preset) {
          State.gradient.colors = [...preset];
          renderGradient();
          showToast(`✓ Applied ${presetName} preset`, 'success');
      }
  }
  
  function renderGradient() {
      const preview = document.getElementById('gradientPreview');
      const cssOutput = document.getElementById('gradientCSS');
      const stopsContainer = document.getElementById('gradientStops');
      
      if (!preview || !cssOutput || !stopsContainer) return;
      
      let gradient;
      if (State.gradient.type === 'linear') {
          gradient = `linear-gradient(${State.gradient.angle}deg, ${State.gradient.colors.join(', ')})`;
      } else if (State.gradient.type === 'radial') {
          gradient = `radial-gradient(circle, ${State.gradient.colors.join(', ')})`;
      } else {
          gradient = `conic-gradient(from ${State.gradient.angle}deg, ${State.gradient.colors.join(', ')})`;
      }
      
      preview.style.background = gradient;
      cssOutput.textContent = `background: ${gradient};`;
      
      stopsContainer.innerHTML = '';
      State.gradient.colors.forEach((color, index) => {
          const stop = document.createElement('div');
          stop.className = 'gradient-stop';
          stop.innerHTML = `
              <input type="color" value="${color}" data-index="${index}" aria-label="Gradient color ${index + 1}">
              <button class="remove-stop" data-index="${index}" aria-label="Remove color stop">×</button>
          `;
          stop.querySelector('input').addEventListener('input', (e) => {
              State.gradient.colors[index] = e.target.value;
              renderGradient();
          });
          stop.querySelector('button').addEventListener('click', (e) => {
              if (State.gradient.colors.length > 2) {
                  State.gradient.colors.splice(index, 1);
                  renderGradient();
              } else {
                  showToast('Minimum 2 colors required', 'warning');
              }
          });
          stopsContainer.appendChild(stop);
      });
  }
  
  // ========================================
  // 5. CONTRAST CHECKER (WCAG 2.1 + APCA)
  // ========================================
  function initContrast() {
      const fgPicker = document.getElementById('contrastFg');
      const bgPicker = document.getElementById('contrastBg');
      const swapBtn = document.getElementById('swapContrast');
      
      if (!fgPicker || !bgPicker) return;
      
      fgPicker.addEventListener('input', (e) => {
          State.contrast.fg = e.target.value;
          updateContrast();
      });
      
      bgPicker.addEventListener('input', (e) => {
          State.contrast.bg = e.target.value;
          updateContrast();
      });
      
      if (swapBtn) {
          swapBtn.addEventListener('click', () => {
              const temp = State.contrast.fg;
              State.contrast.fg = State.contrast.bg;
              State.contrast.bg = temp;
              fgPicker.value = State.contrast.fg;
              bgPicker.value = State.contrast.bg;
              updateContrast();
              showToast('🔄 Colors swapped', 'success');
          });
      }
      
      updateContrast();
  }
  
  function updateContrast() {
      const fgPicker = document.getElementById('contrastFg');
      const bgPicker = document.getElementById('contrastBg');
      const preview = document.getElementById('contrastPreview');
      const ratioDisplay = document.getElementById('contrastRatio');
      const apcaDisplay = document.getElementById('apcaRatio');
      
      if (!fgPicker || !bgPicker || !preview || !ratioDisplay) return;
      
      const fg = State.contrast.fg;
      const bg = State.contrast.bg;
      
      const fgRgb = hexToRgbObj(fg);
      const bgRgb = hexToRgbObj(bg);
      
      const fgLum = getRelativeLuminance(fgRgb);
      const bgLum = getRelativeLuminance(bgRgb);
      
      // WCAG 2.1 Contrast Ratio
      const lighter = Math.max(fgLum, bgLum);
      const darker = Math.min(fgLum, bgLum);
      const ratio = (lighter + 0.05) / (darker + 0.05);
      
      // APCA (Advanced Perceptual Contrast Algorithm) - WCAG 3.0 draft
      const apca = calculateAPCA(fgRgb, bgRgb);
      
      // Update preview
      preview.style.color = fg;
      preview.style.background = bg;
      
      // Display ratios
      ratioDisplay.textContent = ratio.toFixed(2) + ':1';
      if (apcaDisplay) apcaDisplay.textContent = Math.abs(apca).toFixed(0) + ' Lc';
      
      // Color code WCAG ratio
      if (ratio >= 7) {
          ratioDisplay.className = 'contrast-ratio pass-aaa';
      } else if (ratio >= 4.5) {
          ratioDisplay.className = 'contrast-ratio pass-aa';
      } else if (ratio >= 3) {
          ratioDisplay.className = 'contrast-ratio pass-aa-large';
      } else {
          ratioDisplay.className = 'contrast-ratio fail';
      }
      
      // WCAG 2.1 Pass/Fail badges
      const results = {
          'AA-normal': ratio >= 4.5,
          'AA-large': ratio >= 3,
          'AAA-normal': ratio >= 7,
          'AAA-large': ratio >= 4.5
      };
      
      Object.keys(results).forEach(key => {
          const el = document.getElementById(`wcag-${key}`);
          if (el) {
              el.className = 'wcag-badge ' + (results[key] ? 'pass' : 'fail');
              el.textContent = results[key] ? '✓ Pass' : '✗ Fail';
          }
      });
  }
  
  // APCA - Advanced Perceptual Contrast Algorithm
  function calculateAPCA(fg, bg) {
      const sRGBtoLinear = (c) => {
          c = c / 255;
          return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      
      const Ys = 0.2126729 * sRGBtoLinear(fg.r) + 0.7151522 * sRGBtoLinear(fg.g) + 0.0721750 * sRGBtoLinear(fg.b);
      const Yb = 0.2126729 * sRGBtoLinear(bg.r) + 0.7151522 * sRGBtoLinear(bg.g) + 0.0721750 * sRGBtoLinear(bg.b);
      
      const Sapc = Math.pow(Yb, 0.56) - Math.pow(Ys, 0.57);
      return Sapc * 100;
  }
  
  // ========================================
  // 6. COLOR BLINDNESS SIMULATION
  // ========================================
  function initColorBlindness() {
      const select = document.getElementById('colorBlindnessType');
      if (select) {
          select.addEventListener('change', (e) => {
              State.colorBlindness = e.target.value;
              updateAllDisplays();
              showToast(`👁️ ${e.target.options[e.target.selectedIndex].text} simulation`, 'info');
          });
      }
  }
  
  function simulateColorBlindness(rgb, type) {
      const matrices = {
          normal: [1, 0, 0, 0, 1, 0, 0, 0, 1],
          protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
          deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
          tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
          achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114]
      };
      
      const m = matrices[type] || matrices.normal;
      return {
          r: Math.max(0, Math.min(255, Math.round(m[0] * rgb.r + m[1] * rgb.g + m[2] * rgb.b))),
          g: Math.max(0, Math.min(255, Math.round(m[3] * rgb.r + m[4] * rgb.g + m[5] * rgb.b))),
          b: Math.max(0, Math.min(255, Math.round(m[6] * rgb.r + m[7] * rgb.g + m[8] * rgb.b)))
      };
  }
  
  // ========================================
  // 7. HISTORY
  // ========================================
  let historyDebounce;
  function addToHistory(hex) {
      clearTimeout(historyDebounce);
      historyDebounce = setTimeout(() => {
          hex = hex.toUpperCase();
          State.history = State.history.filter(c => c !== hex);
          State.history.unshift(hex);
          if (State.history.length > 24) State.history = State.history.slice(0, 24);
          try {
              localStorage.setItem('colorHistory', JSON.stringify(State.history));
          } catch (e) {}
          renderHistory();
      }, 500);
  }
  
  function renderHistory() {
      const container = document.getElementById('historyColors');
      if (!container) return;
      
      container.innerHTML = '';
      
      if (State.history.length === 0) {
          container.innerHTML = '<p class="history-empty">No history yet. Pick some colors!</p>';
          return;
      }
      
      State.history.forEach(hex => {
          const swatch = document.createElement('div');
          swatch.className = 'history-swatch';
          swatch.style.background = hex;
          swatch.title = hex;
          swatch.setAttribute('role', 'button');
          swatch.setAttribute('aria-label', `Select color ${hex}`);
          swatch.setAttribute('tabindex', '0');
          
          swatch.addEventListener('click', () => {
              const picker = document.getElementById('mainPicker');
              if (picker) picker.value = hex;
              State.currentColor = hexToHsl(hex);
              updateAllDisplays();
          });
          
          swatch.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  swatch.click();
              }
          });
          
          container.appendChild(swatch);
      });
  }
  
  // ========================================
  // KEYBOARD SHORTCUTS
  // ========================================
  function setupKeyboardShortcuts() {
      document.addEventListener('keydown', (e) => {
          // Don't trigger when typing in inputs
          if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
          
          if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
              e.preventDefault();
              undoPalette();
          } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
              e.preventDefault();
              redoPalette();
          } else if (e.key === ' ') {
              e.preventDefault();
              document.getElementById('randomColorBtn')?.click();
          } else if (e.key === 'a' || e.key === 'A') {
              addToPalette();
          } else if (e.key === 'g' || e.key === 'G') {
              document.getElementById('randomGradientBtn')?.click();
          }
      });
  }
  
  // ========================================
  // COPY BUTTONS
  // ========================================
  function setupCopyButtons() {
      document.querySelectorAll('.copy-btn').forEach(btn => {
          btn.addEventListener('click', () => {
              const target = document.getElementById(btn.dataset.copy);
              if (target) {
                  copyToClipboard(target.textContent, 'Copied!');
              }
          });
      });
  }
  
  // ========================================
  // TOAST NOTIFICATIONS
  // ========================================
  function showToast(message, type = 'info') {
      const existing = document.querySelector('.toast');
      if (existing) existing.remove();
      
      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      toast.textContent = message;
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
      
      setTimeout(() => {
          toast.classList.add('fade-out');
          setTimeout(() => toast.remove(), 300);
      }, 2000);
  }
  
  function copyToClipboard(text, message) {
      navigator.clipboard.writeText(text).then(() => {
          showToast(`✓ ${message}`, 'success');
      }).catch(() => {
          // Fallback
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          showToast(`✓ ${message}`, 'success');
      });
  }
  
  // ========================================
  // COLOR UTILITIES
  // ========================================
  function hexToHsl(hex) {
      let r = parseInt(hex.slice(1, 3), 16) / 255;
      let g = parseInt(hex.slice(3, 5), 16) / 255;
      let b = parseInt(hex.slice(5, 7), 16) / 255;
      
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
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
  
  function hslToHex(h, s, l) {
      const rgb = hslToRgb(h, s, l);
      return '#' + [rgb.r, rgb.g, rgb.b].map(x => {
          const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
          return hex.length === 1 ? '0' + hex : hex;
      }).join('');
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
  
  function hexToRgbObj(hex) {
      return {
          r: parseInt(hex.slice(1, 3), 16),
          g: parseInt(hex.slice(3, 5), 16),
          b: parseInt(hex.slice(5, 7), 16)
      };
  }
  
  function getRelativeLuminance(rgb) {
      const sRGB = [rgb.r / 255, rgb.g / 255, rgb.b / 255];
      const linearized = sRGB.map(value => {
          return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * linearized[0] + 0.7152 * linearized[1] + 0.0722 * linearized[2];
  }
  
  function getNearestColorName(hex) {
      const named = {
          '#FF0000': 'Red', '#00FF00': 'Lime', '#0000FF': 'Blue',
          '#FFFF00': 'Yellow', '#00FFFF': 'Cyan', '#FF00FF': 'Magenta',
          '#FFFFFF': 'White', '#000000': 'Black', '#808080': 'Gray',
          '#FFA500': 'Orange', '#800080': 'Purple', '#008000': 'Green',
          '#F59E0B': 'Amber', '#3B82F6': 'Blue', '#EF4444': 'Red',
          '#10B981': 'Emerald', '#8B5CF6': 'Violet', '#EC4899': 'Pink',
          '#06B6D4': 'Cyan', '#84CC16': 'Lime', '#F97316': 'Orange'
      };
      
      const upper = hex.toUpperCase();
      if (named[upper]) return named[upper];
      
      const target = hexToRgbObj(hex);
      let nearest = null;
      let minDist = Infinity;
      
      Object.entries(named).forEach(([colorHex, name]) => {
          const rgb = hexToRgbObj(colorHex);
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
  
  function getColorTemperature(h) {
      if (h >= 0 && h < 60) return '🔥 Warm';
      if (h >= 60 && h < 180) return '🌿 Cool';
      if (h >= 180 && h < 270) return '❄️ Cool';
      return '🔥 Warm';
  }
css_content: |
  /* ========================================
     ADVANCED COLOR STUDIO STYLES
     ======================================== */
  
  .color-studio {
      display: grid;
      gap: 1.5rem;
      max-width: 1200px;
      margin: 0 auto;
  }
  
  .studio-section {
      background: var(--bg-secondary);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid var(--border);
      box-shadow: var(--shadow);
  }
  
  .section-title {
      font-size: 1.25rem;
      color: var(--accent);
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 700;
      padding-bottom: 0.75rem;
      border-bottom: 2px solid var(--border);
  }
  
  /* Main Picker */
  .main-picker-area {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 1.5rem;
      align-items: start;
  }
  
  .picker-controls {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
  }
  
  .picker-inputs {
      display: flex;
      gap: 0.5rem;
      align-items: center;
  }
  
  #mainPicker {
      width: 120px;
      height: 120px;
      border: 3px solid var(--border);
      border-radius: 12px;
      cursor: pointer;
      background: none;
      padding: 4px;
  }
  
  #mainPicker::-webkit-color-swatch-wrapper {
      padding: 0;
  }
  
  #mainPicker::-webkit-color-swatch {
      border: none;
      border-radius: 8px;
  }
  
  #hexInput {
      flex: 1;
      padding: 0.75rem 1rem;
      background: var(--bg-primary);
      border: 2px solid var(--border);
      border-radius: 8px;
      color: var(--text-primary);
      font-family: 'JetBrains Mono', monospace;
      font-size: 1.1rem;
      font-weight: 600;
      text-transform: uppercase;
  }
  
  #hexInput:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-light);
  }
  
  .icon-btn {
      background: var(--bg-primary);
      border: 2px solid var(--border);
      color: var(--text-primary);
      width: 44px;
      height: 44px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1.3rem;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
  }
  
  .icon-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
      border-color: var(--accent);
      transform: translateY(-2px);
  }
  
  .icon-btn:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
  }
  
  .color-preview-large {
      height: 80px;
      border-radius: 12px;
      border: 2px solid var(--border);
      transition: background 0.3s;
      margin-top: 0.75rem;
  }
  
  .color-info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 0.75rem;
      margin-top: 1rem;
  }
  
  .format-box {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
  }
  
  .format-label {
      color: var(--accent);
      font-weight: 700;
      min-width: 50px;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
  }
  
  .format-value {
      flex: 1;
      font-family: 'JetBrains Mono', monospace;
      color: var(--text-primary);
      font-size: 0.9rem;
      font-weight: 600;
  }
  
  .copy-btn {
      background: transparent;
      border: 1px solid var(--accent);
      color: var(--accent);
      padding: 0.3rem 0.75rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.75rem;
      font-weight: 600;
      transition: all 0.2s;
      font-family: inherit;
  }
  
  .copy-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .copy-btn:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
  }
  
  /* Harmonies */
  .harmony-controls {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
      align-items: center;
  }
  
  .harmony-controls select {
      padding: 0.6rem 1rem;
      background: var(--bg-primary);
      border: 2px solid var(--border);
      border-radius: 8px;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.95rem;
      cursor: pointer;
  }
  
  .harmony-controls select:focus {
      outline: none;
      border-color: var(--accent);
  }
  
  .harmony-colors {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
      gap: 0.75rem;
  }
  
  .harmony-swatch {
      aspect-ratio: 1;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s;
      border: 3px solid transparent;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.7rem;
      font-family: 'JetBrains Mono', monospace;
  }
  
  .harmony-swatch:hover {
      transform: scale(1.1);
      border-color: var(--accent);
      box-shadow: 0 8px 20px rgba(0,0,0,0.3);
      z-index: 10;
  }
  
  .harmony-swatch:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
  }
  
  .harmony-swatch.copied {
      border-color: #22c55e;
  }
  
  .harmony-swatch.copied::after {
      content: '✓';
      position: absolute;
      font-size: 1.5rem;
      color: #22c55e;
      text-shadow: 0 0 4px rgba(0,0,0,0.5);
  }
  
  .swatch-label {
      background: rgba(0,0,0,0.6);
      color: white;
      padding: 0.2rem 0.4rem;
      border-radius: 4px;
      font-size: 0.65rem;
  }
  
  /* Palette */
  .palette-actions {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
  }
  
  .btn {
      padding: 0.65rem 1.25rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
      border: 2px solid transparent;
      font-size: 0.9rem;
      font-family: inherit;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
  }
  
  .btn:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
  }
  
  .btn-primary {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .btn-primary:hover {
      background: var(--accent-hover);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px var(--accent-glow);
  }
  
  .btn-secondary {
      background: transparent;
      border-color: var(--border);
      color: var(--text-primary);
  }
  
  .btn-secondary:hover {
      background: var(--bg-primary);
      border-color: var(--accent);
      color: var(--accent);
  }
  
  .btn-small {
      padding: 0.4rem 0.8rem;
      font-size: 0.8rem;
  }
  
  .palette-colors {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
      gap: 0.75rem;
      min-height: 100px;
  }
  
  .palette-swatch {
      aspect-ratio: 1;
      border-radius: 10px;
      cursor: grab;
      position: relative;
      transition: all 0.2s;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 0.5rem;
      overflow: hidden;
      border: 2px solid transparent;
  }
  
  .palette-swatch:hover {
      transform: scale(1.05);
      border-color: var(--accent);
      box-shadow: 0 8px 20px rgba(0,0,0,0.3);
  }
  
  .palette-swatch.dragging {
      opacity: 0.5;
      cursor: grabbing;
  }
  
  .palette-swatch.drag-over {
      border-color: var(--accent);
      border-style: dashed;
      transform: scale(1.1);
  }
  
  .palette-swatch:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
  }
  
  .remove-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      background: rgba(239, 68, 68, 0.9);
      color: white;
      border: none;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: all 0.2s;
  }
  
  .palette-swatch:hover .remove-btn {
      opacity: 1;
  }
  
  .remove-btn:hover {
      background: #dc2626;
      transform: scale(1.2) rotate(90deg);
  }
  
  .palette-empty {
      grid-column: 1 / -1;
      text-align: center;
      color: var(--text-secondary);
      padding: 2rem;
      border: 2px dashed var(--border);
      border-radius: 10px;
      font-style: italic;
  }
  
  /* Gradient */
  .gradient-preview {
      height: 160px;
      border-radius: 12px;
      margin-bottom: 1rem;
      border: 2px solid var(--border);
      transition: background 0.3s;
  }
  
  .gradient-presets {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
  }
  
  .gradient-preset-btn {
      padding: 0.4rem 0.9rem;
      background: var(--bg-primary);
      border: 1px solid var(--border);
      border-radius: 20px;
      color: var(--text-primary);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      font-family: inherit;
  }
  
  .gradient-preset-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
      border-color: var(--accent);
      transform: translateY(-2px);
  }
  
  .gradient-controls {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
  }
  
  .gradient-controls label {
      display: block;
      color: var(--text-secondary);
      font-size: 0.85rem;
      margin-bottom: 0.4rem;
      font-weight: 600;
  }
  
  .gradient-controls select,
  .gradient-controls input[type="range"] {
      width: 100%;
      padding: 0.6rem;
      background: var(--bg-primary);
      border: 2px solid var(--border);
      border-radius: 8px;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.95rem;
  }
  
  .gradient-controls select:focus,
  .gradient-controls input[type="range"]:focus {
      outline: none;
      border-color: var(--accent);
  }
  
  .gradient-controls input[type="range"] {
      padding: 0;
      accent-color: var(--accent);
      cursor: pointer;
  }
  
  .angle-display {
      color: var(--accent);
      font-weight: 700;
      font-family: 'JetBrains Mono', monospace;
  }
  
  .gradient-stops {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
      padding: 1rem;
      background: var(--bg-primary);
      border-radius: 10px;
      border: 1px solid var(--border);
  }
  
  .gradient-stop {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
  }
  
  .gradient-stop input[type="color"] {
      width: 60px;
      height: 60px;
      border: 2px solid var(--border);
      border-radius: 8px;
      cursor: pointer;
      background: none;
      padding: 2px;
  }
  
  .gradient-stop input[type="color"]::-webkit-color-swatch-wrapper {
      padding: 0;
  }
  
  .gradient-stop input[type="color"]::-webkit-color-swatch {
      border: none;
      border-radius: 6px;
  }
  
  .remove-stop {
      background: rgba(239, 68, 68, 0.9);
      color: white;
      border: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 0.9rem;
      line-height: 1;
      transition: all 0.2s;
  }
  
  .remove-stop:hover {
      background: #dc2626;
      transform: scale(1.2);
  }
  
  .gradient-output {
      background: var(--bg-primary);
      padding: 1rem;
      border-radius: 8px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.85rem;
      color: var(--accent);
      word-break: break-all;
      margin-bottom: 1rem;
      border-left: 4px solid var(--accent);
  }
  
  /* Contrast Checker */
  .contrast-controls {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 1rem;
      margin-bottom: 1rem;
      align-items: end;
  }
  
  .contrast-controls label {
      display: block;
      color: var(--text-secondary);
      font-size: 0.85rem;
      margin-bottom: 0.4rem;
      font-weight: 600;
  }
  
  .contrast-controls input[type="color"] {
      width: 100%;
      height: 60px;
      border: 2px solid var(--border);
      border-radius: 8px;
      cursor: pointer;
      background: none;
      padding: 2px;
  }
  
  .contrast-controls input[type="color"]::-webkit-color-swatch-wrapper {
      padding: 0;
  }
  
  .contrast-controls input[type="color"]::-webkit-color-swatch {
      border: none;
      border-radius: 6px;
  }
  
  .swap-btn {
      background: var(--bg-primary);
      border: 2px solid var(--border);
      color: var(--text-primary);
      width: 50px;
      height: 50px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1.3rem;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
  }
  
  .swap-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
      border-color: var(--accent);
      transform: rotate(180deg);
  }
  
  .contrast-preview-box {
      padding: 2rem;
      border-radius: 12px;
      text-align: center;
      margin-bottom: 1rem;
      border: 2px solid var(--border);
      transition: all 0.3s;
  }
  
  .contrast-preview-box h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
  }
  
  .contrast-preview-box p {
      font-size: 1rem;
      margin: 0;
  }
  
  .contrast-ratios {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin: 1.5rem 0;
  }
  
  .ratio-box {
      background: var(--bg-primary);
      padding: 1rem;
      border-radius: 10px;
      text-align: center;
      border: 1px solid var(--border);
  }
  
  .ratio-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
  }
  
  .ratio-value {
      font-size: 2rem;
      font-weight: 800;
      font-family: 'JetBrains Mono', monospace;
  }
  
  .ratio-value.pass-aaa { color: #22c55e; }
  .ratio-value.pass-aa { color: #f59e0b; }
  .ratio-value.pass-aa-large { color: #eab308; }
  .ratio-value.fail { color: #ef4444; }
  
  .wcag-results {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 0.75rem;
  }
  
  .wcag-item {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      padding: 0.75rem;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
  }
  
  .wcag-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      font-weight: 600;
  }
  
  .wcag-badge {
      padding: 0.4rem 0.75rem;
      border-radius: 6px;
      font-weight: 700;
      font-size: 0.9rem;
      text-align: center;
      transition: all 0.3s;
  }
  
  .wcag-badge.pass {
      background: rgba(34, 197, 94, 0.15);
      color: #22c55e;
      border: 1px solid #22c55e;
  }
  
  .wcag-badge.fail {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
      border: 1px solid #ef4444;
  }
  
  /* Color Blindness */
  .colorblind-controls {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
  }
  
  .colorblind-btn {
      padding: 0.5rem 1rem;
      background: var(--bg-primary);
      border: 2px solid var(--border);
      border-radius: 8px;
      color: var(--text-primary);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      font-family: inherit;
  }
  
  .colorblind-btn:hover,
  .colorblind-btn.active {
      background: var(--accent);
      color: var(--bg-primary);
      border-color: var(--accent);
  }
  
  /* History */
  .history-colors {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(40px, 1fr));
      gap: 0.5rem;
  }
  
  .history-swatch {
      aspect-ratio: 1;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      border: 2px solid transparent;
  }
  
  .history-swatch:hover {
      transform: scale(1.15);
      border-color: var(--accent);
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  }
  
  .history-swatch:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
  }
  
  .history-empty {
      grid-column: 1 / -1;
      text-align: center;
      color: var(--text-secondary);
      padding: 1.5rem;
      font-style: italic;
  }
  
  /* Keyboard Shortcuts */
  .shortcuts-hint {
      margin-top: 1rem;
      padding: 0.75rem;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
      font-size: 0.8rem;
      color: var(--text-secondary);
  }
  
  .shortcuts-hint kbd {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 0.15rem 0.4rem;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--accent);
  }
  
  /* Toast Notifications */
  .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: var(--accent);
      color: var(--bg-primary);
      padding: 0.75rem 1.5rem;
      border-radius: 50px;
      font-weight: 600;
      font-size: 0.9rem;
      z-index: 10000;
      box-shadow: 0 10px 30px var(--accent-glow);
      animation: toastSlideUp 0.3s ease;
      pointer-events: none;
  }
  
  .toast-success {
      background: #22c55e;
      box-shadow: 0 10px 30px rgba(34, 197, 94, 0.4);
  }
  
  .toast-error {
      background: #ef4444;
      box-shadow: 0 10px 30px rgba(239, 68, 68, 0.4);
  }
  
  .toast-warning {
      background: #f59e0b;
      color: #000;
  }
  
  .toast.fade-out {
      opacity: 0;
      transform: translateX(-50%) translateY(20px);
      transition: all 0.3s ease;
  }
  
  @keyframes toastSlideUp {
      from {
          opacity: 0;
          transform: translateX(-50%) translateY(20px);
      }
      to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
      }
  }
  
  /* Responsive */
  @media (max-width: 768px) {
      .main-picker-area {
          grid-template-columns: 1fr;
      }
      
      .gradient-controls,
      .contrast-controls {
          grid-template-columns: 1fr;
      }
      
      .contrast-ratios {
          grid-template-columns: 1fr;
      }
      
      .palette-actions {
          flex-direction: column;
      }
      
      .btn {
          width: 100%;
          justify-content: center;
      }
  }
---
<div class="color-studio">

  <!-- 1. MAIN PICKER -->
  <div class="studio-section">
    <h3 class="section-title">🎯 Color Picker</h3>
    <div class="main-picker-area">
      <div class="picker-controls">
        <input type="color" id="mainPicker" value="#f59e0b" aria-label="Color picker">
        <div style="display: flex; gap: 0.5rem;">
          <button id="randomColorBtn" class="icon-btn" title="Random color (Space)" aria-label="Generate random color">🎲</button>
          <button id="eyedropperBtn" class="icon-btn" title="Pick from screen" aria-label="Eyedropper tool">💉</button>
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

  <!-- 2. COLOR HARMONIES -->
  <div class="studio-section">
    <h3 class="section-title">🎭 Color Harmonies</h3>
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
      <span style="color: var(--text-secondary); font-size: 0.85rem;">Click or press Enter on any swatch to copy</span>
    </div>
    <div id="harmonyColors" class="harmony-colors"></div>
  </div>

  <!-- 3. PALETTE BUILDER -->
  <div class="studio-section">
    <h3 class="section-title">🎨 Palette Builder</h3>
    <div class="palette-actions">
      <button id="addToPalette" class="btn btn-primary">➕ Add Current</button>
      <button id="undoPalette" class="btn btn-secondary btn-small" title="Ctrl+Z">↶ Undo</button>
      <button id="redoPalette" class="btn btn-secondary btn-small" title="Ctrl+Y">↷ Redo</button>
      <button id="importPalette" class="btn btn-secondary btn-small">📥 Import</button>
      <button id="exportCSS" class="btn btn-secondary btn-small">CSS</button>
      <button id="exportTailwind" class="btn btn-secondary btn-small">Tailwind</button>
      <button id="exportJSON" class="btn btn-secondary btn-small">JSON</button>
      <button id="clearPalette" class="btn btn-secondary btn-small">🗑️ Clear</button>
    </div>
    <div id="paletteColors" class="palette-colors"></div>
    <div class="shortcuts-hint">
      💡 <strong>Shortcuts:</strong> <kbd>A</kbd> Add · <kbd>Space</kbd> Random · <kbd>Ctrl+Z</kbd> Undo · <kbd>Ctrl+Y</kbd> Redo · Drag to reorder
    </div>
  </div>

  <!-- 4. GRADIENT GENERATOR -->
  <div class="studio-section">
    <h3 class="section-title">🌈 Gradient Generator</h3>
    <div class="gradient-presets">
      <button class="gradient-preset-btn" data-preset="sunset">🌅 Sunset</button>
      <button class="gradient-preset-btn" data-preset="ocean">🌊 Ocean</button>
      <button class="gradient-preset-btn" data-preset="forest">🌲 Forest</button>
      <button class="gradient-preset-btn" data-preset="fire">🔥 Fire</button>
      <button class="gradient-preset-btn" data-preset="neon">⚡ Neon</button>
      <button class="gradient-preset-btn" data-preset="candy">🍭 Candy</button>
    </div>
    <div class="gradient-preview" id="gradientPreview"></div>
    <div class="gradient-controls">
      <div>
        <label for="gradientType">Type</label>
        <select id="gradientType">
          <option value="linear">Linear</option>
          <option value="radial">Radial</option>
          <option value="conic">Conic</option>
        </select>
      </div>
      <div>
        <label for="gradientAngle">Angle: <span id="angleDisplay" class="angle-display">90°</span></label>
        <input type="range" id="gradientAngle" min="0" max="360" value="90" aria-label="Gradient angle">
      </div>
    </div>
    <div id="gradientStops" class="gradient-stops"></div>
    <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
      <button id="addGradientColor" class="btn btn-secondary btn-small">➕ Add Stop</button>
      <button id="randomGradientBtn" class="btn btn-secondary btn-small">🎲 Random</button>
    </div>
    <div class="gradient-output" id="gradientCSS"></div>
    <button id="copyGradient" class="btn btn-primary">📋 Copy CSS</button>
  </div>

  <!-- 5. CONTRAST CHECKER -->
  <div class="studio-section">
    <h3 class="section-title">♿ Contrast Checker (WCAG 2.1 + APCA)</h3>
    <div class="contrast-controls">
      <div>
        <label for="contrastFg">Foreground (Text)</label>
        <input type="color" id="contrastFg" value="#ffffff" aria-label="Foreground color">
      </div>
      <div>
        <label for="contrastBg">Background</label>
        <input type="color" id="contrastBg" value="#1a1a1a" aria-label="Background color">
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
  </div>

  <!-- 6. COLOR BLINDNESS SIMULATOR -->
  <div class="studio-section">
    <h3 class="section-title">👁️ Color Blindness Simulator</h3>
    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">See how your color appears to people with different types of color vision deficiency</p>
    <div class="colorblind-controls">
      <button class="colorblind-btn active" data-type="normal">Normal Vision</button>
      <button class="colorblind-btn" data-type="protanopia">Protanopia (Red-blind)</button>
      <button class="colorblind-btn" data-type="deuteranopia">Deuteranopia (Green-blind)</button>
      <button class="colorblind-btn" data-type="tritanopia">Tritanopia (Blue-blind)</button>
      <button class="colorblind-btn" data-type="achromatopsia">Achromatopsia (Total)</button>
    </div>
    <div id="colorBlindnessPreview" class="color-preview-large" style="background: #f59e0b; height: 100px;"></div>
  </div>

  <!-- 7. HISTORY -->
  <div class="studio-section">
    <h3 class="section-title">🕐 Recently Used</h3>
    <div id="historyColors" class="history-colors"></div>
  </div>

</div>
