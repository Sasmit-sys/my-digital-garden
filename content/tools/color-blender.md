---
title: "Advanced Color Blender"
icon: "🌈"
description: "Blend multiple colors with different modes and generate beautiful gradients."
js_content: |
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initColorBlender);
  } else {
      initColorBlender();
  }
  
  let colors = ['#f59e0b', '#3b82f6'];
  let blendMode = 'rgb';
  let steps = 10;
  
  function initColorBlender() {
      renderColorInputs();
      document.getElementById('addColorBtn').addEventListener('click', addColor);
      document.getElementById('blendMode').addEventListener('change', (e) => {
          blendMode = e.target.value;
          updateBlend();
      });
      document.getElementById('stepsSlider').addEventListener('input', (e) => {
          steps = parseInt(e.target.value);
          document.getElementById('stepsValue').textContent = steps;
          updateBlend();
      });
      document.getElementById('copyPalette').addEventListener('click', copyPalette);
      document.getElementById('copyCSS').addEventListener('click', copyCSS);
      updateBlend();
  }
  
  function renderColorInputs() {
      const container = document.getElementById('colorInputs');
      container.innerHTML = '';
      
      colors.forEach((color, index) => {
          const wrapper = document.createElement('div');
          wrapper.className = 'color-input-wrapper';
          wrapper.innerHTML = `
              <input type="color" value="${color}" data-index="${index}" class="color-input-large">
              <input type="text" value="${color.toUpperCase()}" data-index="${index}" class="hex-input" maxlength="7">
              ${colors.length > 2 ? `<button class="remove-color-btn" data-index="${index}">×</button>` : ''}
          `;
          container.appendChild(wrapper);
      });
      
      // Event listeners
      container.querySelectorAll('.color-input-large').forEach(input => {
          input.addEventListener('input', (e) => {
              const idx = parseInt(e.target.dataset.index);
              colors[idx] = e.target.value;
              e.target.parentElement.querySelector('.hex-input').value = e.target.value.toUpperCase();
              updateBlend();
          });
      });
      
      container.querySelectorAll('.hex-input').forEach(input => {
          input.addEventListener('input', (e) => {
              let hex = e.target.value;
              if (/^#[0-9A-F]{6}$/i.test(hex)) {
                  const idx = parseInt(e.target.dataset.index);
                  colors[idx] = hex;
                  e.target.parentElement.querySelector('.color-input-large').value = hex;
                  updateBlend();
              }
          });
      });
      
      container.querySelectorAll('.remove-color-btn').forEach(btn => {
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
          // Generate a random color
          const randomHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
          colors.push(randomHex);
          renderColorInputs();
          updateBlend();
      }
  }
  
  function updateBlend() {
      const blended = generateBlend(colors, steps, blendMode);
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
      // Handle hue wrapping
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
      // Simplified perceptual blend (better than RGB)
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
      const container = document.getElementById('paletteStrip');
      container.innerHTML = '';
      
      blended.forEach((hex, index) => {
          const swatch = document.createElement('div');
          swatch.className = 'palette-swatch-new';
          swatch.style.background = hex;
          swatch.title = hex.toUpperCase() + ' (click to copy)';
          swatch.addEventListener('click', () => {
              navigator.clipboard.writeText(hex.toUpperCase()).then(() => {
                  swatch.textContent = '✓';
                  setTimeout(() => swatch.textContent = '', 1000);
              });
          });
          container.appendChild(swatch);
      });
  }
  
  function renderGradient(blended) {
      const gradient = `linear-gradient(90deg, ${blended.join(', ')})`;
      document.getElementById('gradientPreview').style.background = gradient;
      document.getElementById('cssOutput').textContent = `background: ${gradient};`;
  }
  
  function copyPalette() {
      const text = colors.map(c => c.toUpperCase()).join(', ');
      navigator.clipboard.writeText(text).then(() => showToast('Palette copied!'));
  }
  
  function copyCSS() {
      const css = document.getElementById('cssOutput').textContent;
      navigator.clipboard.writeText(css).then(() => showToast('CSS copied!'));
  }
  
  function showToast(message) {
      const toast = document.createElement('div');
      toast.className = 'toast';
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
      // Simplified RGB to LAB conversion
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
  .color-blender {
      display: grid;
      gap: 2rem;
  }
  
  .blender-section {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 1px solid rgba(245, 158, 11, 0.15);
  }
  
  .section-title {
      font-size: 1.2rem;
      color: var(--accent);
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
  }
  
  .color-inputs-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
  }
  
  .color-input-wrapper {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 12px;
      border: 1px solid rgba(245, 158, 11, 0.1);
      transition: all 0.3s;
  }
  
  .color-input-wrapper:hover {
      border-color: var(--accent);
      transform: translateY(-2px);
  }
  
  .color-input-large {
      width: 100%;
      height: 80px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      background: none;
  }
  
  .hex-input {
      width: 100%;
      padding: 0.5rem;
      background: var(--bg-primary);
      border: 1px solid rgba(245, 158, 11, 0.2);
      border-radius: 6px;
      color: var(--text-primary);
      font-family: monospace;
      text-align: center;
      font-size: 0.9rem;
  }
  
  .remove-color-btn {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      background: rgba(239, 68, 68, 0.8);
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
      transition: all 0.2s;
  }
  
  .remove-color-btn:hover {
      background: #ef4444;
      transform: scale(1.1);
  }
  
  .controls-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
  }
  
  .control-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
  }
  
  .control-group label {
      color: var(--text-secondary);
      font-size: 0.9rem;
  }
  
  .control-group select, .control-group input[type="range"] {
      padding: 0.6rem;
      background: var(--bg-secondary);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 8px;
      color: var(--text-primary);
      font-size: 0.95rem;
  }
  
  .control-group input[type="range"] {
      padding: 0;
      accent-color: var(--accent);
  }
  
  .steps-display {
      color: var(--accent);
      font-weight: 600;
      font-size: 1.1rem;
  }
  
  .action-buttons {
      display: flex;
      gap: 0.8rem;
      flex-wrap: wrap;
      margin-bottom: 1.5rem;
  }
  
  .btn {
      padding: 0.7rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
      border: none;
      font-size: 0.95rem;
  }
  
  .btn-primary {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .btn-primary:hover {
      box-shadow: 0 0 20px var(--accent-glow);
      transform: translateY(-2px);
  }
  
  .btn-secondary {
      background: transparent;
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: var(--text-primary);
  }
  
  .btn-secondary:hover {
      background: var(--bg-secondary);
      border-color: var(--accent);
  }
  
  .palette-strip {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(50px, 1fr));
      gap: 0.3rem;
      margin-bottom: 1.5rem;
  }
  
  .palette-swatch-new {
      aspect-ratio: 1;
      border-radius: 8px;
      cursor: pointer;
      transition: transform 0.2s;
      border: 2px solid transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 1.2rem;
  }
  
  .palette-swatch-new:hover {
      transform: scale(1.15);
      border-color: var(--accent);
      z-index: 10;
  }
  
  .gradient-preview {
      height: 120px;
      border-radius: 12px;
      margin-bottom: 1rem;
      border: 2px solid rgba(245, 158, 11, 0.3);
      transition: background 0.3s;
  }
  
  .css-output {
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 8px;
      font-family: monospace;
      font-size: 0.85rem;
      color: var(--accent);
      word-break: break-all;
      margin-bottom: 1rem;
      border-left: 3px solid var(--accent);
  }
  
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
  }
  
  @media (max-width: 600px) {
      .controls-row {
          grid-template-columns: 1fr;
      }
      .color-inputs-container {
          grid-template-columns: repeat(2, 1fr);
      }
  }
---
<div class="color-blender">

  <!-- Color Inputs -->
  <div class="blender-section">
    <h3 class="section-title">🎨 Choose Your Colors</h3>
    <div id="colorInputs" class="color-inputs-container"></div>
    <div class="action-buttons">
      <button id="addColorBtn" class="btn btn-primary">+ Add Color</button>
      <span style="color: var(--text-secondary); font-size: 0.9rem; align-self: center;">Up to 8 colors</span>
    </div>
  </div>

  <!-- Blend Controls -->
  <div class="blender-section">
    <h3 class="section-title">⚙️ Blend Settings</h3>
    <div class="controls-row">
      <div class="control-group">
        <label>Blend Mode</label>
        <select id="blendMode">
          <option value="rgb">RGB (Standard)</option>
          <option value="hsl">HSL (Hue-based)</option>
          <option value="lab">LAB (Perceptual)</option>
        </select>
      </div>
      <div class="control-group">
        <label>Number of Steps: <span id="stepsValue" class="steps-display">10</span></label>
        <input type="range" id="stepsSlider" min="5" max="30" value="10">
      </div>
    </div>
  </div>

  <!-- Result -->
  <div class="blender-section">
    <h3 class="section-title">✨ Blended Palette</h3>
    <div id="paletteStrip" class="palette-strip"></div>
    <div class="action-buttons">
      <button id="copyPalette" class="btn btn-secondary">📋 Copy Colors</button>
      <button id="copyCSS" class="btn btn-secondary">🎨 Copy CSS</button>
    </div>
  </div>

  <!-- Gradient Preview -->
  <div class="blender-section">
    <h3 class="section-title">🌈 Gradient Preview</h3>
    <div id="gradientPreview" class="gradient-preview"></div>
    <div id="cssOutput" class="css-output">background: linear-gradient(...);</div>
  </div>

</div>
