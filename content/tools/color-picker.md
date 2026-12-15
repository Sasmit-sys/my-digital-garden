---
title: "Advanced Color Studio"
icon: "🎨"
description: "Professional color picker with harmonies, palettes, gradients, and accurate WCAG contrast checker."
js_content: |
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initColorStudio);
  } else {
      initColorStudio();
  }
  
  function initColorStudio() {
      const state = {
          currentColor: { h: 38, s: 92, l: 50 },
          palette: [],
          history: JSON.parse(localStorage.getItem('colorHistory') || '[]'),
          gradient: { colors: ['#f59e0b', '#3b82f6'], angle: 90, type: 'linear' }
      };
  
      // Initialize all modules
      initMainPicker();
      initHarmonies();
      initPalette();
      initGradient();
      initContrast();
      renderHistory();
  
      // ========================================
      // 1. MAIN COLOR PICKER
      // ========================================
      function initMainPicker() {
          const picker = document.getElementById('mainPicker');
          const hexInput = document.getElementById('hexInput');
          
          if (!picker || !hexInput) return;
          
          picker.addEventListener('input', (e) => {
              const hex = e.target.value;
              state.currentColor = hexToHsl(hex);
              updateAllDisplays();
          });
          
          hexInput.addEventListener('input', (e) => {
              let hex = e.target.value;
              if (/^#[0-9A-F]{6}$/i.test(hex)) {
                  picker.value = hex;
                  state.currentColor = hexToHsl(hex);
                  updateAllDisplays();
              }
          });
          
          // Eyedropper API
          const eyedropperBtn = document.getElementById('eyedropperBtn');
          if (eyedropperBtn && 'EyeDropper' in window) {
              eyedropperBtn.addEventListener('click', async () => {
                  try {
                      const eyeDropper = new EyeDropper();
                      const result = await eyeDropper.open();
                      document.getElementById('mainPicker').value = result.sRGBHex;
                      state.currentColor = hexToHsl(result.sRGBHex);
                      updateAllDisplays();
                  } catch (e) {
                      console.log('Eyedropper cancelled');
                  }
              });
          } else if (eyedropperBtn) {
              eyedropperBtn.style.display = 'none';
          }
          
          updateAllDisplays();
      }
  
      function updateAllDisplays() {
          const hex = hslToHex(state.currentColor.h, state.currentColor.s, state.currentColor.l);
          const rgb = hslToRgb(state.currentColor.h, state.currentColor.s, state.currentColor.l);
          const hsl = `hsl(${Math.round(state.currentColor.h)}, ${Math.round(state.currentColor.s)}%, ${Math.round(state.currentColor.l)}%)`;
          
          document.getElementById('mainPicker').value = hex;
          document.getElementById('hexInput').value = hex.toUpperCase();
          document.getElementById('hexDisplay').textContent = hex.toUpperCase();
          document.getElementById('rgbDisplay').textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
          document.getElementById('hslDisplay').textContent = hsl;
          document.getElementById('colorPreview').style.background = hex;
          
          updateHarmonies();
          addToHistory(hex);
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
          const h = state.currentColor.h;
          const s = state.currentColor.s;
          const l = state.currentColor.l;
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
              case 'monochromatic':
                  for (let i = 0; i < 5; i++) {
                      const lightness = 20 + (i * 15);
                      const hex = hslToHex(h, s, lightness);
                      addHarmonySwatch(hex, container);
                  }
                  return;
              case 'shades':
                  for (let i = 0; i < 9; i++) {
                      const lightness = 10 + (i * 10);
                      const hex = hslToHex(h, s, lightness);
                      addHarmonySwatch(hex, container);
                  }
                  return;
          }
          
          harmonies.forEach(hue => {
              const hex = hslToHex(hue, s, l);
              addHarmonySwatch(hex, container);
          });
      }
  
      function addHarmonySwatch(hex, container) {
          const swatch = document.createElement('div');
          swatch.className = 'harmony-swatch';
          swatch.style.background = hex;
          swatch.title = hex.toUpperCase() + ' (click to copy)';
          swatch.addEventListener('click', () => {
              navigator.clipboard.writeText(hex.toUpperCase()).then(() => {
                  swatch.textContent = '✓';
                  setTimeout(() => swatch.textContent = '', 1000);
              });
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
          
          if (addBtn) {
              addBtn.addEventListener('click', () => {
                  const hex = hslToHex(state.currentColor.h, state.currentColor.s, state.currentColor.l);
                  if (!state.palette.includes(hex)) {
                      state.palette.push(hex);
                      renderPalette();
                  }
              });
          }
          
          if (clearBtn) {
              clearBtn.addEventListener('click', () => {
                  if (confirm('Clear the entire palette?')) {
                      state.palette = [];
                      renderPalette();
                  }
              });
          }
          
          if (exportCSSBtn) {
              exportCSSBtn.addEventListener('click', exportAsCSS);
          }
          
          if (exportJSONBtn) {
              exportJSONBtn.addEventListener('click', exportAsJSON);
          }
          
          renderPalette();
      }
  
      function renderPalette() {
          const container = document.getElementById('paletteColors');
          if (!container) return;
          
          container.innerHTML = '';
          
          if (state.palette.length === 0) {
              container.innerHTML = '<p class="palette-empty">Click "Add Current Color" to build your palette</p>';
              return;
          }
          
          state.palette.forEach((hex, index) => {
              const swatch = document.createElement('div');
              swatch.className = 'palette-swatch';
              swatch.style.background = hex;
              swatch.innerHTML = `<span class="swatch-label">${hex.toUpperCase()}</span>`;
              
              swatch.addEventListener('click', (e) => {
                  if (!e.target.classList.contains('remove-btn')) {
                      document.getElementById('mainPicker').value = hex;
                      state.currentColor = hexToHsl(hex);
                      updateAllDisplays();
                  }
              });
              
              const removeBtn = document.createElement('button');
              removeBtn.className = 'remove-btn';
              removeBtn.textContent = '×';
              removeBtn.addEventListener('click', (e) => {
                  e.stopPropagation();
                  state.palette.splice(index, 1);
                  renderPalette();
              });
              swatch.appendChild(removeBtn);
              
              container.appendChild(swatch);
          });
      }
  
      function exportAsCSS() {
          if (state.palette.length === 0) {
              alert('Palette is empty!');
              return;
          }
          let css = ':root {\n';
          state.palette.forEach((hex, i) => {
              css += `  --color-${i + 1}: ${hex};\n`;
          });
          css += '}';
          copyToClipboard(css, 'CSS copied!');
      }
  
      function exportAsJSON() {
          if (state.palette.length === 0) {
              alert('Palette is empty!');
              return;
          }
          const json = JSON.stringify(state.palette.map((hex, i) => ({
              name: `Color ${i + 1}`,
              hex: hex.toUpperCase()
          })), null, 2);
          copyToClipboard(json, 'JSON copied!');
      }
  
      // ========================================
      // 4. GRADIENT GENERATOR
      // ========================================
      function initGradient() {
          const addColorBtn = document.getElementById('addGradientColor');
          const angleSlider = document.getElementById('gradientAngle');
          const typeSelect = document.getElementById('gradientType');
          const copyBtn = document.getElementById('copyGradient');
          
          if (addColorBtn) {
              addColorBtn.addEventListener('click', () => {
                  if (state.gradient.colors.length < 5) {
                      const hex = hslToHex(state.currentColor.h, state.currentColor.s, state.currentColor.l);
                      state.gradient.colors.push(hex);
                      renderGradient();
                  }
              });
          }
          
          if (angleSlider) {
              angleSlider.addEventListener('input', (e) => {
                  state.gradient.angle = e.target.value;
                  const angleDisplay = document.getElementById('angleDisplay');
                  if (angleDisplay) angleDisplay.textContent = e.target.value + '°';
                  renderGradient();
              });
          }
          
          if (typeSelect) {
              typeSelect.addEventListener('change', (e) => {
                  state.gradient.type = e.target.value;
                  renderGradient();
              });
          }
          
          if (copyBtn) {
              copyBtn.addEventListener('click', () => {
                  const cssOutput = document.getElementById('gradientCSS');
                  if (cssOutput) {
                      copyToClipboard(cssOutput.textContent, 'Gradient CSS copied!');
                  }
              });
          }
          
          renderGradient();
      }
  
      function renderGradient() {
          const preview = document.getElementById('gradientPreview');
          const cssOutput = document.getElementById('gradientCSS');
          const stopsContainer = document.getElementById('gradientStops');
          
          if (!preview || !cssOutput || !stopsContainer) return;
          
          let gradient;
          if (state.gradient.type === 'linear') {
              gradient = `linear-gradient(${state.gradient.angle}deg, ${state.gradient.colors.join(', ')})`;
          } else {
              gradient = `radial-gradient(circle, ${state.gradient.colors.join(', ')})`;
          }
          
          preview.style.background = gradient;
          cssOutput.textContent = `background: ${gradient};`;
          
          stopsContainer.innerHTML = '';
          state.gradient.colors.forEach((color, index) => {
              const stop = document.createElement('div');
              stop.className = 'gradient-stop';
              stop.innerHTML = `
                  <input type="color" value="${color}" data-index="${index}">
                  <button class="remove-stop" data-index="${index}">×</button>
              `;
              stop.querySelector('input').addEventListener('input', (e) => {
                  state.gradient.colors[index] = e.target.value;
                  renderGradient();
              });
              stop.querySelector('button').addEventListener('click', (e) => {
                  if (state.gradient.colors.length > 2) {
                      state.gradient.colors.splice(index, 1);
                      renderGradient();
                  }
              });
              stopsContainer.appendChild(stop);
          });
      }
  
      // ========================================
      // 5. CONTRAST CHECKER (WCAG 2.1 ACCURATE)
      // ========================================
      function initContrast() {
          const fgPicker = document.getElementById('contrastFg');
          const bgPicker = document.getElementById('contrastBg');
          
          if (!fgPicker || !bgPicker) return;
          
          fgPicker.addEventListener('input', updateContrast);
          bgPicker.addEventListener('input', updateContrast);
          
          updateContrast();
      }
  
      function updateContrast() {
          const fgPicker = document.getElementById('contrastFg');
          const bgPicker = document.getElementById('contrastBg');
          const preview = document.getElementById('contrastPreview');
          const ratioDisplay = document.getElementById('contrastRatio');
          
          if (!fgPicker || !bgPicker || !preview || !ratioDisplay) return;
          
          const fg = fgPicker.value;
          const bg = bgPicker.value;
          
          const fgRgb = hexToRgbObj(fg);
          const bgRgb = hexToRgbObj(bg);
          
          const fgLum = getRelativeLuminance(fgRgb);
          const bgLum = getRelativeLuminance(bgRgb);
          
          // WCAG 2.1 Contrast Ratio Formula
          const lighter = Math.max(fgLum, bgLum);
          const darker = Math.min(fgLum, bgLum);
          const ratio = (lighter + 0.05) / (darker + 0.05);
          
          // Update preview
          preview.style.color = fg;
          preview.style.background = bg;
          
          // Display ratio
          ratioDisplay.textContent = ratio.toFixed(2) + ':1';
          
          // Color code the ratio
          if (ratio >= 7) {
              ratioDisplay.style.color = '#22c55e'; // Green - AAA
          } else if (ratio >= 4.5) {
              ratioDisplay.style.color = '#f59e0b'; // Amber - AA
          } else if (ratio >= 3) {
              ratioDisplay.style.color = '#eab308'; // Yellow - AA Large
          } else {
              ratioDisplay.style.color = '#ef4444'; // Red - Fail
          }
          
          // WCAG 2.1 Pass/Fail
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
  
      // WCAG 2.1 Relative Luminance Calculation
      function getRelativeLuminance(rgb) {
          const sRGB = [rgb.r / 255, rgb.g / 255, rgb.b / 255];
          
          const linearized = sRGB.map(value => {
              return value <= 0.03928 
                  ? value / 12.92 
                  : Math.pow((value + 0.055) / 1.055, 2.4);
          });
          
          return 0.2126 * linearized[0] + 0.7152 * linearized[1] + 0.0722 * linearized[2];
      }
  
      // ========================================
      // 6. HISTORY
      // ========================================
      function addToHistory(hex) {
          hex = hex.toUpperCase();
          state.history = state.history.filter(c => c !== hex);
          state.history.unshift(hex);
          if (state.history.length > 18) state.history = state.history.slice(0, 18);
          localStorage.setItem('colorHistory', JSON.stringify(state.history));
          renderHistory();
      }
  
      function renderHistory() {
          const container = document.getElementById('historyColors');
          if (!container) return;
          
          container.innerHTML = '';
          state.history.forEach(hex => {
              const swatch = document.createElement('div');
              swatch.className = 'history-swatch';
              swatch.style.background = hex;
              swatch.title = hex;
              swatch.addEventListener('click', () => {
                  document.getElementById('mainPicker').value = hex;
                  state.currentColor = hexToHsl(hex);
                  updateAllDisplays();
              });
              container.appendChild(swatch);
          });
      }
  
      // ========================================
      // COLOR CONVERSION UTILITIES (ACCURATE)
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
              const hex = x.toString(16);
              return hex.length === 1 ? '0' + hex : hex;
          }).join('');
      }
  
      function hslToRgb(h, s, l) {
          h /= 360;
          s /= 100;
          l /= 100;
          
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
          
          return {
              r: Math.round(r * 255),
              g: Math.round(g * 255),
              b: Math.round(b * 255)
          };
      }
  
      function hexToRgbObj(hex) {
          return {
              r: parseInt(hex.slice(1, 3), 16),
              g: parseInt(hex.slice(3, 5), 16),
              b: parseInt(hex.slice(5, 7), 16)
          };
      }
  
      // Copy utility
      function copyToClipboard(text, message) {
          navigator.clipboard.writeText(text).then(() => {
              const toast = document.createElement('div');
              toast.className = 'toast';
              toast.textContent = message;
              document.body.appendChild(toast);
              setTimeout(() => toast.remove(), 2000);
          }).catch(err => {
              console.error('Copy failed:', err);
              alert('Copy failed. Please try manually.');
          });
      }
  
      // Setup copy buttons
      document.querySelectorAll('.copy-btn').forEach(btn => {
          btn.addEventListener('click', () => {
              const target = document.getElementById(btn.dataset.copy);
              if (target) {
                  copyToClipboard(target.textContent, 'Copied!');
              }
          });
      });
  }
css_content: |
  /* ========================================
     ADVANCED COLOR STUDIO STYLES
     ======================================== */
  
  .color-studio {
      display: grid;
      gap: 2rem;
  }
  
  .studio-section {
      background: var(--bg-primary);
      border-radius: 12px;
      padding: 1.5rem;
      border: 1px solid rgba(245, 158, 11, 0.15);
  }
  
  .section-title {
      font-size: 1.2rem;
      color: var(--accent);
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
  }
  
  /* Main Picker */
  .main-picker-area {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 1.5rem;
      align-items: center;
  }
  
  .picker-controls {
      display: flex;
      flex-direction: column;
      gap: 1rem;
  }
  
  .picker-inputs {
      display: flex;
      gap: 0.5rem;
      align-items: center;
  }
  
  #mainPicker {
      width: 100px;
      height: 100px;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      background: none;
  }
  
  #hexInput {
      flex: 1;
      padding: 0.6rem 1rem;
      background: var(--bg-secondary);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 8px;
      color: var(--text-primary);
      font-family: monospace;
      font-size: 1rem;
  }
  
  .icon-btn {
      background: var(--bg-secondary);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: var(--text-primary);
      width: 40px;
      height: 40px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1.2rem;
      transition: all 0.3s;
  }
  
  .icon-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .color-preview-large {
      height: 150px;
      border-radius: 12px;
      border: 2px solid rgba(245, 158, 11, 0.3);
      transition: background 0.3s;
  }
  
  .color-formats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 0.8rem;
      margin-top: 1rem;
  }
  
  .format-box {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      padding: 0.8rem;
      background: var(--bg-secondary);
      border-radius: 8px;
  }
  
  .format-label {
      color: var(--accent);
      font-weight: 600;
      min-width: 40px;
      font-size: 0.85rem;
  }
  
  .format-value {
      flex: 1;
      font-family: monospace;
      color: var(--text-primary);
  }
  
  .copy-btn {
      background: transparent;
      border: 1px solid var(--accent);
      color: var(--accent);
      padding: 0.3rem 0.8rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      transition: all 0.3s;
  }
  
  .copy-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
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
      padding: 0.5rem 1rem;
      background: var(--bg-secondary);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 8px;
      color: var(--text-primary);
  }
  
  .harmony-colors {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
      gap: 0.5rem;
  }
  
  .harmony-swatch {
      aspect-ratio: 1;
      border-radius: 8px;
      cursor: pointer;
      transition: transform 0.2s;
      border: 2px solid transparent;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
  }
  
  .harmony-swatch:hover {
      transform: scale(1.1);
      border-color: var(--accent);
  }
  
  /* Palette */
  .palette-actions {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
  }
  
  .btn {
      padding: 0.6rem 1.2rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s;
      border: none;
      font-size: 0.9rem;
  }
  
  .btn-primary {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .btn-primary:hover {
      box-shadow: 0 0 15px var(--accent-glow);
  }
  
  .btn-secondary {
      background: transparent;
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: var(--text-primary);
  }
  
  .btn-secondary:hover {
      background: var(--bg-secondary);
  }
  
  .palette-colors {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
      gap: 0.8rem;
  }
  
  .palette-swatch {
      aspect-ratio: 1;
      border-radius: 10px;
      cursor: pointer;
      position: relative;
      transition: transform 0.2s;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 0.5rem;
      overflow: hidden;
  }
  
  .palette-swatch:hover {
      transform: scale(1.05);
  }
  
  .swatch-label {
      background: rgba(0,0,0,0.6);
      color: white;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-family: monospace;
  }
  
  .remove-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      background: rgba(0,0,0,0.6);
      color: white;
      border: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s;
  }
  
  .palette-swatch:hover .remove-btn {
      opacity: 1;
  }
  
  .palette-empty {
      grid-column: 1 / -1;
      text-align: center;
      color: var(--text-secondary);
      padding: 2rem;
      border: 2px dashed rgba(245, 158, 11, 0.2);
      border-radius: 10px;
  }
  
  /* Gradient */
  .gradient-preview {
      height: 150px;
      border-radius: 12px;
      margin-bottom: 1rem;
      border: 2px solid rgba(245, 158, 11, 0.3);
  }
  
  .gradient-controls {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
  }
  
  .gradient-stops {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
  }
  
  .gradient-stop {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.3rem;
  }
  
  .gradient-stop input[type="color"] {
      width: 50px;
      height: 50px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
  }
  
  .remove-stop {
      background: rgba(239, 68, 68, 0.8);
      color: white;
      border: none;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 0.9rem;
      line-height: 1;
  }
  
  .gradient-output {
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 8px;
      font-family: monospace;
      font-size: 0.85rem;
      color: var(--accent);
      word-break: break-all;
      margin-bottom: 0.5rem;
  }
  
  /* Contrast Checker */
  .contrast-preview-box {
      padding: 2rem;
      border-radius: 12px;
      text-align: center;
      margin-bottom: 1rem;
      border: 2px solid rgba(245, 158, 11, 0.3);
      transition: all 0.3s;
  }
  
  .contrast-preview-box h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
  }
  
  .contrast-ratio {
      font-size: 3rem;
      font-weight: 700;
      text-align: center;
      margin: 1.5rem 0;
      transition: color 0.3s;
  }
  
  .wcag-results {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 0.5rem;
  }
  
  .wcag-item {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      padding: 0.8rem;
      background: var(--bg-secondary);
      border-radius: 8px;
  }
  
  .wcag-label {
      font-size: 0.85rem;
      color: var(--text-secondary);
  }
  
  .wcag-badge {
      padding: 0.4rem 0.8rem;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.95rem;
      text-align: center;
      transition: all 0.3s;
  }
  
  .wcag-badge.pass {
      background: rgba(34, 197, 94, 0.2);
      color: #22c55e;
      border: 1px solid #22c55e;
  }
  
  .wcag-badge.fail {
      background: rgba(239, 68, 68, 0.2);
      color: #ef4444;
      border: 1px solid #ef4444;
  }
  
  /* History */
  .history-colors {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(35px, 1fr));
      gap: 0.4rem;
  }
  
  .history-swatch {
      aspect-ratio: 1;
      border-radius: 6px;
      cursor: pointer;
      transition: transform 0.2s;
      border: 2px solid transparent;
  }
  
  .history-swatch:hover {
      transform: scale(1.2);
      border-color: var(--accent);
  }
  
  /* Toast */
  .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: var(--accent);
      color: var(--bg-primary);
      padding: 0.8rem 1.5rem;
      border-radius: 50px;
      font-weight: 600;
      z-index: 10000;
      box-shadow: 0 10px 30px rgba(245, 158, 11, 0.4);
      animation: slideUp 0.3s ease;
  }
  
  @keyframes slideUp {
      from { transform: translate(-50%, 20px); opacity: 0; }
      to { transform: translate(-50%, 0); opacity: 1; }
  }
  
  @media (max-width: 600px) {
      .main-picker-area {
          grid-template-columns: 1fr;
      }
      .gradient-controls {
          grid-template-columns: 1fr;
      }
  }
---
<div class="color-studio">

  <!-- 1. MAIN PICKER -->
  <div class="studio-section">
    <h3 class="section-title">🎯 Color Picker</h3>
    <div class="main-picker-area">
      <div class="picker-controls">
        <input type="color" id="mainPicker" value="#f59e0b">
        <button id="eyedropperBtn" class="icon-btn" title="Pick from screen (Chrome/Edge only)">💉</button>
      </div>
      <div>
        <div class="picker-inputs">
          <input type="text" id="hexInput" value="#F59E0B" maxlength="7" placeholder="#HEX">
        </div>
        <div class="color-preview-large" id="colorPreview" style="background: #f59e0b; margin-top: 1rem;"></div>
        <div class="color-formats">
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
        </div>
      </div>
    </div>
  </div>

  <!-- 2. COLOR HARMONIES -->
  <div class="studio-section">
    <h3 class="section-title">🎭 Color Harmonies</h3>
    <div class="harmony-controls">
      <select id="harmonyType">
        <option value="complementary">Complementary</option>
        <option value="analogous">Analogous</option>
        <option value="triadic">Triadic</option>
        <option value="tetradic">Tetradic</option>
        <option value="split">Split-Complementary</option>
        <option value="monochromatic">Monochromatic</option>
        <option value="shades">Shades</option>
      </select>
      <span style="color: var(--text-secondary); font-size: 0.9rem;">Click any swatch to copy</span>
    </div>
    <div id="harmonyColors" class="harmony-colors"></div>
  </div>

  <!-- 3. PALETTE BUILDER -->
  <div class="studio-section">
    <h3 class="section-title">🎨 Palette Builder</h3>
    <div class="palette-actions">
      <button id="addToPalette" class="btn btn-primary">+ Add Current Color</button>
      <button id="exportCSS" class="btn btn-secondary">Export as CSS</button>
      <button id="exportJSON" class="btn btn-secondary">Export as JSON</button>
      <button id="clearPalette" class="btn btn-secondary">Clear All</button>
    </div>
    <div id="paletteColors" class="palette-colors"></div>
  </div>

  <!-- 4. GRADIENT GENERATOR -->
  <div class="studio-section">
    <h3 class="section-title">🌈 Gradient Generator</h3>
    <div class="gradient-preview" id="gradientPreview"></div>
    <div class="gradient-controls">
      <div>
        <label style="color: var(--text-secondary); font-size: 0.9rem;">Type</label>
        <select id="gradientType" style="width: 100%; padding: 0.5rem; background: var(--bg-secondary); border: 1px solid rgba(245,158,11,0.3); border-radius: 8px; color: var(--text-primary);">
          <option value="linear">Linear</option>
          <option value="radial">Radial</option>
        </select>
      </div>
      <div>
        <label style="color: var(--text-secondary); font-size: 0.9rem;">Angle: <span id="angleDisplay">90°</span></label>
        <input type="range" id="gradientAngle" min="0" max="360" value="90" style="width: 100%; accent-color: var(--accent);">
      </div>
    </div>
    <div id="gradientStops" class="gradient-stops"></div>
    <button id="addGradientColor" class="btn btn-secondary" style="margin-bottom: 1rem;">+ Add Color Stop</button>
    <div class="gradient-output" id="gradientCSS"></div>
    <button id="copyGradient" class="btn btn-primary">Copy CSS Code</button>
  </div>

  <!-- 5. CONTRAST CHECKER (WCAG 2.1) -->
  <div class="studio-section">
    <h3 class="section-title">♿ Contrast Checker (WCAG 2.1)</h3>
    <div class="gradient-controls">
      <div>
        <label style="color: var(--text-secondary); font-size: 0.9rem;">Foreground (Text)</label>
        <input type="color" id="contrastFg" value="#ffffff" style="width: 100%; height: 50px; border: none; border-radius: 8px; cursor: pointer;">
      </div>
      <div>
        <label style="color: var(--text-secondary); font-size: 0.9rem;">Background</label>
        <input type="color" id="contrastBg" value="#1a1a1a" style="width: 100%; height: 50px; border: none; border-radius: 8px; cursor: pointer;">
      </div>
    </div>
    <div class="contrast-preview-box" id="contrastPreview" style="background: #1a1a1a; color: #ffffff;">
      <h3>Sample Text</h3>
      <p>The quick brown fox jumps over the lazy dog.</p>
    </div>
    <div class="contrast-ratio" id="contrastRatio">21.00:1</div>
    <div class="wcag-results">
      <div class="wcag-item">
        <span class="wcag-label">AA Normal Text (≥4.5:1)</span>
        <span id="wcag-AA-normal" class="wcag-badge pass">✓ Pass</span>
      </div>
      <div class="wcag-item">
        <span class="wcag-label">AA Large Text (≥3:1)</span>
        <span id="wcag-AA-large" class="wcag-badge pass">✓ Pass</span>
      </div>
      <div class="wcag-item">
        <span class="wcag-label">AAA Normal Text (≥7:1)</span>
        <span id="wcag-AAA-normal" class="wcag-badge pass">✓ Pass</span>
      </div>
      <div class="wcag-item">
        <span class="wcag-label">AAA Large Text (≥4.5:1)</span>
        <span id="wcag-AAA-large" class="wcag-badge pass">✓ Pass</span>
      </div>
    </div>
  </div>

  <!-- 6. HISTORY -->
  <div class="studio-section">
    <h3 class="section-title">🕐 Recently Used</h3>
    <div id="historyColors" class="history-colors"></div>
  </div>

</div>
