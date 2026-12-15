---
title: "Advanced Color Blender"
icon: "🌈"
description: "Blend multiple colors with different modes and generate beautiful gradients."
js_content: |
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initBlender);
  } else {
      initBlender();
  }
  
  let colors = ['#f59e0b', '#3b82f6'];
  let blendMode = 'rgb';
  let steps = 10;
  
  function initBlender() {
      console.log('Initializing color blender...');
      
      // Render initial color inputs
      renderColorInputs();
      
      // Setup event listeners
      const addBtn = document.getElementById('addColorBtn');
      const blendModeSelect = document.getElementById('blendMode');
      const stepsSlider = document.getElementById('stepsSlider');
      const copyPaletteBtn = document.getElementById('copyPaletteBtn');
      const copyCSSBtn = document.getElementById('copyCSSBtn');
      
      if (addBtn) addBtn.addEventListener('click', addColor);
      if (blendModeSelect) blendModeSelect.addEventListener('change', (e) => {
          blendMode = e.target.value;
          updateBlend();
      });
      if (stepsSlider) stepsSlider.addEventListener('input', (e) => {
          steps = parseInt(e.target.value);
          document.getElementById('stepsValue').textContent = steps;
          updateBlend();
      });
      if (copyPaletteBtn) copyPaletteBtn.addEventListener('click', copyPalette);
      if (copyCSSBtn) copyCSSBtn.addEventListener('click', copyCSS);
      
      // Initial blend
      updateBlend();
      
      console.log('Color blender initialized');
  }
  
  function renderColorInputs() {
      const container = document.getElementById('colorInputsContainer');
      if (!container) {
          console.error('Color inputs container not found');
          return;
      }
      
      container.innerHTML = '';
      
      colors.forEach((color, index) => {
          const wrapper = document.createElement('div');
          wrapper.className = 'color-input-box';
          wrapper.innerHTML = `
              <input type="color" value="${color}" data-index="${index}" class="color-picker-input">
              <input type="text" value="${color.toUpperCase()}" data-index="${index}" class="hex-text-input" maxlength="7">
              ${colors.length > 2 ? `<button class="remove-color" data-index="${index}">×</button>` : ''}
          `;
          container.appendChild(wrapper);
      });
      
      // Add event listeners to new inputs
      container.querySelectorAll('.color-picker-input').forEach(input => {
          input.addEventListener('input', (e) => {
              const idx = parseInt(e.target.dataset.index);
              colors[idx] = e.target.value;
              const hexInput = e.target.parentElement.querySelector('.hex-text-input');
              if (hexInput) hexInput.value = e.target.value.toUpperCase();
              updateBlend();
          });
      });
      
      container.querySelectorAll('.hex-text-input').forEach(input => {
          input.addEventListener('input', (e) => {
              let hex = e.target.value;
              if (/^#[0-9A-F]{6}$/i.test(hex)) {
                  const idx = parseInt(e.target.dataset.index);
                  colors[idx] = hex;
                  const colorInput = e.target.parentElement.querySelector('.color-picker-input');
                  if (colorInput) colorInput.value = hex;
                  updateBlend();
              }
          });
      });
      
      container.querySelectorAll('.remove-color').forEach(btn => {
          btn.addEventListener('click', (e) => {
              const idx = parseInt(e.target.dataset.index);
              colors.splice(idx, 1);
              renderColorInputs();
              updateBlend();
          });
      });
  }
  
  function addColor() {
      if (colors.length < 8) {
          const randomHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
          colors.push(randomHex);
          renderColorInputs();
          updateBlend();
      }
  }
  
  function updateBlend() {
      console.log('Updating blend with', colors.length, 'colors');
      
      const blended = generateBlend(colors, steps, blendMode);
      console.log('Generated', blended.length, 'blended colors');
      
      renderPalette(blended);
      renderGradient(blended);
  }
  
  function generateBlend(colors, steps, mode) {
      const result = [];
      const segments = colors.length - 1;
      const stepsPerSegment = Math.max(1, Math.floor(steps / segments));
      
      for (let i = 0; i < segments; i++) {
          const startColor = hexToRgb(colors[i]);
          const endColor = hexToRgb(colors[i + 1]);
          const isLast = i === segments - 1;
          const segmentSteps = isLast ? stepsPerSegment + 1 : stepsPerSegment;
          
          for (let j = 0; j < segmentSteps; j++) {
              const t = j / (segmentSteps - 1 || 1);
              let blended;
              
              if (mode === 'rgb') {
                  blended = blendRgb(startColor, endColor, t);
              } else if (mode === 'hsl') {
                  blended = blendHsl(hexToHsl(colors[i]), hexToHsl(colors[i + 1]), t);
              } else {
                  blended = blendLab(startColor, endColor, t);
              }
              
              result.push(rgbToHex(blended));
          }
      }
      
      return result;
  }
  
  function blendRgb(c1, c2, t) {
      return {
          r: Math.round(c1.r + (c2.r - c1.r) * t),
          g: Math.round(c1.g + (c2.g - c1.g) * t),
          b: Math.round(c1.b + (c2.b - c1.b) * t)
      };
  }
  
  function blendHsl(hsl1, hsl2, t) {
      let h1 = hsl1.h, h2 = hsl2.h;
      if (Math.abs(h2 - h1) > 180) {
          if (h1 < h2) h1 += 360;
          else h2 += 360;
      }
      
      const h = ((h1 + (h2 - h1) * t) % 360 + 360) % 360;
      const s = hsl1.s + (hsl2.s - hsl1.s) * t;
      const l = hsl1.l + (hsl2.l - hsl1.l) * t;
      
      return hslToRgb(h, s, l);
  }
  
  function blendLab(c1, c2, t) {
      const lab1 = rgbToLab(c1);
      const lab2 = rgbToLab(c2);
      
      const blended = {
          L: lab1.L + (lab2.L - lab1.L) * t,
          a: lab1.a + (lab2.a - lab1.a) * t,
          b: lab1.b + (lab2.b - lab1.b) * t
      };
      
      return labToRgb(blended);
  }
  
  function renderPalette(blended) {
      const container = document.getElementById('paletteResult');
      if (!container) {
          console.error('Palette result container not found');
          return;
      }
      
      container.innerHTML = '';
      
      blended.forEach((hex, index) => {
          const swatch = document.createElement('div');
          swatch.className = 'palette-swatch-item';
          swatch.style.background = hex;
          swatch.title = hex.toUpperCase() + ' (click to copy)';
          swatch.textContent = hex.toUpperCase().substring(1);
          swatch.addEventListener('click', () => {
              navigator.clipboard.writeText(hex.toUpperCase()).then(() => {
                  swatch.textContent = '✓';
                  setTimeout(() => swatch.textContent = hex.toUpperCase().substring(1), 1000);
              });
          });
          container.appendChild(swatch);
      });
  }
  
  function renderGradient(blended) {
      const gradient = `linear-gradient(90deg, ${blended.join(', ')})`;
      const preview = document.getElementById('gradientResult');
      const output = document.getElementById('cssCode');
      
      if (preview) preview.style.background = gradient;
      if (output) output.textContent = `background: ${gradient};`;
  }
  
  function copyPalette() {
      const text = colors.map(c => c.toUpperCase()).join(', ');
      navigator.clipboard.writeText(text).then(() => showToast('Palette copied!'));
  }
  
  function copyCSS() {
      const output = document.getElementById('cssCode');
      if (output) {
          navigator.clipboard.writeText(output.textContent).then(() => showToast('CSS copied!'));
      }
  }
  
  function showToast(message) {
      const toast = document.createElement('div');
      toast.className = 'blender-toast';
      toast.textContent = '✓ ' + message;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 2000);
  }
  
  // Color conversion utilities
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
  
  function rgbToLab(rgb) {
      let r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
      r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
      g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
      b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
      
      let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
      let y = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 1.00000;
      let z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
      
      x = x > 0.008856 ? Math.pow(x, 1/3) : (7.787 * x) + 16/116;
      y = y > 0.008856 ? Math.pow(y, 1/3) : (7.787 * y) + 16/116;
      z = z > 0.008856 ? Math.pow(z, 1/3) : (7.787 * z) + 16/116;
      
      return {
          L: (116 * y) - 16,
          a: 500 * (x - y),
          b: 200 * (y - z)
      };
  }
  
  function labToRgb(lab) {
      let y = (lab.L + 16) / 116;
      let x = lab.a / 500 + y;
      let z = y - lab.b / 200;
      
      x = Math.pow(x, 3) > 0.008856 ? Math.pow(x, 3) : (x - 16/116) / 7.787;
      y = Math.pow(y, 3) > 0.008856 ? Math.pow(y, 3) : (y - 16/116) / 7.787;
      z = Math.pow(z, 3) > 0.008856 ? Math.pow(z, 3) : (z - 16/116) / 7.787;
      
      x *= 0.95047;
      y *= 1.00000;
      z *= 1.08883;
      
      let r = x * 3.2406 + y * -1.5372 + z * -0.4986;
      let g = x * -0.9689 + y * 1.8758 + z * 0.0415;
      let b = x * 0.0557 + y * -0.2040 + z * 1.0570;
      
      r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
      g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
      b = b > 0.0031308 ? 1.055 * Math.pow(b, 1/2.4) - 0.055 : 12.92 * b;
      
      return {
          r: Math.max(0, Math.min(255, Math.round(r * 255))),
          g: Math.max(0, Math.min(255, Math.round(g * 255))),
          b: Math.max(0, Math.min(255, Math.round(b * 255)))
      };
  }
css_content: |
  .color-blender-container {
      max-width: 1000px;
      margin: 0 auto;
  }
  
  .blender-section {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 2px solid rgba(245, 158, 11, 0.15);
      margin-bottom: 2rem;
  }
  
  .section-heading {
      font-size: 1.4rem;
      color: var(--accent);
      margin: 0 0 1.5rem 0;
      padding-bottom: 1rem;
      border-bottom: 2px solid rgba(245, 158, 11, 0.1);
      font-weight: 700;
  }
  
  .color-inputs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
  }
  
  .color-input-box {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 12px;
      border: 2px solid rgba(245, 158, 11, 0.1);
      transition: all 0.3s;
  }
  
  .color-input-box:hover {
      border-color: var(--accent);
      transform: translateY(-2px);
  }
  
  .color-picker-input {
      width: 100%;
      height: 80px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      background: none;
  }
  
  .hex-text-input {
      width: 100%;
      padding: 0.5rem;
      background: var(--bg-primary);
      border: 2px solid rgba(245, 158, 11, 0.2);
      border-radius: 6px;
      color: var(--text-primary);
      font-family: monospace;
      text-align: center;
      font-size: 0.9rem;
      font-weight: 600;
  }
  
  .remove-color {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      background: rgba(239, 68, 68, 0.9);
      color: white;
      border: none;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1.2rem;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      font-weight: bold;
  }
  
  .remove-color:hover {
      background: #ef4444;
      transform: scale(1.15);
  }
  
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
      font-size: 1rem;
      font-weight: 600;
  }
  
  .control-box select,
  .control-box input[type="range"] {
      padding: 0.7rem;
      background: var(--bg-secondary);
      border: 2px solid rgba(245, 158, 11, 0.3);
      border-radius: 8px;
      color: var(--text-primary);
      font-size: 1rem;
  }
  
  .control-box input[type="range"] {
      padding: 0;
      accent-color: var(--accent);
  }
  
  .steps-value {
      color: var(--accent);
      font-weight: 700;
      font-size: 1.2rem;
  }
  
  .button-row {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
  }
  
  .btn {
      padding: 0.9rem 2rem;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 700;
      transition: all 0.3s;
      border: none;
      font-size: 1rem;
  }
  
  .btn-primary {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .btn-primary:hover {
      box-shadow: 0 0 25px var(--accent-glow);
      transform: translateY(-2px);
  }
  
  .btn-secondary {
      background: transparent;
      border: 2px solid rgba(245, 158, 11, 0.3);
      color: var(--text-primary);
  }
  
  .btn-secondary:hover {
      background: var(--bg-secondary);
      border-color: var(--accent);
  }
  
  .palette-result {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
      gap: 0.5rem;
      margin-bottom: 1.5rem;
  }
  
  .palette-swatch-item {
      aspect-ratio: 1;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s;
      border: 2px solid transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 0.7rem;
      font-family: monospace;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
  }
  
  .palette-swatch-item:hover {
      transform: scale(1.15);
      border-color: var(--accent);
      z-index: 10;
  }
  
  .gradient-result {
      height: 150px;
      border-radius: 12px;
      margin-bottom: 1rem;
      border: 2px solid rgba(245, 158, 11, 0.3);
      transition: background 0.3s;
  }
  
  .css-code {
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 8px;
      font-family: monospace;
      font-size: 0.9rem;
      color: var(--accent);
      word-break: break-all;
      margin-bottom: 1rem;
      border-left: 4px solid var(--accent);
  }
  
  .blender-toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: var(--accent);
      color: var(--bg-primary);
      padding: 1rem 2rem;
      border-radius: 50px;
      font-weight: 700;
      z-index: 10000;
      box-shadow: 0 10px 30px rgba(245, 158, 11, 0.4);
  }
  
  @media (max-width: 600px) {
      .controls-grid {
          grid-template-columns: 1fr;
      }
      .color-inputs-grid {
          grid-template-columns: repeat(2, 1fr);
      }
      .palette-result {
          grid-template-columns: repeat(auto-fill, minmax(50px, 1fr));
      }
  }
---
<div class="color-blender-container">

  <!-- Color Inputs -->
  <div class="blender-section">
    <h3 class="section-heading">🎨 Choose Your Colors (2-8 colors)</h3>
    <div id="colorInputsContainer" class="color-inputs-grid"></div>
    <div class="button-row">
      <button id="addColorBtn" class="btn btn-primary">+ Add Color</button>
      <span style="color: var(--text-secondary); font-size: 0.9rem; align-self: center;">Click any color box to change it</span>
    </div>
  </div>

  <!-- Blend Controls -->
  <div class="blender-section">
    <h3 class="section-heading">⚙️ Blend Settings</h3>
    <div class="controls-grid">
      <div class="control-box">
        <label for="blendMode">Blend Mode</label>
        <select id="blendMode">
          <option value="rgb">RGB (Standard)</option>
          <option value="hsl">HSL (Hue-based)</option>
          <option value="lab">LAB (Perceptual)</option>
        </select>
      </div>
      <div class="control-box">
        <label for="stepsSlider">Number of Steps: <span id="stepsValue" class="steps-value">10</span></label>
        <input type="range" id="stepsSlider" min="5" max="30" value="10">
      </div>
    </div>
  </div>

  <!-- Result -->
  <div class="blender-section">
    <h3 class="section-heading">✨ Blended Palette</h3>
    <div id="paletteResult" class="palette-result"></div>
    <div class="button-row">
      <button id="copyPaletteBtn" class="btn btn-secondary">📋 Copy Colors</button>
      <button id="copyCSSBtn" class="btn btn-secondary">🎨 Copy CSS</button>
    </div>
  </div>

  <!-- Gradient Preview -->
  <div class="blender-section">
    <h3 class="section-heading">🌈 Gradient Preview</h3>
    <div id="gradientResult" class="gradient-result"></div>
    <div id="cssCode" class="css-code">background: linear-gradient(...);</div>
  </div>

</div>
